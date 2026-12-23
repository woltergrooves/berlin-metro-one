// Berlin Life — kulturforum/towers: Potsdamer Platz. Kollhoff-Tower (1999, dark brick, viewing platform), BahnTower (2000, glass, half round), Ritz-Carlton and Beisheim Center (2004), the two glass
// halls over the station (2006), the traffic tower (1924, copy of 1997), segments of the Wall, Weinhaus Huth (1912, Conrad Heidenreich and Paul Michel). Outlines and heights: data.js.
import { Build, M, sign, put, THREE } from '../kit.js';
import { Shell, skin, cell, parts, grow, ledge, out, PI, TAU, rnd } from './lib.js';
import { KOLL, BAHN, RITZ, BEIS, HUTH, PIANO } from './data.js';
import { show } from './forum.js';

const SANS = '700 {s}px "Helvetica Neue", Arial, sans-serif', SERIF = '600 {s}px Georgia, "Times New Roman", serif', poly = r => { const v = r.slice(5), P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i] / 10, v[i + 1] / 10]); return P; };
const BRICK = '#6d4b41', DARK = '#543a33', STONE = '#8f8d84';

/** The tower: height and outline of the platform, the brick block in its middle, the door of the lift. */
export const KT = { x: -2286, z: 1108, y: 98.3, roof: out([[40.2, -24.6], [12.4, -21.6], [12.6, -20], [-3.6, -18.2], [-2.2, -4.8], [5.7, 6.1], [41.7, -19.4]]), core: out([[2.7, -12], [22.7, -14.1], [6.5, -2.4], [3.4, -6.7]]), door: [-2272.6, 1112.4], doorYaw: 0.62 };
export const kollhoff = { n: 'Kollhoff-Tower', x: KT.x, z: KT.z, yaw: 0, far: 2600, near: 46, make(g) {
  const S = parts(KOLL, { b: { skin: 'tower', col: BRICK, roof: '#6f6b64', under: '#5f5a52', from: 7.6 } }), b = S.get('tower'), k = new Build(), a = new Shell(), ar = { ...cell('arcade') };
  // two storeys of stone at the bottom, the open walk under the brick on square columns
  for (const r of KOLL) { if (r[1] > 0) continue; const P = grow(poly(r), 0.14); a.ring(P, 0, 7.3, STONE, { bay: 5.3, st: 7.6 }); }
  for (const [x, z] of [[39.3, -29.1], [33.8, -28.5], [28.4, -27.9], [23.1, -27.3], [17.6, -26.7], [12.4, -26.1], [6.9, -25.5], [1.6, -24.9], [-3.9, -24.3], [-32, 32.8], [-0.8, 10.3], [-7.4, 14.9], [-14, 19.8], [-20.5, 24.6], [-27.1, 29.3]]) k.box(STONE, 1.05, 7.7, 1.05, x, 0, z, x > -5 && z < 0 ? -0.11 : 0.63);
  // ledges of stone at the setbacks, piers along the top, the parapet of the platform and the railing
  for (const [P, y] of [...KOLL.filter(r => r[2] > 20 && r[2] < 90).map(r => [poly(r), r[2]]), [KT.roof, KT.y], [KT.core, 101.4]]) { const Q = grow(P, 0.22), I = grow(P, -0.35); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length, L = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); if (L < 1.4) continue; const H = y === KT.y ? 0.68 : 1.15; b.wall(P[i], P[j], y, y + H, DARK, { n: 0 }); b.wall(I[j], I[i], y, y + H, DARK, { n: 0 }); ledge(k, STONE, [Q[i][0], y + H + 0.05, Q[i][1]], [Q[j][0], y + H + 0.05, Q[j][1]], 0.12, 0.72); if (H < 1) ledge(k, '#6d7477', [P[i][0], y + 1.14, P[i][1]], [P[j][0], y + 1.14, P[j][1]], 0.05); ledge(k, STONE, [Q[i][0], y - 0.35, Q[i][1]], [Q[j][0], y - 0.35, Q[j][1]], 0.3, 0.34); if (y > 90 && y < 100) for (let u = 1.3; u < L - 0.5; u += 2.65) { const f = u / L, x = P[i][0] + (P[j][0] - P[i][0]) * f, z = P[i][1] + (P[j][1] - P[i][1]) * f; k.box(DARK, 0.5, 2.1, 0.5, x, y + 0.2, z, -Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0])); } } }
  for (const [x, z, w] of [[-1.6, -13, 1.6], [15, -18.6, 0.2], [14, -2.2, 3.7]]) k.cyl('#5d6467', 0.09, 0.07, 1.15, x, KT.y, z, 8).at(x, KT.y + 1.25, z, w).box('#8d979b', 0.34, 0.26, 0.55, 0, 0, 0).box('#24282a', 0.24, 0.12, 0.06, 0, 0.07, -0.29).at();
  show(g, S); g.add(a.mesh(skin('arcade')), k.mesh(M.stone())); const [dx, dz] = [KT.door[0] - KT.x, KT.door[1] - KT.z]; g.add(put(sign('PANORAMAPUNKT', 5.2, 0.62, { color: '#f4efe0', bg: '#2a2f33', font: SANS, night: 0.9 }), dx - Math.sin(KT.doorYaw) * 2.2, 3.9, dz - Math.cos(KT.doorYaw) * 2.2, KT.doorYaw));
} };

