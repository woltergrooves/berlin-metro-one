// Berlin Life — friedrichstadt/lib: small helpers for both sights: walls with holes, contours of arches, frames along a wall, rows of windows.
import { THREE } from '../kit.js';

export const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const V = p => new THREE.Vector2(p[0], p[1]);
/** Flat wall standing up with holes in it, d thick, its back at z. Outlines [[x, y], …]. */
export function cut(k, col, outline, holes, d, x = 0, y = 0, z = 0) { const s = new THREE.Shape(outline.map(V)); for (const h of holes) s.holes.push(new THREE.Path(h.map(V))); return k.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), col, x, y, z); }
export const box = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]];
/** Opening with a pointed head: w wide, from y0, straight up to ys, tip at top. */
export const lancet = (x, w, y0, ys, top, n = 6) => { const R = [], L = []; for (let i = 0; i <= n; i++) { const t = i / n, q = w / 2 * (1 - t ** 1.9); R.push([x + q, ys + (top - ys) * t]); if (i < n) L.unshift([x - q, ys + (top - ys) * t]); } return [[x - w / 2, y0], [x + w / 2, y0], ...R, ...L]; };
/** The contour round each window of the Palast: straight sides, a round shoulder, a round head. g = grown by that much. */
export const lobes = (x, y0, ys, g = 0) => { const W = 2.2 + g, r = 1.5 + g, a = W - r, R = [], n = 5, y1 = ys + a; for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; R.push([r + a * Math.cos(t), ys + a * Math.sin(t) * 0.92]); } for (let i = 1; i <= 9; i++) { const t = i / 9 * PI / 2; R.push([r * Math.cos(t), y1 + 0.18 + r * Math.sin(t)]); } return [[x - W, y0], [x + W, y0], ...R.map(p => [x + p[0], p[1]]), ...R.slice(0, -1).reverse().map(p => [x - p[0], p[1]])]; };
/** The wall from a to b ([x, z]): middle, length, yaw so that local +z looks away from `c`. at(u, q) = the point u along it from the middle and q in front of it. */
export function side(a, b, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (nx * (x - c[0]) + nz * (z - c[1]) < 0) { nx = -nx; nz = -nz; } const yaw = Math.atan2(nx, nz); return { x, z, l, yaw, n: [nx, nz], at: (u, q = 0) => [x + Math.cos(yaw) * u + nx * q, z - Math.sin(yaw) * u + nz * q] }; }
/** Office side of the Palast: pairs of windows between upright ribs of concrete. */
export function pairs(k, gl, F, h, { gap = 4.3, y0 = 1.6, sh = 3.5, wh = 1.7, rows = 4, col = '#d6c6ae', rib = '#dfd1bb', from = 0, m = 1.4 } = {}) {
  const n = Math.max(1, Math.floor((F.l - m) / gap)), top = y0 + (rows - 1) * sh + wh + 0.55; k.at(F.x, 0, F.z, F.yaw); gl.at(F.x, 0, F.z, F.yaw);
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; for (const s of [-1, 1]) { for (let j = from; j < rows; j++) { const y = y0 + j * sh; gl.add(new THREE.PlaneGeometry(1.15, wh), '#2b333b', x + s * 0.85, y + wh / 2, 0.03); k.box('#b7a78f', 1.3, 0.12, 0.2, x + s * 0.85, y - 0.12, 0.08); } k.box(rib, 0.3, top - 0.9, 0.28, x + s * 1.65, 0.9, 0.12); } k.box(rib, 0.34, top - 0.9, 0.2, x, 0.9, 0.08).box(rib, 3.6, 0.3, 0.28, x, top, 0.12); }
  k.box('#8f8477', F.l, 0.9, 0.14, 0, 0, 0.05).box(col, F.l + 0.1, 0.55, 0.3, 0, h - 0.55, 0.1).at(); gl.at();
}
