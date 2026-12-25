// Berlin Life — Friedrichshain: Karl-Marx-Allee at Frankfurter Tor. The two towers of Hermann Henselmann (1953 to 1956), whose domes look at those of Gontard on
// the Gendarmenmarkt, and the tiled fronts of the houses beside them. Places and storeys: OpenStreetMap and survey (drum on the 10th, dome on the 12th storey).
import { M, THREE } from '../kit.js';
import { Works } from './mats.js';

const PI = Math.PI, TILE = '#dccfb0', SH = '#c9b994', STONE = '#b7a88a', TRIM = '#e9dfc6', CU = '#7fa595', CUD = '#5f8776', A = 10.6 * PI / 180;
const urn = (k, x, y, z, s = 1) => k.box(TRIM, 0.7 * s, 0.7 * s, 0.7 * s, x, y, z).lathe(TRIM, [[0.18 * s, 0.7 * s], [0.16 * s, 0.9 * s], [0.36 * s, 1.25 * s], [0.3 * s, 1.5 * s], [0.12 * s, 1.6 * s], [0.02, 2.1 * s]], x, y, z, 10);
const rail = (k, w, x, y, z, ry = 0) => { const c = Math.cos(ry), s = Math.sin(ry), n = Math.round(w / 0.42); k.box(TRIM, w, 0.16, 0.36, x, y, z, ry).box(TRIM, w, 0.16, 0.42, x, y + 0.92, z, ry); for (let i = 0; i < n; i++) { const u = -w / 2 + (i + 0.5) * w / n; k.box(TRIM, 0.15, 0.78, 0.15, x + u * c, y + 0.15, z - u * s, ry); } };
/** The domed tower, 57 m; its front looks to +z (towards the avenue). */
function tower(g) {
  const k = new Works(), gl = new Works(), c = new Works(), l = new Works(), W = 15.6, H = 33.2;
  for (let q = 0; q < 4; q++) { const a = q * PI / 2, s = Math.sin(a), e = Math.cos(a), at = (u, v) => [u * e + v * s, -u * s + v * e], d = W / 2;
    { const [x, z] = at(0, d); k.front(TILE, gl, { w: W, h: H - 6.6, x, y: 6.6, z, ry: a, nx: 5, ny: 7, ww: 1.35, wh: 2.05, y0: 0.9, sh: 3.55, trim: SH, cornice: 0 }); k.front(STONE, gl, { w: W, h: 6.6, x, y: 0, z, ry: a, nx: 3, ny: 1, ww: 3.1, wh: 4.4, y0: 0.6, sh: 5, trim: TRIM, cornice: 0.45 }); }
    for (const u of [-W / 2 + 0.75, W / 2 - 0.75]) { const [x, z] = at(u, d + 0.1); k.box(SH, 1.5, H - 6.6, 0.34, x, 6.6, z, a); for (let i = 0; i < 12; i++) k.box(TRIM, 1.56, 0.5, 0.4, x, 7.1 + i * 2.2, z, a); }
    for (const u of [-1, 0, 1]) { const [x, z] = at(u * 3.12, d + 0.2); k.box(TRIM, 2.3, 0.2, 0.7, x, 10.3, z, a).box(SH, 0.16, 1.1, 0.16, x, 10.5, z, a); rail(k, 2.2, ...((p => [p[0], 10.5, p[1]])(at(u * 3.12, d + 0.45))), a); }
    for (const [y, h, o] of [[6.4, 0.5, 0.45], [28.6, 0.35, 0.3], [H - 1.0, 0.45, 0.5], [H - 0.55, 0.55, 1.05]]) { const [x, z] = at(0, d + o / 2); k.box(TRIM, W + o * 2, h, o, x, y, z, a); } for (let i = 0; i < 19; i++) { const [x, z] = at(-W / 2 + 0.4 + i * (W - 0.8) / 18, d + 0.4); k.box(SH, 0.34, 0.36, 0.7, x, H - 0.9, z, a); } { const [x, z] = at(0, d + 0.55); rail(k, W + 0.6, x, H, z, a); } for (const u of [-1, 1]) { const [x, z] = at(u * (W / 2 + 0.4), d + 0.4); urn(k, x, H, z, 1.35); }
    if (q !== 2) { for (const u of [-3.12, 0, 3.12]) { const [X, Z] = at(u, d + 0.05); k.box('#b5794f', 1.5, 0.5, 0.1, X, 27.7, Z, a); } } }
  // steps back to the round part: plinth, colonnade of sixteen columns, wall with windows behind it
  k.box(SH, W, 0.4, W, 0, H - 0.1, 0).box(TILE, 13.4, 2.3, 13.4, 0, H + 0.3, 0).box(TRIM, 14, 0.35, 14, 0, H + 2.6, 0); const Y = H + 2.95; k.cyl(TRIM, 6.35, 6.35, 0.5, 0, Y, 0, 40).cyl(TILE, 4.7, 4.7, 7.6, 0, Y + 0.5, 0, 32); const N = 16; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * PI * 2, x = Math.sin(a) * 5.7, z = Math.cos(a) * 5.7; k.columns(TRIM, 1, 0, 0.36, 6.9, x, Y + 0.5, z, 'corinth'); const b = i / N * PI * 2, X = Math.sin(b) * 4.72, Z = Math.cos(b) * 4.72; gl.box('#2a333a', 0.95, 4.7, 0.08, X, Y + 1.3, Z, b); k.box(SH, 1.25, 0.2, 0.22, X, Y + 6.05, Z, b).box(SH, 0.06, 4.7, 0.14, X, Y + 1.3, Z, b).box(SH, 0.95, 0.08, 0.14, X, Y + 3.6, Z, b); }
  k.cyl(TRIM, 6.3, 6.3, 0.75, 0, Y + 7.4, 0, 40).cyl(TRIM, 6.75, 6.75, 0.35, 0, Y + 8.15, 0, 40); for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; k.box(TRIM, 0.15, 0.75, 0.15, Math.sin(a) * 6.3, Y + 8.5, Math.cos(a) * 6.3, a); } k.lathe(TRIM, [[6.12, Y + 9.25], [6.48, Y + 9.25], [6.48, Y + 9.4], [6.12, Y + 9.4]], 0, 0, 0, 40); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; urn(k, Math.sin(a) * 6.3, Y + 8.5, Math.cos(a) * 6.3, 0.95); }
  const D = Y + 8.5; k.cyl(TILE, 4.25, 4.25, 3.3, 0, D, 0, 32).cyl(TRIM, 4.7, 4.7, 0.4, 0, D + 3.3, 0, 32); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, x = Math.sin(a) * 4.27, z = Math.cos(a) * 4.27; gl.add(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 16).rotateX(PI / 2), '#2a333a', x, D + 1.75, z, a); k.box(TRIM, 0.5, 3.3, 0.26, Math.sin(a + PI / 8) * 4.3, D, Math.cos(a + PI / 8) * 4.3, a + PI / 8); }
  const E = D + 3.7; c.dome(CU, 4.35, 4.9, 0, E, 0, { n: 40, ribs: 16, rib: CUD, top: 1.05 }).cyl(CU, 1.5, 1.4, 0.4, 0, E + 4.7, 0, 20).cyl(CUD, 1.55, 1.55, 0.18, 0, E + 7.3, 0, 20); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.cyl(TRIM, 0.15, 0.13, 2.2, Math.sin(a) * 1.15, E + 5.1, Math.cos(a) * 1.15, 8); } l.cyl('#ffe9c0', 0.55, 0.55, 2.0, 0, E + 5.2, 0, 12); c.dome(CU, 1.45, 1.3, 0, E + 7.45, 0, { n: 20 }).cyl(CU, 0.16, 0.03, 3.1, 0, E + 8.7, 0, 8).ball('#caa64a', 0.24, 0, E + 9.3, 0, 10);
  g.add(k.mesh(M.lit()), gl.mesh(M.glass()), c.mesh(M.metal()), l.mesh(M.glow(), false));
}
export const marks = [
  { n: 'Frankfurter Tor', x: 3009.4, z: 387.5, yaw: -A, far: 2600, near: 34, make: tower }, { n: 'Frankfurter Tor', x: 2992.4, z: 481, yaw: PI - A, far: 2600, near: 34, make: tower },
];
export const skip = [[3009.4, 387.5, 7.2], [2992.4, 481, 7.6]];
