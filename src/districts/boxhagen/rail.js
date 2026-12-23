// Berlin Life — Boxhagener Kiez: everything along the railway. Modersohnbrücke (2002), the water tower and the hall over the Ringbahn at Ostkreuz, the light tower of the
// Oberbaum-City (once the tallest house of the lamp works), the station building and the tram stop in Warschauer Straße.
// Outlines and heights: OpenStreetMap. The arches of the bridge are drawn after the real type (flat steel arches beside the road), their height is estimated.
import { Build, M, THREE, put, sign } from '../kit.js';
import { Low, PI } from './low.js';

const TAU = PI * 2, city = (m, u, q) => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw); return [m.x + u * c + q * s, m.z - u * s + q * c]; };
// ── Modersohnbrücke: local x along the road to the south, z to the west (television tower) ──
export const BRIDGE = { x: 3343.45, z: 1673.6, yaw: -1.8792 }, ARCH = 4.35, HALF = 36.4;
const rise = u => 1.1 + 4.7 * (1 - (u / HALF) ** 2);
function bridge(g) {
  const m = new Low(), k = new Low(), C = '#82939a', D = '#627278', TOPC = '#a3b1b6'; m.at(); k.at();
  for (const s of [-1, 1]) {
    const z = s * ARCH, a = z - 0.42, b = z + 0.42, n = 26, P = Array.from({ length: n + 1 }, (_, i) => { const u = -HALF + i * 2 * HALF / n; return [u, rise(u)]; });
    // the broad beam you can sit on, and the arch that grows out of it
    const box = (kit, col, x0, x1, y0, y1, z0, z1) => { const Q = (x, y, q) => [x, y, q]; kit.quad(col, Q(x0, y0, z1), Q(x1, y0, z1), Q(x1, y1, z1), Q(x0, y1, z1)).quad(col, Q(x1, y0, z0), Q(x0, y0, z0), Q(x0, y1, z0), Q(x1, y1, z0)).quad(col, Q(x0, y1, z1), Q(x1, y1, z1), Q(x1, y1, z0), Q(x0, y1, z0)).quad(col, Q(x0, y0, z0), Q(x0, y0, z1), Q(x0, y1, z1), Q(x0, y1, z0)).quad(col, Q(x1, y0, z1), Q(x1, y0, z0), Q(x1, y1, z0), Q(x1, y1, z1)); };
    box(m, C, -HALF - 0.6, HALF + 0.6, 0, 0.84, a - 0.06, b + 0.06); box(m, D, -HALF - 0.6, HALF + 0.6, 0.84, 0.92, a - 0.12, b + 0.12);
    for (let i = 0; i < n; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], h = 0.62; m.quad(C, [x0, y0 - h, b], [x1, y1 - h, b], [x1, y1, b], [x0, y0, b]).quad(C, [x1, y1 - h, a], [x0, y0 - h, a], [x0, y0, a], [x1, y1, a]).quad(TOPC, [x0, y0, b], [x1, y1, b], [x1, y1, a], [x0, y0, a]).quad(D, [x0, y0 - h, a], [x1, y1 - h, a], [x1, y1 - h, b], [x0, y0 - h, b]); }
    for (let i = 1; i < 14; i++) { const u = -HALF + i * 2 * HALF / 14, y = rise(u) - 0.6; if (y > 1.2) box(m, D, u - 0.07, u + 0.07, 0.9, y, z - 0.1, z + 0.1); }
    for (const u of [-HALF - 0.1, HALF + 0.1]) box(k, '#b7b3a8', u - 0.9, u + 0.9, 0, 1.0, a - 0.25, b + 0.25);
    // stickers and a bit of paint on the beam, the way it is left behind by people who sit
    for (let i = 0; i < 40; i++) { const u = -HALF + 3 + (i * 7.31 % (2 * HALF - 6)), c = ['#e9e4d8', '#d9b24a', '#b8486a', '#3aa79a', '#2f3a4a'][i % 5], w = 0.05 + (i % 3) * 0.04, y = 0.14 + (i * 0.37 % 0.5), q = s * (ARCH + 0.485); if (s > 0) m.quad(c, [u, y, q], [u + w, y, q], [u + w, y + 0.1, q], [u, y + 0.1, q]); else m.quad(c, [u + w, y, q], [u, y, q], [u, y + 0.1, q], [u + w, y + 0.1, q]); }
  }
  g.add(m.mesh(M.metal()), k.mesh(M.stone())); for (const [x, s] of [[-HALF - 0.62, 1], [HALF + 0.62, -1]]) g.add(put(sign('MODERSOHNBRÜCKE', 1.9, 0.28, { color: '#2a3a42', bg: '#c9d2d4', day: 0.1, night: 0.25 }), x + s * 2.6, 0.42, ARCH + 0.5, 0));
}
/** Where people sit on the beam: [u along the bridge, side]. The first one is the player's. */
export const SEATS = [18.2, 11.6, 13.4, 22.4, 24.1, 27.6, 29.3, 33];
export const seat = (i, out = 0) => { const [x, z] = city(BRIDGE, SEATS[i], ARCH + 0.3 + out); return { x, z, yaw: BRIDGE.yaw }; };

