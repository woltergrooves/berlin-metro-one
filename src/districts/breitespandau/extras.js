// Berlin Life — breitespandau/extras: what is special about single houses: the glass tent on the corner by the U-Bahn, the canopies and the letters of the stores round the market, the glass stairs of 55, the bow of Kaufhaus Sternberg, the pointed corner of 13, sunshades in front of 35. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.06) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A slab over the pavement along a wall. */
const canopy = (k, e, y, d, col, h = 0.45, m = 0) => { const [x, z] = P(e, e.l / 2, d / 2); k.box(col, e.l + 2 * m, h, d, x, y, z, e.yaw); };
/** Stores round the market: the black canopy on every wall that is named. */
const shelter = (walls, y, d, col, more) => c => { const k = new Build(); for (const [x, z] of walls) canopy(k, c.wall(x, z).e, y, d, col, 0.45, d * 0.4); c.far.add(k.mesh(M.stone())); more?.(c); };

export const EXTRA = {
  // a tent of glass on the corner, and a glazed lantern below it
  bx_1: c => { const [x, z] = c.at(-13609.3, -2443.4), g = new Build(), k = new Build(); k.cyl('#f1e6d6', 3, 3, 0.3, x, 9.2, z, 8); g.cyl('#7d959c', 2.7, 2.7, 1.7, x, 9.5, z, 8).spire('#9fb4b8', 3.1, 2.6, x, 11.2, z, 8); c.far.add(k.mesh(M.stone()), g.mesh(M.glass())); },
  bx_3: shelter([[-13715.9, -2297.2], [-13725.5, -2302.9], [-13734.9, -2307.9], [-13743.3, -2312.1], [-13707.4, -2299.1]], 4.5, 2.2, '#2b2c2d', c => c.word('WOOLWORTH', 9, 0.9, -13731, -2305.5, 5.2, { color: '#b3202a', font: SANS, night: 0.9, d: 2.1, far: 1 })),
  // the wing in Breite Straße keeps the same canopy
  b52: shelter([[-13696.9, -2313.9]], 4.1, 1.8, '#2b2c2d'),
  b55: shelter([[-13750.8, -2248.7], [-13754.8, -2262.3]], 4.7, 1.3, '#3f444a', c => { const e = c.wall(-13754.8, -2262.3).e; patch(c, e, e.l * 0.6, e.l * 0.6 + 3, 5.3, 19.4, '#71858a', 'glass', { st: 3.8 }); }),
  b56: shelter([[-13772, -2224.3], [-13762.2, -2235.6]], 4.5, 1.7, '#8f8d86'),
  // a ledge that follows the bow, and three piers to the ground
  b21: c => { const w = c.wall(-13725.3, -2249.8), e = w.e, k = new Build(), [x, z] = P(e, e.l / 2, 0.2), R = e.l / 2; for (let i = 0; i < 16; i++) { const a = i / 16 * PI, b = (i + 1) / 16 * PI; k.at(x, w.y1, z, w.yaw).bar('#a89f90', [Math.cos(a) * R, Math.sin(a) * 2.8, 0], [Math.cos(b) * R, Math.sin(b) * 2.8, 0], 0.42, 0.7); } k.at(); c.far.add(k.mesh(M.stone())); },
  // the way in and out of the car park, a bar, the letters
  b67: c => { const w = c.wall(-13867.3, -2128.9), k = new Build(), [x, z] = P(w.e, w.e.l * 0.3, 0); k.at(x, 0, z, w.yaw).box('#8b8982', 8.6, 3.3, 0.16, 0, 0, 0.08).box('#17191b', 7.8, 2.7, 0.06, 0, 0, 0.18).box('#8b8982', 0.4, 2.7, 0.3, 0, 0, 0.2).box('#d9a02e', 7.8, 0.22, 0.08, 0, 2.55, 0.24); for (const s of [-1, 1]) { k.box('#e8e6de', 3, 0.1, 0.06, s * 2.1, 1, 0.5); for (let i = 0; i < 4; i++) k.box('#b3202a', 0.36, 0.1, 0.07, s * 2.1 - 1.2 + i * 0.76, 1, 0.5); k.box('#d9a02e', 0.3, 1.15, 0.3, s * 0.45, 0, 0.5); } k.at(); c.near.add(k.mesh(M.stone())); c.word('PARKHAUS', 5.2, 0.75, x + c.m[0], z + c.m[1], 3.75, { color: '#2f3134', font: SANS, night: 0.8, d: 0.3, far: 1 }); },
  // the pointed gable over the cut-off corner, with a small window
  b13: c => { const w = c.wall(-13784.9, -2177.8), [x, z] = P(w.e, w.e.l / 2, 0.08), k = new Build(), g = new Build(); k.at(x, 15.9, z, w.yaw).prism('#c3beba', [[-2.9, 0], [2.9, 0], [0, 3.6]], 0.5, 0, 0, -0.42).prism('#e2e0da', [[-3.1, 0], [-2.7, 0], [0, 3.35], [2.7, 0], [3.1, 0], [0, 3.85]], 0.62, 0, 0, -0.46).box('#e2e0da', 2.4, 0.9, 0.9, 0, -3, 0.45).at(); g.at(x, 15.9, z, w.yaw).box('#2a333a', 0.8, 1.2, 0.04, 0, 0.7, 0.12).at(); c.far.add(k.mesh(M.stone()), g.mesh(M.glass())); },
  // two ochre sunshades and two pale ones
  b35: c => { const w = c.wall(-13614.1, -2403.1), k = new Build(); [[1.2, '#d9a02e'], [5.2, '#d9a02e'], [-4, '#e9e7e0'], [-7.6, '#e9e7e0']].forEach(([u, col], i) => { const [x, z] = P(w.e, u, 4.6); k.cyl('#6b6f70', 0.05, 0.05, 2.6, x, 0, z, 6).spire(col, i < 2 ? 1.75 : 1.9, 0.6, x, 2.45, z, i < 2 ? 8 : 4).cyl('#55585a', 0.35, 0.35, 0.1, x, 0, z, 10); }); c.near.add(k.mesh(M.stone())); },
};
