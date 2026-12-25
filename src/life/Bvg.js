// Berlin Life — life/Bvg: working for the BVG (roadmap 25). One door, two trades: the lost property office and the driver's cab. Words, things and runs: data/bvg.js. Rooms: bvgrooms.js. Pay: work.done('fundbuero') and work.done('bvg').
//   lost property   people say what they have lost, never what it looks like: go along the shelf, read the labels, take the right one. Now and then you bring something back to somebody yourself
//   driving         Jolanda Ruppert: three times on the platform, then you drive with her beside you, after ten times alone, after thirty the night line. The stick is the lever: forward = power, back = brake
// Save section `bvg`: met, jo, home { id, day } what you are carrying to somebody, had [ids], best (how well you drive), day
import { DOOR, HI, HOMEWARD, JO, LOST, PLATFORM, RUNS, SAY, WHEN } from '../data/bvg.js';
import { clock } from '../state/Clock.js';
import { later, opens } from '../state/Hours.js';
import { dice, pick } from '../state/Chance.js';
import { self } from '../state/Self.js';
import { high } from '../state/High.js';
import { paid, work } from '../state/Work.js';
import { years } from '../state/Years.js';
import { Fronts } from './Fronts.js';
import { Stand, note } from './Talk.js';
import { registered } from './story.js';
import { section } from './save.js';

const B = section('bvg', () => ({ met: 0, jo: 0, home: null, had: [], best: 0, night: 0 })), hour = () => clock.minute / 60, mix = (L, r) => L.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./bvgrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Bvg] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
export const open = () => opens(WHEN).open;

