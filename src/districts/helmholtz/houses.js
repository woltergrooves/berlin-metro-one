// Berlin Life — helmholtz/houses: the rich fronts of about 1890 around the two squares. The city already has the walls with shops, doors and flat stucco on them.
// What makes these corners what they are is built here with real depth: bay windows on consoles, corner turrets with their caps, gables over the eaves, pediments, brackets under the cornice.
// Walls, heights, rows and colours come from the survey (outline, eaves), so everything sits on its own house: [a, b, eaves, storeys, bays, colour, what].
//   e  bay windows [middle in bays, width, top 'b' balcony | 'h' hood, last storey, slanted?]   g  gables [middle, width]   p  pediments on that storey   d  brackets   q  pilasters
import { THREE } from '../kit.js';
import { Face, Flat, Pots, PI, tint } from './lib.js';

const flat = (pts, n) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n).toNonIndexed(); g.computeVertexNormals(); return g; };
const SLATE = '#4b5157', COPPER = '#74998a', TILE = '#8a4a38';
/** The city draws its walls lighter than their colour says: ours has to match. */
const paint = c => { const q = new THREE.Color(c); return '#' + new THREE.Color(Math.min(1, q.r * 1.55), Math.min(1, q.g * 1.55), Math.min(1, q.b * 1.6)).getHexString(); };
/** A pane with its surround on a wall that looks along ry. */
function light(P, w, h, x, y, z, ry, trim) { const s = Math.sin(ry), c = Math.cos(ry), at = (u, v, q) => [x + u * c + q * s, y + v, z - u * s + q * c]; P.g.box('#2a333a', w, h, 0.06, ...at(0, 0, 0.03), ry); P.s.box(trim, w + 0.34, 0.13, 0.22, ...at(0, -0.13, 0.08), ry).box(trim, w + 0.34, 0.2, 0.2, ...at(0, h, 0.07), ry).box(trim, 0.12, h, 0.14, ...at(-w / 2 - 0.06, 0, 0.05), ry).box(trim, 0.12, h, 0.14, ...at(w / 2 + 0.06, 0, 0.05), ry).box('#ece7da', 0.05, h, 0.03, ...at(0, 0, 0.07), ry).box('#ece7da', w, 0.05, 0.03, ...at(0, h * 0.66, 0.07), ry); }
/** A bay window from storey 1 to r1. */
export function bay(P, F, k, w, top, r1, cant = 0) {
  const { sh, h, rows } = F, col = paint(F.col), s = k * F.bw, y0 = sh + 0.06, y1 = r1 >= rows - 1 ? h - 0.8 : (r1 + 1) * sh - 0.1, d = 1.28, c = cant ? 0.85 : 0, wf = w - 2 * c, t = tint(col, 1.06, 0.02), ny = Math.min(r1, rows - 1), S = P.s; F.set(s, P.all);
  const o = { h: y1 - y0, y: y0, ny, wh: sh * 0.56, y0: sh * 0.2, sh, trim: t, cornice: 0.32, deep: 0.14 }; S.front(col, P.g, { ...o, w: wf, z: d, nx: Math.max(1, Math.round(wf / 1.3)), ww: Math.min(1.05, wf / Math.max(1, Math.round(wf / 1.3)) - 0.3) });
  for (const q of [-1, 1]) S.front(col, P.g, { ...o, w: Math.hypot(c, d), x: q * (wf / 2 + c / 2), z: d / 2, ry: q * (cant ? Math.atan2(d, c) : PI / 2), nx: 1, ww: 0.62 });
  for (let r = 1; r <= ny; r++) { const nx = Math.max(1, Math.round(wf / 1.3)), y = y0 + (r - 1) * sh + sh * 0.2 + sh * 0.56 * 0.64; for (let i = 0; i < nx; i++) S.box('#f2ede2', 0.94, 0.07, 0.05, ((i + 0.5) / nx - 0.5) * wf, y, d - 0.05).box('#f2ede2', 0.07, sh * 0.56, 0.05, ((i + 0.5) / nx - 0.5) * wf, y - sh * 0.36, d - 0.05); }
  const O = f => [[-w / 2 * f, 0], [-wf / 2 * f, d * f], [wf / 2 * f, d * f], [w / 2 * f, 0]]; S.slab(t, O(1.08), 0.16, y0 - 0.1).slab(col, O(0.92), 0.24, y0 - 0.34).slab(col, O(0.7), 0.26, y0 - 0.6).slab(t, O(0.42), 0.3, y0 - 0.9).slab(t, O(1.08), 0.14, y1);
  for (let r = 2; r <= ny; r++) S.box(t, wf - 0.1, 0.1, 0.12, 0, r * sh - 0.12, d + 0.02); for (let r = 1; r <= ny; r++) S.box(tint(col, 0.93), wf * 0.55, sh * 0.09, 0.06, 0, r * sh + 0.1, d + 0.02);
  if (top === 'b') { const L = O(1.02), y = y1 + 0.14; for (let i = 0; i < 3; i++) { const a = L[i], b = L[i + 1]; P.m.bar('#2c3032', [a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], 0.06).bar('#2c3032', [a[0], y + 0.12, a[1]], [b[0], y + 0.12, b[1]], 0.04); const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.34)); for (let q = 0; q <= n; q++) P.m.box('#2c3032', 0.03, 0.92, 0.03, a[0] + (b[0] - a[0]) * q / n, y, a[1] + (b[1] - a[1]) * q / n); } S.box('#5a7a3a', wf * 0.8, 0.22, 0.2, 0, y + 0.72, d + 0.12).box('#b8483a', wf * 0.7, 0.1, 0.16, 0, y + 0.92, d + 0.14); }
  else { const rib = [[1.1, 0], [0.98, 0.5], [0.66, 1.1], [0.2, 1.7]]; for (let i = 0; i + 1 < rib.length; i++) S.slab(SLATE, O(rib[i][0]), (rib[i + 1][1] - rib[i][1]), y1 + 0.14 + rib[i][1]); S.ball(COPPER, 0.13, 0, y1 + 2, 0.12, 8); }
}
/** Eight-sided turret on a corner (city point), from storey 1 through the eaves; its four window sides look along yaw (out of the corner, over the crossing); cap = 'bell' or 'cone'. */
export function turret(P, F, x, z, r, { cap = 'bell', roof = SLATE, attic = 3.1, yaw = F.yaw, up = 1 } = {}) {
  const { sh, h, rows } = F, col = paint(F.col), t = tint(col, 1.06, 0.02), S = P.s, y0 = up * sh + 0.05, y1 = h + attic; P.at(x - F.ox, 0, z - F.oz, yaw - PI / 8);
  S.add(flat([[0.02, y0 - 1.7], [r * 0.35, y0 - 1.25], [r * 0.62, y0 - 0.8], [r * 0.9, y0 - 0.35], [r + 0.12, y0 - 0.22], [r + 0.12, y0], [r, y0 + 0.02], [r, y1]], 8), col); const ring = (y, a, b) => S.add(flat([[r, y], [r + a, y + b * 0.3], [r + a, y + b * 0.75], [r, y + b]], 8), t);
  for (let q = up + 1; q < rows; q++) ring(q * sh - 0.16, 0.14, 0.3); ring(h - 0.75, 0.3, 0.8); ring(y1 - 0.5, 0.42, 0.62); const R = r * Math.cos(PI / 8), ww = Math.min(1.05, r * 0.765 - 0.62);
  for (const i of [-1, 0, 1, 2]) { const a = PI / 8 + (i - 0.5) * PI / 4, fx = Math.sin(a) * R, fz = Math.cos(a) * R; for (let q = up; q < rows; q++) light(P, ww, sh * 0.54, fx, q * sh + sh * 0.22, fz, a, t); light(P, ww, 1.35, fx, h + 0.75, fz, a, t); }
  const T = cap === 'cone' ? [[r + 0.45, 0], [r * 0.85, 0.9], [0.1, 6.2], [0.04, 6.9]] : [[r + 0.45, 0], [r * 0.98, 0.5], [r * 0.9, 1.2], [r * 0.62, 2.1], [r * 0.42, 2.7], [r * 0.46, 3.0], [r * 0.4, 3.7], [r * 0.16, 4.5], [0.05, 5.6]]; S.add(flat(T.map(p => [p[0], p[1] + y1 + 0.1]), 8), roof); const e = y1 + T.at(-1)[1]; P.m.ball('#b8934a', 0.17, 0, e + 0.1, 0, 10).cyl('#b8934a', 0.03, 0.015, 1.1, 0, e + 0.1, 0, 6);
}
/** Curved gable over the eaves with its own little roof behind it. */
export function gable(P, F, k, w, col = paint(F.col)) {
  const t = tint(col, 1.06, 0.02), H = w * 0.62 + 1.2, a = w / 2, S = P.s; F.set(k * F.bw, P.all, F.h - 0.04); const half = [[a, 0], [a, H * 0.3], [a * 0.92, H * 0.38], [a * 0.74, H * 0.42], [a * 0.66, H * 0.52], [a * 0.62, H * 0.66], [a * 0.5, H * 0.76], [a * 0.3, H * 0.82], [a * 0.24, H * 0.92], [0, H]], pts = [...half, ...half.slice(0, -1).reverse().map(p => [-p[0], p[1]])]; S.prism(col, pts, 0.42, 0, 0, -0.3);
  for (let i = 0; i + 1 < half.length; i++) for (const q of [-1, 1]) S.bar(t, [q * half[i][0], half[i][1], 0.02], [q * half[i + 1][0], half[i + 1][1], 0.02], 0.16, 0.6); S.box(t, w + 0.3, 0.2, 0.42, 0, H * 0.3 - 0.1, 0).gable(TILE, 5.2, H * 0.62, w * 0.84, 0, 0.2, -2.8, PI / 2);
  const n = w > 4 ? 2 : 1; for (let i = 0; i < n; i++) light(P, 0.95, 1.5, (i - (n - 1) / 2) * 1.7, 0.55, 0.12, 0, t); P.g.cyl('#2a333a', 0.36, 0.36, 0.05, 0, H * 0.6, 0.13, 14); S.box(t, 1.0, 0.12, 0.2, 0, H * 0.6 - 0.12, 0.12); for (const q of [-1, 1]) S.box(t, 0.36, 0.36, 0.36, q * (a - 0.1), H * 0.36, -0.08).spire(t, 0.24, 0.95, q * (a - 0.1), H * 0.36 + 0.36, -0.08); S.ball(t, 0.22, 0, H + 0.2, -0.08, 10);
}
function dress(P, F, o) {
  const S = P.s, t = tint(paint(F.col), 1.06, 0.02), { sh, bw, h, rows, bays } = F, busy = (o.e || []).map(q => [q[0] - q[1] / 2 / bw, q[0] + q[1] / 2 / bw]), free = k => !busy.some(([a, b]) => k + 0.5 > a - 0.25 && k + 0.5 < b + 0.25); for (const q of o.e || []) bay(P, F, ...q); for (const q of o.g || []) gable(P, F, ...q);
  for (let k = 0; k < bays; k++) if (free(k)) for (const r of [].concat(o.p || [])) { if (r >= rows) continue; F.set((k + 0.5) * bw, [S]); const w = 0.27 * bw + 0.2, y = (r + 0.925) * sh; if ((k + r) % 2) S.prism(t, [[-w, 0], [w, 0], [0, 0.46]], 0.3, 0, y, 0); else S.prism(t, Array.from({ length: 7 }, (_, i) => [w * Math.cos(i / 6 * PI), 0.4 * Math.sin(i / 6 * PI)]), 0.3, 0, y, 0); S.box(tint(paint(F.col), 0.95), bw * 0.5, 0.26, 0.07, 0, r * sh - 0.02 - 0.32, 0.03); }
  if (o.d) { const n = Math.round(F.L / 0.78); F.set(0, [S]); for (let i = 0; i < n; i++) S.box(t, 0.2, 0.34, 0.42, -(i + 0.5) * F.L / n, h - 1.06, 0.2); }
  if (o.q) for (const k of o.q) { F.set(k * bw, [S]); const H = (rows - 1) * sh - 1.0; S.box(t, 0.52, H, 0.16, 0, sh + 0.12, 0.06).box(t, 0.72, 0.3, 0.26, 0, sh + 0.12, 0.1).box(t, 0.74, 0.42, 0.3, 0, sh + H - 0.2, 0.1); }
}
/** L: [a, b, eaves, storeys, bays, colour, what], T: turrets [x, z, which wall, r, options] → everything on a group with its origin at (ox, oz). */
export function build(g, ox, oz, L, T = []) { const P = new Pots(Flat), Fs = L.map(q => { const F = new Face(q[0], q[1], q[2], q[3], q[4], q[5], ox, oz); dress(P, F, q[6] || {}); return F; }); for (const [x, z, i, r, o] of T) turret(P, Fs[i], x, z, r, o); P.into(g); }

