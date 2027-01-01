// Berlin Life — life/Career: a shift, from the boss at the start to the beer afterwards (roadmap 40). One engine for all careers: who, where and what stands in data/careers.js, what you are there in state/Career.js.
//   a shift    six things to do out of the step you are on (and the one before), and in the middle something between colleagues. You may walk out at any time: what is done is paid
//   the boss   takes you on, watches, warns, gives you a shift of your own for the next step (you may say no), and in the end two ways to choose from
//   colleagues two of the three are there with you. You can swap with them, they write to you, after work they know something that is on (life/Town.js), and with a bond they run into you in the city
//   the jobs that were there already get a boss, two colleagues and a message now and then (SMALL)
// Step 41 (Nightlife & Music) is the eighth career, `music`: the engine did not have to change for it. A career may have `own`: [kind of thing, what a colleague says]: something of yours (state/Goods.js) that you brought along.
import { Fronts } from './Fronts.js';
import { bond, note } from './Talk.js';
import { send } from './mail.js';
import { putOn, wearing } from '../people/Wardrobe.js';
import { chance, dice, look } from '../state/Chance.js';
import { career } from '../state/Career.js';
import { goods } from '../state/Goods.js';
import { clock } from '../state/Clock.js';
import { work, paid } from '../state/Work.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { BOSS, CAREERS, CREW, SMALL } from '../data/careers.js';
import { PAPER } from '../data/permits.js';
import { permits } from './Permits.js';