const bahn = { n: 'BahnTower', x: -2280, z: 1033, yaw: 0, far: 2600, near: 40, make(g) {
  const P = grow(poly(BAHN[0]), 0.45), b = new Shell(), p = new Shell(), k = new Build(), c = cell('sheer'); b.ring(P, 5.4, 97.2, '#8b979e', c); b.ring(grow(P, -1.6), 0, 5.4, '#6f7a80', { ...c, st: 5.4 }); p.cap(P, 97.2, '#7d8385').cap(P, 5.4, '#a9adac', true); b.box('#8b979e', 46, 5.6, 11.5, 2, 97.2, 1, 0.105, { ...c, top: '#6d7375' });
  // silver ledges every fourth storey, columns under the round side, two masts
  for (let y = 5.4; y < 98; y += 14.4) P.forEach((a, i) => { const q = P[(i + 1) % P.length]; if (Math.hypot(a[0] - q[0], a[1] - q[1]) > 0.8) ledge(k, '#b9c0c3', [a[0], y, a[1]], [q[0], y, q[1]], 0.3, 0.3); }); const Q = grow(P, -0.9); for (let i = 1; i < Q.length; i += 3) k.cyl('#c3c8c9', 0.42, 0.42, 5.5, Q[i][0], 0, Q[i][1], 12); for (const x of [-8, 12]) k.cyl('#c3c8c9', 0.16, 0.06, 13, x, 102.8, 0, 8); g.add(b.mesh(skin('sheer')), p.mesh(M.stone()), k.mesh(M.metal()));
} };

const ritz = { n: 'The Ritz-Carlton', x: -2262, z: 950, yaw: 0, far: 1800, near: 40, make(g) {
  const S = parts(RITZ, { s: { skin: 'pale', col: '#d9cfb9', roof: '#8a867b', from: 5.4 } }), k = new Build(), a = new Shell(); for (const r of RITZ) { const P = grow(poly(r), 0.12), y = r[2]; if (y < 12) continue; a.ring(P, 0, 5.2, '#c9bfa9', { bay: 3.6, st: 5.3 }); const Q = grow(poly(r), 0.25); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (L < 1.5) return; for (const h of [5.3, y - 0.2, ...(y > 50 ? [23, y - 7.3] : [])]) ledge(k, '#c4b99f', [p[0], h, p[1]], [q[0], h, q[1]], 0.5, 0.55); if (y > 60) for (let u = 1.55; u < L; u += 3.1) k.box('#cbc0a8', 0.55, 7, 0.4, p[0] + (q[0] - p[0]) * u / L, y - 7.2, p[1] + (q[1] - p[1]) * u / L, -Math.atan2(q[1] - p[1], q[0] - p[0])); }); }
  // the canopy at the drive, lit at night
  k.box('#3a3733', 12.6, 0.35, 6.6, 8.6, 4.4, 32.3, 0.09); for (const x of [3.2, 14]) k.cyl('#8f7a48', 0.16, 0.16, 4.4, x, 0, 34.4, 10); const gl = new Build(); for (let i = 0; i < 6; i++) gl.box('#ffdf9c', 0.7, 0.05, 0.7, 4 + i * 1.9, 4.34, 32.6 - i * 0.16); show(g, S); g.add(a.mesh(skin('shop')), k.mesh(M.stone()), gl.mesh(M.glow(), false), put(sign('THE RITZ-CARLTON', 7.4, 0.55, { color: '#e8cf8e', font: SERIF, night: 1 }), 8.8, 5.2, 35.4, 0.09));
} };
const beis = { n: 'Beisheim Center', x: -2197, z: 949, yaw: 0, far: 1800, near: 32, make(g) {
  const P = poly(BEIS[0]), S = parts([['s', 0, 35.6, -1, 0, ...BEIS[0].slice(5)]], { s: { skin: 'pale', col: '#d6ccb7', roof: '#75806a', from: 5.4 } }), b = S.get('pale'), k = new Build(), a = new Shell(), T = out([[-18.6, -21.5], [12.8, -18.2], [16.4, 0.5], [8.6, 21.6], [-14.6, 19.4]]), U = out([[-17.4, -19.6], [10.4, -16.6], [12.6, 0], [6.4, 17.4], [-13.6, 15.6]]), c = { ...cell('pale'), from: 5.4 }; b.ring(T, 35.6, 60, '#d6ccb7', c).ring(U, 60, 67.5, '#d6ccb7', c); S.get('plain').cap(T, 60, '#75806a').cap(U, 67.5, '#8a867b'); a.ring(grow(P, 0.12), 0, 5.2, '#c9bfa9', { bay: 3.6, st: 5.3 });
  for (const [Q, y] of [[P, 5.3], [P, 35.4], [T, 59.8], [U, 67.3]]) { const q = grow(Q, 0.25); q.forEach((p, i) => { const r = q[(i + 1) % q.length]; ledge(k, '#c4b99f', [p[0], y, p[1]], [r[0], y, r[1]], 0.5, 0.55); }); } show(g, S); g.add(a.mesh(skin('shop')), k.mesh(M.stone()));
} };

