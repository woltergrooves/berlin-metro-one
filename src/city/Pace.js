// Berlin Life — Pace (2 Jan 2027): how fast a car goes when you push the stick. Wish of the player: 100 km/h is often much too fast, and driving slowly was hard.
// Before, the top of the stick was the top speed of the car, in every street; a hair less was still 90.
//   The top of the stick is now what the street is for: its real speed limit (OpenStreetMap, nav/car.bin) and a little more. So half the stick is half of that, everywhere.
//   Full throttle (the round button with the two arrows, or Shift) gives all the car has, as long as you hold it. In a race and a time trial it is always on (`hurry`); with the police behind you it is your own thumb that decides.
//   Letting go slows the car down like a real one in gear, harder from high speed. The brake follows your thumb: a little down is a little brake.
//   Turning the wheel does not cost speed any more: on a round stick "up and right" is less "up".
import { streets } from './CityRoute.js';

const C = 500;
/** Speed limit → what the top of the stick gives, km/h. Slower than 15 is no fun to anybody. */
export const comfy = k => (k >= 130 ? 130 : k >= 50 ? k * 1.1 : k >= 30 ? k + 5 : k >= 20 ? 25 : 18);
export class Pace {
  constructor() { this.kmh = 0; this.at = 0; this.cap = 50; this.hold = 0; }
  /** The limit of the street you are on, km/h; 0 = none known (a yard, a field). a = where the nose points; low = down on (or up on) a motorway. */
  look(x, z, a, low, L = null) {
    const i = Math.floor(x / C), j = Math.floor(z / C), R = L || streets(i, j)?.R; if (!R) return this.kmh; let best = 1e9, k = 0; const ca = Math.cos(a), sa = Math.sin(a);
    for (const r of R) { const F = r[2], c = r[0] & 7; if (low && c > 1) continue; for (let q = 2; q < F.length; q += 2) {
      const ax = F[q - 2], az = F[q - 1], dx = F[q] - ax, dz = F[q + 1] - az, l2 = dx * dx + dz * dz; if (l2 < 0.01) continue; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d > 22) continue;
      const s = d + (1 - Math.abs(dx * ca + dz * sa) / Math.sqrt(l2)) * 16 + (c === 7 ? 3 : 0) + (!low && c === 0 ? 4 : 0) - (r[3] === this.e ? 2.5 : 0); if (s < best) { best = s; k = r[4]; this.next = r[3]; } } }   // a crossing street does not count, and you stay in your own until another is clearly nearer
    this.e = best < 1e9 ? this.next : -1; return best < 1e9 ? k : 0;
  }
  /** Every frame. → the speed (m/s) that the top of the stick stands for. */
  top(dt, x, z, a, low, most, all) {
    if ((this.at -= dt) <= 0) { this.at = 0.25; const k = this.look(x, z, a, low); if (k === this.seen) this.hold += 0.25; else { this.seen = k; this.hold = 0; } if (this.hold >= 0.25 || !this.kmh) this.kmh = k; }   // one look is no look: at a crossing another street is nearest for a moment
    const want = comfy(this.kmh || 30); this.cap += Math.max(-14 * dt, Math.min(20 * dt, want - this.cap)); this.all = !!all; return all ? most : Math.min(most, this.cap / 3.6);   // a lower limit takes hold slowly
  }
  /** For the sign next to the small map: the limit as it stands on the street, 0 where there is none. */
  get sign() { const k = this.kmh; return k >= 130 || k < 20 ? 0 : Math.round(k / 10) * 10; }
  /** Stick → how much of that: −1 … 1. Finer at the bottom, and steering does not count. */
  static gas(y, x) { if (Math.abs(y) < 0.06) return 0; const g = Math.min(1, Math.max(0, Math.abs(y) / Math.sqrt(1 - 0.78 * Math.min(1, x * x)) - 0.06) / 0.9); return Math.sign(y) * g ** 1.25; }
  /** How hard the car slows down by itself when you let go (m/s²): 2 in town, 4 at 110. */
  static roll(v) { return 1.7 + Math.abs(v) * 0.075; }
}
