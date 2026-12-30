// Berlin Life — tauentzien/extras: what makes single houses themselves: the stepped glass house and the low front of the Europa-Center, the frame and the glass folds of no. 19, the shop bay of no. 16, the wing on the roof of no. 2, panels and posts. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M, THREE } from '../kit.js';
import { SANS, edge } from '../street.js';

const P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Walls that begin at the street, not those of the yard: f(e, y1). */
const fronts = (c, f, min = 2.5) => { for (const [y0, y1, yard, L] of c.H.W) { if (yard || y0 > 2) continue; for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]); if (e.l > min) f(e, Math.min(y1, c.o.eave || y1)); } } };
/** Panels in front of a part of every axis: pick(floor, axis) → [from, to] as shares of the axis, [y from, y to] as shares of the storey, colour, depth; or null. */
const panels = (c, bay, pick, o = {}) => fronts(c, (e, y1) => { const h0 = c.o.h0 + (o.up || 0), n = Math.max(1, Math.round(e.l / bay)), b = e.l / n, F = Math.max(1, Math.round((y1 - (o.cut || 0) - h0) / c.o.st)), h = (y1 - (o.cut || 0) - h0) / F; for (let j = 0; j < F; j++) for (let i = 0; i < n; i++) { const q = pick(j, i, F, n); if (q) c.r.on(e, (i + q[0]) * b, (i + q[1]) * b, h0 + (j + q[2]) * h, h0 + (j + q[3]) * h, q[5] || 0.08, q[4], 0, true); } }, o.min);
/** Thin posts from the shops to the edge, one at every axis. */
const posts = (c, bay, w, d, col, cut = 0.2) => fronts(c, (e, y1) => { const n = Math.max(1, Math.round(e.l / bay)); for (let i = 0; i <= n; i++) { const u = Math.min(e.l - w / 2, Math.max(w / 2, i * e.l / n)); c.r.on(e, u - w / 2, u + w / 2, c.o.h0, y1 - cut, d, col, 0, true); } });
/** A line of city points as walls (outside on the right hand side of the way from the first to the last), q = how far in front of the survey's wall. */
const line = (c, pts, y0, y1, col, style, o = {}, q = 0.12) => { for (let i = 0; i + 1 < pts.length; i++) { const e = edge(c.at(...pts[i]), c.at(...pts[i + 1])); c.f.wall(P(e, -q * 0.4, q), P(e, e.l + q * 0.4, q), y0, y1, col, style, o); } };
const strip = (c, pts, y0, y1, d, col) => { for (let i = 0; i + 1 < pts.length; i++) { const e = edge(c.at(...pts[i]), c.at(...pts[i + 1])); c.r.on(e, -d * 0.4, e.l + d * 0.4, y0, y1, d, col); } };

