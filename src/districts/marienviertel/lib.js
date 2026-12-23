// Berlin Life — marienviertel/lib: what the church, the fountain and the square are built with. Skin = the Build of the kit plus flat faces by hand (walls with openings that really go in, bands
// round an outline, flat tops), taken over from nikolaiviertel/lib. New here: Pave (paving drawn by a shader: slabs, small setts, cobbles, soil), pointed arches, eight-sided storeys, limbs of statues.
// Outlines run with the outside on the right hand (out() turns them round when they do not).
import * as THREE from 'three';
import { Build, M, sign, put } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`;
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
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), { bay = 3.2, ww = 1.2, wh = 1.9, sill = 1, sh = 3.6, head = 0, deep = 0.22, col = '#a0604a', trim = null, frame: fr = '#e8e4da', pane = '#2a333a', bars = [1, 1], skip = null, lintel = true, point = false, edge = true } = o, n = o.n ?? Math.max(0, Math.round(L / bay)), rows = o.rows ?? Math.max(1, Math.floor((y1 - y0 - sill - wh * 0.6) / sh) + 1); if (L < 0.05) return this;
    if (!n || L < ww + 0.5) return this.plain(A, B, y0, y1, col); const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], b = L / n, F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); }, K = head ? (head > ww * 0.35 ? 6 : 4) : 0;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * b, a = m - ww / 2, e = m + ww / 2; F(i * b, a, y0, y1, col); F(e, (i + 1) * b, y0, y1, col); let from = y0;
      for (let j = 0; j < rows; j++) {
        const s = y0 + sill + j * sh, t = s + wh; if (t > y1 - 0.05) break; if (skip?.(i, j, n)) continue; F(a, e, from, s, col); from = t; const D = -deep, arc = K ? Array.from({ length: K + 1 }, (_, k) => { const q = PI * (1 - k / K), c = Math.cos(q); return [m + c * ww / 2, t - head + (point ? (1 - Math.abs(c)) ** 0.62 : Math.sin(q)) * head]; }) : [[a, t], [e, t]], sp = t - head;
        this.quad(p(a, s), p(a, s, D), p(a, sp, D), p(a, sp), col).quad(p(e, s, D), p(e, s), p(e, sp), p(e, sp, D), col).quad(p(a, s), p(e, s), p(e, s, D), p(a, s, D), trim || col); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1]; this.quad(p(u0, v0, D), p(u1, v1, D), p(u1, v1), p(u0, v0), col); if (K) { this.quad(p(u0, v0), p(u1, v1), p(u1, t), p(u0, t), col); glass.quad(p(u0, sp, D), p(u1, sp, D), p(u1, v1, D), p(u0, v0, D), pane); } }
        glass.quad(p(a, s, D), p(e, s, D), p(e, sp, D), p(a, sp, D), pane); if (fr) { const w = 0.05, z = D + 0.03; if (edge) { F(a, a + w, s, sp, fr, z); F(e - w, e, s, sp, fr, z); F(a, e, s, s + w, fr, z); } for (let k = 1; k <= bars[0]; k++) F(a + ww * k / (bars[0] + 1) - w / 2, a + ww * k / (bars[0] + 1) + w / 2, s, sp + head * 0.8, fr, z); for (let k = 1; k <= bars[1]; k++) F(a, e, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) - w / 2, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) + w / 2, fr, z); }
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

// ── Brick: courses and joints near by, only the mottled colour from far away. Sloping faces get rows of tiles. flood = lit from below at night. ──
export const NIGHT = { value: 0 }; const cache = {};
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
/** kind: 'day' outside · 'flood' outside, lit from below at night. */
export function brick(kind = 'day') {
  return (cache[kind] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Marien_brick_' + kind, vertexColors: true, roughness: 0.92 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.uniforms.nvN = NIGHT; s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float nvN;\n' + HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); if (kind === 'flood') s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * nvN * (1. - smoothstep(.15, .5, abs(normalize(kN).y)) * .93) * mix(.8, .4, smoothstep(0., 34., kW.y));'); }; m.customProgramCacheKey = () => 'marien-brick-' + kind; return m; })());
}
/** Clock faces that all show the same time, in one mesh: L = [[x, y, z, yaw, radius], …]. → mesh.userData.show(minute of the day, night) draws the hands. */
export function clocks(L, { face = '#1f2b28', ink = '#d8b04a' } = {}) {
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 128; const P = [], T = [], N = []; for (const [x, y, z, a, r] of L) for (let i = 0; i < 24; i++) for (const [u, v] of [[0, 0], ...[i, i + 1].map(j => [Math.cos(j / 24 * TAU), Math.sin(j / 24 * TAU)])]) { P.push(x + u * r * Math.cos(a), y + v * r, z - u * r * Math.sin(a)); T.push(0.5 + u / 2, 0.5 + v / 2); N.push(Math.sin(a), 0, Math.cos(a)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ name: 'Marien_Clock', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.1, roughness: 0.5 }); m.userData = { outdoor: true }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const o = new THREE.Mesh(g, m); let was = -1; o.userData.show = (min, night = 0) => { m.emissiveIntensity = 0.1 + night * 0.6; min = Math.floor(min); if (min === was) return; was = min; q.setTransform(1, 0, 0, 1, 64, 64); q.fillStyle = ink; q.beginPath(); q.arc(0, 0, 64, 0, 7); q.fill(); q.fillStyle = face; q.beginPath(); q.arc(0, 0, 58, 0, 7); q.fill(); q.fillStyle = ink; for (let i = 0; i < 12; i++) { q.setTransform(1, 0, 0, 1, 64, 64); q.rotate(i * PI / 6); q.fillRect(-2.5, -55, 5, 12); } for (const [w, l, a] of [[7, 34, min / 720 * TAU], [4.5, 50, min % 60 / 60 * TAU]]) { q.setTransform(1, 0, 0, 1, 64, 64); q.rotate(a); q.fillRect(-w / 2, -l, w, l + 7); } t.needsUpdate = true; }; o.userData.show(610); return o;
}
/** Letters flat on a front: u, y on the frame F. */
export function letters(g, s, F, text, u, y, w, h, o = {}, off = 0.06) { const p = s.l(...F.to(u, -off)), m = sign(text, w, h, { day: 0.03, night: 0.14, font: '700 {s}px Georgia, "Times New Roman", serif', ...o }); g.add(put(m, p[0], y, p[1], F.yaw)); return m; }
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** An eight-sided storey, one side to every point of the compass; r0, r1 = from the middle to a side, below and above. */
export const oct = (k, col, r0, r1, h, x, y, z, open = false) => k.add(new THREE.CylinderGeometry(r1 / Math.cos(PI / 8), r0 / Math.cos(PI / 8), h, 8, 1, open, PI / 8), col, x, y + h / 2, z);
/** Outline of a pointed arch, ow wide, straight up to s, the point at top. */
export const ogive = (ow, s, top, n = 5) => { const P = [[-ow / 2, 0], [-ow / 2, s]]; for (let i = 1; i <= n; i++) { const a = i / n; P.push([-ow / 2 * (1 - a) ** 0.62, s + (top - s) * Math.sin(a * PI / 2) ** 0.95]); } return [...P, ...P.slice(0, -1).reverse().map(p => [-p[0], p[1]])]; };
/** Wall w × h that looks to +z with a pointed opening right through it. */
export function lancet(k, col, w, h, ow, s, top, d, x, y, z, ry = 0) { const q = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(p => new THREE.Vector2(...p))); q.holes.push(new THREE.Path(ogive(ow, s, top, 4).map(p => new THREE.Vector2(p[0], p[1] + 0.02)))); return k.add(new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false }), col, x, y, z, ry); }

// ── Statues ──
const UP = new THREE.Vector3(0, 1, 0);
/** A limb from a to b, thinner towards b, with a round end. */
export function limb(k, col, a, b, r0, r1 = r0 * 0.75, n = 7) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, n, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); k.add(g, col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return k.add(new THREE.SphereGeometry(r1, n, 4), col, ...b); }
/** An egg of any proportions. */
export const egg = (k, col, rx, ry, rz, x, y, z, yaw = 0, n = 9) => k.add(new THREE.SphereGeometry(1, n, 6).scale(rx, ry, rz).rotateY(yaw), col, x, y, z);

// ── Paving: one mesh for the whole square. kind 0 slabs · 1 small setts · 2 cobbles · 3 soil · 4 granite bands · 5 lawn ──
function clip(P, x0, z0, x1, z1) { let Q = P; for (const [ax, v, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const R = [], ok = p => (p[ax] - v) * s >= 0; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; if (ok(a)) R.push(a); if (ok(a) !== ok(b)) { const t = (v - a[ax]) / (b[ax] - a[ax]); R.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } }); Q = R; if (!Q.length) return Q; } return Q; }
export class Pave {
  constructor(ox, oz) { Object.assign(this, { ox, oz, P: [], C: [], K: [] }); }
  tri(a, b, c, y, col, kind) { if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b]; const q = rgb(col); for (const p of [a, b, c]) { this.P.push(p[0] - this.ox, y, p[1] - this.oz); this.C.push(...q); this.K.push(kind); } }
  /** Any simple outline: first cut into triangles, those into cells, so that it follows the ground. */
  poly(P, y, col, kind = 0, step = 12) { for (const t of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), [])) { const T = t.map(i => P[i]), X = T.map(p => p[0]), Z = T.map(p => p[1]); for (let x = Math.floor(Math.min(...X) / step) * step; x < Math.max(...X); x += step) for (let z = Math.floor(Math.min(...Z) / step) * step; z < Math.max(...Z); z += step) { const Q = clip(T, x, z, x + step, z + step); for (let i = 1; i + 1 < Q.length; i++) this.tri(Q[0], Q[i], Q[i + 1], y, col, kind); } } return this; }
  ring(x, z, r0, r1, y, col, kind = 0, n = 64, a0 = 0, a1 = TAU) { const p = (a, r) => [x + Math.cos(a) * r, z + Math.sin(a) * r]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; this.tri(p(a, r0), p(a, r1), p(b, r1), y, col, kind); if (r0 > 0) this.tri(p(a, r0), p(b, r1), p(b, r0), y, col, kind); } return this; }
  /** A straight strip from a to b, w wide. */
  strip(a, b, w, y, col, kind = 4) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; return this.poly([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], y, col, kind); }
  get tris() { return this.K.length / 3; }
  mesh(turn = 0) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('pk', new THREE.Float32BufferAttribute(this.K, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const m = new THREE.Mesh(g, paving(turn)); m.receiveShadow = true; m.renderOrder = 520; return m; }
}
function paving(turn) {
  return (cache['pave' + turn] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Marien_pave', vertexColors: true, roughness: 0.93, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }); m.userData = { outdoor: true, shared: true };   // painted in the order of the triangles, like the ground of the city
    m.onBeforeCompile = s => { s.vertexShader = 'attribute float pk; varying float vK; varying vec3 kW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = pk; kW = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = `varying float vK; varying vec3 kW; float h2(vec2 p) { p = mod(p, 1024.); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ int k = int(vK + .5); vec2 w0 = mod(kW.xz, 512.), q = mat2(${Math.cos(turn).toFixed(5)}, ${Math.sin(turn).toFixed(5)}, ${(-Math.sin(turn)).toFixed(5)}, ${Math.cos(turn).toFixed(5)}) * w0; float big = n2(w0 * .13) * .6 + n2(w0 * .7) * .4; vec3 c = diffuseColor.rgb;
  vec2 cell = k == 0 ? vec2(.5, .5) : k == 1 ? vec2(.105, .105) : k == 2 ? vec2(.24, .17) : vec2(.8, 1.2); vec2 b = q / cell; if (k == 2 || k == 0) b.x += .5 * mod(floor(b.y), 2.); if (k == 1) b += .35 * vec2(sin(b.y * .32), sin(b.x * .32)); vec2 f = fract(b), id = floor(b), fw = fwidth(q / cell); float e = max(fw.x, fw.y), near = 1. - smoothstep(.35, 1.1, e), r = h2(id);
  if (k == 3) { c *= .72 + .5 * n2(w0 * 3.1); c = mix(c, vec3(.18, .2, .07), smoothstep(.45, .75, n2(w0 * 1.7)) * .7); }
  else if (k == 5) { c *= .8 + .4 * n2(w0 * 2.3) * near + .2 * big; }
  else { float jw = k == 0 ? .016 : k == 1 ? .1 : k == 2 ? .12 : .008; vec2 d = min(f, 1. - f); float j = 1. - smoothstep(jw, jw + max(e, .04), min(d.x, d.y)); float amp = k == 0 ? .1 : k == 1 ? .26 : k == 2 ? .42 : .14; c *= 1. + (r - .5) * amp * near; if (k == 2) c = mix(c, c * vec3(1.08, .92, .84), step(.7, h2(id + 7.)) * near); c *= 1. - j * near * (k == 0 ? .24 : k == 4 ? .3 : .42); c *= .88 + .24 * big; }
  diffuseColor.rgb = c; }`); }; m.customProgramCacheKey = () => 'marien-pave' + turn.toFixed(3); return m; })());
}
// ── Water of the fountain ──
export const TIME = { value: 0 };
/** Dark water with small waves · jets: white strips whose drops run along the uv. */
export const pool = () => (cache.pool ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Marien_pool', color: '#4a2a22', roughness: 0.06, envMapIntensity: 1.1 }); m.userData = { outdoor: true, shared: true }; m.defines = { ...m.defines, NO_SNOW: '' }; m.onBeforeCompile = s => { s.uniforms.mvT = TIME; s.vertexShader = 'varying vec3 kW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float mvT; varying vec3 kW;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec2 q = mod(kW.xz, 480.); vec2 r = vec2(sin(q.x * 5.3 + mvT * 3.1 + sin(q.y * 3.7 + mvT)), cos(q.y * 4.9 - mvT * 2.7 + sin(q.x * 4.1 - mvT * 1.3))) * .05 * clamp(14. / (length(vViewPosition) + 6.), .1, 1.); normal = normalize(normal + (viewMatrix * vec4(r.x, 0., r.y, 0.)).xyz); }'); }; m.customProgramCacheKey = () => 'marien-pool'; return m; })());
export const spray = () => (cache.spray ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Marien_jet', color: '#eef6f8', roughness: 0.3, transparent: true, depthWrite: false, side: THREE.DoubleSide }); m.userData = { outdoor: true, shared: true }; m.defines = { ...m.defines, USE_UV: '', NO_SNOW: '' }; m.onBeforeCompile = s => { s.uniforms.mvT = TIME; s.fragmentShader = 'uniform float mvT;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ vec2 u = vec2(vUv.x * 5., vUv.y * 9. - mvT * 5.); vec2 i = floor(u), f = fract(u); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i + vec2(1., 0.), vec2(12.9, 78.2)), dot(i + vec2(0., 1.), vec2(12.9, 78.2)), dot(i + 1., vec2(12.9, 78.2)))) * 43758.5); float n = mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y), e = 1. - abs(vUv.x * 2. - 1.); diffuseColor.a = clamp(e * 1.6, 0., 1.) * (.25 + .75 * n) * .75; }'); }; m.customProgramCacheKey = () => 'marien-jet'; return m; })());