// ── The two halls over the station: glass walls, a flat roof on slim steel, inside the stairs into the ground ──
const hall = (n, x, z) => ({ n, x, z, yaw: 6.6 * PI / 180 * -1, far: 700, near: 24, make(g) {
  const k = new Build(), c = new Build(), d = new Build(), gl = new Build(), W = 25.6, H = 9.2; k.box('#c9cdcc', W + 1.6, 0.55, W + 1.6, 0, H, 0).box('#aeb3b3', W + 1.7, 0.18, W + 1.7, 0, H - 0.12, 0); for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) { const u = -W / 2 + i * W / 8; k.box('#8e9598', 0.16, H, 0.26, u, 0, s * W / 2).box('#8e9598', 0.26, H, 0.16, s * W / 2, 0, u); } for (const y of [3.05, 6.1]) for (const s of [-1, 1]) k.box('#8e9598', W, 0.1, 0.12, 0, y, s * W / 2).box('#8e9598', 0.12, 0.1, W, s * W / 2, y, 0);
  for (const s of [-1, 1]) c.box('#b9d2da', W, H, 0.05, 0, 0, s * W / 2).box('#b9d2da', 0.05, H, W, s * W / 2, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('#d5d8d7', 0.3, 0.3, H, a * 7.4, 0, b * 7.4, 14);
  // the way down: dark floor, balustrade, two escalators and the lift
  d.box('#15181a', 14, 0.12, 9, 0, 0.1, 0); for (const s of [-1, 1]) { c.box('#cfe0e4', 14.2, 1.1, 0.05, 0, 0.1, s * 4.6); k.box('#aeb3b3', 14.3, 0.08, 0.1, 0, 1.2, s * 4.6); } for (let i = 0; i < 3; i++) { const v = -2.7 + i * 2.7; d.box('#2a2e31', 13, 0.3, 1.9, 0.2, 0.12, v); for (let j = 0; j < 14; j++) d.box(j % 2 ? '#6d7375' : '#565c5f', 0.42, 0.06, 1.7, 5.8 - j * 0.9, 0.42, v); for (const s of [-1, 1]) d.box('#1c1f21', 12.6, 0.9, 0.1, 0.3, 0.4, v + s * 0.95); } d.box('#8f9699', 2.4, 3.4, 2.4, 9.4, 0.1, 6.4).box('#2d3438', 1.3, 2.3, 2.5, 9.4, 0.1, 6.4);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) gl.box('#fff0cf', 0.5, 0.05, 0.5, -10 + i * 4, H - 0.18, -10 + j * 4); g.add(k.mesh(M.metal()), d.mesh(M.plain()), c.mesh(M.clear(), false), gl.mesh(M.glow(), false)); for (const [u, v, y] of [[0, W / 2 + 0.2, 0], [0, -W / 2 - 0.2, PI], [W / 2 + 0.2, 0, PI / 2], [-W / 2 - 0.2, 0, -PI / 2]]) g.add(put(sign('Bahnhof Potsdamer Platz', 12, 0.85, { color: '#ffffff', bg: '#20262a', font: SANS, night: 0.85 }), u, 7.4, v, y));
} });

