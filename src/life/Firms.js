// Berlin Life — life/Firms: your own garage, taxi firm and club (roadmap 24d). Words, doors and problems: data/firms.js. Money and weeks: state/Firms.js. Rooms: firmrooms.js.
//   buying     the door is a real door in a real street. Whoever sells it is behind the counter; you choose the name for the sign
//   being there   goes of its own accord when you come in: three days the firm runs by itself, then everybody waits for you. The till is a till: you empty it there
//   the small job   once a lived day: listen to a car, send the right driver, put a night together. It is quick, and it counts
//   problems   somebody rings, somebody stands somewhere in the city, and you go there. A manager does that for you and takes a share
import { FIRMS } from '../data/economy.js';
import { ACTS, CALLS, CARS_ON, CHAT, DOORS, NIGHT, NO, NOISES, OWNERS, PROBLEMS, SALE, SIGNS, SLOTS, SUB, TEAM } from '../data/firms.js';
import { clock } from '../state/Clock.js';
import { later, opens } from '../state/Hours.js';
import { chance, dice } from '../state/Chance.js';
import { firms } from '../state/Firms.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';
import { noise } from '../street/noise.js';
import { Fronts } from './Fronts.js';
import { Stand, euro, note } from './Talk.js';
import { send } from './mail.js';

let M = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./firmrooms.js').then(m => { M = m; }).catch(e => { console.warn('[Firms] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return M; };
const KINDS = Object.keys(DOORS), hour = () => clock.minute / 60, WHEN = { garage: [[1, 12, 63, 16, 38]], taxi: 0, club: [[1, 12, 127, 28, 60]] };
const mix = (L, r) => L.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

