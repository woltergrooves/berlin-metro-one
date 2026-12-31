// Berlin Life — brunnenstrasse/extras: what makes single houses themselves: the copper lantern of the Jandorf store, the sentence on number 10, clear panes in the plastic front of number 9, folded ledges, scrolled gables of 1885, brown hats, strips of glass, a chessboard of panels. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** An Erker on the wall nearest to (x, z), u its middle: slanted sides, a foot, a lid with a railing, or a scrolled gable. */
function erker(c, x, z, u, w, d, y0, y1, { col = c.o.col, line = c.o.line, style = c.o.body, st = c.o.st, gable = 0 } = {}) {
  const { e, p, yaw } = c.wall(x, z), h = w / 2; u ??= p; const L = [P(e, u - h, 0), P(e, u - h + 0.5, d), P(e, u + h - 0.5, d), P(e, u + h, 0)], k = new Build(), [X, Z] = P(e, u, d / 2); for (let i = 0; i < 3; i++) c.f.wall(L[i], L[i + 1], y0, y1, col, style, { st, from: y0, bay: i === 1 ? (w - 1) / 2 : undefined });
  k.at(X, 0, Z, yaw).box(line, w + 0.2, 0.3, d + 0.35, 0, y0 - 0.25, 0).box(line, w + 0.25, 0.3, d + 0.4, 0, y1 - 0.1, 0); for (let y = y0 + st; y < y1 - 1; y += st) k.box(line, w - 0.7, 0.16, d + 0.2, 0, y - 0.08, 0.04);
  if (gable) { const g = [[-h, 0], [h, 0], [h, gable * 0.3], [h * 0.72, gable * 0.42], [h * 0.62, gable * 0.68], [h * 0.3, gable * 0.8], [0, gable], [-h * 0.3, gable * 0.8], [-h * 0.62, gable * 0.68], [-h * 0.72, gable * 0.42], [-h, gable * 0.3]]; k.prism(line, g, 0.5, 0, y1 + 0.15, d / 2 - 0.55).box('#2b2826', 0.9, 1.2, 0.05, 0, y1 + 0.75, d / 2 - 0.03).ball(line, 0.24, 0, y1 + gable + 0.3, d / 2 - 0.3, 8); }
  else for (let i = -3; i <= 3; i++) k.box('#33302c', 0.05, 0.9, 0.05, i * (w - 1.1) / 6, y1 + 0.2, d / 2 - 0.05); if (!gable) k.box('#33302c', w - 1, 0.06, 0.06, 0, y1 + 1.05, d / 2 - 0.05); k.at(); c.far.add(k.mesh(M.stone()));
}
/** A round gateway: a frame of stone with dark wood in it. */
function gate(c, x, z, u, w, h, col = c.o.line, door = '#4a3a2c') {
  const a = c.wall(x, z), [X, Z] = P(a.e, u ?? a.e.l / 2, 0.03), k = new Build(), r = w / 2, s = h - r, pts = m => { const q = [[-r - m, 0], [r + m, 0], [r + m, s]]; for (let i = 1; i < 10; i++) q.push([Math.cos(i / 10 * PI) * (r + m), s + Math.sin(i / 10 * PI) * (r + m)]); q.push([-r - m, s]); return q; };
  k.prism(col, pts(0.3), 0.15, X, 0, Z, a.yaw).prism(door, pts(0), 0.19, X, 0, Z, a.yaw); k.at(X, 0, Z, a.yaw).box('#221b15', 0.05, s, 0.04, 0, 0, 0.2); for (const m of [-1, 1]) for (const y of [0.3, s * 0.52]) k.box('#5f4a38', w * 0.34, s * 0.38, 0.03, m * w * 0.24, y, 0.2); k.at(); c.near.add(k.mesh(M.stone()));
}
/** Dark strips of glass from the door to the roof: the stairs of the white slab. */
const stairs = (x, z, U) => c => { const { e, y1 } = c.wall(x, z); for (const u of U) patch(c, e, u - 0.65, u + 0.65, 0, y1 - 0.6, '#4a4f52', 'glass', { st: 2.85 }); };

