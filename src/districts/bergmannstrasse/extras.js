// Berlin Life — bergmannstrasse/extras: what is special about single houses: the two copper roofs, the glass strips of number 14, caps of zinc and slim bays on the corners, the health centre, the stepped gable of the school, the stonemason's yard. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { SANS, edge } from '../street.js';

const PI = Math.PI, ZINC = '#7f8a8c', P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], V = (e, u, y, d = 0) => { const p = P(e, u, d); return [p[0], y, p[1]]; };
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A low cap of zinc over a corner. r: how wide, y: the eaves, h: how high, n sides. */
const cap = (c, x, z, r, y, h, col = ZINC, n = 8) => { const [X, Z] = c.at(x, z), k = new Build(); k.cyl(c.o.line, r, r, 0.35, X, y - 0.1, Z, n).cyl(col, r * 0.98, r * 0.62, h, X, y + 0.25, Z, n).cyl(col, r * 0.62, 0.05, h * 0.35, X, y + 0.25 + h, Z, n); c.far.add(k.mesh(M.stone())); };
/** A slim bay round a corner: walls on an arc round a point behind it. a, b: from and to (0 = south, + = east). */
function bay(c, x, z, r, y0, y1, a, b, n = 3) {
  const [X, Z] = c.at(x, z), q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }), k = new Build(), { line, st, h0, body, col } = c.o;
  for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, col, body, { st, from: h0, bay: 1.6 }); k.cyl(line, r + 0.22, r + 0.22, 0.35, X, y1 - 0.2, Z, 16).cyl(line, r - 0.8, r + 0.05, 0.7, X, y0 - 0.65, Z, 16); for (let y = h0 + st; y < y1 - 1; y += st) k.cyl(line, r + 0.08, r + 0.08, 0.18, X, y - 0.09, Z, 16); c.far.add(k.mesh(M.stone()));
}
/** A roof of green copper that bows out over the street: its lower edge is an arc, its upper edge straight. */
const copper = (x, z, bow) => c => {
  const w = c.wall(x, z), e = w.e, y0 = c.o.eave + 1.7, n = 12, s = i => Math.sin(i / n * PI), C = ['#7fa892', '#8bb39c', '#769d88'];
  // three rows of points: the bowed edge, over the head of the wall, the ridge behind it
  const Q = [i => V(e, i / n * e.l, y0 + 0.2 * s(i), 0.3 + bow * s(i)), i => V(e, i / n * e.l, 23.3 + 0.3 * s(i), 0.28 + bow * 0.2 * s(i)), i => V(e, i / n * e.l, 24.4 + 0.5 * s(i), -3)];
  for (let i = 0; i < n; i++) { for (const k of [0, 1]) c.f.face([Q[k](i), Q[k](i + 1), Q[k + 1](i + 1), Q[k + 1](i)], C[i % 3], 'seam'); c.f.face([Q[0](i), Q[0](i + 1), V(e, (i + 1) / n * e.l, y0, -0.4), V(e, i / n * e.l, y0, -0.4)], '#4f6158', 'wall', (X, Y) => Y > 0); }
  for (const u of [0, n]) c.f.face([Q[0](u), Q[1](u), Q[2](u), V(e, u / n * e.l, y0 - 0.2, -3)], '#6a8f7c', 'wall', (X, Y, Z) => (X * e.t[0] + Z * e.t[1]) * (u ? 1 : -1) < 0);
  // the loggia under it: a dark wall set back, a railing, thin posts
  patch(c, e, 0.1, e.l - 0.1, c.o.eave, y0 + 0.1, '#3a4042', 'bogen', { st: 1.8 }, 0.04); const r = c.r; r.on(e, 0, e.l, c.o.eave - 0.05, c.o.eave + 0.12, 0.55, c.o.line); r.on(e, 0.05, e.l - 0.05, c.o.eave + 0.95, c.o.eave + 1.02, 0.5, '#2f3634', 0.45); for (let u = 0.1; u < e.l; u += 1.25) r.on(e, u - 0.03, u + 0.03, c.o.eave + 0.1, y0 + 0.1, 0.5, '#2f3634', 0.44);
};
/** Windows in the gables, the middle one higher, and a ledge under them: without these a gable is a blank shield. */
const gable = c => { const e = c.H.main, f = c.H.fronts.find(q => q.main); if (!f) return; for (const g of c.o.gables) { const u = g.u * e.l, d = (g.d ?? 0.05) + 0.06, y = f.y1 + 0.5; c.r.on(e, u - g.w / 2, u + g.w / 2, f.y1 + 0.05, f.y1 + 0.25, d + 0.1, c.o.line); for (const k of g.w > 5.8 ? [-1, 0, 1] : [0]) { const h = k ? 1.1 : 1.6, m = u + k * 1.6; c.r.on(e, m - 0.6, m + 0.6, y, y + h + 0.2, d, '#f4f1e8', 0, true); c.r.on(e, m - 0.44, m + 0.44, y + 0.14, y + h + 0.06, d + 0.03, '#2a3238', 0, true); c.r.on(e, m - 0.03, m + 0.03, y + 0.14, y + h + 0.06, d + 0.05, '#f4f1e8', 0, true); } } };
/** Blocks of granite and blank stones: the yard of the stonemason. Nothing is written on them. */
const stones = c => { const w = c.wall(-364, 3381), e = w.e, k = new Build(), L = [['#6d7072', 0.7, 1, 0.16], ['#8b7f78', 0.55, 0.85, 0.2], ['#3f4144', 0.8, 0.7, 0.18], ['#b9b4a8', 0.5, 1.15, 0.15], ['#7c6a64', 1.1, 0.45, 0.6]]; L.forEach(([co, a, h, d], i) => { const [x, z] = P(e, 0.6 + i * 0.95, 1.1 + (i % 2) * 0.5); k.box(co, a, h, d, x, 0, z, e.yaw + (i % 3 - 1) * 0.12); }); c.near.add(k.mesh(M.stone())); };

