// Berlin Life — kantstrasse/extras: what makes single houses themselves: the sail of the Kantdreieck, the glass turret of no. 13, the steel over the old stilwerk, the dome at Joachimsthaler Straße, the ring of the Kant Center, blades, gables, names. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import * as THREE from 'three';
import { Build, M } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** Walls on an arc round (X, Z), angles from the south to the east. */
const arc = (c, X, Z, r, a, b, n, y0, y1, col, style, o) => { const q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }); for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, col, style, o); };
/** A rail on an arc, lying flat: radius, from and to (0 = south, + = east). */
const ring = (r, a, b, t = 0.12) => new THREE.TorusGeometry(r, t, 5, 26, b - a).rotateZ(PI / 2 - b).rotateX(PI / 2);
/** An upright blade in front of a wall: u = its middle. */
const blade = (x, z, u, w, d, y0, y1, col) => c => { const a = c.wall(x, z), [X, Z] = P(a.e, u < 0 ? a.e.l + u : u, d / 2), k = new Build(); k.at(X, 0, Z, a.yaw).box(col, w, y1 - y0, d, 0, y0, 0).box('#c9cccb', w + 0.12, 0.14, d + 0.12, 0, y1, 0).at(); c.far.add(k.mesh(M.stone())); };
/** A round window with a frame of stone, high in a gable. */
const eye = (c, e, u, y, r, d) => { const [X, Z] = P(e, u, d), k = new Build(), ring = (R, col, t, w) => { const p = Array.from({ length: 18 }, (_, i) => [Math.cos(i / 9 * PI) * R, Math.sin(i / 9 * PI) * R]); k.prism(col, p, t, X, y, Z, w); }, w = Math.atan2(e.n[0], e.n[1]); ring(r + 0.22, c.o.line, 0.1, w); ring(r, '#30363a', 0.14, w); c.near.add(k.mesh(M.stone())); };

