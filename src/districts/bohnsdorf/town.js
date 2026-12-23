// Berlin Life — bohnsdorf/town: what stands between the garden estate and the fields. The water tower of Altglienicke (1906, 38.5 m) · the parish church of Altglienicke (1895) · the village church of
// Bohnsdorf with its little tower · the place of remembrance for the spy tunnel of 1955/56 on the Schönefelder Chaussee, with three rings of a tunnel in simple shapes · the Sun and four planets on the
// green of the Kosmosviertel, one to a billion · the memorial of 12 December 1986. Outlines and heights from the survey and OpenStreetMap.
import { M, sign, put, THREE } from '../kit.js';
import { Skin, along, brick, plates, bench, grow, house, PI } from './lib.js';

const BR = '#94543f', BR2 = '#8a4c3a', STONE = '#cbb799', TILE = '#80493c';
/** A frame in a church: s along the axis, t across. */
const axes = (o, d) => { const n = [d[1], -d[0]]; return { d, n, to: (s, t) => [o[0] + d[0] * s + n[0] * t, o[1] + d[1] * s + n[1] * t] }; };
/** A pointed (or round) window stuck on the wall A → B: moulding, reveal, pane, bars. */
function lancet(k, gl, A, B, u, y, w, h, { round = false, trim = STONE, door = null, bars = 1 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, P = (a, v, d) => [A[0] + dx * a - dz * d, v, A[1] + dz * a + dx * d], shape = (q, m, col, W, H, y0, d) => { const s = H - W * (round ? 0.5 : 0.8), pts = [[-W / 2, 0], [W / 2, 0], [W / 2, s]]; for (let i = 1; i < 8; i++) { const a = i / 8; if (round) pts.push([Math.cos(a * PI) * W / 2, s + Math.sin(a * PI) * W / 2]); else { const c = a <= 0.5 ? a * 2 : (1 - a) * 2, x = W / 2 * (1 - c ** 1.7), v = s + (H - s) * Math.sin(c * PI / 2) ** 1.1; pts.push([a <= 0.5 ? x : -x, v]); } } pts.push([-W / 2, s]); const c = P(u, y0 + H * 0.4, d); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; q.tri(c, P(u + a[0], y0 + a[1], d), P(u + b[0], y0 + b[1], d), col); } };
  shape(k, 0, trim, w + 0.44, h + 0.36, y - 0.14, 0.03); shape(k, 0, '#4a3830', w + 0.1, h + 0.08, y - 0.03, 0.04); if (door) { shape(k, 0, door, w, h, y, 0.05); const a = P(u - 0.02, y, 0.06), b = P(u + 0.02, y, 0.06); k.quad(a, b, [b[0], y + h * 0.85, b[2]], [a[0], y + h * 0.85, a[2]], '#2f2822'); return; }
  shape(gl, 0, '#2c3a44', w, h, y, 0.05); for (let i = 0; i < bars; i++) { const x = u - w / 2 + (i + 1) * w / (bars + 1), a = P(x - 0.045, y, 0.07), b = P(x + 0.045, y, 0.07); k.quad(a, b, [b[0], y + h * 0.86, b[2]], [a[0], y + h * 0.86, a[2]], trim); }
}
const T3 = (k, a, b, c, col) => k.tri(a, b, c, col), V = (p, y) => [p[0], y, p[1]];

