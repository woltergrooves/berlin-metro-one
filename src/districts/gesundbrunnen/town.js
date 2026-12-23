// Berlin Life — gesundbrunnen/town: Amtsgericht Wedding (Thoemer and Mönnich, 1901 to 1906, after the Albrechtsburg in Meissen) · St.-Pauls-Kirche (Schinkel, 1832 to 1835, bell tower
// of 1889/90) · Stephanuskirche (Adolf Bürckner, 1904) · two rows of the Siedlung Schillerpark (Bruno Taut, 1924 to 1930). Outlines from the map, heights from the survey.
import { M, Build, THREE } from '../kit.js';
import { Skin, Panes, brick, frame, rect, on, PI } from './lib.js';

/** A gable in steps in front of a roof: from A to B, n steps, every step with a small pinnacle. */
function steps(k, A, B, y, h, n, col, trim, d = 0.12, thick = 0.55) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); for (let i = 0; i < n; i++) { const w = L * (1 - i / n) + (i ? 0 : 0.3), [x, z, yaw] = on(A, B, L / 2, d - thick / 2), [X, Z] = k.l(x, z); k.box(col, w, h / n, thick, X, y + i * h / n, Z, yaw).box(trim, w + 0.25, 0.18, thick + 0.22, X, y + (i + 1) * h / n - 0.09, Z, yaw); for (const q of [-1, 1]) { const [a, b] = on(A, B, L / 2 + q * (w / 2 - 0.35), d - thick / 2), [p, r] = k.l(a, b); k.box(trim, 0.42, 1, 0.42, p, y + (i + 1) * h / n, r, yaw).spire(trim, 0.36, 0.9, p, y + (i + 1) * h / n + 1, r); } }
  return k;
}

