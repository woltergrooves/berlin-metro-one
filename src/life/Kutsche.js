// Berlin Life — life/Kutsche: the taxi app (roadmap 9c). Two sides of the same app:
//   you ride    choose where to, see the price and the minutes, and a car from the real traffic comes to you. You sit in the back, somebody else drives, the way is the way
//   you drive   sit in a car, go online with the yellow button, and somebody in the street gets in (CityPlay.taxi does the work, this adds stars, rush and the money of a level)
// Phone page: src/phone/KutschePage.js. The car itself: CityDrive (`hired`), the traffic rules: CityLife.cruise.
import { Walker } from '../people/Crowd.js';
import { clock } from '../state/Clock.js';
import { work } from '../state/Work.js';
import { chance } from '../state/Chance.js';
import { season } from '../state/Season.js';
import { special } from '../state/SpecialDay.js';
import { route } from '../city/CityRoute.js';
import { CARS, WORK } from '../data/economy.js';
import { DRIVERS, LATER, RIDERS } from '../data/kutsche.js';
import { Talker, euro, note } from './Talk.js';
import { ping } from '../phone/ping.js';
import { section } from './save.js';
import { registered } from './story.js';

export const K = section('kutsche', () => ({ rides: 0, part: {}, met: {}, stars: 0, votes: 0, driven: 0, spent: 0 }));
const LEN = { car_hatch: 4.05, car_sedan: 4.6, car_wagon: 4.7, car_old: 4.2, car_suv: 4.6, car_van: 5.15 };
/** More money when it rains, when the clubs close and when nothing else drives. The highest counts. */
export function rush() { const h = clock.minute / 60; return Math.max(1, special.id === 'strike' && special.on ? 1.6 : 1, (h >= 4 && h < 7 && clock.weekday >= 5) ? 1.4 : 1, season.rain > 0.2 ? 1.3 : 1); }
export const rating = () => (K.votes ? K.stars / K.votes : 5);
export const tier = () => work.offer('kutsche').step;   // what a ride pays: WORK.kutsche in src/data/economy.js, the money comes on Friday, the tip at once
/** What your car does to the pay: your own one by its kind (0 = they do not want it), a borrowed one never more than the second step. */
/** A broken window or a bumper that is gone costs you: they paid for a car, not for a story. */
const neat = c => 1 - Math.min(0.3, Object.keys(c.dmg?.p || {}).filter(k => /^[bwd]/.test(k)).length * 0.08 + (c.dmg?.h?.filter(h => h[2] > 0.5).length || 0) * 0.04);
export const fit = D => (D?.mine ? CARS[D.mine.c.k].kutsche * neat(D.mine.c) : tier() >= 2 ? WORK.kutsche.steps[1][1] / WORK.kutsche.steps[tier()][1] : 1);
const fare = m => Math.max(500, Math.round((390 + m / 1000 * 215) * rush() / 10) * 10);