// ── Water tower ──
const WT = [9933.8, 11976.6];
function turm(g) {
  const k = new Skin(0, 0), s = new Skin(0, 0), gl = new Skin(0, 0), n = 8, a0 = 0.44, ring = (r, y) => Array.from({ length: n }, (_, i) => { const a = a0 + i * PI / 4; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), wall = (q, r0, y0, r1, y1, c) => { const A = ring(r0, y0), B = ring(r1, y1); for (let i = 0; i < n; i++) { const j = (i + 1) % n; q.quad(A[j], A[i], B[i], B[j], typeof c === 'function' ? c(i) : c); } };
  wall(s, 5.35, -1.5, 5.3, 1.1, '#8d8577'); wall(k, 5.05, 1.1, 4.75, 25.2, i => (i % 2 ? BR : BR2)); wall(s, 5.3, 1.1, 5.05, 1.3, STONE); wall(k, 4.75, 25.2, 6.15, 27.6, BR2); wall(s, 6.3, 27.6, 6.3, 28, STONE); wall(s, 6.15, 27.6, 6.3, 27.6, STONE); wall(k, 6.1, 28, 6.1, 33.6, BR); wall(s, 6.1, 33.4, 6.75, 33.9, STONE); wall(s, 6.75, 33.9, 6.75, 34.15, STONE);
  wall(s, 6.95, 34.1, 1.35, 37.2, '#5e5a56'); wall(s, 1.2, 37.1, 1.2, 38.1, '#d8d0bd'); wall(s, 1.5, 38.1, 0.02, 39.2, '#5e5a56'); wall(s, 6.75, 34.1, 6.95, 34.1, '#5e5a56');
  const A = ring(5.05, 0), B = ring(6.1, 0); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [A[j][0], A[j][2]], b = [A[i][0], A[i][2]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [B[j][0], B[j][2]], d = [B[i][0], B[i][2]], W = Math.hypot(d[0] - c[0], d[1] - c[1]), in1 = f => [[a[0] * f, a[1] * f], [b[0] * f, b[1] * f]];
    if (i % 2 === 0) for (let q = i === 6 ? 1 : 0; q < 6; q++) { const y = 2.4 + q * 3.9, f = 1 - 0.0125 * (y - 1) / 5.05 * 1.0; lancet(s, gl, ...in1(f), L / 2 * f, y, 0.95, 2, { round: true }); } else for (let q = 0; q < 3; q++) { const y = 5 + q * 7.2, f = 1 - 0.0125 * (y - 1) / 5.05; lancet(s, gl, ...in1(f), L / 2 * f, y, 0.6, 1.3, { round: true, bars: 0 }); }
    for (const q of [0.28, 0.72]) lancet(s, gl, c, d, W * q, 29.6, 0.85, 2.1, { round: true }); const [x, , z] = B[i]; s.box(STONE, 0.42, 5.5, 0.42, x, 28, z, -a0 - i * PI / 4); const [p, , q] = A[i]; k.at(p * 0.975, 0, q * 0.975, -a0 - i * PI / 4).box(BR2, 0.6, 24.2, 0.5, 0, 1.1, 0).at(); if (i === 6) { lancet(s, gl, a, b, L / 2, 0.9, 1.5, 2.9, { round: true, door: '#3d4a42' }); const y = Math.atan2(a[0] + b[0], a[1] + b[1]); for (let e = 0; e < 5; e++) s.box('#a9a294', 2.6, 0.18 * (e + 1), 0.34, (a[0] + b[0]) / 2 + Math.sin(y) * (2 - e * 0.34), 0, (a[1] + b[1]) / 2 + Math.cos(y) * (2 - e * 0.34), y); } }
  g.add(k.mesh(brick()), s.mesh(M.stone()), gl.mesh(M.glass(), false));
}

// ── Parish church of Altglienicke ──
const PK = [8648, 11036], KF = axes([8656.6, 11019], [-0.404, 0.9148]);
function pfarr(g) {
  const k = new Skin(...PK), s = new Skin(...PK), gl = new Skin(...PK), F = KF, L = 37.4, D = 8.45, E = 9.1, R = 18.3, to = F.to, wall = (a, b, y0, y1) => k.plain(a, b, y0, y1, BR);
  // n points to the left of d: east wall (t > 0 is −n of the plan) turned so that the outside lies on the right hand
  const NE = to(0, -D), NW = to(0, D), SE = to(L, -D), SW = to(L, D), N0 = to(0, 0), S0 = to(L, 0); wall(NE, SE, 1, E); wall(SW, NW, 1, E); wall(SE, SW, 1, E); wall(NW, NE, 1, E); T3(k, V(SE, E), V(SW, E), V(S0, R - 0.1), BR); T3(k, V(NW, E), V(NE, E), V(N0, R - 0.1), BR);
  for (const [a, b] of [[NE, SE], [SW, NW], [SE, SW], [NW, NE]]) { s.plain(a, b, -1.5, 1, '#8f8779'); s.band([a, b], 0.92, 0.16, 0.1, STONE, true); s.band([a, b], E - 0.42, 0.3, 0.16, STONE, true); }
  const o = 0.5, sl = (R - E) / D, ye = E - o * sl, q = (s0, t) => to(s0, t); k.quad(V(q(-0.3, -D - o), ye), V(q(L + 0.3, -D - o), ye), V(q(L + 0.3, 0), R), V(q(-0.3, 0), R), TILE).quad(V(q(L + 0.3, D + o), ye), V(q(-0.3, D + o), ye), V(q(-0.3, 0), R), V(q(L + 0.3, 0), R), TILE);
  // gables with a stepped border
  for (const [a, e] of [[-0.02, -1], [L + 0.02, 1]]) for (const f of [-1, 1]) for (let i = 0; i < 9; i++) { const t0 = D * (1 - i / 9), y = E + (R - E) * i / 9, [x, z] = s.l(...q(a, f * (t0 - 0.46))); s.box(i % 2 ? BR2 : STONE, 0.95, 1.35, 0.62, x, y - 0.2, z, Math.atan2(-F.n[1], F.n[0])); void e; }
  for (const a of [0, L]) { const [x, z] = s.l(...q(a, 0)); s.box(STONE, 0.7, 1.1, 0.7, x, R - 0.3, z).bar('#3a3a38', [x, R + 0.7, z], [x, R + 2.3, z], 0.08).box('#3a3a38', 0.8, 0.08, 0.08, x, R + 1.7, z, Math.atan2(-F.n[1], F.n[0])); }
  // buttresses and windows, five bays
  const yaw = Math.atan2(-F.n[1], F.n[0]); for (let i = 0; i <= 5; i++) for (const f of [-1, 1]) { const S1 = 5.3 + (i - 0) * 7.25 - (i === 5 ? 2 : 0); if (S1 > L - 0.8 || f < 0 && S1 > 33) continue; const [x, z] = k.l(...q(S1, f * (D + 0.62))), [x2, z2] = s.l(...q(S1, f * (D + 0.62))); k.box(BR2, 1.25, 7.4, 0.95, x, 0, z, yaw); s.box('#7d6a58', 1.4, 0.35, 1.1, x2, 7.35, z2, yaw).box('#8f8779', 1.45, 1.1, 1.1, x2, 0, z2, yaw); }
  for (let i = 0; i < 5; i++) for (const f of [-1, 1]) { const c = i === 0 ? 2.6 : 5.3 + (i - 0.5) * 7.25; if (f < 0 && c > 32) continue; const w = i === 0 ? [0] : [-1.25, 1.25]; for (const d of w) { const u = f < 0 ? c + d : L - c - d; lancet(s, gl, f < 0 ? NE : SW, f < 0 ? SE : NW, u, 2.7, 1.35, 5, { bars: 1 }); } }
  for (const [a, b] of [[SE, SW], [NW, NE]]) { lancet(s, gl, a, b, D, 5.2, 2.5, 7.2, { bars: 2 }); for (const f of [-1, 1]) lancet(s, gl, a, b, D + f * 3.6, 5.2, 1.4, 5.2); lancet(s, gl, a, b, D, 13.9, 0.8, 1.7, { bars: 0 }); lancet(s, gl, a, b, D, 1, 2.1, 3.5, { door: '#4b3426' }); }
  const [ax, az] = s.l(...q(L + 1.2, 0)); for (let i = 0; i < 6; i++) s.box('#a49c8e', 4.2 - i * 0.2, 0.17 * (i + 1), 0.4, ...((p => [p[0], 0, p[1]])(s.l(...q(L + 2.4 - i * 0.4, 0)))), yaw); void ax; void az;
  // the square stair house in the south-west, with a tent roof, and the round one in the south-east
  const P = [q(33.9, -11), q(33.9, -4.3), q(40.1, -4.3), q(40.1, -11)], Q = house(k, gl, P, 1, 9.6, BR, () => []); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], W = Math.hypot(b[0] - a[0], b[1] - a[1]); s.plain(a, b, -1.5, 1, '#8f8779'); lancet(s, gl, a, b, W / 2, 5.6, 0.9, 2.5, { bars: 0 }); if (i % 2 === 0) lancet(s, gl, a, b, W / 2, 1.6, 0.9, 2.2, { bars: 0 }); }); s.band(Q, 9.25, 0.4, 0.2, STONE); { const G = grow(Q, 0.45), m = q(37, -7.65); G.forEach((a, i) => k.tri(V(a, 9.55), V(G[(i + 1) % 4], 9.55), V(m, 14), TILE)); const [x, z] = s.l(...m); s.bar('#3a3a38', [x, 13.7, z], [x, 15.6, z], 0.07); }
  const [tx, tz] = k.l(...q(38.6, 6.8)); k.cyl(BR2, 2.15, 2.15, 8.6, tx, 0.9, tz, 10).cyl(TILE, 2.5, 0.05, 3, tx, 9.5, tz, 10); s.cyl('#8f8779', 2.3, 2.3, 2.4, tx, -1.45, tz, 10).cyl(STONE, 2.35, 2.35, 0.3, tx, 9.25, tz, 10);
  g.add(k.mesh(brick()), s.mesh(M.stone()), gl.mesh(M.glass(), false));
}

