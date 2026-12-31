// Berlin Life — berliner/extras: what is special about single houses: the round gable, steps and front garden of the orphanage, the pointed gable of the post office, the blue glass tower at 112A, the lantern of the waiting hall. c: docs/STREETS.md.
//   P(e, u, d) = u metres along a wall (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { GAPS } from './gaps.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Half an ellipse standing on y = 0, w half its width, h its height. */
const bow = (w, h, n = 20) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * w, Math.sin(i / n * PI) * h]);

/** Something on the sloping strip of roof behind the eaves of the wall e: field u0..u1 along it, t0..t1 up the slope (0 to 1), rise h, depth run. */
const onRoof = (c, e, y, h, run, u0, u1, t0, t1, col) => { const q = (u, t) => { const [x, z] = P(e, u, 0.07 - run * t); return [x, y + h * t + 0.09, z]; }; c.f.face([q(u0, t0), q(u1, t0), q(u1, t1), q(u0, t1)], col, 'wall'); };
/** A second skin on a part of a wall, for another colour. */
const skin = (c, e, u0, u1, y0, y1, col, style, o = {}) => c.f.wall(P(e, u0, 0.05), P(e, u1, 0.05), y0, y1, col, style, o);

export const EXTRA = {
  // no. 10: the bare gable over the low shop: calm lime plaster, a mended field, the small windows of the stairs
  b10: c => {
    const a = c.at(330, -5504.55), b = c.at(317.1, -5500.55), L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], e = { a, b, l: L, t, n: [-t[1], t[0]], yaw: Math.atan2(-t[1], t[0]) }, y = 16.25, V = (u, h, d = 0.07) => { const [x, z] = P(e, u, d); return [x, h, z]; }, k = new Build();
    c.f.wall(P(e, 0, 0.07), P(e, L, 0.07), 4.2, y, '#c9bfb2', 'wall', {}); c.f.face([V(0, y), V(L, y), V(L * 0.53, 18.85)], '#c9bfb2', 'wall'); c.f.wall(P(e, 1.1, 0.1), P(e, 4.6, 0.1), 4.2, 7.9, '#d8d0c5', 'wall', {}); c.f.wall(P(e, 9.4, 0.1), P(e, 12.2, 0.1), 11.2, 14.1, '#bdb1a3', 'wall', {});
    for (const h of [6.4, 9.6, 12.8]) { const [x, z] = P(e, 7.3, 0.07); k.at(x, h, z, e.yaw).box('#e6e0d4', 0.95, 1.35, 0.1, 0, 0, 0.02).box('#2b2f31', 0.72, 1.1, 0.12, 0, 0.12, 0.03).box('#e6e0d4', 0.05, 1.1, 0.14, 0, 0.12, 0.03).box('#9c9488', 1.15, 0.08, 0.26, 0, -0.08, 0.08).at(); } c.far.add(k.mesh(M.stone()));
  },
  // no. 102: the middle between the two white wings is salmon
  b102: c => { const { e } = c.wall(443.5, -4794), w = e.l / 7; skin(c, e, 2 * w, 5 * w, 4.4, 14.7, '#dfa88f', 'stucco', { st: 3.4, bay: w }); },
  // no. 101A: a dormer of zinc with a curved lid in the middle of the red roof, a terrace on both sides
  b101a: c => {
    const { e, yaw } = c.wall(444.5, -4778), k = new Build(), m = e.l / 2, y = 16.45, [X, Z] = P(e, m, -1.7); k.prism('#dfa595', [[-2.5, 0], [2.5, 0], [2.5, 1.7], ...bow(2.5, 0.7, 10).map(q => [q[0], q[1] + 1.7])], 1.45, X, y, Z, yaw).prism('#9aa5ab', [[2.75, 1.7], ...bow(2.75, 0.95, 10).map(q => [q[0], q[1] + 1.7]), [-2.75, 1.7]], 1.6, X, y, Z, yaw);
    k.at(X, y, Z, yaw); for (const s of [-1, 1]) { k.box('#f1e6df', 1.05, 1.25, 0.08, s * 1.2, 0.3, 1.46).box('#2b2f31', 0.85, 1.05, 0.1, s * 1.2, 0.4, 1.47).box('#3a3f42', 2.1, 1.95, 0.1, s * 4.3, 0.1, 0.75).box('#8fa3ab', 0.9, 1.7, 0.12, s * 4.8, 0.12, 0.76).box('#6b4038', 0.12, 1.95, 1.5, s * 3.2, 0, 0.75).box('#6b4038', 0.12, 1.95, 1.5, s * 5.4, 0, 0.75); for (let i = 0; i < 12; i++) k.box('#2f3230', 0.035, 0.85, 0.035, s * 4.3 - 1 + i * 0.18, 0, 1.6); k.box('#2f3230', 2.1, 0.05, 0.05, s * 4.3, 0.85, 1.6); } k.at(); c.far.add(k.mesh(M.stone()));
  },
  // no. 101: four pairs of blue skylights in the red strip, six rows of solar panels behind them
  b101: c => { const { e, yaw } = c.wall(445, -4764), k = new Build(); [0.17, 0.4, 0.66, 0.85].forEach(f => { for (const s of [-0.5, 0.5]) onRoof(c, e, 16.5, 2.9, 2.35, f * e.l + s - 0.42, f * e.l + s + 0.42, 0.2, 0.62, '#4d6c88'); }); for (let i = 0; i < 6; i++) { const [x, z] = P(e, 1.6 + i * (e.l - 3.2) / 5, -5.2); k.at(x, 19.45, z, yaw).box('#31456b', 1.05, 0.07, 4.2, 0, 0.35, 0).box('#c9cdd0', 1.1, 0.35, 0.06, 0, 0, 2).box('#c9cdd0', 1.1, 0.35, 0.06, 0, 0, -2).at(); } c.far.add(k.mesh(M.stone())); },
  // no. 45: five wide skylights in the red strip
  b45: c => { const { e } = c.wall(407.5, -4560); for (let i = 0; i < 5; i++) { const u = (i + 0.5) * e.l / 5; onRoof(c, e, 15, 3, 2.6, u - 0.85, u + 0.85, 0.16, 0.8, '#4a4f54'); onRoof(c, e, 15.02, 3, 2.6, u - 0.04, u + 0.04, 0.16, 0.8, '#8a9094'); } },
  // no. 39: a pale roof full of skylights
  b39: c => { const { e, yaw } = c.wall(402.5, -4688), k = new Build(); [[2.5, 3], [5, 5.5], [6.2, 3.2], [8.8, 4.2], [11.4, 4.4], [13.6, 5.6], [14.2, 3], [3.4, 7.5]].forEach(([u, d]) => { const [x, z] = P(e, u, -d); k.at(x, 18.8, z, yaw).box('#e4e6e5', 1.15, 0.3, 0.9, 0, 0, 0).box('#a9bcc6', 0.95, 0.06, 0.7, 0, 0.3, 0).at(); }); c.far.add(k.mesh(M.stone())); },

  // Alexander Beer, 1913. The words say what the house was, nothing else is added
  b121: c => {
    const { e, yaw } = c.wall(383, -5463), m = e.l / 2, k = new Build(), W = '#eeece6', L = '#f6f4ee', y = 17.6, [X, Z] = P(e, m, 0);
    // the round gable in front of a barrel of zinc
    k.prism('#8f999f', bow(m + 0.35, 7.95), 6.5, ...[P(e, m, -6.6)].flatMap(q => [q[0], y, q[1]]), yaw).prism(L, bow(m + 0.1, 7.6), 0.24, X, y, Z, yaw).prism(W, bow(m - 0.5, 6.95), 0.08, ...[P(e, m, 0.22)].flatMap(q => [q[0], y + 0.12, q[1]]), yaw);
    k.prism('#8f999f', [[-m - 0.1, -0.3], [m + 0.1, -0.3], [m + 0.1, 0.1], [0, 2.95], [-m - 0.1, 0.1]], 0.1, X, 22.7, Z, yaw);
    // round dormers of zinc over red brown windows, four on each wing
    for (const [x, z] of [[380, -5477], [387.5, -5450]]) { const w = c.wall(x, z).e; for (let i = 0; i < 4; i++) { const [a, b] = P(w, (i + 0.5) * w.l / 4, -2.3); k.prism('#8f999f', bow(0.98, 0.8, 8).map(q => [q[0], q[1] + 1.5]), 1.95, a, 18.1, b, w.yaw); k.at(a, 18.1, b, w.yaw).box('#8f5a50', 1.7, 1.55, 1.85, 0, 0, 0.92).box('#efece4', 1.15, 1.3, 0.06, 0, 0.15, 1.86).box('#2c2f30', 0.46, 1.1, 0.06, -0.27, 0.25, 1.89).box('#2c2f30', 0.46, 1.1, 0.06, 0.27, 0.25, 1.89); k.at(); } }
    // door with a round head over the steps
    const D = 1.55, r = 0.95, s = 1.9, arch = a => [[-r - a, 0], [r + a, 0], ...bow(r + a, r + a, 10).map(q => [q[0], q[1] + s])]; k.prism(L, arch(0.42), 0.34, X, D, Z, yaw).prism('#5a3a32', arch(0), 0.38, X, D, Z, yaw); k.at(X, 0, Z, yaw).box('#2f2320', 0.05, 2.6, 0.03, 0, D, 0.4); for (const q of [-0.46, 0.46]) k.box('#8c9aa0', 0.5, 0.95, 0.03, q, D + 1, 0.39);
    for (let i = 0; i < 10; i++) k.box('#b9b4a8', 2.8, D - i * D / 10 + 0.5, 0.36, 0, -0.5, 0.55 + i * 0.34); for (const q of [-1.65, 1.65]) k.box('#d9d5ca', 0.42, 2.3, 3.5, q, -0.5, 2.05).box('#cfcabd', 0.56, 0.1, 3.6, q, 1.8, 2.05);
    // small iron balconies in the second storey
    for (let i = 0; i < 4; i++) { const u = (i + 0.5) * e.l / 4 - m, h = 11.6; k.box('#cfcabd', 2, 0.14, 0.6, u, h - 0.1, 0.3).box('#3a3634', 2, 0.05, 0.05, u, h + 0.9, 0.57); for (let j = 0; j < 9; j++) k.box('#3a3634', 0.035, 0.9, 0.035, u - 0.96 + j * 0.24, h, 0.57); }
    // front garden: grass behind a low wall with pillars, open in the middle
    k.at(X, 0, Z, yaw); for (const q of [-1, 1]) { k.box('#66804a', 16.5, 0.5, 5.6, q * 10.6, -0.42, 3.3).box('#cfcabd', 16.8, 1, 0.3, q * 10.7, -0.45, 6.3); for (let i = 0; i < 6; i++) k.box('#dedacf', 0.5, 1.75, 0.5, q * (2.5 + i * 3.32), -0.45, 6.3); k.box('#3a3634', 16.6, 0.05, 0.05, q * 10.7, 1.05, 6.3); } k.at();
    c.far.add(k.mesh(M.stone())); const G = (u, d) => { const [x, z] = P(e, m + u, d); return [x + c.m[0], z + c.m[1]]; }; for (const q of [-1, 1]) c.solid([G(q * 2.3, 6.3), G(q * 19, 6.3)], true);
    for (const [t, w, yy] of [['WAISENHAUS', 9.2, 22.3], ['DER JÜDISCHEN', 10.6, 21], ['GEMEINDE', 7.4, 19.7], ['IN BERLIN', 7.4, 18.4]]) c.word(t, w, 1.4, 383, -5463, yy, { color: '#2a2622', font: '700 {s}px Georgia, serif', d: 0.36, far: 1, pad: 0.1 });
  },
  // no. 6: the survey was made while the corner was a building site and shows one storey: the three upper ones are put on here
  b6: c => {
    const f = c.f, S = '#bccbd6', y0 = 3.2, y1 = 15.8, R = [[296, -5578], [304, -5582], [306, -5585], [298, -5599], [287.6, -5593.6], [289.6, -5587.4]].map(p => c.at(...p)), k = new Build(); R.forEach((a, i) => { const b = R[(i + 1) % R.length], road = i < 3; if (i === 5) return; f.wall(a, b, y0, y1, road ? S : '#d8d2c2', road ? 'stucco' : i === 3 ? 'endwall' : 'court', { st: 4.2, bay: 2.7 }); if (road) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-t[1], t[0]), X = (a[0] + b[0]) / 2, Z = (a[1] + b[1]) / 2; k.at(X, 0, Z, yaw).box('#e6e9ea', L + 0.7, 0.34, 0.95, 0, y1 - 0.3, 0.05).box('#e6e9ea', L + 0.4, 0.3, 0.55, 0, y1 - 0.62, 0.05); for (const y of [7.4, 11.6]) k.box('#e6e9ea', L + 0.2, 0.16, 0.36, 0, y - 0.1, 0); k.at(); } });
    const top = [c.at(296.5, -5588)][0], up = R.map(p => [p[0] + (top[0] - p[0]) * 0.55, p[1] + (top[1] - p[1]) * 0.55]); R.forEach((a, i) => { const j = (i + 1) % R.length, b = R[j]; f.face([[a[0], y1, a[1]], [b[0], y1, b[1]], [up[j][0], 18.2, up[j][1]], [up[i][0], 18.2, up[i][1]]], '#7d8184', 'bitumen'); }); f.flat([up], 18.2, '#6b6f72', 'bitumen'); c.far.add(k.mesh(M.stone()));
  },
  // the middle of the post office: four half columns between the great windows and a pointed gable of plaster and stone
  b12: c => {
    const { e } = c.wall(343, -5461), yaw = e.yaw, a = c.at(349, -5438), b = c.at(345, -5452.6), X = (a[0] + b[0]) / 2, Z = (a[1] + b[1]) / 2, k = new Build(); k.at(X, 0, Z, yaw); const w = 6.9;
    k.prism('#a1917f', [[-w, 0], [w, 0], [0, 6.6]], 0.3, 0, 17.8, 0).box('#b3a18d', 2 * w + 0.6, 0.4, 0.75, 0, 17.55, 0.2); for (const s of [-1, 1]) k.bar('#b3a18d', [s * (w + 0.2), 17.9, 0.3], [0, 24.6, 0.3], 0.5, 0.36); for (const u of [-2.6, 0, 2.6]) k.box('#eceae2', 1.3, 1.5, 0.08, u, 18.7, 0.28).box('#2b2f31', 1.1, 1.3, 0.1, u, 18.8, 0.3);
    for (const u of [-6.95, -2.48, 2.48, 6.95]) k.cyl('#8f6858', 0.38, 0.32, 9.4, u, 5, 0.12, 10).box('#a1806f', 0.95, 0.4, 0.6, u, 14.3, 0.15).box('#a1806f', 0.95, 0.4, 0.6, u, 4.7, 0.15); k.at(); c.far.add(k.mesh(M.stone()));
  },
  // 112A: a round tower of blue glass at the corner of Borkumstraße, rings of pale metal, a lantern on top
  b112a: c => {
    const [X, Z] = c.at(429.4, -5085.4), r = 4.1, n = 18, k = new Build(), q = (i, R) => [X + Math.sin(i / n * 2 * PI) * R, Z + Math.cos(i / n * 2 * PI) * R]; for (let i = 0; i < n; i++) { c.f.wall(q(i, r), q(i + 1, r), 4.4, 22.6, '#8fb9cf', 'turm', { st: 3.3 }); c.f.wall(q(i, 2.4), q(i + 1, 2.4), 22.6, 25, '#dfe5e7', 'wall', {}); }
    for (const y of [4.3, 7.7, 11, 14.3, 17.6, 20.9, 22.7]) k.cyl('#d5dde0', r + 0.14, r + 0.14, 0.24, X, y, Z, n); k.cyl('#aab9c0', r + 0.7, r + 0.7, 0.14, X, 23.5, Z, 24).cyl('#c8ced0', 2.9, 2.9, 0.22, X, 24.9, Z, 24).spire('#c8ced0', 2.7, 1.3, X, 25.1, Z, 24); for (let i = 0; i < 6; i++) { const [x, z] = q(i * 3, 3.6); k.cyl('#8f9698', 0.24, 0.24, 4.4, x, 0, z, 10); } k.cyl('#7f8a90', 2.6, 2.6, 4.3, X, 0, Z, 18); c.far.add(k.mesh(M.stone()));
  },
  // the waiting hall: one big hipped roof over the pieces of the survey, a small green lantern on top
  bx_15: c => {
    const [X, Z] = c.at(410.3, -4420.8), k = new Build(), a = 0.3, q = (u, v, y) => [X + Math.cos(a) * u + Math.sin(a) * v, y, Z - Math.sin(a) * u + Math.cos(a) * v], W = 4.1, L = 6.9, y0 = 5.15, y1 = 8.95, C = [q(-W, -L, y0), q(W, -L, y0), q(W, L, y0), q(-W, L, y0)], R = [q(0, -2.7, y1), q(0, 2.7, y1)];
    for (const V of [[C[0], C[1], R[0]], [C[1], C[2], R[1], R[0]], [C[2], C[3], R[1]], [C[3], C[0], R[0], R[1]]]) c.f.face(V, '#80503f', 'tile'); k.at(X, 0, Z, a).box('#e8dcc0', 2 * W, 0.24, 2 * L, 0, y0 - 0.26, 0).cyl('#d9c9a4', 0.85, 0.85, 0.9, 0, y1 - 0.3, 0, 8).cyl('#5b7f6c', 1.1, 1, 0.14, 0, y1 + 0.58, 0, 8).dome('#5b7f6c', 0.95, 0.75, 0, y1 + 0.7, 0, { n: 10 }).cyl('#5b7f6c', 0.05, 0.02, 0.7, 0, y1 + 1.4, 0, 6).at(); c.far.add(k.mesh(M.stone()));
  },
  // Willner: benches and tables of the beer garden
  b81: c => {
    const k = new Build(); for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const [x, z] = c.at(539 + i * 3.2, -4035.6 + s * 3.4); k.box('#9a6b3f', 2.1, 0.06, 0.7, x, 0.74, z).box('#5b5f60', 0.08, 0.74, 0.6, x - 0.8, 0, z).box('#5b5f60', 0.08, 0.74, 0.6, x + 0.8, 0, z); for (const d of [-0.65, 0.65]) k.box('#a8764a', 2.1, 0.05, 0.28, x, 0.44, z + d).box('#5b5f60', 0.06, 0.44, 0.24, x - 0.8, 0, z + d).box('#5b5f60', 0.06, 0.44, 0.24, x + 0.8, 0, z + d); } c.near.add(k.mesh(M.stone()));
  },
};
// the strips between eaves and roof that the outlines leave open
for (const id in GAPS) { const own = EXTRA[id]; EXTRA[id] = c => { own?.(c); for (const [x0, z0, x1, z1, y0, y1] of GAPS[id]) c.f.wall(c.at(x0, z0), c.at(x1, z1), y0 - 0.04, y1 + 0.04, c.o.yard || '#d8d2c2', 'wall', {}); }; }