// ── Water tower at Ostkreuz (1912): brick shaft, slate helmet with a lantern; 58 m ──
const TOWER = { x: 4046.9, z: 1997.4 };
function tower(g) {
  const k = new Build(), s = new Build(), w = new Build(), B = '#6b4638', B2 = '#5c3b30', L = '#80594a', S = '#30343a'; k.cyl('#8d8578', 6.9, 6.8, 1.1, 0, 0, 0, 32).cyl(B, 6.45, 6.35, 10.2, 0, 1, 0, 32).cyl(L, 6.6, 6.6, 0.5, 0, 10.9, 0, 32).cyl(B2, 6.5, 5.75, 0.9, 0, 11.4, 0, 32).cyl(B, 5.65, 5.45, 26.2, 0, 12.2, 0, 32); for (const y of [19.5, 28.5]) k.cyl(L, 5.75, 5.75, 0.35, 0, y, 0, 32);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), e = Math.sin(a); k.box(B2, 0.75, 25.4, 0.4, e * 5.6, 12.4, c * 5.6, a); for (let j = 0; j < 3; j++) k.box(L, 0.95 + j * 0.3, 0.5, 0.45 + j * 0.42, e * (5.7 + j * 0.2), 37.6 + j * 0.55, c * (5.7 + j * 0.2), a); }
  k.cyl(B, 5.6, 6.75, 2.4, 0, 37.6, 0, 36).cyl(L, 6.85, 6.85, 0.4, 0, 39.9, 0, 36).cyl(B, 6.75, 6.75, 2.2, 0, 40.2, 0, 36); for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU; k.box(B2, 0.5, 1.5, 0.2, Math.sin(a) * 6.75, 40.5, Math.cos(a) * 6.75, a); w.box('#20282e', 0.62, 1.1, 0.1, Math.sin(a + 0.13) * 6.74, 40.7, Math.cos(a + 0.13) * 6.74, a + 0.13); }
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU + 0.26, W = (y, h, r, ww) => { w.box('#20282e', ww, h, 0.12, Math.sin(a) * r, y, Math.cos(a) * r, a); k.box(L, ww + 0.5, 0.28, 0.34, Math.sin(a) * r, y + h, Math.cos(a) * r, a).box('#a69c8a', ww + 0.4, 0.18, 0.36, Math.sin(a) * r, y - 0.18, Math.cos(a) * r, a); }; W(3.4, 2.6, 6.42, 1.1); W(7.6, 1.7, 6.42, 1.1); for (const y of [14.2, 23, 32]) W(y + (i % 2) * 2, 1.9, 5.58, 0.75); }
  s.cyl('#262a2e', 6.8, 7.4, 0.45, 0, 41.95, 0, 36).cyl(S, 7.36, 7.36, 0.5, 0, 42.1, 0, 36).lathe(S, [[7.35, 42.2], [7.5, 42.5], [7.3, 43.6], [6.95, 45.6], [6.2, 47.8], [5.1, 49.7], [4.1, 50.9], [3.85, 51.3]], 0, 0, 0, 36).cyl('#454a50', 3.75, 3.75, 2.2, 0, 51.2, 0, 24).lathe(S, [[4.25, 53.3], [4.1, 53.6], [2.9, 55.4], [1.2, 57.2], [0.3, 58.2], [0.05, 59.6]], 0, 0, 0, 24).ball('#8d7a4a', 0.32, 0, 58.6, 0, 10); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; w.box('#2a343b', 1.1, 1.3, 0.1, Math.sin(a) * 3.72, 51.7, Math.cos(a) * 3.72, a); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.box('#3a3f46', 1.5, 1.7, 1.6, Math.sin(a) * 6.2, 44.0, Math.cos(a) * 6.2, a).gable('#3a3f46', 1.7, 0.7, 1.9, Math.sin(a) * 6.2, 45.7, Math.cos(a) * 6.2, a + PI / 2); w.box('#20282e', 0.8, 1.0, 0.1, Math.sin(a) * 7.0, 44.4, Math.cos(a) * 7.0, a); }
  k.box('#4a3a30', 1.7, 2.7, 0.3, Math.sin(-0.6) * 6.42, 0, Math.cos(-0.6) * 6.42, -0.6).box(L, 2.3, 0.4, 0.5, Math.sin(-0.6) * 6.42, 2.7, Math.cos(-0.6) * 6.42, -0.6); g.add(k.mesh(M.stone()), s.mesh(M.plain()), w.mesh(M.glass(), false));
}

