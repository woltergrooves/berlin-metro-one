// Berlin Life — gesundbrunnen/bad: Bibliothek am Luisenbad (the old amusement house of the spa with its vestibule, and the low half-round reading room of 1995 behind it) ·
// Swinemünder Brücke, the "Millionenbrücke" of 1902 to 1905, steel lattice girders between roadway and pavement · the paddock of the children's farm on the old border strip.
import { M, Build, sign } from '../kit.js';
import { Skin, Panes, brick, frame, rect, on, at, rnd, PI, TAU } from './lib.js';

// ── Bibliothek am Luisenbad ──
export const LF = frame([-1877.1, -3863.2], [-1886.6, -3840.8]), LO = [-1871, -3851], LIB = LF.to(12.2, -2.2), LIB_YAW = Math.atan2(-LF.s, LF.c);
/** The half-round reading room, from the south end round to the north end. */
const ARC = [[-1866.6, -3839.4], [-1861.9, -3838], [-1859.3, -3839.6], [-1856.6, -3841.8], [-1854.3, -3844.3], [-1852.3, -3847.3], [-1850.8, -3850.6], [-1849.7, -3854.5], [-1849.2, -3859.5], [-1850.1, -3864.7], [-1851.5, -3868.3], [-1853.7, -3872.1], [-1858.4, -3875.2], [-1863.7, -3877.6], [-1866.2, -3877.3], [-1870.5, -3866.5], [-1871, -3848]];
function luisenbad(g) {
  const [ox, oz] = LO, k = new Skin(ox, oz), p = new Skin(ox, oz), w = new Panes(ox, oz), Y0 = '#c9a56c', RED = '#a1523c', T = '#dccfae', L = (u, v) => k.l(...LF.to(u, v)), Y = LF.yaw, R = (a, b, c, d) => rect(LF, a, b, c, d), H = 14;
  const O = R(0, 24.3, 0, 11.5), tall = { y: 5.4, h: 4.4, w: 1.7, g: [2, 4], fr: 1, arch: 0.85, sill: T };
  k.house(w, O, 0, H, { col: Y0, base: 1, baseCol: '#8b8272', deep: 0.35, sides: (i, l, a, b) => { const v = (a[0] + b[0] - 2 * LF.a[0]) / 2 * LF.s - (a[1] + b[1] - 2 * LF.a[1]) / 2 * LF.c; return v < 1 ? { n: 7, rows: [{ y: 1.4, h: 2.6, w: 1.6, g: [2, 2], fr: 1, arch: 0.5, sill: T, skip: q => q === 3 }, tall, { y: 11.2, h: 1.5, w: 1.5, g: [2, 1], fr: 1, sill: T, k: 1 }], pil: { w: 0.55, d: 0.24, col: RED, y0: 1, y1: 13, cap: T } } : { bay: 3.6, rows: [{ y: 1.4, h: 2.4, w: 1.4, g: [2, 2], fr: 1, sill: T }, { ...tall, w: 1.4 }, { y: 11.2, h: 1.5, w: 1.3, g: [2, 1], fr: 1, sill: T }] }; } });
  for (const [y, h, d, c] of [[4.5, 0.4, 0.3, T], [4.95, 0.14, 0.06, RED], [10.3, 0.35, 0.26, T], [10.7, 0.14, 0.06, RED], [13, 0.4, 0.3, T], [13.4, 0.6, 0.55, T]]) k.band(O, y, h, d, c); for (const y of [2.1, 2.9, 3.7, 6.3, 7.3, 8.3, 9.3]) k.band(O, y, 0.12, 0.02, RED);
  k.cap(O, H, '#55585a'); const S = k.slope(O, H, 2.6, 1.7, '#4e5659'); k.cap(S, H + 2.6, '#5d6164');
  // the middle bay: porch with columns, balcony, a high gable with the year
  { const [x, z] = L(12.15, -0.3); k.box(Y0, 5.2, 15.4, 0.7, x, 0, z, Y).box(T, 5.6, 0.4, 1, x, 13.4, z, Y).box(T, 5.5, 0.35, 0.9, x, 15.4, z, Y); k.prism(T, [[-2.7, 0], [2.7, 0], [0, 2.1]], 0.6, 0, 0, 0).g.at(-1).translate(0, 0, -0.3).rotateY(Y).translate(x, 15.75, z); const [a, b] = L(12.15, -0.68); w.add(a + ox, 7.7, b + oz, Y, 2.6, 4.4, [4, 4], 1, 2); p.box(T, 3.1, 0.25, 0.2, a, 5.2, b, Y).box(T, 0.3, 4.9, 0.24, ...lift(L(12.15 - 1.5, -0.72), 5.4), Y).box(T, 0.3, 4.9, 0.24, ...lift(L(12.15 + 1.5, -0.72), 5.4), Y).box(T, 3.5, 0.4, 0.34, a, 10.1, b, Y); g.add(at(sign('1888', 1.5, 0.6, { color: '#7a3b2a', day: 0.05, night: 0.1, font: '700 {s}px Georgia, serif' }), ox, oz, on(LF.a, LF.to(24.3, 0), 12.15, 0.72), 14.4)); }
  { const [x, z] = L(12.15, -1.5); p.box(T, 4.6, 0.35, 2.4, x, 4.1, z, Y).box('#4a4f50', 4.6, 0.8, 0.06, ...lift(L(12.15, -2.66), 4.5), Y); for (const q of [-1.9, 1.9]) { const [a, b] = L(12.15 + q, -2.35); p.cyl(T, 0.24, 0.2, 3.7, a, 0.4, b, 14).box(T, 0.62, 0.4, 0.62, a, 0, b, Y).box(T, 0.6, 0.2, 0.6, a, 3.95, b, Y); } const [a, b] = L(12.15, -0.7); p.box('#2f4238', 2.1, 3, 0.1, a, 0.2, b, Y).box('#1f2c26', 0.08, 3, 0.14, a, 0.2, b, Y); for (const q of [-0.52, 0.52]) w.add(...(([x, z]) => [x + ox, 1.9, z + oz])(L(12.15 + q, -0.78)), Y, 0.7, 1.7, [1, 3], 2, 2); }
  g.add(at(sign('BIBLIOTHEK AM LUISENBAD', 9, 0.42, { color: '#5b2f22', day: 0.06, night: 0.5, font: '700 {s}px Georgia, serif' }), ox, oz, on(LF.a, LF.to(24.3, 0), 5.6, 0.6), 10.42));
  // wings north and south
  for (const q of [R(-8, 0, 1.5, 11.3), R(24.3, 38.8, 4.1, 10.9)]) { k.house(w, q, 0, 12.2, { col: Y0, base: 1, baseCol: '#8b8272', bay: 3.6, rows: [{ y: 1.4, h: 2.3, w: 1.4, g: [2, 2], fr: 1, sill: T }, { y: 5.2, h: 2.4, w: 1.4, g: [2, 2], fr: 1, sill: T }, { y: 8.8, h: 2.1, w: 1.4, g: [2, 2], fr: 1, sill: T }] }); for (const [y, h, d, c] of [[4.4, 0.3, 0.12, RED], [8.2, 0.3, 0.12, RED], [11.7, 0.5, 0.35, T]]) k.band(q, y, h, d, c); k.cap(q, 12.2, '#5d6164'); }
  // the reading room: a white wall, a ribbon of glass under a thin flat roof, the garden sunk in front of it
  p.house(w, ARC, 0, 5.6, { col: '#e6e2d6', sides: (i, l) => (l > 12 || l < 1 ? null : { bay: 2.3, deep: 0.14, rows: [{ y: 1, h: 3.9, w: 2.1, g: [2, 2], fr: 0, lit: 1.6 }] }) }); p.band(ARC, 5.5, 0.32, 0.9, '#8f9694'); p.cap(ARC, 5.86, '#7d8480'); const IN = ARC.map(([x, z]) => [x + (-1864 - x) * 0.45, z + (-3857 - z) * 0.45]); p.house(w, IN, 5.8, 7.5, { col: '#8f9694', bay: 2, rows: [{ y: 0.25, h: 1.1, w: 1.8, g: [2, 1], fr: 0 }] }); p.cap(IN, 7.5, '#7d8480');
  g.add(k.mesh(brick())); g.add(p.mesh(M.stone())); g.add(w.mesh());
}
const lift = ([x, z], y) => [x, y, z];

