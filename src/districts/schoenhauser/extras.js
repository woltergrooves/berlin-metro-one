// Berlin Life — schoenhauser/extras: what makes single houses themselves: the glass tower of the Arcaden, the tower and porch of the Segenskirche, the terrace of Pfefferberg, onion domes, corner towers, the striped
// house of number 9 that is younger than the survey. c: docs/STREETS.md. Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M, put, sign } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], stone = (c, k, near) => (near ? c.near : c.far).add(k.mesh(M.stone()));
/** Walls on an arc round a point: from angle a to b (0 = south, + = east), n pieces. */
function arc(c, X, Z, r, y0, y1, a, b, n, col, style, o = {}) { const q = i => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }; for (let i = 0; i < n; i++) c.f.wall(q(i), q(i + 1), y0, y1, col, style, o); }
/** A corner tower: windows all round, foot and cornice, a hat (profile of a lathe). */
function tower(c, x, z, r, y0, y1, cap, hat, { col = c.o.col, style = c.o.body, bay = 1.6, n = 8 } = {}) {
  const [X, Z] = c.at(x, z), k = new Build(), line = c.o.line || col; arc(c, X, Z, r, y0, y1, 0, PI * 2, n, col, style, { st: c.o.st, bay, from: c.o.h0 });
  k.cyl(line, r + 0.32, r + 0.32, 0.42, X, y1 - 0.3, Z, 20); if (y0 > 1) k.cyl(line, r - 0.8, r + 0.08, 0.7, X, y0 - 0.65, Z, 20); k.lathe(cap, hat, X, y1 + 0.1, Z, 20); stone(c, k);
}
/** An onion of zinc on a bay: r, height of its foot. */
const onion = (c, x, z, r, y, u, col = '#6f7a80') => { const w = c.wall(x, z), [X, Z] = P(w.e, u * w.e.l, 0.1), k = new Build(); k.cyl(c.o.line, r * 0.92, r * 0.92, 0.9, X, y, Z, 12).cyl(c.o.line, r * 1.08, r * 1.08, 0.2, X, y + 0.8, Z, 12).lathe(col, [[r, 0], [r * 1.12, r * 0.45], [r * 0.9, r], [r * 0.42, r * 1.5], [r * 0.16, r * 1.9], [0.05, r * 2.9]], X, y + 1, Z, 14); stone(c, k); };
/** Flags of glass that stand up over a corner like a tent (n sides). */
const hat = (c, x, z, r, y, h, col, n = 6) => { const [X, Z] = c.at(x, z), k = new Build(); k.cyl(c.o.line || c.o.col, r, r, 0.3, X, y - 0.1, Z, n).spire(col, r, h, X, y + 0.2, Z, n); stone(c, k); };
/** A round gateway: frame, dark way through. */
function gate(c, x, z, u, w, h, { col = c.o.line, door = '#3a2f28', d = 0.03 } = {}) {
  const a = c.wall(x, z), [X, Z] = P(a.e, u, d), k = new Build(), r = w / 2, s = h - r, pts = m => { const q = [[-r - m, 0], [r + m, 0], [r + m, s]]; for (let i = 1; i < 10; i++) q.push([Math.cos(i / 10 * PI) * (r + m), s + Math.sin(i / 10 * PI) * (r + m)]); q.push([-r - m, s]); return q; };
  k.prism(col, pts(0.35), 0.18, X, 0, Z, a.yaw).prism(door, pts(0), 0.23, X, 0, Z, a.yaw); stone(c, k);
}

