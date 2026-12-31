// Berlin Life — gruenstrasse/extras: what is special about single houses: the house at the square that the survey forgot, rows of round dormers, the slate gable of 11, the round front of 18. c: docs/STREETS.md.
//   P(e, u, d) = u metres along a wall (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Outline of a small gable, w wide and h high: round, eye (a flat eyebrow), tri or box. */
const outline = (shape, w, h) => { const r = w / 2; if (shape === 'box') return [[-r, 0], [r, 0], [r, h], [-r, h]]; if (shape === 'tri') return [[-r, 0], [r, 0], [r, h * 0.5], [0, h], [-r, h * 0.5]]; const s = shape === 'eye' ? 0 : h - r, q = s > 0 ? [[-r, 0], [r, 0]] : []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; q.push([Math.cos(a) * r, s + Math.sin(a) * (h - s)]); } return q; };
/** Dormers on the roof over the wall nearest to (x, z): at u metres along it, foot at height y, front d behind the wall, D deep. */
function dormers(c, x, z, us, y, { w = 1.4, h = 1.9, shape = 'round', col = '#a9b0b3', face = '#ece8dd', d = -0.4, D = 2.4 } = {}) {
  const a = c.wall(x, z), k = new Build(), rim = 0.16; for (const u of us) { const [X, Z] = P(a.e, u, d - D), [x1, z1] = P(a.e, u, d); k.prism(col, outline(shape, w, h), D, X, y, Z, a.yaw).prism(face, outline(shape, w - rim, h - rim * 0.6), 0.04, x1, y, z1, a.yaw).prism('#272d30', outline(shape, w - rim * 3.2, h - rim * 2.4), 0.07, x1, y + rim * 0.7, z1, a.yaw); if (shape !== 'eye') k.box(face, 0.07, h - rim * 2.4, 0.1, x1, y + rim * 0.7, z1, a.yaw); } c.far.add(k.mesh(M.stone()));
}
/** Window surrounds of stucco on a front of brick: jambs, with sills and hoods from `sill: 2` a frame all round. */
function frames(c, x, z, col, [w, h, s] = [1.12, 2.15, 0.8]) { const { e, y1 } = c.wall(x, z), o = c.o, top = o.eave || y1, n = Math.max(1, Math.round(e.l / o.bay)), m = Math.max(1, Math.round((top - o.h0) / o.st)), H = (top - o.h0) / m; for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) { const u = (k + 0.5) * e.l / n, y = o.h0 + i * H + s; for (const q of [-1, 1]) c.r.on(e, u + q * (w / 2 + 0.11) - 0.11, u + q * (w / 2 + 0.11) + 0.11, y, y + h + 0.18, 0.09, col); c.r.on(e, u - w / 2 - 0.22, u + w / 2 + 0.22, y + h, y + h + 0.18, 0.09, col, 0, true); } }
/** The survey sets a strip of wall on the front line above a mansard, half a metre before its top edge: the mansard goes up straight to it. */
const mansard = (c, x, z) => { const { e, y1 } = c.wall(x, z), q = (u, y) => [e.a[0] + e.t[0] * u + e.n[0] * 0.03, y, e.a[1] + e.t[1] * u + e.n[1] * 0.03]; c.f.face([q(0, c.o.eave), q(e.l, c.o.eave), q(e.l, y1 + 0.05), q(0, y1 + 0.05)], c.o.slope, c.o.slopeSkin || 'pan', (a, b, d) => a * e.n[0] + d * e.n[1] < 0); };

