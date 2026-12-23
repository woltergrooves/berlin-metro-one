// Berlin Life — oberschoeneweide/town: what lies between the halls. Kaisersteg (the footbridge of 2007, on the axis of the one from the 1890s: two masts, two cables, 187 m) · the
// Kranbahn on Platz am Kaisersteg (125 × 18 m, 11 m high) with the square below it · Christuskirche on Firlstraße (Robert Leibnitz, 1908) · Villa Rathenau · the grave of the family
// Rathenau in the forest cemetery (Alfred Messel). STEG and KB are the frames that live.js uses as well.
import { Build, M, THREE, sign, put } from '../kit.js';
import { Skin, Panes, brick, on, len, at, out, grow, rect, rnd, PI, TAU } from './lib.js';

const STEEL = '#8d979a', DARK = '#2f3638', WOOD = '#8a6b48';
/** A straight thing between two city points: to(s, d) = s along, d to the right hand side. */
const line = (A, B) => { const L = len(A, B), c = (B[0] - A[0]) / L, s = (B[1] - A[1]) / L; return { A, B, L, c, s, yaw: Math.atan2(-s, c), to: (u, d) => [A[0] + c * u - s * d, A[1] + s * u + c * d], from: (x, z) => [(x - A[0]) * c + (z - A[1]) * s, -(x - A[0]) * s + (z - A[1]) * c] }; };

// ── Kaisersteg ── from the north bank (s = 0) to the Hasselwerderpark (s = 187)
export const STEG = line([7456.5, 6928.2], [7352.2, 7083.1]); const P1 = 50, P2 = 136, HP = 15.2, MID = (P1 + P2) / 2;
/** Height of the cable at s. */
const cable = s => (s < P1 ? 1.3 + (HP - 1.3) * (s / P1) ** 1.12 : s > P2 ? 1.3 + (HP - 1.3) * ((STEG.L - s) / (STEG.L - P2)) ** 1.12 : 2.1 + (HP - 2.1) * ((s - MID) / (P2 - MID)) ** 2);
const steg = { n: 'Kaisersteg', x: 7404.4, z: 7005.6, yaw: STEG.yaw, far: 1500, near: 80, make(g) {
  const k = new Build(), m = new Build(), l = new Build(), H = STEG.L / 2, W = 2.35; k.box('#8f918d', STEG.L, 0.1, W * 2, 0, -0.03, 0); m.box(STEEL, STEG.L, 0.7, 0.35, 0, -0.75, -W + 0.1).box(STEEL, STEG.L, 0.7, 0.35, 0, -0.75, W - 0.1); for (let s = 4; s < STEG.L; s += 4.3) m.box(STEEL, 0.25, 0.4, W * 2 + 1, s - H, -0.5, 0);
  for (const q of [-1, 1]) { const z = q * (W + 0.42), rail = q * (W - 0.06); for (let s = 0; s < STEG.L - 0.1; s += 2.15) m.box(DARK, 0.05, 1.22, 0.05, s - H, 0.05, rail); for (const y of [0.2, 0.38, 0.56, 0.74, 0.92, 1.08]) m.box('#b9c0c2', STEG.L, 0.018, 0.018, 0, y, rail); m.box('#cfd5d6', STEG.L, 0.05, 0.07, 0, 1.24, rail); l.box('#ffe9c4', STEG.L, 0.012, 0.03, 0, 1.225, rail - q * 0.03);
    const N = 44; for (let i = 0; i < N; i++) { const a = STEG.L * i / N, b = STEG.L * (i + 1) / N; m.bar('#dfe3e3', [a - H, cable(a), z], [b - H, cable(b), z], 0.11); } for (let s = 8.6; s < STEG.L - 6; s += 4.3) if (Math.abs(s - P1) > 1.5 && Math.abs(s - P2) > 1.5) m.box('#dfe3e3', 0.028, cable(s) + 0.4, 0.028, s - H, -0.4, z);
    for (const s of [P1, P2]) m.bar(STEEL, [s - H, -3.4, q * (W + 0.95)], [s - H, HP + 0.35, q * (W + 0.3)], 0.42).ball('#c9cfcf', 0.3, s - H, HP + 0.35, z, 10); }
  for (const s of [P1, P2]) m.box(STEEL, 0.34, 0.34, W * 2 + 0.8, s - H, HP - 1.4, 0).box(STEEL, 0.4, 0.5, W * 2 + 1.8, s - H, -0.95, 0); k.box('#a59d8c', 5, 2.6, 8, P1 - H, -3.6, 0).box('#a59d8c', 4, 2.6, 7, P2 - H, -3.6, 0); for (const s of [0.4, STEG.L - 0.4]) for (const q of [-1, 1]) k.box('#a59d8c', 1.5, 1.25, 0.75, s - H, 0, q * (W + 0.5));
  // the wooden fenders that keep the barges off the pier in the water
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) k.cyl(WOOD, 0.18, 0.18, 2, P1 - H - 5 + i * 2, -1, q * 6.2, 8); g.add(k.mesh(M.stone()), m.mesh(M.metal()), l.mesh(M.glow(), false)); g.add(put(sign('KAISERSTEG', 2.4, 0.32, { color: '#f2f4f2', bg: '#1f4a82', day: 0.1, night: 0.5 }), -H + 0.4, 1.0, W + 0.9, 0));
} };

