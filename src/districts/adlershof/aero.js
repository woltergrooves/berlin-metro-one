// Berlin Life — Adlershof/aero: the monuments of the German aviation research station in the Aerodynamischer Park. The great wind tunnel (a closed ring of concrete,
// twelve metres thick, with the measuring hall in the middle), the spin tower with the stair round its belly, and the engine test bed with its two silent chimneys.
// Outlines from OpenStreetMap, heights from the survey. Doors and the stair for live.js and tunnel.js are exported from here.
import { THREE } from '../kit.js';
import { Kits, Sheet, TAU, infoBoard, rail, rnd, tube, win } from './lib.js';

const PI = Math.PI, CON = ['#c1bcaf', '#bab5a8', '#c7c2b5', '#b4afa3', '#beb9ab'], con = (i, k = 0) => CON[Math.floor(rnd(i, k, 3) * CON.length)];
/** Along the long tube (s) and out of it (n): city metres. */
const D0 = [0.7298, -0.6837], N0 = [0.6837, 0.7298], sn = (s, n) => [s * D0[0] + n * N0[0], s * D0[1] + n * N0[1]];
export const RING = { A: sn(-933.2, 12763), B: sn(-933.2, 12788.7), C: sn(-888.7, 12788.7), D: sn(-888.7, 12775.1), E: sn(-899, 12775.1), r: 5.85 };
const yawOut = (dx, dz) => Math.atan2(-dx, -dz), face = (dx, dz) => Math.atan2(dx, dz);
/** The iron door in the short side of the ring, towards Newtonstraße. */
const DOOR_AT = sn(-882.55, 12779); export const TUNNEL_DOOR = { x: sn(-879.6, 12779)[0], z: sn(-879.6, 12779)[1], yaw: face(...D0) };

export const WINDKANAL = { n: 'Großer Windkanal', x: 8070, z: 9945, yaw: 0, far: 1600, near: 48, make(g) {
  const cx = 8070, cz = 9945, K = new Kits(cx, cz), S = new Sheet(512), P = q => [q[0] - cx, RING.r, q[1] - cz];
  tube(K.stone, [P(RING.A), P(RING.B), P(RING.C), P(RING.D), P(RING.E)], RING.r, { n: 44, step: 2.6, col: i => con(i), rib: '#a5a095', bump: 0.16, seam: '#aba69a' });
  // saddles under the long side, the gutter, the plinth
  for (let i = 0; i < 6; i++) { const q = sn(-928 + i * 6.9, 12788.7); K.here(q[0], q[1], face(...N0), k => { for (const s of [-1, 1]) k.stone.prism('#8b877e', [[0, 0], [s * 4.6, 0], [s * 4.6, 1.9], [s * 3.4, 0.8]], 0.7, 0, 0, -0.35); }); }
  // measuring hall and laboratory wing: plaster, steel windows
  const PL = '#d3cdbf', PD = '#a9a294', hall = [[8055.2, 9933.2], [8066.2, 9923.7], [8069.2, 9927.1], [8071.3, 9925.3], [8083.4, 9938.9], [8069.5, 9950.6]], wing = [[8028.8, 9949.8], [8052.2, 9929.9], [8055.2, 9933.2], [8058.3, 9936.7], [8035.6, 9957.8]];
  const storeys = (L, k, n, H, z0 = 0) => { const m = Math.max(1, Math.round(L / 3.1)); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) win(k, Math.min(2, L / m - 0.8), 2.1, -L / 2 + (i + 0.5) * L / m, 1.3 + j * (H - 1) / n, { z: z0, frame: '#c4beb0', bars: [2, 2], edge: 0.06, pane: '#36434a' }); };
  K.ring(wing, (L, k) => { k.stone.box(PL, L, 14.3, 0.4, 0, 0, -0.2).box(PD, L + 0.04, 0.7, 0.5, 0, 0, -0.2).box(PD, L + 0.3, 0.3, 0.7, 0, 14.1, -0.1); if (L > 8) storeys(L, k, 3, 14); }); K.block('plain', '#77736b', wing, 14.1, 14.3);
  K.ring(hall, (L, k) => { k.stone.box(PL, L, 16.6, 0.4, 0, 0, -0.2).box(PD, L + 0.3, 0.3, 0.7, 0, 16.4, -0.1).box(PD, L + 0.04, 0.6, 0.5, 0, 0, -0.2); if (L > 9) { const m = Math.round(L / 3.4); for (let j = 0; j < m; j++) win(k, 1.9, 6.4, -L / 2 + (j + 0.5) * L / m, 8.4, { frame: '#c4beb0', bars: [2, 5], edge: 0.08, pane: '#36434a' }); } }); K.block('plain', '#77736b', hall, 16.3, 16.6);
  // the porch with the iron door, name in plain letters
  K.here(DOOR_AT[0], DOOR_AT[1], face(...D0), k => { S.K = k; k.stone.box('#98948a', 2.3, 2.9, 4.8, 0, 0, -1.1).box('#827e76', 2.6, 0.2, 5, 0, 2.9, -1.1); k.metal.box('#43524c', 1.3, 2.15, 0.08, 0, 0.05, 1.32).box('#5a6a63', 1.44, 0.08, 0.12, 0, 2.2, 1.32).box('#c9ccc8', 0.06, 0.3, 0.1, 0.48, 1.0, 1.38); for (const y of [0.5, 1.1, 1.7]) k.metal.box('#5a6a63', 1.24, 0.05, 0.05, 0, y, 1.38); k.glow.box('#ffe2ac', 0.26, 0.12, 0.14, 0, 2.5, 1.36); S.put('GROSSER WINDKANAL 1932–34', 2.1, 0.22, 0, 2.72, 1.33, 0, { bg: '#98948a', color: '#33322e' }); });
  // iron rungs up to the top of the tube
  K.here(...sn(-899, 12794.5), face(...N0), k => { rail(k, 0.5, 0, 3, { h: 3, gap: 0.5 }); for (let i = 0; i < 10; i++) k.metal.box('#4d5356', 0.44, 0.03, 0.03, 0, 0.3 + i * 0.3, 0.02); });
  K.here(8003, 9909.1, 2.2, k => infoBoard(k, S, 'AERODYNAMISCHER\nPARK')); K.into(g); g.add(S.mesh());
} };

