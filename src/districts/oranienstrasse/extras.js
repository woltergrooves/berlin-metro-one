// Berlin Life — oranienstrasse/extras: what makes single houses themselves: the black front of SO36, corner bays under zinc, bands of brick, glass strips, gateways, lanterns, a roof terrace. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M, put, sign } from '../kit.js';
import { SANS, edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** Storeys of a front: [y of the floor, height]. */
const floors = (c, y1) => { const { h0, st } = c.o, n = Math.max(1, Math.round((y1 - h0) / st)), h = (y1 - h0) / n; return Array.from({ length: n }, (_, i) => [h0 + i * h, h]); };
/** Bands with the windows in them, storey by storey. */
const bands = (x, z, col, style) => c => { const w = c.wall(x, z); for (const [y0, h] of floors(c, w.y1)) { patch(c, w.e, 0, w.e.l, y0 + h * 0.2, y0 + h * 0.2 + 1.95, col, style, { st: 1.95 }); } };
/** A corner bay: walls on an arc round a point behind the corner, a foot and a cap of zinc. a, b: from and to (0 = south, + = east). */
function corner(c, x, z, r, y0, y1, a, b, n, cap, o = {}) {
  const [X, Z] = c.at(x, z), q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }), k = new Build(), s = c.o, line = s.line || s.col;
  for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, s.col, o.style || s.body, { st: s.st, bay: o.bay || 1.6, from: s.h0 }); k.cyl(line, r + 0.3, r + 0.3, 0.4, X, y1 - 0.3, Z, 20); if (y0 > 1) k.cyl(line, r - 0.7, r + 0.08, 0.6, X, y0 - 0.55, Z, 20);
  k.lathe(cap, o.hat || [[r + 0.35, 0], [r + 0.2, 0.7], [r * 0.72, 1.5], [r * 0.3, 1.95], [0.01, 2.05]], X, y1 + 0.1, Z, o.sides || 20); c.far.add(k.mesh(M.stone()));
}
/** A tent of zinc (n sides) over a corner. */
const hat = (c, x, z, r, y, h, col, n = 6, wall = 0) => { const [X, Z] = c.at(x, z), k = new Build(); if (wall) k.cyl(c.o.col, r - 0.3, r - 0.3, wall, X, y - wall, Z, n); k.cyl(c.o.line || c.o.col, r, r, 0.3, X, y - 0.1, Z, n).spire(col, r, h, X, y + 0.2, Z, n); c.far.add(k.mesh(M.stone())); };
/** A round gateway in the front: frame of stone, wood or a dark way through. */
function gate(c, x, z, u, w, h, { col = c.o.line, door = '#4a3a2c' } = {}) {
  const a = c.wall(x, z), [X, Z] = P(a.e, u, 0.03), k = new Build(), r = w / 2, s = h - r, pts = m => { const q = [[-r - m, 0], [r + m, 0], [r + m, s]]; for (let i = 1; i < 10; i++) q.push([Math.cos(i / 10 * PI) * (r + m), s + Math.sin(i / 10 * PI) * (r + m)]); q.push([-r - m, s]); return q; };
  k.prism(col, pts(0.3), 0.15, X, 0, Z, a.yaw).prism(door, pts(0), 0.19, X, 0, Z, a.yaw); k.at(X, 0, Z, a.yaw).box('#221b15', 0.05, s, 0.04, 0, 0, 0.2); for (const m of [-1, 1]) for (const y of [0.3, s * 0.52]) k.box('#5f4a38', w * 0.34, s * 0.38, 0.03, m * w * 0.24, y, 0.2); k.at(); c.near.add(k.mesh(M.stone()));
}
/** The green glass between the ochre pieces of 52 to 55, and the round windows of their stairs. */
const strips = (x, z, glass, stairs) => c => { const w = c.wall(x, z), G = '#a9b8a8', st = (w.y1 - 4.2) / 5; for (const [a, b] of glass) { patch(c, w.e, a, b, 4.2, w.y1, G, 'gruenglas', { st }); patch(c, w.e, a, b, 0, 4.2, '#8c9a90', 'shop', { st: 4.2 }); } for (const u of stairs) patch(c, w.e, u - 1.5, u + 1.5, 4.2, w.y1 - 0.7, c.o.col, 'bull', { st, from: 4.2 }, 0.06); };