export const EXTRA = {
  // the survey only knows the lowest three metres of number 4: roof, the wall over the neighbour and five white dormers
  g4: c => {
    const A = (x, z) => c.at(x, z), y = 15.4, R = [[11149.5, 8546.3], [11164.5, 8541.6], [11166.9, 8551.8], [11168.9, 8559.9], [11165.9, 8560.8], [11164.3, 8557.9], [11163.7, 8555.4], [11162.2, 8556.1], [11159.2, 8557], [11158.8, 8560.6], [11153.3, 8561.8]].map(p => A(...p)); c.f.flat([R], y + 0.02, '#5b5e5f', 'bitumen'); c.f.wall(A(11166.9, 8551.8), A(11164.5, 8541.6), 11, y, '#cfc8b8', 'endwall', { st: 3.6 });
    dormers(c, 11157, 8543.9, [1.9, 4.9, 7.8, 10.7, 13.7], y + 0.05, { w: 1.8, h: 2.3, d: 0.05, D: 1.5, col: '#eceae3' });
  },
  g24: c => { dormers(c, 11126.2, 8520, [5.4, 8.4, 11.4], 16.6, { w: 1.5, h: 1.8, d: 0.05, D: 1.2 }); mansard(c, 11126.2, 8520); },
  g23: c => { dormers(c, 11142, 8526, [5.1, 6.5, 7.9, 9.3, 10.7, 12.1], 17, { shape: 'tri', w: 1.15, h: 2, d: 0, D: 1.6, col: '#43474c' }); frames(c, 11142, 8526, '#eceae3'); },
  g13: c => frames(c, 11283, 8510, '#a87c68'),
  gx_6: c => { frames(c, 11290.5, 8508, '#dfdacb'); frames(c, 11298.5, 8515.6, '#dfdacb'); },
  // slate gable in the middle with three round dormers in a row
  g11: c => {
    const a = c.wall(11254, 8517.5), k = new Build(), [X, Z] = P(a.e, 8.1, -2.4); k.prism('#54424a', [[-4.1, 0], [4.1, 0], [3.4, 1.2], [1.9, 4.6], [-1.9, 4.6], [-3.4, 1.2]], 2.3, X, 15.4, Z, a.yaw); for (const u of [-1.7, 0, 1.7]) { const [x, z] = P(a.e, 8.1 + u, -0.35); k.prism('#d5d9da', outline('round', 1.35, 1.75), 0.75, x, 16.1, z, a.yaw).prism('#272d30', outline('round', 0.85, 1.35), 0.8, x, 16.2, z, a.yaw); } c.far.add(k.mesh(M.stone()));
  },
  // the eastern half of the front ends half a metre lower in the survey: wall and cornice go on at one height
  g12: c => { const a = c.at(11257.8, 8515.5), b = c.at(11272, 8511.3), w = c.wall(11265, 8513.4).e, y = 7.35, L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = (b[0] - a[0]) * w.t[0] + (b[1] - a[1]) * w.t[1] > 0 ? [a, b] : [b, a], e = { a: s[0], b: s[1], l: L, t: w.t, n: w.n }; c.f.wall(e.a, e.b, 6.85, y, c.o.col, 'wall'); c.r.on(e, -0.2, L + 0.2, y - 0.25, y + 0.12, 0.2, c.o.line, -0.7); },
  g22: c => { dormers(c, 11170, 8527.6, [6.5, 16.5], 8.7, { shape: 'tri', w: 1.5, h: 1.6, d: -0.7, D: 2.4, col: '#a5493d', face: '#b98a78' }); },
  // the round front in even pieces, wide enough for its windows, a white lid on it, two red boxes on the terrace behind it
  g18: c => { const Q = [[11228.4, 8512.95], [11229.6, 8513.6], [11231, 8513.65], [11232.4, 8513.3], [11233.7, 8512.7], [11234.7, 8511.7]].map(p => c.at(...p)); for (let i = 0; i < 5; i++) { c.f.wall(Q[i], Q[i + 1], 0, 3.9, '#d9cfae', 'gelbglas', { st: 3.9, bay: 1.2 }); c.f.wall(Q[i], Q[i + 1], 3.9, 17.7, '#ebe3c6', 'gelbglas', { st: 3.45, bay: 1.2 }); } const [X, Z] = c.at(11231.5, 8509.8), k = new Build(); k.cyl('#ecebe5', 3.9, 3.9, 0.25, X, 17.75, Z, 28); const [x1, z1] = c.at(11227.4, 8508.6), [x2, z2] = c.at(11235, 8506.4); k.box('#a8433a', 3.6, 1.9, 2.4, x1, 18, z1, 0.28).box('#a8433a', 3.4, 1.9, 2.4, x2, 18, z2, 0.28); c.far.add(k.mesh(M.stone())); },
  gx_5: c => dormers(c, 11311.4, 8516.4, [4, 12.4], 17.3, { shape: 'tri', w: 2.2, h: 2.8, d: 0, D: 2.4, col: '#d3cab6' }),
};