// ── The hall over the Ringbahn (2012): a flat steel vault of 130 m with glass at both ends. Local x to the north, z to the east ──
const HALL = { x: 4098.3, z: 1895.1, yaw: 1.2755 };
function hall(g) {
  const loc = (x, z) => { const c = Math.cos(HALL.yaw), s = Math.sin(HALL.yaw), a = x - HALL.x, b = z - HALL.z; return [a * c - b * s, a * s + b * c]; }, W = [[4094.1, 1824], [4082.5, 1854.6], [4071.1, 1894], [4065.5, 1918.9], [4060.2, 1949.8]].map(p => loc(...p)), E = [[4141.1, 1839.5], [4098.5, 1965.5]].map(p => loc(...p)), at = (L, u) => { const P = [...L].sort((a, b) => a[0] - b[0]); let i = 1; while (i < P.length - 1 && P[i][0] < u) i++; const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); };
  const m = new Low(), r = new Low(), w = new Low(), N = 12, X0 = -65, X1 = 65, EV = 16.8, CR = 22.8, S = '#9aa3a6', J = 12, y = q => EV + (CR - EV) * (1 - q * q) ** 0.8, pt = (u, q, dy = 0) => { const a = at(W, u), b = at(E, u); return [u, y(q) + dy, (a + b) / 2 + q * (b - a) / 2]; }; m.at(); r.at(); w.at();
  const bar = (kit, col, a, b, t) => { const dz = b[2] - a[2], dx = b[0] - a[0], l = Math.hypot(dx, dz) || 1, nx = -dz / l * t / 2, nz = dx / l * t / 2, h = t; for (const s of [1, -1]) { const A = [a[0] + nx * s, a[1], a[2] + nz * s], B = [b[0] + nx * s, b[1], b[2] + nz * s]; if (s > 0) kit.quad(col, A, B, [B[0], B[1] + h, B[2]], [A[0], A[1] + h, A[2]]); else kit.quad(col, B, A, [A[0], A[1] + h, A[2]], [B[0], B[1] + h, B[2]]); } kit.quad(col, [b[0] + nx, b[1], b[2] + nz], [a[0] + nx, a[1], a[2] + nz], [a[0] - nx, a[1], a[2] - nz], [b[0] - nx, b[1], b[2] - nz]); };
  for (let i = 0; i < N; i++) { const u0 = X0 + i * (X1 - X0) / N, u1 = X0 + (i + 1) * (X1 - X0) / N; for (let j = 0; j < J; j++) { const a = j / J * 2 - 1, b = (j + 1) / J * 2 - 1, sky = (j === 5 || j === 6) && i > 0 && i < N - 1, K = sky ? w : r, c = sky ? '#5a6a72' : j % 2 ? '#aeb6b6' : '#a4adad'; K.quad(c, pt(u0, b), pt(u1, b), pt(u1, a), pt(u0, a)); r.quad(sky ? '#cfd8da' : '#d4d8d6', pt(u0, a, -0.25), pt(u1, a, -0.25), pt(u1, b, -0.25), pt(u0, b, -0.25)); } }
  for (let i = 0; i <= N; i++) { const u = X0 + i * (X1 - X0) / N; for (let j = 0; j < J; j += 2) { const a = j / J * 2 - 1, b = (j + 2) / J * 2 - 1; bar(m, S, pt(u, a, -0.9), pt(u, b, -0.9), 0.34); } for (const q of [-1, 1]) { const p = pt(u, q); m.at(p[0], 0, p[2], 0).bx(S, -0.24, 0, 0.24, EV, 0.24, -0.24, 'tu').at(p[0], 0, p[2], PI).bx(S, -0.24, 0, 0.24, EV, 0.24, 0.23, 'tulr').at(); } }
  for (const q of [-1, 1]) for (let i = 0; i < N; i++) { const u0 = X0 + i * (X1 - X0) / N, u1 = X0 + (i + 1) * (X1 - X0) / N, a = pt(u0, q), b = pt(u1, q), Q = [[a[0], 12.6, a[2]], [b[0], 12.6, b[2]], [b[0], EV - 0.2, b[2]], [a[0], EV - 0.2, a[2]]]; w.quad('#7d929c', ...Q).quad('#7d929c', Q[1], Q[0], Q[3], Q[2]); for (const h of [12.5, 14.6, 16.6]) bar(m, S, [a[0], h, a[2]], [b[0], h, b[2]], 0.18); }
  for (const u of [X0 - 0.2, X1 + 0.2]) { const s = u > 0 ? 1 : -1; for (let j = 0; j < J; j++) { const a = pt(u, j / J * 2 - 1, -0.1), b = pt(u, (j + 1) / J * 2 - 1, -0.1), lo = 13.2, Q = [[u, lo, a[2]], [u, lo, b[2]], b, a]; w.quad('#7d929c', ...(s < 0 ? Q : [Q[1], Q[0], Q[3], Q[2]])).quad('#7d929c', ...(s > 0 ? Q : [Q[1], Q[0], Q[3], Q[2]])); m.at(u, 0, b[2], PI / 2).bx(S, -0.09, lo, 0.09, b[1], 0.09, -0.09, 'tu').at(u, 0, b[2], -PI / 2).bx(S, -0.09, lo, 0.09, b[1], 0.09, 0.08, 'tulr').at(); } const a = pt(u, -1), b = pt(u, 1); for (const h of [13.1, 16.4]) bar(m, S, [u, h, a[2]], [u, h, b[2]], 0.3); g.add(put(sign('OSTKREUZ', 17, 2.2, { color: '#f2f4f2', font: '700 {s}px Arial, sans-serif', day: 0.35, night: 1.1 }), u + s * 0.35, 14.75, (a[2] + b[2]) / 2, s * PI / 2)); }
  const c = M.clear(); g.add(m.mesh(M.metal()), r.mesh(M.metal()), w.mesh(c, false));
}

