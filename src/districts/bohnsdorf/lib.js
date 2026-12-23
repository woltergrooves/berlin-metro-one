// Berlin Life — bohnsdorf/lib: tools of this district, from the districts Britz and Gatow next door: Skin (walls with real openings from outlines in CITY metres, bands, roofs), plates (many boards
// in one draw call), rigid() (things that move as a whole), leaves and round trees, small sounds. New: settle() (a house stands level on its slope and steps against its neighbour).
import * as THREE from 'three';
import { Build, M, picture, many } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';
import { ground } from './data.js';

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
  /** Roof on four corners (0→1 the long side): hip = how far the ridge ends lie inside (0 = gables), over = eaves. */
  roof(R, y, h, { hip = 0, over = 0.5, col = '#8a4432', wall = '#a0604a', ridge = null } = {}) {
    R = out(R); if (Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) < Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1])) R = [R[1], R[2], R[3], R[0]]; const Q = grow(R, over), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e0 = M(Q[3], Q[0]), e1 = M(Q[1], Q[2]), L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), t = hip / L, r0 = [mix(e0[0], e1[0], t), mix(e0[1], e1[1], t)], r1 = [mix(e1[0], e0[0], t), mix(e1[1], e0[1], t)], g = y - over * h / (Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]) / 2), V = (p, q) => [p[0], q, p[1]], T = y + h;
    this.quad(V(Q[0], g), V(Q[1], g), V(r1, T), V(r0, T), col).quad(V(Q[2], g), V(Q[3], g), V(r0, T), V(r1, T), col); if (hip) this.tri(V(Q[1], g), V(Q[2], g), V(r1, T), col).tri(V(Q[3], g), V(Q[0], g), V(r0, T), col); else { const m0 = M(R[3], R[0]), m1 = M(R[1], R[2]); this.tri(V(R[1], y), V(R[2], y), V(m1, T - 0.1), wall).tri(V(R[3], y), V(R[0], y), V(m0, T - 0.1), wall); for (const [a, b, r, s] of [[Q[1], Q[2], r1, 1], [Q[3], Q[0], r0, 1]]) this.quad(V(a, g), V(r, T), V(r, T - 0.28), V(a, g - 0.28), col).quad(V(r, T), V(b, g), V(b, g - 0.28), V(r, T - 0.28), col); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.plain(Q[i], Q[j], g - 0.22, g, ridge || col); this.quad(V(R[i], g - 0.22), V(R[j], g - 0.22), V(Q[j], g - 0.22), V(Q[i], g - 0.22), ridge || col); } return this;
  }
  /** settle(): what was added since from = mark() stands level on height `base` (metres above the sea), whatever the ground does below it. */
  mark() { return [this.P.length, this.g.length]; }
  settle([p, n], base) { const { P, ox, oz } = this, f = (x, z) => base - ground(x + ox, z + oz); for (let i = p; i < P.length; i += 3) P[i + 1] += f(P[i], P[i + 2]); for (let j = n; j < this.g.length; j++) { const A = this.g[j].attributes.position; for (let i = 0; i < A.count; i++) A.setY(i, A.getY(i) + f(A.getX(i), A.getZ(i))); } return this; }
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

// ── Brick: courses and joints near by, only the mottled colour from far away. Sloping faces get rows of tiles. flood = lit from below at night. ──
const cache = {};
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
/** Brick, and tiles on slopes. */
export function brick(kind = 'brick') {
  return (cache[kind] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Bohn_' + kind, vertexColors: true, roughness: 0.92 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); }; m.customProgramCacheKey = () => 'bohn-' + kind; return m; })());
}

/** Short sounds, only while the ears of the player are open. */
const audio = f => { const c = Ambience.ctx; if (c && c.state === 'running' && Ambience.master) try { f(c, Ambience.master, c.currentTime + 0.02); } catch { /* no sound then */ } };
export const tone = (hz, t0 = 0, len = 0.4, vol = 0.08, type = 'sine') => audio((c, out, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t + t0); g.gain.linearRampToValueAtTime(vol, t + t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + len); o.connect(g).connect(out); o.start(t + t0); o.stop(t + t0 + len + 0.05); });
export const noise = (t0 = 0, len = 0.05, vol = 0.12, hz = 1800, q = 0.8) => audio((c, out, t) => { const n = Math.max(1, c.sampleRate * len | 0), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t + t0); });