// ── Village church of Bohnsdorf ──
const DK = [9766, 13532], DF = axes([9756.7, 13535.55], [0.966, -0.2588]);
function dorf(g) {
  const s = new Skin(...DK), gl = new Skin(...DK), q = DF.to, L = 15.9, D = 5.2, E = 5.9, R = 11.65, W = '#ddd3bb', LI = '#efe9da', GR = '#8f8779', A = q(0, -D), B = q(0, D), C = q(L, D), C2 = q(L, -D), yaw = Math.atan2(-DF.d[1], DF.d[0]), walls = [[A, C2], [C, B], [B, A], [C2, C]];
  for (const [a, b] of walls) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), side = l > 12; s.plain(a, b, 0.6, E, W).plain(a, b, -1.2, 0.6, GR); s.band([a, b], E - 0.36, 0.3, 0.2, LI, true); s.band([a, b], 0.55, 0.1, 0.06, GR, true); for (let i = 0; i <= (side ? 3 : 1); i++) { const u = side ? 0.35 + i * (l - 0.7) / 3 : 0.35 + i * (l - 0.7), p = [a[0] + (b[0] - a[0]) * u / l, a[1] + (b[1] - a[1]) * u / l], [x, z] = s.l(...p); s.box(LI, 0.62, E - 0.9, 0.14, x, 0.6, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); } if (side) for (let i = 0; i < 3; i++) lancet(s, gl, a, b, l * (i + 0.5) / 3, 1.75, 1.3, 2.9, { round: true, trim: LI, bars: 1 }); }
  const c0 = q(0, 0), c1 = q(L, 0); T3(s, V(B, E), V(A, E), V(c0, R - 0.08), W); T3(s, V(C2, E), V(C, E), V(c1, R - 0.08), W); const o = 0.45, sl = (R - E) / D, y = E - o * sl; s.quad(V(q(-0.3, -D - o), y), V(q(L + 0.3, -D - o), y), V(q(L + 0.3, 0), R), V(q(-0.3, 0), R), TILE).quad(V(q(L + 0.3, D + o), y), V(q(-0.3, D + o), y), V(q(-0.3, 0), R), V(q(L + 0.3, 0), R), TILE);
  // tower over the west gable: clock, sound holes, small tent roof
  const T = [q(-1.05, -1.65), q(2.05, -1.65), q(2.05, 1.65), q(-1.05, 1.65)], Q = house(s, gl, T, 0, 14.6, W, () => []); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); lancet(s, gl, a, b, l / 2, 12, 0.95, 1.75, { round: true, trim: LI, bars: 0 }); const [x, z] = s.l((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), w = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), nx = Math.sin(w), nz = Math.cos(w); s.add(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 20).rotateX(PI / 2).rotateY(w), '#2f3638', x + nx * 0.04, 10.9, z + nz * 0.04); s.bar('#d8b45a', [x + nx * 0.1, 10.9, z + nz * 0.1], [x + nx * 0.1 + Math.cos(w) * 0.32, 11.05, z + nz * 0.1 - Math.sin(w) * 0.32], 0.06).bar('#d8b45a', [x + nx * 0.1, 10.9, z + nz * 0.1], [x + nx * 0.1, 11.4, z + nz * 0.1], 0.05); }); s.band(Q, 14.3, 0.35, 0.22, LI).band(Q, 9.7, 0.18, 0.1, LI);
  { const G = grow(Q, 0.4), m = q(0.5, 0); G.forEach((a, i) => s.tri(V(a, 14.6), V(G[(i + 1) % 4], 14.6), V(m, 17), TILE)); const [x, z] = s.l(...m); s.ball('#c9a24a', 0.16, x, 17.1, z).bar('#c9a24a', [x, 17.1, z], [x, 18.4, z], 0.05).box('#c9a24a', 0.5, 0.06, 0.05, x, 17.9, z, yaw); }
  // the door in the west, under the tower
  const wa = q(-1.05, 1.65), wb = q(-1.05, -1.65); lancet(s, gl, wa, wb, 1.65, 0.25, 1.35, 2.7, { round: true, trim: LI, door: '#5a4433' }); lancet(s, gl, wa, wb, 1.65, 5.2, 0.8, 1.5, { round: true, trim: LI, bars: 0 }); for (let i = 0; i < 2; i++) { const [x, z] = s.l(...q(-1.55 + i * 0.35, 0)); s.box('#a49c8e', 2.3, 0.14 * (i + 1), 0.42, x, 0, z, yaw + PI / 2); }
  // choir with five sides, and the small vestry on the green
  const ap = house(s, gl, [q(L, 3.9), q(L + 3.2, 3.2), q(L + 5.1, 1.3), q(L + 5.1, -1.5), q(L + 3.2, -3.3), q(L, -3.9)], 0, 4.9, W, (i, l) => (l > 2.4 && l < 4 ? [] : [])); ap.forEach((a, i) => { const b = ap[(i + 1) % ap.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 6) lancet(s, gl, a, b, l / 2, 1.75, 0.95, 2.3, { round: true, trim: LI, bars: 1 }); }); s.band(ap, 4.6, 0.3, 0.18, LI); { const G = grow(ap, 0.4), m = q(L - 0.1, 0); G.forEach((a, i) => s.tri(V(a, 4.8), V(G[(i + 1) % G.length], 4.8), V(m, 9.2), TILE)); }
  const sa = house(s, gl, [q(11.4, D - 0.1), q(14.4, D - 0.1), q(14.4, D + 3.9), q(11.4, D + 3.9)], 0, 3.4, W, (i, l) => (l < 3.5 ? [{ u: l / 2, w: 0.95, v: 0.1, h: 2.1, door: '#5a4433', lite: 0.01, fr: LI }] : [{ u: l / 2, w: 0.8, v: 1.3, h: 1.2, fr: LI }])); { const G = grow(sa, 0.3), m0 = q(12.9, D - 0.1), m1 = q(12.9, D + 4.2); s.roof(G, 3.35, 2.1, { over: 0.1, col: TILE, wall: W }); void m0; void m1; }
  g.add(s.mesh(M.stone()), gl.mesh(M.glass(), false));
}
/** Where you stand at the church door and at the pond. */
export const CHURCH = DF.to(-3.4, 0), POND = [9699, 13573.4], POND_YAW = 0;
function anger(g) { const k = new Skin(9700, 13572); for (const [x, z, y] of [[9694, 13573.6, PI], [9704, 13572.6, PI]]) { const [a, b] = k.l(x, z); bench(k, a, b, y); } const [x, z] = k.l(9712, 13571); for (const s of [-0.8, 0.8]) k.box('#4a4f45', 0.08, 1.9, 0.08, x + s, 0, z); g.add(k.mesh(M.plain()), plates([{ t: 'DORFTEICH BOHNSDORF\nEisfläche: Betreten auf eigene Gefahr.\nEnten: Füttern nicht nötig, sie sagen etwas anderes.', w: 1.7, h: 0.85, x, y: 1.5, z: z + 0.05, bg: '#ece6d4', col: '#2d3a2c', font: 600 }])); }