// ── Oberbaum-City: the light tower, 63 m; five floors of glass on top of the old lamp works ──
const LIGHT = { x: 2847, z: 1738.4, yaw: -26 * PI / 180 };
function light(g) {
  const k = new Low(), w = new Low(), gl = new Build(), A = 12.6, B = 12.9, C = '#c2a878', T = '#d9c9a2', D = '#8f7a55', H0 = 43.5;
  for (let q = 0; q < 4; q++) { const hw = q % 2 ? B : A, hd = q % 2 ? A : B, ry = q * PI / 2, X = Math.sin(ry) * hd, Z = Math.cos(ry) * hd, at = (o, r = 0) => { o.at(X + Math.sin(ry) * r - Math.cos(ry) * hw, 0, Z + Math.cos(ry) * r + Math.sin(ry) * hw, ry); return o; }; at(k); at(w); const L = hw * 2, nb = 7, bw = L / nb, sh = (H0 - 5) / 10;
    k.rect(D, 0, 0, L, 1.1, 0.06).rect(C, 0, 4.4, L, 5, 0); for (let i = 0; i < nb; i++) { const a = i * bw; w.rect('#28323a', a + 0.55, 1.1, a + bw - 0.55, 4.4, -0.3); k.rect(C, a, 1.1, a + 0.55, 4.4, 0).rect(C, a + bw - 0.55, 1.1, a + bw, 4.4, 0); for (let f = 0; f < 10; f++) { const y = 5 + f * sh; w.rect(f % 3 ? '#26313a' : '#303c44', a + 0.6, y + 0.7, a + bw - 0.6, y + sh - 0.35, -0.28); k.rect(C, a, y, a + bw, y + 0.7, -0.12).rect(C, a, y + sh - 0.35, a + bw, y + sh, -0.12).rect('#e3ddcc', a + bw / 2 - 0.05, y + 0.7, a + bw / 2 + 0.05, y + sh - 0.35, -0.22).rect('#e3ddcc', a + 0.6, y + sh * 0.62, a + bw - 0.6, y + sh * 0.62 + 0.08, -0.22).bx(T, a + 0.5, y + 0.6, a + bw - 0.5, y + 0.72, 0.02, -0.12, 'ulr'); } }
    for (let i = 0; i <= nb; i++) { const u = Math.max(0.35, Math.min(L - 0.35, i * bw)); k.bx(T, u - 0.35, 1.1, u + 0.35, H0 - 1.2, 0.22, -0.12, 'tu'); } k.bx(T, -0.2, 4.7, L + 0.2, 5.1, 0.35).bx(T, -0.3, H0 - 1.2, L + 0.3, H0 - 0.5, 0.45).bx(D, -0.45, H0 - 0.5, L + 0.45, H0, 0.7);
    // the crown: five floors, lit from inside
    const r = 2.1, HW = hw - r; k.at(X - Math.sin(ry) * r - Math.cos(ry) * HW, 0, Z - Math.cos(ry) * r + Math.sin(ry) * HW, ry); w.at(k.x, 0, k.z, ry); for (let f = 0; f < 5; f++) { const y = H0 + 0.1 + f * 3.72; w.rect('#8fb0bc', 0, y + 0.4, HW * 2, y + 3.72, 0); k.bx('#aab4b8', -0.1, y, HW * 2 + 0.1, y + 0.4, 0.22, -0.2); gl.at(X - Math.sin(ry) * (r - 0.09), 0, Z - Math.cos(ry) * (r - 0.09), ry).box('#ffeec2', HW * 2 - 0.4, 0.14, 0.05, 0, y + 3.5, 0).at(); for (let i = 0; i <= 10; i++) k.bx('#8d979b', i * HW / 5 - 0.05, y + 0.4, i * HW / 5 + 0.05, y + 3.72, 0.1, 0, 'tu'); }
    k.bx('#9aa4a8', -0.2, H0 + 18.7, HW * 2 + 0.2, H0 + 19.5, 0.4, -0.3); }
  k.at().cap('#77756e', [[-A, -B], [A, -B], [A, B], [-A, B]], H0).cap('#8d9296', [[-10.5, -10.8], [10.5, -10.8], [10.5, 10.8], [-10.5, 10.8]], H0 + 19.4); g.add(k.mesh(M.stone()), w.mesh(M.glass(), false), gl.mesh(M.glow(), false));
}

