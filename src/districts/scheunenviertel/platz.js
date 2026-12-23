// Berlin Life — scheunenviertel/platz: Hackescher Markt and the bank of the Spree. The market stands on Thursdays (9 to 18) and Saturdays (10 to 18), the dance floor by the water from May to
// September. Both are only there when they are there: live.js builds them on arrival and takes them away again.
import { M, THREE, picture } from '../kit.js';
import { Skin, Sheet, PI, TAU, rnd } from './lib.js';

// ── The market: two rows along the road, tables under awnings ──
const DIR = [0.818, 0.575], OUT = [-0.575, 0.818], R0 = Math.atan2(OUT[0], OUT[1]);
/** [x, z, yaw, awning, sign, what lies there] */
export const STALLS = [
  ...[['#3f7a55', 'Obst & Gemüse', 'obst'], ['#b8463a', 'Käse', 'kaese'], ['#e0b03c', 'Blumen', 'blumen'], ['#2f5c7f', 'Fisch', 'fisch'], ['#7a4a6a', 'Honig & Kerzen', 'honig'], ['#8a5a34', 'Brot aus dem Holzofen', 'brot'], ['#4a6a3a', 'Kräuter', 'obst']].map(([c, s, k], i) => [-371.5 + DIR[0] * i * 5.6, -441 + DIR[1] * i * 5.6, R0, c, s, k]),
  ...[['#c85a3a', 'Hüte & Schals', 'hut'], ['#5a6b7a', 'Keramik', 'topf'], ['#b88a2a', 'Suppe', 'suppe'], ['#6a3a4a', 'Schmuck', 'hut']].map(([c, s, k], i) => [-371.5 + DIR[0] * (i + 2.6) * 5.6 + OUT[0] * 8.2, -441 + DIR[1] * (i + 2.6) * 5.6 + OUT[1] * 8.2, R0 + PI, c, s, k]),
];
export const marketDay = (wd, h) => (wd === 3 ? h >= 9 && h < 18 : wd === 5 && h >= 10 && h < 18);
const WARE = { obst: ['#c8342a', '#7f9a3a', '#e0912a', '#5a7a34'], kaese: ['#efe0b0', '#e8c25a', '#d98f3a', '#f4efe0'], blumen: ['#d8325a', '#f0c23a', '#7a5aa8', '#f4f0ea'], fisch: ['#a8b4bc', '#d98a72', '#8f9ca4', '#c9d0d2'], honig: ['#d8901e', '#b86a14', '#efe0b0', '#e8b84a'], brot: ['#8a5528', '#b07a3c', '#6f4220', '#c99a5a'], hut: ['#7a2f3a', '#3a4a5f', '#c9a24b', '#5a6a4a'], topf: ['#8fa3a0', '#b98a5e', '#4f6f85', '#d8cdb4'], suppe: ['#b8422a', '#e8a23a', '#efe6d0', '#5a7a34'] };
export function market() {
  const g = new THREE.Group(), o = [-360, -430], k = new Skin(...o), S = new Sheet(); g.position.set(o[0], 0, o[1]);
  STALLS.forEach(([x, z, y, c, s, w], n) => {
    k.at(x - o[0], 0.02, z - o[1], y).box('#7a6146', 3.8, 0.78, 1.1, 0, 0, 0).box('#8d7252', 4, 0.07, 1.4, 0, 0.78, 0.05); for (const a of [-1.95, 1.95]) for (const b of [-1.2, 1.0]) k.box('#5a5d60', 0.05, 2.45, 0.05, a, 0, b); for (let i = 0; i < 9; i++) k.box(i % 2 ? '#efe9da' : c, 0.46, 0.05, 2.8, -1.84 + i * 0.46, 2.45, -0.05).box(i % 2 ? '#efe9da' : c, 0.46, 0.26, 0.03, -1.84 + i * 0.46, 2.2, 1.35);
    for (let q = 0; q < 5; q++) { const X = -1.55 + q * 0.78, C = WARE[w][(q + n) % 4]; k.box('#a98a5e', 0.72, 0.14, 0.95, X, 0.85, 0.1); if (w === 'blumen') for (let i = 0; i < 11; i++) { k.cyl('#4d7434', 0.012, 0.012, 0.3, X - 0.25 + (i % 4) * 0.17, 0.98, -0.2 + (i / 4 | 0) * 0.25, 4).add(new THREE.IcosahedronGeometry(0.065, 0), C, X - 0.25 + (i % 4) * 0.17, 1.3 + rnd(i, q) * 0.06, -0.2 + (i / 4 | 0) * 0.25); } else if (w === 'brot' || w === 'fisch') for (let i = 0; i < 8; i++) k.box(C, 0.3, 0.1, 0.13, X - 0.16 + (i % 2) * 0.33, 0.99 + (i > 5 ? 0.09 : 0), -0.26 + (i % 6 / 2 | 0) * 0.24); else if (w === 'kaese') k.cyl(C, 0.27, 0.27, 0.16, X, 0.99, -0.08, 16).cyl(WARE.kaese[(q + 1) % 4], 0.2, 0.2, 0.12, X, 1.15, -0.05, 14); else if (w === 'topf' || w === 'honig' || w === 'suppe') for (let i = 0; i < 6; i++) k.cyl(C, 0.08, 0.1, w === 'topf' ? 0.12 + rnd(i, q) * 0.16 : 0.15, X - 0.22 + (i % 3) * 0.22, 0.99, -0.12 + (i / 3 | 0) * 0.32, 9); else if (w === 'hut') for (let i = 0; i < 4; i++) k.cyl(WARE.hut[(i + q) % 4], 0.17, 0.17, 0.02, X - 0.16 + (i % 2) * 0.33, 0.99 + (i > 1 ? 0.12 : 0), -0.1 + (i >> 1) * 0.3, 12).cyl(WARE.hut[(i + q) % 4], 0.1, 0.08, 0.12, X - 0.16 + (i % 2) * 0.33, 1.0 + (i > 1 ? 0.12 : 0), -0.1 + (i >> 1) * 0.3, 10); else for (let i = 0; i < 16; i++) k.add(new THREE.IcosahedronGeometry(0.068, 0), C, X - 0.27 + (i % 5) * 0.135, 1.03 + (i > 9 ? 0.08 : 0), -0.22 + (i % 10 / 5 | 0) * 0.24 + (i > 9 ? 0.1 : 0)); }
    k.at(); S.add(s, 2.6, 0.36, x - o[0] + Math.sin(y) * 1.38, 2.72, z - o[1] + Math.cos(y) * 1.38, y, { bg: c, color: '#fff6e0', px: 110 });
  });
  g.add(k.mesh(M.plain()), S.mesh(picture, { size: 1024 })); return g;
}
/** Buyers: in front of the tables, some between the rows. */
export const buyers = busy => { const L = []; STALLS.forEach(([x, z, y], i) => { for (let q = 0; q < 3; q++) if (rnd(i, q) < busy) { const u = (q - 1) * 1.1 + rnd(i, q, 2) * 0.3, d = 1.75 + rnd(q, i) * 0.7; L.push([x + Math.cos(y) * u + Math.sin(y) * d, 0.02, z - Math.sin(y) * u + Math.cos(y) * d, y + PI + (rnd(i, q, 5) - 0.5) * 0.7, q === 1 ? 'talk' : 'stand', i * 3 + q]); } }); return L; };
export const stallWalls = () => STALLS.map(([x, z, y]) => [x - Math.cos(y) * 1.9, z + Math.sin(y) * 1.9, x + Math.cos(y) * 1.9, z - Math.sin(y) * 1.9]);