// ── Kranbahn ── north end s = 0 (Wilhelminenhofstraße), south end s = 124.7 (towards the river)
export const KB = line([7465.35, 6672.9], [7423.5, 6790.3]); const KW = 8.3;
export const KB_POSTS = []; for (let s = 1; s < 124; s += 12.25) for (const d of [-KW, KW]) KB_POSTS.push(KB.to(s, d));
const kranbahn = { n: 'Kranbahn', x: 7444.4, z: 6731.6, yaw: KB.yaw, far: 1200, near: 55, make(g) {
  const m = new Build(), k = new Build(), l = new Build(), H = KB.L / 2, C = '#68797a', R = '#8a5a44', Y = '#c79a35', T = 8.1;
  for (const q of [-1, 1]) { const z = q * KW; for (let s = 1; s < 124; s += 12.25) { const x = s - H; k.box('#9a958a', 1.3, 0.5, 1.3, x, -0.05, z); for (const a of [-0.32, 0.32]) m.box(C, 0.16, T, 0.34, x + a, 0.4, z); for (let y = 0.9; y < T - 0.6; y += 1.2) m.bar(C, [x - 0.32, y, z], [x + 0.32, y + 1.1, z], 0.07); m.bar(C, [x, T - 1.6, z], [x + 1.9, T + 0.3, z], 0.16).bar(C, [x, T - 1.6, z], [x - 1.9, T + 0.3, z], 0.16); l.ball('#fff0d0', 0.1, x, 3.3, z - q * 0.4, 8); }
    m.box(C, KB.L, 0.09, 0.5, 0, T + 0.3, z).box(C, KB.L, 0.95, 0.07, 0, T + 0.39, z).box(C, KB.L, 0.09, 0.5, 0, T + 1.3, z).box(R, KB.L, 0.12, 0.09, 0, T + 1.39, z); for (let s = 0; s < KB.L; s += 2.05) m.box(C, 0.05, 0.9, 0.3, s - H, T + 0.4, z); for (const y of [2, 2.5]) m.box('#9aa4a4', KB.L, 0.035, 0.035, 0, T + y, z + q * 0.6); for (let s = 0.2; s < KB.L; s += 4.1) m.box('#9aa4a4', 0.04, 1.2, 0.04, s - H, T + 1.35, z + q * 0.6); m.box('#7c8484', KB.L, 0.04, 0.55, 0, T + 1.32, z + q * 0.4); }
  // the crane itself: two girders across, a trolley with a hook, a cabin for the driver
  { const x = 22, y = T + 1.5; for (const a of [-1.15, 1.15]) { m.box(Y, 0.38, 1.05, KW * 2 + 0.7, x + a, y + 0.25, 0); for (let i = 0; i < 9; i++) m.box('#a8822c', 0.42, 0.95, 0.05, x + a, y + 0.3, -7.4 + i * 1.85); } for (const q of [-1, 1]) { m.box('#8f6f2a', 3.6, 0.5, 0.55, x, y, q * KW); for (const a of [-1.3, 1.3]) m.add(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 16).rotateX(PI / 2), DARK, x + a, y + 0.15, q * KW); } m.box('#4f5a5c', 2.7, 0.35, 1.9, x, y + 1.3, -2.4).add(new THREE.CylinderGeometry(0.42, 0.42, 1.6, 18).rotateZ(PI / 2), DARK, x, y + 1.95, -2.4).box('#3f6f6a', 0.8, 0.7, 0.8, x + 0.7, y + 1.65, -3).bar(DARK, [x - 0.14, y + 1.6, -2.4], [x - 0.14, 5.1, -2.4], 0.035).bar(DARK, [x + 0.14, y + 1.6, -2.4], [x + 0.14, 5.1, -2.4], 0.035).box(Y, 0.5, 0.6, 0.3, x, 4.6, -2.4).add(new THREE.TorusGeometry(0.2, 0.06, 8, 18, 4.4), DARK, x, 4.35, -2.4); m.box(Y, 1.7, 1.9, 1.6, x - 1.4, y - 2, 6.4).box('#26343a', 1.74, 0.85, 1.3, x - 1.4, y - 1.15, 6.4).box('#26343a', 1.4, 0.85, 1.64, x - 1.4, y - 1.15, 6.4); }
  // below it: long benches of timber on steel, a strip of old rail in the slabs
  for (const [s, d] of [[34, -3.6], [58, 3.6], [82, -3.6], [106, 3.6]]) { const x = s - H; for (let i = 0; i < 5; i++) k.box(i % 2 ? '#95734c' : WOOD, 6.4, 0.07, 0.15, x, 0.44, d - 0.36 + i * 0.18); for (const a of [-2.6, 0, 2.6]) m.box(DARK, 0.1, 0.42, 0.72, x + a, 0.03, d); } for (const d of [-0.72, 0.72]) m.box('#7b6a5c', KB.L - 4, 0.035, 0.07, 0, 0.01, d);
  g.add(m.mesh(M.metal()), k.mesh(M.stone()), l.mesh(M.glow(), false)); for (const [s, q] of [[14, 1], [86, -1]]) g.add(put(sign('UNTER DER KRANBAHN', 5.4, 0.5, { color: '#f1eee2', day: 0.1, night: 0.8 }), s - H, T + 0.86, q * (KW + 0.1), q > 0 ? 0 : PI));
} };

