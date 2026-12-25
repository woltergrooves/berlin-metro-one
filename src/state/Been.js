// Berlin Life — Been: where you have been (wish of the player, 25 Dec 2026). The 97 neighbourhoods with their real borders, every named place, every station. Shown by the app Discover (phone/DiscoverPage.js).
//   been.at(x, z)         → the neighbourhood there, as a number in ORTSTEILE, or −1           been.of(name) → { day, lvl } or null
//   been.step(dt, x, z)   from life/Been.js while you are outside → what is new: ['hood', name] …
//   lvl 1 = you only came through (car, train, bike at speed)      lvl 2 = you walked there
// Save section `been`: o { neighbourhood: [day, lvl, day on foot] }, m { place: day }, s { station: day }, v
import { ORTSTEILE } from '../data/ortsteile.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';

const WALK = 4.4, STAY = 8;   // m/s: faster than that is not walking · seconds on foot before it counts
let P = null, s = null, late = 0; const S = () => (s ||= { o: {}, m: {}, s: {}, v: 0, ...(readSection('been') || {}) });
export const ring = t => { let a = 0, b = 0; return t.split(',').map(q => { const [x, y] = q.split(' '); return [(a += +x), (b += +y)]; }); };
/** All shapes, unpacked once: [{ i, name, bez, rings, box, area, mid }] in steps of ten metres. */
export const shapes = () => (P ||= ORTSTEILE.map(([bez, name, t], i) => { const rings = t.split('|').map(ring), all = rings.flat(), X = all.map(q => q[0]), Z = all.map(q => q[1]), R = rings[0]; let A = 0, cx = 0, cz = 0; for (let k = 0, j = R.length - 1; k < R.length; j = k++) { const f = R[j][0] * R[k][1] - R[k][0] * R[j][1]; A += f; cx += (R[j][0] + R[k][0]) * f; cz += (R[j][1] + R[k][1]) * f; } return { i, name, bez, rings, box: [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)], area: Math.abs(A / 2), mid: [cx / (3 * A), cz / (3 * A)] }; }));
const inside = (R, x, z) => { let c = false; for (const r of R) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export const been = {
  get data() { return S(); }, get places() { return S().m; }, get stations() { return S().s; }, reload() { s = null; }, all: ORTSTEILE.length, last: -1, store: () => writeSection('been', S()),
  at(x, z) { const a = x / 10, b = z / 10, L = shapes(), k = been.last; if (k >= 0 && inside(L[k].rings, a, b)) return k; for (const o of L) if (a >= o.box[0] && a <= o.box[2] && b >= o.box[1] && b <= o.box[3] && inside(o.rings, a, b)) return (been.last = o.i); return -1; },
  of(name) { const q = S().o[name]; return q ? { day: q[2] || q[0], lvl: q[1] } : null; }, count: lvl => Object.values(S().o).filter(q => q[1] >= lvl).length,
  mark(name, lvl, day = clock.dayNumber) { const o = S().o, q = o[name]; if (q && q[1] >= lvl) return false; o[name] = [q ? q[0] : day, lvl, lvl > 1 ? day : 0]; late = 1; return true; },
  place(name) { const m = S().m; if (m[name]) return false; m[name] = clock.dayNumber; late = 1; return true; },
  station(name) { const m = S().s; if (m[name]) return false; m[name] = clock.dayNumber; late = 1; return true; },
  /** What an older save already knows: sights, finds, the districts that know your name. Once. */
  seed(points, names) { const q = S(); if (q.v) return; q.v = 1; const has = new Set(ORTSTEILE.map(o => o[1])); for (const [x, z] of points) { const i = been.at(x, z); if (i >= 0) been.mark(ORTSTEILE[i][1], 2); } for (const n of names) if (has.has(n)) been.mark(n, 2); been.store(); },
  step(dt, x, z) {
    const now = [x, z], v = this.p ? Math.hypot(x - this.p[0], z - this.p[1]) / Math.max(dt, 0.01) : 0; this.p = now; if (v > 90) { this.foot = 0; return null; } const i = been.at(x, z); if (i < 0) return null; const name = ORTSTEILE[i][1], foot = v < WALK; this.foot = foot && this.on === i ? (this.foot || 0) + dt : 0; this.on = i; const lvl = this.foot > STAY ? 2 : 1, isNew = been.mark(name, lvl); if (late) { late = 0; been.store(); } return isNew && lvl > 1 ? ['hood', name] : null;
  },
};
(globalThis.BerlinDev ??= {}).Been = been;