export const EXTRA = {
  // SO36: a black front in the ground floor, steel doors, posters, four letters. The letters and the posters are ours
  o190: c => {
    const w = c.wall(901, 2136), e = w.e, r = c.r, u0 = e.l * 0.68, u1 = e.l - 0.35, k = new Build(); r.on(e, u0, u1, 0, 3.95, 0.09, '#1b1b1c'); r.on(e, u0 - 0.1, u1 + 0.1, 3.6, 4.15, 0.2, '#111112'); const [X, Z] = P(e, (u0 + u1) / 2 - 0.2, 0.1); k.at(X, 0, Z, w.yaw);
    for (const s of [-1, 1]) { k.box('#74777a', 0.92, 2.35, 0.06, s * 0.47, 0.08, 0).box('#8d9093', 0.05, 0.9, 0.05, s * 0.1, 0.8, 0.06); for (const y of [0.35, 1.3]) k.box('#66696c', 0.7, 0.8, 0.03, s * 0.47, y, 0.04); } k.box('#2c2d2f', 2.1, 0.12, 0.3, 0, 2.5, 0.1).box('#5a5a58', 2.4, 0.08, 0.5, 0, 0, 0.2);
    const paper = ['#d8432f', '#f2efe4', '#e8c522', '#3f7fae', '#e58fb0', '#f2efe4', '#4a9a68', '#d9772c']; for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, x = s * (1.28 + (i % 2) * 0.5), y = 0.75 + (i % 4 > 1 ? 0.78 : 0); k.box(paper[i], 0.44, 0.66, 0.02, x, y, 0.01).box('#1b1b1c', 0.3, 0.09, 0.02, x, y + 0.42, 0.02).box('#1b1b1c', 0.24, 0.04, 0.02, x, y + 0.2, 0.02); } k.at(); c.near.add(k.mesh(M.stone()));
    const [sx, sz] = P(e, (u0 + u1) / 2, 0.3); c.said('SO36', sx + c.m[0], sz + c.m[1]); c.far.add(put(sign('SO36', 3.7, 1.1, { color: '#f4f2ec', bg: '#111112', font: SANS, night: 0.9 }), sx, 4.25, sz, w.yaw));
  },
  // corner of Heinrichplatz: bay and round cap of dark zinc
  o18: c => corner(c, 925.3, 2124.6, 2.6, 4.3, 17, -1.1, 1.05, 3, '#5a5f62', { bay: 1.8 }),
  // a terrace among moss and pots on the flat roof
  o19: c => {
    const [X, Z] = c.at(910.6, 2111.8), y = 21.75, k = new Build(), yaw = c.wall(908, 2118).yaw; k.at(X, y + 0.04, Z, yaw); k.box('#7f8a4e', 8.6, 0.5, 3.4, 0, -0.42, 0).box('#9a7a58', 4.6, 0.1, 3, -1.4, 0.05, 0);
    for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) k.box('#3a3d3f', 0.05, 1, 0.05, -4.3 + i * 1.075, 0, s * 1.7); for (const s of [-1, 1]) for (const h of [0.5, 0.98]) k.box('#3a3d3f', 8.6, 0.04, 0.04, 0, h, s * 1.7); for (const [x, z, s] of [[-3.4, -1, 0.5], [-3.3, 1, 0.65], [1.6, -1.1, 0.45], [2.6, 0.6, 0.6], [3.6, -0.8, 0.5]]) k.cyl('#a5583c', 0.24, 0.3, 0.42, x, 0.1, z, 8).ball('#4f7a3c', s, x, 0.1 + 0.42 + s * 0.7, z, 7);
    k.box('#6d4a32', 1.3, 0.07, 0.8, -1.4, 0.8, 0).box('#6d4a32', 0.08, 0.7, 0.08, -1.4, 0.12, 0).cyl('#b9b3a4', 0.03, 0.03, 2.3, -1.4, 0.1, 0.5, 5).spire('#d9c98f', 1.35, 0.5, -1.4, 2.35, 0.5, 8); k.at(); c.far.add(k.mesh(M.stone()));
  },
  o6: bands(1089, 2205, '#8a6256', 'tieB'), o34: bands(634, 1988, '#dc6b3c', 'tie'), o52: c => { strips(199, 1780, [[1.7, 8.5]], [15.1])(c); strips(261, 1810, [[13.2, 20]], [6.6])(c); }, o52_2: c => { strips(221, 1791, [], [6.6])(c); strips(239, 1799, [], [6.6])(c); },
  // the survey has this corner house without its storeys: height from the photo, roof by hand
  o12: c => {
    corner(c, 998.8, 2159.7, 2.6, 4.4, 18.9, -1.95, 0.28, 3, '#8d9698', { bay: 1.8 }); const Y = 18.4, T = 22.3, [A, B, C, D, E, F] = [[994.4, 2153.4], [997.2, 2161.2], [1011.2, 2167.8], [1016.5, 2156.3], [1008, 2152.3], [1006.1, 2148.9]].map(p => { const [x, z] = c.at(...p); return [x, Y, z]; }), [r1, r2, r3] = [[1000.2, 2151.2], [1002.6, 2156.8], [1013.9, 2162]].map(p => { const [x, z] = c.at(...p); return [x, T, z]; });
    for (const V of [[A, B, r2, r1], [B, C, r3, r2], [D, E, r2, r3], [E, F, r1, r2]]) for (const t of [[0, 1, 2], [0, 2, 3]]) c.f.face(t.map(i => V[i]), c.o.slope, 'pan'); for (const [V, n] of [[[C, D, r3], [0.9, 0.4]], [[F, A, r1], [0.3, -0.9]]]) c.f.face(V, '#c9bfae', 'wall', (x, y, z) => x * n[0] + z * n[1] < 0);
  },
  ox_7: c => hat(c, 294.6, 1824.4, 3.4, 19.5, 2.8, '#7f898d', 6),
  o174: c => gate(c, 651, 2017, 2.6, 1.9, 3.8), o199: c => gate(c, 1008, 2187, 14.6 * 0.58, 2.3, 3.7, { door: '#3a2f28' }), o46: c => gate(c, 341, 1849, 3.7, 1.5, 3, { door: '#5a3b2a' }), o166: c => gate(c, 547, 1967, 1.5, 1.7, 3.5, { col: '#b9b6ae', door: '#3a2c24' }),
  // Haus Stiller: the piers once carried lanterns on rams' heads (monument office). Here the lanterns hang again
  o161: c => { const w = c.wall(335, 1866), k = new Build(), l = new Build(); for (let i = 0; i <= 3; i++) { const [X, Z] = P(w.e, Math.min(w.e.l - 0.5, Math.max(0.5, i * w.e.l / 3)), 0.5); k.at(X, 0, Z, w.yaw).box('#b5ac99', 0.7, 0.75, 0.5, 0, 4.7, 0).box('#b5ac99', 0.42, 0.5, 0.45, 0, 4.55, 0.3).bar('#2a2826', [0, 4.6, 0.5], [0, 4.2, 0.62], 0.05).box('#2a2826', 0.36, 0.06, 0.36, 0, 4.16, 0.62); l.at(X, 0, Z, w.yaw).box('#ffe2a8', 0.28, 0.5, 0.28, 0, 3.66, 0.62); } k.at(); l.at(); c.near.add(k.mesh(M.stone())); c.near.add(l.mesh(M.glow())); },
  o140: c => c.word('ELSNERHAUS', 7, 0.6, 15, 1714, 5.95, { font: SANS, color: '#4a453b' }), ox_5: c => {
    c.word('AUFBAU HAUS', 8.5, 0.8, 60, 1735, 4.55, { font: SANS, color: '#23262a', d: 0.62 });
    // the concrete frame stands on the pavement: every pillar goes down to the ground
    for (const [y0, y1, yard, L] of c.H.W) if (!yard && y0 > 4 && y0 < 6) for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]); if (e.l < 20) continue; const n = Math.round(e.l / 6.7); for (let k = 0; k <= n; k++) { const u = Math.min(e.l - 0.3, Math.max(0.3, k * e.l / n)); c.r.on(e, u - 0.3, u + 0.3, 0, y1 - 0.3, 0.95, '#bdbeb9', -0.2); } }
  }, o106: c => c.word('REICHSSCHULDENVERWALTUNG', 11, 0.55, -540, 1448, 4.7, { color: '#cdbfae' }),
};