// ── No. 9: what the circle round the tower takes away or leaves without a face. Outlines from the survey ──
const HIGH = [[-4784, 1614], [-4786.3, 1626.6], [-4786.4, 1628.1], [-4786, 1629.6], [-4785.2, 1630.6], [-4771, 1640]], BACK = [[-4786, 1577.5], [-4790.4, 1603], [-4790.5, 1605], [-4789.5, 1607], [-4785, 1611], [-4784, 1614]];
const LOW = [[-4793.5, 1581.5], [-4797, 1599.5], [-4798, 1607], [-4797.7, 1608.4], [-4796.6, 1609.3], [-4785, 1611.3]], BASE = [[-4848, 1574], [-4850, 1586.5], [-4850.5, 1589.5], [-4818.5, 1595]];
function europa(c) {
  const D = '#45484c', cap = '#8b8d8c';
  line(c, HIGH, 0, 5.6, '#35383b', 'shop', { st: 5.6 }); line(c, HIGH, 5.6, 25.4, D, 'step', { st: 3.96 }); line(c, HIGH, 25.4, 26.1, cap, 'wall'); line(c, BACK, 17, 25.4, D, 'step', { st: 4.2 }); line(c, BACK, 25.4, 26.1, cap, 'wall'); strip(c, HIGH, 5.3, 5.75, 0.4, '#26282a');
  line(c, LOW, 0, 5.2, '#35383b', 'shop', { st: 5.2 }, 0); line(c, LOW, 5.2, 16.4, D, 'step', { st: 3.73 }, 0); line(c, LOW, 16.4, 17.2, cap, 'wall', {}, 0); strip(c, LOW, 4.9, 5.35, 0.45, '#8f2f2c');
  c.f.flat([[...LOW, [-4784, 1614], [-4785, 1611], [-4790.5, 1605], [-4790.4, 1603], [-4786, 1577.5]].map(p => c.at(...p))], 17, '#80804f', 'gravel'); c.f.flat([[...HIGH, [-4776.5, 1575.5], [-4785.5, 1574], ...BACK.slice(0, -1)].map(p => c.at(...p))], 26.14, '#9a5a3e', 'gravel');
  // the great grey roof behind the stepped house. The survey has only the ground under it: height from the photo
  const HALL = [[-4771, 1637.5], [-4738.5, 1591.5], [-4759, 1579.5], [-4776, 1576.5], [-4785, 1626.5], [-4784.4, 1629]]; line(c, HALL.concat([HALL[0]]), 6, 27.4, '#a9b2b8', 'wall', {}, -0.2); c.f.flat([HALL.map(p => c.at(...p))], 27.4, '#a3b0bb', 'seam');
  // the low front left of the tower: two bands of windows over the shops
  line(c, BASE, 0, 5.8, '#43474a', 'shop', { st: 5.8 }); line(c, BASE, 5.8, 17.7, '#d4d5d0', 'ribbon', { st: 3.97 }); strip(c, BASE, 5.4, 6, 1.3, '#dcdcd7');
  // roofs over the courts
  const y = 17.15, at = (p, h) => { const [x, z] = c.at(...p); return [x, h, z]; }; c.f.flat([[[-4842, 1584.5], [-4821, 1588], [-4818, 1593.5], [-4848, 1588.5], [-4845.5, 1571.5], [-4816, 1580.5], [-4820.5, 1581.5]].map(p => c.at(...p))], y, '#8a8b88', 'gravel');
  for (const V of [[[-4846, 1575.5, 17], [-4816, 1580.5, 17], [-4827.5, 1559, 20.5], [-4843, 1556.5, 20.5]], [[-4816, 1580.5, 17], [-4811.5, 1552.5, 17], [-4827.5, 1559, 20.5]], [[-4811.5, 1552.5, 17], [-4841, 1547.5, 17], [-4843, 1556.5, 20.5], [-4827.5, 1559, 20.5]], [[-4841, 1547.5, 17], [-4846, 1575.5, 17], [-4843, 1556.5, 20.5]]]) c.f.face(V.map(p => at(p, p[2] + 0.2)), '#9aa6a8', 'lattice');
}

// ── No. 19: posts of concrete, beams, the leaning top, and glass that hangs in folds between them ──
function folds(c) {
  const k = new Build(), g = new Build(), C = '#c9c4b8', run = [[[-4723.2, 1736.4], [-4671.2, 1770.2], 10], [[-4751.6, 1776], [-4725, 1737], 8]];
  for (const [a, b, n] of run) {
    const e = edge(c.at(...a), c.at(...b)), w = e.l / n, yaw = e.yaw, bar = (u, y0, d0, y1, d1, t = 0.6) => { const p = P(e, u, d0), q = P(e, u, d1); k.bar(C, [p[0], y0, p[1]], [q[0], y1, q[1]], t); };
    for (let i = 0; i <= n; i++) { const u = i * w; bar(u, 0, 0.75, 21.6, 0.75, 0.75); bar(u, 21.3, 0.75, 28.9, -1.7, 0.6); const p = P(e, u, -2.4); k.at(p[0], 28.4, p[1], yaw).box(C, 0.45, 0.5, 3, 0, 0, 0).at(); }
    for (const [y, d] of [[21.3, 0.75], [25.1, -0.45], [28.5, -1.7]]) { const p = P(e, e.l / 2, d); k.at(p[0], y, p[1], yaw).box(C, e.l + 0.6, 0.55, 0.6, 0, 0, 0).at(); }
    for (let i = 0; i < n; i++) { const m = 3, s = (w - 0.7) / m; for (let j = 0; j < m; j++) { const u0 = i * w + 0.35 + j * s; for (const [f0, f1, q0, q1] of [[0, 0.62, 0.1, 1], [0.62, 1, 1, 0.1]]) { const A = P(e, u0 + f0 * s, q0 * 0.55), B = P(e, u0 + f1 * s, q1 * 0.55), A2 = P(e, u0 + f0 * s, q0 * 1.25), B2 = P(e, u0 + f1 * s, q1 * 1.25), q = [[A, 4.9, B, 4.9, B2, 9.5, A2, 9.5], [A2, 9.5, B2, 9.5, B, 21, A, 21]];
      for (const [a1, y1, b1, y2, c1, y3, d1, y4] of q) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([a1[0], y1, a1[1], b1[0], y2, b1[1], c1[0], y3, c1[1], a1[0], y1, a1[1], c1[0], y3, c1[1], d1[0], y4, d1[1]], 3)); G.computeVertexNormals(); g.add(G, (i + j) % 3 ? '#5f827d' : '#77978f'); } } } }
    // the canopy over the shop windows
    c.r.on(e, 0.4, e.l - 0.4, 4.45, 4.85, 1.5, '#5b6462', 0);
  }
  c.far.add(k.mesh(M.stone()), g.mesh(M.glass()));
}

