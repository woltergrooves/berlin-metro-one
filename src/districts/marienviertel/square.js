// Berlin Life — marienviertel/square: the Neptunbrunnen and the paving round it. By Reinhold Begas (1831 to 1911), finished in 1891 for the square in front of the palace, here since 1969. Neptune on a shell that four
// tritons carry, four women on the rim for the Rhine, the Elbe, the Oder and the Vistula, animals that spout water, a basin of red granite in four lobes. The figures are our own and simple.
// The circle with its eight bands, the red paving and the twelve planted triangles (all sides 18 metres, the two in the west 21) were read off the aerial view of 2025.
import { Skin, Pave, limb, egg, pool, spray, inside, near, rnd, PI, TAU } from './lib.js';
import { M, THREE, many, sign, put } from '../kit.js';
import { season } from '../../state/Season.js';

export const N = [-96.7, -24.3], TURN = -0.131, R = 25.8;
/** Triangles with flowers; the third number says along which side the long bench stands (from that corner to the next). */
export const BEDS = [
  [[-95.2, -58.5], [-80.5, -69.1], [-78.7, -51.2], 2], [[-77.5, -68.3], [-60.9, -61.2], [-75.4, -50.3]], [[-77.2, -71.1], [-62.8, -82.1], [-61, -64.3]], [[-60.2, -81.5], [-44.3, -74.3], [-58.1, -63.3]], [[-59.8, -83.8], [-45.6, -94.8], [-43.6, -77.4], 1],
  [[-47.9, -50.2], [-33.6, -61.2], [-31.4, -43.6]], [[-30.4, -60.8], [-13.8, -53.5], [-28.5, -42.1], 0], [[-65.5, -36.8], [-51.1, -47.8], [-48.8, -30.4]], [[-47.8, -46.8], [-31.5, -40.1], [-45.9, -29.4]], [[-65.5, -33.6], [-48.5, -26.9], [-63.6, -16], 2],
  [[-146.1, -21], [-129.3, -33.2], [-127.3, -12.3], 1], [[-117.5, 1], [-97.4, 9], [-115.9, 20.9], 0],
];
const RED = [[-99.6, -40], [-99.9, -62.6], [-85.3, -72], [-70, -84.5], [-62.5, -95], [-59, -103.2], [-33, -121.8], [-23.6, -114.5], [-32, -106.8], [-29.6, -84], [-20, -90], [-19, -82], [-9.2, -81], [-20, -73], [0.4, -63], [-18.2, -48.5], [-27.3, -41], [-41.8, -29.2], [-56, -6.4], [-72.8, -13.9], [-85, -20]];
const RED_W = [[-120.9, -33.7], [-129.7, -37.2], [-146, -26.3], [-156.5, -16], [-119.5, 29], [-107, 27], [-93, 11], [-93.4, 1.4], [-95, -24]];
const GREY = [[-135.5, -124], [-155, -109.5], [-170, -98.5], [-186, -86], [-185, -72], [-163.7, -55], [-148.7, -42], [-129.7, -37.2], [-120.9, -33.7], [-105, -30], [-99.6, -40], [-99.9, -62.6], [-102.4, -81]];
const GREY_E = [[-93.4, 1.4], [-93, 11], [-78.7, 11], [-60.7, 26], [-48.7, 18], [-50.7, -3.7], [-56, -6.4], [-72.8, -13.9], [-90, -15]];
const COBBLE = [[-135.5, -124], [-110.8, -144.4], [-104, -138], [-60, -130], [-34.5, -124.6], [-34, -121.2], [-60.5, -101.7], [-95.2, -77.6], [-102.4, -81]];
/** The lawn inside the ring of old trees stays green. */
const LAWN = Array.from({ length: 14 }, (_, i) => [-131.5 + Math.cos(i / 14 * TAU) * (15 + rnd(i) * 3), -84 + Math.sin(i / 14 * TAU) * (12 + rnd(i, 1) * 3)]);
export const PAVED = [RED, RED_W, GREY, GREY_E, COBBLE];