const BEATS = 6, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], hh = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 ? '30' : '00'}`, cap = t => t[0].toUpperCase() + t.slice(1), key = m => 'job:' + m;
/** Every career pays through here, so that economy.js can see who pays what. */
const PAY = { club: o => work.done('club', o), kitchen: o => work.done('kitchen', o), service: o => work.done('service', o), hotel: o => work.done('hotel', o), backstage: o => work.done('backstage', o), trade: o => work.done('trade', o), crafts: o => work.done('crafts', o), music: o => work.done('music', o) };
let JobRoom = null; const load = () => { if (!JobRoom) void import('./jobroom.js').then(m => { JobRoom = m.JobRoom; }).catch(e => console.error('[Career]', e)); };
export class Career {
  constructor(o) { this.o = o; this.t = 0; this.fronts = new Fronts(o, career.ids.map(id => { const C = CAREERS[id]; return { id, door: C.door, name: C.place, sub: C.sub, col: C.col, sign: C.sign, ink: C.ink, map: { icon: { club: 'note', kitchen: 'kebab', service: 'cutlery', hotel: 'bed', backstage: 'ticket', trade: 'columns', crafts: 'spray', music: 'note' }[id], open: () => this.open(id), label: () => this.about(id) } }; })); this.undress(); }
  open(id) { return !/shut|early/.test(career.can(id)); }
  about(id) { const c = career.of(id), r = career.next(id); return c?.met ? (r ? `Your work · ${career.when(r)}` : 'Your work') : `They are looking for somebody · from ${hh(CAREERS[id].hours[0])}`; }
  // ── The door ──
  at(x, z, hold) {
    if (hold || this.o.busy()) return null; const p = this.fronts.at(x, z); if (!p) return null; const id = p.id, C = CAREERS[id], can = career.can(id), c = career.of(id); if (!/shut|early/.test(can)) return { text: `${c?.met ? 'Go to work' : 'Go in'} · ${C.n.split(',')[0]}`, fn: () => this.enter(id) };
    const r = c?.met ? career.next(id) : career.week(id, 8).find(q => q.day > clock.dayNumber || can === 'early'); return { text: `${C.n.split(',')[0]} · ${can === 'early' ? `from ${hh(C.hours[0] - 0.5)}` : 'nobody there now'}`, fn: () => note(BOSS.shut.replace('{when}', r ? career.when(r) : 'when they are back')) };
  }
  /** back: where you come out again, when it is not the front door (life/Base.js). */
  enter(id, back = null) { if (!JobRoom) { load(); return void note('Somebody is coming to open the door'); } const r = career.now(id), C = CAREERS[id]; this.id = id; this.shift = null; this.o.enter(() => new JobRoom({ C, mates: r.mates.map(m => career.mate(id, m)), spots: q => this.fill(q), tick: (dt, q) => this.tick(dt, q) }), `${C.n} ${clock.dayNumber}`, back || this.fronts.door(id)); }
  // ── The room ──
  fill(r) {
    const { id } = this, C = CAREERS[id]; this.room = r; r.say(r.boss, () => (this.shift ? '' : `Talk to ${C.boss.n}`), c => this.boss(c, r)); for (const w of r.mates) r.say(w, () => (this.shift ? '' : `Talk to ${w.m.n}`), c => this.mate(c, r, w)); for (const s of Object.keys(C.room.at)) r.spot(r.at0[s][0], 1.35, r.at0[s][1], () => this.label(r, s), () => this.press(r, s), 2.5);
  }
  /** Whoever works here has a bond with you, like everybody else in the city. */
  know(m) { const p = this.o.life2()?.person?.(key(m.id)); if (p) { p.met = 1; p.who = m.n; } return p; }
  async boss(c, r) {
    const { id } = this, C = CAREERS[id], B = C.boss, w = r.boss; let q = career.of(id); const ask = (t, a) => c.ask(this.words(t), a, w, B.n), can = career.can(id);
    if (!q?.met) { await ask(B.hi, ['Hello']); if (await ask(`“${C.steps[0].n}. ${C.steps[0].what}” It is not a question.`, BOSS.first)) return void await ask('“Looking is free,” you hear. “Until you are standing in the way.”', ['I will come again']); q = career.hire(id); this.know(B); bond(key(B.id), 1); years.mark('hired'); return this.begin(r); }
    if (can === 'out') return void await ask('“Not yet. Give it some time. Give yourself some, too.”', ['All right']); if (q.back !== q.out && q.out) { q.back = q.out; career.store(); await ask(BOSS.back, ['Thank you']); }
    if (q.step === 4 && q.n >= 35 && !q.end && q.said !== clock.livedDay) { q.said = clock.livedDay; career.store(); await ask(BOSS.end, ['Which ones?']); const i = await ask(`${C.ends[0][0]}, or ${C.ends[1][0].toLowerCase()}?`, [C.ends[0][0], C.ends[1][0], BOSS.stay]); if (i < 2) { q.end = i + 1; career.store(); bond(key(B.id), 3); years.mark('arrived'); self.feel('mood', 8); return void await ask(C.ends[i][1], ['I will not forget it']); } return void await ask('“Good,” you hear. “I did not want to look for anybody new.”', ['See you']); }
    if (can === 'late') return void await ask(BOSS.late, ['Next time']); if (can === 'done') return void await ask(BOSS.done, ['See you']); const now = career.now(id), on = now.on;
    const L = [[on ? 'Begin the shift' : 'I can step in', 'go'], ['Tell me something', 'talk']]; if (career.ready(id)) L.unshift([`On my own: ${C.steps[q.step + 1].n}`, 'trial']); const i = L[await ask(on ? `${B.hi} “${C.steps[q.step].n}, today. With ${r.mates.map(m => m.m.n).join(' and ')}.”` : `“${BOSS.jump}.”`, L.map(a => a[0]))][1];
    if (i === 'talk') { const t = (q.talk[B.id] = (q.talk[B.id] || 0) + 1); if (t === 1 || t % 3 === 0) bond(key(B.id), 1); career.store(); return void await ask(B.talk[(t - 1) % B.talk.length], ['Go on']); }
    const paper = i === 'trial' && career.lacks(id); if (paper) { permits.want(paper); await ask(PAPER[paper].ask, ['I will get it']); note(`${PAPER[paper].icon} ${PAPER[paper].n}: the place is on your map`); return this.begin(r); }
    if (i === 'trial') { const p = C.paper; if (p && q.step + 1 === p[0] && !q.shown) { q.shown = 1; career.store(); await ask(PAPER[p[1]].has, ['Here']); } if (await ask(BOSS.trial.replace('{step}', C.steps[q.step + 1].n), BOSS.trialA)) { await ask(BOSS.no, ['Then as always']); return this.begin(r); } return this.begin(r, true); }
    if (!on) bond(key(B.id), 1); this.begin(r);
  }
  async mate(c, r, w) {
    const { id } = this, q = career.of(id), m = w.m, ask = (t, a) => c.ask(t, a, w, m.n), p = this.know(m); if (!q?.met) return void await ask(`${m.hi} Then: “You have to talk to ${CAREERS[id].boss.n}.”`, ['Thank you']);
    const n = q.talk[m.id] || 0, next = career.week(id, 8).filter(s => s.on && s.day > clock.dayNumber)[0], A = ['Go on', ...(next ? ['Can you take my next shift?'] : []), ...(next && !next.mates.includes(m.id) ? ['Shall we work together next time?'] : [])]; if (q.md !== clock.livedDay) { q.md = clock.livedDay; bond(key(m.id), 1); } q.talk[m.id] = n + 1; career.store(); const i = await ask(n ? m.talk[(n - 1) % m.talk.length] : m.hi, A); if (!i) return;
    const yes = (p?.bond ?? bond(key(m.id))) >= 1; if (!yes) return void await ask(of(CREW.no, m.id, clock.livedDay), ['All right']); career.swap(id, next.day, A[i].startsWith('Can') ? 'off' : [m.id, next.mates[0] === m.id ? next.mates[1] : next.mates[0]]); await ask(of(CREW.yes, m.id, clock.livedDay), ['Thank you']); note(`🗓 ${career.when(next)}: ${A[i].startsWith('Can') ? `${m.n} takes it` : `with ${m.n}`}`);
  }
  words(t, mate = null) { const C = CAREERS[this.id], q = career.of(this.id), m = mate || this.pal || this.room?.mates[0]?.m; return t.replace(/\{boss\}/g, C.boss.n.split(' ')[0]).replace(/\{mate\}/g, m?.n || 'somebody').replace(/\{step\}/g, C.steps[q?.step ?? 0].n); }
  // ── A shift ──
  begin(r, trial = false) {
    const { id } = this, C = CAREERS[id], q = career.of(id), step = Math.min(4, q.step + (trial ? 1 : 0)), R = dice(`${id} ${q.n}`, 'shift', clock.dayNumber), mix = L => L.map(b => [R(), b]).sort((a, b) => a[0] - b[0]).map(b => b[1]), own = mix(C.steps[step].L), more = mix(step ? C.steps[step - 1].L : []); let L = [...own, ...more].slice(0, BEATS); while (L.length < BEATS) L = [...L, ...own].slice(0, BEATS); L = mix(L); for (let i = 1; i < L.length; i++) if (L[i] === L[i - 1]) [L[i], L[0]] = [L[0], L[i]];
    this.shift = { L, i: -1, score: [], trial, day: career.now(id)?.day ?? clock.dayNumber, R, wait: 1.5 }; this.task = null; for (const w of r.mates) this.know(w.m); this.dress(C.wear); note(`👕 ${C.steps[step].n}. You put on what one wears here`);
  }
  tick(dt, r) {
    this.room = r; const S = this.shift, T = this.task; if (!S) return; const w = r.who; if (w && !w.target && S.ask && !r.talker.on) { const f = S.ask; S.ask = null; f(); return; }
    if (T?.k === 'time') { T.t += dt; if (T.t > T.dwell[T.i]) { T.t = 0; T.i++; if (T.i > 4) this.result(r, 0.1, 'Too late. It has decided by itself'); } } else if (T && (T.idle += dt) > 26) { T.idle = 0; const need = T.k === 'carry' ? (T.held ? T.to : T.from) : T.L[T.n]; note(`${this.pal.n}: “${cap(CAREERS[this.id].room.at[need][0])}!”`); S.score.push(0.55); }
    if (S.wait > 0 && !T && !r.talker.on && !S.ask && (S.wait -= dt) <= 0) this.next(r);
  }
  next(r) {
    const S = this.shift, C = CAREERS[this.id]; S.i++; if (S.i) clock.pass(Math.round((C.hours[1] - C.hours[0]) * 60 / BEATS * 0.7)); this.pal = r.mates[S.i % 2].m; if (S.i === 3 && !S.crew) { S.crew = 1; S.i--; return this.crew(r); } if (S.i >= S.L.length) return this.finish(r); const b = S.L[S.i], pal = r.mates[S.i % 2];
    if (b[0] === 'read') { r.guest(b[5], 9600 + Math.floor(S.R() * 380)); S.ask = () => r.play(c => this.read(c, r, b), r.who, () => this.after(r)); return; }
    const text = this.words(b[0] === 'carry' ? b[4] : b[0] === 'order' ? b[1] : b[5]), what = b[0] === 'carry' ? ` (${cap(b[1])}: from ${C.room.at[b[2]][0]} to ${C.room.at[b[3]][0]})` : b[0] === 'time' ? ` (${cap(C.room.at[b[1]][0])})` : ''; r.play(async c => { await c.ask(text + what, ['All right'], pal, pal.m.n); }, pal, () => { if (!this.shift || this.task) return; this.task = b[0] === 'carry' ? { k: 'carry', what: b[1], from: b[2], to: b[3], held: false, miss: 0, idle: 0 } : b[0] === 'order' ? { k: 'order', L: b[2], n: 0, miss: 0, idle: 0 } : { k: 'time', st: b[1], verb: b[2], looks: b[3], right: b[4], i: 0, t: 0, dwell: b[3].map((_, i) => (i === b[4] ? 2.4 : 1.7) + S.R() * 1.9) }; });
  }
  /** Somebody stands in front of you. The answers never lie in the same order. */
  async read(c, r, b) { const S = this.shift, o = b[2].map((_, i) => [S.R(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]), k = o[await c.ask(this.words(b[1]), o.map(i => b[2][i]), r.who)]; S.score.push(b[3][k]); await c.ask(this.words(b[4][k]), ['Go on'], null); if (b[3][k] >= 0.8) self.train?.('talk', 1); r.leaveGuest(); }
  after(r) { const S = this.shift; if (!S) return; r.leaveGuest(); this.task = null; S.wait = 1.6; }
  result(r, q, text) { const S = this.shift; this.task = null; S.score.push(Math.max(0.05, Math.min(1, q))); if (text) note(text); S.wait = 1.8; }
  /** What the yellow button says at a station. */
  label(r, s) { const T = this.task, n = CAREERS[this.id].room.at[s][0]; if (!T || r.talker.on) return ''; if (T.k === 'time') return s === T.st ? `${T.looks[T.i]} · ${T.verb}` : ''; if (T.k === 'carry') return T.held ? `Put it down · ${n}` : `Take it here · ${n}`; return `Now ${n}`; }
  press(r, s) {
    const T = this.task; if (!T) return; T.idle = 0; if (T.k === 'time') { const d = Math.abs(T.i - T.right); return this.result(r, d ? (d === 1 ? 0.5 : 0.15) : 1, d ? (T.i < T.right ? 'Too early. It holds it against you for a moment' : 'A little too late') : '✓ Exactly then'); }
    if (T.k === 'carry') { const want = T.held ? T.to : T.from; if (s !== want) { T.miss++; return void note(T.held ? 'It does not belong there' : 'There is nothing like that here'); } if (!T.held) { T.held = true; return void note(`You have it: ${T.what}`); } return this.result(r, 1 - T.miss * 0.3, '✓ It stands where it belongs'); }
    if (s !== T.L[T.n]) { T.miss++; return void note(`${this.pal.n}: “Not that. Not yet.”`); } if (++T.n < T.L.length) return void note(`✓ ${cap(CAREERS[this.id].room.at[s][0])}`); this.result(r, 1 - T.miss * 0.3, '✓ In that order');
  }
  /** In the middle of the shift: two who do not get on, or somebody who tells you something. */
  crew(r) {
    const { id } = this, C = CAREERS[id], [a, b, t] = C.clash, both = r.mates.map(w => w.m.id), S = this.shift, q = career.of(id); if (both.includes(a) && both.includes(b) && (q.cl || -9) < clock.dayNumber - 2) { q.cl = clock.dayNumber; return r.play(async c => { const k = await c.ask(t, CREW.clashA, r.mates[0], ''); S.score.push(CREW.clashQ[k]); for (const m of both) bond(key(m), k === 1 ? 1 : k ? 0 : -1); await c.ask(CREW.clashR[k], ['Go on'], null); }, r.mates[0], () => this.after(r)); }
    const w = r.mates[S.R() < 0.5 ? 0 : 1], n = q.talk[w.m.id] || 0; q.talk[w.m.id] = n + 1; career.store(); r.play(async c => { await c.ask(n ? w.m.talk[(n - 1) % w.m.talk.length] : w.m.hi, ['Go on'], w, w.m.n); }, w, () => this.after(r));
  }
  finish(r) {
    const { id } = this, C = CAREERS[id], S = this.shift, G = C.own ? goods.of(C.own[0]) : [], g = G.length ? of(G, id, 'own', clock.dayNumber) : null, q = Math.min(1, this.mean(S) + (g ? 0.04 : 0)), T = S.trial; this.shift = this.task = null; const boss = r.boss, pal = r.mates[0].m; this.pal = pal; r.play(async c => {
      const R = this.pay(S, q, 1), k = career.of(id), say = (t, a) => c.ask(this.words(t), a, boss, C.boss.n); for (const w of r.mates) bond(key(w.m.id), 1); years.mark('shift'); if (T) { if (R.up) { years.mark('promoted'); self.feel('mood', 6); bond(key(C.boss.id), 1); await say(BOSS.up, ['Thank you']); } else await say(BOSS.notyet, ['Next time']); } else await say(of(q > 0.78 ? BOSS.good : q >= 0.5 ? BOSS.fine : BOSS.bad, id, k.n), ['See you']);
      if (g && q > 0.5) await c.ask(this.words(C.own[1]).replace('{r}', `“${goods.type(g.t).n}”`), ['I did'], r.mates[0], pal.n);
      if (R.warn) await say(BOSS.warn, BOSS.warnA); if (R.out) { years.mark('sacked'); await say(BOSS.out, ['I understand']); return; } if (career.ready(id) && !T && !career.lacks(id)) await say(`“Next time you do it on your own: ${C.steps[k.step + 1].n}. If you want to.”`, ['We will see']);
      const f = this.o.life?.town, e = f && !f.mate && town.pick(...f.here || [C.door[0], C.door[1]], { soon: 4, name: id }), w = r.mates[1]; if (e && look() < 0.65) { if (!(await c.ask(town.fill(of(CREW.after, id, k.n).replace('{mate}', w.m.n), e), CREW.afterA, w, w.m.n))) { town.hear(e, w.m.n, key(w.m.id)); this.leaving = [{ id: key(w.m.id), k: w.m.k, seed: w.m.seed, name: w.m.n }, e]; note('Go out by the door. They are waiting outside'); } }
    }, boss);
  }
  mean(S) { return S.score.length ? S.score.reduce((a, b) => a + b, 0) / S.score.length : 0.4; }
  /** part: how much of the shift you were there. */
  pay(S, q, part) { const { id } = this, R = career.finish(id, q, S.trial && part === 1, S.day), W = PAY[id]({ q, part, where: CAREERS[id].n.split(',')[0] }); note(`💶 ${paid(W)}`); this.undress(); return R; }
  // ── Clothes ──
  dress(wear) { const D = career.data; if (!D.coat) D.coat = wearing().on; career.store(); putOn({ on: wear }); }
  undress() { const D = career.data; if (!D.coat) return; putOn({ on: D.coat }); D.coat = null; career.store(); }
  // ── Messages ──
  /** Once a lived day at most: a colleague who wants to swap, or somebody from a job that you do now and then. */
  ask() {
    const D = career.data; if (D.d === clock.livedDay) return; D.d = clock.livedDay; career.store(); const H = career.hired().filter(id => !career.out(id)), J = Object.keys(SMALL).filter(j => work.times(j) > 1 && !D.s[j]); if (chance('work', 'message') > 0.5) return;
    if (H.length && (!J.length || chance('work', 'who') < 0.6)) { const id = of(H, 'work', 'where'), r = career.week(id, 6).find(q => !q.on && q.day > clock.dayNumber), m = r && career.mate(id, r.mates[0]); if (r && !(career.of(id).swaps[r.day])) regie.ask({ id: `career:${id}`, channel: 'mail', group: 'work', who: key(m.id), days: 0, data: { id, day: r.day } }); return; }
    if (J.length) { const j = of(J, 'work', 'job'); regie.ask({ id: `career:small:${j}`, channel: 'mail', group: 'work', who: j, days: 1, data: { j } }); }
  }
  letter(r) {
    if (!String(r.id).startsWith('career:')) return false; const put = (from, text, name, act, ask, x) => { if (!send(from, text, { name })) return; Object.assign(this.o.game.metroEconomy.messages[0], { q: 'x', act, ask, ...x }); }; if (r.data.j) { const q = SMALL[r.data.j], [t, a, b, x, y] = q.L[0]; career.data.s[r.data.j] = 1; career.store(); put('job-' + r.data.j, t, q.mates[0][0], 'jobtalk', [[a, x, 0], [b, y, 0]], {}); return true; }
    const f = career.face(r.who), R = career.roster(r.data.id, r.data.day); if (!f || !R || R.on || r.data.day <= clock.dayNumber) return true; const d = career.when(R).split(',')[0], day = d === 'Tomorrow' ? d : `on ${d}`, t = of(CREW.ask, r.id, clock.livedDay).replace('{day}', day); put(r.who, t[0].toUpperCase() + t.slice(1), f.name, 'swap', CREW.askA.map((a, i) => [a, CREW.askR[i], i ? 0 : 1]), { job: r.data.id, day0: r.data.day }); return true;
  }
  answered(act, i, m) { if (act !== 'swap' || i || !career.of(m.job)) return; career.swap(m.job, m.day0, 'on'); }
  // ── The parts of Life ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); if (this.shift) this.left(); if (this.leaving) { const [f, e] = this.leaving; this.leaving = null; const T = this.o.life?.town; if (T) { T.here = [x, z]; T.follow(f, e); } }
    if ((this.t -= dt) > 0) return; this.t = 1.7; if (this.fronts.L.some(p => Math.hypot(p.x - x, p.z - z) < 90)) load(); if (career.data.coat && !this.room?.group.visible) this.undress(); this.ask();
  }
  /** You went out before it was over. What is done is paid, and nobody counts it against you. */
  left() { const S = this.shift; this.shift = this.task = null; const n = Math.max(0, S.i); if (n < 2) { this.undress(); return void note('You have hung the work clothes back. It had hardly begun'); } this.pay(S, Math.max(0.5, this.mean(S)), Math.max(0.3, n / BEATS)); }
  away() { if (this.shift) this.left(); }
  fresh() { this.shift = this.task = null; career.reload(); this.undress(); }
  onMap() { return this.fronts.onMap(); }
}