export const EXTRA = {
  t9: europa, t19: folds,
  t13a: c => { const { e } = c.wall(-4898, 1613); if (e.l > 12) for (const i of [0, 1, 2]) c.r.balcony(e, e.l / 2 - 1.6, e.l / 2 + 1.6, c.o.h0 + (i + 1) * 3.7, 0.9, '#d6d0c2', { kind: 'iron' }); },
  // light panels between the pairs of windows, one white gutter over the whole width
  t14: c => { panels(c, 2.5, (j, i, n, m) => (m > 1 && (i + j) % 2 ? [0.72, 1.08, 0.2, 0.82, '#e3e2dc', 0.12] : null), { up: 4.37, min: 3.2 }); const a = edge(c.at(-4895.5, 1614.5), c.at(-4873.5, 1629)); c.r.on(a, 0, a.l, 23.6, 24.5, 0.9, '#eceae4', -0.4); },
  // the upper shop floor stands forward and keeps the rain off (Erkergeschoss), bands of travertine above and below, a frame of steel over the corner
  t16: c => { fronts(c, e => { const d = 0.8; c.f.wall(P(e, 0, d), P(e, e.l, d), 4.7, 8.5, '#d0c3a3', e.l < 1.4 ? 'wall' : 'upstairs', { st: 3.8, bay: Math.min(4, Math.max(1.2, e.l)) }); c.r.on(e, 0, e.l, 4.35, 4.75, d + 0.12, '#d9caa6'); c.r.on(e, 0, e.l, 8.45, 8.95, d + 0.12, '#d9caa6'); }, 0.3); },
  t17: c => { for (const u of [0.13, 0.85]) { const w = c.wall(-4788, 1688), [x, z] = P(w.e, w.e.l * u, -0.5), k = new Build(); k.at(x, 23.3, z, w.yaw).box('#cfd3cc', 1.9, 1.9, 1.6, 0, 0, 0).box('#2c363a', 1.3, 1.3, 0.05, 0, 0.35, 0.81).box('#7fb09c', 2.3, 0.18, 2.1, 0, 1.9, 0).at(); c.far.add(k.mesh(M.stone())); } },
  // the dark attic with its row of skylights, the square frame on the corner
  t15: c => { const [x, z] = c.at(-4848.5, 1652.5), k = new Build(), yaw = 0.59; k.at(x, 0, z, yaw); for (const s of [-1, 1]) k.box('#e8e4da', 5, 0.5, 0.6, 0, 26.3, s * 2.2).box('#e8e4da', 0.6, 0.5, 5, s * 2.2, 26.3, 0); k.box('#544b45', 4.8, 26.3, 4.8, 0, 0, 0).at(); c.far.add(k.mesh(M.stone())); posts(c, 4.4, 0.75, 0.28, '#655b53', 0.1); },
  t18a: c => { fronts(c, e => { c.r.on(e, 0.2, e.l - 0.2, 4.4, 4.95, 1.6, '#6c7072'); }); },
  // a red screen round the corner, white lattice behind it
  t20: c => { const k = new Build(), O = c.at(-4660.5, 1783), R = 11.2, at = (a, r, y) => [O[0] + Math.cos(a) * r, y, O[1] + Math.sin(a) * r]; for (let i = 0; i < 9; i++) { const a = -0.95 + i * 0.16, b = a + 0.16; k.bar('#eef0ee', at(a, R - 0.6, 12.6), at(b, R - 0.6, 15), 0.12).bar('#eef0ee', at(b, R - 0.6, 12.6), at(a, R - 0.6, 15), 0.12).bar('#eef0ee', at(a, R - 0.6, 15), at(b, R - 0.6, 15), 0.14).bar('#eef0ee', at(a, R - 0.6, 15), at(a, R - 3.4, 12.8), 0.1); } c.far.add(k.mesh(M.stone()));
    for (const [y0, y1, yard, L] of c.H.W) if (!yard && y0 < 2) for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]), x = (e.a[0] + e.b[0]) / 2 + c.m[0], z = (e.a[1] + e.b[1]) / 2 + c.m[1]; if (x > -4657 && z < 1794 && e.l < 6) c.r.on(e, -0.05, e.l + 0.05, 8.9, y1 + 0.5, 0.3, '#b23a40'); } },
  // the golden panels swing: every second one stands further out
  t8: c => { panels(c, 2.7, (j, i, n) => [0, 1, -0.02, 0.27, ['#b67c40', '#c18a4a', '#a97036'][(i + j) % 3], 0.1 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.25 + j * 1.9 + n))], { min: 6 }); },
  // white frames of the boxes that hang in front
  t7b: c => fronts(c, (e, y1) => { if (e.l < 5 || e.l > 6.6) return; for (const [a, b] of [[0, 0.22], [e.l - 0.22, e.l]]) c.r.on(e, a, b, 5.2, y1, 0.25, '#e8ebec'); c.r.on(e, 0, e.l, y1 - 0.9, y1 + 0.15, 0.25, '#e8ebec'); }),
  t7a: c => { panels(c, 3.7, (j, i, n) => (j > 0 && j < n - 1 ? [0.05, 0.95, 0.12, 0.24, '#eceeee', 0.3] : null), { up: 0 }); },
  t7: c => { panels(c, 2.8, (j, i) => ((i + j) % 2 ? [0.5, 0.9, 0.27, 0.74, '#9c5f3e', 0.05] : [0.1, 0.5, 0.27, 0.74, '#8c5437', 0.05])); fronts(c, (e, y1) => { const h = (y1 - 5) / 5; for (let j = 0; j <= 5; j++) c.r.on(e, 0, e.l, 5 + j * h - (j === 5 ? 0.6 : 0.05), 5 + j * h + (j === 5 ? 0.1 : 1), 0.22, '#eee7d8'); }); },
  t6: c => { posts(c, 1.35, 0.07, 0.3, '#b8ac84'); posts(c, 2.7, 0.12, 0.42, '#c9bd94'); fronts(c, (e, y1) => { for (const [a, b] of [[0, 0.35], [e.l - 0.35, e.l]]) c.r.on(e, a, b, 0, y1, 0.5, '#e2e3de'); }); },
  t5: c => { panels(c, 2.1, (j, i) => ((i * 2 + j * 3) % 5 < 2 ? [0.08, 0.98, 0.13, 0.83, ['#76695f', '#82756a'][i % 2], 0.06] : null)); fronts(c, (e, y1) => { const h = (y1 - 5) / 5; for (let j = 1; j <= 5; j++) c.r.on(e, 0, e.l, 5 + j * h - 0.35, 5 + j * h + 0.12, 0.35, '#f6f6f3'); }, 1); },
  t4: c => { const w = c.wall(-4608, 1751), k = new Build(); for (const u of [0.12, 0.37, 0.63, 0.88]) { const [x, z] = P(w.e, w.e.l * u, -0.02); k.at(x, 20.6, z, w.yaw); k.box('#394a55', 1.7, 1.8, 0.35, 0, 0, 0).box('#e8e4dc', 1.9, 0.1, 0.4, 0, -0.1, 0).box('#e8e4dc', 1.9, 0.1, 0.4, 0, 1.8, 0).box('#e8e4dc', 0.09, 1.8, 0.4, 0, 0, 0); } k.at(); c.far.add(k.mesh(M.stone())); },
  // dark ribs, the terrace and the wing over it
  t2: c => { posts(c, 1.95, 0.14, 0.35, '#6d7376', 0); const a = c.at(-4606.5, 1752.5), b = c.at(-4572.5, 1775.5), e = edge(a, b), k = new Build(), g = new Build(), n = 12, d = i => -1.2 - 5.2 * Math.sin(Math.PI * (i + 0.5) / n) * 0.55; for (let i = 0; i < n; i++) { const u = (i + 0.5) * e.l / n, [x, z] = P(e, u, d(i)); k.at(x, 0, z, e.yaw).box('#e4e8e9', e.l / n + 0.12, 0.45, 2.4, 0, 27.5, 0).box('#c9cfd1', e.l / n + 0.12, 0.25, 1.6, 0, 27.2, 0.7); g.at(x, 0, z, e.yaw).box('#40545c', e.l / n, 2.9, 0.2, 0, 24.3, -0.6); } k.at(); g.at(); c.far.add(k.mesh(M.stone()), g.mesh(M.glass())); },
  // letters of our own over the corner, in the plain hand of 1952
  t1: c => { c.word('PHILIPS-HAUS', 6.4, 0.75, -4530, 1799, 4.75, { font: SANS, color: '#5b4a2c', d: 0.62 }); },
};