export class Firms {
  constructor(o) {
    this.o = o; this.t = 2; this.L = KINDS.map(k => { const d = DOORS[k]; return { id: k, door: d.door, name: d.for, sub: d.sub, col: d.col, sign: d.sign, ink: d.ink, map: { icon: d.icon, open: () => opens(WHEN[k]).open, label: () => `${firms.get(k) ? `Yours · ${euro(firms.get(k).till)} in the till` : `For sale · ${euro(FIRMS[k].price)}`} · ${opens(WHEN[k]).text || 'Somebody is always there'}` } }; }); this.fronts = new Fronts(o, this.L); this.stands = []; this.key = ''; this.signs();
    firms.on((what, f) => { if (what === 'buy' || what === 'sell') this.signs(); if (what === 'week' && firms.list.length) { const L = firms.list.filter(q => q.till > 0); if (L.length) send('firms', `Monday. In the till: ${L.map(q => `${q.sign} ${euro(q.till)}`).join(', ')}.`, { name: 'Your firms' }); else for (const q of firms.list.filter(p => p.slate)) send('firms', `A bad week at ${q.sign}. ${euro(q.slate)} is on the slate.`, { name: 'Your firms' }); } });
  }
  /** The name you chose hangs above the door. */
  signs() { for (const p of this.L) { const f = firms.get(p.id), n = f ? f.sign : DOORS[p.id].for; if (p.name === n) continue; p.name = n; p.sub = f ? SUB[p.id] : DOORS[p.id].sub; this.fronts.tex?.get(p.id)?.dispose?.(); this.fronts.tex?.delete(p.id); this.fronts.live.get(p.id)?.removeFromParent(); this.fronts.live.delete(p.id); this.fronts.t = 0; } }
  update(dt, x, z) {
    this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1.5; if (this.L.some(p => Math.hypot(p.x - x, p.z - z) < 90)) rooms(); if (!firms.list.length) return; const h = hour();
    if (h > 9 && h < 21 && !this.o.busy()) { const q = firms.problem(); if (q) { const P = PROBLEMS[q[0].k].L[q[1]]; send(`firm-${q[0].k}`, P.msg, { name: P.from, key: `firm:${q[1]}:${clock.livedDay}` }); } } this.people();
  }
  /** Whoever stands somewhere in the city because of you. */
  people() {
    const L = firms.list.flatMap(f => f.open.filter(q => PROBLEMS[f.k].L[q[0]]).map(q => [f, q])), key = L.map(([f, q]) => f.k + q[0] + q[2]).join(); if (key === this.key) return; this.key = key; const old = this.stands; this.stands = [];
    for (const [f, q] of L) { const P = PROBLEMS[f.k].L[q[0]], i = Math.min(q[2], P.stops.length - 1), S = P.stops[i], id = `firm-${q[0]}-${i}`, had = old.find(s => s.def.id === id); if (had) { this.stands.push(had); continue; } this.stands.push(new Stand(this.o.life2, { id, cast: [{ k: S.who[0], seed: S.who[1], name: S.who[2] }], label: S.label, call: S.call, talk: async c => { const r = await S.talk(c); if (r === 'next') return firms.step(f.k, q[0], i + 1); if (typeof r === 'number') this.over(f, q[0], r, c); } }, () => { const s = this.o.city.stream; if (!s.loaded(S.at[0], S.at[1], 25)) return [S.at[0], S.at[1], 0]; const [a, b] = s.freeNear(S.at[0], S.at[1]); return [a, b, chance(id, 'yaw') * 6.28]; }, () => f.open.includes(q) && q[2] === i)); } for (const s of old) if (!this.stands.includes(s)) { s.want = () => false; if (!s.o?.talking) s.drop(); }
  }
  over(f, id, how, c) { firms.solved(f.k, id, how); self.train('talk', 1); years.mark('firm'); c.rep(how > 0.5 ? 3 : how < 0 ? -1 : 1, how > 0.5 ? `They talk about ${f.sign}` : ''); this.key = ''; }
  at(x, z) { if (this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; const f = firms.get(p.id); if (!opens(WHEN[p.id]).open) return { text: `${p.name} · ${later(WHEN[p.id])}`, fn: () => note(f ? 'Everybody has gone home. Even bosses need sleep' : opens(WHEN[p.id]).text) }; return { text: f ? `🔑 ${f.sign} · yours` : `🚪 Go in · ${p.name}`, fn: () => this.enter(p.id) }; }
  enter(k) { const R = rooms(); if (!R) return void note('The door sticks. Try again in a moment'); firms.visit(k); const p = this.L.find(q => q.id === k), f = firms.get(k); this.o.enter(() => new R[k]({ name: p.name, mine: !!f, team: TEAM[k], n: f?.weeks || 0, spots: r => this.spots(k, r) }), p.name, this.fronts.door(k)); }
  spots(k, r) {
    const a = r.team[0], b = r.team[1], get = () => firms.get(k); r.say(a, () => (get() ? `Talk to ${a.name}` : `Ask about the ${k === 'taxi' ? 'taxi firm' : k}`), c => (get() ? this.boss(k, c, a) : this.sale(k, c, a, r))); if (b) r.say(b, `Talk to ${b.name}`, c => this.chat(k, c, b, 1));
    const [x, y, z] = r.till; r.spot(x, y, z, () => { const f = get(); return f ? (f.till ? `💶 Empty the till · ${euro(f.till)}` : f.slate ? `Pay the slate · ${euro(f.slate)}` : 'The till · empty until Monday') : ''; }, () => { const f = get(); if (!f) return; if (f.slate && !f.till) return void (firms.settle(k) ? note('The slate is clean') : note('That was not enough yet')); const c = firms.empty(k); if (c) note(`💶 ${euro(c)} from the till`); }, 1.9);
    const [u, v, w] = r.job; r.spot(u, v, w, () => (!get() ? '' : firms.free(k) ? { garage: '👂 Listen to the car', taxi: '🎧 Take over the radio', club: '🎚️ Put the night together' }[k] : 'Enough for today'), () => { if (get() && firms.free(k)) r.play(c => this[k](c, r)); }, 2.1);
  }
  async chat(k, c, w, n = 0) { const L = CHAT[k], q = L[(clock.livedDay + n) % L.length]; await c.ask(q[0], [q[1]], w); }
  async sale(k, c, w, r) {
    const say = (t, A) => c.ask(t, A, w); await say(SALE[k].hi, ['What does it cost?']); const F = FIRMS[k]; if (await say(`${SALE[k].price} ${euro(F.price)}, and in an ordinary week about ${euro(F.week[1])} stays. If you are there now and then.`, ['I will take it', 'I will think about it'])) return; const no = firms.can(k); if (NO[no]) return void await say(NO[no][0].replace('#', w.name), [NO[no][1]]);
    const n = await say('“And what is it to be called? The painter is coming anyway.”', SIGNS[k]); const f = firms.buy(k, SIGNS[k][n]); if (!f) return void note('That did not work'); years.mark('bought'); r.sold?.(f.sign); await say(`“${f.sign},” says ${w.name}, trying it out. “Well then, boss.” It is the first time today that you look round to see who is meant.`, ['Good morning, everybody']);
  }
  async boss(k, c, w) {
    const f = firms.get(k), say = (t, A) => c.ask(t, A, w), P = f.open.map(q => PROBLEMS[k].L[q[0]])[0], away = Math.max(0, clock.livedDay - (f.in.at(-2) ?? clock.livedDay)); const a = await say(P ? `“Good that you are here. There is still something: ${P.msg.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')}”` : away > 5 ? '“Ah. The boss. We had already divided up your chair.”' : f.weeks ? `“Last week brought ${euro(Math.max(0, f.last))}. ${f.last > FIRMS[k].week[1] ? 'I counted it twice, from joy.' : f.last > 0 ? 'It is all right.' : 'We do not talk about it.'}”` : '“First week. Nobody has gone, nothing is on fire.”', ['How are you?', f.boss ? 'I will solve the problems myself again' : 'Could you solve the problems for me?', 'I want to sell', 'Carry on']);
    if (a === 0) return this.chat(k, c, w); if (a === 1) { if (f.boss) { firms.boss(k, false); return void await say('“As you like. I had a list. It is yours now.”', ['Thank you']); } if (await say(`“I can. For ${Math.round(FIRMS.boss * 100)} per cent of what comes in, and I do not want to hear anything about how I did it.”`, ['Agreed', 'Then I would rather do it myself'])) return; firms.boss(k, true); return void await say('“Then go and sit in the sun,” and is already on the telephone.', ['Good']); }
    if (a === 2) { const v = Math.round(FIRMS[k].price * FIRMS.back / 100) * 100; if (await say(`“Sell? Somebody would pay ${euro(v)}. I know two who have been looking through the window for weeks.”`, ['No, I am staying', 'Sell'])) { if (await say('“Really? The sign is hardly dry.”', ['No. Forget it', `Yes, for ${euro(v)}`])) { firms.sell(k); years.mark('soldfirm'); await say('It is quiet for a moment. “Then I will take your picture off the wall,” and it stays where it is.', ['Take care of them']); } } }
  }
  // ── The small job of the day ──
  async garage(c, r) {
    const R = dice('firm', 'garage', clock.livedDay), O = mix(OWNERS, R), N = mix(NOISES, R).slice(0, 3); let ok = 0; for (let i = 0; i < 3; i++) { const n = N[i], play = () => { const [gap, len, f, g, q, k] = n.s; for (let j = 0; j < k; j++) setTimeout(() => noise(len, f, g, q), j * gap * 1000); r.shake = gap * n.s[5]; }; await c.think(O[i], ['Start it, please']); play(); const A = mix([n.right, ...mix(NOISES.filter(q => q !== n).map(q => q.right), R).slice(0, 2)], R); for (;;) { const a = await c.think(n.text, [...A, 'Once more']); if (a === 3) { play(); continue; } if (A[a] === n.right) { ok++; await c.think(i === 2 ? 'Right. Yusuf writes it on the board as if it had been his idea.' : 'Right. Krause nods. More than that you do not get from Krause.', ['The next one']); } else await c.think(`Two hours later: it was not that. It was: ${n.right.toLowerCase()}.`, ['The next one']); break; } }
    this.done('garage', ok / 3, ['Three cars, three new noises. Tomorrow they are coming back.', 'One out of three. Krause goes outside for a while.', 'Two out of three. That is what the trade calls a good day.', 'All three. The dentist sings on the way out, this time with pleasure.'][ok], 'drive');
  }
  async taxi(c) {
    const R = dice('firm', 'taxi', clock.livedDay), L = mix(CALLS, R).slice(0, 4); let ok = 0; for (const [t, best] of L) { const a = await c.think(`📻 ${t}`, CARS_ON.map(q => `${q[0]}: ${q[1]}`)); if (a === best) { ok++; await c.think(`${CARS_ON[a][0]} says: “On my way.” A little later: “They want me again next time.”`, ['The next one']); } else await c.think(`${CARS_ON[a][0]} gets there. Somehow. “${CARS_ON[best][0]} would have been better,” says Rosemarie, without looking at you.`, ['The next one']); }
    this.done('taxi', ok / 4, ok > 3 ? 'Four calls, four right cars. Rosemarie offers you a biscuit. Achim has never seen that.' : ok > 1 ? 'Everybody has got there. Rosemarie takes the headphones back.' : 'Everybody has got somewhere. Rosemarie takes the headphones back, quickly.', 'talk');
  }
  async club(c, r) {
    const R = dice('firm', 'club', clock.livedDay), pickOf = s => mix(ACTS.filter(q => q[2] === s), R)[0], T = [0, 1, 2].map(pickOf), more = mix(ACTS.filter(q => !T.includes(q)), R)[0]; let L = mix([...T, more], R), ok = 0; for (let s = 0; s < 3; s++) { const a = await c.think(SLOTS[s], L.map(q => `${q[0]}: ${q[1]}`.slice(0, 64))), q = L[a]; if (q[2] === s) ok++; r.beat = [92, 134, 104][q[2]]; L = L.filter(p => p !== q); }
    this.done('club', ok / 3, NIGHT[ok], 'talk');
  }
  done(k, right, text, skill) { firms.task(k, right); years.mark('ran'); clock.pass(45); self.train(skill, 1); self.feel('mood', right > 0.6 ? 4 : 1); note(text); }
  onMap() { return this.fronts.onMap().filter(p => firms.list.length || firms.weeks >= 2 || this.L.some(q => q.name === p.name && firms.can(q.id) !== 'name')); }
  sleep() { for (const s of this.stands) s.drop(); this.stands = []; this.key = ''; }
  async poke(rnd, tell) {
    const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, c = { ask: say, think: say, note: t => tell(t, 'note'), time() {}, rep: (n, w) => w && tell(w, 'note'), has: () => false, take: () => true, give() {}, pay: () => rnd(5) > 0, earn() {}, money: () => 9e5 }, k = KINDS[rnd(3)], keep = JSON.stringify(firms.data), D = firms.data, w = { name: TEAM[k][0][2] };
    if (rnd(2)) D.list = [{ k, sign: SIGNS[k][rnd(4)], day: 1, weeks: rnd(9), till: rnd(3) * 9000, slate: 0, in: [1], done: { day: -1, n: 0, ok: 0 }, open: rnd(2) ? [[Object.keys(PROBLEMS[k].L)[rnd(4)], 1, 0]] : [], old: [], boss: rnd(2), luck: 0, last: rnd(30000) - 5000 }]; const P = Object.values(PROBLEMS[k].L)[rnd(4)]; tell(P.msg, 'text'); try { await [() => (firms.get(k) ? this.boss(k, c, w) : this.sale(k, c, w, {})), () => this.chat(k, c, w, rnd(4)), () => this[k](c, {}), () => P.stops[rnd(P.stops.length)].talk(c)][rnd(4)](); } finally { for (const q in D) delete D[q]; Object.assign(D, JSON.parse(keep)); firms.store(); }
  }
}