// ── The spy tunnel ──
export const TUNNEL = [7565.4, 12044.6]; const TU = [7562.6, 12042.9];
function tunnel(g) {
  const k = new Skin(0, 0), yaw = 0.95; k.at(0, 0, 0, yaw).box('#6a6f70', 0.1, 2.1, 0.1, -1.35, 0, 0).box('#6a6f70', 0.1, 2.1, 0.1, 1.35, 0, 0).box('#e8e3d6', 2.8, 1.35, 0.06, 0, 0.7, 0);
  k.at(-Math.sin(yaw) * 0.5, 0, -Math.cos(yaw) * 0.5, yaw + PI / 2);
  // three rings, two metres across, as a tunnel of steel plates is made: flanges inside, bolts, a floor of boards
  for (let r = 0; r < 3; r++) { const z = -3.2 - r * 1.15, n = 20; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, R = 1.02, m = (a + b) / 2, c = i % 5 === 0 ? '#5c4a40' : '#6d584b'; k.add(new THREE.BoxGeometry(R * 0.32, 0.05, 0.98).rotateZ(m + PI / 2), c, Math.cos(m) * R, 1.0 + Math.sin(m) * R, z); for (const s of [-0.47, 0.47]) k.add(new THREE.BoxGeometry(R * 0.3, 0.12, 0.05).rotateZ(m + PI / 2), '#57473d', Math.cos(m) * (R - 0.08), 1.0 + Math.sin(m) * (R - 0.08), z + s); } k.box('#8b7a60', 0.9, 0.06, 1.05, 0, 0.22, z); } 
  for (const s of [-0.62, 0.62]) for (let j = 0; j < 5; j++) k.add(new THREE.SphereGeometry(0.2, 8, 6).scale(1, 0.55, 1.5), '#a3957a', s, 0.42 + (j % 2) * 0.2, -2.9 - j * 0.55); k.bar('#26282a', [0.72, 1.35, -2.75], [0.72, 1.35, -5.95], 0.06).bar('#26282a', [0.76, 1.22, -2.75], [0.76, 1.22, -5.95], 0.06).box('#9c9585', 3.2, 0.1, 4.4, 0, -0.02, -4.35);
  k.at(); const b = plates([{ t: 'SPIONAGETUNNEL  ·  1955 – 1956', w: 2.7, h: 0.3, x: 0, y: 1.86, z: 0.04, bg: '#7a3a30', col: '#f0eadb' }, { t: 'Von Rudow unter der Schönefelder Chaussee hindurch:\nrund 450 Meter, um sowjetische Telefonkabel\nanzuzapfen. CIA und britischer Geheimdienst.\nIm April 1956 wurde er „entdeckt“.', w: 2.7, h: 0.98, x: 0, y: 1.2, z: 0.04, bg: '#e8e3d6', col: '#26282a', font: 500, a: 'left' }]); b.rotation.y = yaw; g.add(k.mesh(M.plain()), b);
}

