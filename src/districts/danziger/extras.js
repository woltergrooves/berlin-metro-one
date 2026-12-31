// Berlin Life — danziger/extras: what makes single houses themselves: the tower and the tents over cut corners, balconies round the corner, the striped new house at 67, the glass round of 62, the grid of 75, coloured house fronts of the long block at 76, the gateway of the school, round dormers. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], IRON = '#2f3134';
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
const done = (c, k, near = false) => (near ? c.near : c.far).add(k.mesh(M.stone()));
/** Balconies on the cut corner nearest to (x, z), storeys from to to. */
const corner = (c, x, z, { from = 0, to = 3, d = 1.1, col = c.o.line, ...o } = {}) => { const { e } = c.wall(x, z); for (let i = from; i <= to; i++) c.r.balcony(e, 0.15, e.l - 0.15, c.o.h0 + i * c.o.st, d, col, { rail: IRON, ...o }); };
/** A small tent of zinc or tiles on a drum over a cut corner. */
const tent = (c, x, z, { r = 2.1, up = 1.6, h = 2, col = '#6d757b', wall = c.o.col, back = 1.1 } = {}) => { const { e, y1 } = c.wall(x, z), [X, Z] = P(e, e.l / 2, -back), k = new Build(); k.cyl(wall, r, r, up + 0.6, X, y1 - 0.6, Z, 8).cyl(c.o.line, r + 0.2, r + 0.2, 0.25, X, y1 + up - 0.1, Z, 8).spire(col, r + 0.3, h, X, y1 + up + 0.15, Z, 8); done(c, k); };
/** Dormers with a round white head along the eaves: at = metres along the wall. */
const rounds = (c, x, z, at, { w = 1.5, h = 1.3, col = '#eceae4', back = 0.9, up = 0.35 } = {}) => { const { e, y1, yaw } = c.wall(x, z), k = new Build(), r = w / 2, pts = s => { const q = [[-r * s, 0], [r * s, 0]]; for (let i = 0; i <= 8; i++) q.push([Math.cos(i / 8 * PI) * r * s, h - r + Math.sin(i / 8 * PI) * r * s]); return q; }; for (const u of at) { const [X, Z] = P(e, u, -back - 1.1); k.prism(col, pts(1), 1.5, X, y1 + up, Z, yaw).prism('#2b3034', pts(0.74), 1.54, X, y1 + up, Z, yaw); } done(c, k); };
/** A round gateway: a frame with dark wood in it. */
const gate = (c, x, z, u, w, h, col = c.o.line, door = '#4a3a2c') => {
  const a = c.wall(x, z), [X, Z] = P(a.e, u ?? a.e.l / 2, 0.03), k = new Build(), r = w / 2, s = h - r, pts = m => { const q = [[-r - m, 0], [r + m, 0], [r + m, s]]; for (let i = 1; i < 10; i++) q.push([Math.cos(i / 10 * PI) * (r + m), s + Math.sin(i / 10 * PI) * (r + m)]); q.push([-r - m, s]); return q; };
  k.prism(col, pts(0.3), 0.15, X, 0, Z, a.yaw).prism(door, pts(0), 0.19, X, 0, Z, a.yaw); k.at(X, 0, Z, a.yaw).box('#221b15', 0.05, s, 0.04, 0, 0, 0.2); for (const m of [-1, 1]) for (const y of [0.3, s * 0.52]) k.box('#5f4a38', w * 0.34, s * 0.38, 0.03, m * w * 0.24, y, 0.2); k.at(); done(c, k, true);
};