export const EXTRA = {
  // the round tower of glass at the bend of the Arcaden: on dark posts, rings between the storeys, a crown of ribs
  s75: c => {
    const [X, Z] = c.at(477.1, -3366.5), r = 6.7, top = 36.8, k = new Build(); for (let y = 6.6, i = 0; i < 6; i++, y += 4.72) { arc(c, X, Z, r, y, y + 4.72, PI * 0.9, PI * 2.1, 11, '#a9c0bd', i === 0 ? 'night' : 'glass', { st: 4.72, bay: 1.15 }); k.cyl('#c9c6ba', r + 0.12, r + 0.12, 0.34, X, y - 0.14, Z, 36); }
    k.cyl('#d9d2c4', r + 0.3, r + 0.3, 0.7, X, 34.8, Z, 36).cyl('#c9b9a4', r * 0.62, r * 0.62, 1.6, X, 35.4, Z, 28).cyl('#d9d2c4', r + 1.1, r + 1.1, 0.16, X, top - 0.5, Z, 36); for (let i = 0; i < 18; i++) { const t = i / 18 * PI * 2; k.bar('#cfc9bc', [X + Math.sin(t) * r * 0.62, 35.8, Z + Math.cos(t) * r * 0.62], [X + Math.sin(t) * (r + 1.05), top - 0.3, Z + Math.cos(t) * (r + 1.05)], 0.12); }
    for (const t of [1.12, 1.36, 1.64, 1.88]) k.cyl('#3f4549', 0.32, 0.32, 6.5, X + Math.sin(t * PI) * (r - 0.6), 0, Z + Math.cos(t * PI) * (r - 0.6), 12); stone(c, k);
    const w = c.wall(474, -3389); c.far.add(put(sign('ARCADEN', 9, 1.3, { color: '#4a4f50', font: SANS, night: 0.9 }), ...P(w.e, w.e.l * 0.5, 0.6).flatMap((v, i) => (i ? [7.1, v] : [v])), w.yaw));
  },
  // Colosseum: letters over the doors, a canopy, bulbs under it
  s123: c => {
    const w = c.wall(396, -3163), e = w.e, k = new Build(), l = new Build(), [X, Z] = P(e, e.l * 0.5, 0); k.at(X, 0, Z, w.yaw).box('#3b3a3a', 12, 0.35, 2.2, 0, 3.7, 1.1).box('#8f2f2c', 12.2, 0.12, 2.3, 0, 4.05, 1.12).box('#e6e2d8', 15, 1.9, 0.35, 0, 7.6, 0.05).box('#d9d5ca', 11, 1, 0.35, 0, 9.4, 0.05); l.at(X, 0, Z, w.yaw); for (let i = 0; i < 11; i++) for (const q of [0.7, 1.6]) l.box('#ffdf9a', 0.16, 0.1, 0.16, -5.4 + i * 1.08, 3.6, q); k.at(); l.at(); stone(c, k); c.near.add(l.mesh(M.glow()));
    c.word('COLOSSEUM', 11, 1.5, 396, -3163, 5.75, { font: SANS, color: '#a8322d', far: 1, night: 1 }); c.word('FILMTHEATER', 5, 0.55, 396, -3163, 4.55, { font: SANS, color: '#4a4542' });
  },
  // Segenskirche: tower with clock and copper lantern, a gable with blind arches, a deep round porch
  s161: c => {
    const k = new Build(), w = c.wall(295, -1859), yaw = w.yaw, B = '#94695d', L = '#a87c6e', [X, Z] = c.at(291.9, -1845.7), s = 6.9, H = 37.5, face = (f, x, y, col, ww, h, t = 0.06) => { const a = yaw + f * PI / 2, cx = Math.cos(a), sx = Math.sin(a), d = s / 2 + t / 2; k.box(col, ww, h, t, X + cx * x + sx * d, y, Z - sx * x + cx * d, a); };
    for (let f = 0; f < 4; f++) { const a = yaw + f * PI / 2, q = (u, d) => [X + Math.cos(a) * u + Math.sin(a) * d, Z - Math.sin(a) * u + Math.cos(a) * d]; c.f.wall(q(-s / 2, s / 2), q(s / 2, s / 2), 0, H, B, 'brick'); }
    for (const y of [6.4, 18.6, 24.2, 35.6]) k.box(L, s + 0.4, 0.45, s + 0.4, X, y, Z, yaw); k.box(L, s + 0.8, 0.6, s + 0.8, X, H - 0.1, Z, yaw);
    for (let f = 0; f < 4; f++) { for (const x of [-1.45, 1.45]) { face(f, x, 25.4, L, 1.75, 8.6, 0.1); face(f, x, 25.8, '#2c2422', 1.2, 7.6, 0.16); for (let i = 0; i < 9; i++) face(f, x, 26.2 + i * 0.8, '#5a3b32', 1.2, 0.14, 0.24); } for (const x of [-2.9, 0, 2.9]) face(f, x, 24.6, L, 0.4, 11, 0.22); { const a = yaw + f * PI / 2, disc = m => Array.from({ length: 24 }, (_, i) => [Math.cos(i / 12 * PI) * m, Math.sin(i / 12 * PI) * m]), X1 = X + Math.sin(a) * s / 2, Z1 = Z + Math.cos(a) * s / 2; k.prism(L, disc(1.75), 0.1, X1, 21.1, Z1, a).prism('#e8e4d8', disc(1.5), 0.16, X1, 21.1, Z1, a); } face(f, 0, 21.05, '#2a2624', 0.14, 1.3, 0.24); face(f, 0.4, 21, '#2a2624', 0.9, 0.12, 0.24); }
    for (const x of [-1.6, 1.6]) for (const y of [8, 12, 15.6]) face(0, x, y, '#2b2a30', 0.7, 1.9, 0.08);
    // the lantern: brick drum, green helmet, open ring, spire
    k.cyl(B, 3, 3, 3.6, X, H + 0.5, Z, 8).cyl(L, 3.3, 3.3, 0.35, X, H + 4, Z, 8).lathe('#6f9c8d', [[3.4, 0], [3.5, 0.7], [2.9, 2.2], [1.9, 3.2], [1.35, 3.8], [1.35, 4.2]], X, H + 4.3, Z, 16).cyl('#5f8a7d', 1.15, 1.15, 1.8, X, H + 8.5, Z, 8).lathe('#6f9c8d', [[1.5, 0], [1.3, 0.5], [0.75, 1.6], [0.42, 4.5], [0.05, 10.5]], X, H + 10.2, Z, 12).box('#c9a24a', 0.1, 1.5, 0.1, X, H + 20.6, Z).box('#c9a24a', 0.7, 0.1, 0.1, X, H + 21.5, Z);
    // gable and porch
    const e = w.e, g = P(e, e.l * 0.42, 0), G = [[-6.2, 0], [6.2, 0], [6.2, 0.6], [4.4, 2.6], [3.4, 2.6], [1.2, 6.2], [-1.2, 6.2], [-3.4, 2.6], [-4.4, 2.6], [-6.2, 0.6]]; k.prism(B, G, 0.7, g[0] - e.n[0] * 0.5, w.y1 - 0.1, g[1] - e.n[1] * 0.5, yaw);
    k.at(g[0], 0, g[1], yaw); for (const [x, y, h] of [[-2.6, 12.4, 4.4], [0, 12.4, 5.6], [2.6, 12.4, 4.4]]) { k.box(L, 1.8, h + 0.5, 0.24, x, y - 0.2, 0.1).box('#2b2f3a', 1.2, h, 0.3, x, y, 0.1); k.box('#5a4a44', 0.1, h, 0.36, x, y, 0.1); } for (const x of [-1.9, 0, 1.9]) k.box('#2c2422', 0.5, 1.8, 0.1, x, w.y1 + 1.1, 0.24); for (const x of [-6, 6]) k.box(L, 0.6, w.y1 + 1.6, 0.35, x, 0, 0.12).spire(L, 0.6, 1.4, x, w.y1 + 1.6, 0.12, 4); k.at(); stone(c, k);
    gate(c, 295, -1859, e.l * 0.42, 5.2, 7.4, { col: L, door: '#231c1a', d: 0.12 }); const n = new Build(); n.at(g[0], 0, g[1], yaw); for (const x of [-1.3, 0, 1.3]) n.box('#6d4a32', 1.1, 3.1, 0.08, x, 0.3, 0.4); n.stairs('#b5aea0', 6.4, 2, 0, 0, 1.4).at(); stone(c, n, true);
  },
  // Pfefferberg: the terrace over the shops: a colonnade under a flat beam, a gateway with a stepped top, plain letters
  s176: c => {
    const k = new Build(), S = '#ddd5c3', T = '#e9e2d2', run = (x, z) => { const w = c.wall(x, z), e = w.e, n = Math.max(2, Math.round(e.l / 2.4)), y = w.y1; for (let i = 0; i <= n; i++) { const [X, Z] = P(e, Math.min(e.l - 0.25, Math.max(0.25, i * e.l / n)), -0.45); k.cyl(S, 0.24, 0.2, 2.75, X, y + 0.1, Z, 10).box(T, 0.62, 0.2, 0.62, X, y + 2.8, Z, w.yaw).box(T, 0.6, 0.16, 0.6, X, y, Z, w.yaw); } const [mx, mz] = P(e, e.l / 2, -0.45); k.box(T, e.l, 0.42, 0.6, mx, y + 3, mz, w.yaw).box(S, e.l + 0.2, 0.14, 1, mx, y + 3.42, mz, w.yaw); const [bx, bz] = P(e, e.l / 2, -0.2); k.box(S, e.l, 0.8, 0.12, bx, y + 0.1, bz, w.yaw); };
    run(284, -1371); run(281, -1350); const w = c.wall(283, -1359), [X, Z] = P(w.e, w.e.l / 2, 0); k.at(X, 0, Z, w.yaw).box(T, 5.6, 1.6, 0.8, 0, w.y1 - 0.4, -0.2).box(S, 4.4, 0.9, 0.7, 0, w.y1 + 1.2, -0.2).box(T, 6, 0.24, 1, 0, w.y1 + 1.1, -0.2).at(); stone(c, k); gate(c, 283, -1359, w.e.l / 2, 2.7, 3.9, { col: T, door: '#2b2622' }); c.word('PFEFFERBERG', 4.6, 0.6, 283, -1359, w.y1 + 0.42, { color: '#4a4034', far: 1, d: 0.5 });
  },
  // the round tower at the open end of the brewery house, white, six sides of windows, a flat zinc cap
  s129: c => tower(c, 351.2, -2919.6, 3.1, 0, 24.3, '#b9c0c0', [[3.45, 0], [3.2, 0.5], [1.8, 1.5], [0.4, 2.1], [0.05, 3.4]], { col: '#e8e4d8', style: 'plain', bay: 1.7 }),
  s126: c => onion(c, 381, -3075, 1.45, 22, 0.17, '#8d9ba0'),
  s150: c => { onion(c, 290, -2153, 1.5, 23.7, 0.13); onion(c, 290, -2153, 1.5, 23.7, 0.87); const w = c.wall(290, -2153); for (let u = 4.6; u < w.e.l - 4.4; u += 0.42) c.r.on(w.e, u, u + 0.2, w.y1 + 0.1, w.y1 + 0.95, 0.35, c.o.line, 0.15); c.r.on(w.e, 4.3, w.e.l - 4.3, w.y1 + 0.95, w.y1 + 1.15, 0.45, c.o.line, 0.05); },
  // number 45: the many sided bay at the corner of Danziger Straße under its zinc tent
  s45: c => tower(c, 341, -2382.9, 2.4, 4.4, 21.6, '#8b9396', [[2.65, 0], [2.4, 0.4], [0.9, 2.2], [0.05, 2.9]], { bay: 1.75, n: 7, style: 'plain' }),
  // Cantianeck: the round nose gets its windows, bands and flat cap
  s136: c => tower(c, 304, -2649, 3.3, 4.4, 21, '#b0a596', [[3.5, 0], [3.4, 0.3], [0.05, 0.35]], { style: 'cantian', bay: 2.1, n: 10 }),
  s26a: c => hat(c, 344.4, -1838.2, 3.2, 23, 2.2, '#868d8f', 8), s81: c => hat(c, 482.3, -3441.8, 3.1, 23.6, 2.8, '#8a9396', 8), s27: c => hat(c, 345.4, -1869, 2.9, 22, 2.4, '#4b4e54', 8),
  // number 145: a parapet with urns and three small gables over the cornice, the way the corner looks from under the viaduct
  s145: c => { const k = new Build(), C = '#e3dccb'; for (const [x, z] of [[285, -2363], [291, -2379], [290, -2388]]) { const w = c.wall(x, z), e = w.e, y = w.y1 + 0.05; const [mx, mz] = P(e, e.l / 2, -0.1); k.box(C, e.l, 0.9, 0.35, mx, y, mz, w.yaw).box(C, e.l + 0.2, 0.16, 0.55, mx, y + 0.9, mz, w.yaw); for (let u = 0.6; u < e.l; u += 3.1) { const [X, Z] = P(e, u, -0.1); k.box(C, 0.6, 1.3, 0.5, X, y, Z, w.yaw).ball(C, 0.28, X, y + 1.55, Z, 8); } if (e.l > 4) { k.at(mx, y + 0.9, mz, w.yaw).prism(C, [[-1.9, 0], [1.9, 0], [1.9, 0.9], [0, 2.3], [-1.9, 0.9]], 0.4, 0, 0, -0.2).at(); } } stone(c, k); },
  // Kastanienallee 103: the parapet over the nose of the wedge
  s146: c => { const w = c.wall(290, -2280), w2 = c.wall(283, -2299), k = new Build(); for (const a of [w, w2]) { const [x, z] = P(a.e, a.e.l / 2, -0.15); k.box('#e6e2d8', a.e.l, 1, 0.3, x, a.y1, z, a.yaw); for (let u = 0.4; u < a.e.l; u += 3.4) { const [X, Z] = P(a.e, u, -0.15); k.box('#f1eee6', 0.55, 1.5, 0.5, X, a.y1, Z, a.yaw).spire('#f1eee6', 0.42, 0.7, X, a.y1 + 1.5, Z, 4); } } stone(c, k); },
  // number 126A: the little round tower on the roof · number 180: the white tent of the machines · number 48: two pointed gables over the glass
  s126a: c => { const [X, Z] = c.at(366, -3053), k = new Build(); k.cyl('#a9aca6', 2.6, 2.6, 1.6, X, 23.4, Z, 20).cyl('#8f9691', 2.9, 2.9, 0.2, X, 25, Z, 20).cyl('#b06a4c', 0.8, 0.8, 1.5, X, 25.1, Z, 12); stone(c, k); },
  s180: c => { const [X, Z] = c.at(208, -1271), k = new Build(); k.cyl('#e9ebeb', 5.8, 5.8, 2.2, X, 24.6, Z, 6).spire('#f0f1f1', 6.2, 3.6, X, 26.8, Z, 6); stone(c, k); },
  s48: c => { const k = new Build(); for (const z of [-2532.2, -2521]) { const w = c.wall(346.6, z), [X, Z] = P(w.e, w.e.l / 2, 0.02); k.at(X, w.y1 - 0.2, Z, w.yaw).prism('#e6e7e5', [[-2.4, 0], [2.4, 0], [2.4, 0.5], [0, 2.9], [-2.4, 0.5]], 0.3, 0, 0, -0.3).box('#33424a', 1.5, 0.9, 0.06, 0, 0.5, 0.03).at(); } stone(c, k); },
  // the old people's home of the Jewish community: the arched gable over the middle, door with a round head. No letters, no play
  s22: c => { const w = c.wall(359.5, -1586), k = new Build(), B = '#d4b88e', L = '#a87864', pts = [[-4.7, 0], [4.7, 0], [4.7, 0.5], [2.3, 0.7], [2.1, 1.5], [1.2, 2.3], [0, 2.6], [-1.2, 2.3], [-2.1, 1.5], [-2.3, 0.7], [-4.7, 0.5]], [X, Z] = P(w.e, w.e.l / 2, -0.2); k.prism(B, pts, 0.35, X, w.y1 - 0.05, Z, w.yaw); for (const [x, z] of [[360, -1598], [362, -1572], [359.5, -1586]]) { const a = c.wall(x, z); for (const y of [4.6, 9.4, 14.1]) c.r.on(a.e, 0, a.e.l, y, y + 0.22, 0.05, L, 0, true); } stone(c, k); gate(c, 359.5, -1586, w.e.l / 2, 1.9, 3.6, { col: L, door: '#4a2f24' }); },
  s59: c => { const w = c.wall(383, -2821), n = new Build(), [X, Z] = P(w.e, w.e.l / 2, 0); gate(c, 383, -2821, w.e.l / 2, 1.8, 3.5, { col: '#b07a6b', door: '#4a3a2c' }); n.at(X, 0, Z, w.yaw).stairs('#a9a498', 3, 4, 0, 0, 1.4).at(); stone(c, n, true); c.r.on(w.e, w.e.l / 2 - 5, w.e.l / 2 + 5, 14.9, 16.4, 0.12, '#b07a6b'); },
  s149: c => gate(c, 290, -2174, 9.6, 2.7, 3.9), s147a: c => gate(c, 291, -2237, 1.7, 1.7, 3.6, { door: '#5a3b2a' }), s130: c => gate(c, 347, -2894, 15.8, 2.8, 4), s144: c => gate(c, 293, -2433, 21.6, 1.8, 3.6, { door: '#4a3428' }),
  // number 9 (2010s) is missing in the survey: a house of pale and dark stripes with slanting windows in the gap between 8 and 10, put up by hand. Its solid walls stand in live.js
  s10: c => {
    const q = STRIPED.map(p => c.at(...p)), k = new Build(), H = 23.6, W = '#d6d5d0', D = '#6d7072', G = '#1f282d', [a, b] = [q[0], q[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], e = { a, b, l, t, n }, yaw = Math.atan2(-t[1], t[0]);
    for (let i = 0; i < 4; i++) c.f.wall(q[i], q[(i + 1) % 4], 0, H, W, i ? 'render' : 'wall'); c.f.flat([q], H, '#96584a', 'bitumen'); for (let y = 0.5; y < H - 0.2; y += 0.62) c.r.on(e, 0, l, y, y + 0.2, 0.07, D, 0, true);
    const hole = pts => { k.prism('#e6e5e0', pts.map(([x, y]) => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; return [x + Math.sign(x - cx) * 0.28, y + Math.sign(y - cy) * 0.28]; }), 0.24, a[0] + n[0] * 0.02, 0, a[1] + n[1] * 0.02, yaw).prism(G, pts, 0.3, a[0] + n[0] * 0.02, 0, a[1] + n[1] * 0.02, yaw); };
    for (const p of [[[1.6, 0.2], [6.4, 0.2], [6.4, 9.4], [2.6, 10.2]], [[8, 0.2], [13.6, 0.2], [14.8, 9], [8, 9]], [[16.4, 0.2], [21, 0.2], [22.4, 11.4], [17.6, 10.4]], [[24.4, 0.2], [31.6, 0.2], [28.6, 6.6], [24.4, 5.4]], [[2.6, 12.4], [8.6, 12], [8.6, 14.2], [3.4, 14.6]], [[11, 11.4], [17, 12.2], [16, 14.2], [11, 13.6]], [[20, 13.2], [22.8, 13.2], [25.6, 21.2], [22.6, 21.2]], [[27.4, 9.4], [30.6, 10.4], [30.6, 12.6], [27.4, 12]], [[3.4, 17], [9.8, 16.4], [9.8, 21.6], [4.6, 21.6]], [[12.4, 17], [17.8, 18.2], [17, 20.2], [12.4, 19.4]]]) hole(p); k.box(W, l, 0.5, 0.5, a[0] + t[0] * l / 2, H - 0.1, a[1] + t[1] * l / 2, yaw); stone(c, k);
  },
};
/** Corners of number 9 in city metres, the first two along the street. */
export const STRIPED = [[215.3, -1188.4], [194.6, -1162.6], [211.6, -1147.6], [233.2, -1172.8]];