// ── Station building in Warschauer Straße (2018): rust-brown metal. In front it stands on the street, behind it bridges the tracks ──
const WAR = { x: 2809.6, z: 1508, yaw: -19.8 * PI / 180 };
function station(g) {
  const k = new Low(), w = new Low(), C = '#7a5647', D = '#5f4338', L = 29, B = 14; const box = (c, x0, x1, y0, y1, z0, z1) => { k.at(0, 0, z1, 0).bx(c, x0, y0, x1, y1, 0, z0 - z1); k.at(0, 0, z0, PI).rect(c, -x1, y0, -x0, y1, 0); };
  box(D, -L, L, 9.6, 10.6, -B - 0.6, B + 0.6); box(C, -L + 7, L, 5.4, 9.6, -B, B); for (const [z, ry] of [[B, 0], [-B, PI]]) { k.at(0, 0, z + (ry ? -0.02 : 0.02), ry); w.at(0, 0, z + (ry ? -0.05 : 0.05), ry); for (let i = 0; i < 17; i++) { const u = -L + 8 + i * 2.9; if (i % 4 !== 3) w.rect('#2a3339', ry ? -u - 2.5 : u, 6.1, ry ? -u : u + 2.5, 9.1, 0); k.bx(D, (ry ? -u : u) - 0.09, 5.4, (ry ? -u : u) + 0.09, 9.6, 0.2, 0, 'tu'); } }
  for (let i = 0; i < 6; i++) for (const z of [-B + 1, 0, B - 1]) k.at(-L + 9 + i * 9.4, 0, z, 0).bx('#8d9296', -0.3, 0, 0.3, 5.4, 0.3, -0.3, 'tu').at(-L + 9 + i * 9.4, 0, z, PI).rect('#8d9296', -0.3, 0, 0.3, 5.4, 0.3);
  // the entrance on the bridge: open hall, glass doors, clock
  box(C, -L, -L + 0.5, 0, 9.6, -B, -B + 3); box(C, -L, -L + 0.5, 0, 9.6, B - 3, B); box(C, -L, -L + 0.5, 5.6, 9.6, -B + 3, B - 3); k.at(-L, 0, 0, -PI / 2); w.at(-L + 0.3, 0, 0, -PI / 2); w.rect('#39454c', -11, 0.05, 11, 5.6, 0); for (let i = 0; i <= 8; i++) k.bx('#4a4f52', -11 + i * 2.75 - 0.07, 0, -11 + i * 2.75 + 0.07, 5.6, 0.06, -0.2, 'tu'); k.bx('#4a4f52', -11, 2.6, 11, 2.76, 0.05, -0.2, 'lr'); for (const s of [-1, 1]) { k.at(s < 0 ? -L + 7 : -L, 0, s * B, s < 0 ? PI : 0).rect(C, 0, 0, 7, 9.6, 0); }
  box('#77716a', -L, L, 5.1, 5.4, -B, B); g.add(k.mesh(M.metal()), w.mesh(M.glass(), false), put(sign('S+U WARSCHAUER STRASSE', 15, 1.25, { color: '#f4efe4', font: '700 {s}px Arial, sans-serif', day: 0.3, night: 1.1 }), -L - 0.12, 7.6, 0, -PI / 2), put(sign('S+U WARSCHAUER STRASSE', 15, 1.25, { color: '#f4efe4', font: '700 {s}px Arial, sans-serif', day: 0.3, night: 1.1 }), 4, 10.05 + 1.3, B + 0.7, 0));
}
// ── Tram stop between the lanes, where the night begins and ends ──
export const TRAM = { x: 2834, z: 1343, yaw: 0.44 };
function tram(g) {
  const k = new Low(), w = new Low(); for (const [x, z, s] of [[-3.4, 0, 1], [3.4, -7, -1]]) { const ry = s > 0 ? PI / 2 : -PI / 2, c = '#4a5154'; k.at(x, 0, z, ry); w.at(x, 0, z, ry); k.bx('#b3aea2', -12, 0, 12, 0.14, 1.15, -1.15, 'u').bx('#e9e6da', -12, 0.14, 12, 0.15, 1.13, 0.9, 'u'); for (const o of [-6, 4]) { for (const u of [-2, 0, 2]) k.bx(c, o + u - 0.04, 0.14, o + u + 0.04, 2.5, -0.86, -0.94, 'tu'); k.bx(c, o - 2.2, 2.46, o + 2.2, 2.56, 0.55, -1.05).bx('#7a5a3c', o - 1.7, 0.55, o + 1.7, 0.62, -0.42, -0.86); for (const u of [-1.4, 1.4]) k.bx(c, o + u - 0.05, 0.14, o + u + 0.05, 0.55, -0.55, -0.7, 'tu'); w.rect('#7d929c', o - 1.95, 0.35, o + 1.95, 2.3, -0.88); } const [X, , Z] = k.v(9.6, 0, -0.4); k.at(X, 0, Z, 0).bx('#8d9296', -0.04, 0, 0.04, 3.1, 0.04, -0.04, 'tu').at(X, 0, Z, PI).bx('#8d9296', -0.04, 0, 0.04, 3.1, 0.04, 0.03, 'tu'); for (const e of [0, PI]) g.add(put(sign('S+U Warschauer Str.\nM10 · M13', 1.5, 0.62, { color: '#1d1d1b', bg: '#f0c419', day: 0.2, night: 0.8 }), X + Math.sin(e) * 0.06, 2.75, Z + Math.cos(e) * 0.06, e)); }
  g.add(k.mesh(M.stone()), w.mesh(M.clear(), false));
}

