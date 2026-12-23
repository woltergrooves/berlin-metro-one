// Berlin Life — Boxhagener Kiez: a light builder for whole rows of houses. Kit boxes have six sides; here only what you can see is made, so that
// a corner house with sixty real windows, ledges, balconies and a steep roof costs ±3,000 triangles. Fronts look to local +z (u to the right, v up, q out).
import { THREE } from '../kit.js';
import { season } from '../../state/Season.js';

const PI = Math.PI, memo = new Map(), rgb = c => { let r = memo.get(c); if (!r) { const q = new THREE.Color(c); memo.set(c, r = [q.r, q.g, q.b]); } return r; };
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
/** The same colour, k times as light. */
export const shade = (c, k) => { const q = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'); return '#' + f(q >> 16) + f(q >> 8 & 255) + f(q & 255); };
export class Low {
  constructor() { this.p = []; this.n = []; this.c = []; this.at(); }
  /** Where the front stands: the left corner seen from outside is u = 0. */
  at(x = 0, y = 0, z = 0, ry = 0) { Object.assign(this, { x, y, z, co: Math.cos(ry), si: Math.sin(ry) }); return this; }
  /** Front from a to b (seen from outside a is on the left). → its length */
  side(a, b, y = 0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; this.x = a[0]; this.z = a[1]; this.y = y; this.co = (b[0] - a[0]) / L; this.si = -(b[1] - a[1]) / L; return L; }
  v(u, v, q) { return [this.x + u * this.co + q * this.si, this.y + v, this.z - u * this.si + q * this.co]; }
  tri(col, A, B, C) { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const [r, g, b] = rgb(col); for (const P of [A, B, C]) { this.p.push(P[0], P[1], P[2]); this.n.push(nx, ny, nz); this.c.push(r, g, b); } return this; }
  /** Corners counter-clockwise, seen from the side that shows. */
  quad(col, A, B, C, D) { return this.tri(col, A, B, C).tri(col, A, C, D); }
  /** Flat on the front, from (u0, v0) to (u1, v1), q in front of it. */
  rect(col, u0, v0, u1, v1, q = 0) { return u1 - u0 < 0.01 || v1 - v0 < 0.01 ? this : this.quad(col, this.v(u0, v0, q), this.v(u1, v0, q), this.v(u1, v1, q), this.v(u0, v1, q)); }
  /** A box that sticks out from q0 to q1: front, top, underside and both ends (no back). open: letters of the sides to leave out (t u l r). */
  bx(col, u0, v0, u1, v1, q1, q0 = 0, open = '') {
    const P = (u, v, q) => this.v(u, v, q); this.quad(col, P(u0, v0, q1), P(u1, v0, q1), P(u1, v1, q1), P(u0, v1, q1)); if (!open.includes('t')) this.quad(col, P(u0, v1, q1), P(u1, v1, q1), P(u1, v1, q0), P(u0, v1, q0)); if (!open.includes('u')) this.quad(col, P(u0, v0, q0), P(u1, v0, q0), P(u1, v0, q1), P(u0, v0, q1));
    if (!open.includes('l')) this.quad(col, P(u0, v0, q0), P(u0, v0, q1), P(u0, v1, q1), P(u0, v1, q0)); if (!open.includes('r')) this.quad(col, P(u1, v0, q1), P(u1, v0, q0), P(u1, v1, q0), P(u1, v1, q1)); return this;
  }
  /** Outline [[u, v], …] counter-clockwise, d deep from q (for gables, arches, volutes). */
  plate(col, pts, q1, q0 = 0) { const T = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), []); for (const [a, b, c] of T) this.tri(col, this.v(...pts[a], q1), this.v(...pts[b], q1), this.v(...pts[c], q1)); if (q1 > q0) for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.quad(col, this.v(...a, q0), this.v(...b, q0), this.v(...b, q1), this.v(...a, q1)); } return this; }
  /** Flat outline [[x, z], …] looking up, in the axes of the group. */
  cap(col, P, y) { const T = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []); for (const [a, b, c] of T) { const q = [a, b, c].map(i => [P[i][0], y, P[i][1]]), up = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]); if (up > 0) this.tri(col, q[0], q[1], q[2]); else this.tri(col, q[0], q[2], q[1]); } return this; }
  mesh(mat, shadow = true) { if (!this.p.length) return new THREE.Group(); const g = new THREE.BufferGeometry(), f = a => new THREE.BufferAttribute(new Float32Array(a), 3); g.setAttribute('position', f(this.p)); g.setAttribute('normal', f(this.n)); g.setAttribute('color', f(this.c)); this.p = []; this.n = []; this.c = []; const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; return m; }
}