/** Many small boards in one draw call: L = [{ t, w, h, x, y, z, yaw, bg, col }]. */
export function plates(L, { day = 0.06, night: lit = 0.05, res = 96 } = {}) {
  const c = document.createElement('canvas'), W = 1024; let x = 0, y = 0, row = 0; const P = L.map(o => { let pw = Math.min(1024, Math.max(24, Math.round(o.w * (o.res || res)))), ph = Math.max(16, Math.round(o.h * (o.res || res))); if (x + pw > W) { x = 0; y += row + 2; row = 0; } const q = [x, y, pw, ph]; x += pw + 2; row = Math.max(row, ph); return q; }); const H = Math.min(1024, 2 ** Math.ceil(Math.log2(y + row + 2))); c.width = W; c.height = H; const g = c.getContext('2d'), sc = Math.min(1, H / (y + row + 2)); g.setTransform(1, 0, 0, sc, 0, 0);
  const pos = [], uv = [], nor = []; L.forEach((o, i) => {
    const [a, b, w, h] = P[i], T = String(o.t).split('\n'), al = o.a || 'center'; g.fillStyle = o.bg || '#e8b92b'; g.fillRect(a, b, w, h); g.fillStyle = o.col || '#1c1a16'; g.textAlign = al; g.textBaseline = 'middle'; let s = Math.min(h * 0.78 / T.length, o.size ? o.size * (o.res || res) : 999); g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; const m = Math.max(...T.map(t => g.measureText(t).width)); if (m > w * 0.9) { s *= w * 0.9 / m; g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; } T.forEach((t, j) => g.fillText(t, al === 'left' ? a + w * 0.05 : a + w / 2, b + h / 2 + (j - (T.length - 1) / 2) * s * 1.16));
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), V = (u, v) => [o.x + u * cy, o.y + v, o.z - u * sy], u0 = a / W, u1 = (a + w) / W, v1 = 1 - b * sc / H, v0 = 1 - (b + h) * sc / H, A = V(-o.w / 2, -o.h / 2), B = V(o.w / 2, -o.h / 2), C = V(o.w / 2, o.h / 2), D = V(-o.w / 2, o.h / 2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) nor.push(sy, 0, cy); });
  const m = picture(c, 1, 1, { day, night: lit }), geo = new THREE.BufferGeometry(); m.geometry.dispose(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); m.geometry = geo; return m;
}