// ── Swinemünder Brücke: u along the bridge from north to south, o across it (west is plus) ──
const BL = 226.7, BD = [0.4945, 0.869]; export const SW = [-1016.5 + BD[0] * BL / 2, -3376 + BD[1] * BL / 2], GIRD = [-5.3, 6.4], bridge = (u, o) => [SW[0] + BD[0] * u - BD[1] * o, SW[1] + BD[1] * u + BD[0] * o], SPAN = bridge(0, 8.2);
const PIER = 41, top = u => { const a = Math.abs(u); if (a < PIER) return 3 + 5.6 * (a / PIER) ** 2; if (a < PIER + 40) return 1.7 + 6.9 * (1 - (a - PIER) / 40) ** 1.9; return 1.7; };
function millionen(g) {
  const k = new Build(), m = new Build(), l = new Build(), C = '#6f8a83', D = '#58716b', ST = '#d0c4a8', half = 111, N = 74, st = half * 2 / N, yaw = Math.atan2(-BD[1], BD[0]), P = (u, y, o) => [BD[0] * u - BD[1] * o, y, BD[1] * u + BD[0] * o], X = (u, o) => { const q = P(u, 0, o); return [q[0], q[2]]; }, B = (kit, c, w, h, d, u, y, o) => { const [x, z] = X(u, o); kit.box(c, w, h, d, x, y, z, yaw); };
  for (const o of GIRD) {
    for (let i = 0; i < N; i++) { const a = -half + i * st, b = a + st, ya = top(a), yb = top(b); k.bar(C, P(a, ya, o), P(b, yb, o), 0.42, 0.42); k.bar(D, P(a, 0.1, o), P(a, ya, o), 0.2, 0.2); if (Math.max(ya, yb) > 1.9) { const up = (a + st / 2 < 0) === (Math.abs(a + st / 2) > PIER); k.bar(D, up ? P(a, 0.3, o) : P(a, ya, o), up ? P(b, yb, o) : P(b, 0.3, o), 0.15, 0.15); if (Math.max(ya, yb) > 5) k.bar(D, up ? P(a, ya, o) : P(a, 0.3, o), up ? P(b, 0.3, o) : P(b, yb, o), 0.12, 0.12); } } B(k, C, half * 2, 0.55, 0.42, 0, 0, o);
    for (const s of [-1, 1]) { B(k, C, 1.3, 9.4, 0.8, s * PIER, 0, o); B(k, D, 1.7, 0.3, 1.2, s * PIER, 9.4, o); B(k, D, 1.6, 1.1, 1.1, s * PIER, 0, o); const [x, z] = X(s * PIER, o); k.cyl(D, 0.12, 0.08, 1.7, x, 9.7, z, 8).ball('#c8a24a', 0.26, x, 11.5, z, 10); for (const y of [2.6, 5, 7.4]) B(k, '#86a098', 1.5, 0.16, 1, s * PIER, y, o); }
  }
  for (const s of [-1, 1]) { const [a, b] = GIRD; k.bar(C, P(s * PIER, 8.7, a), P(s * PIER, 8.7, b), 0.5, 0.4).bar(D, P(s * PIER, 7.5, a), P(s * PIER, 7.5, b), 0.24, 0.24); for (let i = 0; i < 7; i++) { const t = a + (b - a) * i / 7, e = a + (b - a) * (i + 1) / 7; k.bar(D, P(s * PIER, i % 2 ? 7.5 : 8.7, t), P(s * PIER, i % 2 ? 8.7 : 7.5, e), 0.12, 0.12); } }
  // pavement railings with lamps, stone posts at the ends
  for (const [o, q] of [[-9.1, -1], [10.1, 1]]) { for (let i = 0; i <= 148; i++) { const [x, z] = X(-half + i * 1.5, o); k.box(D, 0.05, 1.1, 0.05, x, 0.05, z, yaw); } for (const y of [0.2, 0.65, 1.12]) B(k, C, half * 2, 0.07, 0.08, 0, y, o); for (let i = 0; i < 9; i++) { const u = -96 + i * 24, a = P(u, 0, o); k.cyl(D, 0.1, 0.07, 4.9, a[0], 0, a[2], 8); k.bar(D, P(u, 4.8, o), P(u, 5.1, o - q * 1), 0.06); const e = P(u, 4.92, o - q); l.ball('#ffe2ac', 0.2, e[0], e[1], e[2], 10); } }
  for (const s of [-1, 1]) for (const o of [-9.6, GIRD[0], GIRD[1], 10.6]) { const [x, z] = X(s * (half + 1.6), o), big = Math.abs(o) > 7; m.box(ST, big ? 1.7 : 1.1, big ? 2.6 : 2, big ? 1.7 : 1, x, -0.5, z, yaw).box('#e0d6be', big ? 2 : 1.35, 0.28, big ? 2 : 1.25, x, big ? 2.1 : 1.5, z, yaw); if (big) { m.box(ST, 1.05, 2.5, 1.05, x, 2.38, z, yaw).box('#e0d6be', 1.35, 0.22, 1.35, x, 4.88, z, yaw); m.spire('#e0d6be', 0.9, 0.7, x, 5.1, z, 4, PI / 4 + yaw); l.ball('#ffe2ac', 0.26, x, 6, z, 12); } }
  g.add(k.mesh(M.metal())); g.add(m.mesh(M.stone())); g.add(l.mesh(M.glow(), false));
}

