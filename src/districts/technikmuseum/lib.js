// Berlin Life — technikmuseum/lib: walls along the survey outline, rows of windows, smooth bodies (loft) for the aeroplane and the engines, round things lying on their side.
import { THREE } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
/** The wall from a to b ([x, z]): middle, length, yaw so that local +z looks away from `c`. at(u, q) = u along it from the middle, q in front of it. */
export function side(a, b, c) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (nx * (x - c[0]) + nz * (z - c[1]) < 0) { nx = -nx; nz = -nz; } const yaw = Math.atan2(nx, nz); return { x, z, l, yaw, n: [nx, nz], at: (u, q = 0) => [x + Math.cos(yaw) * u + nx * q, z - Math.sin(yaw) * u + nz * q] }; }
/** Is the point inside the outline? */
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Like side(), the outside found from the whole outline P (for corners that go in and out). */
export function wallOf(P, i) { const a = P[i], b = P[(i + 1) % P.length], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, s = inside(P, mx + nx * 0.05, mz + nz * 0.05) ? 1 : -1; return side(a, b, [mx + nx * s, mz + nz * s]); }
/** n × rows windows on a wall: pane, sill, head. head > 0 = a flat arch of brick. */
export function windows(k, gl, F, { n, rows, y0 = 1.2, sh = 3.4, w = 1.2, h = 1.9, sill = '#a79a8a', head = '#8a4638', pane = '#2a333a', off = 0 }) { k.at(F.x, 0, F.z, F.yaw); gl.at(F.x, 0, F.z, F.yaw); for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const x = off + (i - (n - 1) / 2) * (F.l - 1.6) / n, y = y0 + j * sh; gl.add(new THREE.PlaneGeometry(w, h), pane, x, y + h / 2, 0.03); k.box(sill, w + 0.3, 0.12, 0.2, x, y - 0.12, 0.08).box(head, w + 0.3, 0.26, 0.12, x, y + h, 0.05); k.box('#d8d3c6', 0.05, h, 0.05, x, y, 0.05); } k.at(); gl.at(); }
/** Smooth body through rings of points: R = [[[x, y, z] × m] × n]. closed = each ring goes round. */
export function loft(R, closed = true) { const m = R[0].length, p = R.flat(2), I = [], M = closed ? m : m - 1; for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < M; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m; I.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** Ellipse sections along z: [[z, y, rx, ry], …] from the tail to the nose. */
export const hull = (S, n = 16) => loft(S.map(([z, y, a, b]) => Array.from({ length: n }, (_, i) => { const t = -i / n * TAU; return [Math.cos(t) * a, y + Math.sin(t) * b, z]; })).reverse());
/** Cylinder along x or z, its middle at (x, y, z). */
export const rod = (k, col, r, l, x, y, z, axis = 'x', n = 18, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, l, n); if (axis === 'x') g.rotateZ(-PI / 2); else g.rotateX(PI / 2); return k.add(g, col, x, y, z); };
