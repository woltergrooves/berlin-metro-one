// Berlin Life — wilmersdorf/lib: walls with real windows between two points (Works), places with their own axes, brick with courses and joints (also glazed), benches, boards, water and sounds.
//   const k = new Works(), gl = new Works(); k.wall(gl, [ax, az], [bx, bz], { h, rows: [{ y, h, w }], pitch }) … A is left and B right for somebody who stands outside.
import { Build, THREE, picture } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place and day, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const angle = a => Math.atan2(Math.sin(a), Math.cos(a)), eur = c => `€${(c / 100).toFixed(2)}`, hhmm = m => `${Math.floor(m / 60) % 24}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
/** A place with its own axes: to(u, v) → city metres, from(x, z) → own axes. */
export const frame = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return { x, z, yaw, to: (u, v) => [x + u * c + v * s, z - u * s + v * c], from: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };

export class Works extends Build {
  constructor() { super(); this.q = new Map(); }
  tri(col, a, b, c) { let L = this.q.get(col); if (!L) this.q.set(col, (L = [])); if (this.m) { const v = new THREE.Vector3(); for (const p of [a, b, c]) { v.set(p[0], p[1], p[2]).applyMatrix4(this.m); L.push(v.x, v.y, v.z); } } else L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); return this; }
  /** Corners counter-clockwise as seen from the front. */
  quad(col, a, b, c, d) { return this.tri(col, a, b, c).tri(col, a, c, d); }
  mesh(mat, shadow = true) { const m = this.m; this.m = null; for (const [col, L] of this.q) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L), 3)); g.computeVertexNormals(); this.add(g, col); } this.q.clear(); this.m = m; return super.mesh(mat, shadow); }
  /** Wall from A (left) to B (right), seen from outside. rows: [{ y, h, w, arch, bars: [across, up], pane, trim, sill, skip(i, n), blind }]. */
  wall(gl, A, B, { h, y0 = 0, rows = [], pitch = 3.4, n = 0, margin = 0.4, deep = 0.2, col = '#c8bfae', trim = '#e8e2d4', pane = '#27313a', frame: fr = trim, base = 0, baseCol = '#8d877c', cornice = 0, band = 0 } = {}) {
    const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, P = (u, v, q = 0) => [A[0] + ux * u - uz * q, y0 + v, A[1] + uz * u + ux * q], R = (c, u0, u1, v0, v1, q = 0) => { if (u1 - u0 > 0.005 && v1 - v0 > 0.005) this.quad(c, P(u0, v0, q), P(u1, v0, q), P(u1, v1, q), P(u0, v1, q)); };
    const N = n || Math.max(1, Math.round((L - margin * 2) / pitch)), b = (L - margin * 2) / N; let top = 0; const list = L < 1.2 ? [] : [...rows].sort((p, q) => p.y - q.y);
    const bump = (c, u0, u1, v0, v1, q) => { R(c, u0, u1, v0, v1, q); this.quad(c, P(u0, v1, q), P(u1, v1, q), P(u1, v1, 0), P(u0, v1, 0)); this.quad(c, P(u0, v0, 0), P(u1, v0, 0), P(u1, v0, q), P(u0, v0, q)); this.quad(c, P(u0, v0, 0), P(u0, v0, q), P(u0, v1, q), P(u0, v1, 0)); this.quad(c, P(u1, v0, q), P(u1, v0, 0), P(u1, v1, 0), P(u1, v1, q)); };
    for (const r of list) { const w = Math.min(r.w, b - 0.12), y = r.y, H = r.h, d = r.deep ?? deep; R(r.col || col, 0, L, top, y); let from = 0;
      for (let i = 0; i < N; i++) { const c = margin + (i + 0.5) * b, a = c - w / 2, e = c + w / 2; if (r.skip?.(i, N)) continue; R(r.col || col, from, a, y, y + H); from = e; const rc = r.rev || r.trim || col;
        this.quad(rc, P(a, y, 0), P(a, y, -d), P(a, y + H, -d), P(a, y + H, 0)); this.quad(rc, P(e, y, -d), P(e, y, 0), P(e, y + H, 0), P(e, y + H, -d)); this.quad(rc, P(a, y, 0), P(e, y, 0), P(e, y, -d), P(a, y, -d)); this.quad(rc, P(a, y + H, -d), P(e, y + H, -d), P(e, y + H, 0), P(a, y + H, 0));
        if (r.arch) { const rad = w / 2, s = y + H - (r.arch === 1 ? rad : r.arch), k = r.arch === 1 ? rad : r.arch, m = 5; for (let j = 0; j < m * 2; j++) { const f = -1 + j / m, g = -1 + (j + 1) / m, yf = s + k * Math.sqrt(1 - f * f), yg = s + k * Math.sqrt(Math.max(0, 1 - g * g)); this.quad(r.col || col, P(c + f * rad, yf, 0), P(c + g * rad, yg, 0), P(c + g * rad, y + H, 0), P(c + f * rad, y + H, 0)); } }
        const G = (r.blind ? this : gl); G.quad(r.pane || pane, P(a, y, -d), P(e, y, -d), P(e, y + H, -d), P(a, y + H, -d)); const [bx, by] = r.bars || [2, 2], fc = r.frame || fr; for (let j = 1; j < bx; j++) R(fc, a + w * j / bx - 0.035, a + w * j / bx + 0.035, y, y + H, -d + 0.03); for (let j = 1; j < by; j++) R(fc, a, e, y + H * j / by - 0.03, y + H * j / by + 0.03, -d + 0.035); R(fc, a, a + 0.06, y, y + H, -d + 0.03); R(fc, e - 0.06, e, y, y + H, -d + 0.03); R(fc, a, e, y + H - 0.07, y + H, -d + 0.03);
        if (r.sill !== 0) bump(r.trim || trim, a - 0.08, e + 0.08, y - 0.12, y, 0.1); if (r.head) bump(r.trim || trim, a - 0.1, e + 0.1, y + H, y + H + r.head, 0.08); if (r.jamb) { bump(r.trim || trim, a - r.jamb, a, y, y + H, 0.05); bump(r.trim || trim, e, e + r.jamb, y, y + H, 0.05); }
      }
      R(r.col || col, from, L, y, y + H); top = y + H; }
    R(col, 0, L, top, h); if (base) bump(baseCol, 0, L, 0, base, 0.08); if (band) for (const v of [].concat(band)) bump(trim, 0, L, v, v + 0.22, 0.1); if (cornice) { bump(trim, -0.15, L + 0.15, h - cornice, h, 0.42); bump(trim, 0, L, h - cornice * 1.9, h - cornice, 0.18); }
    return this;
  }
  /** Walls all round an outline [[x, z], …]; o may be a function (edge number, length, A, B) → options, or null for no wall. */
  ring(gl, pts, o) { let S = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; S += p[0] * q[1] - q[0] * p[1]; }); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.05) return; const a = S > 0 ? q : p, b = S > 0 ? p : q, u = typeof o === 'function' ? o(i, L, p, q) : o; if (u) this.wall(gl, a, b, u); }); return this; }
  /** Between two turned rectangles one above the other: a mansard, a hipped roof (d1 = 0), a plinth. closed = with a lid. */
  frus(col, x, z, ry, w0, d0, y0, w1, d1, y1, lid = null) { const c = Math.cos(ry), s = Math.sin(ry), p = (u, v, y) => [x + u * c + v * s, y, z - u * s + v * c], a = [[-1, 1], [1, 1], [1, -1], [-1, -1]], B = a.map(([i, j]) => p(i * w0 / 2, j * d0 / 2, y0)), T = a.map(([i, j]) => p(i * w1 / 2, j * d1 / 2, y1)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.tri(col, B[i], B[j], T[j]).tri(col, B[i], T[j], T[i]); } if (lid) this.quad(lid, ...T); return this; }
  /** Saddle roof with two gables of another colour. */
  saddle(col, x, z, ry, w, d, y0, h, gable = col, over = 0.4) { const c = Math.cos(ry), s = Math.sin(ry), p = (u, v, y) => [x + u * c + v * s, y, z - u * s + v * c], W = w / 2 + over, D = d / 2 + over, y = y0 - h * over / (d / 2); this.quad(col, p(-W, D, y), p(W, D, y), p(W, 0, y0 + h), p(-W, 0, y0 + h)).quad(col, p(W, -D, y), p(-W, -D, y), p(-W, 0, y0 + h), p(W, 0, y0 + h)); this.quad(col, p(-W, 0, y0 + h - 0.16), p(W, 0, y0 + h - 0.16), p(W, D, y - 0.16), p(-W, D, y - 0.16)).quad(col, p(W, 0, y0 + h - 0.16), p(-W, 0, y0 + h - 0.16), p(-W, -D, y - 0.16), p(W, -D, y - 0.16)); this.tri(gable, p(w / 2, d / 2, y0), p(w / 2, -d / 2, y0), p(w / 2, 0, y0 + h)).tri(gable, p(-w / 2, -d / 2, y0), p(-w / 2, d / 2, y0), p(-w / 2, 0, y0 + h)); return this; }
  /** A thin bar of three sides without ends (6 triangles instead of 12). */
  rod(col, a, b, t = 0.1) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, u = Math.abs(d[1] / l) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], q = Math.hypot(...x), X = x.map(v => v / q), Y = [(X[1] * d[2] - X[2] * d[1]) / l, (X[2] * d[0] - X[0] * d[2]) / l, (X[0] * d[1] - X[1] * d[0]) / l], r = t * 0.62, P = [0, 1, 2].map(i => { const w = i * TAU / 3 + PI / 2; return [0, 1, 2].map(j => (X[j] * Math.cos(w) + Y[j] * Math.sin(w)) * r); }), o = (p, e) => [p[0] + e[0], p[1] + e[1], p[2] + e[2]]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; this.quad(col, o(a, P[i]), o(a, P[j]), o(b, P[j]), o(b, P[i])); } return this; }
  /** Flat roof with an edge over an outline. */
  lid(col, pts, y, h = 0.5) { return this.slab(col, pts, h, y); }
  /** Posts with rails along a line: [[x, z], …]. */
  rail(col, L, { h = 1.05, gap = 2, t = 0.06, bars = 0, y = 0.08, thin = 0.022 } = {}) { for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], D = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(D / gap)), at = f => [mix(a[0], b[0], f), mix(a[1], b[1], f)]; for (let j = 0; j <= n; j++) { const [x, z] = at(j / n); this.box(col, t, h, t, x, y, z); } this.bar(col, [a[0], y + h, a[1]], [b[0], y + h, b[1]], t); if (bars > 0) { this.bar(col, [a[0], y + 0.12, a[1]], [b[0], y + 0.12, b[1]], t * 0.7); const m = Math.round(D / bars); for (let j = 1; j < m; j++) { const [x, z] = at(j / m); this.box(col, thin, h - 0.12, thin, x, y + 0.12, z); } } else if (bars < 0) this.bar(col, [a[0], y + h * 0.5, a[1]], [b[0], y + h * 0.5, b[1]], t * 0.7); } return this; }
}
/** A bench of green slats, a bin, an information board: into the kits you give. */
export function bench(k, x, z, yaw = 0, col = '#3f5a3c') { const c = Math.cos(yaw), s = Math.sin(yaw), p = (u, v) => [x + u * c + v * s, z - u * s + v * c]; for (const u of [-0.8, 0.8]) { const [a, b] = p(u, 0); k.box('#3a3d3f', 0.06, 0.44, 0.42, a, 0.08, b, yaw); const [e, f] = p(u, -0.24); k.box('#3a3d3f', 0.06, 0.88, 0.06, e, 0.08, f, yaw); } for (let i = 0; i < 4; i++) { const [a, b] = p(0, -0.17 + i * 0.125); k.box(col, 2, 0.045, 0.1, a, 0.52, b, yaw); } for (let i = 0; i < 3; i++) { const [a, b] = p(0, -0.27); k.box(col, 2, 0.1, 0.04, a, 0.66 + i * 0.14, b, yaw); } }
/** What we wrote ourselves in capital letters on a board, dark on light: goes on a post at (x, z). */
export function post(k, x, z, yaw, w = 1.1, h = 0.8, y = 1.05, col = '#4a4f52') { const c = Math.cos(yaw), s = Math.sin(yaw); for (const u of [-1, 1]) k.box(col, 0.06, y + h, 0.06, x + u * c * (w / 2 - 0.05) - s * 0.04, 0.05, z - u * s * (w / 2 - 0.05) - c * 0.04, yaw); }
/** Outline in city metres → relative to a place. */
export const rel = (P, x, z) => P.map(p => [p[0] - x, p[1] - z]);

// ── Brick: courses and joints near by, only the mottled colour from far away. Sloping faces get rows of tiles. ──
export const NIGHT = { value: 0 }, TIME = { value: 0 }; const cache = {}, shared = m => { m.userData = { outdoor: true, shared: true }; return m; }, HEAD = 'varying vec3 kW, kN;\n';
const PATTERN = (W, H, OFF, MORT) => `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(${W}, ${H}) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * ${OFF}; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.), r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453);
  vec2 q = (up > .97 ? kW.xz : vec2(u, v)) * .6, i = floor(q), g = fract(q); g = g * g * (3. - 2. * g);
  #define DH(o) fract(sin(dot(mod(i, 977.) + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(DH(vec2(0., 0.)), DH(vec2(1., 0.)), g.x), mix(DH(vec2(0., 1.)), DH(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb *= (.88 + .24 * n) * mix(1., .80 + .40 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .55 + vec3(${MORT}) : diffuseColor.rgb * .5, j * k * .7); }`;