// ── The traffic tower: five sides, a cabin for one policeman, the lamps lying next to each other ──
export const VT = { x: -2197.6, z: 1081.7, y: 3.55, r: 1.18 };
export const LAMP = ['#d8261c', '#f0b21c', '#2fb04a'];
export const verkehr = { n: 'Verkehrsturm', x: VT.x, z: VT.z, yaw: 0, far: 500, near: 16, make(g) {
  const k = new Build(), c = new Build(), G = '#2f4a42', P = (r, i, o = 0) => { const a = (i + o) / 5 * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; }, ring = (r0, r1, y, h, col) => k.add(new THREE.CylinderGeometry(r1, r0, h, 5, 1), col, 0, y + h / 2, 0); ring(1.75, 1.7, 0, 0.35, '#8d8b84'); for (let i = 0; i < 5; i++) { const [x, z] = P(1.12, i); k.bar(G, [x, 0.3, z], [x, 7, z], 0.17); const [a, b] = P(1.12, i + 1); for (const y of [1.8, 3.35]) k.bar(G, [x, y, z], [a, y, b], 0.1); } k.cyl(G, 0.42, 0.42, 3.2, 0, 0.3, 0, 12); ring(1.55, 1.55, VT.y - 0.2, 0.2, G); ring(1.32, 1.32, VT.y, 0.95, G);
  for (let i = 0; i < 5; i++) { const [x, z] = P(1.12, i, 0.5), y = (i + 0.5) / 5 * TAU; c.box('#cfe0e2', 1.2, 0.95, 0.03, x * 0.98, VT.y + 1, z * 0.98, y); k.box(G, 1.62, 0.86, 0.3, x * 0.96, VT.y + 1.98, z * 0.96, y).box('#e9e6da', 0.74, 0.74, 0.04, x * 0.96, VT.y + 3.0, z * 0.96, y).box('#22282a', 0.05, 0.3, 0.05, x * 1.0, VT.y + 3.36, z * 1.0, y).box('#22282a', 0.22, 0.05, 0.05, x * 1.0 + 0.08 * Math.cos(y), VT.y + 3.36, z * 1.0 - 0.08 * Math.sin(y), y); }
  ring(1.42, 1.42, VT.y + 2.84, 0.12, G); ring(1.18, 1.18, VT.y + 2.96, 0.85, G); ring(1.42, 0.2, VT.y + 3.8, 0.75, '#3a5a50'); k.cyl(G, 0.05, 0.03, 0.9, 0, VT.y + 4.5, 0, 6); g.add(k.mesh(M.metal()), c.mesh(M.clear(), false));
  // the lamps can change: one mesh for each colour, live.js sets the brightness
  g.userData.lamps = LAMP.map((col, j) => { const l = new Build(); for (let i = 0; i < 5; i++) { const [x, z] = P(1.12, i, 0.5), y = (i + 0.5) / 5 * TAU, u = (j - 1) * 0.5; l.add(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16).rotateX(PI / 2), '#ffffff', x * 1.12 + Math.cos(y) * u, VT.y + 2.41, z * 1.12 - Math.sin(y) * u, y); } const m = l.mesh(new THREE.MeshBasicMaterial({ name: 'Kulturforum_Lamp', color: col, toneMapped: false }), false); m.userData.col = new THREE.Color(col); g.add(m); return m; });
} };

/** Segments of the Wall beside the northern hall, in the line where it once ran. */
export const SEG = { x: -2193.4, z: 1006, yaw: PI / 2 + 0.06, n: 6 };
const mauer = { n: 'Mauersegmente', x: SEG.x, z: SEG.z, yaw: SEG.yaw, far: 350, near: 11, make(g) {
  const k = new Build(); for (let i = 0; i < SEG.n; i++) { const x = (i - 2.5) * 1.85, c = ['#a9a69c', '#b1ada2', '#a29f96'][i % 3]; k.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-1.05, 0], [0.5, 0], [0.5, 0.12], [0.12, 0.28], [0.08, 3.5], [-0.08, 3.5], [-0.12, 0.35], [-1.05, 0.14]].map(p => new THREE.Vector2(...p))), { depth: 1.2, bevelEnabled: false }).rotateY(-PI / 2).translate(0.6, 0, 0), c, x, 0.02, 0, 0); for (let j = 0; j < 4; j++) k.box(j % 2 ? '#8f8c83' : '#bab6ab', 0.25 + rnd(i, j) * 0.5, 0.2 + rnd(j, i) * 0.7, 0.01, x - 0.3 + rnd(i, j, 1) * 0.6, 0.6 + rnd(i, j, 2) * 2, 0.105 + 0.004 * j); } k.box('#4b4e4f', 1.1, 1.5, 0.08, -6.6, 0.5, 0.5).box('#4b4e4f', 0.1, 0.6, 0.1, -6.6, 0, 0.5); g.add(k.mesh(M.stone())); g.add(put(sign('Berliner Mauer\n1961 – 1989', 0.95, 0.5, { color: '#e9e7e0', bg: '#3b3e40', font: SANS, night: 0.3 }), -6.6, 1.6, 0.55, 0));
} };

