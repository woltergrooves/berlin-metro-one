// Berlin Life — carlschurz/extras: what is special about single houses: the onion dome of 53, the portal and the eyebrows of the school, the pediment and the stone gateway of the post office, the glass bow of 12, the fronts of the department store, the round roof of the U-Bahn stairs. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.06) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** Half a circle or a flat bow: points for a prism, open side below. */
const bow = (w, h, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * w / 2, Math.sin(i / n * PI) * h]);

export const EXTRA = {
  // an onion of green copper on the round Erker
  c53: c => { const w = c.wall(-13753.6, -2469.2), k = new Build(), [x, z] = P(w.e, w.e.l * 0.52, 0.25), G = '#7fa58f'; k.cyl(c.o.line, 1.95, 1.95, 0.3, x, 18.9, z, 20).lathe(G, [[1.95, 0], [1.75, 0.35], [1.3, 0.6], [1.75, 1.15], [1.95, 1.8], [1.7, 2.5], [1.05, 3.1], [0.45, 3.5], [0.28, 3.8], [0.36, 4], [0.1, 4.4], [0.03, 5.6]], x, 19.2, z, 20); c.far.add(k.mesh(M.stone())); },
  // portal: two columns, a heavy slab with a balcony, and three eyebrows in the tiles
  c59: c => {
    const w = c.wall(-13731.8, -2516.4), k = new Build(), S = '#a89f90', [x, z] = P(w.e, w.e.l * 0.84, 0); k.at(x, 0, z, w.yaw); for (const s of [-1, 1]) k.cyl(S, 0.34, 0.28, 3.5, s * 1.55, 0.35, 0.95, 14).box(S, 0.9, 0.35, 0.9, s * 1.55, 0, 0.95).box(S, 0.85, 0.28, 0.85, s * 1.55, 3.85, 0.95); k.box(S, 4.3, 0.55, 1.6, 0, 4.13, 0.8).box(S, 4.1, 0.75, 0.16, 0, 4.68, 1.5).box('#3b2f27', 1.9, 3.1, 0.12, 0, 0.2, 0.06).box(S, 3, 0.18, 1.5, 0, 0, 0.75).at(); c.near.add(k.mesh(M.stone()));
    const r = new Build(), g = new Build(); for (const u of [0.32, 0.5, 0.68]) { const [a, b] = P(w.e, w.e.l * u, -4.4); r.prism('#6f4a40', bow(3.4, 1.05), 2.9, a, w.y1 + 1.7, b, w.yaw); const [p, q] = P(w.e, w.e.l * u, -1.47); g.prism('#2a333a', bow(2.7, 0.75), 0.03, p, w.y1 + 1.75, q, w.yaw); } c.far.add(r.mesh(M.stone())); c.near.add(g.mesh(M.glass()));
  },
  // the middle of the post office: pediment, portal, and the stone gateway of the yard beside it
  c17: c => {
    const w = c.wall(-13955.3, -2212.8), S = '#c9b790', k = new Build(), n = new Build(), [x, z] = P(w.e, w.e.l / 2, 0); k.at(x, w.y1, z, w.yaw).prism(S, [[-5, 0], [5, 0], [5, 0.35], [0, 2.3], [-5, 0.35]], 2.2, 0, 0, -1.9).prism('#a4ad9c', [[-5.3, 0.3], [0, 2.35], [5.3, 0.3], [5.3, 0.5], [0, 2.6], [-5.3, 0.5]], 5, 0, 0, -4.4).at();
    n.at(x, 0, z, w.yaw); for (const s of [-1, 1]) n.cyl(S, 0.3, 0.26, 3.4, s * 1.5, 0.5, 0.85, 12).box(S, 0.8, 0.5, 0.9, s * 1.5, 0, 0.8); n.box(S, 4, 0.5, 1.4, 0, 3.9, 0.7).prism(S, bow(3.8, 1.1), 0.9, 0, 4.4, 0.2).box('#4a3528', 1.9, 3.3, 0.1, 0, 0.3, 0.08).box('#a89d86', 3.4, 0.3, 1.3, 0, 0, 0.6).at(); c.near.add(n.mesh(M.stone()));
    const q = c.wall(-13966, -2198.9), [gx, gz] = P(q.e, -3.6, -0.6), half = s => [[s * 1.7, 0], [s * 3, 0], [s * 3, 3.7], [s * 1.7, 3.7]]; k.at(gx, 0, gz, q.yaw); for (const s of [-1, 1]) k.prism('#bda67c', s > 0 ? half(1) : half(-1).reverse(), 0.8, 0, 0, -0.4).box('#d8cfb6', 1.6, 0.25, 1, s * 2.35, 3.7, 0);
    k.prism('#bda67c', [...bow(3.4, 1.7, 12).map(p => [p[0], p[1] + 2.6]), [-1.7, 5], [-0.9, 5.2], [0, 5.7], [0.9, 5.2], [1.7, 5]], 0.7, 0, 0, -0.35).at(); c.far.add(k.mesh(M.stone()));
  },
  // a bow of glass in the roof over a strip of glass
  c12: c => { const w = c.wall(-13983.9, -2153.2), g = new Build(), k = new Build(), [x, z] = P(w.e, w.e.l / 2, 0); patch(c, w.e, 0.5, w.e.l - 0.5, 5.2, w.y1 - 0.4, '#9aa3a4', 'glass', { st: 3.6 }); g.at(x, w.y1, z, w.yaw).prism('#6f8288', bow(5.6, 2.9), 2.6, 0, 0, -2.5).at(); k.at(x, w.y1, z, w.yaw); for (let i = 0; i < 12; i++) { const a = i / 12 * PI, b = (i + 1) / 12 * PI; k.bar('#c9ccc8', [Math.cos(a) * 2.85, Math.sin(a) * 2.95, 0.12], [Math.cos(b) * 2.85, Math.sin(b) * 2.95, 0.12], 0.16); } for (const u of [-1.4, 0, 1.4]) k.bar('#c9ccc8', [u, 0, 0.12], [u, Math.sqrt(1 - (u / 2.85) ** 2) * 2.9, 0.12], 0.08); k.at(); c.far.add(g.mesh(M.glass()), k.mesh(M.stone())); },
  // north: pale slabs, a corner of glass, one tall slot. South, over the low shops: small tiles, a long band of glass, a tall dark window
  c20: c => {
    const w = c.wall(-13902.3, -2248.9), e = w.e, y = w.y1; patch(c, e, 0.5, 6.5, 5.6, y - 2, '#59686a', 'glass', { st: 3.6 }); patch(c, e, 21, 24, 5.6, y - 2, '#59686a', 'glass', { st: 3.6 }); for (let u = 7.5; u < 20; u += 2.4) c.r.on(e, u, u + 0.06, 4.8, y - 0.4, 0.03, '#a8a398'); for (const h of [8.4, 12, 15.6]) c.r.on(e, 6.7, 20.8, h, h + 0.06, 0.03, '#a8a398');
    const s = edge(c.at(-13912.4, -2235.3), c.at(-13940.6, -2201.6)), band = (a, b, y0, y1) => c.f.wall(P(s, a, 0.1), P(s, b, 0.1), y0, y1, '#59686a', 'glass', { st: 3.6 }); band(4, 26, 7.4, 10.2); band(30, 35.5, 5.4, 16.5);
  },
  // the pale barrel over the stairs of the U-Bahn
  c60: c => { const w = c.wall(-13714.2, -2513.4), k = new Build(), [x, z] = P(w.e, w.e.l / 2, -0.1); k.at(x, 4.2, z, w.yaw).prism('#e6e3d8', bow(5.2, 1.7), 2.6).prism('#cfccc0', [[-2.7, -0.25], [2.7, -0.25], [2.7, 0], [-2.7, 0]], 2.7).at(); for (const s of [-1, 1]) { const [a, b] = P(w.e, w.e.l / 2 + s * 2.4, 2.4); k.cyl('#8a8d8c', 0.09, 0.09, 4, a, 0, b, 8); } c.far.add(k.mesh(M.stone())); },
};