// ── Dancing by the water: planks, posts with lamps, a hut, deck chairs that look at the Bode-Museum ──
export const DECK = { x: -868, z: -357, yaw: -0.2, w: 13, d: 7.4 };
const dc = Math.cos(DECK.yaw), ds = Math.sin(DECK.yaw); export const onDeck = (u, v) => [DECK.x + u * dc + v * ds, DECK.z - u * ds + v * dc];
export const DANCES = ['', 'Tango', 'Swing', 'Salsa', 'Walzer', 'Tango', 'Swing'];
export const danceSeason = m => m >= 5 && m <= 9, danceHour = h => h >= 18 && h < 23;
export function deck() {
  const g = new THREE.Group(), k = new Skin(), glow = new Skin(), S = new Sheet(), { w, d } = DECK; g.position.set(DECK.x, 0, DECK.z); g.rotation.y = DECK.yaw;
  for (let i = 0; i < 26; i++) k.box(['#a07a4e', '#94704a', '#ab8658'][i % 3], w / 26 - 0.015, 0.1, d, -w / 2 + (i + 0.5) * w / 26, 0.03, 0); k.box('#6b4f33', w + 0.2, 0.09, 0.12, 0, 0.02, d / 2 + 0.05).box('#6b4f33', w + 0.2, 0.09, 0.12, 0, 0.02, -d / 2 - 0.05);
  const P = [[-w / 2, -d / 2], [0, -d / 2 - 0.2], [w / 2, -d / 2], [w / 2, d / 2], [0, d / 2 + 0.2], [-w / 2, d / 2]]; for (const [x, z] of P) k.cyl('#4c4338', 0.06, 0.05, 3.6, x, 0, z, 8); const line = (a, b) => { let last = null; for (let i = 0; i <= 10; i++) { const x = a[0] + (b[0] - a[0]) * i / 10, z = a[1] + (b[1] - a[1]) * i / 10, y = 3.55 - Math.sin(i / 10 * PI) * 0.45; if (last) k.bar('#2a2622', last, [x, y, z], 0.013); last = [x, y, z]; if (i && i < 10) glow.ball(['#ffd08a', '#ffe9b8', '#ff9a7a'][i % 3], 0.07, x, y - 0.09, z, 6); } }; P.forEach((p, i) => line(p, P[(i + 1) % 6])); line(P[0], P[3]); line(P[2], P[5]); line(P[1], P[4]);
  k.at(w / 2 + 3.4, 0.02, -1.6, 0).box('#3d6a5c', 3.2, 2.3, 2.2, 0, 0, 0).box('#2a4a40', 3.6, 0.12, 2.8, 0, 2.3, 0.15).box('#1f2622', 2.4, 0.95, 0.06, 0, 1.12, 1.1).box('#a07a4e', 3, 0.07, 0.5, 0, 1.06, 1.3); for (let i = 0; i < 7; i++) k.cyl(['#d8433a', '#e0b03c', '#efe6d0'][i % 3], 0.045, 0.04, 0.2, -1 + i * 0.33, 1.13, 1.28, 8); k.at(); S.add('TANZ AM UFER\njeden Abend außer Montag', 2.8, 0.66, w / 2 + 3.4, 2.78, -0.02, 0, { bg: '#2a4a40', color: '#ffe9b8' });
  for (let i = 0; i < 7; i++) { const x = -w / 2 - 2.2 - (i % 4) * 1.5, z = i < 4 ? 3.4 : 1.4, c = ['#d8433a', '#3f7f9a', '#e0b03c'][i % 3]; k.at(x, 0.03, z, 0.1 * (i % 3 - 1)); for (const s of [-0.32, 0.32]) k.bar('#9a7448', [s, 0.02, -0.5], [s, 0.5, 0.55], 0.04).bar('#9a7448', [s, 0.02, 0.35], [s, 0.95, -0.55], 0.04); k.bar(c, [0, 0.34, 0.4], [0, 0.28, -0.05], 0.56, 0.02).bar(c, [0, 0.28, -0.05], [0, 0.93, -0.53], 0.56, 0.02).at(); }
  g.add(k.mesh(M.plain()), glow.mesh(M.glow(), false), S.mesh(picture, { day: 0.12, night: 0.8 })); return g;
}
export const dancers = full => { const L = []; for (let i = 0; i < Math.round(9 * full); i++) { const u = -5.2 + (i % 5) * 2.5 + (i > 4 ? 1.1 : 0), v = i > 4 ? 1.7 : -1.6, a = i * 1.7, [x, z] = onDeck(u, v), dx = Math.sin(a) * 0.23, dz = Math.cos(a) * 0.23; if (i === 2) continue; L.push([x - dx, 0.13, z - dz, a, 'dance', i * 2 + 1], [x + dx, 0.13, z + dz, a + PI, 'dance', i * 2 + 4]); } for (let i = 0; i < 7; i++) { const [x, z] = onDeck(-DECK.w / 2 - 2.2 - (i % 4) * 1.5, i < 4 ? 3.45 : 1.45); if (rnd(i, 4) < 0.7) L.push([x, -0.1, z, DECK.yaw, 'sit', i + 30]); } for (let i = 0; i < 5; i++) { const [x, z] = onDeck(-4 + i * 2.3, -DECK.d / 2 - 1.4 - (i % 2) * 0.6); L.push([x, 0.03, z, DECK.yaw + (i % 2 ? 0.5 : -0.3), i % 2 ? 'talk' : 'stand', i + 41]); } return L; };
export const deckWalls = () => [[...onDeck(8.3, -0.5), ...onDeck(11.5, -0.5)], [...onDeck(8.3, -2.7), ...onDeck(8.3, -0.5)]];