// ── Sun and planets, 1 : 1 000 000 000 ──
const WAY = along([[7840.5, 12936.5], [7828, 12927], [7821, 12948], [7807, 12981], [7780, 13043], [7757, 13068], [7734, 13095], [7703, 13134]]);
/** name, millions of kilometres from the Sun = metres on the path, diameter in millimetres, colour, what stands on the little board. */
export const PLANETS = [['Merkur', 58, 4.9, '#9b938a', 'Merkur\n58 m  ·  4,9 mm'], ['Venus', 108, 12.1, '#e3cf9d', 'Venus\n108 m  ·  12,1 mm'], ['Erde', 150, 12.7, '#4f84b8', 'Erde\n150 m  ·  12,7 mm'], ['Mars', 228, 6.8, '#b5623e', 'Mars\n228 m  ·  6,8 mm']].map(p => { const q = WAY.at(p[1]); return { n: p[0], m: p[1], d: p[2] / 1000, col: p[3], t: p[4], x: q.x - q.dz * 2.1, z: q.z + q.dx * 2.1, px: q.x, pz: q.z, yaw: Math.atan2(q.dz, -q.dx) }; });
export const SUN = [7840.5, 12936.5];
function kosmos(g) {
  const k = new Skin(...SUN), c = new Skin(...SUN), s = new Skin(...SUN), L = []; k.cyl('#8d8a83', 0.75, 0.6, 0.4, 0, -0.1, 0, 24).cyl('#3d4448', 0.09, 0.07, 1.3, 0, 0.3, 0, 12); s.ball('#f2b23a', 0.695, 0, 2.2, 0, 32); L.push({ t: 'SONNE  ·  1 : 1 000 000 000\nDie Planeten hängen am Weg nach Süden.\nEin Schritt = eine Million Kilometer.', w: 1.7, h: 0.62, x: 0, y: 1.1, z: 0.95, bg: '#1f2a3c', col: '#f3dca0' }); for (const q of [-0.6, 0.6]) k.box('#3d4448', 0.05, 1.05, 0.05, q, 0, 0.9);
  for (const p of PLANETS) { const [x, z] = k.l(p.x, p.z), nx = Math.sin(p.yaw), nz = Math.cos(p.yaw); k.box('#3d4448', 0.1, 1.28, 0.1, x, -0.1, z).cyl('#3d4448', 0.13, 0.13, 0.04, x, 1.18, z, 16).bar('#c9c4b6', [x, 1.2, z], [x, 1.31, z], 0.004); c.ball('#dfe9ee', 0.115, x, 1.33, z, 16); s.ball(p.col, p.d / 2 * 1.02, x, 1.33, z, 12); if (p.n === 'Erde') s.ball('#c9c6be', 0.0018, x + 0.075, 1.335, z, 8); L.push({ t: p.t, w: 0.62, h: 0.3, x: x + nx * 0.065, y: 0.98, z: z + nz * 0.065, yaw: p.yaw, bg: '#1f2a3c', col: '#f3dca0' }); }
  g.add(k.mesh(M.plain()), s.mesh(M.glow(), false), c.mesh(M.clear(), false), plates(L, { night: 0.35 }));
}