// ── Christuskirche ── u along the nave (portal at +20, the apse at −20), v across
const CH = { x: 7739, z: 6388, a: 52 * PI / 180 }, cu = [Math.cos(CH.a), -Math.sin(CH.a)], cv = [Math.sin(CH.a), Math.cos(CH.a)], C = (u, v) => [CH.x + cu[0] * u + cv[0] * v, CH.z + cu[1] * u + cv[1] * v], box4 = (u0, u1, v0, v1) => out([C(u0, v0), C(u1, v0), C(u1, v1), C(u0, v1)]);
export const CHURCH = { x: CH.x, z: CH.z, door: C(23.4, 0), yaw: CH.a + PI / 2 - PI };
const kirche = { n: 'Christuskirche', x: CH.x, z: CH.z, yaw: 0, far: 1700, near: 36, make(g) {
  const k = new Skin(CH.x, CH.z), r = new Skin(CH.x, CH.z), m = new Build(), w = new Panes(CH.x, CH.z), B = '#8e4a38', B2 = '#9b5643', S = '#c9b795', T = '#74402f', base = { col: B, base: 0.8, baseCol: '#6b6259', deep: 0.45 };
  const roof = (R, y, h, o = {}) => r.roof(R, y, h, { over: 0.35, col: T, wall: B, ...o });
  // nave, transept, front block, apse
  const nave = box4(-19, 12, -8.5, 8.5), trans = box4(-4.8, 11.8, -12.7, 12.7), front = box4(11.8, 20.1, -10.4, 10.4); k.house(w, nave, 0, 9.4, { ...base, bay: 4.6, rows: [{ y: 2.8, h: 5, w: 1.7, g: [3, 8], arch: 0.85, sill: S }], pil: { w: 0.8, d: 0.35, col: B2 } }); k.band(nave, 9, 0.45, 0.3, S); roof(nave, 9.4, 9.6);
  k.house(w, trans, 0, 9.4, { ...base, sides: (i, L) => (L > 20 ? { n: 1, rows: [] } : { n: 3, rows: [{ y: 1.4, h: 2, w: 1.8, k: 2, gap: 0.5, g: [2, 4], arch: 0.4, sill: S }, { y: 4.6, h: 4.1, w: 1.9, g: [4, 7], arch: 0.95, sill: S }], pil: { w: 0.9, d: 0.4, col: B2 } }) }); k.band(trans, 9, 0.45, 0.3, S); { const R = [C(-4.8, -12.7), C(-4.8, 12.7), C(11.8, 12.7), C(11.8, -12.7)]; roof(R, 9.4, 9.2); } for (const q of [-1, 1]) { const [x, z] = C(3.5, q * 12.76), a = Math.atan2(cv[0] * q, cv[1] * q); for (const [d, h, y] of [[0, 3.6, 10.8], [-2.1, 2.4, 10.8], [2.1, 2.4, 10.8]]) w.add(x + Math.cos(a) * d, y + h / 2, z - Math.sin(a) * d, a, 1.05, h, [2, 6]); }
  k.house(w, front, 0, 14.6, { ...base, sides: (i, L) => (L > 15 ? { n: 5, rows: [{ y: 5.8, h: 1.8, w: 1.5, g: [3, 3], arch: 0.7, sill: S }, { y: 9.4, h: 3.2, w: 1.6, g: [3, 6], arch: 0.8, sill: S }], pil: { w: 0.85, d: 0.4, col: B2 } } : { n: 2, rows: [{ y: 2, h: 2, w: 1.1, g: [2, 4], arch: 0.5, sill: S }, { y: 9.4, h: 3.2, w: 1.5, g: [3, 6], arch: 0.75, sill: S }], pil: { w: 0.8, d: 0.35, col: B2 } }) }); k.band(front, 8.4, 0.35, 0.25, S).band(front, 14.1, 0.55, 0.45, S); roof([C(11.8, -10.4), C(11.8, 10.4), C(20.1, 10.4), C(20.1, -10.4)], 14.6, 6, { hip: 2.4, over: 0.6 });
  { const P = Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i / 8 * PI; return C(-19 + Math.cos(a) * 3.1, Math.sin(a) * 3.1); }), Q = out([...P]); k.house(w, Q, 0, 7, { ...base, n: 1, min: 1.1, sides: (i, L) => (L < 2 ? { n: 1, rows: [{ y: 2.8, h: 2.6, w: 0.6, g: [1, 5], arch: 0.3, sill: S }] } : { n: 0 }) }); k.band(Q, 6.6, 0.4, 0.25, S); const t = C(-18.6, 0); for (let i = 0; i < Q.length; i++) { const a = grow(Q, 0.3)[i], b = grow(Q, 0.3)[(i + 1) % Q.length]; r.tri([a[0], 7, a[1]], [b[0], 7, b[1]], [t[0], 10.4, t[1]], T); } }
  // the turret where the roofs cross, green copper
  { const [u, v] = r.l(...C(3.5, 0)), G = '#7fa193'; r.at(u, 0, v, CH.a).box(B, 3.2, 3.4, 3.2, 0, 17, 0).box(S, 3.6, 0.3, 3.6, 0, 20.4, 0); for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) r.box(G, 0.4, 2.6, 0.4, a, 20.7, b); r.box(G, 3.5, 0.35, 3.5, 0, 23.2, 0).spire(G, 2.3, 8.4, 0, 23.5, 0, 4).at(); m.at(u, 0, v, CH.a).cyl('#c9a34a', 0.05, 0.03, 2.2, 0, 31.6, 0, 6).box('#c9a34a', 0.06, 0.07, 1, 0, 32.9, 0).ball('#c9a34a', 0.2, 0, 31.9, 0, 8).lathe('#6f5a34', [[0.02, 1], [0.3, 0.9], [0.42, 0.3], [0.62, 0]], 0, 21, 0, 16).at(); }
  // the porch with its round arch, steps and a door of oak
  { const [x, z] = C(20.1, 0), [u, v] = k.l(x, z), a = CH.a + PI / 2; k.at(u, 0, v, a).arch(B2, 6, 6.2, 3.1, 2.7, 1.2, 0, 0, 0).gable(S, 6.4, 0.001, 1.4, 0, 6.2, 0.6); k.prism(B2, [[-3.2, 0], [3.2, 0], [0, 2.5]], 1.2, 0, 6.2, 0).prism(S, [[-3.4, 0], [-3.4, 0.3], [0, 2.85], [3.4, 0.3], [3.4, 0], [0, 2.5]], 1.35, 0, 6.2, 0).at(); m.at(u, 0, v, a).box('#4d3522', 3.1, 4.4, 0.14, 0, 0.2, 0.1); for (const s of [-0.76, 0.76]) for (const y of [0.4, 1.6, 2.8]) m.box('#634628', 1.2, 1, 0.08, s, y, 0.2); m.box('#c9a34a', 0.08, 0.34, 0.08, 0.14, 1.2, 0.28).at(); r.at(u, 0, v, a).stairs('#9d968a', 6.4, 2, 0, 0, 2.2, 0.13, 0.5).at(); }
  g.add(k.mesh(brick()), r.mesh(M.stone()), w.mesh(), m.mesh(M.plain()));
} };