// ── Amtsgericht Wedding ──
export const CF = frame([-2169.1, -3517], [-2108.8, -3575.6]), CO = CF.to(42, 6), COURT = CF.to(42, -13.5);
function gericht(g) {
  const [ox, oz] = CO, k = new Skin(ox, oz), r = new Skin(ox, oz), w = new Panes(ox, oz), S = '#d8cfbb', T = '#bdb39c', RED = '#7a3d31', H = 19.4, R = (a, b, c, d) => rect(CF, a, b, c, d);
  const row = (y, h, n = 2, arch = 0) => ({ y, h, w: n * 1.05, k: n, gap: 0.24, g: [2, 4], fr: 1, arch, sill: T }), plain = [row(1.5, 1.7), row(5, 2.7), row(9.7, 2.7), row(14.4, 2.6)], fine = [row(1.5, 1.7), row(5, 2.9, 2, 0.5), row(9.6, 3.1, 2, 0.6), row(14.4, 2.7, 2, 0.5)], o = { col: S, base: 1.1, baseCol: '#8f8a7d', bay: 4.2, rows: plain };
  const mass = (P, h, front) => { k.house(w, P, 0, h, { ...o, sides: (i, L, a, b) => { const c = CF.to(0, 0), v = ((a[0] + b[0]) / 2 - c[0]) * CF.s - ((a[1] + b[1]) / 2 - c[1]) * CF.c; return { rows: front && v < 6 ? fine : plain, bay: front && v < 6 ? 3.9 : 4.6 }; } }); for (const [y, q] of [[4.3, 0.12], [h - 0.5, 0.4]]) k.band(P, y, y > 9 ? 0.5 : 0.22, q, T); };
  mass(R(-4, 88, 0, 12.8), H, 1); mass(R(-17.5, -4, -9.9, 6), H + 1, 1); mass(R(88, 101.6, -9.9, 6.5), H + 1, 1); mass(R(26.3, 57.8, -2.5, 13.5), H + 1.2, 1); mass(R(-11.8, 6.4, 12, 34.5), H - 1.6, 0); mass(R(33, 50.9, 12, 26.7), H - 1, 0); mass(R(77.8, 95.1, 6, 25.8), H - 1.6, 0);
  r.roof(R(-4, 88, 0, 12.8), H, 9.6, { over: 0.6, col: RED, wall: S }).roof(R(-17.5, -4, -9.9, 6), H + 1, 10.4, { over: 0.3, col: RED, wall: S }).roof(R(88, 101.6, -9.9, 6.5), H + 1, 10.4, { over: 0.3, col: RED, wall: S }).roof(R(26.3, 57.8, -2.5, 13.5), H + 1.2, 11, { over: 0.4, hip: 3, col: RED, wall: S }).roof(R(-11.8, 6.4, 8, 34.5), H - 1.6, 9, { over: 0.4, col: RED, wall: S }).roof(R(33, 50.9, 8, 26.7), H - 1, 8.6, { over: 0.4, col: RED, wall: S }).roof(R(77.8, 95.1, 5, 25.8), H - 1.6, 9, { over: 0.4, col: RED, wall: S });
  // the middle: three tall pointed arches over the double stairs, large windows of the stair hall, the high stepped gable
  const C = R(36.4, 47.7, -5.9, 12); k.house(w, C, 0, 21.8, { ...o, sides: (i, L, a, b) => { const v = (a[0] + b[0] - 2 * CF.a[0]) / 2 * CF.s - (a[1] + b[1] - 2 * CF.a[1]) / 2 * CF.c; return v < -5 ? { n: 3, base: 1.1, rows: [{ y: 2.6, h: 4, w: 2.5, g: [2, 1], fr: 3, arch: 1.1, sill: T, lit: 0.6 }, { y: 8.4, h: 8.2, w: 2.5, g: [4, 9], fr: 1, arch: 1.2, sill: T, lit: 2 }, { y: 18, h: 1.9, w: 1.7, g: [2, 2], fr: 1, sill: T }] } : null; } }); r.roof(C, 21.8, 9, { over: 0.2, col: RED, wall: S });
  const P = (u, v) => { const [x, z] = CF.to(u, v); return [x, z]; }; steps(k, P(36.4, -5.9), P(47.7, -5.9), 21.8, 10, 6, S, T); steps(k, P(-17.5, -9.9), P(-4, -9.9), H + 1, 11, 6, S, T); steps(k, P(88, -9.9), P(101.6, -9.9), H + 1, 11, 6, S, T); for (const u of [30, 54]) steps(k, P(u - 3, -2.5), P(u + 3, -2.5), H + 1.2, 6, 4, S, T); for (const u of [9, 18, 66, 76]) { steps(k, P(u - 2.6, 0), P(u + 2.6, 0), H, 5.4, 4, S, T); r.roof(R(u - 2.4, u + 2.4, 0, 6.4), H, 5, { over: 0, col: RED, wall: S }); }
  const L = (u, v) => k.l(...CF.to(u, v)), Y = CF.yaw; for (const u of [35.9, 40.2, 43.9, 48.2]) { const [x, z] = L(u, -6.25); k.box(T, 0.8, 19.5, 0.9, x, 0, z, Y).box(T, 0.5, 3, 0.5, x, 19.5, z, Y).spire(T, 0.5, 2, x, 22.5, z); } for (const [u, v] of [[26.3, -2.5], [57.8, -2.5], [-17.5, -9.9], [-4, -9.9], [88, -9.9], [101.6, -9.9]]) { const [x, z] = L(u, v); k.cyl(S, 1.15, 1.15, H + 3.5, x, 0, z, 8).cyl(T, 1.4, 1.4, 0.4, x, H + 3.4, z, 8); r.spire('#5f6a62', 1.5, 5.2, x, H + 3.8, z, 8); }
  { const [x, z] = L(42, 5.5); k.cyl(S, 1.5, 1.5, 4, x, 29.5, z, 8); r.spire('#5f6a62', 1.9, 8, x, 33.5, z, 8); }
  for (let i = 0; i < 8; i++) { const [x, z] = L(42, -7.2 - i * 0.36); k.box('#a8a192', 9 + i * 0.3, 1.28 - i * 0.16, 0.38, x, 0, z, Y); } for (const q of [-1, 1]) { const [x, z] = L(42 + q * 5.6, -8.3); k.box(T, 0.7, 1.9, 4.2, x, 0, z, Y).ball(T, 0.42, x, 2.3, z, 12); }
  g.add(k.mesh(M.stone())); g.add(r.mesh(brick())); g.add(w.mesh());
}

