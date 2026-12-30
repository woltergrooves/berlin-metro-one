// Berlin Life — life/Coup: the big job (roadmap 24c), belongs to the underworld and is never needed for anything. Words and people: data/coup.js. The house: couproom.js. Amounts: COUP in economy.js.
//   beginning   Rosi Pawelke cleans the toilets at a station near you. Herr Groschke keeps forty per cent of her saucer, and the saucer
//   looking     three things to see, each at its own hour, nobody lists them: the office by day, the letter slot at night, the baker in the yard at six. Every one of them helps with something
//   the crew    at most three people you really know (their bond counts). They stand where they always stand; Lea and Deniz write. Each has one thing they can do, and each way in needs one of them
//   three ways  quiet: at night through the yard (hands) · trick: by day, the Office of Calibration (talk) · fire: in the evening, with the bells on (arms)
//   off         they leave with the sacks and wait at a station far away. You must have been on a train, tram or bus since: whoever comes by car is sent on. What the police find with you before that is gone
//   sharing     equal parts, one for Rosi, or a small lie. The money has no papers (kind 'black'). Two weeks of quiet, a third guard the next time
// Everything that lies there and where they wait follows from the job, not from chance on the device: with friends later everybody sees the same.
// Save section `coup`: phase 0 nothing · 1 looking and asking · 2 the sacks are outside; know { rounds, hall, yard }, crew [ids], no { id: day }, tries, wins, last, next (first day that it goes again), loot { how, part, sum, crew, at, day, rode, hot }, saucer 0 · 1 with you · 2 back, news, lost, met, day
import { COUP, FINES } from '../data/economy.js';
import { BAKER, CREW, DAY, FRONT, MEET, NEWS, OPEN, PRESS, ROSI, SAID, SHARE, SLOT, TRICK, WHOM, YARD } from '../data/coup.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { opens } from '../state/Hours.js';
import { memory } from '../state/Memory.js';
import { near } from '../state/Near.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { Caption } from '../ui/Caption.js';
import { Fronts } from './Fronts.js';
import { J } from './Jail.js';
import { Stand, bond, euro, note } from './Talk.js';
import { section } from './save.js';
import { send } from './mail.js';

export const C = section('coup', () => ({ phase: 0, know: {}, crew: [], no: {}, tries: 0, wins: 0, last: 0, next: 0, loot: null, saucer: 0, news: null, lost: 0, met: 0, day: 0, slot: 0, asked: '' }));
const hour = () => clock.minute / 60, today = () => clock.livedDay, fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? ''), names = L => (L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] || ''), between = (a, b) => hour() >= a && hour() < b;
const NEED = { quiet: 'hands', trick: 'talk', fire: 'arms' }, WHEN = { quiet: [1, 4], trick: [10, 16], fire: [17, 22] }, MOST = 3, WRITE = ['lea', 'deniz'], KNOW = ['hall', 'rounds', 'yard'], STATION = 'Voltastraße';
/** What still comes by letter, on top of what the police ask in the street. */
const owe = how => COUP.fine[how] - FINES.level[COUP.level[how]][0];
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./couproom.js').then(m => { R = m; }).catch(e => { console.warn('[Coup] room', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
/** Your own part in cents, for so many points of what lies there. */
export const part = (how, pts) => { const [lo, hi] = COUP[how], q = Math.min(1, pts / COUP.full); return pts <= 0 ? 0 : Math.round((q < 0.25 ? lo * q * 4 : lo + (hi - lo) * (q - 0.25) / 0.75) / 100) * 100; };

