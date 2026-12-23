// Berlin Life — lichterfelde/station: Lichterfelde West (1872), the first stone that the developer Carstenn laid for his villa colony: a station that looks like a country house near Florence. Square tower
// with a flat tent roof and three round arches on every side, a two-storey house, a long low hall with arcades. Outline from OpenStreetMap, heights from the survey, details after the type.
import { PI, TAU, frame, kits, cbox, canvas, THREE } from './lib.js';
import { sign, picture, put } from '../kit.js';

export const STATION_SKIP = [[-7903.5, 8292.4, 5.63], [-7895.5, 8286.7, 2.55], [-7905.3, 8276.8, 1.23]];
const T = [0.874, -0.487], N = [0.487, 0.874], O = [-7905, 8290], to = (a, b) => [O[0] + a * T[0] + b * N[0], O[1] + a * T[1] + b * N[1]], RY = Math.atan2(-T[1], T[0]);
export const ST = { n: 'Bahnhof Lichterfelde West', x: O[0], z: O[1] };
/** In front of the arcades, on the square. */
export const HALL = to(-9.4, 7);
const CREAM = '#d6c9a8', PALE = '#efe6d0', BAND = '#a07a66', ROOF = '#66625e';

function make(g) {
  const q = kits(ST), { k, w, e } = q, R = (a0, a1, b0, b1) => [to(a0, b0), to(a1, b0), to(a1, b1), to(a0, b1)], bx = (K, c, W, H, D, a, y, b) => cbox(K, c, W, H, D, ...(p => [p[0], y, p[1]])(to(a, b)), RY), base = { col: CREAM, trim: PALE, frame: '#f2ecdf', deep: 0.24 };
  const body = (P, h, o) => { k.house(w, P, 0, h, { ...base, ...o }); k.band(P, 0, 0.75, 0.1, '#a79c86'); k.band(P, h - 0.42, 0.42, 0.3, PALE); k.band(P, h - 1.05, 0.16, 0.06, BAND); };
  body(R(5.8, 19.1, -9, 1.1), 9.6, { bay: 2.65, ww: 1.05, wh: 1.95, sill: 1.35, sh: 4.5, head: 0.5, rows: 2 }); k.band(R(5.8, 19.1, -9, 1.1), 4.55, 0.24, 0.08, PALE); body(R(8.4, 13.6, 0.9, 2.2), 9.6, { bay: 1.75, ww: 1, wh: 2, sill: 1.35, sh: 4.5, head: 0.5, rows: 2, sides: (i, L) => (L > 4 ? { ...base, bay: 1.75, ww: 1, wh: 2, sill: 1.35, sh: 4.5, head: 0.5, rows: 2 } : null) });
  k.roof(R(5.8, 19.1, -9, 1.1), 9.6, 2.3, { hip: 5, over: 0.95, col: ROOF }); k.roof(R(8.4, 13.6, -4, 2.2), 9.6, 1.6, { over: 0.8, col: ROOF, wall: CREAM });
  body(R(-0.9, 5.8, -8.6, 0.8), 8.2, { bay: 2.2, ww: 1, wh: 1.9, sill: 1.3, sh: 4, head: 0.5, rows: 2 }); k.roof(R(-0.9, 5.8, -8.6, 0.8), 8.2, 1.5, { hip: 3, over: 0.6, col: ROOF });
  // the hall: five round arches to the square, the middle ones are the way in
  const W = R(-18, -0.8, -9, 1.3), arch = { ...base, bay: 2.45, ww: 1.7, wh: 4.3, sill: 0.6, head: 0.85, rows: 1, sh: 9, bars: [1, 2] }; body(W, 7.2, arch); body(R(-16.6, -8.6, 1, 2.45), 8, { ...arch, sides: (i, L) => (L > 4 ? { ...arch, n: 3, wh: 4.9, sill: 0.15 } : null) }); k.roof(W, 7.2, 1.7, { hip: 4.6, over: 0.75, col: ROOF }); k.roof(R(-16.6, -8.6, -4, 2.45), 8, 1.7, { over: 0.7, col: ROOF, wall: CREAM });
  // the western end of the hall, with the cellar pub in it
  { const A = R(-25.2, -17.9, -9, 1.1); body(A, 6.8, { bay: 2.4, ww: 1.1, wh: 2, sill: 1.3, sh: 9, rows: 1, head: 0.5 }); k.roof(A, 6.8, 1.5, { hip: 2.6, over: 0.6, col: ROOF }); body(R(-27, -25.1, -9, -3.1), 4.4, { bay: 9 }); k.roof(R(-27, -25.1, -9, -3.1), 4.4, 0.7, { hip: 0.8, over: 0.3, col: ROOF }); }
  // the tower
  const S = R(1.2, 5.8, -0.6, 3.9), H = 15.8; k.house(w, S, 0, H, { ...base, n: 1, ww: 1.1, wh: 2, sill: 1.4, sh: 4.3, rows: 3, head: 0.55, skip: (i, j) => j > 2 }); for (const y of [4.6, 8.8, 12.1]) k.band(S, y, 0.28, 0.12, PALE); k.band(S, 0, 0.75, 0.12, '#a79c86'); k.band(S, H - 0.4, 0.4, 0.35, PALE); k.band(S, 11.8, 0.3, 0.05, BAND);
  for (let i = 0; i < 4; i++) { const L = [[1.2, 3.9], [5.8, 3.9], [5.8, -0.6], [1.2, -0.6]], a = to(...L[i]), b = to(...L[(i + 1) % 4]), F = frame(a, b); for (let j = 0; j < 3; j++) { const P = (u, y, v) => { const [x, z] = F.to(u, v); return [x, y, z]; }, m = F.l / 2 + (j - 1) * 1.18, r = 0.42, s = 14.1; k.quad(P(m - r, 12.6, -0.03), P(m + r, 12.6, -0.03), P(m + r, s, -0.03), P(m - r, s, -0.03), '#3a332b'); for (let n = 0; n < 7; n++) { const f = t => [m - Math.cos(t * PI / 7) * r, s + Math.sin(t * PI / 7) * r], g0 = t => [m - Math.cos(t * PI / 7) * (r + 0.16), s + Math.sin(t * PI / 7) * (r + 0.16)]; const [x0, y0] = f(n), [x1, y1] = f(n + 1), [X0, Y0] = g0(n), [X1, Y1] = g0(n + 1); k.tri(P(x0, y0, -0.03), P(m, s, -0.03), P(x1, y1, -0.03), '#3a332b').quad(P(x0, y0, -0.08), P(x1, y1, -0.08), P(X1, Y1, -0.08), P(X0, Y0, -0.08), PALE); } for (const d of [-1, 1]) { const [x, z] = F.to(m + d * 0.59, -0.1); const [lx, lz] = k.l(x, z); if (j === 1 || d === j - 1) k.cyl(PALE, 0.13, 0.11, 1.5, lx, 12.6, lz, 8); } } }
  k.roof(S, H, 2.1, { hip: 2.29, over: 1, col: ROOF }); { const [x, z] = k.l(...to(3.5, 1.65)); e.box('#4a4d4f', 0.06, 2.4, 0.06, x, H + 1.9, z).ball('#b89a3c', 0.16, x, H + 2.6, z, 8); }
  // the second tower, on the side of the tracks, with the pointed roof
  { const Q = [[-7908.4, 8271.3], [-7903, 8268.3], [-7899.1, 8275.7], [-7904.3, 8278.6]]; k.house(w, Q, 0, 14.8, { ...base, bay: 2.8, ww: 1.05, wh: 1.95, sill: 1.35, sh: 4.5, rows: 3, head: 0.5 }); k.band(Q, 0, 0.75, 0.1, '#a79c86'); for (const y of [4.55, 9]) k.band(Q, y, 0.24, 0.08, PALE); k.band(Q, 13.6, 0.16, 0.06, BAND); k.band(Q, 14.4, 0.4, 0.3, PALE); k.roof(Q, 14.8, 4.2, { hip: 4.1, over: 0.8, col: ROOF }); }
  // brackets under the eaves, chimneys, benches, a clock over the door
  for (const [a0, a1, b, y] of [[6.2, 18.8, 1.15, 8.55], [-17.6, -1.2, 1.35, 6.4]]) for (let a = a0; a <= a1; a += 0.95) bx(k, PALE, 0.14, 0.34, 0.6, a, y, b + 0.25); for (const [a, b, y] of [[16.4, -4, 10.6], [9, -6.4, 10.8], [-5, -5, 7.8], [2, -6, 8.8]]) { bx(k, BAND, 0.9, 2, 0.6, a, y, b); bx(k, PALE, 1.1, 0.16, 0.8, a, y + 2, b); }
  for (const a of [-5.4, -2.8]) { bx(k, '#6b4c34', 1.7, 0.07, 0.42, a, 0.44, 2.2); bx(k, '#6b4c34', 1.7, 0.4, 0.06, a, 0.62, 1.98); for (const d of [-0.7, 0.7]) bx(e, '#2c3230', 0.07, 0.46, 0.4, a + d, 0, 2.2); } bx(k, '#c9beaa', 9, 0.14, 1.6, -12.6, 0, 3.2);
  q.done(g); const add = (o, a, y, b) => { const [x, z] = to(a, b); g.add(put(o, x - O[0], y, z - O[1], RY)); };
  add(sign('LICHTERFELDE WEST', 6.4, 0.55, { color: '#3b342a', font: '600 {s}px Georgia, "Times New Roman", serif', day: 0.02, night: 0.12 }), -12.6, 6, 2.56); add(sign('1872', 1.1, 0.4, { color: '#7a5a42', font: '600 {s}px Georgia, serif', day: 0.02, night: 0.05 }), 3.5, 11.2, 3.99);
  const c = canvas(256, 256, (x, W2) => { x.fillStyle = '#f3eee0'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.strokeStyle = '#2b2620'; x.lineWidth = 8; x.stroke(); for (let i = 0; i < 12; i++) { x.save(); x.translate(128, 128); x.rotate(i * TAU / 12); x.fillStyle = '#2b2620'; x.fillRect(-5, -W2 * 0.45, 10, i % 3 ? 20 : 34); x.restore(); } }), face = picture(c, 1.5, 1.5, { day: 0.08, night: 0.7, cut: true }); add(face, 3.5, 7.3, 4.0);
  const hand = (l, t) => new THREE.Mesh(new THREE.BoxGeometry(t, l, 0.03).translate(0, l / 2 - 0.08, 0), new THREE.MeshStandardMaterial({ name: 'LF_Hand', color: '#1d1a17' })), h = hand(0.42, 0.07), m = hand(0.62, 0.05); h.material.userData.outdoor = m.material.userData.outdoor = true; add(h, 3.5, 7.3, 4.05); add(m, 3.5, 7.3, 4.08); g.userData.clock = [h, m];
}
export const STATION_MARKS = [{ ...ST, yaw: 0, far: 900, near: 45, make }];