// ── St. Paul ──
export const PF = frame([-1787.5, -3693.5], [-1797.8, -3704.3]), PO = PF.to(7.45, 15), PAUL = PF.to(7.45, -5);
function paul(g) {
  const [ox, oz] = PO, k = new Skin(ox, oz), r = new Skin(ox, oz), w = new Panes(ox, oz), S = '#e3d7ba', T = '#efe6d0', H = 12.4, R = rect(PF, 0, 14.9, 0, 30.8), L = (u, v) => k.l(...PF.to(u, v)), Y = PF.yaw;
  k.house(w, R, 0, H, { col: S, base: 1.2, baseCol: '#a79c86', sides: (i, l, a, b) => { const v = (a[0] + b[0] - 2 * PF.a[0]) / 2 * PF.s - (a[1] + b[1] - 2 * PF.a[1]) / 2 * PF.c; return l < 20 ? (v < 5 ? { n: 3, rows: [{ y: 2, h: 3, w: 1.6, g: [2, 3], fr: 1, sill: T, skip: q => q === 1 }, { y: 6.7, h: 3.4, w: 1.6, g: [2, 4], fr: 1, sill: T }], pil: { w: 1, d: 0.3, col: T, y0: 1.2, y1: 11.1, cap: T } } : null) : { n: 7, rows: [{ y: 2.1, h: 2.2, w: 1.7, g: [2, 2], fr: 1, sill: T }, { y: 6.1, h: 4, w: 1.7, g: [2, 4], fr: 1, sill: T }], pil: { w: 1, d: 0.3, col: T, y0: 1.2, y1: 11.1, cap: T } }; } });
  for (const [y, h, d] of [[1.2, 0.2, 0.36], [5.2, 0.24, 0.14], [11.1, 0.32, 0.4], [11.7, 0.7, 0.62]]) k.band(R, y, h, d, T); r.roof(rect(PF, 0, 14.9, 0, 30.8), H, 3.7, { over: 0.75, col: '#7b6a5e', wall: S });
  // leaves on the capitals, dentils, the raking edge of the gable
  for (let i = 0; i <= 3; i++) { const u = Math.max(0.5, Math.min(14.4, i * 14.9 / 3)); for (let j = 0; j < 5; j++) { const [x, z] = L(u - 0.42 + j * 0.21, -0.42); k.box(T, 0.13, 0.7, 0.16, x, 10.15, z, Y); } } for (let i = 0; i < 36; i++) { const [x, z] = L(0.2 + i * 0.415, -0.5); k.box(T, 0.2, 0.2, 0.3, x, 11.45, z, Y); } { const [x, z] = L(7.45, -0.62); for (const q of [-1, 1]) { const c = Math.cos(Y), s = Math.sin(Y), a = [x + q * 8.3 * c, H + 0.05, z - q * 8.3 * s]; k.bar(T, a, [x, H + 4, z], 0.42, 0.5); } }
  // the door, up four steps
  const [dx, dz] = L(7.45, -0.18); k.box(T, 3.4, 5.2, 0.36, dx, 1, dz, Y).box(T, 4, 0.4, 0.8, dx, 6.1, dz, Y); { const [x, z] = L(7.45, -0.4); k.box('#4d3a2a', 2.3, 4.2, 0.1, x, 1.2, z, Y).box('#33261b', 0.08, 4.2, 0.13, x, 1.2, z, Y); for (const y of [1.6, 3, 4.4]) for (const q of [-0.58, 0.58]) { const [a, b] = L(7.45 - q, -0.46); k.box('#5f4934', 0.8, 1, 0.05, a, y, b, Y); } for (let i = 0; i < 4; i++) { const [a, b] = L(7.45, -0.7 - i * 0.36); k.box('#a79c86', 4.6 + i * 0.5, 1.2 - i * 0.3, 0.38, a, 0, b, Y); } }
  // the apse and the bell tower of 1890 behind it
  { const [x, z] = L(7.45, 30.6); k.cyl(S, 5.4, 5.4, 10.6, x, 0, z, 24).cyl(T, 5.8, 5.8, 0.6, x, 10.4, z, 24); r.spire('#7b6a5e', 5.9, 2.4, x, 11, z, 24); } { const a = [-1820.6, -3695.9], b = [-1816.6, -3691.7], c = [-1820.9, -3687.6], d = [-1824.9, -3691.8], Q = [a, b, c, d], [x, z] = k.l(-1820.75, -3691.75); k.house(w, Q, 0, 28.6, { col: S, base: 1.2, baseCol: '#a79c86', n: 1, rows: [{ y: 4, h: 2.2, w: 0.9, g: [1, 3], fr: 1, sill: T }, { y: 12, h: 2.4, w: 0.9, g: [1, 3], fr: 1, sill: T }, { y: 21.5, h: 4.8, w: 3, k: 2, gap: 0.5, g: [1, 8], fr: 0, arch: 0.7, sill: T, lit: 0 }] }); for (const [y, h, e] of [[9, 0.3, 0.16], [19.2, 0.4, 0.24], [27.8, 0.8, 0.5]]) k.band(Q, y, h, e, T); r.spire('#6a7a70', 4.7, 5, x, 28.6, z, 4, Y + PI / 4 + 0.01); k.box('#c8a24a', 0.09, 1.7, 0.09, x, 33.4, z).box('#c8a24a', 0.9, 0.09, 0.09, x, 34.4, z, Y); const [e, f] = k.l(-1817.3, -3688); k.box(S, 5.9, 7.3, 3.4, e, 0, f, Y); }
  g.add(k.mesh(M.stone())); g.add(r.mesh(brick())); g.add(w.mesh());
}