export class Coup {
  constructor(o) {
    this.o = o; this.t = 1; const icon = (id, label, open) => ({ icon: 'bag', label, open });
    this.fronts = new Fronts(o, [{ id: 'front', ...FRONT, map: icon('front', () => `Counting house · ${opens(OPEN).text}`, () => opens(OPEN).open) }, { id: 'yard', ...YARD, map: icon('yard', () => '', () => false) }]);
    this.rosi = new Stand(o.life2, { id: 'coup:rosi', name: ROSI.name, k: ROSI.k, seed: ROSI.seed, call: ROSI.call, label: () => (C.met ? 'Talk to Rosi' : 'The woman with the bucket'), talk: c => this.talk(c) }, () => this.place(C.met ? STATION : near.station('coup:rosi', { from: 120, to: 1500 }), 11), () => this.waits());
    this.baker = new Stand(o.life2, { id: 'coup:baker', name: BAKER.name, k: BAKER.k, seed: BAKER.seed, call: BAKER.call, label: 'Good morning', talk: c => this.rolls(c) }, () => { const [x, z, a] = YARD.door; return [x + Math.sin(a) * 2.6 + Math.cos(a) * 1.8, z + Math.cos(a) * 2.6 - Math.sin(a) * 1.8, a]; }, () => C.phase === 1 && between(5.5, 7) && C.slot !== today(), 90);
    this.share = new Stand(o.life2, { id: 'coup:share', name: '', label: 'Behind the ticket machine', cast: [], talk: c => this.divide(c) }, () => this.place(C.loot?.at, 12), () => C.phase === 2 && !!C.loot && !this.o.law()?.case);
  }
  fresh() { for (const s of [this.rosi, this.baker, this.share]) s.drop(); this.found = {}; this.cast = ''; }
  /** Somewhere by the exit of this station. */
  place(n, r) { const c = (this.found ||= {}), k = `${n}:${r}`; if (!n) return null; if (c[k]) return c[k]; const st = this.o.city.stations, p = st.places?.find(q => q.n === n); if (!p) return null; const e = st.arrival(p) || { x: p.x, z: p.z, dir: 0, w: 3 }; if (!this.o.city.stream.loaded(e.x, e.z, 40)) return [e.x, e.z, 0]; const q = this.o.points().find({ ...e, dir: e.dir + 0.9 }, r); return q ? (c[k] = [q[0], q[1], q[2], q]) : null; }
  // ── What there is now ──
  get people() { return C.crew.map(id => ({ id, ...CREW[id] })); }
  get seen() { return KNOW.filter(k => C.know[k]).length; }
  has(job) { return this.people.find(p => p.job === job) || null; }
  /** Somebody with a past hears of it sooner. */
  shady() { return memory.priors(null, true) > 0 || (this.o.life?.deal?.count || 0) > 0 || memory.facts().some(f => f.w <= -4); }
  waits() { if (C.phase === 2 || !between(17, 22.5) || J.on) return false; if (C.saucer === 1 || C.lost || C.phase === 1) return true; return today() >= C.next && (C.met || today() >= (this.shady() ? COUP.from : COUP.late)); }
  /** The ways that are open to you at this hour and at this door. */
  ways(door) { return C.phase !== 1 || !this.seen || today() < C.next || this.o.law()?.case ? [] : Object.keys(NEED).filter(h => (h === 'quiet') === (door === 'yard') && between(...WHEN[h]) && (h !== 'trick' || opens(OPEN).open) && this.has(NEED[h])); }
  /** Is there something in your arms that clinks? (data/rides.js) */
  get clinks() { return C.phase === 2; }
  // ── Rosi ──
  async talk(c) {
    const say = ([t, A], f = {}) => c.ask(fill(t, f), A); if (C.saucer === 1) { C.saucer = 2; C.store(); await say(ROSI.back); await say(ROSI.back2); bond('rosi', 4); self.feel('mood', 8); years.mark('swan'); return c.rep(3, 'A saucer has come home'); } if (C.lost) { C.lost = 0; C.store(); return void await say(ROSI.lost); }
    if (!C.met) { await say(ROSI.first); await say(ROSI.first2); const a = await say(ROSI.first3); C.met = 1; if (a) { C.next = today() + 1; C.store(); return void await say(ROSI.sorry); } return this.begin(c, say); }
    if (C.phase === 1) return this.advice(c, say); if (today() < C.next) return void await c.ask(ROSI.rest, ['All right']); if (C.tries) { if (await say(ROSI.new)) { C.next = today() + 3; C.store(); return; } return this.begin(c, say, true); } const a = await say([ROSI.first3[0], ROSI.first3[1]]); if (!a) return this.begin(c, say); C.next = today() + 1; C.store();
  }
  async begin(c, say, again) { C.phase = 1; C.crew = []; C.no = {}; C.know = again ? { hall: C.know.hall } : {}; C.day = today(); C.store(); if (again) return; await say(ROSI.yes); await say(ROSI.yes2); }
  async advice(c, say) {
    const a = await c.ask(ROSI.again, ROSI.againA); if (a === 1) return void await say(ROSI.swan); if (a === 2) { C.phase = 0; C.next = today() + 3; C.crew = []; C.store(); return void await say(ROSI.leave); }
    if (!this.seen) return void await c.ask(ROSI.look, ['I will go and look']); if (!C.crew.length) return void await c.ask(ROSI.people, ['I know a few people']); const how = Object.keys(NEED).filter(h => this.has(NEED[h])); if (!how.length) { const L = [ROSI.hands, ROSI.talk, ROSI.arms]; return void await c.ask(L[today() % 3], ['I will ask around']); } await say(ROSI.go, { how: how.map(h => ROSI.how[h]).join(' ') });
  }
  // ── Looking ──
  learn(k, text) { if (C.know[k]) return; C.know[k] = 1; C.store(); if (text) note(text); }
  async rolls(c) { C.slot = today(); C.store(); if (C.know.yard) return void await c.ask(...BAKER.had); for (const [t, A] of BAKER.t) await c.ask(t, A); this.learn('yard'); }
  /** At the letter slot for a while, two nights or one long look. */
  peep() { if (this.gaze) return; this.gaze = 14; note(SLOT[0]); }
  /** The front office, open to everybody. */
  office() {
    const M = rooms(); if (!M) return void note(SAID.door); const me = this; this.o.enter(() => new M.Count({ how: 'day', crew: [], know: C.know, strict: C.tries, swan: C.saucer > 0, note() {}, talk(r) {
      r.say(r.clerk, 'Coins', async c => { const been = me.jar === today(), a = await c.ask(...(been ? DAY.again : DAY.clerk)); if (been || a) return; if (!c.pay(COUP.jar, 'Counting fee, slip fee')) return; me.jar = today(); await c.ask(...DAY.jar); }); r.spot(-1.6, 1.6, 9.6, () => (C.phase === 1 && !C.know.hall ? 'Look past the glass' : ''), () => me.learn('hall', DAY.look), 2.6);
    } }), FRONT.name, this.fronts.door('front'));
  }
  // ── The crew ──
  /** Somebody you know, in the street: you could ask (Life.extra). → true when that was the talk */
  async extra(id, c) {
    const w = CREW[id]; if (C.phase !== 1 || !w || w.mail || c.first || C.no[id] === today()) return false; const inn = C.crew.includes(id), f = { n: w.n, ask: w.ask }; if (inn) { if (C.asked === `${id}:${today()}`) return false; C.asked = `${id}:${today()}`; C.store(); if (C.crew.length < MOST) return false; if (await c.ask(...WHOM.out)) return false; this.leave(id); await c.ask(WHOM.bye, ['Take care']); return true; }
    C.no[id] = today(); C.store(); if (await c.ask(fill(WHOM.in[0], f), WHOM.in[1])) return false; if (C.crew.length >= MOST) { await c.ask(WHOM.full, ['True']); return true; } if (bond(id) < w.need) { await c.ask(w.no, ['I understand']); return true; } this.join(id); await c.ask(w.yes, ['Good. I will come and get you']); return true;
  }
  join(id) { if (C.crew.includes(id) || C.crew.length >= MOST) return false; C.crew.push(id); C.store(); note(fill(WHOM.join, { n: CREW[id].n })); return true; }
  leave(id) { C.crew = C.crew.filter(q => q !== id); C.store(); }
  /** Lea and Deniz hear about it and write, one a day. */
  write() { if (C.phase !== 1 || today() <= C.day || C.crew.length >= MOST) return; const K = this.o.game.metroEconomy?.contacts, id = WRITE.find(q => !C.no[q] && K?.[q]?.met && bond(q) >= CREW[q].need); if (!id) return; C.no[id] = today(); C.day = today(); C.store(); regie.ask({ id: `coup:${id}:${C.tries}`, channel: 'mail', group: 'people', who: id, days: 4 }); }
  letter(r) {
    const [a, id] = String(r.id).split(':'); if (a !== 'coup') return false; const w = CREW[id]; if (C.phase !== 1 || !w?.mail) return true; if (send(id, w.mail, { key: r.id, name: w.n })) { const m = this.o.game.metroEconomy?.messages?.[0]; if (m) { m.q = r.id; m.act = `coup:${id}`; m.ask = w.a.map(([t, back]) => [t, back, 0]); globalThis.BerlinStreet?.earn(0); } } return true;
  }
  answered(act, i) { const [a, id] = String(act).split(':'); if (a !== 'coup' || i || C.phase !== 1) return; if (!this.join(id)) note(WHOM.full.split('” ')[1] || WHOM.full); }
  // ── Every moment ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); for (const s of [this.rosi, this.baker, this.share]) s.update(dt, x, z); if (this.gaze) { const p = this.fronts.L[0]; if (Math.hypot(p.x - x, p.z - z) > 3.5) { this.gaze = 0; } else if ((this.gaze -= dt) <= 0) { this.gaze = 0; clock.pass(10); this.learn('rounds', SLOT[1]); } }
    if ((this.t -= dt) > 0) return; this.t = 1.5; const p = this.fronts.L[0]; if (Math.hypot(p.x - x, p.z - z) < 130) rooms(); this.write(); if (C.loot) this.dress(); if (C.news && !C.news.sent && today() > C.news.day) { C.news.sent = 1; C.store(); send('kiezblatt', PRESS[C.news.k], { name: 'Kiezblatt', key: `coup:${C.tries}` }); }
  }
  /** You ride: on a train, a tram or a bus above ground, or you have gone down into the U-Bahn. Nobody follows you there. */
  away() { if (C.loot && !C.loot.rode && this.o.city.rail?.ride) { C.loot.rode = 1; C.store(); } }
  sleep() { for (const s of [this.rosi, this.baker, this.share]) s.drop(); this.gaze = 0; if (C.loot && !C.loot.rode) { C.loot.rode = 1; C.store(); } }
  /** Who stands at the meeting point: the people of this job. */
  dress() { const k = `${C.tries}:${C.loot.crew}`; if (this.cast === k || this.share.o) return; this.cast = k; const L = C.loot.crew.map(id => CREW[id]).filter(Boolean), at = [[0, 0], [-1, 0.35], [0.95, 0.3]]; Object.assign(this.share.def, { name: L[0]?.n || '', cast: L.map((w, i) => ({ k: w.k, seed: w.seed, name: w.n, at: at[i], face: i ? (i === 1 ? 0.5 : -0.5) : 0 })), props: [['bags', 1.5, -0.4]] }); }
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; const go = this.ways(p.id)[0]; if (p.id === 'yard') return go ? { text: `🌙 The yard door · with ${names(C.crew.map(i => CREW[i].n))}`, fn: () => this.enter('quiet', x, z) } : { text: 'Anlieferung · shut', fn: () => note('Behind it something is ticking. Perhaps it is only the cold') };
    if (go === 'fire') return { text: '🔔 Break the glass of the red box', fn: () => this.enter('fire', x, z) }; if (go === 'trick') return { text: '📋 “Good morning. Office of Calibration”', fn: () => this.enter('trick', x, z) }; if (opens(OPEN).open) return { text: `🪙 Go in · ${FRONT.name}`, fn: () => this.office() };
    if (C.phase === 1 && !C.know.rounds && (hour() >= 22 || hour() < 5)) return this.gaze ? { text: 'Keep still and count', fn() {} } : { text: 'Look through the letter slot', fn: () => this.peep() }; return { text: `${FRONT.name} · ${opens(OPEN).text}`, fn: () => note('It smells of metal, even through the door') };
  }
  // ── The job ──
  enter(how, x, z) {
    const M = rooms(); if (!M) return void note(SAID.heavy); regie.took('danger'); const crew = this.people, from = [x, z], id = how === 'quiet' ? 'yard' : 'front'; let end = false; const over = f => { if (end) return; end = true; Caption.hide(); f(); };
    this.o.enter(() => new M.Count({ how, crew, know: { ...C.know }, strict: Math.min(2, C.tries), swan: C.saucer > 0,
      note: (k, n) => note(fill(SAID[k] || TRICK[k] || k, { n })), line: (w, t) => { const L = CREW[w.id].psst; Caption.show(fill(L[Math.floor(clock.played) % L.length], { side: t }), w.n, 4); }, hush: () => Caption.hide(), clock: s => Caption.show(`${s}`, how === 'fire' ? 'Until they are here' : 'He is still on the telephone'),
      got: it => { if (it.kind === 'saucer') note(SAID.saucer); }, alarm: () => how === 'quiet' && note(SAID.hot), talk: r => this.scene(r, how, crew), caught: () => over(() => { note(SAID.caught); this.o.fade?.(true, ''); setTimeout(() => { this.o.leave?.(); this.fail(how, from); this.o.fade?.(false); }, 700); }), out: r => over(() => setTimeout(() => this.out(how, r, from), 600)) }), FRONT.name, this.fronts.door(id)); if (SAID[how]) note(SAID[how]); if (how === 'fire') setTimeout(() => note(SAID.fire2), 5000);
  }
  /** By day it begins with a talk: five questions, and whoever sounds like an office gets more time. */
  scene(r, how, crew) {
    if (how !== 'trick') return; const w = crew.find(p => p.job === 'talk'); let done = false; r.say(r.clerk, () => (done ? '' : 'Office of Calibration'), async c => {
      done = true; const g = r.clerk; await c.ask(fill(TRICK.hello[0], { who: w.n }), TRICK.hello[1], g); let ok = 0; const k = Math.floor(chance('coup:talk', String(C.tries)) * TRICK.Q.length), n = 5; for (let i = 0; i < n; i++) { const [t, A, good, yes, no] = TRICK.Q[(k + i) % TRICK.Q.length], a = await c.ask(t, A, g), right = a === good || self.lie('coup', `${C.tries}:${i}`, 0.12); if (right) ok++; await c.ask(right ? yes : no, ['…'], g); }
      if (ok < 3) { await c.ask(TRICK.bad[0], TRICK.bad[1], g); return r.alarm(); } await c.ask(TRICK.good[0], TRICK.good[1], g); r.begin(20 + ok * 7 + (C.know.hall ? 7 : 0) - 6 * Math.min(2, C.tries));
    });
  }
  alarm(how, x, z, cop) { const L = this.o.law(); L?.report?.('coup', x, z, cop ? { by: { cop: true } } : {}); const K = L?.case; if (K) { L.raise(K, COUP.level[how]); if (!cop && this.has('way')) K.wait += 9; } }
  /** Nothing in your hands and somebody at your collar. The others know nothing about you. */
  fail(how, [x, z]) { this.alarm(how, x, z, true); this.o.law()?.letter?.(owe(how)); for (const id of C.crew) bond(id, -1); this.close(COUP.rest); C.lost = 1; C.news = { k: 'fail', day: today() }; C.store(); setTimeout(() => note(SAID.caughtOthers), 4000); }
  /** The job is over, one way or the other: looking and asking begins anew the next time. */
  close(rest) { C.phase = 0; C.tries++; C.last = today(); C.next = today() + rest; C.crew = []; C.know = { hall: C.know.hall }; C.loot = null; C.store(); }
  out(how, r, [x, z]) {
    const cents = part(how, r.pts), crew = [...C.crew], loud = r.alarm || how === 'fire'; if (r.saucer) C.saucer = 1; if (!cents) { if (loud) { this.alarm(how, x, z, r.late > 6); this.close(COUP.rest); C.news = { k: 'fail', day: today() }; } else regie.over('danger'); C.store(); note(SAID.empty); return; }
    const L = crew.includes('gerda') ? MEET.near : MEET.far, at = L[Math.floor(chance('coup:meet', String(C.tries)) * L.length) % L.length]; if (loud) this.alarm(how, x, z, r.late > 6); else regie.over('danger'); this.close(COUP.wait); Object.assign(C, { phase: 2, wins: C.wins + 1, news: { k: how, day: today() }, loot: { how, part: cents, crew, at, day: today(), rode: 0, hot: loud ? 1 : 0 } }); C.store(); this.cast = ''; this.dress(); years.mark('coup'); self.feel('mood', 8); setTimeout(() => note(fill(loud ? SAID.off : SAID.offCalm, { crew: names(crew.map(i => CREW[i].n)), at })), 900);
  }
  /** The police have found it with you (CityPolice.js): as long as nothing has been shared. */
  strip() { const L = C.loot; if (!L) return; for (const id of L.crew) bond(id, -1); Object.assign(C, { phase: 0, loot: null, lost: 1 }); C.store(); this.o.law()?.letter?.(owe(L.how)); note(SAID.gone); }
  // ── Sharing ──
  async divide(c) {
    const L = C.loot; if (!L) return; const W = L.crew.map(id => CREW[id]), n = W[0]?.n || '', of = W.length + 1, say = ([t, A], f = {}) => c.ask(fill(t, { n, at: L.at, ...f }), A);
    if (!L.rode) { const M = [...MEET.near, ...MEET.far].filter(q => q !== L.at); L.at = M[Math.floor(chance('coup:next', `${C.tries}:${L.at}`) * M.length) % M.length]; C.store(); await say(SHARE.car); return; }
    await say(SHARE.hello, { meet: W[0]?.meet || '' }); const sum = L.part * of, a = await say(SHARE.sum, { sum: euro(sum), of: ['one', 'two', 'three', 'four'][of - 1], part: euro(L.part) }); let mine = L.part;
    if (a === 2) { const less = euro(Math.round(sum * 0.8 / 100) * 100); if (self.lie('coup:share', String(C.tries), 0.3)) { mine = Math.round(mine * COUP.lie / 100) * 100; await say(SHARE.lie, { less }); } else { for (const id of L.crew) bond(id, -3); await say(SHARE.liar, { less, sum: euro(sum) }); } } else for (const id of L.crew) bond(id, 1);
    if (a === 1) { const r = Math.round(mine * COUP.rosi / 100) * 100; mine -= r; await say(SHARE.rosi); bond('rosi', 3); self.feel('mood', 6); c.rep(4, 'Somebody has thought of somebody'); } else if (!a) await say(SHARE.equal);
    if (C.loot !== L) return; C.loot = null; C.phase = 0; C.store(); this.cast = ''; c.earn(mine, 'Coins, counted by yourself', { kind: 'black' });
  }
  // ── Elsewhere ──
  /** What the paper writes: phone/WebPage.js. */
  paper() { const n = C.news; return n && today() > n.day && today() - n.day < 8 ? NEWS[n.k] : null; }
  onMap() { const L = C.met ? this.fronts.onMap().slice(0, 1) : [], put = (n, name, label) => { const p = this.o.city.stations.places?.find(q => q.n === n); if (p) L.push({ k: 'people', name, x: p.x, z: p.z, icon: 'person', label }); }; if (C.loot) put(C.loot.at, names(C.loot.crew.map(i => CREW[i].n)), `Waiting at ${C.loot.at}, with something heavy`); else if (C.met && (C.phase === 1 || C.saucer === 1 || C.lost)) put(STATION, ROSI.name, 'In the evening, 17:00 to 22:30'); return L; }
  status() { return { ...C, ways: ['front', 'yard'].flatMap(d => this.ways(d)), seen: this.seen }; }
}