const LEAF = ['#4f7a34', '#5f8a3c', '#44692f'], BLOOM = ['#c8443a', '#e2a52a', '#d86a9a', '#f0ece0', '#8a5ab0'], IRON = '#24272a', CURTAIN = ['#e9e4d6', '#ded6c4', '#c9b48e', '#b9604a', '#7f95a0', '#efeadd'];
/** A window with reveals, frame and pane; top: 0 plain, 1 straight hood, 2 small gable, 3 round hood, 4 only a keystone. */
export function win(k, g, s, u, v, w, h, top = 1, deep = 0.2) {
  const a = u - w / 2, b = u + w / 2, t = s.trim, W = s.frame || '#e9e6dc', r = rnd(u * 3.1 + k.x, v, k.z); g.rect(r > 0.6 ? '#33404a' : '#222b33', a, v, b, v + h, -deep);
  if (deep > 0) k.quad(t, k.v(a, v, 0), k.v(a, v, -deep), k.v(a, v + h, -deep), k.v(a, v + h, 0)).quad(t, k.v(b, v, -deep), k.v(b, v, 0), k.v(b, v + h, 0), k.v(b, v + h, -deep)).quad(t, k.v(a, v + h, -deep), k.v(b, v + h, -deep), k.v(b, v + h, 0), k.v(a, v + h, 0));
  if (r < 0.7) { const c = CURTAIN[Math.floor(r * 57) % 6], z = 0.16 + r * 0.22; k.rect(c, a + 0.07, v, a + 0.07 + w * z, v + h, -deep + 0.015).rect(c, b - 0.07 - w * z, v, b - 0.07, v + h, -deep + 0.015); } else if (r > 0.86) k.rect('#d9d2c0', a + 0.07, v + h * r * 0.55, b - 0.07, v + h, -deep + 0.015);
  const q = -deep + 0.05; k.rect(W, a, v, a + 0.08, v + h, q).rect(W, b - 0.08, v, b, v + h, q).rect(W, u - 0.045, v, u + 0.045, v + h, q + 0.01).rect(W, a, v + h * 0.68, b, v + h * 0.68 + 0.09, q + 0.02); k.bx(t, a - 0.16, v - 0.16, b + 0.16, v, 0.16, 0, 'ulr');
  if (top) k.rect(t, a - 0.16, v, a, v + h, 0.035).rect(t, b, v, b + 0.16, v + h, 0.035).rect(t, a - 0.16, v + h, b + 0.16, v + h + 0.16, 0.035);
  if (top === 1) k.bx(t, a - 0.24, v + h + 0.16, b + 0.24, v + h + 0.32, 0.22, 0, 'lr'); else if (top === 2) k.plate(t, [[a - 0.3, v + h + 0.16], [b + 0.3, v + h + 0.16], [u, v + h + 0.72]], 0.2); else if (top === 3) k.plate(t, [[a - 0.24, v + h + 0.16], [b + 0.24, v + h + 0.16], [b + 0.05, v + h + 0.4], [u, v + h + 0.52], [a - 0.05, v + h + 0.4]], 0.18); else if (top === 4) k.bx(t, u - 0.14, v + h - 0.02, u + 0.14, v + h + 0.34, 0.12, 0, 'u');
}
/** What the month makes of a flower box: 2 in bloom (May to October), 1 green (April, and heather or fir twigs on every third balcony in winter), 0 bare earth. */
export const bloom = (n = 0) => { const m = season.month; return m > 4 && m < 11 ? 2 : m === 4 || n % 3 === 0 ? 1 : 0; };
/** kind 'iron': bars; 'stone': a solid front with a panel. seed decides about the flowers. */
export function balcony(k, s, u, v, w, d, kind, seed) {
  const a = u - w / 2, b = u + w / 2; k.bx(s.trim, a - 0.05, v - 0.2, b + 0.05, v, d); for (const x of [a + 0.25, b - 0.25]) k.plate(s.trim, [[x - 0.09, v - 0.62], [x + 0.09, v - 0.62], [x + 0.09, v - 0.2], [x - 0.09, v - 0.2]], d * 0.45);
  if (kind === 'stone') { k.bx(s.wall, a, v, b, v + 0.92, d, d - 0.14, 'u').bx(s.trim, a - 0.05, v + 0.92, b + 0.05, v + 1.02, d + 0.05, d - 0.2).rect(s.trim, a + 0.25, v + 0.2, b - 0.25, v + 0.72, d + 0.02); for (const [x, o] of [[a, 'r'], [b - 0.12, 'l']]) k.bx(s.wall, x, v, x + 0.12, v + 0.92, d - 0.1, 0, 'u' + o); }
  else { k.bx(IRON, a, v + 0.98, b, v + 1.04, d, d - 0.05).bx(IRON, a, v + 0.1, b, v + 0.14, d, d - 0.04); const n = Math.round(w / 0.27); for (let i = 0; i <= n; i++) k.rect(IRON, a + (w - 0.03) * i / n, v + 0.1, a + (w - 0.03) * i / n + 0.03, v + 1, d - 0.02); for (const x of [a, b - 0.04]) { k.bx(IRON, x, v + 0.98, x + 0.04, v + 1.04, d, 0); for (let i = 1; i < 4; i++) k.bx(IRON, x, v + 0.1, x + 0.03, v + 1, d * i / 4 + 0.03, d * i / 4, 'tu'); } }
  if (rnd(seed, 3) > 0.45) { const n = bloom(seed), c = n > 1 || season.month === 4 ? LEAF[seed % 3] : '#46563f', f = BLOOM[seed % 5]; k.bx('#8a5a3e', a + 0.2, v + 0.78, b - 0.2, v + 0.96, d + 0.22, d + 0.02); if (n) k.bx(c, a + 0.18, v + 0.94, b - 0.18, v + (n > 1 ? 1.16 : 1.06), d + 0.27, d - 0.02, 'u'); else k.bx('#3d3027', a + 0.22, v + 0.9, b - 0.22, v + 0.94, d + 0.2, d + 0.04, 'u'); if (n > 1) for (let i = 0; i < 6; i++) { const x = a + 0.3 + i * (w - 0.6) / 5, y = v + 0.98 + (i % 2) * 0.1; k.rect(f, x - 0.08, y, x + 0.08, y + 0.13, d + 0.285); } }
}
/** The front door of a house: portal, two leaves, light above it. */
export function portal(k, g, s, u, h, wood = '#5c3d26', nr = '') {
  const w = 0.95; void nr; k.bx(s.trim, u - w - 0.42, 0, u - w, h + 0.2, 0.2).bx(s.trim, u + w, 0, u + w + 0.42, h + 0.2, 0.2).bx(s.trim, u - w - 0.55, h + 0.2, u + w + 0.55, h + 0.5, 0.34).plate(s.trim, [[u - w - 0.4, h + 0.5], [u + w + 0.4, h + 0.5], [u, h + 1.05]], 0.24); k.quad(s.trim, k.v(u - w, 0, 0.2), k.v(u - w, 0, -0.32), k.v(u - w, h + 0.2, -0.32), k.v(u - w, h + 0.2, 0.2)).quad(s.trim, k.v(u + w, 0, -0.32), k.v(u + w, 0, 0.2), k.v(u + w, h + 0.2, 0.2), k.v(u + w, h + 0.2, -0.32)).quad(s.trim, k.v(u - w, h + 0.2, -0.32), k.v(u + w, h + 0.2, -0.32), k.v(u + w, h + 0.2, 0.2), k.v(u - w, h + 0.2, 0.2));
  k.rect(wood, u - w, 0, u + w, h - 0.55, -0.3).rect(shade(wood, 0.6), u - 0.02, 0, u + 0.02, h - 0.55, -0.28).rect(wood, u - w, h - 0.55, u + w, h - 0.42, -0.27); g.rect('#3a4650', u - w, h - 0.42, u + w, h + 0.2, -0.3); for (const x of [-1, 1]) { k.bx(shade(wood, 1.25), u + x * w / 2 - 0.3, 0.25, u + x * w / 2 + 0.3, 0.95, -0.25, -0.3); g.rect('#39434a', u + x * w / 2 - 0.28, 1.15, u + x * w / 2 + 0.28, h - 0.75, -0.27); k.bx('#c9a24b', u + x * 0.1 - 0.025, 1.02, u + x * 0.1 + 0.025, 1.3, -0.2, -0.3); } k.bx('#a9a498', u - w - 0.1, 0, u + w + 0.1, 0.14, 0.42, -0.3);
}
/** One shop: base, big pane, band for the name. door: 0 none, 1 in the middle, 2 on the left. */
export function shop(k, g, s, u0, u1, h, col, door = 0) {
  const t = 0.1, d = -0.22, a = u0 + 0.22, b = u1 - 0.22, y = door === 1 ? 0.1 : 0.48; k.rect(col, u0, h, u1, h + 0.95, 0.02).bx(col, u0 + 0.05, h + 0.95, u1 - 0.05, h + 1.08, 0.16).rect(shade(s.base, 1.0), u0, 0, a, h, 0).rect(s.base, b, 0, u1, h, 0); k.quad(col, k.v(a, h, d), k.v(b, h, d), k.v(b, h, 0), k.v(a, h, 0)).quad(col, k.v(a, 0, 0), k.v(a, 0, d), k.v(a, h, d), k.v(a, h, 0)).quad(col, k.v(b, 0, d), k.v(b, 0, 0), k.v(b, h, 0), k.v(b, h, d));
  g.rect('#2a343b', a, y, b, h, d); if (y > 0.2) k.rect(shade(col, 0.8), a, 0, b, y, d + 0.02).quad(s.trim, k.v(a, y, 0.02), k.v(b, y, 0.02), k.v(b, y, d), k.v(a, y, d)).rect(s.base, a, 0, b, y, 0.01); const n = Math.max(1, Math.round((b - a) / 1.3)); for (let i = 0; i <= n; i++) { const x = a + (b - a - t) * i / n; k.rect(col, x, y, x + t, h, d + 0.05); } k.rect(col, a, h - 0.55, b, h - 0.47, d + 0.06).rect(col, a, h - 0.1, b, h, d + 0.05);
  { const r = rnd(k.x, u0, k.z), C = ['#e8e2d0', '#d9b24a', '#a8483a', '#5a8a9a', '#7a9a5a', '#d88a5a']; for (let i = 0; i < 4; i++) { const x = a + 0.35 + (b - a - 0.9) * i / 3, e = rnd(i, r * 9, u0); if (y > 0.2 || door !== 1) k.rect(C[Math.floor(e * 6)], x, y + 0.12, x + 0.16 + e * 0.3, y + 0.35 + e * 0.5, d + 0.03); } if (r > 0.55) k.rect('#efeadc', b - 0.75, 1.25, b - 0.35, 1.8, d + 0.035); if (r < 0.4) { const n = Math.round((b - a) / 0.4), w = (b - a) / n; for (let i = 0; i < n; i++) k.quad(i % 2 ? '#efe9da' : col, k.v(a + i * w, h - 0.28, 1.05), k.v(a + (i + 1) * w, h - 0.28, 1.05), k.v(a + (i + 1) * w, h + 0.02, 0.04), k.v(a + i * w, h + 0.02, 0.04)); k.quad(shade(col, 0.6), k.v(a, h, 0.03), k.v(b, h, 0.03), k.v(b, h - 0.3, 1.05), k.v(a, h - 0.3, 1.05)); } }
  if (door) { const x = door === 1 ? (a + b) / 2 : a + 0.6; k.rect(shade(col, 0.7), x - 0.55, 0.06, x + 0.55, 2.25, d + 0.07); g.rect('#36424a', x - 0.42, 0.5, x + 0.42, 2.1, d + 0.09); k.bx('#c9c4b6', x + 0.34, 0.95, x + 0.38, 1.35, d + 0.16, d + 0.09).bx('#a9a498', x - 0.65, 0, x + 0.65, 0.12, 0.2, d); }
}
export { PI, IRON, LEAF, BLOOM };