// ── 12 December 1986, only to read ──
export const STONE86 = [10745.5, 14676.6];
function stele(g) { const k = new Skin(0, 0); k.box('#7b6a5c', 1.05, 1.7, 0.07, 0, -0.1, 0).box('#8f8779', 1.5, 0.16, 0.6, 0, -0.06, 0); const m = sign('12. Dezember 1986', 0.9, 0.16, { color: '#e9e2d4', night: 0.1 }); g.add(k.mesh(M.metal()), put(m, 0, 1.3, 0.045)); }

export const TOWN_MARKS = [
  { n: 'Altglienicker Wasserturm', x: WT[0], z: WT[1], yaw: 0, far: 3000, near: 34, make: turm }, { n: 'Pfarrkirche Altglienicke', x: PK[0], z: PK[1], yaw: 0, far: 1700, near: 42, make: pfarr }, { n: 'Dorfkirche Bohnsdorf', x: DK[0], z: DK[1], yaw: 0, far: 1400, near: 34, make: dorf },
  { n: 'Dorfteich Bohnsdorf', x: 9700, z: 13572, yaw: 0, far: 260, near: 14, make: anger }, { n: 'Gedenkort Spionagetunnel', x: TU[0], z: TU[1], yaw: 0, far: 420, near: 18, make: tunnel }, { n: 'Planetenweg', x: SUN[0], z: SUN[1], yaw: 0, far: 500, near: 16, make: kosmos }, { n: 'Gedenktafel 12. Dezember 1986', x: 10745.6, z: 14679, yaw: PI, far: 220, near: 12, make: stele },
];