// ── Kollwitzplatz: the long side with the market, the two corners of Husemannstraße, the corner of Wörther Straße, Knaackstraße in the west ──
const KP = [
  [[691.38, -1820.57], [704.7, -1839.35], 25, 7, 8, '#cdb48e', { e: [[4.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1, g: [[1.5, 4.4]] }], [[704.7, -1839.35], [717.72, -1857.72], 23.75, 7, 8, '#cdb48e', { e: [[2.5, 3.4, 'b', 4], [5.5, 3.4, 'b', 4]], p: [1, 3], d: 1, g: [[4, 6.4]] }],
  [[717.72, -1857.72], [731.2, -1876.72], 23.6, 7, 8, '#c9a384', { e: [[3.5, 3.6, 'b', 5, 1]], p: [1, 2], d: 1, q: [0.05, 7.4] }], [[739.07, -1879.02], [745.95, -1875.72], 23.7, 7, 3, '#c9a384', { p: 1, d: 1 }], [[746.75, -1875.35], [760.7, -1868.65], 20.8, 6, 5, '#d6bd92', { e: [[2.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1 }],
  [[688.42, -1920.85], [672.1, -1924.32], 22.1, 7, 6, '#d2c8b6', { e: [[3, 3.8, 'b', 4, 1]], p: [1, 2], d: 1, g: [[3, 4.8]] }], [[668.4, -1931.48], [671.43, -1950.98], 22.1, 7, 7, '#cdb48e', { e: [[4.5, 3.4, 'b', 4], [1.5, 3.4, 'b', 4]], p: 1, d: 1 }],
  [[641.3, -1926.77], [620.07, -1922.43], 20.3, 6, 7, '#d2c8b6', { e: [[4.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1 }], [[645.05, -1950.82], [641.3, -1926.77], 20.3, 6, 8, '#d2c8b6', { e: [[4.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1 }],
  [[749.53, -1902.77], [766.75, -1926.95], 21.65, 6, 10, '#b0aaa0', { e: [[3.5, 3.4, 'b', 4]], p: [1, 2], d: 1, g: [[6.5, 4.6]] }], [[777.88, -1889.13], [749.53, -1902.77], 21.65, 6, 10, '#b0aaa0', { e: [[3.5, 3.4, 'b', 4]], p: [1, 2], d: 1 }],
  [[733.05, -1938.05], [726.35, -1928.65], 22.3, 7, 4, '#e6ddc8', { p: 1, d: 1 }], [[572.32, -1851.2], [592.4, -1814.03], 18.9, 6, 14, '#c79f86', { e: [[1.5, 3.4, 'b', 4], [6.5, 3.6, 'b', 4, 1], [11.5, 3.4, 'b', 4]], p: 1, g: [[6.5, 5]] }], [[560.48, -1873.15], [572.32, -1851.2], 21.4, 6, 8, '#c9a384', { e: [[2.5, 3.4, 'b', 4], [6.5, 3.4, 'b', 4]], p: 1, d: 1 }],
], KT = [[735.2, -1878.6, 2, 2.5, { roof: COPPER, yaw: -2.89, attic: 3.4 }], [668.6, -1925.6, 5, 2.1, { yaw: -0.75, cap: 'cone' }], [640.4, -1928.0, 7, 2.1, { yaw: 0.65, cap: 'cone' }], [750.8, -1903.6, 9, 2.3, { yaw: -0.95 }]];
// ── Helmholtzplatz: eight corners and what lies between them ──
const HP = [
  [[845.25, -2620.88], [818.35, -2640.05], 21.65, 6, 11, '#d6bd92', { e: [[6.5, 3.4, 'b', 4], [2.5, 3.4, 'b', 4]], p: 1, d: 1, g: [[4.5, 4.6]] }], [[817.68, -2643.35], [835.18, -2669.78], 21.65, 6, 11, '#d6bd92', { e: [[6.5, 3.4, 'b', 4]], p: 1 }], [[799.15, -2654.57], [790.5, -2660.78], 22.8, 7, 4, '#c4ae8a', { p: [1, 2], d: 1 }], [[807.38, -2662.57], [802.28, -2654.9], 22.8, 7, 3, '#c4ae8a', { p: [1, 2] }],
  [[745.43, -2534.7], [763.55, -2561.82], 21.45, 6, 11, '#d2c8b6', { e: [[2.5, 3.4, 'b', 4], [6.5, 3.4, 'b', 4]], p: 1 }], [[766.2, -2562.02], [787.72, -2546.52], 21.45, 6, 9, '#d2c8b6', { e: [[4.5, 3.8, 'b', 4, 1]], p: [1, 2], d: 1, g: [[4.5, 4.6]] }], [[737.27, -2582.77], [746.88, -2575.9], 18.85, 6, 4, '#c9a384', { p: 1, d: 1 }], [[747.3, -2572.45], [731.85, -2549.32], 18.85, 6, 9, '#c9a384', { e: [[5.5, 3.4, 'b', 4]], p: 1 }],
  [[902.25, -2580.3], [885.38, -2592.32], 21.3, 6, 7, '#d6bd92', { e: [[3.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1 }], [[916.3, -2600.55], [904.88, -2580.75], 21.3, 6, 8, '#d6bd92', { e: [[4, 3.4, 'b', 4]], p: 1 }], [[893.57, -2507.95], [907.77, -2532.48], 20.75, 6, 9, '#cdb48e', { e: [[4.5, 3.6, 'b', 4, 1]], p: [1, 2], d: 1 }], [[665.05, -2634.7], [692.25, -2615.15], 21.55, 6, 11, '#cdb48e', { e: [[2.5, 3.4, 'b', 4], [8.5, 3.4, 'b', 4]], p: [1, 2], d: 1, g: [[5.5, 5]] }],
  [[644.5, -2609.95], [661.75, -2634.03], 21.55, 6, 10, '#cdb48e', { e: [[2.5, 3.4, 'b', 4]], p: 1 }], [[744.35, -2693.88], [720.1, -2711.3], 21.85, 6, 10, '#b8a58c', { e: [[3.5, 3.4, 'b', 4], [7, 3.4, 'b', 4]], p: [1, 2], d: 1 }], [[874.65, -2599.95], [859.95, -2610.43], 20.5, 6, 6, '#cdb48e', { e: [[4.5, 3.4, 'b', 4]], p: 1, g: [[2, 4]] }], [[802.5, -2535.93], [817.07, -2525.45], 19.4, 6, 6, '#c9a384', { e: [[3, 3.6, 'b', 4, 1]], p: 1, d: 1 }],
], HT = [[817.6, -2641.6, 0, 2.1, { yaw: -1.39, cap: 'cone' }], [764.9, -2561.4, 5, 2.1, { yaw: -2.96, roof: COPPER }], [903.6, -2581.2, 8, 2.2, { yaw: 0.05 }], [663.4, -2633.4, 11, 2.2, { yaw: -2.98, cap: 'cone' }], [719.2, -2712.9, 13, 2.2, { yaw: -PI / 2, roof: COPPER }]];
// ── Two rows more: Knaackstraße across from the water tower, behind the terraces, and the corner of Kollwitzstraße and Sredzkistraße. Only stucco here: no bay windows or towers, because we do not know which of them had any ──
const KN = [
  [[762.3, -1699.4], [737, -1693.8], 22.6, 7, 9, '#b0aaa0', { p: [1, 2], d: 1, q: [0.1, 3, 6, 8.9] }], [[737, -1693.8], [725.2, -1702.5], 22.6, 7, 5, '#b0aaa0', { p: [1, 2], d: 1 }], [[768, -1710.6], [762.3, -1699.4], 22.6, 7, 4, '#b0aaa0', { p: 1, d: 1 }],
  [[792.4, -1692.2], [800.1, -1707], 18.9, 6, 6, '#d9c8a6', { p: 1, d: 1 }], [[725.2, -1702.5], [718.9, -1707.3], 18.9, 6, 3, '#bdb5a8', { p: 1, d: 1 }],
], SR = [
  [[843.7, -2035], [856, -2052.3], 19.6, 6, 7, '#c79f86', { p: [1, 2], d: 1, q: [0.1, 6.9] }], [[858.1, -2053.2], [891.9, -2032.3], 21.9, 6, 13, '#c79f86', { p: [1, 2], d: 1, q: [0.1, 4, 9, 12.9] }],
  [[873.8, -2077.2], [880.2, -2086.1], 25.8, 8, 4, '#c9a384', { p: [1, 2], d: 1 }], [[834.5, -2022.1], [843.7, -2035], 21.9, 6, 5, '#cfc6a8', { p: 1, d: 1 }],
];
export const knaack = g => build(g, 757, -1700, KN), sredzki = g => build(g, 860, -2056, SR), kollwitz = g => build(g, 680, -1880, KP, KT), helmholtz = g => build(g, 790, -2610, HP, HT);