// ── Weinhaus Huth: shell limestone, a round bay beside the entrance, a high roof ──
const huth = { n: 'Weinhaus Huth', x: -2295, z: 1179, yaw: 0, far: 700, near: 26, make(g) {
  const P = poly(HUTH[0]), b = new Shell(), a = new Shell(), r = new Shell(), k = new Build(), c = { ...cell('huth'), from: 5.1 }, C = '#cfc3a6'; b.ring(P, 4.9, 21.6, C, c); a.ring(grow(P, 0.08), 0, 4.9, '#bdb092', { bay: 3.4, st: 5.1 }); const I = grow(P, -2.1); P.forEach((p, i) => { const j = (i + 1) % P.length; if (Math.hypot(P[j][0] - p[0], P[j][1] - p[1]) > 1.2) r.quad([p[0], 21.6, p[1]], [P[j][0], 21.6, P[j][1]], [I[j][0], 26.4, I[j][1]], [I[i][0], 26.4, I[i][1]], '#6d4a3e'); }); r.cap(P, 21.6, '#6d4a3e').cap(I, 26.4, '#77736a');
  const Q = grow(P, 0.2); Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (L < 0.25) return; for (const [y, t] of [[4.9, 0.34], [8.9, 0.14], [21.3, 0.5]]) ledge(k, '#d9ceb2', [p[0], y, p[1]], [q[0], y, q[1]], t, t); if (L > 6) for (let u = 1.6; u < L - 1; u += 3) { const f = u / L, w = -Math.atan2(q[1] - p[1], q[0] - p[0]), m = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], n = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L]; k.box('#5d3d33', 1.5, 1.9, 1.6, m[0] - n[0] * 1.1, 22.6, m[1] - n[1] * 1.1, w).box('#2a3033', 1, 1.3, 1.66, m[0] - n[0] * 1.1, 22.9, m[1] - n[1] * 1.1, w); } });
  g.add(b.mesh(skin('huth')), a.mesh(skin('shop')), r.mesh(M.stone()), k.mesh(M.stone())); const [A, B] = [[-12.9, -4.9], [-5.4, -10.4]], w = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; g.add(put(sign('WEINHAUS HUTH', 6.4, 0.6, { color: '#3b3226', font: SERIF, day: 0, night: 0.6 }), m[0] - 0.45 * Math.sin(-w + 0), 5.5, m[1] - 0.45 * Math.cos(w), w + PI));
} };
// ── The tower across the street (Renzo Piano, late 1990s): terracotta, and towards the square a wedge of pure glass ──
const piano = { n: 'Potsdamer Platz 11', x: -2257, z: 1145, yaw: 0, far: 2200, near: 34, make(g) {
  const S = parts(PIANO, { t: { skin: 'terra', col: '#c4a084', roof: '#8c8474', under: '#8c7a68', from: 7.6 }, p: { skin: 'sheer', col: '#a9b2b4', roof: '#8d8579', under: '#9aa09f' } }), k = new Build(), P = '#b3937a', a = new Shell(), ss = { bay: 3.6, st: 7.4 }; for (const r of PIANO) { const Q = poly(r); if (r[2] < 20) continue; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], L = Math.hypot(p[0] - q[0], p[1] - q[1]); if (L > 3) ledge(k, r[0] === 't' ? P : '#c3c8c9', [p[0], r[2] + 0.2, p[1]], [q[0], r[2] + 0.2, q[1]], 0.4, 0.3); }); }
  for (const r of PIANO) if (r[0] === 't' && !r[1]) a.ring(grow(poly(r), 0.1), 0, 7.4, '#9c8472', ss);
  for (let y = 11; y < 74; y += 3.65) k.bar('#c9cecf', [30.6, y, -35.9], [37.5, y - 0.4, -42.6], 0.1); show(g, S); g.add(a.mesh(skin('shop')), k.mesh(M.stone()));
} };
export const TOWERS = [kollhoff, piano, bahn, ritz, beis, hall('Bahnhof Potsdamer Platz', -2217.9, 1014.2), hall('Bahnhof Potsdamer Platz, Südhalle', -2204, 1138.2), verkehr, mauer, huth];
