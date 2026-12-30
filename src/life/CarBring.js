// Berlin Life — life/CarBring: “Brudi brings” (29 Dec 2026, close by since 30 Dec): your own car comes to you. Phone, My cars. It is simply there when you put the phone away: at most ten metres from you, and never where you are looking (wish of the player: no waiting, no searching).
//   order(c) → '' or why not     place(k, x, z, yaw, half) → [x, z, a, metres] or null
// The best place is along a kerb; without a street the pavement, a yard or grass will do. Only where a car does not fit within ten metres (a narrow yard, a stair) it may be further, and the message says how far and on which side.
import { cars } from '../state/Cars.js';
import { MOTOR } from '../data/economy.js';
import { SIZE } from '../data/cars.js';
import { Dips } from '../city/Dips.js';
import { clock } from '../state/Clock.js';
import { euro } from './Talk.js';
import { ping } from '../phone/ping.js';

const REACH = 10, FAR = 45, WAYS = 8, PI = Math.PI, off = (a, b) => Math.abs(((a - b + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI), NAV = { yard: 0, road: 1, walk: 2, green: 5, path: 6 }, FINE = { [NAV.road]: 0, [NAV.walk]: 5, [NAV.yard]: 6, [NAV.path]: 7, [NAV.green]: 9 };   // the ground as CityStream.js numbers it; houses and water are missing on purpose
const HERE = ['“Key is in, seat is warm. I only changed the radio a little.”', '“There you go. She pulls to the kebab shop, that is not my fault.”', '“Two red lights, both dark orange. You are welcome.”', '“I talked to your car the whole way. It worries about you.”'];
export class CarBring {
  constructor(o) { this.o = o; this.n = 0; }
  get city() { return this.o.city; }
  why(c) {
    const o = this.o.o, D = o.drive(), L = o.law?.(); if (D?.mine?.c === c) return 'You are sitting in it.'; if (c.dead) return 'It does not start. Brudi can do a lot, but not that.'; if (c.fix) return 'It is still being repaired.'; if (c.held >= clock.dayNumber) return 'It is clamped until tomorrow.'; if ((c.dmg?.p?.eng || 0) > 1) return 'The engine is broken. That is work for the tow truck.';
    if (o.inside?.()) return 'Go outside first.'; if (!globalThis.BerlinWalk3D?.at?.()) return 'Not below ground. Go up to the street first.'; if (D?.kind) return 'Get off first. You have only two hands.'; if (L?.case) return '“With the police in your street? No, thank you.”'; if ((globalThis.BerlinStreet?.balance() || 0) < MOTOR.bring) return `That costs ${euro(MOTOR.bring)}, and you do not have it.`; return '';
  }
  /** Half of what you can see from left to right, with a little to spare. */
  view() { const q = this.o.o.game?.camera; return Math.atan(Math.tan((q?.fov || 68) * PI / 360) * (q?.aspect || 2.2)) + 0.12; }
  fits(k, x, z, a) {
    const S = this.city.stream, l = SIZE[k][0] / 2, w = SIZE[k][1] / 2, c = Math.cos(a), s = Math.sin(a); let cost = 0; for (const u of [-l, -l / 2, 0, l / 2, l]) for (const v of [-w, 0, w]) { const n = FINE[S.nav(x + c * u - s * v, z + s * u + c * v)]; if (n === undefined) return null; cost = Math.max(cost, n); } for (let u = 0.4 - l; u < l; u += 0.7) if (!S.free(x + c * u, z + s * u, w)) return null; if (Dips.inside(x, z)) return null;
    if (this.city.life.cars.some(q => Math.hypot(q.x - x, q.z - z) < l + 3.5) || this.o.list.some(q => this.o.spot.has(q.id) && Math.hypot(q.x - x, q.z - z) < l + 2)) return null; if (!cost) { const kerb = v => S.nav(x - s * v, z + c * v) !== NAV.road; if (!kerb(w + 0.9) && !kerb(-w - 0.9)) cost = 4; else if (!kerb(w + 0.9)) cost = 1; } return cost;
  }
  open(x, z, px, pz) { const S = this.city.stream, d = Math.hypot(px - x, pz - z); for (let t = 0.6; t < d; t += 0.5) if (!S.free(x + (px - x) * t / d, z + (pz - z) * t / d, 0.3)) return false; return true; }
  place(k, x, z, yaw, half) {
    const look = Math.atan2(-Math.cos(yaw), -Math.sin(yaw)), l = SIZE[k][0] / 2, w = SIZE[k][1] / 2, hidden = (px, pz, a) => { const c = Math.cos(a), s = Math.sin(a); return [[l, w], [l, -w], [-l, w], [-l, -w]].every(([u, v]) => off(Math.atan2(pz + s * u + c * v - z, px + c * u - s * v - x), look) > half); };
    for (const [from, to, ways, straight] of [[3.6, REACH, 48, true], [REACH, FAR, 40, true], [3.6, REACH, 48, false], [REACH, 90, 40, false]]) { let best = null; for (let d = from; d <= to; d += from < REACH ? 0.8 : 2.5) { for (let i = 0; i < ways; i++) { const b = i / ways * 2 * PI; if (off(b, look) < half) continue; const px = x + Math.cos(b) * d, pz = z + Math.sin(b) * d, f0 = FINE[this.city.stream.nav(px, pz)]; if (f0 === undefined || best && f0 + d * 0.12 >= best[4]) continue; for (let j = 0; j < WAYS * 2; j++) { const a = j / WAYS * PI; if (!hidden(px, pz, a)) continue; const f = this.fits(k, px, pz, a); if (f === null) continue; const cost = f + d * 0.12; if ((!best || cost < best[4]) && (!straight || this.open(x, z, px, pz))) best = [px, pz, a, d, cost]; } } if (best && from >= REACH) break; } if (best) return best; } return null;
  }
  /** Paid, moved and saved at once: whoever closes the game now finds the car there. */
  async order(c) {
    const why = this.why(c); if (why) return why; const [x, z] = this.o.o.at(), yaw = this.o.o.game?.player?.yaw || 0, P = this.place(c.k, x, z, yaw, this.view()); if (!P) return '“I have driven round the block twice. There is no room for a car near you.”'; if (!globalThis.BerlinStreet?.charge(MOTOR.bring, 'Car brought to you', { where: 'Brudi', src: 'car' })) return 'Not enough money.';
    const q = this.o.spot.get(c.id), r = v => Math.round(v * 100) / 100; if (q) this.o.lift(q); this.o.spot.delete(c.id); for (const k of ['in', 'low', 'at', 'bay']) delete c[k]; c.held = 0; c.look = null; c.x = r(P[0]); c.z = r(P[1]); c.a = r(P[2]); cars.store(); this.o.stand(c, x, z, true); this.city.life.driverOut({ x: c.x, z: c.z, a: c.a });
    const b = Math.atan2(c.z - z, c.x - x), look = Math.atan2(-Math.cos(yaw), -Math.sin(yaw)), side = off(b, look) > 2.4 ? 'right behind you' : Math.sin(b - look) > 0 ? 'on your right' : 'on your left'; ping('cars', `Your ${cars.name(c)} stands ${side}, ${Math.round(P[3])} m · ${HERE[this.n++ % HERE.length]}`); return '';
  }
}