// ── Villa Rathenau ── plaster, a hipped roof, a round bay to the garden
const VX = 7955, VZ = 7110, VP = out([[7951.2, 7096.4], [7959.6, 7098.6], [7968, 7101], [7961.5, 7123.2], [7960, 7126.5], [7958.3, 7127.5], [7953.8, 7126.2], [7953.5, 7123.6], [7954.1, 7121.8], [7948.9, 7120.2], [7950.2, 7116.6], [7940.4, 7113.7], [7943, 7103.1], [7948.9, 7104.7]]);
export const VILLA = [7946, 7096];
const villa = { n: 'Villa Rathenau', x: VX, z: VZ, yaw: 0, far: 600, near: 22, make(g) {
  const k = new Skin(VX, VZ), w = new Panes(VX, VZ), P = '#d6c8a6', S = '#efe6d0', T = '#7a4334'; k.house(w, VP, 0, 9.2, { bay: 3.4, col: P, base: 1.2, baseCol: '#8f8674', deep: 0.24, min: 3, rows: [{ y: 1.9, h: 2.2, w: 1.25, g: [2, 3], fr: 1, sill: S }, { y: 5.7, h: 1.9, w: 1.25, g: [2, 3], fr: 1, sill: S }] }); k.band(VP, 4.9, 0.25, 0.15, S).band(VP, 8.8, 0.45, 0.55, S); const up = k.slope(grow(VP, 0.5), 9.2, 4.4, 3, T); k.cap(up, 13.6, '#5b4a43'); const [u, v] = k.l(7957, 7108); k.box('#9b5643', 0.9, 2.8, 0.9, u, 12.6, v - 3).box('#9b5643', 0.9, 2.8, 0.9, u + 1, 12.6, v + 4); g.add(k.mesh(M.stone()), w.mesh());
} };

