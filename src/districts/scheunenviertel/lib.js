// Berlin Life — scheunenviertel/lib: walls with real openings on the outlines of the survey (Skin, the same tool as in the other districts), and the small sums of this quarter.
// Raw faces are given in CITY metres and moved to the origin of the mark. Outlines run with the outside on the right hand; out() turns them round when they do not.
import * as THREE from 'three';
import { Build } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`, hhmm = h => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
/** Moves an outline outwards by d (inwards when negative), corners kept sharp. */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }
/** A frame standing on the ground: u along the front, v inwards. to(u, v) → city metres. */
export function frame(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l; return { a, l, c, s, yaw: Math.atan2(-s, c), to: (u, v) => [a[0] + u * c + v * s, a[1] + u * s - v * c] }; }
/** Four corners from a frame: u0…u1 along, v0…v1 inwards. Outside on the right. */
export const rect = (F, u0, u1, v0, v1) => [F.to(u0, v0), F.to(u1, v0), F.to(u1, v1), F.to(u0, v1)];

const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
export class Skin extends Build {
  constructor(ox = 0, oz = 0) { super(); this.ox = ox; this.oz = oz; this.P = []; this.C = []; }
  tri(a, b, c, col) { const { ox, oz } = this; for (const p of [a, b, c]) this.P.push(p[0] - ox, p[1], p[2] - oz); const k = rgb(col); this.C.push(...k, ...k, ...k); return this; }
  /** Counter-clockwise as seen from the front. */
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** Local place of a city point, for box(), cyl() and the rest of the kit. */
  l(x, z) { return [x - this.ox, z - this.oz]; }
  /** A plain wall from A to B, the outside on the right hand. top: other foot and head outline for battered walls. */
  plain(A, B, y0, y1, col, At = A, Bt = B) { return this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [Bt[0], y1, Bt[1]], [At[0], y1, At[1]], col); }
  /** Flat top looking up (or down): outline, height, holes. */
  cap(P, y, col, holes = [], down = false) { const V = p => new THREE.Vector2(p[0], p[1]), a = P.map(V), H = holes.map(h => h.map(V)), all = [...P, ...holes.flat()]; for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(a, H)) { const q = [all[i], all[j], all[k]], up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; const t = q.map(p => [p[0], y, p[1]]); if (up !== down) this.tri(t[0], t[1], t[2], col); else this.tri(t[0], t[2], t[1], col); } return this; }
  /** A band that sticks out d round an outline (or along an open line), h high. */
  band(P, y, h, d, col, open = false) { const Q = grow(P, d), n = open ? P.length - 1 : P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % P.length, a = P[i], b = P[j], c = open && i === 0 ? out1(P[0], P[1], d) : Q[i], e = open && j === P.length - 1 ? out1(P[j], P[j - 1], -d) : Q[j]; this.plain(c, e, y, y + h, col); this.quad([c[0], y + h, c[1]], [e[0], y + h, e[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col); this.quad([a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]], col); if (open && i === 0) this.quad([a[0], y, a[1]], [c[0], y, c[1]], [c[0], y + h, c[1]], [a[0], y + h, a[1]], col); if (open && j === P.length - 1) this.quad([e[0], y, e[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [e[0], y + h, e[1]], col); } return this; }
  /** A wall with rows of openings. o: n or bay, ww, wh, sill (first sill above y0), sh (storey), rows, head 0 | rise of the arch, deep, col, trim, frame, pane, bars [across, up], skip(i, j), door. */
  wall(glass, A, B, y0, y1, o = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), { bay = 3.2, ww = 1.2, wh = 1.9, sill = 1, sh = 3.6, head = 0, deep = 0.22, col = '#a0604a', trim = null, frame: fr = '#e8e4da', pane = '#2a333a', bars = [1, 1], skip = null, lintel = true, point = false } = o, n = o.n ?? Math.max(0, Math.round(L / bay)), rows = o.rows ?? Math.max(1, Math.floor((y1 - y0 - sill - wh * 0.6) / sh) + 1); if (L < 0.05) return this;
    if (!n || L < ww + 0.5) return this.plain(A, B, y0, y1, col); const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], b = L / n, F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); }, K = head ? (head > ww * 0.35 ? 6 : 4) : 0;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * b, a = m - ww / 2, e = m + ww / 2; F(i * b, a, y0, y1, col); F(e, (i + 1) * b, y0, y1, col); let from = y0;
      for (let j = 0; j < rows; j++) {
        const s = y0 + sill + j * sh, t = s + wh; if (t > y1 - 0.05) break; if (skip?.(i, j, n)) continue; F(a, e, from, s, col); from = t; const D = -deep, arc = K ? Array.from({ length: K + 1 }, (_, k) => { const q = PI * (1 - k / K), c = Math.cos(q); return [m + c * ww / 2, t - head + (point ? (1 - Math.abs(c)) ** 0.62 : Math.sin(q)) * head]; }) : [[a, t], [e, t]], sp = t - head;
        this.quad(p(a, s), p(a, s, D), p(a, sp, D), p(a, sp), col).quad(p(e, s, D), p(e, s), p(e, sp), p(e, sp, D), col).quad(p(a, s), p(e, s), p(e, s, D), p(a, s, D), trim || col); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1]; this.quad(p(u0, v0, D), p(u1, v1, D), p(u1, v1), p(u0, v0), col); if (K) { this.quad(p(u0, v0), p(u1, v1), p(u1, t), p(u0, t), col); glass.quad(p(u0, sp, D), p(u1, sp, D), p(u1, v1, D), p(u0, v0, D), pane); } }
        glass.quad(p(a, s, D), p(e, s, D), p(e, sp, D), p(a, sp, D), pane); if (fr) { const w = 0.05, z = D + 0.03; F(a, a + w, s, sp, fr, z); F(e - w, e, s, sp, fr, z); F(a, e, s, s + w, fr, z); for (let k = 1; k <= bars[0]; k++) F(a + ww * k / (bars[0] + 1) - w / 2, a + ww * k / (bars[0] + 1) + w / 2, s, sp + head * 0.8, fr, z); for (let k = 1; k <= bars[1]; k++) F(a, e, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) - w / 2, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) + w / 2, fr, z); }
        if (trim) { this.quad(p(a - 0.1, s - 0.14, 0.09), p(e + 0.1, s - 0.14, 0.09), p(e + 0.1, s, 0.09), p(a - 0.1, s, 0.09), trim).quad(p(a - 0.1, s, 0.09), p(e + 0.1, s, 0.09), p(e + 0.1, s), p(a - 0.1, s), trim); if (lintel) for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1], g = K ? 0.22 : 0.2, q = K ? (u, v) => { const l = Math.hypot(u - m, (v - sp) * ww / 2 / head) || 1; return [u + (u - m) / l * g, v + Math.max(0.12, (v - sp) / head) * g]; } : (u, v) => [u + (u < m ? -0.1 : 0.1), v + g], c = q(u0, v0), f = q(u1, v1); this.quad(p(u0, v0, 0.03), p(u1, v1, 0.03), p(f[0], f[1], 0.03), p(c[0], c[1], 0.03), trim); } }
      } F(a, e, from, y1, col);
    } return this;
  }
  /** All sides of an outline. o.sides(i, L) → options for that side, or null for a plain one. */
  house(glass, P, y0, y1, o = {}) { P = out(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = o.sides ? o.sides(i, L, a, b) : o; if (s === null) this.plain(a, b, y0, y1, o.col || '#a0604a'); else this.wall(glass, a, b, y0, y1, s === o ? o : { ...o, ...s }); }); return this; }
  /** Roof on four corners (0→1 the long side): hip = how far the ridge ends lie inside (0 = gables), over = eaves. */
  roof(R, y, h, { hip = 0, over = 0.5, col = '#8a4432', wall = '#a0604a', ridge = null } = {}) {
    R = out(R); if (Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) < Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1])) R = [R[1], R[2], R[3], R[0]]; const Q = grow(R, over), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e0 = M(Q[3], Q[0]), e1 = M(Q[1], Q[2]), L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), t = hip / L, r0 = [mix(e0[0], e1[0], t), mix(e0[1], e1[1], t)], r1 = [mix(e1[0], e0[0], t), mix(e1[1], e0[1], t)], g = y - over * h / (Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]) / 2), V = (p, q) => [p[0], q, p[1]], T = y + h;
    this.quad(V(Q[0], g), V(Q[1], g), V(r1, T), V(r0, T), col).quad(V(Q[2], g), V(Q[3], g), V(r0, T), V(r1, T), col); if (hip) this.tri(V(Q[1], g), V(Q[2], g), V(r1, T), col).tri(V(Q[3], g), V(Q[0], g), V(r0, T), col); else { const m0 = M(R[3], R[0]), m1 = M(R[1], R[2]); this.tri(V(R[1], y), V(R[2], y), V(m1, T - 0.1), wall).tri(V(R[3], y), V(R[0], y), V(m0, T - 0.1), wall); for (const [a, b, r, s] of [[Q[1], Q[2], r1, 1], [Q[3], Q[0], r0, 1]]) this.quad(V(a, g), V(r, T), V(r, T - 0.28), V(a, g - 0.28), col).quad(V(r, T), V(b, g), V(b, g - 0.28), V(r, T - 0.28), col); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.plain(Q[i], Q[j], g - 0.22, g, ridge || col); this.quad(V(R[i], g - 0.22), V(R[j], g - 0.22), V(Q[j], g - 0.22), V(Q[i], g - 0.22), ridge || col); } return this;
  }
  /** Steep lower part up to an inset outline, flat on top: a mansard on any outline. */
  slope(P, y, h, d, col) { P = out(P); const Q = grow(P, -d); P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j]; this.quad([a[0], y, a[1]], [b[0], y, b[1]], [Q[j][0], y + h, Q[j][1]], [Q[i][0], y + h, Q[i][1]], col); }); return Q; }
  get tris() { return this.P.length / 9 + this.g.reduce((n, g) => n + g.attributes.position.count / 3, 0); }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}
const out1 = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / l * d, p[1] + (q[0] - p[0]) / l * d]; };


// ── More faces: a quad that always looks where you say; a passage under a house; many signs on one sheet ──
Skin.prototype.look = function (a, b, c, d, col, nx, ny, nz) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], s = (u[1] * v[2] - u[2] * v[1]) * nx + (u[2] * v[0] - u[0] * v[2]) * ny + (u[0] * v[1] - u[1] * v[0]) * nz; return s >= 0 ? this.quad(a, b, c, d, col) : this.quad(a, d, c, b, col); };
/** Height of the arch of a passage at u from its middle, half width w. The shader of ways.js uses the same line. */
export const SPRING = 2.55, RISE = 0.85, archY = (u, w) => SPRING + RISE * Math.sqrt(Math.max(0, 1 - u * u / (w * w)));
/** A way through a house from A to B: tiled below, plaster vault above, a stone frame at both ends. e0, e1 = how far the frames stand out. o: tile, stripe, wall, frame. */
export function passage(k, glow, A, B, w, { tile = '#dfe3dc', stripe = '#3f6f8f', wall = '#e7dfcc', frame: fr = '#c9bfa8', floor = '#8d8a84', e0 = 0.36, e1 = 0.36 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], d[0]], p = (u, y, s) => [A[0] + d[0] * s + n[0] * u, y, A[1] + d[1] * s + n[1] * u], s0 = -0.12, s1 = L + 0.12;
  for (const q of [-1, 1]) { const N = [-n[0] * q, 0, -n[1] * q], strip = (y0, y1, c, o = 0) => k.look(p(q * (w - o), y0, s0), p(q * (w - o), y0, s1), p(q * (w - o), y1, s1), p(q * (w - o), y1, s0), c, ...N); strip(-0.1, 0.18, '#5d5a55', 0.03); strip(0.18, 1.62, tile); strip(1.62, 1.76, stripe, 0.012); strip(1.76, SPRING, wall); }
  const K = 8, U = i => -w * Math.cos(i / K * PI); for (let i = 0; i < K; i++) { const a = U(i), b = U(i + 1), m = (a + b) / 2; k.look(p(a, archY(a, w), s0), p(a, archY(a, w), s1), p(b, archY(b, w), s1), p(b, archY(b, w), s0), wall, -n[0] * m, -1.2, -n[1] * m); }
  k.look(p(-w, 0.035, s0 - 0.5), p(w, 0.035, s0 - 0.5), p(w, 0.035, s1 + 0.5), p(-w, 0.035, s1 + 0.5), floor, 0, 1, 0);
  for (const [s, g, e] of [[0, -1, e0], [L, 1, e1]]) { const o = w + 0.38, T = SPRING + RISE + 0.42, z = s + g * e, zb = s - g * 0.3, D = [d[0] * g, 0, d[1] * g]; for (const q of [-1, 1]) { k.look(p(q * w, 0, z), p(q * o, 0, z), p(q * o, SPRING, z), p(q * w, SPRING, z), fr, ...D); k.look(p(q * o, 0, z), p(q * o, 0, zb), p(q * o, T, zb), p(q * o, T, z), fr, n[0] * q, 0, n[1] * q); k.look(p(q * w, 0, z), p(q * w, 0, s), p(q * w, SPRING, s), p(q * w, SPRING, z), fr, -n[0] * q, 0, -n[1] * q); k.look(p(q * w, SPRING, z), p(q * o, SPRING, z), p(q * o, T, z), p(q * w, T, z), fr, ...D); }
    for (let i = 0; i < K; i++) { const a = U(i), b = U(i + 1), m = (a + b) / 2; k.look(p(a, archY(a, w), z), p(b, archY(b, w), z), p(b, T, z), p(a, T, z), fr, ...D); k.look(p(a, archY(a, w), z), p(b, archY(b, w), z), p(b, archY(b, w), s), p(a, archY(a, w), s), fr, -n[0] * m, -1.2, -n[1] * m); } k.look(p(-o, T, z), p(o, T, z), p(o, T, zb), p(-o, T, zb), fr, 0, 1, 0); const key = p(0, SPRING + RISE - 0.05, z + g * 0.05); k.box(fr, 0.34, 0.56, 0.2, key[0] - k.ox, key[1], key[2] - k.oz, Math.atan2(d[0], d[1])); }
  const m = Math.max(1, Math.round(L / 6)); for (let i = 0; i < m; i++) { const s = (i + 0.5) * L / m, [x, , z] = p(0, 0, s); k.cyl('#2c2f31', 0.015, 0.015, 0.45, x - k.ox, 2.95, z - k.oz, 6).cyl('#2c2f31', 0.17, 0.06, 0.1, x - k.ox, 2.86, z - k.oz, 10); glow.ball('#ffe3b0', 0.12, x - k.ox, 2.8, z - k.oz, 10); }
  return { L, d, n, p, yaw: Math.atan2(d[0], d[1]) };
}
/** All signs of a place on one sheet (one draw call): add(text, w, h, x, y, z, yaw, { bg, color, border, font }), or a drawing f(canvas context, w, h) in place of the text. */
export class Sheet {
  constructor() { this.L = []; }
  add(text, w, h, x, y, z, yaw = 0, o = {}) { this.L.push({ text, w, h, x, y, z, yaw, o }); return this; }
  mesh(picture, { size = 1024, px = 150, day = 0.12, night = 0.5 } = {}) {
    if (!this.L.length) return new THREE.Group(); let scale = px, rows; const fit = s => { let x = 0, y = 0, r = 0; for (const q of this.L) { const k = q.o.px ? q.o.px / px : 1; q.cw = Math.min(size - 4, Math.ceil(q.w * s * k)); q.ch = Math.ceil(q.cw / q.w * q.h); if (x + q.cw + 2 > size) { x = 0; y += r + 2; r = 0; } q.cx = x; q.cy = y; x += q.cw + 2; r = Math.max(r, q.ch); } return y + r; }; this.L.sort((a, b) => b.h * (b.o.px || px) - a.h * (a.o.px || px)); while ((rows = fit(scale)) > size) scale *= 0.94;
    const c = document.createElement('canvas'); c.width = size; c.height = Math.min(size, 2 ** Math.ceil(Math.log2(rows))); const x = c.getContext('2d'), P = [], T = [], N = [];
    for (const q of this.L) {
      const { bg = '#1f3a5a', color = '#ffffff', border = null, font = '700 {s}px "Helvetica Neue", Arial, sans-serif', pad = 0.14, align = 'center' } = q.o; x.save(); x.translate(q.cx, q.cy); x.beginPath(); x.rect(0, 0, q.cw, q.ch); x.clip(); x.fillStyle = bg; x.fillRect(0, 0, q.cw, q.ch); if (border) { x.strokeStyle = border; x.lineWidth = Math.max(1.5, q.ch * 0.035); const i = x.lineWidth * 1.3; x.strokeRect(i, i, q.cw - i * 2, q.ch - i * 2); }
      if (typeof q.text === 'function') q.text(x, q.cw, q.ch); else { const L = q.text.split('\n'); let s = q.ch * (1 - pad * 2) / L.length; x.font = font.replace('{s}', s); const m = Math.max(...L.map(t => x.measureText(t).width)); if (m > q.cw * (1 - pad)) { s *= q.cw * (1 - pad) / m; x.font = font.replace('{s}', s); } x.fillStyle = color; x.textAlign = align; x.textBaseline = 'middle'; L.forEach((t, i) => x.fillText(t, align === 'left' ? q.cw * pad / 2 : q.cw / 2, q.ch / 2 + (i - (L.length - 1) / 2) * s * 1.16)); } x.restore();
      const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw), v = (a, b) => [q.x + a * q.w / 2 * cy, q.y + b * q.h / 2, q.z - a * q.w / 2 * sy], u0 = (q.cx + 0.5) / size, u1 = (q.cx + q.cw - 0.5) / size, t0 = 1 - (q.cy + 0.5) / c.height, t1 = 1 - (q.cy + q.ch - 0.5) / c.height; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(...v(a, b)); T.push(a < 0 ? u0 : u1, b < 0 ? t1 : t0); N.push(sy, 0, cy); }
    }
    const m = picture(c, 1, 1, { day, night }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); m.geometry.dispose(); m.geometry = g; m.receiveShadow = true; return m;
  }
}
/** Bench, 1.9 m wide, you sit looking to +z of its yaw. */
export function bench(k, x, z, yaw = 0, col = '#5c4632', y0 = 0.03) { k.at(x, y0, z, yaw); for (const u of [-0.75, 0.75]) k.box('#2f3335', 0.06, 0.42, 0.42, u, 0, 0).box('#2f3335', 0.06, 0.9, 0.06, u, 0, -0.24); for (let i = 0; i < 4; i++) k.box(col, 1.9, 0.045, 0.1, 0, 0.42, -0.17 + i * 0.125); for (let i = 0; i < 3; i++) k.box(col, 1.9, 0.1, 0.04, 0, 0.56 + i * 0.14, -0.27); k.at(); }
/** A lantern on a post, h high. */
export function lantern(k, glow, x, z, h = 3.4, col = '#2b3330') { k.cyl(col, 0.12, 0.07, 0.5, x, 0, z, 10).cyl(col, 0.045, 0.04, h - 0.5, x, 0.5, z, 8).cyl(col, 0.05, 0.13, 0.1, x, h, z, 8).cyl(col, 0.21, 0.05, 0.16, x, h + 0.46, z, 8); glow.cyl('#ffdca0', 0.11, 0.16, 0.36, x, h + 0.1, z, 8); }
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
/** Trees of the city that stand where something of ours stands: made very small. */
export function clearTrees(S, x, z, r, test) { const seen = new Set(); let n = 0; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) { const t = S.tileAt(x + a, z + b); if (!t?.treeA || seen.has(t)) continue; seen.add(t); const A = t.treeA; let hit = false; for (let i = 0; i < A.length; i += 4) if (A[i + 2] > 0.02 && Math.abs(A[i] + t.cx - x) < r && Math.abs(A[i + 1] + t.cz - z) < r && test(A[i] + t.cx, A[i + 1] + t.cz)) { A[i + 2] = 0.01; A[i + 3] = 0.01; hit = true; n++; } if (hit) t.root?.traverse(o => { if (o.name === 'City_Trees' && o.geometry.attributes.iA) o.geometry.attributes.iA.needsUpdate = true; }); } return n; }
/** Plants real trees of the city, with seasons: L = [[x, z, height, crown, kind], …], all in the tile of the first one that is ready. Once per tile. → false when the tile is not there yet. */
export function plant(S, L, done) { const by = new Map(); for (const q of L) { const t = S.tileAt(q[0], q[1]); if (!t?.done || !t.root || !t.trees) return false; if (!done.has(t)) (by.get(t) || by.set(t, []).get(t)).push(q); } for (const [t, l] of by) { const o = t.trees, n = o.g.length, m = l.length, d = { v: new Float32Array((n + m) * 2), h: new Float32Array(n + m), c: new Float32Array(n + m), g: new Uint8Array(n + m) }, A = t.treeA; for (let i = 0; i < n; i++) { d.v[i * 2] = A[i * 4]; d.v[i * 2 + 1] = A[i * 4 + 1]; d.h[i] = A[i * 4 + 2] * 5; d.c[i] = A[i * 4 + 3] * 10; d.g[i] = o.g[i]; } l.forEach(([x, z, h, c, g = 1], i) => { d.v[(n + i) * 2] = x - t.cx; d.v[(n + i) * 2 + 1] = z - t.cz; d.h[n + i] = h * 5; d.c[n + i] = c * 10; d.g[n + i] = g; }); const old = t.root.children.find(q => q.name === 'City_Trees'); old?.removeFromParent(); old?.geometry.dispose(); t.trees = d; S.trees(t, d); done.add(t); } return true; }
