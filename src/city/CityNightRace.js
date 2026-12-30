// Berlin Life — CityNightRace (24 Dec 2026, roadmap 8e): on Wednesdays and Saturdays, from ten at night, there is a race somewhere in Berlin. It is not allowed.
//   where    one street a night, one of the three starts nearest to where you are when you look at it first that day (state/Near.js, RACES in data/underworld.js); the way itself comes from CityRoute, by car
//   start    Rafik stands on the pavement with two friends, three cars stand at the kerb. You drive up, he comes to your window, you put money in (Encounters.js)
//   race     the others are cars of the traffic with a way of their own (`c.racer` in CityLife.drive): no red lights, round whatever is in the way, a little slower far ahead of you and a little
//            faster far behind. Lights in the street show where to go; nobody checks which way you take in between
//   police   on some nights somebody calls them (from the date and the hour); a patrol that sees you always does (CityPolice.report 'race')
// Runs as a job of CityPlay (`play.job`), so it cannot be mixed with a taxi ride. Save section `races` { runs, wins, best: { id: seconds } }. Console: BerlinWalk3D.night().race.status(), .force('kma')
import { DRIVERS, HOURS, NIGHTS, RACES, RAFIK, STAKES } from '../data/underworld.js';
import { TOP } from '../data/cars.js';
import { clock } from '../state/Clock.js';
import { near } from '../state/Near.js';
import { limit } from '../state/Limit.js';
import { special } from '../state/SpecialDay.js';
import { readSection, writeSection } from '../state/Store.js';
import { route } from './CityRoute.js';