// ── What is always there: the name on the station, umbrellas of the cafés before the arches ──
const STN = [[-396.8, -382.3], [-422.6, -374.3]];
export const BAHNHOF = {
  n: 'S-Bahnhof Hackescher Markt', x: -409, z: -384, yaw: 0, far: 380, near: 24,
  make(g) {
    const k = new Skin(-409, -384), glow = new Skin(-409, -384), S = new Sheet(), [a, b] = STN, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-t[1], t[0]], yaw = Math.atan2(N[0], N[1]), P = (u, d) => [a[0] + t[0] * u + N[0] * d + 409, a[1] + t[1] * u + N[1] * d + 384];
    { const [x, z] = P(L / 2, 1.02); S.add('HACKESCHER MARKT', 8.6, 0.72, x, 6.75, z, yaw, { bg: '#f4f1e8', color: '#23272a', border: '#3f6a6d', px: 100 }); }
    // round terracotta plates with a star of tiles between the arches, as our own simple pattern
    const seg = [[-346.7, -398.6], [-371.3, -391.4], [-396.8, -382.3], [-422.6, -374.3], [-450.3, -366.8]]; for (let i = 1; i < seg.length; i++) { const A = seg[i - 1], B = seg[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]), T2 = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], M2 = [-T2[1], T2[0]], y = Math.atan2(M2[0], M2[1]), n = Math.max(1, Math.round(l / 6.6)); for (let q = 1; q < n; q++) { const x = A[0] + T2[0] * q * l / n + M2[0] * 0.8 + 409, z = A[1] + T2[1] * q * l / n + M2[1] * 0.8 + 384; k.at(x, 5.05, z, y).add(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20).rotateX(PI / 2), '#a5573c').add(new THREE.TorusGeometry(0.42, 0.05, 5, 22), '#d9a27c', 0, 0, 0.05); for (let r = 0; r < 8; r++) k.add(new THREE.BoxGeometry(0.1, 0.26, 0.03).translate(0, 0.17, 0).rotateZ(r * PI / 4), r % 2 ? '#3f6a6d' : '#e0c27a', 0, 0, 0.07); k.at(); } }
    // umbrellas and tables before the arches
    UMB.forEach(([u, d], i) => { const [x, z] = P(u, d), c = ['#b8402f', '#efe6d2', '#2f5c4a'][i % 3]; k.cyl('#5a4a3a', 0.035, 0.03, 2.5, x, 0.03, z, 8).cyl('#3a3d3f', 0.28, 0.28, 0.08, x, 0.03, z, 12).lathe(c, [[1.65, 0], [0.9, 0.28], [0.04, 0.52]], x, 2.2, z, 8).cyl('#7a5232', 0.45, 0.45, 0.04, x, 0.74, z, 16); for (let q = 0; q < 4; q++) { const w = q * PI / 2 + i, e = x + Math.sin(w) * 0.85, f = z + Math.cos(w) * 0.85; k.box('#7a5232', 0.4, 0.04, 0.4, e, 0.45, f, w).box('#7a5232', 0.4, 0.4, 0.03, e + Math.sin(w) * 0.2, 0.52, f + Math.cos(w) * 0.2, w).box('#2f3335', 0.34, 0.42, 0.34, e, 0.03, f, w); } glow.cyl('#ffcf80', 0.04, 0.04, 0.09, x + 0.15, 0.78, z, 7); });
    g.add(k.mesh(M.stone()), glow.mesh(M.glow(), false), S.mesh(picture, { day: 0.12, night: 0.7 }));
  },
};
export const UMB = [[3, 6.5], [8, 7.6], [13, 6.8], [18.4, 7.4], [24, 6.6], [5.6, 10.8], [15.8, 11.4]];
export const umbSeats = (i, q) => { const [a, b] = STN, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], [u, d] = UMB[i], w = q * PI / 2 + i; return [a[0] + t[0] * u - t[1] * d + Math.sin(w) * 0.85, 0.02, a[1] + t[1] * u + t[0] * d + Math.cos(w) * 0.85, w + PI, 'sit', i * 4 + q]; };
void TAU;