/** Radius of the spin tower at a height. */
const SHAPE = [[4.62, 0], [4.86, 2.2], [5.08, 4.4], [5.28, 6.6], [5.44, 8.8], [5.5, 11], [5.42, 13], [5.1, 14.8], [4.5, 16.4], [3.6, 17.8], [2.4, 18.8], [1.2, 19.35], [0.02, 19.5]];
const radius = y => { for (let i = 1; i < SHAPE.length; i++) if (y <= SHAPE[i][1]) { const [a, b] = SHAPE[i - 1], [c, d] = SHAPE[i]; return a + (c - a) * (y - b) / (d - b); } return 0; };
/** The outer stair: 34 steps, from the south-east round the belly to the door in the north. a = compass angle in the ground plane (x = sin, z = cos). */
export const STAIR = { x: 8022.1, z: 9924.6, n: 34, rise: 0.176, a0: 0.24, a1: 2.36, r: 6.55, w: 1.15, top: 34 * 0.176 };
export const TRUDEL_FOOT = { x: STAIR.x + Math.sin(0.06) * 7.2, z: STAIR.z + Math.cos(0.06) * 7.2 };

export const TRUDELTURM = { n: 'Trudelturm', x: 8022.1, z: 9924.6, yaw: 0, far: 2200, near: 34, make(g) {
  const K = new Kits(8022.1, 9924.6), S = new Sheet(256), s = K.stone;
  // a ring of shuttering every 1.1 metres, each its own grey
  const N = 40; let y = 0, i = 0; while (y < 18.7) { const y1 = Math.min(18.8, y + 1.1), r0 = radius(y), r1 = radius(y1); s.lathe(con(i, 5), [[r0, y], [r1, y1]], 0, 0, 0, N); s.lathe('#a19c90', [[r1 + 0.035, y1 - 0.05], [r1 + 0.035, y1 + 0.02]], 0, 0, 0, N); y = y1; i++; } s.lathe('#b8b3a6', SHAPE.slice(-3), 0, 0, 0, N);
  for (let j = 0; j < 20; j++) { const a = j / 20 * TAU; for (let q = 0; q < 8; q++) { const u = q * 2.3, v = Math.min(18.2, u + 2.3), p = h => [Math.sin(a) * (radius(h) + 0.01), h, Math.cos(a) * (radius(h) + 0.01)]; if (v > u) s.bar('#aaa599', p(u), p(v), 0.045); } }
  // cap for the air at the very top, small dark openings below it
  s.cyl('#7f7b73', 1.05, 0.95, 0.35, 0, 19.2, 0, 18); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU + 0.2, r = radius(16.9); K.plain.add(new THREE.BoxGeometry(0.6, 0.42, 0.3), '#25272a', Math.sin(a) * r, 16.9, Math.cos(a) * r, a); }
  // stair of concrete with a solid parapet, landing and door
  const { n, rise, a0, a1, w } = STAIR, R = STAIR.r, da = (a1 - a0) / n; for (let q = 0; q < n; q++) { const a = a0 + (q + 0.5) * da, h = (q + 1) * rise; s.add(new THREE.BoxGeometry(R * da + 0.1, 0.36, w + 0.5), '#b1ada2', Math.sin(a) * (R - 0.2), h - 0.18, Math.cos(a) * (R - 0.2), a); s.add(new THREE.BoxGeometry((R + w / 2) * da + 0.05, 1.3, 0.14), '#9f9b91', Math.sin(a) * (R + w / 2), h + 0.35, Math.cos(a) * (R + w / 2), a); if (q % 7 === 5) s.add(new THREE.BoxGeometry(0.4, h, 0.4), '#8f8b82', Math.sin(a) * (R + 0.2), h / 2 - 0.2, Math.cos(a) * (R + 0.2), a); }
  const al = a1 + 0.17, top = STAIR.top; s.add(new THREE.BoxGeometry(2.3, 0.34, w + 1.1), '#b1ada2', Math.sin(al) * (R - 0.3), top - 0.17, Math.cos(al) * (R - 0.3), al).add(new THREE.BoxGeometry(2.3, 1.25, 0.14), '#9f9b91', Math.sin(al) * (R + w / 2), top + 0.55, Math.cos(al) * (R + w / 2), al); { const e = al + 0.175; s.add(new THREE.BoxGeometry(0.14, 1.25, w + 0.6), '#9f9b91', Math.sin(e) * (R - 0.1), top + 0.55, Math.cos(e) * (R - 0.1), e); s.add(new THREE.BoxGeometry(0.5, top, 0.5), '#8f8b82', Math.sin(al) * (R + 0.1), top / 2 - 0.2, Math.cos(al) * (R + 0.1), al); }
  K.at(Math.sin(al) * (radius(7) + 0.02), top, Math.cos(al) * (radius(7) + 0.02), al); s.box('#8a867d', 1.35, 2.3, 0.3, 0, 0, -0.06); K.metal.box('#46544e', 1, 2.05, 0.08, 0, 0, 0.1).box('#c9ccc8', 0.05, 0.22, 0.08, 0.36, 0.98, 0.16); K.at();
  // plinth ring and the plate of the monument office
  s.cyl('#8b877e', 5.0, 4.9, 0.35, 0, 0, 0, N); K.at(Math.sin(-0.55) * 4.93, 1.5, Math.cos(-0.55) * 4.93, -0.55); S.K = K; S.put('TRUDELTURM\n1934–1936', 0.9, 0.45, 0, 0.25, 0.09, 0, { bg: '#3b4246', color: '#ece8dc' }); K.at();
  K.into(g); g.add(S.mesh());
} };