/** Bench, looks to +z before turning. */
export const bench = (k, x, z, yaw, wood = '#4f6b45') => { k.at(x, 0, z, yaw); for (const s of [-0.75, 0.75]) k.box('#2c332f', 0.07, 0.44, 0.44, s, 0, 0).box('#2c332f', 0.06, 0.5, 0.06, s, 0.44, -0.2); for (let i = 0; i < 4; i++) k.box(wood, 1.9, 0.035, 0.09, 0, 0.44, -0.16 + i * 0.11); for (let i = 0; i < 3; i++) k.box(wood, 1.9, 0.09, 0.035, 0, 0.56 + i * 0.13, -0.23 - i * 0.02); k.at(); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;

// ── Level floors ──
const v3 = new THREE.Vector3();
/** Every corner of a finished group gets back what its own ground differs from height `base`: y in the group then means metres above `base`. x, z, yaw = place of the group. */
export function level(g, x, z, base, yaw = 0) { const cy = Math.cos(yaw), sy = Math.sin(yaw); g.traverse(o => { if (!o.isMesh || !o.geometry || o.userData.leveled) return; o.userData.leveled = true; o.updateMatrix(); const A = o.isInstancedMesh ? null : o.geometry.attributes.position; if (!A) return; const inv = o.matrix.clone().invert(); for (let i = 0; i < A.count; i++) { v3.fromBufferAttribute(A, i).applyMatrix4(o.matrix); v3.y += base - ground(x + v3.x * cy + v3.z * sy, z - v3.x * sy + v3.z * cy); v3.applyMatrix4(inv); A.setXYZ(i, v3.x, v3.y, v3.z); } A.needsUpdate = true; o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); }); return g; }
/** Models that move or stand on a slope as a whole: lifted by the ground below their middle, not corner by corner. */
const RIG = {}, ANCHOR = 'vec2 cityA = ( modelMatrix *\n#ifdef USE_INSTANCING\n instanceMatrix *\n#endif\n vec4( 0., 0., 0., 1. ) ).xz;\n';
export function rigid(name) { return (RIG[name] ||= (() => { const b = M[name](), m = b.clone(), key = b.customProgramCacheKey?.() || name, own = Object.hasOwn(b, 'onBeforeCompile') ? b.onBeforeCompile : null; m.userData = { ...b.userData }; m.onBeforeCompile = (s, r) => { own?.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', ANCHOR + THREE.ShaderChunk.project_vertex.replace('( modelMatrix * mvPosition ).xz', 'cityA')); }; m.customProgramCacheKey = () => 'bo-rigid-' + name + key; m.name = 'Bohn_rigid_' + name; return m; })()); }
/** Leaves: the round shapes get a ragged edge and thousands of small lights and shadows. Moves as a whole, like rigid(). */
export function leaves() { return (RIG.leaves ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Bohn_Leaves', vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }); m.userData.outdoor = m.userData.shared = true; m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 lW;\n' + s.vertexShader.replace('#include <project_vertex>', 'lW = transformed;\n#ifdef USE_INSTANCING\nlW = (instanceMatrix * vec4(transformed, 1.)).xyz;\n#endif\n' + ANCHOR + THREE.ShaderChunk.project_vertex.replace('( modelMatrix * mvPosition ).xz', 'cityA')); s.fragmentShader = `varying vec3 lW; float lH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } float lN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(lH(i), lH(i + vec3(1, 0, 0)), f.x), mix(lH(i + vec3(0, 1, 0)), lH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(lH(i + vec3(0, 0, 1)), lH(i + vec3(1, 0, 1)), f.x), mix(lH(i + vec3(0, 1, 1)), lH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float d = length(vViewPosition), k = 1. - smoothstep(60., 220., d); vec3 q = lW * 4.6; float a = lN(q), b = lN(lW * 1.3 + 9.), c = mix(lN(q * 2.3), .5, smoothstep(12., 50., d)); float g = abs(dot(normalize(vNormal), normalize(vViewPosition))); if (a * .6 + c * .4 < (1. - smoothstep(.05, .75, g)) * .62 * (.35 + .65 * k)) discard; diffuseColor.rgb *= (.5 + .62 * a) * (.72 + .5 * b) * (.75 + .5 * c); }`); }; m.customProgramCacheKey = () => 'bohn-leaves'; return m; })()); }
/** Is (x, z) inside the outline [[x, z], …]? */
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Place at s metres along a line [[x, z], …]. */
export function along(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1]; return { L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz) || 1; return { x: P[i - 1][0] + dx * k, z: P[i - 1][1] + dz * k, dx: dx / d, dz: dz / d }; } }; }
export const turned = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Trees of our own, where the city has none: L = [[x, z, height, colour 0…1], …] around (ox, oz); fine = round crowns for the ones near by. Two draw calls. */
export function grove(L, ox, oz, fine = true) {
  const g = new THREE.Group(), geo = new THREE.BufferGeometry(), P = [], N = [], K = [], B = [[0.24, 0, 0.62, 0], [0.19, 0.13, 0.46, 0.06], [0.19, -0.1, 0.52, -0.09], [0.17, 0.02, 0.82, 0.04], [0.15, -0.03, 0.42, 0.14]]; for (const [n, [r, x, y, z]] of (fine ? B : B.slice(0, 3)).entries()) { const s = new THREE.IcosahedronGeometry(1, fine && n < 2 ? 1 : 0), q = s.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i), b = q.getY(i), c = q.getZ(i), w = r * (0.86 + rnd(Math.round(a * 9), Math.round(b * 9), Math.round(c * 9) + x * 50) * 0.3), Y = y + b * w, k = clamp(0.5 + (Y - 0.3) * 0.95 + (rnd(i, x * 9) - 0.5) * 0.16, 0.4, 1.15); P.push(x + a * w, Y, z + c * w); N.push(a, b * 0.8 + 0.25, c); K.push(k, k, k); } s.dispose(); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); geo.normalizeNormals(); const t = new Skin(); t.cyl('#6b5a48', 0.02, 0.012, 0.55, 0, 0, 0, 4); const T = t.mesh(M.stone(), false).geometry, C = ['#6c874a', '#789350', '#5f7c47', '#849956', '#557142'], A = L.map(([x, z, h, c = 0], i) => { const w = h * (0.9 + rnd(i, 4) * 0.5); return [x - ox, 0, z - oz, rnd(i, 3) * TAU, w, h, w, C[Math.floor(c * 4.99)]]; }); g.add(many(geo, leaves(), A, fine), many(T, rigid('stone'), A.map(q => q.slice(0, 7)), false)); return g;
}

export { THREE, M, many, picture };
