// Berlin Life — life/CarBring: “Brudi brings” (29 Dec 2026): your own car comes to you. Phone, My cars. Somebody drives it round the corner over real streets, gets out and hands you the key.
//   order(c) → '' or why not     cancel happens by itself: when the way is blocked the car stands in the nearest bay
//   While it is on its way the car is a car of the traffic (life.cars, `own` = we draw it with its own body); Cars.stand() leaves it alone as long as has(c).
// It is paid when it is ordered and its place in the save is already the place where it will stand: whoever closes the game finds the car there.
import { cars } from '../state/Cars.js';
import { MOTOR } from '../data/economy.js';
import { SIZE } from '../data/cars.js';
import { U } from '../city/CityMaterials.js';
import { route } from '../city/CityRoute.js';
import { clock } from '../state/Clock.js';
import { euro } from './Talk.js';
import { ping } from '../phone/ping.js';

const HERE = ['“Key is in, seat is warm. I only changed the radio a little.”', '“There you go. She pulls to the kebab shop, that is not my fault.”', '“Two red lights, both dark orange. You are welcome.”', '“I talked to your car the whole way. It worries about you.”'];
export class CarBring {
  constructor(o) { this.o = o; this.c = null; this.car = null; this.n = 0; }
  get city() { return this.o.city; }
  has(c) { return this.c === c; }
  why(c) {
    const o = this.o.o, D = o.drive(), L = o.law?.(); if (this.c) return 'Brudi is already on his way.'; if (D?.mine?.c === c) return 'You are sitting in it.'; if (c.dead) return 'It does not start. Brudi can do a lot, but not that.'; if (c.fix) return 'It is still being repaired.'; if (c.held >= clock.dayNumber) return 'It is clamped until tomorrow.'; if ((c.dmg?.p?.eng || 0) > 1) return 'The engine is broken. That is work for the tow truck.';
    if (o.inside?.()) return 'Go outside first.'; if (!globalThis.BerlinWalk3D?.at?.()) return 'Not below ground. Go up to the street first.'; if (D?.kind) return 'Get off first. You have only two hands.'; if (L?.case) return '“With the police in your street? No, thank you.”'; if ((globalThis.BerlinStreet?.balance() || 0) < MOTOR.bring) return `That costs ${euro(MOTOR.bring)}, and you do not have it.`; return '';
  }
  /** The car drives off about 150 m from you, out of sight, and comes over the streets. */
  async order(c) {
    const why = this.why(c); if (why) return why; const [x, z] = this.o.o.at(), life = this.city.life, law = this.o.o.law(); this.c = c; this.car = null; this.t = 0;
    let P = null, L = null; try { for (const [, a, b] of law.origin(x, z).slice(0, 48).filter((_, i) => i % 6 === 0)) { const Q = await route(a, b, x, z, 'car').catch(() => null); if (!Q || Q.l.at(-1) > 900 || Q.l.at(-1) < 60) continue; const l = this.lane(Q); if (l.length < 3 || life.cars.some(o => Math.hypot(o.x - l[0][0], o.z - l[0][1]) < 9)) continue; P = Q; L = l; break; } } catch (e) { console.error('[Brudi]', e); }
    const end = L?.at(-1) || this.city.stream.freeNear(x, z, false); if (this.c !== c) return ''; if (!globalThis.BerlinStreet?.charge(MOTOR.bring, 'Car brought to you', { where: 'Brudi', src: 'car' })) { this.c = null; return 'Not enough money.'; }
    const q = this.o.spot.get(c.id); if (q) this.o.lift(q); this.o.spot.delete(c.id); delete c.in; delete c.low; delete c.at; delete c.bay; c.held = 0; c.look = null; c.x = Math.round(end[0] * 100) / 100; c.z = Math.round(end[1] * 100) / 100; if (!L) c.bay = 1; cars.store();
    if (!L) { this.wait = 14; ping('cars', `Brudi has your ${cars.name(c)} · he parks it round the corner`); return ''; }
    const a = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]); this.end = end; this.car = { n: 'car_sedan', col: c.col, seed: 9000 + c.id, own: true, edge: null, path: L, k: 1, v: 6, vmax: 15, cls: 5, stuck: 0, h: { len: SIZE[c.k][0] }, x: L[0][0], z: L[0][1], a, mine: true }; life.cars.push(this.car); this.o.bodyOf(c); ping('cars', `Brudi is on his way with your ${cars.name(c)} · ${Math.round(P.l.at(-1) / 10) * 10} m`); return '';
  }
  lane(P) { const S = this.city.stream, L = P.q.map(([a, b]) => [a, b]); while (L.length > 2) { const n = S.nav(...L.at(-1)); if (n === 1 || n < 0) break; L.pop(); } return L; }
  update(dt, x, z) {
    const c = this.c; if (!c) return; const q = this.car, life = this.city.life; if (!q) { if (this.wait > 0 && (this.wait -= dt) <= 0) this.stop(false); return; } this.t += dt;
    if (!life.cars.includes(q) || q.crash || q.tip || this.t > 150) return this.stop(false); if (q.dead) { q.dead = false; q.v = 0; }
    const b = this.o.bodyOf(c), d = Math.hypot(q.x - x, q.z - z), e = Math.hypot(q.x - this.end[0], q.z - this.end[1]); b.see(d < 250); b.at(q.x, q.y || 0, q.z, q.a); b.move(dt, { v: q.v, steer: 0, night: U.night.value, on: true, brake: !!q.halt });
    if (e < 8 || d < 9 || q.k >= q.path.length - 1 || (d < 60 || e < 60) && q.stuck > 2.5) { q.halt = true; if (Math.abs(q.v) < 0.4) this.stop(true); }
  }
  /** He is here (or as near as he could get): the car stands, he walks off. */
  stop(here) {
    const c = this.c, q = this.car, life = this.city.life; this.c = this.car = null; const i = q ? life.cars.indexOf(q) : -1; if (i >= 0) life.cars.splice(i, 1);
    if (here) { c.x = Math.round(q.x * 100) / 100; c.z = Math.round(q.z * 100) / 100; c.a = Math.round(q.a * 1000) / 1000; life.driverOut(q); } else { c.x = this.end && q ? this.end[0] : c.x; c.z = this.end && q ? this.end[1] : c.z; c.bay = 1; } this.end = null; cars.store(); this.o.body.get(c.id)?.move(0.1, { on: false }); this.o.stand(c, this.o.x, this.o.z); this.o.t = 0; const far = Math.round(Math.hypot(c.x - this.o.x, c.z - this.o.z) / 10) * 10; ping('cars', here ? (far > 30 ? `Brudi: “I cannot get any closer.” · ${far} m from you, it is on your map` : `Brudi: ${HERE[this.n++ % HERE.length]}`) : `Your ${cars.name(c)} stands round the corner · it is on your map`);
  }
  /** Down to the trains or away with a teleport: he parks it where you asked for it. */
  sleep() { if (this.c) this.stop(false); }
  status() { return { on: this.c?.id || null, car: this.car ? [Math.round(this.car.x), Math.round(this.car.z), +this.car.v.toFixed(1)] : null }; }
}