export const EXTRA = {
  bx_1: c => cap(c, -1515.4, 3212.6, 3.3, 18.7, 1.7), b100: c => cap(c, -1315.6, 3262, 2.9, 20.3, 2.1),
  b94: c => { bay(c, -1186.4, 3297.2, 2.1, 4.4, 19.6, -0.35, 1.95); cap(c, -1187, 3296.6, 3.3, 20.7, 2); }, b93: c => cap(c, -1163.2, 3301, 3.6, 20.7, 2.4), b88: c => { cap(c, -1071.4, 3325.2, 3.4, 22.7, 1.9); const e = c.wall(-1068, 3322).e; for (let i = 0; i < 4; i++) c.r.balcony(e, 1.2, 3.6, 4.4 + i * 3.66, 1, c.o.line, {}); },
  b19: c => { bay(c, -1132.2, 3343.2, 2.1, 4.4, 21.4, 1.2, 3.5); cap(c, -1132.8, 3343.8, 3.4, 22.5, 1.9); }, b20: c => { bay(c, -1109.6, 3349, 2, 4.4, 18.6, 2.8, 5.1); cap(c, -1109, 3349.6, 3.2, 19.7, 1.9); }, b30: c => bay(c, -854, 3388.4, 2, 4.6, 24, 1.2, 3.5),
  b103: copper(-1371, 3252, 1.5), b102: copper(-1357, 3255, 1.9),
  // number 14: upright strips of glass, broad piers between them, a step with a round window on top
  b14: c => {
    const e = edge(c.at(-1215.4, 3318.8), c.at(-1233.4, 3314.2)), y0 = 3.4, y1 = 18.6, st = 3.04, m = e.l / 2, r = c.r, L = c.o.line, C = c.o.col, k = new Build(), D = 0.06;
    patch(c, e, m - 2.2, m + 2.2, 0, y0, c.o.baseCol, 'shop', { st: y0 }, D); for (const s of [-1, 1]) { const at = (p, q, t0, t1, style, o, d) => patch(c, e, ...(s < 0 ? [m - q, m - p] : [m + p, m + q]), t0, t1, C, style, { st, ...o }, d); at(1.25, 4.9, y0, y1, 'schmal', { bay: 1.2 }, D); at(4.9, 6.6, y0, 20.6, 'wall', {}, D); at(6.6, 8.2, y0 + 0.2, 19.8, 'strich', { bay: 0.8 }, D + 0.04); at(8.2, m, y0, 20.6, 'wall', {}, D); r.on(e, m + s * 5.1 - 0.2, m + s * 5.1 + 0.2, y0, 20.7, 0.3, L); r.on(e, m + s * 1.35 - 0.17, m + s * 1.35 + 0.17, y0, y1 + 1.4, 0.4, L); r.on(e, m + s * 7 - 2.2, m + s * 7 + 2.2, 20.5, 20.9, 0.35, L, -0.3); }
    // the middle comes forward like the bow of a ship, glass from the first floor to the top
    const pts = [P(e, m - 1.2, 0.08), P(e, m, 0.85), P(e, m + 1.2, 0.08)]; for (let i = 0; i < 2; i++) c.f.wall(pts[i], pts[i + 1], y0, y1 + 0.5, C, 'strich', { st, bay: 0.7 }); c.f.face(pts.map(p => [p[0], y0, p[1]]), L, 'wall', (x, y) => y > 0); c.f.face(pts.map(p => [p[0], y1 + 0.5, p[1]]), L, 'wall', (x, y) => y < 0);
    r.on(e, 0, e.l, y0 - 0.2, y0 + 0.12, 0.3, L); r.on(e, m - 5, m + 5, y1 - 0.1, y1 + 0.3, 0.25, L, -0.3); r.on(e, m - 3.1, m + 3.1, y1 + 0.3, y1 + 1.7, 0.12, C, -1.5); r.on(e, m - 1.9, m + 1.9, y1 + 1.7, y1 + 3.2, 0.2, C, -2.5); r.on(e, m - 2.05, m + 2.05, y1 + 3.2, y1 + 3.45, 0.35, L, -2.6);
    const [X, Z] = P(e, m, 0.21); k.at(X, y1 + 2.45, Z, e.yaw); for (const [co, R, d] of [[L, 0.62, 0], ['#26302f', 0.46, 0.04]]) k.prism(co, Array.from({ length: 20 }, (_, i) => [Math.cos(i / 10 * PI) * R, Math.sin(i / 10 * PI) * R]), 0.05, 0, 0, d); k.at(); c.far.add(k.mesh(M.stone()));
  },
  // health centre: three bowed bands in the middle, round pillars, the name over the entrance
  b5_2: c => {
    const e = c.wall(-1396, 3272).e, h0 = 4.5, sh = 3.5, n = 9, s = i => 1.15 * Math.sin(i / n * PI) + 0.12, k = new Build(); for (let f = 1; f < 5; f++) { const y = h0 + f * sh - 0.35; for (let i = 0; i < n; i++) { const a = i / n * e.l, b = (i + 1) / n * e.l; c.f.wall(P(e, a, s(i)), P(e, b, s(i + 1)), y, y + 1.15, '#dcdbd4', 'wall', {}); c.f.wall(P(e, a, s(i)), P(e, b, s(i + 1)), y + 1.15, y + sh, '#c4c6c3', 'bogen', { st: sh - 1.15, bay: e.l / n }); } } const y0 = h0 + sh - 0.35, y1 = h0 + 5 * sh - 0.35, arc = Array.from({ length: n + 1 }, (_, i) => P(e, i / n * e.l, s(i))); c.f.face(arc.map(p => [p[0], y0, p[1]]), '#a9a8a1', 'wall', (x, y) => y > 0); c.f.face(arc.map(p => [p[0], y1, p[1]]), '#8a7448', 'wall', (x, y) => y < 0);
    for (let i = 0; i < 4; i++) { const [x, z] = P(e, 1.3 + i * (e.l - 2.6) / 3, 0.75); k.cyl('#c9c8c1', 0.28, 0.28, h0 + sh - 0.35, x, 0, z, 14); } c.far.add(k.mesh(M.stone())); c.word('GESUNDHEITSZENTRUM', 8.6, 0.62, -1396, 3272, h0 + sh - 0.95, { font: SANS, color: '#2c3235', d: 1.12, far: 1 });
  },
  // the school: a stepped gable of brick with sandstone steps, two porches with columns
  b60: c => {
    const e = c.wall(-509, 3377).e, q = c.wall(-536, 3376).e, k = new Build(), S = '#cdbf9f', y = c.wall(-509, 3377).y1, u = 6.2, w = 6, [X, Z] = P(e, u, -0.45), pts = [[-w, 0], [w, 0]]; for (let i = 0; i < 6; i++) { const a = w - i * 1.08, h = 1.35 * (i + 1); pts.push([a, h], [a - 1.08, h]); } const right = pts.slice(2), left = right.map(p => [-p[0], p[1]]).reverse(); k.at(X, y - 0.1, Z, e.yaw).prism('#a04a3c', [pts[0], pts[1], ...right, ...left], 0.6, 0, 0, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(S, 1.2, 0.18, 0.8, s * (w - 0.54 - i * 1.08), 1.35 * (i + 1), 0.3); k.box(S, 0.5, 1.2, 0.5, 0, 8.1, 0.3).ball(S, 0.32, 0, 9.5, 0.3, 10);
    for (const [row, n, h] of [[0.9, 3, 1.9], [3.7, 2, 1.7], [6, 1, 1.1]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.7; k.box(S, 1.7, h + 0.3, 0.08, x, row, 0.6); for (const d of [-0.37, 0.37]) k.box('#2a2d2c', 0.6, h, 0.06, x + d, row + 0.15, 0.62); }
    for (const [g, at] of [[e, e.l - 6], [q, 5]]) { const [x, z] = P(g, at, 0); k.at(x, 0, z, g.yaw).box(S, 3.9, 5.3, 0.35, 0, 0, 0.17).box('#4a3428', 1.9, 3.3, 0.1, 0, 0.3, 0.36).box(S, 4.3, 0.5, 1.1, 0, 4.4, 0.5).prism(S, [[-2, 0], [2, 0], [0, 1.5]], 0.6, 0, 4.9, 0.1).box('#9a917d', 4, 0.3, 1.5, 0, 0, 0.75).columns(S, 2, 2.9, 0.24, 4.1, 0, 0.3, 0.75, 'ionic'); } k.at(); c.far.add(k.mesh(M.stone()));
  },
  // Südstern: round balconies up the corner
  b52: c => {
    const e = c.wall(-296, 3387).e, [X, Z] = P(e, e.l - 0.2, -0.2), k = new Build(); for (const u of [0.3, 0.86]) patch(c, e, u * e.l - 2.2, u * e.l + 2.2, 21.8, 26.1, '#eceaee', 'eng', { st: 4.3, bay: 2.2 }, 0.16);
    k.cyl('#dcd9de', 0.5, 1.9, 0.9, X, 3.3, Z, 20); for (let i = 0; i < 4; i++) { const y = 4.3 + i * 4.35; k.cyl('#eceaee', 1.9, 2.05, 0.25, X, y - 0.1, Z, 20).cyl('#dcd9de', 2, 2, 0.95, X, y + 0.15, Z, 20).cyl('#6f6c74', 1.88, 1.88, 0.02, X, y + 1.1, Z, 20); } k.cyl('#eceaee', 2.1, 2.1, 0.25, X, 21.6, Z, 20).lathe('#4d515d', [[2.1, 0], [1.5, 0.7], [0.01, 1]], X, 21.85, Z, 20); c.far.add(k.mesh(M.stone()));
  },
  b23: gable, b53: gable, b56: gable, b66: gable, b67: gable, b69: gable, bx_13: stones,
};