/** kind: 'brick' (matt), 'klinker' (dark, slightly shining, dark joints), 'tile' (glazed squares). */
const KIND = { brick: [0.92, '.28', '.092', '.5', '.26, .23, .20'], klinker: [0.55, '.28', '.082', '.5', '.09, .08, .08'], tile: [0.28, '.16', '.16', '.0', '.30, .22, .20'] };
export const brick = (kind = 'brick') => (cache[kind] ||= (() => { const [rough, ...q] = KIND[kind], m = shared(new THREE.MeshStandardMaterial({ name: 'Wilm_' + kind, vertexColors: true, roughness: rough })); m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN(...q)); }; m.customProgramCacheKey = () => 'wilm-' + kind; return m; })());

// ── Shapes that come back in more than one building ──
/** An outline moved out by d metres (corners mitred). */
export function grow(P, d) { let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); const s = A > 0 ? 1 : -1, N = P.map((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s]; }); return P.map((p, i) => { const a = N[(i + P.length - 1) % P.length], b = N[i], x = a[0] + b[0], z = a[1] + b[1], k = Math.min(2.2, 2 / Math.max(0.3, x * x + z * z)); return [p[0] + x * d * k, p[1] + z * d * k]; }); }
export const circle = (r, n = 24, x = 0, z = 0, from = 0, arc = TAU) => Array.from({ length: n }, (_, i) => { const a = from + i / (arc < TAU ? n - 1 : n) * arc; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
/** Skin between outlines of the same length one above the other: L = [[y, outline], …] from the bottom up; lid = colour of the top. */
export function loft(k, col, L, lid = null) { const n = L[0][1].length; let A = 0; L[0][1].forEach((p, i) => { const q = L[0][1][(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }); for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n, [y, P] = L[j], [Y, Q] = L[j + 1], a = [P[i][0], y, P[i][1]], b = [P[m][0], y, P[m][1]], c = [Q[m][0], Y, Q[m][1]], d = [Q[i][0], Y, Q[i][1]]; if (A > 0) k.quad(col, b, a, d, c); else k.quad(col, a, b, c, d); } if (lid) k.slab(lid, L.at(-1)[1], 0.05, L.at(-1)[0] - 0.05); return k; }
/** Roof from an outline at height y to one point. */
export function fan(k, col, P, y, top) { let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = [p[0], y, p[1]], b = [q[0], y, q[1]]; if (A > 0) k.tri(col, b, a, top); else k.tri(col, a, b, top); }); return k; }
/** An onion on a drum: r = widest, h = height without the tip. */
export const onion = (k, col, r, h, x, y, z, n = 24) => k.lathe(col, [[r * 0.74, 0], [r * 0.93, h * 0.12], [r, h * 0.25], [r * 0.95, h * 0.38], [r * 0.78, h * 0.52], [r * 0.5, h * 0.67], [r * 0.24, h * 0.8], [r * 0.09, h * 0.92], [0.02, h]], x, y, z, n);
/** Stepped gable of brick, d thick, looking to local +z, white fields in it. */
export function steps(k, col, w, H, n, d, x, y, z, ry = 0, field = '#e9e1cf') { const old = k.m; k.at(x, 0, z, ry); for (let i = 0; i < n; i++) { const q = w * (1 - i / n), h = H / n; k.box(col, q, h + 0.02, d, 0, y + i * h, 0).box(col, q + 0.22, 0.16, d + 0.2, 0, y + (i + 1) * h, 0); const c = Math.max(1, Math.round(q / 1.6) - 1); for (let j = 0; j < c; j++) { const X = (j - (c - 1) / 2) * 1.6; for (const s of [-1, 1]) k.box(field, 0.78, h * 0.7, 0.04, X, y + i * h + 0.16, s * (d / 2 + 0.005)); } } k.m = old; return k; }
/** Boards with lettering, all of one kit on one sheet (1024 px): B.add(text, w, h, x, y, z, yaw, { bg, color, font }) … B.mesh(). Looks to +z at yaw 0. */
export class Boards {
  constructor(cols = 2, rows = 8) { this.cols = cols; this.rows = rows; this.L = []; }
  add(text, w, h, x, y, z, yaw = 0, o = {}) { this.L.push([text, w, h, x, y, z, yaw, o]); return this; }
  mesh({ day = 0.12, night = 0.6, cut = false } = {}) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), W = 1024 / this.cols, H = 1024 / this.rows, P = [], T = [], ix = new Map(); c.width = c.height = 1024;
    for (const [text, w, h, x, y, z, yaw, { bg = '#f2ecdc', color = '#26221e', font = '700 {s}px Georgia, serif', pad = 0.14 } = {}] of this.L) {
      const key = text + bg + color; let n = ix.get(key); if (n === undefined) { n = ix.size; ix.set(key, n); const X = (n % this.cols) * W, Y = Math.floor(n / this.cols) * H, hh = Math.min(H, W * h / w), ww = Math.min(W, hh * w / h); if (bg) { g.fillStyle = bg; g.fillRect(X, Y, ww, hh); } const R = text.split('\n'); let s = hh * (1 - pad * 2) / R.length / 1.08; g.font = font.replace('{s}', s); const m = Math.max(...R.map(t => g.measureText(t).width)); if (m > ww * 0.92) { s *= ww * 0.92 / m; g.font = font.replace('{s}', s); } g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; R.forEach((t, i) => g.fillText(t, X + ww / 2, Y + hh / 2 + (i - (R.length - 1) / 2) * Math.max(s * 1.14, hh * 0.8 / R.length * 0.9))); }
      const X = (n % this.cols) * W, Y = Math.floor(n / this.cols) * H, hh = Math.min(H, W * h / w), ww = Math.min(W, hh * w / h), u0 = (X + 1) / 1024, u1 = (X + ww - 1) / 1024, v1 = 1 - (Y + 1) / 1024, v0 = 1 - (Y + hh - 1) / 1024, C = Math.cos(yaw), S = Math.sin(yaw), q = (a, b) => [x + a * C, y + b, z - a * S], A = [q(-w / 2, -h / 2), q(w / 2, -h / 2), q(w / 2, h / 2), q(-w / 2, h / 2)], U = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...A[i]); T.push(...U[i]); }
    }
    const o = picture(c, 1, 1, { day, night, cut }), e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); e.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(T), 2)); e.computeVertexNormals(); o.geometry.dispose(); o.geometry = e; return o;
  }
}
/** Throw away what a group made for itself (shared materials stay). */
export const wipe = g => { g.traverse(o => { if (!o.isMesh && !o.isPoints) return; o.geometry?.dispose(); if (o.material && !o.material.userData?.shared && !o.isInstancedMesh) o.material.dispose?.(); }); g.removeFromParent(); };
export { THREE };