// ── The grave of the family Rathenau, Waldfriedhof ── a quiet open temple of shell limestone. Look and read, nothing else.
export const GRAB = [8359.6, 6411.5], GRAB_YAW = -0.44;
const grab = { n: 'Familie Rathenau', x: GRAB[0], z: GRAB[1], yaw: GRAB_YAW, far: 260, near: 16, make(g) {
  const k = new Build(), S = '#b8b09c', S2 = '#c6bfac', D = '#8f887a'; k.box(D, 11, 0.16, 8, 0, 0, 0).box(S, 10, 0.16, 7, 0, 0.16, 0).box(S, 9.6, 3.1, 0.5, 0, 0.3, -3.1).box(S2, 10, 0.4, 0.9, 0, 3.4, -3.1); for (const s of [-1, 1]) k.box(S, 0.5, 1.1, 5.6, s * 4.6, 0.3, -0.4).box(S2, 0.7, 0.16, 5.8, s * 4.6, 1.4, -0.4); k.columns(S2, 4, 2.1, 0.24, 3.1, 0, 0.3, -2.2, 'doric'); k.box(S2, 7.4, 0.42, 1.3, 0, 3.4, -2.6).box(S, 7.8, 0.14, 1.6, 0, 3.82, -2.6); for (const x of [-2.7, 0, 2.7]) k.box('#a59d8b', 1.5, 0.3, 2.2, x, 0.3, 0.7).box('#4c5a3a', 1.2, 0.1, 1.8, x, 0.56, 0.7); g.add(k.mesh(M.stone())); g.add(put(sign('RATHENAU', 3, 0.42, { color: '#5b5345', font: '500 {s}px Georgia, serif', day: 0.02, night: 0.02 }), 0, 2.35, -2.83, 0));
} };

export const TOWN_MARKS = [steg, kranbahn, kirche, villa, grab];
void TAU; void rect; void rnd;
