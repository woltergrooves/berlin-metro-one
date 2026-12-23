// Berlin Life — maerkisches/lib: building from real outlines (same way as britz/lib). Skin = the Build of the kit plus flat faces by hand, given in CITY metres and moved to the
// origin of the mark: walls with openings of any size and depth, bands round an outline, flat tops, roofs. In an outline the outside lies on the right hand (out() turns it when not).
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
  /** A wall from A to B with any openings: { u, w, v, h } (middle along the wall, width, sill above y0, height), deep, side (colour of the reveal), fr (frame), pane, bars [up, across],
   *  door (a leaf in this colour), lamp, sill (colour), in: openings in the back wall of a loggia, back (colour of that wall), rail (height of the parapet in front), p: only stuck on, 6 triangles. */
  face(glass, A, B, y0, y1, col, list = []) {
    const flat = list.filter(o => o.p); if (flat.length) { for (const o of flat) this.panes(glass, A, B, y0, [o], o.fr, o.pane); list = list.filter(o => !o.p); }
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 0.05 || y1 - y0 < 0.02) return this; const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, P = (u, y, d = 0) => [A[0] + dx * u - dz * d, y, A[1] + dz * u + dx * d], F = (k, u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) k.quad(P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d), c); };
    const O = list.map(o => ({ ...o, a: Math.max(0, o.u - o.w / 2), e: Math.min(L, o.u + o.w / 2), s: y0 + o.v, t: Math.min(y1, y0 + o.v + o.h) })).filter(o => o.e - o.a > 0.05 && o.t - o.s > 0.05), U = [...new Set([0, L, ...O.flatMap(o => [o.a, o.e])].map(v => Math.round(v * 1e3) / 1e3))].sort((p, q) => p - q); let from = 0;
    const key = (a, e) => O.filter(o => o.a < e - 0.002 && o.e > a + 0.002).sort((p, q) => p.s - q.s);
    for (let i = 0; i + 1 < U.length; i++) { const H = key(U[i], U[i + 1]), N = i + 2 < U.length ? key(U[i + 1], U[i + 2]) : null; if (N && N.length === H.length && N.every((o, j) => o === H[j])) continue; let y = y0; for (const o of H) { F(this, from, U[i + 1], y, o.s, col); y = Math.max(y, o.t); } F(this, from, U[i + 1], y, y1, col); from = U[i + 1]; }
    for (const o of O) {
      const { a, e, s, t, deep = 0.13, side = col, fr = '#efece2', pane = '#2a333a', bars = [1, 0], bt = 0.05 } = o, D = -deep; this.quad(P(a, s), P(a, s, D), P(a, t, D), P(a, t), side).quad(P(e, s, D), P(e, s), P(e, t), P(e, t, D), side).quad(P(a, t, D), P(e, t, D), P(e, t), P(a, t), o.top || side).quad(P(a, s), P(e, s), P(e, s, D), P(a, s, D), o.sill || side);
      if (o.rail) { F(this, a, e, s, s + o.rail, o.railCol || col, 0); this.quad(P(e, s, -0.12), P(a, s, -0.12), P(a, s + o.rail, -0.12), P(e, s + o.rail, -0.12), side).quad(P(a, s + o.rail), P(e, s + o.rail), P(e, s + o.rail, -0.12), P(a, s + o.rail, -0.12), o.sill || col); }
      if (o.in) { const q = P(a, 0, D), r = P(e, 0, D); this.face(glass, [q[0], q[2]], [r[0], r[2]], s, t, o.back || side, o.in); continue; } if (o.open) continue;
      if (o.door) { F(this, a, e, s, t, o.door, D); const w = e - a, g = o.lite ?? 0.35; F(glass, a + w * 0.2, e - w * 0.2, t - (t - s) * g, t - 0.16, pane, D + 0.012); F(this, a + w * 0.12, a + w * 0.18, s + 0.95, s + 1.1, '#c9c4b4', D + 0.05); for (const [p, q] of [[a, a + 0.07], [e - 0.07, e]]) F(this, p, q, s, t, fr, D + 0.03); F(this, a, e, t - 0.07, t, fr, D + 0.03); continue; }
      F(glass, a, e, s, t, pane, D); const z = D + 0.03; if (fr) { F(this, a, a + bt, s, t, fr, z); F(this, e - bt, e, s, t, fr, z); F(this, a, e, s, s + bt, fr, z); F(this, a, e, t - bt, t, fr, z); for (let k = 1; k <= bars[0]; k++) { const m = a + (e - a) * k / (bars[0] + 1); F(this, m - bt / 2, m + bt / 2, s, t, fr, z); } for (let k = 1; k <= bars[1]; k++) { const m = s + (t - s) * (bars[1] === 1 ? 0.7 : k / (bars[1] + 1)); F(this, a, e, m - bt / 2, m + bt / 2, fr, z); } }
      if (o.trim) { const g = 0.13; F(this, a - g, e + g, t, t + g * 1.3, o.trim, 0.03); F(this, a - g, a, s, t, o.trim, 0.03); F(this, e, e + g, s, t, o.trim, 0.03); this.quad(P(a - g, s - 0.12, 0.1), P(e + g, s - 0.12, 0.1), P(e + g, s, 0.1), P(a - g, s, 0.1), o.trim).quad(P(a - g, s, 0.1), P(e + g, s, 0.1), P(e + g, s, 0), P(a - g, s, 0), o.trim); }
    } return this;
  }
  /** Windows stuck on a wall for high houses: a frame, a pane, a bar (6 triangles each). list as for face(). */
  panes(glass, A, B, y0, list, fr = '#eeeae0', pane = '#2a333a') { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, F = (k, u0, u1, v0, v1, c, d) => { const P = (u, y) => [A[0] + dx * u - dz * d, y, A[1] + dz * u + dx * d]; k.quad(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), c); }; for (const { u, w, v, h, bar = 1 } of list) { F(this, u - w / 2 - 0.07, u + w / 2 + 0.07, y0 + v - 0.07, y0 + v + h + 0.07, fr, 0.02); F(glass, u - w / 2, u + w / 2, y0 + v, y0 + v + h, pane, 0.045); if (bar) F(this, u - 0.03, u + 0.03, y0 + v, y0 + v + h, fr, 0.07); } return this; }
  /** Survey shape as it is: { o, w: [[y0, y1, x, z, x, z, …]], r: [[x, z, y, …]] } in decimetres from o. f(A, B, y0, y1, L) builds a wall, col paints the roofs. */
  raw(d, f, col) { const [ox, oz] = d.o, X = v => ox + v / 10, Y = v => oz + v / 10; for (const w of d.w) for (let i = 2; i + 3 < w.length; i += 2) { const A = [X(w[i]), Y(w[i + 1])], B = [X(w[i + 2]), Y(w[i + 3])]; f(A, B, w[0] / 10, w[1] / 10, Math.hypot(B[0] - A[0], B[1] - A[1])); } for (const r of d.r) { const p = []; for (let i = 0; i < r.length; i += 3) p.push([X(r[i]), Y(r[i + 1]), r[i + 2] / 10]); const T = THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(q[0], q[1])), []); for (const [a, b, c] of T) { const q = [p[a], p[b], p[c]].map(v => [v[0], v[2], v[1]]), up = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) < 0; if (up) this.tri(q[0], q[1], q[2], col); else this.tri(q[0], q[2], q[1], col); } } return this; }
  /** Roof on four corners (0→1 the long side): hip = how far the ridge ends lie inside (0 = gables), over = eaves. */
  roof(R, y, h, { hip = 0, over = 0.5, col = '#8a4432', wall = '#a0604a', ridge = null } = {}) {
    R = out(R); if (Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) < Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1])) R = [R[1], R[2], R[3], R[0]]; const Q = grow(R, over), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e0 = M(Q[3], Q[0]), e1 = M(Q[1], Q[2]), L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), t = hip / L, r0 = [mix(e0[0], e1[0], t), mix(e0[1], e1[1], t)], r1 = [mix(e1[0], e0[0], t), mix(e1[1], e0[1], t)], g = y - over * h / (Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]) / 2), V = (p, q) => [p[0], q, p[1]], T = y + h;
    this.quad(V(Q[0], g), V(Q[1], g), V(r1, T), V(r0, T), col).quad(V(Q[2], g), V(Q[3], g), V(r0, T), V(r1, T), col); if (hip) this.tri(V(Q[1], g), V(Q[2], g), V(r1, T), col).tri(V(Q[3], g), V(Q[0], g), V(r0, T), col); else { const m0 = M(R[3], R[0]), m1 = M(R[1], R[2]); this.tri(V(R[1], y), V(R[2], y), V(m1, T - 0.1), wall).tri(V(R[3], y), V(R[0], y), V(m0, T - 0.1), wall); for (const [a, b, r, s] of [[Q[1], Q[2], r1, 1], [Q[3], Q[0], r0, 1]]) this.quad(V(a, g), V(r, T), V(r, T - 0.28), V(a, g - 0.28), col).quad(V(r, T), V(b, g), V(b, g - 0.28), V(r, T - 0.28), col); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.plain(Q[i], Q[j], g - 0.22, g, ridge || col); this.quad(V(R[i], g - 0.22), V(R[j], g - 0.22), V(Q[j], g - 0.22), V(Q[i], g - 0.22), ridge || col); } return this;
  }
  get tris() { return this.P.length / 9 + this.g.reduce((n, g) => n + g.attributes.position.count / 3, 0); }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}
const out1 = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / l * d, p[1] + (q[0] - p[0]) / l * d]; };

/** Openings at even distances over the length L: n (or one every `bay` metres) in each of the storeys ys, o = the rest of the opening. */
export const grid = (L, bay, ys, o, skip) => { const n = Math.max(1, Math.round(L / bay)), l = []; for (let j = 0; j < ys.length; j++) for (let i = 0; i < n; i++) if (!skip?.(i, j, n)) l.push({ u: (i + 0.5) * L / n, v: ys[j], ...(typeof o === 'function' ? o(i, j, n) : o) }); return l; };
/** All sides of an outline: f(i, L) gives the openings of that side. */
export function house(k, glass, P, y0, y1, col, f = () => []) { P = out(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length]; k.face(glass, a, b, y0, y1, typeof col === 'function' ? col(i) : col, f(i, Math.hypot(b[0] - a[0], b[1] - a[1]), a, b) || []); }); return P; }
/** Many equal things as one mesh with colours, moved from the origin of a mark: list of [x, z] city metres → local. */
export const loc = (o, x, z) => [x - o[0], z - o[1]];