const h = n => { const s = Math.sin(n * 91.7 + 2.3) * 43758.5453; return s - Math.floor(s); }, euro = c => `€${(c / 100).toFixed(2).replace('.00', '')}`, mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, one = L => L[Math.floor(h(special.day.n + L.length) * L.length)], LEN = { car_hatch: 4.05, car_old: 4.55, car_suv: 4.36, car_sedan: 4.75, car_wagon: 4.75 }, GATE = 900, TH = ['', '1st', '2nd', '3rd', '4th'];
/** A line you drive along: [x, z] with the metres from the start. f = 1 in the lane, 0 in the middle of the street. */
export function track(P, f) { const L = P.q.map(([x, z, , mx, mz]) => [mx + (x - mx) * f, mz + (z - mz) * f]).filter((p, i, A) => !i || Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 0.5); L.at = [0]; for (let i = 1; i < L.length; i++) L.at.push(L.at[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return L; }
const BOOK = { where: 'Rafik', src: 'race' };
export class CityNightRace {
  /** o: { city, play, drive(), law(), life2(), say(text), earn(cents), pay(cents, what), go(x, z, name), stop() } */
  constructor(o) { Object.assign(this, o); this.save = { runs: 0, wins: 0, best: {}, ...(readSection('races') || {}) }; this.t = 0; this.meet = null; this.R = null; this.quietTill = 0; }
  get day() { return (clock.weekday + (clock.minute < 720 ? 6 : 0)) % 7; }
  get night() { const m = clock.minute / 60; return (m >= HOURS[0] || m < HOURS[1]) && (!!this.forced || NIGHTS.includes(this.day) && limit.left('race') > 0); }
  /** The night belongs to the day on which it began. */
  get date() { return special.day.n * 7 + this.day; }
  get tonight() {
    if (this.forced) return this.forced; if (this.tn?.[0] === this.date) return this.tn[1]; const a = near.here(), id = a && this.city.stations.places?.length ? near.pin(`race:${this.date}`, () => { const L = RACES.filter(r => r.id !== this.bad).map(r => { const p = this.spot(r.from); return p && [Math.hypot(p[0] - a[0], p[1] - a[1]), r.id]; }).filter(Boolean).sort((p, q) => p[0] - q[0]).filter((q, _, A) => q[0] < A[0][0] * 1.5 + 1200).slice(0, 3); return L.length ? L[Math.floor(h(this.date) * L.length)][1] : null; }, 2) : null, r = RACES.find(q => q.id === id);
    if (r) this.tn = [this.date, r]; return r || RACES[Math.floor(h(this.date) * 5)];
  }
  spot(p) { if (Array.isArray(p)) return p; const q = this.city.stations.places?.find(k => k.n === p); return q ? [q.x, q.z] : null; }
  // ── The meeting ──
  /** The way of tonight, and where everybody stands. */
  async prepare(r) {
    if (this.busy) return; this.busy = true; try {
      const a = this.spot(r.from), b = this.spot(r.to); if (!a || !b) return; const P = await route(...a, ...b, 'car'); if (!P || P.l.at(-1) < 1200) { this.bad = r.id; return; }
      const W = [0.95, 0.5, 0.1].map(f => track(P, f)), T = track(P, 0.7), S0 = 34, end = T.at.at(-1) - 12, gates = []; for (let s = S0 + GATE; s < end - 350; s += GATE) gates.push(this.along(T, s)); gates.push(this.along(T, end)); this.plan = { r, T, W, S0, end, gates, start: this.along(T, S0) };
    } finally { this.busy = false; }
  }
  /** Point and direction s metres along a line. */
  along(L, s) { let i = 1; while (i < L.length - 1 && L.at[i] < s) i++; const a = L[i - 1], b = L[i], k = Math.max(0, Math.min(1, (s - L.at[i - 1]) / (L.at[i] - L.at[i - 1] || 1))); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[1] - a[1], b[0] - a[0]), s, i }; }
  /** From the lane to the right: the kerb, and the pavement behind it. */
  kerb(p) { const S = this.city.stream, nx = -Math.sin(p.a), nz = Math.cos(p.a); let k = 0; while (k < 14 && S.nav(p.x + nx * (k + 0.5), p.z + nz * (k + 0.5)) === 1) k += 0.5; let w = k + 1; while (w < k + 12 && !(S.nav(p.x + nx * w, p.z + nz * w) !== 1 && S.free(p.x + nx * w, p.z + nz * w, 0.6))) w += 0.5; return { x: k - 1.15, w, nx, nz }; }
  gather() {
    const { plan } = this, E = this.life2(), life = this.city.life, p = plan.start, K = this.kerb(p), D0 = Math.floor(h(this.date + 0.5) * DRIVERS.length), cars = [0, 1, 2].map(i => { const q = this.along(plan.T, plan.S0 - 9 - i * 7), k = this.kerb(q), [who, n, col] = DRIVERS[(D0 + i * 2) % DRIVERS.length], x = q.x + k.nx * k.x, z = q.z + k.nz * k.x; return { n, col, who, racer: true, halt: true, seed: 400 + i, edge: null, path: [[x, z]], k: 1, v: 0, vmax: 0, stuck: 0, h: { len: LEN[n] }, x, z, a: q.a }; });
    life.cars.push(...cars); const x = p.x + K.nx * K.w, z = p.z + K.nz * K.w, o = E.add('x:race', { talk: c => this.talk(c), label: 'Ask about the cars', reach: 3, stayNear: 9, cast: [{ k: 'm_club', seed: 812, at: [0, 0], name: 'Rafik' }, { k: 'f_club', seed: 77, at: [-1.6, 0.5], face: 0.6, chat: true }, { k: 'm_hoodie', seed: 341, at: [-2.4, -0.3], face: 1.4 }] }, { x, z, yaw: Math.atan2(-K.nx, -K.nz) }, { fixed: true }); this.meet = { cars, o, x, z, key: this.date };
  }
  /** Everybody goes home. */
  scatter() { const M = this.meet; if (!M) return; this.meet = null; this.life2()?.drop('x:race'); if (!this.R) for (const c of M.cars) this.off(c); }
  off(c) { if (!this.city.life.cars.includes(c)) return; c.racer = c.halt = false; this.law().home(c); }
  update(dt, x, z) {
    if (this.R) return; if ((this.t -= dt) > 0) return; this.t = 0.6; const r = this.tonight, on = this.night && this.bad !== r.id && this.raced !== this.date; if (this.meet && (!on || Math.hypot(this.meet.x - x, this.meet.z - z) > 260 || this.plan?.r !== r)) { if (!this.life2()?.talk) this.scatter(); return; }
    if (!on || this.meet) return; const a = this.spot(r.from); if (!a || Math.hypot(a[0] - x, a[1] - z) > 210) return; if (this.plan?.r !== r) { this.plan = null; void this.prepare(r).catch(e => console.error('[City] race', e)); return; } const p = this.plan.start; if (this.city.stream.loaded(p.x, p.z, 60) && this.life2()) this.gather();
  }
  /** What the yellow button does while you sit in a car and stand still. */
  wheel(x, z) { const M = this.meet; if (!M || this.R || this.play.job || this.law().case || performance.now() < this.quietTill || Math.hypot(M.x - x, M.z - z) > 24 || this.life2().talk || this.coming) return null; return { text: `🏁 Race tonight · ${this.plan.r.name}`, fn: () => this.come() }; }
  /** Rafik walks up to your window. */
  come() { const D = this.drive(), w = this.meet.o.cast[0], k = Math.cos(D.a), s = Math.sin(D.a), side = Math.sign(-(w.pos.x - D.x) * s + (w.pos.z - D.z) * k) || 1; this.coming = true; w.p = { ...w.p, still: true }; w.pace = 3.2; w.to(D.x + k * 0.35 - s * side * 1.6, D.z + s * 0.35 + k * side * 1.6); const t0 = performance.now(), look = setInterval(() => { const M = this.meet, D2 = this.drive(); if (!M || D2.kind !== 'car' || D2.speed > 2 || performance.now() - t0 > 14000) { clearInterval(look); this.coming = false; return; } if (w.target && Math.hypot(w.pos.x - D2.x, w.pos.z - D2.z) > 2.6) return; clearInterval(look); this.coming = false; w.target = null; w.home = w.face = Math.atan2(D2.x - w.pos.x, D2.z - w.pos.z); M.o.x = w.pos.x; M.o.z = w.pos.z; M.o.done = false; if (!this.life2().talk) this.life2().begin(M.o); }, 120); }
  async talk(c) {
    const again = () => setTimeout(() => { if (this.meet) this.meet.o.done = false; }, 1500); if (this.drive().kind !== 'car') { await c.ask(one(RAFIK.walk), ['All right']); return again(); }
    const n = await c.ask(RAFIK.hello.replace('%', this.plan.r.name), [...STAKES.map(s => `Put in ${euro(s)}`), 'Not tonight']); if (n === STAKES.length) { this.quietTill = performance.now() + 45000; await c.ask(RAFIK.off, ['Good night']); return again(); } if (c.money() < STAKES[n]) { this.quietTill = performance.now() + 20000; await c.ask(RAFIK.poor, ['I will be back']); return again(); }
    await c.ask(RAFIK.go, ['Let us go']); if (!this.pay(STAKES[n], 'the stake', BOOK)) return again(); this.begin(STAKES[n]); setTimeout(() => { const w = this.meet?.o.cast[0]; if (w) { w.pace = 2.6; w.to(this.meet.x, this.meet.z); } }, 200);
  }
  // ── The race ──
  begin(stake) {
    const own = this.drive().mine, fast = own ? Math.max(0.94, Math.min(1.42, this.drive().gear.top / TOP)) : 1;   // in a car of your own the others bring something that belongs to it
    const { plan, meet } = this, now = performance.now(); this.raced = this.date; limit.use('race'); this.save.runs++; this.store(); const R = (this.R = { stake, plan, cars: meet.cars, t0: now + 4200, gate: 0, i: 1, s: plan.S0, order: [], told: 4, id: plan.r.id, call: h(this.date + Math.floor(clock.minute / 60) * 0.31) < 0.4 ? 30 + h(this.date + 0.7) * 45 : 1e9 });
    R.cars.forEach((c, i) => { const L = plan.W[i], from = L.at.findIndex(s => s > plan.S0 + 6); c.line = L; c.path = [[c.x, c.z], ...L.slice(from)]; c.from = from - 1; c.k = 1; c.done = c.home = false; c.s = plan.S0 - 9 - i * 7; c.base = (19.5 + h(this.date + i * 0.17) * 2.2) * fast; }); this.play.job = { kind: 'night', tick: (t, me, dt) => this.tick(t, me, dt), text: () => this.text(), end: () => this.finish(0) }; this.aim();
  }
  aim() { const R = this.R, g = R.plan.gates[R.gate]; this.play.aim(g.x, g.z, R.gate === R.plan.gates.length - 1 ? 'Finish' : `${R.plan.r.name} · ${R.gate + 1} of ${R.plan.gates.length}`, 9, '#36c275'); }
  /** How far along the way somebody is, from where they were. */
  project(L, x, z, i) { let b = i, bd = 1e9, s = L.at[i]; for (let k = Math.max(1, i - 2); k < Math.min(L.length, i + 14); k++) { const [ax, az] = L[k - 1], dx = L[k][0] - ax, dz = L[k][1] - az, q = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * q, z - az - dz * q); if (d < bd) { bd = d; b = k; s = L.at[k - 1] + (L.at[k] - L.at[k - 1]) * q; } } return [b, s, bd]; }
  tick(t, me) {
    const R = this.R, D = this.drive(), { plan } = R; if (!R) return; const left = (R.t0 - t) / 1000, cars = this.city.life.cars; if (D.kind !== 'car') return this.play.quit('🏁 You got out · your stake is gone');
    if (left > 0) { const n = Math.ceil(left); if (n < R.told) { R.told = n; if (n < 4) this.say(`${n}`); } return; } if (R.told) { R.told = 0; this.say('GO!'); this.life2()?.shout(this.meet?.o.cast[0] || { pos: me }, '“Los!”'); for (const c of R.cars) c.halt = false; }
    const [i, s, off] = this.project(plan.T, me.x, me.z, R.i), g = plan.gates[R.gate]; if (off < 45) { R.i = i; R.s = Math.min(s, g.s + 5); } if (Math.hypot(g.x - me.x, g.z - me.z) < (R.gate === plan.gates.length - 1 ? 13 : 20)) { R.gate++; R.i = Math.max(R.i, g.i); R.s = g.s; if (R.gate === plan.gates.length) return this.finish(R.order.length + 1, (t - R.t0) / 1000); this.aim(); }
    for (const c of R.cars) { if (c.home) continue; if (!cars.includes(c)) { c.home = true; c.s = 0; continue; } { const n = Math.min(c.line.length - 1, c.from + c.k); c.s = c.line.at[n] - Math.hypot(c.line[n][0] - c.x, c.line[n][1] - c.z); } const d = c.s - R.s; c.vmax = c.base * (d > 60 ? Math.max(0.8, 1 - (d - 60) / 500) : d < -60 ? Math.min(1.09, 1 - (d + 60) / 1500) : 1); if (c.done || c.s >= c.line.at.at(-1) - 18) { c.home = true; R.order.push(c); this.say(`🏁 ${c.who} is ${TH[R.order.length]}`); this.off(c); if (R.order.length === 1) R.last = t + 60000; } }
    if (R.last && t > R.last) return this.finish(4, 0); const law = this.law(); if (!law.case) { const w = t - (R.look || 0) > 700 && (R.look = t) && law.witness(me.x, me.z); if ((t - R.t0) / 1000 > R.call || w && w.cop) { R.call = 1e9; law.report('race', me.x, me.z, w?.cop ? { by: w } : {}); } }
  }
  place() { const R = this.R; return 1 + R.order.length + R.cars.filter(c => !c.home && c.s > R.s).length; }
  text() { const R = this.R; if (!R) return ['', '']; const t = (performance.now() - R.t0) / 1000; return [`🏁 ${R.plan.r.name} · ${euro(R.stake)}`, t < 0 ? 'Get ready' : `${TH[this.place()]} of 4 · ${mmss(t)} · ${((R.plan.end - R.s) / 1000).toFixed(1)} km to go`]; }
  /** n = your place; 0 = you stopped. */
  finish(n, sec = 0) {
    const R = this.R; if (!R) return; this.R = null; for (const c of R.cars) { if (!c.home) this.off(c); c.home = false; c.line = null; } this.scatter(); if (this.play.job?.kind === 'night') { this.play.job.end = null; this.play.quit(); } if (!n) return;
    const best = this.save.best[R.id]; if (sec && (!best || sec < best)) this.save.best[R.id] = sec; if (n === 1) { this.save.wins++; const win = R.stake * 3; this.earn(win, 'Won the night race', { ...BOOK, kind: 'black' }); this.say(`🏁 You won · ${mmss(sec)}${best && sec < best ? ' · your best' : ''} · +${euro(win)}`); setTimeout(() => this.say(RAFIK.win[0]), 3000); } else if (n === 2) { this.earn(R.stake, 'The stake back', BOOK); this.say(`🏁 Second · ${mmss(sec)} · you get your ${euro(R.stake)} back`); } else this.say(sec ? `🏁 ${TH[n]} · ${mmss(sec)} · your ${euro(R.stake)} is gone` : RAFIK.late); this.store();
  }
  store() { writeSection('races', this.save); }
  onMap() { const r = this.tonight, m = clock.minute / 60; if (!(m >= 8 || m < HOURS[1]) || !NIGHTS.includes(m < 8 ? this.day : clock.weekday) || !limit.left('race') || this.bad === r.id || this.raced === this.date) return []; const p = this.spot(r.from), b = this.save.best[r.id]; return p ? [{ k: 'work', name: `Race · ${r.name}`, x: p[0], z: p[1] + 20, icon: 'flag', label: `Tonight from 22:00, by car${b ? ` · your best ${mmss(b)}` : ''}` }] : []; }
  sleep() { if (this.R) this.play.quit(); this.scatter(); }
  force(id) { this.forced = RACES.find(r => r.id === id) || null; this.raced = this.bad = null; this.scatter(); return this.forced; }
  status() { return { tonight: this.tonight.id, night: this.night, plan: this.plan ? { metres: Math.round(this.plan.end - this.plan.S0), gates: this.plan.gates.length } : null, meet: !!this.meet, race: this.R ? { place: this.place(), s: Math.round(this.R.s), others: this.R.cars.map(c => Math.round(c.s || 0)) } : null, ...this.save }; }
}