/** Tells the city what lies here now: people walk on it, no grass grows, nobody has a picnic. Once per tile. */
const done = new WeakSet();
export function tell(stream) {
  let news = false;
  for (const [x, z] of [[-60, -60], [20, -60], [-60, 20]]) { const t = stream.tileAt?.(x, z); if (!t?.nav || done.has(t.nav)) continue; done.add(t.nav); news = true; const X = t.cx - 250, Z = t.cz - 250; for (let j = Math.max(0, Math.floor(-146 - Z)); j < Math.min(500, 30 - Z); j++) for (let i = Math.max(0, Math.floor(-187 - X)); i < Math.min(500, 2 - X); i++) { const o = j * 500 + i, v = t.nav[o]; if (v !== 5 && v !== 6 && v !== 0) continue; const x = X + i + 0.5, z = Z + j + 0.5; if (BEDS.some(b => inside(b.slice(0, 3), x, z))) { t.nav[o] = 0; continue; } if (inside(LAWN, x, z)) continue; if (Math.hypot(x - N[0], z - N[1]) < R || PAVED.some(P => inside(P, x, z))) t.nav[o] = 2; } }
  return news;
}

/** Outline of the basin, moved outwards by d: four circles with a short straight piece between them. */
const lobes = d => { const C = 3.96, r = 3.25 + d, s = 5.6 + d, h = Math.sqrt(r * r - (s - C) ** 2), a0 = Math.atan2(-h, s - C), a1 = Math.atan2(s - C, -h), P = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18, x = C + Math.cos(a) * r, z = C + Math.sin(a) * r, t = q * PI / 2; P.push([x * Math.cos(t) - z * Math.sin(t), x * Math.sin(t) + z * Math.cos(t)]); } return P; };
const DARK = '#424f48', MID = '#5c6d64', LIGHT = '#8a9d93', GRANITE = '#7a544c', GRANITE2 = '#8b655b', STEP = '#8f877e';
const pose = (k, x, y, z, yaw, s) => { k.m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(s, s, s)); };
/** Body from the hips up, leaning by l: hips at (0, 0, 0), looks to +z. arms = [[elbow, hand] left, right]. */
function torso(k, col, { l = 0, broad = 0.24, arms, hair = 1, beard = 0 }) {
  egg(k, col, broad * 0.95, 0.2, 0.19, 0, 0.06, 0); limb(k, col, [0, 0, 0], [0, 0.34, l * 0.5], broad * 0.72, broad * 0.8, 9); egg(k, col, broad * 1.12, 0.22, 0.17, 0, 0.44, l * 0.7); limb(k, col, [0, 0.56, l * 0.8], [0, 0.74, l], 0.075, 0.07); egg(k, col, 0.105, 0.14, 0.12, 0, 0.84, l + 0.02); if (hair) { egg(k, DARK, 0.125, 0.13, 0.13, 0, 0.88, l - 0.035); egg(k, DARK, 0.08, 0.1, 0.09, 0, 0.8, l - 0.14); } if (beard) { egg(k, DARK, 0.1, 0.17, 0.08, 0, 0.7, l + 0.1); for (let i = 0; i < 5; i++) k.bar(LIGHT, [Math.sin(i - 2) * 0.1, 0.95, l + Math.cos(i - 2) * 0.1], [Math.sin(i - 2) * 0.13, 1.08, l + Math.cos(i - 2) * 0.13], 0.025); }
  arms.forEach(([e, h], i) => { const s = [(i ? 1 : -1) * broad * 1.05, 0.54, l * 0.75]; limb(k, col, s, e, 0.075, 0.06); limb(k, col, e, h, 0.06, 0.042); });
}
/** A woman sitting on the rim, her cloth over the edge. what: 0 net and grapes · 1 ears of corn and fruit · 2 a goat and a skin · 3 blocks of wood */
function river(k, x, z, yaw, what) {
  pose(k, x, 1.0, z, yaw, 1.45); const up = what % 2; torso(k, MID, { l: -0.04, broad: 0.21, arms: [[[-0.36, 0.3, 0.08], [-0.42, 0.02, 0.2]], up ? [[0.36, 0.36, 0.14], [0.2, 0.42, 0.36]] : [[0.38, 0.28, 0.02], [0.5, 0.0, -0.06]]] });
  for (const q of [-1, 1]) { const kx = q * 0.17 + (up ? 0.06 : -0.06); limb(k, MID, [q * 0.12, 0.04, 0.02], [kx, 0.1, 0.52], 0.13, 0.1); limb(k, MID, [kx, 0.1, 0.52], [kx + q * 0.05, -0.42, 0.6 + (q * (up ? 1 : -1) > 0 ? 0.12 : -0.06)], 0.09, 0.05); egg(k, MID, 0.055, 0.045, 0.12, kx + q * 0.05, -0.45, 0.68 + (q * (up ? 1 : -1) > 0 ? 0.12 : -0.06)); }
  k.add(new THREE.CylinderGeometry(0.3, 0.42, 0.42, 9, 1, true), DARK, 0, -0.12, 0.24); egg(k, DARK, 0.34, 0.12, 0.36, 0, 0.02, 0.18); for (let i = 0; i < 6; i++) k.bar(LIGHT, [-0.28 + i * 0.11, 0.08, 0.4], [-0.32 + i * 0.13, -0.36, 0.5], 0.035);
  if (what === 0) { for (let i = 0; i < 9; i++) egg(k, DARK, 0.06, 0.06, 0.06, 0.52 + (i % 3) * 0.08, 0.02 + (i / 3 | 0) * 0.08, 0.02 + (i % 2) * 0.07, 0, 6); for (let i = 0; i < 5; i++) k.bar(LIGHT, [-0.75, -0.05 + i * 0.07, 0.3 - i * 0.05], [-0.35, 0.02 + i * 0.05, 0.42 - i * 0.05], 0.018).bar(LIGHT, [-0.7 + i * 0.08, -0.08, 0.4], [-0.66 + i * 0.07, 0.3, 0.12], 0.018); }
  else if (what === 1) { for (let i = 0; i < 7; i++) limb(k, LIGHT, [0.2, 0.3, 0.34], [0.05 + i * 0.07, 0.86, 0.3 + (i % 3) * 0.06], 0.012, 0.03, 5); for (let i = 0; i < 6; i++) egg(k, DARK, 0.09, 0.08, 0.09, -0.55 - (i % 3) * 0.13, 0.02 + (i / 3 | 0) * 0.12, 0.05 + (i % 2) * 0.1, 0, 7); }
  else if (what === 2) { egg(k, DARK, 0.16, 0.17, 0.3, 0.66, 0.16, 0.1); egg(k, DARK, 0.08, 0.1, 0.14, 0.66, 0.4, 0.42); for (const q of [-1, 1]) limb(k, LIGHT, [0.66 + q * 0.04, 0.47, 0.38], [0.66 + q * 0.12, 0.64, 0.26], 0.025, 0.008, 5); }
  else for (let i = 0; i < 6; i++) k.box(i % 2 ? DARK : MID, 0.62, 0.13, 0.15, 0.72, -0.06 + (i / 3 | 0) * 0.14, -0.12 + (i % 3) * 0.17, (i % 2) * 0.12);
  k.at();
}
function triton(k, a) {
  const S = Math.sin(a), C = Math.cos(a); pose(k, S * 2.55, 2.05, C * 2.55, a, 1.55); torso(k, MID, { l: -0.16, broad: 0.29, arms: [[[-0.46, 0.72, 0.02], [-0.3, 1.16, -0.3]], [[0.46, 0.72, 0.02], [0.3, 1.16, -0.3]]] }); for (const q of [-1, 1]) { const T = [[q * 0.14, 0, 0], [q * 0.32, -0.34, 0.26], [q * 0.62, -0.62, 0.2], [q * 0.92, -0.62, -0.06], [q * 1.02, -0.34, -0.22]]; for (let i = 0; i < 4; i++) limb(k, i % 2 ? DARK : MID, T[i], T[i + 1], 0.19 - i * 0.035, 0.155 - i * 0.035); k.add(new THREE.ConeGeometry(0.2, 0.36, 5).scale(1, 1, 0.3), LIGHT, q * 1.02, -0.12, -0.24); } k.at();
}
function animal(k, i) {
  const a = PI / 4 + i * PI / 2, x = Math.cos(a) * 5.75, z = Math.sin(a) * 5.75; pose(k, x, 0.72, z, Math.atan2(-x, -z), 1.3);
  if (i === 0) { egg(k, DARK, 0.5, 0.26, 0.6, 0, 0.12, 0); egg(k, MID, 0.4, 0.3, 0.48, 0, 0.16, 0); limb(k, MID, [0, 0.12, 0.5], [0, 0.42, 0.85], 0.12, 0.1); egg(k, MID, 0.12, 0.1, 0.17, 0, 0.46, 0.92); for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) egg(k, MID, 0.22, 0.05, 0.12, u * 0.52, 0.02, v * 0.36, u * v * 0.5); }
  else if (i === 1) { limb(k, DARK, [0, 0.1, -1], [0, 0.2, 0.1], 0.1, 0.24); limb(k, DARK, [0, 0.2, 0.1], [0, 0.34, 0.6], 0.24, 0.16); k.box(MID, 0.24, 0.07, 0.62, 0, 0.42, 0.9).box(MID, 0.22, 0.06, 0.55, 0, 0.26, 0.86); for (let j = 0; j < 9; j++) k.spire(LIGHT, 0.07, 0.13, 0, 0.24 + j * 0.02, -0.7 + j * 0.13, 4); for (const q of [-1, 1]) limb(k, DARK, [q * 0.2, 0.15, 0.2], [q * 0.46, 0, 0.34], 0.08, 0.06); }
  else if (i === 2) { limb(k, MID, [0, 0.05, -0.8], [0, 0.22, 0], 0.12, 0.3); limb(k, MID, [0, 0.22, 0], [0, 0.75, 0.3], 0.3, 0.17); egg(k, MID, 0.15, 0.14, 0.2, 0, 0.88, 0.4); for (const q of [-1, 1]) { egg(k, DARK, 0.26, 0.05, 0.12, q * 0.42, 0.05, 0.12, q * 0.6); egg(k, DARK, 0.18, 0.04, 0.1, q * 0.16, 0.04, -0.94, q); } }
  else { for (let j = 0; j < 12; j++) { const t = j / 12 * TAU * 1.4, u = (j + 1) / 12 * TAU * 1.4; limb(k, j % 2 ? DARK : MID, [Math.sin(t) * 0.4, 0.05 + j * 0.05, Math.cos(t) * 0.4], [Math.sin(u) * 0.4, 0.1 + j * 0.05, Math.cos(u) * 0.4], 0.1, 0.1, 6); } limb(k, MID, [Math.sin(TAU * 1.4) * 0.4, 0.68, Math.cos(TAU * 1.4) * 0.4], [0, 1.05, 0.5], 0.1, 0.09); egg(k, MID, 0.11, 0.08, 0.17, 0, 1.08, 0.62); }
  k.at();
}
/** Strips of water along parabolas: from, to, height of the arc, width. */
function jets(L) {
  const P = [], T = [], F = []; for (const [a, b, h, w, n = 9] of L) { const d = [b[0] - a[0], b[2] - a[2]], l = Math.hypot(...d) || 1, s = [-d[1] / l, d[0] / l], at = t => [a[0] + d[0] * t, a[1] + (b[1] - a[1]) * t + 4 * h * t * (1 - t), a[2] + d[1] * t]; for (const flat of [0, 1]) for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), W = t => w * (0.35 + t), A = W(i / n), B = W((i + 1) / n), V = (c, e) => (flat ? [c[0] + s[0] * e, c[1], c[2] + s[1] * e] : [c[0], c[1] + e * 0.9, c[2]]); const Q = [V(p, -A), V(p, A), V(q, B), V(q, -B)], U = [[0, i / n], [1, i / n], [1, (i + 1) / n], [0, (i + 1) / n]]; for (const j of [0, 1, 2, 0, 2, 3]) { P.push(...Q[j]); T.push(...U[j]); F.push(0, 1, 0); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(F, 3)); const m = new THREE.Mesh(g, spray()); m.renderOrder = 530; return m;
}
/** Low roses: two crossed pictures, leaves and flowers drawn here. In winter only stalks. */
function tuft() { const P = [], T = [], F = []; for (const a of [0.3, 1.85]) { const c = Math.cos(a) * 0.62, d = Math.sin(a) * 0.62; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1], [0, 0]]) { P.push((u * 2 - 1) * c, v * 0.62, (u * 2 - 1) * d); T.push(u, v); F.push(0, 1, 0); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(F, 3)); return g; }
function leaves(summer) {
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 256; c.height = 128; q.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = 40 + rnd(i) * 176, t = x + (x - 128) * 0.25 + (rnd(i, 1) - 0.5) * 20, h = 60 + rnd(i, 2) * 56 * (1 - Math.abs(x - 128) / 150); q.strokeStyle = summer ? '#3c4a20' : ['#5a4a34', '#6b5a3e', '#4b3f2f'][i % 3]; q.lineWidth = 2.4; q.beginPath(); q.moveTo(x, 128); q.quadraticCurveTo(x, 128 - h * 0.6, t, 128 - h); q.stroke(); if (!summer) continue; for (let j = 0; j < 9; j++) { const k = 0.15 + rnd(i, j, 3) * 0.85; q.fillStyle = ['#4c5e27', '#5c6f30', '#41522a', '#6d7a38'][(i + j) % 4]; q.beginPath(); q.ellipse(x + (t - x) * k + (rnd(i, j) - 0.5) * 26, 128 - h * k, 9, 5, rnd(j, i) * 6, 0, 7); q.fill(); } }
  if (summer) for (let i = 0; i < 9; i++) { const x = 45 + rnd(i, 7) * 166, y = 24 + rnd(i, 8) * 52; for (let j = 0; j < 5; j++) { q.fillStyle = j ? ['#a02a36', '#b83e49', '#8a2230'][(i + j) % 3] : '#d06a70'; q.beginPath(); q.arc(x + Math.sin(j * 1.57) * (j ? 4.5 : 0), y + Math.cos(j * 1.57) * (j ? 4 : 0), 5.2, 0, 7); q.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 3; return t;
}
export const running = (month, hour) => month >= 4 && month <= 10 && hour >= 8 && hour < 23;

export const NEPTUN = { n: 'Neptunbrunnen', x: N[0], z: N[1], far: 1200, near: 24, make(g) {
  // ── Paving ──
  const p = new Pave(...N); p.poly(GREY, 0.02, '#87847b', 0).poly(GREY_E, 0.02, '#87847b', 0).poly(LAWN, 0.02, '#4c5a30', 5).poly(COBBLE, 0.02, '#7f746a', 2).poly(RED, 0.03, '#866d68', 0).poly(RED_W, 0.03, '#866d68', 0);
  for (const f of [-0.35, 0.35]) p.strip([-61, -102.4 + f], [-34, -122.3 + f], 0.3, 0.03, '#76726a'); p.ring(...N, 0, R, 0.04, '#75736b', 1).ring(...N, R - 1.2, R, 0.04, '#98938a', 4, 96).ring(...N, 10.6, 11.8, 0.04, '#98938a', 4); for (let i = 0; i < 8; i++) { const a = -TURN + i * PI / 4, u = r => [N[0] + Math.cos(a) * r, N[1] + Math.sin(a) * r]; p.strip(u(11.7), u(R - 1.1), i % 2 ? 1.1 : 1.95, 0.04, '#918a7b'); }
  // ── Beds with their kerbs, long benches ──
  const k = new Skin(...N), L = [], summer = season.month > 4 && season.month < 11, G = ['#ffffff', '#e4e6d2', '#d2d8bc', '#f4ead8']; for (const b of BEDS) { const T = b.slice(0, 3), m = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3]; p.poly(T, 0.05, '#5b4d33', 3); T.forEach((a, i) => { const c = T[(i + 1) % 3], l = Math.hypot(c[0] - a[0], c[1] - a[1]), y = Math.atan2(-(c[1] - a[1]), c[0] - a[0]), q = k.l((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); k.box('#bcb5a6', l + 0.12, 0.17, 0.18, q[0], 0, q[1], y); if (b[3] === i) { const n = [(a[0] + c[0]) / 2 - m[0], (a[1] + c[1]) / 2 - m[1]], d = Math.hypot(...n), o = (v, u = 0) => [q[0] + n[0] / d * v + (c[0] - a[0]) / l * u, q[1] + n[1] / d * v + (c[1] - a[1]) / l * u]; const w = o(0.32), s = o(0.68); k.box('#aaa498', l - 0.6, 0.86, 0.3, w[0], 0, w[1], y).box('#3e362e', l - 0.8, 0.09, 0.5, s[0], 0.42, s[1], y); for (let j = 0; j < 7; j++) { const f = o(0.68, (j - 3) * (l - 1.6) / 6); k.box('#8f897d', 0.22, 0.42, 0.4, f[0], 0, f[1], y); } } });
    for (let i = 0; i < 132; i++) { let u = rnd(m[0], i), v = rnd(m[1], i, 3); if (u + v > 1) { u = 1 - u; v = 1 - v; } const f = 0.93, X = m[0] + (T[0][0] + (T[1][0] - T[0][0]) * u + (T[2][0] - T[0][0]) * v - m[0]) * f, Z = m[1] + (T[0][1] + (T[1][1] - T[0][1]) * u + (T[2][1] - T[0][1]) * v - m[1]) * f, h = rnd(X, Z), q = 0.95 + rnd(Z, i) * 0.6; L.push([X - N[0], 0.03, Z - N[1], h * 6, q, q * (0.7 + h * 0.5), q, G[i % G.length]]); } }
  const F = new THREE.Group(), st = new Skin(), k2 = new Skin(); F.rotation.y = TURN;
  // ── Steps, basin, rim ──
  const top = (P, h, col, holes = [], y = 0) => st.slab(col, P, h, y, holes); top(Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * TAU) * 10.4, Math.sin(i / 48 * TAU) * 10.4]), 0.1, STEP); top(lobes(1.75), 0.24, '#857d75'); top(lobes(1.05), 0.4, STEP); top(lobes(0.34), 0.62, GRANITE); top(lobes(0.24), 0.96, GRANITE, [lobes(-0.22)]); top(lobes(0.38), 0.13, GRANITE2, [lobes(-0.34)], 0.94);
  for (let i = 0; i < 4; i++) { st.at(0, 0, 0, i * PI / 2).box(STEP, 4.4, 0.32, 3.1, 0, 0, 7.1).box(GRANITE, 3.5, 0.98, 2.35, 0, 0, 6.45).box(GRANITE2, 3.7, 0.12, 2.5, 0, 0.94, 6.45).at(); river(k2, Math.sin(i * PI / 2) * 6.98, Math.cos(i * PI / 2) * 6.98, i * PI / 2, i); animal(k2, i); triton(k2, PI / 4 + i * PI / 2); }
  // ── The rock, the shell, Neptune ──
  k2.lathe(DARK, [[3.75, 0.55], [3.65, 1], [3.1, 1.6], [2.75, 2.3], [2.4, 3], [2.2, 3.5]], 0, 0, 0, 11); for (let i = 0; i < 64; i++) { const a = i * 2.4, y = 0.5 + i / 64 * 2.9, r = 3.62 - (y - 0.5) * 0.52; k2.add(new THREE.IcosahedronGeometry(1, 0).scale(0.5 + rnd(i, 1) * 0.4, 0.34 + rnd(i, 2) * 0.3, 0.42 + rnd(i, 3) * 0.3).rotateY(rnd(i, 4) * 6).rotateX(rnd(i, 5) - 0.5), ['#39443e', '#48554d', '#424f48'][i % 3], Math.cos(a) * r, y, Math.sin(a) * r); }
  k2.lathe(MID, [[0.6, 3.3], [1.9, 3.7], [2.55, 4.25], [2.65, 4.5], [2.45, 4.45], [1.7, 4.15], [0, 4.1]], 0, 0, 0, 20); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k2.bar(LIGHT, [Math.sin(a) * 1.2, 3.55, Math.cos(a) * 1.2], [Math.sin(a) * 2.62, 4.42, Math.cos(a) * 2.62], 0.12); } for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.26, b = (i - 4) * 0.26, V = (q, r) => [Math.sin(q) * r, 4.2 + Math.cos(q) * r * 1.02, -0.75 - r * 0.32]; k2.bar(LIGHT, V(a, 0.3), V(a, 2.5), 0.15); if (i < 10) k2.quad(V(b, 0.3), V(a, 0.3), V(a, 2.4), V(b, 2.4), MID).quad(V(a, 0.3), V(b, 0.3), V(b, 2.4), V(a, 2.4), DARK); }
  pose(k2, 0, 4.95, -0.1, 0, 2.7); torso(k2, MID, { l: -0.08, broad: 0.29, beard: 1, arms: [[[-0.44, 0.36, 0.1], [-0.36, 0.16, 0.36]], [[0.5, 0.5, 0.1], [0.62, 0.74, 0.24]]] }); for (const [q, kn, f] of [[-1, [-0.22, 0.12, 0.52], [-0.3, -0.3, 0.44]], [1, [0.24, 0.2, 0.5], [0.3, -0.24, 0.72]]]) { limb(k2, MID, [q * 0.13, 0, 0.02], kn, 0.15, 0.11); limb(k2, MID, kn, f, 0.1, 0.055); egg(k2, MID, 0.055, 0.045, 0.12, f[0], f[1] - 0.02, f[2] + 0.07); } egg(k2, DARK, 0.4, 0.14, 0.36, 0, -0.04, 0.12); limb(k2, DARK, [-0.3, 0.05, 0.2], [-0.5, -0.3, 0.3], 0.16, 0.1); k2.at();
  { const a = [1.55, 4.55, 0.75], b = [1.85, 8.7, 0.35], H = [1.87, 9, 0.32]; limb(k2, LIGHT, a, b, 0.06, 0.05, 6); k2.box(LIGHT, 0.86, 0.09, 0.09, ...H.map((v, i) => v - (i === 1 ? 0.3 : 0))); for (const q of [-1, 0, 1]) k2.bar(LIGHT, [H[0] + q * 0.38, 8.72, H[2]], [H[0] + q * 0.4, q ? 9.5 : 9.85, H[2]], 0.07).spire(LIGHT, 0.11, 0.24, H[0] + q * 0.4, q ? 9.45 : 9.8, H[2], 4); } for (const [x, z, y] of [[-1.7, 0.9, 1], [1.2, 1.7, -0.4], [-1.2, -1.5, 2.6]]) { pose(k2, x, 4.55, z, y, 0.85); torso(k2, LIGHT, { broad: 0.2, arms: [[[-0.3, 0.5, 0.16], [-0.2, 0.72, 0.3]], [[0.34, 0.3, 0.16], [0.4, 0.1, 0.3]]] }); for (const q of [-1, 1]) limb(k2, LIGHT, [q * 0.1, 0, 0.04], [q * 0.18, -0.06, 0.42], 0.1, 0.06); k2.at(); }
  const w = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(lobes(-0.2).map(q => new THREE.Vector2(q[0], -q[1])))).rotateX(-PI / 2), pool()); w.position.y = 0.8; w.receiveShadow = true;
  // ── Water: from the animals to the middle, over the edge of the shell, between the tritons ──
  const J = []; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, c = Math.cos(a), s = Math.sin(a), y = [1.35, 1.25, 1.9, 2.15][i], r = 4.55; J.push([[c * r, y, s * r], [c * 2.7, 1.5, s * 2.7], 1.3, 0.13]); for (const q of [-0.5, 0, 0.5]) { const b = i * PI / 2 + q * 0.7, C = Math.cos(b), S = Math.sin(b); J.push([[C * 2.6, 4.4, S * 2.6], [C * 4.2, 0.82, S * 4.2], 0.55, 0.22]); } } for (let i = 0; i < 5; i++) { const b = i * 1.257 + 0.3; J.push([[Math.cos(b) * 0.9, 4.3, Math.sin(b) * 0.9 + 0.2], [Math.cos(b) * 3.5, 0.9, Math.sin(b) * 3.5], 1.5, 0.12]); }
  const jet = jets(J); g.userData.water = [jet, w]; F.add(st.mesh(M.stone()), k2.mesh(M.metal()), w, jet);
  // ── The board ──
  { const [x, z] = k.l(...BOARD), y = BYAW; for (const q of [-0.62, 0.62]) k.box('#3f4340', 0.07, 1.5, 0.07, x + Math.cos(y) * q, 0, z - Math.sin(y) * q); k.box('#3f4340', 1.3, 0.86, 0.05, x, 0.78, z, y); g.add(put(sign('NEPTUNBRUNNEN\nReinhold Begas\n1891', 1.2, 0.76, { color: '#2c3a34', bg: '#e9e6da', day: 0.04, night: 0.1, font: '700 {s}px Georgia, serif' }), x + Math.sin(y) * 0.04, 1.21, z + Math.cos(y) * 0.04, y)); }
  const bush = many(tuft(), new THREE.MeshLambertMaterial({ name: 'Marien_bush', map: leaves(summer), alphaTest: 0.4 }), L, false); bush.material.userData.outdoor = true; bush.receiveShadow = true; g.userData.bush = bush;
  g.add(p.mesh(0.64), k.mesh(M.stone()), bush, F);
} };
export const BOARD = [-119.6, -33.4], BYAW = -1.95, READ = [-121.2, -34];
export const atBasin = (x, z) => near(x, z, N, 13);