export const skip = [[4047.1, 2003.3, 0.38], [4096.8, 1964.4, 0.4], [4116.9, 1832, 13.39]];
export const marks = [
  { n: 'Modersohnbrücke', ...BRIDGE, far: 900, near: 40, make: bridge }, { n: 'Wasserturm Ostkreuz', ...TOWER, yaw: 0, far: 2600, near: 40, make: tower }, { n: 'Bahnhof Ostkreuz', ...HALL, far: 1500, near: 70, make: hall },
  { n: 'Oberbaum-City', ...LIGHT, far: 2600, near: 46, make: light }, { n: 'S+U Warschauer Straße', ...WAR, far: 700, near: 45, make: station }, { n: 'Tram stop Warschauer Straße', ...TRAM, far: 320, near: 14, make: tram },
];
/** What you bump into: the beams of the bridge (with the hall front). [x0, z0, x1, z1] */
export function walls() { const L = []; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -HALF - 0.9 + i * (2 * HALF + 1.8) / 8, b = a + (2 * HALF + 1.8) / 8; for (const e of [-0.45, 0.45]) L.push([...city(BRIDGE, a, s * ARCH + e), ...city(BRIDGE, b, s * ARCH + e)]); } for (let i = 0; i < 4; i++) L.push([...city(WAR, -29.1, -14 + i * 7), ...city(WAR, -29.1, -7 + i * 7)]); return L; }
export { city };