// ── Stephanuskirche: the tower on the corner of Soldiner Straße ──
export const TF = frame([-1363.6, -4413.9], [-1367.9, -4404.1]), TO = TF.to(0, 14), STEPH = TF.to(-2.5, -5);
function stephanus(g) {
  const [ox, oz] = TO, k = new Skin(ox, oz), r = new Skin(ox, oz), s = new Build(), w = new Panes(ox, oz), B = '#9c4a36', D = '#7b3a2c', T = '#d2c5a8', SL = '#4c5a5a', Y = TF.yaw, L = (u, v) => k.l(...TF.to(u, v)), R = (a, b, c, d) => rect(TF, a, b, c, d);
  const goth = (y, h, w1, n = 2) => ({ y, h, w: w1, k: n, gap: 0.3, g: [1, 6], fr: 0, arch: 0.9, sill: T, lit: 0.7 });
  k.house(w, R(-13.5, 8.8, 1.5, 34), 0, 15, { col: B, base: 1, baseCol: D, bay: 5.6, deep: 0.4, rows: [goth(2.6, 2.6, 2.4), goth(7.2, 5.6, 2.8)], pil: { w: 0.9, d: 0.7, col: D, y1: 13 }, sides: (i, l, a, b) => { const v = (a[0] + b[0] - 2 * TF.a[0]) / 2 * TF.s - (a[1] + b[1] - 2 * TF.a[1]) / 2 * TF.c; return v < 6 ? { n: 3, rows: [{ y: 0.4, h: 5, w: 3, g: [2, 1], fr: 3, arch: 1.3, sill: T, lit: 0, skip: q => q !== 1 }], pil: null } : null; } });
  k.house(w, R(-18.8, 11.5, 14, 28), 0, 15, { col: B, base: 1, baseCol: D, n: 2, deep: 0.4, rows: [goth(2.6, 2.6, 2.4), goth(7, 6.4, 3.4, 3)], pil: { w: 1, d: 0.6, col: D, y1: 14 } }); for (const P of [R(-13.5, 8.8, 1.5, 34), R(-18.8, 11.5, 14, 28)]) { k.band(P, 6.3, 0.3, 0.14, T); k.band(P, 14.4, 0.6, 0.35, T); }
  r.roof(R(-13.5, 8.8, 1.5, 34), 15, 13.5, { over: 0.5, col: '#8c4433', wall: B }).roof(R(-18.8, 11.5, 14, 28), 15, 12.4, { over: 0.4, col: '#8c4433', wall: B });
  { const [x, z] = L(-3, 34); k.cyl(B, 6.4, 6.4, 13, x, 0, z, 10).cyl(T, 6.8, 6.8, 0.5, x, 12.6, z, 10); r.spire('#8c4433', 7, 8, x, 13.1, z, 10); }
  // the front beside the tower: rose window, blind arches in the gable
  { const c = TF.to(-2.4, 1.38), [x, z] = k.l(...c), o = (h, a, b, t, col) => { const G = ring(a, b, t); G.rotateY(Y); s.add(G, col, x, h, z); }; o(10.3, 2.5, 0.28, 30, T); o(10.3, 1.2, 0.16, 20, T); s.add(disc(2.45, Y), '#1e272b', x + Math.sin(Y) * 0.04, 10.3, z + Math.cos(Y) * 0.04); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; s.bar(T, [x + Math.cos(a) * 1.2 * Math.cos(Y), 10.3 + Math.sin(a) * 1.2, z - Math.cos(a) * 1.2 * Math.sin(Y)], [x + Math.cos(a) * 2.4 * Math.cos(Y), 10.3 + Math.sin(a) * 2.4, z - Math.cos(a) * 2.4 * Math.sin(Y)], 0.14, 0.2); } for (let i = -3; i <= 3; i++) { const [a, b] = L(-2.4 + i * 2, 1.35), h = 7.6 - Math.abs(i) * 1.9; if (h > 1) k.box(T, 0.7, h, 0.16, a, 16.4, b, Y); } }
  const Q = R(0, 10.7, 0, 10.7), H = 46; k.house(w, Q, 0, H, { col: B, base: 1.4, baseCol: D, n: 2, deep: 0.5, rows: [goth(4, 4, 1.5, 1), goth(13, 4.6, 1.5, 1), goth(22.5, 5, 1.6, 1), goth(33.5, 9.4, 2.9, 2)] }); for (const [y, h, d] of [[10.4, 0.4, 0.2], [20.4, 0.5, 0.24], [31.4, 0.7, 0.34], [45.2, 0.8, 0.45]]) k.band(Q, y, h, d, T);
  for (const [u, v] of [[0, 0], [10.7, 0], [10.7, 10.7], [0, 10.7]]) { const [x, z] = L(u, v); k.box(D, 2, 20.4, 2, x, 0, z, Y).box(B, 1.6, 26, 1.6, x, 20.4, z, Y).box(T, 1.9, 0.4, 1.9, x, 46.2, z, Y); r.spire(SL, 1.35, 6.4, x, 46.6, z, 4, Y + PI / 4); }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const A = Q[a], E = Q[b], m = on(A, E, 5.35, 0.1), [x, z] = k.l(m[0], m[1]); k.prism(B, [[-4.4, 0], [4.4, 0], [0, 8.6]], 0.5, 0, 0, 0).g.at(-1).rotateY(m[2]).translate(x, H, z); k.box(T, 0.5, 5, 0.6, x, H + 0.6, z, m[2]); }
  { const [x, z] = L(5.35, 5.35); r.spire(SL, 6.4, 32, x, H + 0.4, z, 8); s.box('#c8a24a', 0.14, 2.8, 0.14, x, 78, z).box('#c8a24a', 1.5, 0.14, 0.14, x, 79.6, z, Y); }
  for (let i = 0; i < 4; i++) { const [x, z] = L(-2.4, 0.9 - i * 0.4); k.box('#8f887c', 5 + i * 0.5, 0.6 - i * 0.15, 0.42, x, 0, z, Y); }
  g.add(k.mesh(brick())); g.add(r.mesh(brick())); g.add(s.mesh(M.stone())); g.add(w.mesh());
}