export const EXTRA = {
  // Jandorf: a lantern of green copper on the slates over the round corner, eight sides, two roofs and a needle
  b19: c => {
    const [X, Z] = c.at(-584.6, -1507), k = new Build(), G = '#7fb39c', D = '#5e8f7c'; k.cyl('#46474e', 2.9, 2.5, 2.2, X, 25.4, Z, 8).cyl(G, 2.35, 2.2, 1, X, 27.5, Z, 8).cyl(G, 1.95, 1.95, 1.5, X, 28.5, Z, 8); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * PI / 4; k.box('#26302c', 0.85, 1, 0.08, X + Math.sin(a) * 1.82, 28.75, Z + Math.cos(a) * 1.82, a); }
    k.lathe(G, [[2.5, 0], [2.35, 0.25], [1.75, 1], [1.4, 2.1], [1.3, 2.5]], X, 30, Z, 8).cyl(D, 1.45, 1.45, 0.18, X, 32.5, Z, 8).lathe(G, [[1.35, 0], [1.05, 0.8], [0.5, 1.5], [0.22, 2.4], [0.06, 3.9]], X, 32.65, Z, 8).ball(D, 0.24, X, 35.2, Z, 8); c.far.add(k.mesh(M.stone()));
  },
  // the sentence on the front, in plain letters in the bands between the windows
  b10: c => { [['DIESES HAUS STAND', 13.9], ['FRÜHER IN EINEM', 13.1], ['ANDEREN LAND', 12.2]].forEach(([t, w], i) => c.word(t, w, 1.55, -516, -1320, c.o.h0 + c.o.st * (3 - i) + 0.02, { font: SANS, color: '#f1f1ec', d: 0.2, far: true, night: 0.35 })); },
  // clear panes, a garage door and the open way to the yard in the front of ribbed plastic
  b9: c => {
    const { e, yaw } = c.wall(-510, -1307), k = new Build(), dark = (a, b, y0, y1) => { patch(c, e, a, b, y0, y1, '#7b8583', 'night', { st: y1 - y0, bay: (b - a) / Math.max(1, Math.round((b - a) / 2)) }, 0.07); const [X, Z] = P(e, (a + b) / 2, 0.06); k.at(X, 0, Z, yaw).box('#8f9994', b - a + 0.16, 0.1, 0.14, 0, y0 - 0.08, 0).box('#8f9994', b - a + 0.16, 0.1, 0.14, 0, y1 - 0.02, 0); };
    dark(10.2, 14.5, 11.4, 14.7); dark(10.2, 14.5, 7.9, 11); dark(0.6, 3.1, 7.9, 11); dark(9.4, 14.5, 4.2, 7.4); dark(10, 14.6, 0.15, 3.6); const [X, Z] = P(e, 8.2, 0.05), [U, V] = P(e, 3.8, 0.06); k.at(X, 0, Z, yaw).box('#1d1f1f', 2.8, 3.5, 0.06, 0, 0, 0); k.at(U, 0, V, yaw).box('#bfc2bd', 5.6, 3.1, 0.08, 0, 0.05, 0); for (let i = 0; i < 9; i++) k.box('#a3a69f', 0.04, 3, 0.03, -2.5 + i * 0.62, 0.1, 0.05); k.at(); c.far.add(k.mesh(M.stone()));
  },
  // white ledges that fold in and out, another way on every floor
  b12: c => {
    const [X, Z] = c.at(-529.2, -1346.2), t = [0.42, 0.907], n = [-0.907, 0.42], k = new Build(), at = (u, d) => [X + t[0] * u + n[0] * d, Z + t[1] * u + n[1] * d]; for (let i = 0; i <= 5; i++) { const y = c.o.h0 + i * c.o.st, D = i === 5 ? [0.3, 0.3, 0.3, 0.3, 0.3] : i % 2 ? [0.25, 1.15, 0.35, 1.05, 0.25] : [0.7, 0.25, 1.15, 0.3, 0.8]; for (let j = 0; j < 4; j++) { const [a, b] = [at(-6.2 + j * 3.1, D[j]), at(-3.1 + j * 3.1, D[j + 1])]; k.bar('#eceeec', [a[0], y + 0.05 + (j % 2) * 0.3, a[1]], [b[0], y + 0.35 - (j % 2) * 0.3, b[1]], 0.42, 0.5); } } c.far.add(k.mesh(M.stone()));
  },
  // the green frame round the hotel door
  b1: c => { const { e, yaw } = c.wall(-462, -1209), [X, Z] = P(e, 14.5, 0.12), k = new Build(), G = '#4fae3c'; k.at(X, 0, Z, yaw).box(G, 0.6, 5, 0.5, -3.6, 0, 0).box(G, 0.6, 5, 0.5, 3.6, 0, 0).box(G, 7.8, 0.6, 0.5, 0, 4.8, 0); k.at(); c.far.add(k.mesh(M.stone())); },
  // 1885: a bay at each end that grows into a gable, the gateway between
  b115: c => { erker(c, -986, -2523, 2.6, 3.8, 0.9, 4.9, 18.9, { gable: 4 }); erker(c, -980, -2511, 7.8, 3.8, 0.9, 4.9, 18.9, { gable: 4 }); gate(c, -983, -2517, null, 2.4, 4.1); },
  // the second bay stands on a wall of its own
  b153: c => erker(c, -697, -1860, 2.5, 2.5, 0.7, 4.2, 4.2 + 4 * c.o.st, { style: 'plain' }),
  // sandstone: the mighty bay
  b5: c => erker(c, -483.4, -1253.8, null, 3.9, 1.1, 4.5, 4.5 + 3 * c.o.st, { style: 'blocks' }),
  // the bays at both ends
  b25: c => { erker(c, -614, -1618, 2.4, 3.8, 0.9, 4.1, 4.1 + 4 * c.o.st, { style: 'plain' }); erker(c, -610, -1598, 3, 3.8, 0.9, 4.1, 4.1 + 4 * c.o.st, { style: 'plain' }); },
  // brown hats on the two bays of the 1980s
  b116: c => { const k = new Build(); for (const p of [[-972.6, -2490.6], [-976.4, -2501.2]]) { const [X, Z] = c.at(...p); k.cyl('#cdb48f', 2.1, 2.1, 1, X, 20.3, Z, 8).spire('#5a4238', 2.6, 2.2, X, 21.3, Z, 8); } c.far.add(k.mesh(M.stone())); },
  b97: stairs(-1155, -2998, [9.9, 29.6]), b93: stairs(-1126, -2932, [8, 24]),
  // every second panel is white
  b129: c => { const { e, y1 } = c.wall(-854, -2228), n = Math.round(e.l / 2.7), w = e.l / n, m = Math.round((y1 - 3.6) / 3.06), h = (y1 - 3.6) / m; for (let i = 0; i < m; i++) for (let k = i % 2; k < n; k += 2) patch(c, e, k * w, (k + 1) * w, 3.6 + i * h, 3.6 + (i + 1) * h, '#dcd6cf', 'platte', { st: h, from: 3.6, bay: w }, 0.03); },
};