export const EXTRA = {
  // Kantdreieck: a cap on the tower and the sail of sheet metal, 18 metres high. It really turns with the wind, here it stands still
  kx_7: c => {
    const [X, Z] = c.at(-5458, 1451.4), yaw = c.wall(-5457, 1443).yaw + PI, k = new Build(), m = new Build(), y = 35.7; k.at(X, y, Z, yaw).box('#d5d9da', 18.6, 0.5, 18.4, 0, 0, 0).box('#9aa1a4', 11, 2.4, 9, 0, 0.5, 0).cyl('#8b9296', 1.5, 1.1, 2.6, 0, 2.6, 0, 16).at(); c.far.add(k.mesh(M.stone()));
    m.at(X, y + 3.6, Z, yaw + 0.5); m.prism('#dfe4e6', [[-7.6, 0], [7.4, 0], [7.4, 1], [-1.2, 15.2], [-2.4, 14.6]], 0.28, 0, 0, -0.14); m.bar('#8f979b', [-7.6, 0, 0], [-1.8, 15.2, 0], 0.4).bar('#8f979b', [-7.6, 0, 0], [7.5, 0, 0], 0.45).bar('#8f979b', [7.4, 0.8, 0], [-1.2, 15.2, 0], 0.32); for (const [a, b] of [[-5.2, 5.6], [-3.4, 10.2]]) for (const s of [-0.2, 0.2]) m.bar('#aab1b4', [a, b, s], [7.3 - b * 0.58, b, s], 0.09); m.bar('#7f878b', [0, -3, 0], [0, 6, 0], 0.5).at(); c.far.add(m.mesh(M.metal()));
  },
  // no. 13: the round corner goes up one storey more, all glass, with a flat disc on top
  k13: c => { const [X, Z] = c.at(-5507.6, 1393.8), k = new Build(); arc(c, X, Z, 5.5, -PI, PI, 18, 26.6, 30.2, '#b9c6c8', 'glass', { st: 3.6 }); k.cyl('#f1efe9', 6.4, 6.4, 0.45, X, 30.2, Z, 28).cyl('#7b4a3c', 5.9, 5.9, 0.1, X, 30.65, Z, 28).cyl('#f1efe9', 6.2, 6.2, 0.4, X, 26.3, Z, 28); c.far.add(k.mesh(M.stone())); },
  // the former stilwerk: strips of blue green glass, thin rails along the front, white steel over the courtyard
  k17: c => {
    const w = c.wall(-5716, 1379), e = w.e, k = new Build(), m = new Build(); for (const u of [5, 45.5, e.l - 9.5]) patch(c, e, u - 2.3, u + 2.3, 4.7, 20.2, '#7fb6b8', 'glass', { st: 4 }); for (const y of [8.9, 13, 17]) c.r.on(e, 0, e.l, y, y + 0.09, 0.55, '#cfa98a', 0.46);
    const [X, Z] = c.at(-5667, 1352); k.at(X, 21.2, Z, w.yaw); for (const s of [-1, 1]) { k.box('#edefee', 24, 0.7, 0.55, 0, 5, s * 6).box('#edefee', 0.55, 0.7, 24, s * 6, 5, 0); for (const q of [-1, 1]) k.box('#edefee', 0.55, 5, 0.55, s * 6, 0, q * 6); for (const z of [-11.7, 11.7]) k.box('#edefee', 0.5, 5.2, 0.5, s * 6, 0, z); for (const x of [-11.7, 11.7]) k.box('#edefee', 0.5, 5.2, 0.5, x, 0, s * 6); } for (let i = 0; i < 4; i++) k.bar('#e3e6e5', [-11.7 + i * 6, 0.4, 6], [-6 + i * 6, 5, 6], 0.28); k.at(); c.far.add(k.mesh(M.stone()));
    const [gx, gz] = c.at(-5709, 1356); m.at(gx, 21.2, gz, w.yaw).prism('#5f7f86', [[-4, 0], [4, 0], [0, 2.4]], 34, 0, 0, 0, PI / 2).at(); c.far.add(m.mesh(M.glass()));
    // the awning of glass round the corner
    const [cx, cz] = c.at(-5650.5, 1379.8), r = new Build(); for (let i = 0; i < 9; i++) { const t = -0.4 + i * 0.28, p = q => [cx + Math.sin(t) * q, 21.2, cz + Math.cos(t) * q]; r.bar('#f0f1f0', p(5), p(10.6), 0.16); } r.add(ring(10.4, -0.4, 1.85), '#f0f1f0', cx, 21.3, cz); c.far.add(r.mesh(M.stone()));
  },
  // the round hall behind the corner of Joachimsthaler Straße
  k160: c => { const Q = [[-5264.4, 1469.2], [-5293.8, 1463.4], [-5323.2, 1462]].map(q => c.at(q[0], q[1] - 0.12)); for (let i = 0; i < 2; i++) c.f.wall(Q[i], Q[i + 1], 9, 15.4, '#cfccc3', 'wall', {}); const [X, Z] = c.at(-5295, 1487), k = new Build(); k.cyl('#e4dcc8', 18, 18, 1.1, X, 15.2, Z, 40).cyl('#cfd2d0', 14.6, 14.6, 0.9, X, 16.2, Z, 40).dome('#aeb6ba', 14.2, 4.4, X, 17, Z, { n: 40, ribs: 20, rib: '#c6cccf' }); c.far.add(k.mesh(M.stone())); },
  // Kant Center: a ring of steel over the round corner, the name in plain letters
  k112: c => { const f = c.wall(-6868, 1279).e; patch(c, f, f.l * 0.36, f.l * 0.66, 5.4, 21, '#4d5a63', 'glass', { st: 3.9 }, 0.12); patch(c, f, 2, 7, 5.4, 23, '#93989b', 'platte', { st: 3.5 }); c.word('KANT CENTER', 11, 1.3, -6868, 1281, 18.4, { font: SANS, color: '#f2f2ee', night: 1, d: 0.4, far: 1 }); const [X, Z] = c.at(-6892.6, 1293), k = new Build(); for (const y of [27, 28.4]) k.add(ring(16.6, -PI * 1.02, -PI * 0.45), '#d3d8da', X, y, Z); for (let i = 0; i <= 8; i++) { const t = -PI * (1.02 - 0.57 * i / 8), x = X + Math.sin(t) * 16.6, z = Z + Math.cos(t) * 16.6; k.box('#d3d8da', 0.18, 3.6, 0.18, x, 24.9, z); } c.far.add(k.mesh(M.stone())); },
  k54: c => { c.word('KANT KINO', 6.2, 0.95, -6816, 1253, 5.05, { font: SANS, color: '#f3e7c6', night: 1.3, d: 0.42 }); const a = c.wall(-6816, 1253), [X, Z] = P(a.e, a.p, 0.22), k = new Build(); k.at(X, 0, Z, a.yaw).box('#7a2430', 7, 1.2, 0.3, 0, 4.45, 0).at(); c.near.add(k.mesh(M.stone())); },
  k44: blade(-6556, 1282.5, -2.1, 3.4, 0.7, 0, 29.4, '#eef0f0'), k50: blade(-6696, 1266.5, 10.6, 3.6, 0.8, 4.5, 24.8, '#f4f3f0'),
  // thirty centimetres of air between two houses
  k24: c => { c.f.wall(c.at(-5980.9, 1348.25), c.at(-5980.4, 1348.35), 0, 22, '#c9d0d2', 'wall', {}); },
  // two round windows in the tall gables
  k149: c => { const { e } = c.wall(-5715, 1413); for (const u of [0.11, 0.89]) eye(c, e, u * e.l, 26.6, 0.85, 0.08); },
  k151: c => c.word('RAHAUS', 5, 0.75, -5622, 1424, 5, { font: SANS, color: '#e9e4d8' }), kx_5: c => c.word('SAVIGNYPLATZ', 6, 0.5, -5931, 1354, 5, { font: SANS, color: '#4a4d4e', night: 0.2 }),
};