// ── The paddock of the children's farm ──
export const FARM = [-1181, -5526], PADDOCK = [-1191.5, -5536.5, -1170.5, -5515.5], FGATE = [-1193.8, -5526];
function hof(g) {
  const k = new Build(), r = new Build(), W = '#8b6b49', W2 = '#a5835a', [x0, z0, x1, z1] = [-10.5, -10.5, 10.5, 10.5]; r.box('#a38c68', 21, 0.05, 21, 0, 0, 0).box('#8f7a59', 7, 0.07, 8, 5, 0, -5).box('#93a45c', 9, 0.07, 9, -4.5, 0, 4.5);
  for (let i = 0; i <= 10; i++) { const t = x0 + i * 2.1; for (const [a, b] of [[t, z0], [t, z1], [x0, t], [x1, t]]) k.cyl(W, 0.08, 0.07, 1.25, a, 0, b, 7); } for (const y of [0.42, 0.82, 1.16]) { for (const b of [z0, z1]) k.box(W2, 21, 0.11, 0.05, 0, y, b); for (const a of [x0, x1]) k.box(W2, 0.05, 0.11, 21, a, y, 0); } k.box('#4d7f9c', 0.09, 1.1, 1.7, x0, 0.12, 0);
  // the stable, half open to the south, hay in it, a hen house on legs, trough, beehives, a wheelbarrow, the clay oven outside the fence
  for (const [a, b] of [[2.2, -9.8], [9.8, -9.8], [2.2, -5.2], [9.8, -5.2], [6, -9.8], [6, -5.2]]) k.box(W, 0.2, b < -7 ? 2.5 : 3.1, 0.2, a, 0, b); k.box('#7d5c3d', 7.8, 2.5, 0.1, 6, 0, -9.85); for (const a of [2.2, 9.8]) k.box('#7d5c3d', 0.1, 2.3, 4.6, a, 0, -7.5); { const q = new Build(); q.box('#6b4a35', 8.6, 0.12, 5.6, 0, 0, 0); const o = q.g[0]; o.rotateX(-0.13); o.translate(6, 2.85, -7.5); k.g.push(o); } for (let i = 0; i < 7; i++) r.box(i % 2 ? '#c9ab5c' : '#b99a4e', 1, 0.45, 0.6, 3.2 + (i % 4) * 1.06, (i / 4 | 0) * 0.45, -9.2, rnd(i) * 0.1);
  k.box('#b5553c', 1.7, 1.1, 1.3, -8, 0.6, -8).gable('#5b5148', 2.1, 0.6, 1.8, -8, 1.7, -8); for (const a of [-0.7, 0.7]) for (const b of [-0.5, 0.5]) k.box(W, 0.1, 0.6, 0.1, -8 + a, 0, -8 + b); { k.bar(W2, [-7.2, 0.6, -7.2], [-6.2, 0.05, -6.2], 0.35, 0.05); } r.box('#7e8688', 1.9, 0.45, 0.6, -1.5, 0.1, -9.2).box('#4f6d79', 1.7, 0.02, 0.45, -1.5, 0.5, -9.2); r.box('#c0452f', 0.7, 0.35, 1, -9, 0.35, 2.2).cyl('#2d2d2d', 0.2, 0.2, 0.08, -9, 0, 3, 12);
  r.lathe('#b9845c', [[1.05, 0], [1.05, 0.5], [0.95, 1], [0.6, 1.4], [0.02, 1.55]], -14.5, 0.55, -6, 18).box('#8b7d6a', 2.6, 0.6, 2.6, -14.5, 0, -6).box('#2a211c', 0.05, 0.45, 0.6, -13.42, 0.75, -6);
  g.add(k.mesh(M.stone())); g.add(r.mesh(M.stone())); g.add(at(sign('KINDERBAUERNHOF', 3.4, 0.42, { color: '#fff4d2', bg: '#5a7f3f', day: 0.1, night: 0.2 }), 0, 0, [x0 - 0.12, -4.4, -PI / 2], 1.75)); for (const z of [-5.9, -2.9]) void z;
}
export const BAD_MARKS = [
  { n: 'Bibliothek am Luisenbad', x: LO[0], z: LO[1], yaw: 0, far: 700, near: 34, make: luisenbad },
  { n: 'Swinemünder Brücke', x: SW[0], z: SW[1], yaw: 0, far: 1700, near: 60, make: millionen },
  { n: 'Kinderbauernhof', x: FARM[0], z: FARM[1], yaw: 0, far: 500, near: 24, make: hof },
];
void TAU;