export class Bvg {
  constructor(o) {
    this.o = o; this.t = 1; this.fronts = new Fronts(o, [{ ...DOOR, map: { icon: 'bag', open: () => open() || this.night, label: () => `${registered() ? 'Lost property office, and the way into the cab of a U-Bahn' : 'Work for you as soon as you have your Anmeldung'} · ${!open() && this.night ? 'Night line until 3:00' : opens(WHEN).text}` } }]);
    this.stands = HOMEWARD.map(h => new Stand(o.life2, { id: `home-${h.id}`, cast: [{ k: h.who[0], seed: h.who[1], name: h.who[2] }], label: 'Bring something back', talk: c => this.back(c, h) }, () => { const S = o.city.stream; if (!S.loaded(h.at[0], h.at[1], 25)) return [...h.at, 0]; const [x, z] = S.freeNear(...h.at); return [x, z, h.who[1] % 6]; }, () => B.home?.id === h.id && hour() > 8 && hour() < 22));
  }
  update(dt, x, z) { this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1.5; const p = this.fronts.L[0]; if (Math.hypot(p.x - x, p.z - z) < 90) rooms(); }
  at(x, z, hold) { if (hold || this.o.drive()?.kind || !this.fronts.at(x, z)) return null; const late = this.night; return { text: open() || late ? '☂️ Go in · BVG Fundbüro' : `BVG Fundbüro · ${later(WHEN)}`, fn: () => (open() || late ? this.enter() : note(HI.closed)) }; }
  /** After thirty runs Jolanda is there on weekend nights as well. */
  get night() { return work.times('bvg') >= 30 && (clock.weekday > 3) && (hour() >= 21 || hour() < 3); }
  enter() { const M = rooms(); if (!M) return void note('The door sticks. Try again in a moment'); this.o.enter(() => new M.Office({ day: open(), shelf: () => mix(LOST.map((q, i) => [i, ...q]), dice('fund', clock.dayNumber)).slice(0, 14).sort((a, b) => a[1].localeCompare(b[1])), spots: r => this.office(r) }), DOOR.name, this.fronts.door('bvg')); }
  office(r) {
    if (r.pet) r.say(r.pet, () => (this.shift ? '' : B.met ? 'Talk to Frau Petersen' : 'Talk to her'), c => this.petersen(c, r)); r.say(r.jo, () => (this.shift ? '' : B.jo ? 'Talk to Jolanda Ruppert' : 'Talk to the woman with the keys'), c => this.jolanda(c, r)); this.shift = null;
    for (const s of r.shelf) r.spot(s.x, s.y, s.z, () => (this.shift ? `Take this one · ${s.q[3]}`.slice(0, 90) : s.q[3]), () => { if (!this.shift) return void note(s.q[3]); this.give(r, s); }, 1.7, s.g);
  }
  // ── Lost property ──
  async petersen(c, r) {
    const w = r.pet, say = ([t, A]) => c.ask(t, Array.isArray(A) ? A : [A], w); if (B.home) { const h = HOMEWARD.find(q => q.id === B.home.id); return void await c.ask(`“You still have ${h.thing} with you. Somebody is waiting for that.”`, ['I am on my way'], w); }
    if (!B.met) { if (await say(HI.met)) return; B.met = 1; B.store(); } if (!registered()) return void await say(HI.paper); if (!work.left('fundbuero')) return void await c.ask('“That is enough for you. You are already looking at me as if I were an umbrella.”', ['Until next time'], w); const q = work.offer('fundbuero'); if (await c.ask(`“Shift? €${(q.pay / 100).toFixed(2)}, on Friday, and what people press into your hand is yours.”`, ['Yes', 'Not today'], w)) return; await say(HI.shift); this.begin(r);
  }
  /** Four people, one after the other. */
  begin(r) { const have = r.shelf.filter(s => s.g.visible); this.shift = { r, L: mix(have, dice('fund:who', clock.dayNumber, work.times('fundbuero'))).slice(0, 4), i: -1, ok: 0, miss: 0 }; this.next(); }
  next() { const S = this.shift; if (!S) return; if (++S.i >= S.L.length) return this.end(); S.tries = 0; S.r.come(S.i, () => { const w = S.r.guest; S.r.play(async c => { await c.ask(S.L[S.i].q[4], ['I will have a look'], w); }, w); }); }
  give(r, s) {
    const S = this.shift, w = r.guest; if (!w || r.talker.on) return; if (r.walking) return void note('Wait until somebody is standing there'); const right = s === S.L[S.i]; r.play(async c => { if (right) { if (!S.tries) S.ok++; s.g.visible = false; await c.ask(pick(SAY.right, String(S.i)), ['Here you are'], w); this.after = 1; } else { S.tries++; S.miss++; await c.ask(pick(SAY.wrong, String(S.miss)), S.tries > 1 ? [`Read out: “${S.L[S.i].q[3]}”`.slice(0, 64)] : ['I will look again'], w); } }, w, () => { if (this.after) { this.after = 0; r.go(() => this.next()); } });
  }
  end() {
    const S = this.shift, r = S.r, q = Math.max(0, (S.ok * 1.0 + (S.L.length - S.ok) * 0.35) / S.L.length); this.shift = null; clock.pass(180); const p = work.done('fundbuero', { q, label: 'Lost property office', where: 'Rudolfstraße' }); years.mark('found', S.L.length); self.feel('mood', 3); note(`☂️ ${S.ok} of ${S.L.length} at the first try · ${paid(p)}`);
    r.play(async c => { const n = work.times('fundbuero'), L = HOMEWARD.filter(h => !B.had.includes(h.id)); if (n >= 2 && n % 2 === 0 && L.length) { const h = L[(n / 2 | 0) % L.length]; await c.ask(`“One more thing,” says Frau Petersen. “${h.msg}”`, ['I will bring it round'], r.pet); B.home = { id: h.id, day: clock.livedDay }; B.store(); globalThis.BerlinWalk3D?.goTo?.(h.at[0], h.at[1], h.who[2], { own: true }); } else await c.ask(HI.done[0], [HI.done[1]], r.pet); }, r.pet);
  }
  async back(c, h) { const [t, A, L] = h.talk, a = await c.ask(t, A); await c.ask(L[a], ['Take care']); B.had.push(h.id); B.home = null; B.store(); c.earn(800, 'Somebody was pleased'); c.rep(3, 'You brought something back'); years.mark('brought'); self.feel('mood', 6); }
  // ── Driving ──
  async jolanda(c, r) {
    const w = r.jo, say = (t, A) => c.ask(t, Array.isArray(A) ? A : [A], w); if (!B.jo) { if (await say(...JO.first)) return; B.jo = 1; B.store(); } if (!registered()) return void await say(...HI.paper); const off = high.unfit(); if (off) return void await say(`Beside the door hangs a tube, and you have to blow into it before every shift. It reads: ${off}. “Go home,” says Jolanda. She is not angry. That is worse. “Eight hundred people sit behind you in there.”`, 'You are right'); if (!work.left('bvg')) return void await (work.offer('bvg'), say(...(clock.weekday > 3 ? JO.week : JO.none)));
    const q = work.offer('bvg'), n = q.n; if (n === 0 || n === 3 || n === 10 || n === 30) await say(JO.steps[q.step], 'Understood'); if (q.step === 0) { if (await say(`“Platform, one shift, €${(q.pay / 100).toFixed(2)} on Friday. ${n ? `That is number ${n + 1} of 3.` : 'You get a yellow waistcoat. It suits nobody.'}”`, ['Give me the waistcoat', 'Not today'])) return; return this.platform(c); }
    const L = mix(RUNS, dice('bvg', clock.dayNumber)).slice(0, 2), a = await say(`“€${(q.pay / 100).toFixed(2)}, on Friday. Which one?”`, [...L.map(l => `${l.line} to ${l.to}`), 'Not today']); if (a > 1) return; this.drive(L[a], q.step);
  }
  async platform(c) {
    const r = dice('bvg:platform', clock.dayNumber), L = mix(PLATFORM, r).slice(0, 5); let ok = 0; for (const [t, A, end] of L) { const M = mix(A, r), a = await c.think(t, M); if (M[a] === A[0]) { ok++; await c.think(end, ['On we go']); } else await c.think('It works out somehow. But a colleague was quicker and did it better, and she has seen that you have seen it.', ['On we go']); }
    clock.pass(240); const p = work.done('bvg', { q: ok / 5, label: 'On the platform', where: 'BVG' }); years.mark('bvg'); note(`🦺 ${ok} of 5 · ${paid(p)}`); c.rep(ok > 3 ? 2 : 0); if (p.up) await c.think('“That is three,” says Jolanda Ruppert on the telephone. “Next time you come down with me. Bring gloves.”', ['Gloves!']);
  }
  drive(run, step) {
    const M = R, n = step === 1 ? 4 : step === 2 ? 6 : 7, from = run.stops.length - n, off = from > 0 ? Math.floor(dice('bvg:run', clock.dayNumber)() * (from + 1)) : 0, night = this.night; this.o.leave(); setTimeout(() => this.o.enter(() => new M.Cab({ run, stops: run.stops.slice(off, off + n), walls: run.wall.slice(off, off + n), teach: step === 1, night, seed: clock.dayNumber, spots() {}, say: t => note(t), over: q => this.over(q, run, night) }), `${run.line} ${run.to}`, this.fronts.door('bvg')), 350);
  }
  over(q, run, night) { if (!q.done) { note('Jolanda takes over. “It happens,” she says. “Come back tomorrow.”'); setTimeout(() => this.o.leave(), 1200); return; } clock.pass(night ? 240 : 200); const p = work.done('bvg', { q: q.q, label: `${run.line}, driver`, where: 'BVG', more: night ? 600 : 0 }); if (q.q > B.best) { B.best = q.q; } if (night) B.night++; B.store(); years.mark('bvg'); self.train('drive', 3); self.feel('mood', q.q > 0.7 ? 5 : 1); note(`🚇 Stops ${Math.round(q.stop * 100)} % · on time ${Math.round(q.time * 100)} % · ride ${Math.round(q.ride * 100)} % · ${paid(p)}`); setTimeout(() => { this.o.leave(); note(q.q > 0.85 ? JO.after[1].replace(/[“”]/g, '') : JO.after[q.q > 0.6 ? 2 : 0].replace(/[“”]/g, '')); }, 2600); }
  onMap() { return this.fronts.onMap(); }
  sleep() { for (const s of this.stands) s.drop(); this.shift = null; }
  async poke(rnd, tell) {
    const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, c = { ask: say, think: say, note: t => tell(t, 'note'), time() {}, rep: (n, w) => w && tell(w, 'note'), has: () => false, take: () => true, give() {}, pay: () => true, earn() {}, money: () => 9000 }, keep = JSON.stringify(B), h = HOMEWARD[rnd(HOMEWARD.length)], r = { pet: {}, jo: {}, shelf: [] }, b = this.begin, d = this.drive; this.begin = this.drive = () => {};
    B.met = rnd(2); B.jo = rnd(2); B.home = rnd(4) ? null : { id: h.id }; for (const q of [h.msg, LOST[rnd(LOST.length)][3], ...SAY.right, ...SAY.wrong]) tell(q, 'text'); try { await [() => this.petersen(c, r), () => this.jolanda(c, r), () => this.back(c, h), () => work.left('bvg') && this.platform(c)][rnd(4)](); } finally { this.begin = b; this.drive = d; for (const k in B) delete B[k]; Object.assign(B, JSON.parse(keep)); B.store(); }
  }
}