export class Kutsche {
  constructor(o) { this.o = o; this.state = 'free'; this.t = 0; }
  get city() { return this.o.city; }
  me() { return this.o.at(); }
  /** What it costs and how long it takes: { price, min, m } */
  async quote(to) { const [x, z] = this.me(), P = await route(x, z, to.x, to.z, 'car').catch(() => null); if (!P) return null; const m = P.l.at(-1), D = this.pick(); return { m, price: fare(m), min: Math.max(1, Math.round(P.t.at(-1) / 60)), wait: 1 + Math.round(chance('kutsche', `${clock.dayNumber}:${K.rides}`) * 2), driver: D, to }; }
  pick() { const h = clock.minute / 60, L = DRIVERS.filter(d => !d.night || h > 20 || h < 6); return L[Math.floor(chance('kutsche:driver', `${K.rides}`) * L.length)]; }
  busyWhy() { const L = this.o.law(); if (this.state !== 'free') return 'You already have a ride'; if (this.o.inside()) return 'Go outside first. The car does not fit through the door'; if (this.o.drive().kind) return 'You are driving yourself'; if (L?.case) return 'Nobody wants to stop for you right now. There is a siren in your street'; return globalThis.BerlinWalk3D?.at() ? '' : 'Below ground there are only trains'; }
  /** The nearest cars are sent. → '' or why not */
  async order(q) {
    const why = this.busyWhy(); if (why) return why; if ((globalThis.BerlinStreet?.balance() || 0) < q.price) return 'Not enough money for this ride'; this.state = 'coming'; this.q = q; this.asked = performance.now(); const [x, z] = this.me(), life = this.city.life, law = this.o.law();
    try {
      for (const [, a, b] of law.origin(x, z).slice(0, 48).filter((_, i) => i % 6 === 0)) { const P = await route(a, b, x, z, 'car'); if (this.state !== 'coming') return ''; if (!P || P.l.at(-1) > 900 || P.l.at(-1) < 60) continue; const L = this.lane(P); if (L.length < 3) continue; const d = q.driver, c = { n: d.car, col: d.col, seed: d.seed, edge: null, path: L, k: 1, v: 6, vmax: 12.5, cls: 5, stuck: 0, h: { len: LEN[d.car] }, x: L[0][0], z: L[0][1], a: Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]), mine: true }; if (life.cars.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 9)) continue; life.cars.push(c); this.car = c; this.end = L.at(-1); ping('kutsche', `${d.name} is on the way · ${Math.round(P.l.at(-1) / 10) * 10} m`); return ''; }
    } catch (e) { console.error('[Kutsche]', e); } this.state = 'free'; return 'No car can reach this street. Walk to a bigger one';
  }
  /** Points in the lane, and never off the street. */
  lane(P) { const S = this.city.stream, L = P.q.map(([a, b]) => [a, b]); while (L.length > 2) { const [a, b] = L.at(-1), n = S.nav(a, b); if (n === 1 || n < 0) break; L.pop(); } return L; }
  cancel() { if (this.state === 'coming' || this.state === 'here') { this.release(); ping('kutsche', 'Ride cancelled'); } }
  release() { const c = this.car; this.state = 'free'; this.car = null; if (c && this.city.life.cars.includes(c)) { c.halt = false; c.mine = false; this.o.law().home(c); } }
  update(dt, x, z) {
    const s = this.state; if (s === 'free') { this.shift(); return; } if (s === 'coming') { const c = this.car; if (!c) { if (performance.now() - this.asked > 45000) this.state = 'free'; return; } if (!this.city.life.cars.includes(c)) { this.car = null; this.state = 'free'; return void ping('kutsche', 'Your driver took a wrong turn and is now in Spandau. Order again'); } const d = Math.hypot(c.x - x, c.z - z), e = Math.hypot(c.x - this.end[0], c.z - this.end[1]); if (c.dead) { c.dead = false; c.v = 0; } if (e < 9 || d < 9 || c.k >= c.path.length - 1 || (d < 60 || e < 60) && c.stuck > 2.5) { c.halt = true; if (Math.abs(c.v) < 0.4) { this.state = 'here'; this.since = performance.now(); ping('kutsche', `${this.q.driver.name} is here · ${{ '#d9c79a': 'cream-coloured', '#4a5560': 'grey', '#e9e9e4': 'white', '#2f2636': 'black', '#7f9bb0': 'light blue', '#b8653a': 'orange' }[this.q.driver.col] || ''} car, ${Math.round(d)} m`); } } return; }
    if (s === 'here') { const c = this.car; c.halt = true; if (!this.city.life.cars.includes(c)) { this.state = 'free'; return; } if (performance.now() - this.since > 240000) { ping('kutsche', 'Your driver has waited long enough'); this.release(); } return; }
    if (s === 'ride') this.ride(dt);
  }
  at(x, z, hold) {
    if (this.state === 'ride') { const t = this.talker.at(); if (t) return t; if (this.there) return { text: `Get out · ${euro(this.q.price)}`, fn: () => this.out(), hold: true }; const v = this.o.drive().speed; return { text: v < 1.2 ? 'Get out here' : this.told ? '' : `Talk to ${this.q.driver.name}`, fn: () => (v < 1.2 ? this.out(true) : this.chat()), hold: true }; }
    if (hold || this.state !== 'here') return null; const c = this.car; return Math.hypot(c.x - x, c.z - z) < 5.5 ? { text: `🚖 Get in · ${this.q.to.name}`, fn: () => this.getIn() } : null;
  }
  async getIn() {
    if (this.state !== 'here' || this.starting) return; this.starting = true; const c = this.car, q = this.q, P = await route(c.x, c.z, q.to.x, q.to.z, 'car', c.a).catch(() => null); this.starting = false; if (!P || this.state !== 'here') return void ping('kutsche', 'The driver shakes his head. There is no way through to there'); const L = this.lane(P), life = this.city.life; life.cars.splice(life.cars.indexOf(c), 1); while (L.length > 2 && ((L[0][0] - c.x) * Math.cos(c.a) + (L[0][1] - c.z) * Math.sin(c.a) < 2) && Math.hypot(L[0][0] - c.x, L[0][1] - c.z) < 8) L.shift(); Object.assign(c, { path: [[c.x, c.z], ...L], k: 1, halt: false, edge: null, vmax: 13.5, dead: false, done: false });
    this.end = L.at(-1); this.left = P.l.at(-1); this.there = false; this.told = false; this.state = 'ride'; this.t0 = performance.now(); this.o.stop(); this.o.mount({ kind: 'car', c, q: [c.x, 0, c.z, -c.a, 1, c.col, c.n], hired: { c, tick: dt => this.tick(dt) }, say: `🚖 ${q.driver.name} · ${q.to.name}` });
    this.who = new Walker(this.city.root, { x: c.x, y: 0, z: c.z, yaw: 0, kind: q.driver.k, seed: q.driver.seed }); this.who.name = q.driver.name; this.who.sit = true; this.who.seat = 0.3; this.talker ||= new Talker({ parent: this.city.root, reach: 0, where: 'Kutsche', src: 'kutsche' }); setTimeout(() => { if (this.state === 'ride') this.talker.play(async t => { await t.ask(q.driver.hello, ['Hello'], this.who); K.met[q.driver.id] = 1; K.store(); }, this.who); }, 2500); setTimeout(() => { if (this.state === 'ride' && !this.told && !this.talker.on) this.chat(); }, 26000);
  }
  /** Called by CityDrive every frame of the ride, after the car has moved. */
  tick(dt) { document.documentElement.classList.toggle('bl-talk', this.talker.on); const D = this.o.drive(), c = this.car, g = D.cab?.g, w = this.who; if (!g || !w) return; const e = D.cab.c.eye, k = Math.cos(c.a), s = Math.sin(c.a), f = -e[2] - 0.16, r = e[0]; w.pos.x = c.x + k * f - s * r; w.pos.z = c.z + s * f + k * r; w.pos.y = e[1] - 1.1; w.yaw = w.face = Math.atan2(k, s); const p = this.o.game.camera.position, R = this.city.root.position; w.update(dt, { x: p.x - R.x, y: p.y - R.y, z: p.z - R.z }, 20); this.talker.update(dt, { x: p.x - R.x, y: p.y - R.y, z: p.z - R.z }); }
  ride() { const c = this.car, e = Math.hypot(c.x - this.end[0], c.z - this.end[1]); if (this.o.drive().kind !== 'car') { this.finish(); return; } if (!this.there && (e < 12 || c.k >= c.path.length - 1)) { this.there = true; c.halt = true; note(`🚖 ${this.q.to.name}`); } }
  chat() { if (this.told || this.talker.on) return; this.told = true; const d = this.q.driver, n = K.part[d.id] || 0, f = d.parts[n]; this.talker.play(async t => { if (!f) { await t.think(LATER[(K.rides + n) % LATER.length], ['…']); return; } await f({ ...t, ask: (x, a) => t.ask(x, a, this.who) }, n, this.q.to); K.part[d.id] = n + 1; K.store(); }, this.who); }
  out(early = false) {
    if (this.state !== 'ride') return; const c = this.car, q = this.q, total = q.price, pay = early && !this.there ? Math.max(500, Math.round(total * 0.6 / 10) * 10) : total; this.talker.abort(); const D = this.o.drive(), k = Math.cos(c.a), s = Math.sin(c.a), S = this.city.stream; let at = null; for (const m of [1.6, 2.2, 3, 4, 5.5, 7]) { const x = c.x - s * m, z = c.z + k * m; if (S.free(x, z, 0.4) && S.nav(x, z) !== 1) { at = [x, z]; break; } }
    this.finish(); this.o.resetCam(); this.o.setPos(...(at || S.freeNear(c.x - s * 3, c.z + k * 3))); this.o.showBar(); void D; globalThis.BerlinStreet?.charge(pay, `Ride to ${q.to.name}`, { where: 'Kutsche', src: 'kutsche' }); K.rides++; K.spent += pay; K.store(); c.halt = false; c.edge = null; c.path = [[c.x, c.z]]; c.k = 0; c.mine = false; this.city.life.cars.push(c); this.o.law().home(c); this.rate = { id: q.driver.id, name: q.driver.name, pay }; ping('kutsche', `${euro(pay)} · stars and a tip: in the app`);
  }
  finish() { document.documentElement.classList.remove('bl-talk'); const D = this.o.drive(); this.state = 'free'; this.who?.drop(); this.who = null; if (D.kind) D.drop(); }
  /** Stars and a tip for the last ride. */
  stars(n, tip) { const r = this.rate; if (!r) return; this.rate = null; if (tip) globalThis.BerlinStreet?.charge(tip, `Tip for ${r.name}`, { where: 'Kutsche', src: 'kutsche' }); if (n === 5 && tip) globalThis.BerlinStreetLife?.rep(1); note(n < 3 ? `${r.name}: “I will read it aloud at home.”` : `${r.name}: “Thank you. Really.”`); }
  // ── You drive ──
  canDrive() { return !registered() ? 'Kutsche wants to see your registration. Any Bürgeramt will do' : rating() < 3 ? 'Below three stars the app shows you a film about kerbs. Come back tomorrow' : work.left('kutsche') ? '' : 'That is all for today. The app sends you to bed, politely'; }
  wheel() { const D = this.o.drive(); if (D.hired || D.kind !== 'car' || this.online || this.o.play().job || !this.wants || this.canDrive()) return null; if (!fit(D)) { if (this.told0 !== D.mine.c.id) { this.told0 = D.mine.c.id; ping('kutsche', 'Kutsche has looked at your car and wishes you all the best'); } return null; } return { text: '🚖 Go online · Kutsche', fn: () => { this.online = true; ping('kutsche', `Online · ${rating().toFixed(1)} ★${rush() > 1 ? ` · ×${rush()} right now` : ''}`); this.o.play().taxi(); } }; }
  /** Every frame that you do not ride along. */
  shift() {
    const P = this.o.play(), j = P?.job, D = this.o.drive(); if (!P) return; if (this.online && (D.kind !== 'car' || !fit(D))) { this.online = false; return; } if (this.online && !j && !this.on && (this.next || 0) < performance.now()) { this.next = performance.now() + 9000; if (this.canDrive()) { this.online = false; return void ping('kutsche', 'Offline · that was today'); } P.taxi(); }
    if (this.online && j?.kind === 'taxi' && !j.kutsche) { j.kutsche = true; j.rush = rush() * fit(D); j.pay = Math.round(work.offer('kutsche', j.part || 1).pay * j.rush / 10) * 10; j.rider = RIDERS[Math.floor(chance('kutsche:rider', `${K.driven}`) * RIDERS.length)]; this.on = j; }
    const o = this.on; if (o && o.step === 1 && !o.said) { o.said = true; note(o.rider[0]); } if (o && j !== o) { this.on = null; if (o.done) { const n = o.rough, s = n === 0 ? 5 : n < 3 ? 4 : n < 6 ? 3 : 2; K.driven++; K.stars += s; K.votes++; if (rating() < 3) { K.stars += 6; K.votes++; } if (K.votes > 40) { K.stars *= 0.5; K.votes *= 0.5; } K.store(); note(`${o.rider[n < 3 ? 1 : 2]} ${'★'.repeat(s)}`); this.next = performance.now() + 14000; } }
  }
  onMap() { const c = this.car; return c && this.state !== 'ride' && this.state !== 'free' ? [{ k: 'work', name: `Kutsche · ${this.q.driver.name}`, x: c.x, z: c.z, icon: 'car', label: this.state === 'here' ? 'Waiting for you' : 'On the way' }] : []; }
  sleep() { if (this.state === 'ride') this.finish(); this.car = null; this.state = 'free'; this.online = false; this.on = null; }
  async poke(rnd, tell) { const d = DRIVERS[rnd(DRIVERS.length)]; this.q = { driver: d, to: { name: 'x' } }; this.who = { name: d.name, pos: { x: 0, y: 0, z: 0 } }; this.talker ||= new Talker({ parent: this.city.root, reach: 0, where: 'Kutsche' }); this.talker.where = 'Kutsche ' + d.id; this.told = false; tell(d.hello, 'text'); this.chat(); this.who = null; for (const r of RIDERS) r.forEach(t => tell(t, 'text')); }
}