export const EXTRA = {
  // the post-war filling: white bands of windows with panels between them, two orange ones at the edge
  d5: c => { const { e } = c.wall(412, -2391), { h0, st } = c.o; patch(c, e, 3.4, 11.9, h0, h0 + 5 * st, '#e2e0da', 'luecke4', { st, from: h0, bay: 1.7 }); for (const [u, i] of [[0.8, 3], [12.6, 0]]) patch(c, e, u, u + 1.7, h0 + i * st + 0.12, h0 + i * st + 0.85, '#d07a45', 'wall'); },
  d10: c => corner(c, 446, -2353.7),
  // number 14: the wall across the corner
  d12: c => { const { e } = c.wall(488, -2326), { h0, st } = c.o; for (let i = 1; i < 5; i++) c.r.balcony(e, 3.3, 7.2, h0 + i * st, 1.1, c.o.line, { rail: IRON }); },
  d20: c => corner(c, 584.6, -2302.8, { d: 1 }),
  d22: c => { corner(c, 604.6, -2296.9, { d: 1 }); const { e, y1 } = c.wall(604.6, -2296.9), [X, Z] = P(e, e.l / 2, -1.7), k = new Build(); k.cyl('#cbb9a0', 2.7, 2.7, 2.7, X, y1 - 0.1, Z, 6).cyl('#e9e7e1', 3.1, 3.1, 0.3, X, y1 + 2.6, Z, 6); for (let i = 0; i < 6; i++) { const a = (i + 0.5) * PI / 3; k.box('#39444a', 1.9, 1.7, 0.06, X + Math.sin(a) * 2.36, y1 + 0.5, Z + Math.cos(a) * 2.36, a); } done(c, k); },
  d21: c => corner(c, 598.6, -2351.7, { d: 0.9, to: 2 }),
  // fences and arbours on the roofs of 17, 24 and 27
  d17: c => { const { e, y1 } = c.wall(560, -2361); c.r.balcony(e, 0.4, e.l - 0.4, y1 + 0.1, 0.12, '#dfcda2', { rail: '#e6e8e6' }); },
  d27: c => { const { e, y1, yaw } = c.wall(669, -2331), k = new Build(); for (let i = 0; i <= 8; i++) { const [X, Z] = P(e, 0.6 + i * (e.l - 1.2) / 8, -1); k.box('#eceae4', 0.12, 2.3, 0.12, X, y1, Z, yaw); } for (const d of [-1, -2.6]) { const [X, Z] = P(e, e.l / 2, d); k.box('#eceae4', e.l - 1, 0.12, 0.14, X, y1 + 2.3, Z, yaw); } done(c, k); },
  d23: c => corner(c, 620.4, -2346, { to: 2, d: 0.9 }),
  d30: c => corner(c, 694.2, -2272.2, { d: 0.9 }),
  d35: c => { corner(c, 747.4, -2310, { d: 0.9 }); const { e, y1 } = c.wall(747.4, -2310), [X, Z] = P(e, e.l / 2, -4), k = new Build(); k.spire('#7f8a90', 2.6, 3.2, X, y1 + 1, Z, 4, e.yaw + PI / 4); done(c, k); },
  d36: c => corner(c, 721.2, -2264.7, { d: 0.9 }),
  d40: c => rounds(c, 763, -2254, [2.4, 6.4, 10.6, 14.8]),
  d41: c => corner(c, 775.3, -2302.4, { d: 0.9 }),
  // black frames over the upper balconies
  d46: c => { const { e, yaw } = c.wall(811, -2241), k = new Build(), { h0, st, bay } = c.o, y = h0 + 3 * st; for (const a of [1.7, 5.3]) for (const s of [-1, 1]) { const [X, Z] = P(e, a * bay + s * (bay - 0.2), 0.55); k.box('#2c2e31', 0.08, 2.9, 0.08, X, y, Z, yaw).box('#2c2e31', 0.08, 0.08, 1.05, X, y + 2.85, Z, yaw); } done(c, k, true); },
  // the gateway of the school under its gable, ledges of cut brick, a frieze of small arches under the eaves
  d50: c => {
    const { e, y1, yaw } = c.wall(837, -2233.6), m = c.wall(848, -2230.5), k = new Build(), [X, Z] = P(e, e.l / 2, -0.55); k.prism('#9a7a6c', [[-2.1, 0], [2.1, 0], [2.1, 0.7], [1.3, 1.5], [1.3, 2.2], [0, 3.6], [-1.3, 2.2], [-1.3, 1.5], [-2.1, 0.7]], 0.6, X, y1, Z, yaw).cyl('#cbbfa8', 0.55, 0.55, 0.05, X, y1 + 1.2, Z); done(c, k); gate(c, 837, -2233.6, null, 2.5, 4.1, '#b08272');
    for (const y of [4.6, 10.1]) c.r.on(m.e, 0, m.e.l, y, y + 0.35, 0.14, '#b08d80'); for (let u = 0.6; u < m.e.l; u += 1.22) { c.r.on(m.e, u - 0.2, u + 0.2, m.y1 - 1.25, m.y1 - 0.6, 0.12, '#82685d'); }
  },
  // a round gable at the corner of Kollwitzstraße, balconies below it
  d54: c => { const { e, y1, yaw } = c.wall(917.6, -2206), k = new Build(), [X, Z] = P(e, e.l / 2, -0.4), pts = [[-3.2, 0], [3.2, 0], [3.2, 1]]; for (let i = 0; i <= 12; i++) pts.push([Math.cos(i / 12 * PI) * 2.7, 1.2 + Math.sin(i / 12 * PI) * 2.5]); pts.push([-3.2, 1]); k.prism('#f1efeb', pts, 0.5, X, y1, Z, yaw).cyl('#39444a', 0.7, 0.7, 0.06, X, y1 + 1.6, Z); k.at(X, y1, Z, yaw).box('#39444a', 1.1, 1.5, 0.06, 0, 0.9, 0.52); k.at(); done(c, k); for (let i = 0; i < 4; i++) c.r.balcony(e, 4, 7.9, c.o.h0 + i * c.o.st, 0.9, c.o.line, { rail: IRON }); },
  // the tower of the listed corner house: eight sides, white, a black cap with a needle
  d57: c => {
    const { e, y1 } = c.wall(955.4, -2252.3), [X, Z] = P(e, e.l / 2, -0.7), k = new Build(), W = '#efe9dc', D = '#3a3d42', R = 2.05, y0 = c.o.h0 + 0.3, top = y1 + 1.6, at = i => { const a = Math.atan2(e.n[0], e.n[1]) + (i - 0.5) * PI / 4; return [X + Math.sin(a) * R, Z + Math.cos(a) * R]; };
    for (let i = -2; i < 3; i++) c.f.wall(at(i), at(i + 1), y0, y1 - 0.3, i % 2 ? '#e6dfcf' : '#ebe4d5', 'plain', { st: c.o.st, bay: 1.6 }); for (let i = 0; i < 8; i++) c.f.wall(at(i), at(i + 1), y1 - 0.3, top, W, 'wall');
    k.cyl(W, 1.2, R + 0.15, 0.9, X, y0 - 0.9, Z, 16); for (let i = 1; i <= 4; i++) k.cyl(W, R + 0.12, R + 0.12, 0.2, X, y0 + i * c.o.st - 0.35, Z, 16); k.cyl(W, R + 0.35, R + 0.35, 0.3, X, top, Z, 16).lathe(D, [[R + 0.3, 0], [R * 0.95, 0.6], [R * 0.72, 1.7], [R * 0.35, 2.6], [0.3, 3.2], [0.12, 4.2], [0.01, 5.2]], X, top + 0.3, Z, 12).ball(D, 0.2, X, top + 5.3, Z, 8); done(c, k);
  },
  d58: c => corner(c, 961, -2198.2, { d: 0.9, to: 2 }),
  d59: c => tent(c, 979.4, -2246.2, { r: 1.9 }),
  // a round end of glass at the corner, a tube of glass before the stairs, fins of zinc along the roof
  d62: c => {
    const { e, y1, yaw } = c.wall(1008, -2186), w = c.wall(990, -2191), { h0, st } = c.o, k = new Build(), [X, Z] = c.at(1011.6, -2183.6), R = 3.9, n = 5, at = i => { const a = (68 + i * 150 / n) * PI / 180; return [X + Math.sin(a) * R, Z + Math.cos(a) * R]; };
    for (let i = 0; i < n; i++) c.f.wall(at(i), at(i + 1), h0, y1, '#cbbba2', 'bandrund', { st: (y1 - h0) / 6, from: h0, bay: 2.02 }); k.cyl('#8d8478', 0.45, 0.45, h0, X + 1.4, 0, Z - 2.9, 12); for (let i = 0; i <= 6; i++) k.cyl('#d6c8b2', R + 0.18, R + 0.18, 0.22, X, h0 + i * (y1 - h0) / 6 - 0.1, Z, 28); k.cyl('#7f8f9c', R + 0.8, R + 0.8, 0.16, X, y1 + 2.4, Z, 28).cyl('#9aa3a8', 0.1, 0.1, 2.4, X, y1, Z, 6);
    const [A, B] = P(w.e, w.e.l * 0.45, 0.25), T = 1.35; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + yaw - PI / 2, q = t => [A + Math.sin(t) * T, B + Math.cos(t) * T]; c.f.wall(q(a), q(a + PI / 3), h0, y1 + 1.2, '#56646c', 'night', { st: 3.15, bay: 1.35 }); } k.cyl('#9aa3a8', T + 0.12, T + 0.12, 0.25, A, y1 + 1.15, B, 16);
    for (const q of [e, w.e]) { c.f.wall(P(q, 0.4, -2), P(q, q.l - 0.4, -2), y1, y1 + 2.3, '#4b4f52', 'glass', { st: 2.3 }); const [U, V] = P(q, q.l / 2, -5.6); k.box('#6d7276', q.l - 1, 2.35, 7, U, y1, V, q.yaw); }
    for (const q of [e, w.e]) for (let u = 0.5; u < q.l; u += 1.15) { const [U, V] = P(q, u, 0.1); k.box('#7f8f9c', 0.09, 0.28, 2, U, y1 + 2.3, V, q.yaw); } for (const q of [e, w.e]) { const [U, V] = P(q, q.l / 2, 0.9); k.box('#7f8f9c', q.l, 0.14, 0.12, U, y1 + 2.35, V, q.yaw); } done(c, k);
  },
  // number 67: cream with brick red stripes, a deep field of loggias, a bay at the right, a salmon storey set back under a blue edge
  d67: c => {
    const [ax, az] = c.at(1052.4, -2224.7), [bx, bz] = c.at(1070.5, -2219.6), e = edge([ax, az], [bx, bz]), L = e.l, D = 13.6, h0 = 4, n = 6, st = 2.95, y1 = h0 + n * st, C = '#e6dcc8', S = '#ab5f4c', k = new Build();
    const w = (u0, d0, u1, d1, a, b, col, s, o) => c.f.wall(P(e, u0, d0), P(e, u1, d1), a, b, col, s, o); w(0, 0, L, 0, 0, h0, '#c9bfae', 'shop', { st: h0, bay: 3.8 }); w(0, 0, L, 0, h0, y1, C, 'sand', { st, from: h0, bay: L / 8 });
    w(L, 0, L, -D, 0, y1, C, 'wall'); w(L, -D, 0, -D, 0, y1, C, 'plain', { st: 3 }); w(0, -D, 0, 0, 0, y1, C, 'wall'); c.f.flat([[P(e, 0, -D), P(e, L, -D), P(e, L, 0), P(e, 0, 0)]], y1, '#8f8c86', 'gravel');
    w(0.3, -1.8, L - 0.3, -1.8, y1, y1 + 2.9, '#dba78c', 'sand', { st: 2.9, bay: 2.6 }); w(L - 0.3, -1.8, L - 0.3, -D + 1.8, y1, y1 + 2.9, '#dba78c', 'wall'); w(L - 0.3, -D + 1.8, 0.3, -D + 1.8, y1, y1 + 2.9, '#dba78c', 'wall'); w(0.3, -D + 1.8, 0.3, -1.8, y1, y1 + 2.9, '#dba78c', 'wall'); const [U, V] = P(e, L / 2, -D / 2); k.box('#5f7e9c', L, 0.35, D - 2.6, U, y1 + 2.9, V, e.yaw);
    for (let i = 0; i < n; i++) { const y = h0 + i * st; for (const [a, b] of [[4.6, 7.2], [7.9, 10.5]]) { w(a, 0.04, b, 0.04, y, y + st, C, 'niche', { st, bay: b - a }); c.r.on(e, a + 0.1, b - 0.1, y + 0.1, y + 1, 0.12, C, 0.05); } for (const [a, b, d] of [[0, 4.5, 0], [10.6, 12.1, 0], [12.1, 15.5, 0.75], [15.5, L, 0]]) for (const s of [0, 0.46]) c.r.on(e, a, b, y + s + (s ? 0.08 : 0), y + s + (s ? 0.28 : 0.24), d + 0.05, S); }
    w(12.1, 0, 12.1, 0.75, h0, y1 - st, C, 'wall'); w(12.1, 0.75, 15.5, 0.75, h0, y1 - st, C, 'sand', { st, from: h0, bay: 1.7 }); w(15.5, 0.75, 15.5, 0, h0, y1 - st, C, 'wall'); { const [X, Z] = P(e, 13.8, 0.37); k.box(C, 3.5, 0.2, 0.85, X, h0 - 0.15, Z, e.yaw).box(C, 3.5, 0.2, 0.85, X, y1 - st, Z, e.yaw); } c.r.balcony(e, 12.2, 15.4, y1 - st + 0.2, 0.75, C, { rail: '#5f7e9c' }); c.r.on(e, -0.1, L + 0.1, y1 - 0.25, y1 + 0.15, 0.25, '#5f7e9c'); done(c, k);
  },
  // orange strips on the yellow front
  d68: c => { const { e, y1 } = c.wall(1055, -2173), { h0, st, bay } = c.o; for (const a of [2, 5]) patch(c, e, a * bay, (a + 1) * bay, h0, y1 - 0.65, '#d2925c', 'plain', { st: (y1 - h0) / 4, from: h0, bay }, 0.06); },
  d71: c => corner(c, 1114.6, -2209.2, { kind: 'solid', rail: '#c98a7e' }),
  d72: c => corner(c, 1096.7, -2160.4, { d: 0.9, kind: 'solid', rail: '#cdbdb4' }),
  // the grid of 75: white frames that jump from storey to storey, dark parapets, some fields two storeys high
  d75: c => {
    const k = new Build(); for (const [a, b, y0, n] of [[[1204, -2169.2], [1215, -2162.7], 4.2, 2], [[1215, -2162.7], [1226, -2156.2], 4.2, 2], [[1225.8, -2155.7], [1231.2, -2152.5], 4.2, 1], [[1231.5, -2152.9], [1237, -2149.7], 4.2, 1], [[1237, -2149.7], [1242.6, -2146.4], 4.2, 1], [[1242.6, -2146.4], [1253.8, -2139.7], 4.2, 2]]) {
      const e = edge(c.at(...a), c.at(...b)), y1 = c.wall((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).y1 > 5 && b[0] > 1226 ? c.wall((a[0] + b[0]) / 2, (a[1] + b[1]) / 2).y1 : 25.9, m = Math.round((y1 - y0) / 3.65), st = (y1 - y0) / m, w = e.l / n;
      for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const s = Math.round(a[0]) * 3 + j * 5 + i, [X, Z] = P(e, (j + 0.5) * w, 0.12); if (i === 0 || i === m || s % 5 !== 0) k.box('#e6e4dc', w, 0.42, 0.3, X, y0 + i * st - 0.25, Z, e.yaw); if (i < m) { const [U, V] = P(e, (j + 0.5) * w, 0.02); if (s % 5 !== 0) k.box('#3a3331', w - 0.5, 0.85, 0.08, U, y0 + i * st + 0.17, V, e.yaw); if (s % 4 === 1) k.box('#dcdad2', w * 0.3, st - 0.4, 0.14, P(e, (j + 0.15) * w, 0.02)[0], y0 + i * st, P(e, (j + 0.15) * w, 0.02)[1], e.yaw); } }
      for (let j = 0; j <= n; j++) { const [X, Z] = P(e, j * w, 0.12); k.box('#e6e4dc', 0.42, y1 - y0 + 0.2, 0.32, X, y0 - 0.1, Z, e.yaw); }
    } done(c, k);
  },
  // the long block: every house its own shade, ochre with glazed stairs at the corner, a round dormer over each stair
  d76: c => {
    const { e, y1, yaw } = c.wall(1194, -2109), N = 48, w = e.l / N, { h0 } = c.o, st = (y1 - h0) / 5, k = new Build(), COLS = ['#dfd9c6', '#d3dbe2', '#e4e3de', '#d3dbe2', '#dfd9c6', '#dcd8c0', '#e4e3de', '#d8b26a']; for (let s = 0; s < 8; s++) { for (const [a, b] of [[0, 2.02], [2.98, 6]]) patch(c, e, (s * 6 + a) * w, (s * 6 + b) * w, h0, y1 - 0.5, COLS[s], 'platte', { st, from: h0, bay: (b - a) * w / Math.round(b - a) }, 0.05); const [D, F] = P(e, (s * 6) * w, 0.07); k.box('#a8a9a6', 0.09, y1 - 0.4, 0.06, D, 0, F, yaw); }
    done(c, k); rounds(c, 1194, -2109, Array.from({ length: 8 }, (_, s) => (s * 6 + 2.5) * w), { w: 2.6, h: 1.5, back: 0.2, up: 0.1 }); const [X, Z] = P(e, 44.5 * w, 0.35), g = new Build(); g.at(X, 0, Z, yaw); for (let i = 0; i < 5; i++) { g.box('#e9ebea', 2.1, 0.75, 0.7, 0, h0 + i * st, 0).box('#6d7d86', 2, st - 0.95, 0.6, 0, h0 + i * st + 0.75, 0).box('#e9ebea', 2.1, 0.2, 0.7, 0, h0 + (i + 1) * st - 0.2, 0); } g.at(); done(c, g);
  },
  d96: c => corner(c, 1411.5, -1979, { d: 0.9 }),
  d98a: c => corner(c, 1432.4, -1966.7, { from: 4, to: 4, d: 0.8 }),
  // the villa of the gas works: white stepped edges on the wings, the small gable over the middle of the street side
  d101: c => { const { e, y1, yaw } = c.wall(1578.6, -1975.2), k = new Build(), [X, Z] = P(e, e.l / 2, -0.4); k.prism('#cbbc98', [[-1.7, 0], [1.7, 0], [1.7, 1.1], [0, 2.7], [-1.7, 1.1]], 0.5, X, y1, Z, yaw).cyl('#2b3034', 0.4, 0.4, 0.05, X, y1 + 1, Z); done(c, k); },
  d118: c => { const { e, y1 } = c.wall(1681.2, -1818.8); patch(c, e, 0.1, e.l - 0.1, c.o.h0 + 0.3, y1 - 0.7, '#beb5a6', 'wall'); },
};