// ── Siedlung Schillerpark: flat roofs in red brick, white stripes, loggias between brick posts ──
export const SP = [-3922, -4646], TAUT = [-3921, -4641];
function schiller(g) {
  const [ox, oz] = SP, k = new Skin(ox, oz), p = new Skin(ox, oz), w = new Panes(ox, oz), B = '#a04c39', D = '#7d3a2d', W = '#ece6d8', dx = 0.69, dz = -0.724;
  for (const [cx, cz, hl, hd, n, side] of [[-3901.8, -4630.9, 36.6, 5.9, 4, 1], [-3944.4, -4660.4, 27.8, 5.65, 3, -1]]) {
    const P = (u, v) => [cx + dx * u - dz * v, cz + dz * u + dx * v], Q = [P(-hl, hd), P(hl, hd), P(hl, -hd), P(-hl, -hd)], H = 12.4, U = 2 * hl / n;
    k.house(w, Q, 0, H, { col: B, base: 0.7, baseCol: D, deep: 0.16, sides: (i, L, a, b) => { if (L < 20) return { n: 2, rows: [{ y: 1.6, h: 1.4, w: 1.5, g: [2, 1], fr: 1, sill: W }, { y: 4.5, h: 1.4, w: 1.5, g: [2, 1], fr: 1, sill: W }, { y: 7.4, h: 1.4, w: 1.5, g: [2, 1], fr: 1, sill: W }] }; const f = [1.6, 4.5, 7.4].map(y => ({ y, h: 1.5, w: 1.7, g: [2, 1], fr: 1, sill: W, skip: q => q % 5 === 2 })); void a; void b; return { n: n * 5, rows: [...f, { y: 10.5, h: 0.75, w: 1.5, g: [3, 1], fr: 1, sill: W }] }; } });
    for (const [y, h, d, c] of [[10, 0.22, 0.1, W], [11.55, 0.16, 0.1, W], [12.2, 0.28, 0.2, D]]) k.band(Q, y, h, d, c); k.cap(Q, H, '#6b6864');
    // street side: stair towers with doors · garden side: loggias, three storeys, held by posts of brick
    for (let i = 0; i < n; i++) for (const s of [1, -1]) { const u = -hl + (i + 0.5) * U, yaw = Math.atan2(-dz * s, dx * s), at = (q, o) => k.l(...P(u + q, s * (hd + o))); if (s === side) { let [x, z] = at(0, 0.3); k.box(B, 2.9, 13, 0.7, x, 0, z, yaw); [x, z] = at(0, 0.7); for (let j = 0; j < 3; j++) w.add(x + ox, 4.3 + j * 2.9, z + oz, yaw, 1.1, 1.9, [1, 4], 1, 1.6); p.box('#3b5c86', 1.15, 2.2, 0.1, x, 0.35, z, yaw).box(W, 1.6, 0.12, 0.16, x, 2.6, z, yaw); [x, z] = at(0, 1.1); p.box(W, 2.4, 0.16, 1.6, x, 2.8, z, yaw).box('#8b857a', 2, 0.32, 1, x, 0, z, yaw); }
      else for (const q of [-3.7, 3.7]) { for (const e of [-1.9, 1.9]) { const [x, z] = at(q + e, 0.75); k.box(B, 0.5, 10.6, 1.5, x, 0, z, yaw).box(W, 0.62, 0.16, 1.62, x, 10.6, z, yaw); } for (let j = 0; j < 3; j++) { const y = 0.9 + j * 2.9, [x, z] = at(q, 0.75), [a, b] = at(q, 1.42), [c, d] = at(q, 0.03); p.box(W, 3.4, 0.18, 1.4, x, y, z, yaw).box(j % 2 ? W : '#d8cfba', 3.4, 0.85, 0.1, a, y + 0.18, b, yaw).box('#2f4a6d', 3.3, 2.4, 0.05, c, y + 0.2, d, yaw); } } }
  }
  g.add(k.mesh(brick())); g.add(p.mesh(M.plain())); g.add(w.mesh());
}
const disc = (r, ry) => new THREE.CircleGeometry(r, 28).rotateY(ry), ring = (R, r, n) => new THREE.TorusGeometry(R, r, 8, n);

export const TOWN_MARKS = [
  { n: 'Amtsgericht Wedding', x: CO[0], z: CO[1], yaw: 0, far: 1700, near: 70, make: gericht },
  { n: 'St.-Pauls-Kirche', x: PO[0], z: PO[1], yaw: 0, far: 1100, near: 34, make: paul },
  { n: 'Stephanuskirche', x: TO[0], z: TO[1], yaw: 0, far: 2800, near: 36, make: stephanus },
  { n: 'Siedlung Schillerpark', x: SP[0], z: SP[1], yaw: 0, far: 800, near: 48, make: schiller },
];