const T1 = [8023.5, 9854.4], T2 = [8039.3, 9872.4], HALL = [[8030.4, 9844.1], [8050.4, 9866.7], [8042.1, 9874], [8022.1, 9851.5]], W0 = [8026.2, 9857.6], W1 = [8036.8, 9869.5];
const u0 = [(W1[0] - W0[0]) / 15.94, (W1[1] - W0[1]) / 15.94], o0 = [-u0[1], u0[0]], mid = t => [W0[0] + (W1[0] - W0[0]) * t, W0[1] + (W1[1] - W0[1]) * t];
/** The hatch of the student café in the wall between the chimneys, and where you stand. */
export const CAFE = { x: mid(0.5)[0] + o0[0] * 2.4, z: mid(0.5)[1] + o0[1] * 2.4, yaw: yawOut(...o0) };
export const PRUEFSTAND = { n: 'Motorenprüfstand', x: 8035.4, z: 9859.8, yaw: 0, far: 1500, near: 30, make(g) {
  const K = new Kits(8035.4, 9859.8), S = new Sheet(512), WH = '#e2ddd0', s = K.stone;
  // two round chimneys that swallow the noise: open at the top, dark inside
  [T1, T2].forEach(([x, z], k) => { const X = x - 8035.4, Z = z - 9859.8; for (let i = 0; i < 12; i++) s.lathe(con(i, 9 + k), [[3.15, i * 1.25], [3.15, i * 1.25 + 1.25]], X, 0, Z, 32).lathe('#a5a094', [[3.19, i * 1.25 + 1.19], [3.19, i * 1.25 + 1.25]], X, 0, Z, 32); s.lathe('#8d897f', [[3.32, 14.7], [3.32, 15], [2.72, 15], [2.72, 11]], X, 0, Z, 32); K.plain.cyl('#1d1f21', 2.72, 2.72, 0.05, X, 11, Z, 24); for (let i = 0; i < 5; i++) K.plain.box('#3a3d40', 2 * Math.sqrt(2.6 ** 2 - (i - 2) ** 2), 1.6, 0.12, X, 11.1, Z - 2 + i); });
  // engine hall between them: whitewashed, wide steel windows, flat roof
  K.ring(HALL, (L, k, i, A, B) => { const west = Math.hypot((A[0] + B[0]) / 2 - 8032.1, (A[1] + B[1]) / 2 - 9862.75) < 1.5; if (west) { k.at((W0[0] + W1[0]) / 2 - 8035.4, 0, (W0[1] + W1[1]) / 2 - 9859.8, face(...o0)); L = 16.4; } k.stone.box(WH, L, 7, 0.4, 0, 0, -0.2).box('#9a958a', L + 0.02, 0.6, 0.5, 0, 0, -0.2).box('#8d897f', L + 0.3, 0.25, 0.7, 0, 6.85, -0.12); if (L < 14) return void win(k, 3.4, 3, 0, 1.8, { frame: '#5e6a66', bars: [3, 2], edge: 0.08 }); if (!west) for (let j = 0; j < 6; j++) win(k, 3, 3.4, -L / 2 + (j + 0.5) * L / 6, 1.7, { frame: '#5e6a66', bars: [3, 3], edge: 0.08, pane: '#3a4449' }); else { S.K = k; for (const x of [-4.9, 4.9]) win(k, 3.2, 3.2, x, 1.8, { frame: '#5e6a66', bars: [3, 2], edge: 0.08, pane: '#3a4449' }); k.metal.box('#46544e', 1.8, 2.5, 0.1, -1.8, 0.05, 0.04).box('#5e6a66', 2, 0.12, 0.16, -1.8, 2.55, 0.05); k.glass.box('#2e383d', 0.62, 1.5, 0.06, -2.24, 0.75, 0.1).box('#2e383d', 0.62, 1.5, 0.06, -1.36, 0.75, 0.1);
    k.stone.box('#5e6a66', 2, 1.45, 0.1, 1.2, 1.05, 0.02); k.glow.box('#d9b87a', 1.8, 1.25, 0.05, 1.2, 1.15, 0.06); k.plain.box('#8d6a41', 2.2, 0.08, 0.55, 1.2, 1.02, 0.3).box('#3e4a46', 2.4, 0.07, 1.3, 1.2, 2.65, 0.6).box('#6e4b30', 0.5, 0.42, 0.1, 0.75, 1.15, 0.1).cyl('#d8d4c8', 0.05, 0.04, 0.12, 1.7, 1.1, 0.4, 10).cyl('#d8d4c8', 0.05, 0.04, 0.12, 1.85, 1.1, 0.32, 10); S.put('CAFÉ IM PRÜFSTAND', 3.8, 0.46, 1.2, 4.1, 0.03, 0, { bg: '#e2ddd0', color: '#2d3a36' }); S.put('MO–FR 9–19', 1.1, 0.2, -1.8, 2.82, 0.03, 0, { bg: '#e2ddd0', color: '#5b635f' }); } });
  K.block('plain', '#7a766d', HALL, 6.7, 6.9); K.metal.cyl('#8b9193', 0.3, 0.3, 1.5, 2, 6.9, -2, 12).cyl('#8b9193', 0.3, 0.3, 1.5, 5, 6.9, 1.6, 12);
  // tables outside, a blackboard
  const t = (a, b) => { const p = mid(a); return [p[0] + o0[0] * b, p[1] + o0[1] * b]; }; for (const [a, b] of [[0.12, 4.6], [0.34, 6.2], [0.82, 5], [1.05, 6.6]]) { const p = t(a, b); K.here(p[0], p[1], rnd(a, b) * 3, k => { k.metal.cyl('#5b6163', 0.24, 0.2, 0.03, 0, 0.02, 0, 14).cyl('#5b6163', 0.03, 0.03, 0.7, 0, 0.02, 0, 8).cyl('#b4553c', 0.36, 0.36, 0.03, 0, 0.72, 0, 20); for (const q of [0.6, 2.7, 4.6]) { const x = Math.sin(q) * 0.75, z = Math.cos(q) * 0.75; k.metal.box('#b4553c', 0.4, 0.03, 0.4, x, 0.45, z, q).box('#b4553c', 0.4, 0.34, 0.03, x + Math.sin(q) * 0.19, 0.55, z + Math.cos(q) * 0.19, q); for (const [e, f] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.metal.box('#5b6163', 0.025, 0.45, 0.025, x + e * 0.16, 0, z + f * 0.16); } }); }
  K.here(...t(0.78, 1.6), face(...o0), k => { S.K = k; k.plain.box('#6a4a2c', 0.62, 1.05, 0.05, 0, 0, 0); S.put('Kaffee 1,60\nSchmalzstulle 1,20\nKuchen: ja', 0.54, 0.86, 0, 0.56, 0.03, 0, { bg: '#23292b', color: '#f0ece0', font: '600 {s}px Georgia, serif' }); });
  K.into(g); g.add(S.mesh());
} };
export const AERO_MARKS = [WINDKANAL, TRUDELTURM, PRUEFSTAND];
export const AERO_SKIP = [[8070.4, 9944.5, 20], [8022.1, 9924.7, 8], [8036, 9859.3, 11], [8023.4, 9854.4, 4], [8039.2, 9872.5, 4]];
