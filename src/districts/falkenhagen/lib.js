// Berlin Life — falkenhagen/lib: tools of this district. Skin: walls with real openings from the outlines of the map, bands, roofs, in CITY metres, y = 0 is the ground. Further brick, boards, rigid(),
// poly() for faces of the survey, the water of the Spektesee, the sounds and rider().
import * as THREE from 'three';
import { Build, M, picture, many } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`;
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
/** Moves an outline outwards by d (inwards when negative), corners kept sharp. */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }

const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
export class Skin extends Build {
  constructor(ox = 0, oz = 0) { super(); this.ox = ox; this.oz = oz; this.P = []; this.C = []; }
  tri(a, b, c, col) { const { ox, oz } = this; for (const p of [a, b, c]) this.P.push(p[0] - ox, p[1], p[2] - oz); const k = rgb(col); this.C.push(...k, ...k, ...k); return this; }
  /** Counter-clockwise as seen from the front. */
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** Local place of a city point, for box(), cyl() and the rest of the kit. */
  l(x, z) { return [x - this.ox, z - this.oz]; }
  /** A plain wall from A to B, the outside on the right hand. */
  plain(A, B, y0, y1, col) { return this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], col); }
  /** A ball that is longer one way than the other. */
  ell(c, a, b, d, x, y, z, n = 9, rx = 0) { return this.add(new THREE.SphereGeometry(1, n, Math.max(5, n * 0.7 | 0)).scale(a, b, d).rotateX(rx), c, x, y, z); }
  /** Flat top looking up (or down): outline, height, holes. */
  cap(P, y, col, holes = [], down = false) { const V = p => new THREE.Vector2(p[0], p[1]), a = P.map(V), H = holes.map(h => h.map(V)), all = [...P, ...holes.flat()]; for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(a, H)) { const q = [all[i], all[j], all[k]], up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; const t = q.map(p => [p[0], y, p[1]]); if (up !== down) this.tri(t[0], t[1], t[2], col); else this.tri(t[0], t[2], t[1], col); } return this; }
  /** A band that sticks out d round an outline (or along an open line), h high. */
  band(P, y, h, d, col, open = false) { const Q = grow(P, d), n = open ? P.length - 1 : P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % P.length, a = P[i], b = P[j], c = open && i === 0 ? out1(P[0], P[1], d) : Q[i], e = open && j === P.length - 1 ? out1(P[j], P[j - 1], -d) : Q[j]; this.plain(c, e, y, y + h, col); this.quad([c[0], y + h, c[1]], [e[0], y + h, e[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col); this.quad([a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]], col); if (open && i === 0) this.quad([a[0], y, a[1]], [c[0], y, c[1]], [c[0], y + h, c[1]], [a[0], y + h, a[1]], col); if (open && j === P.length - 1) this.quad([e[0], y, e[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [e[0], y + h, e[1]], col); } return this; }
  /** A wall with rows of openings. o: n, ww, wh, sill (first sill above y0), sh (storey), rows, head 0 | rise of the arch, deep, col, trim, frame, pane, bars [across, up], skip(i, j), door. */
  wall(glass, A, B, y0, y1, o = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), { n = 0, ww = 1.2, wh = 1.9, sill = 1, sh = 3.6, head = 0, deep = 0.22, col = '#a0604a', trim = null, frame: fr, pane = '#2a333a', bars = [1, 1], skip = null, point = false } = o, rows = o.rows ?? Math.max(1, Math.floor((y1 - y0 - sill - wh * 0.6) / sh) + 1); if (L < 0.05) return this;
    if (!n || L < ww + 0.5) return this.plain(A, B, y0, y1, col); const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], b = L / n, F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); }, K = head ? (head > ww * 0.35 ? 6 : 4) : 0;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * b, a = m - ww / 2, e = m + ww / 2; F(i * b, a, y0, y1, col); F(e, (i + 1) * b, y0, y1, col); let from = y0;
      for (let j = 0; j < rows; j++) {
        const s = y0 + sill + j * sh, t = s + wh; if (t > y1 - 0.05) break; if (skip?.(i, j, n)) continue; F(a, e, from, s, col); from = t; const D = -deep, arc = K ? Array.from({ length: K + 1 }, (_, k) => { const q = PI * (1 - k / K), c = Math.cos(q); return [m + c * ww / 2, t - head + (point ? (1 - Math.abs(c)) ** 0.62 : Math.sin(q)) * head]; }) : [[a, t], [e, t]], sp = t - head;
        this.quad(p(a, s), p(a, s, D), p(a, sp, D), p(a, sp), col).quad(p(e, s, D), p(e, s), p(e, sp), p(e, sp, D), col).quad(p(a, s), p(e, s), p(e, s, D), p(a, s, D), trim || col); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1]; this.quad(p(u0, v0, D), p(u1, v1, D), p(u1, v1), p(u0, v0), col); if (K) { this.quad(p(u0, v0), p(u1, v1), p(u1, t), p(u0, t), col); glass.quad(p(u0, sp, D), p(u1, sp, D), p(u1, v1, D), p(u0, v0, D), pane); } }
        glass.quad(p(a, s, D), p(e, s, D), p(e, sp, D), p(a, sp, D), pane); if (fr) { const w = 0.05, z = D + 0.03; F(a, a + w, s, sp, fr, z); F(e - w, e, s, sp, fr, z); F(a, e, s, s + w, fr, z); for (let k = 1; k <= bars[0]; k++) F(a + ww * k / (bars[0] + 1) - w / 2, a + ww * k / (bars[0] + 1) + w / 2, s, sp + head * 0.8, fr, z); for (let k = 1; k <= bars[1]; k++) F(a, e, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) - w / 2, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) + w / 2, fr, z); }
        if (trim) { this.quad(p(a - 0.1, s - 0.14, 0.09), p(e + 0.1, s - 0.14, 0.09), p(e + 0.1, s, 0.09), p(a - 0.1, s, 0.09), trim).quad(p(a - 0.1, s, 0.09), p(e + 0.1, s, 0.09), p(e + 0.1, s), p(a - 0.1, s), trim); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1], g = K ? 0.22 : 0.2, q = K ? (u, v) => { const l = Math.hypot(u - m, (v - sp) * ww / 2 / head) || 1; return [u + (u - m) / l * g, v + Math.max(0.12, (v - sp) / head) * g]; } : (u, v) => [u + (u < m ? -0.1 : 0.1), v + g], c = q(u0, v0), f = q(u1, v1); this.quad(p(u0, v0, 0.03), p(u1, v1, 0.03), p(f[0], f[1], 0.03), p(c[0], c[1], 0.03), trim); } }
      } F(a, e, from, y1, col);
    } return this;
  }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}
const out1 = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / l * d, p[1] + (q[0] - p[0]) / l * d]; };

// ── Brick: courses near by, only the colour from far away. Sloping faces get rows of tiles. ──
const cache = {}, BV = '#include <begin_vertex>';
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
export const brick = () => own('brick', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace(BV, BV + '\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); }; m.customProgramCacheKey = () => 'fk-brick'; return m; });
/** A shared material of this district. */
export const own = (name, f) => (cache['own-' + name] ||= (() => { const m = f(); m.name = 'Falk_' + name; m.userData = { ...m.userData, outdoor: true, shared: true }; return m; })());

// ── Sounds, on the one audio context of the city. Without it everything stays silent. ──
let noise = null; const hiss = c => { if (noise?.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noise = b); };
/** Noise through a filter. */
function n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.003, to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t, Math.random() * 1.5); s.stop(t + len + 0.05); }
/** A tone that dies away. */
function o(hz, len, vol, at = 0, type = 'sine', to = 0, rise = 0.004) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
export const Snd = {
  bell: (v = 1) => { for (const [f, a, l] of [[1180, 0.13, 1.5], [2960, 0.05, 0.8], [1790, 0.06, 1.1]]) o(f, l, a * v); }, church: (v = 1, k = 1) => { for (const [f, a, l] of [[262, 0.16, 5.5], [524, 0.1, 3.8], [628, 0.07, 3], [786, 0.045, 2.4], [1310, 0.03, 1.3], [131, 0.08, 6]]) o(f * k, l, a * v); n(1500, 1, 0.07, 0.08 * v); },
  whistle: (v = 1, len = 0.35) => { o(2350, len, 0.07 * v, 0, 'square', 2420, 0.01); n(2400, 9, len, 0.12 * v); }, kick: (v = 1) => { n(190, 1.2, 0.12, 0.7 * v, 0, 'lowpass'); o(120, 0.12, 0.3 * v, 0, 'sine', 52); n(1700, 1, 0.03, 0.2 * v); }, net: () => n(3200, 0.7, 0.4, 0.13, 0, 'bandpass', 0.02), post: () => { o(640, 0.7, 0.16); o(1525, 0.5, 0.08); n(900, 2, 0.05, 0.4); }, glove: () => { n(420, 1, 0.1, 0.7, 0, 'lowpass'); n(1500, 0.8, 0.06, 0.25); },
  cheer: (v = 1) => { for (let i = 0; i < 7; i++) n(620 + rnd(i, 3) * 900, 2.2, 1.1 + rnd(i, 4) * 0.9, 0.1 * v, rnd(i, 5) * 0.22, 'bandpass', 0.12, 520 + rnd(i, 6) * 500); for (let i = 0; i < 9; i++) n(1900 + rnd(i, 7) * 900, 1.4, 0.03, 0.12 * v, 0.2 + i * 0.09 + rnd(i, 8) * 0.05); }, groan: (v = 1) => { for (let i = 0; i < 5; i++) n(420 + i * 90, 3, 0.9, 0.11 * v, i * 0.03, 'bandpass', 0.1, 230 + i * 40); },
  sizzle: (v = 1) => { n(5200, 0.6, 1.3, 0.07 * v, 0, 'bandpass', 0.1); for (let i = 0; i < 6; i++) n(3600 + rnd(i) * 2000, 3, 0.03, 0.1 * v, rnd(i, 2) * 1.1); }, plop: (v = 1) => { n(900, 1.1, 0.14, 0.2 * v, 0, 'bandpass', 0.003, 420); o(520, 0.13, 0.1 * v, 0.02, 'sine', 240); }, motor: (v, w = 1) => { o(118 * w, 0.2, 0.05 * v, 0, 'sawtooth', 124 * w, 0.03); o(237 * w, 0.18, 0.02 * v, 0, 'square', 0, 0.03); n(700, 0.6, 0.22, 0.03 * v); }, duck: (v = 1) => { for (let i = 0; i < 4; i++) o(430 - i * 18, 0.12, 0.07 * v * (1 - i * 0.18), i * 0.2, 'sawtooth', 300, 0.01); },
  horn: (v = 1) => { for (const [k, a] of [[1, 0.13], [1.26, 0.1], [2, 0.04]]) o(311 * k, 1.1, a * v, 0, 'sawtooth', 0, 0.05); }, wagon: (v = 1) => { for (const t of [0, 0.13]) { n(240, 1.4, 0.1, 0.5 * v, t, 'lowpass'); o(1240, 0.12, 0.025 * v, t); } }, diesel: (v = 1) => { n(95, 1.2, 0.3, 0.34 * v, 0, 'lowpass', 0.05); o(43, 0.3, 0.14 * v, 0, 'triangle', 0, 0.04); },
  goat: (v = 1, k = 0) => { for (let i = 0; i < 7; i++) o(390 + k * 70 + (i % 2) * 34, 0.1, 0.07 * v, i * 0.085, 'sawtooth', 350 + k * 70, 0.01); }, chalk: () => { for (let i = 0; i < 3; i++) n(4300, 3, 0.07, 0.08, i * 0.09); }, page: () => n(3800, 0.6, 0.3, 0.09, 0, 'bandpass', 0.08, 2400), creak: () => o(310, 0.5, 0.03, 0, 'sawtooth', 240, 0.12), step: i => { n(700 * (i % 2 ? 1.07 : 1), 1, 0.08, 0.12); }, coin: () => { o(2300, 0.25, 0.05); o(3100, 0.3, 0.04, 0.07); },
  organ: L => { for (const [f, t, l] of L) for (const [k, a] of [[1, 0.05], [2, 0.03], [3, 0.012], [4, 0.01]]) o(f * k, l, a, t, 'sine', 0, 0.07); },
};

export const font = px => `700 ${px}px "Helvetica Neue", Arial, sans-serif`;
/** Many small boards in one draw call: L = [{ t, w, h, x, y, z, yaw, bg, col }]. */
export function plates(L, { day = 0.06, night: lit = 0.05, res = 96 } = {}) {
  const c = document.createElement('canvas'), W = 1024; let x = 0, y = 0, row = 0; const P = L.map(o => { let pw = Math.min(1024, Math.max(24, Math.round(o.w * (o.res || res)))), ph = Math.max(16, Math.round(o.h * (o.res || res))); if (x + pw > W) { x = 0; y += row + 2; row = 0; } const q = [x, y, pw, ph]; x += pw + 2; row = Math.max(row, ph); return q; }); const H = Math.min(1024, 2 ** Math.ceil(Math.log2(y + row + 2))); c.width = W; c.height = H; const g = c.getContext('2d'), sc = Math.min(1, H / (y + row + 2)); g.setTransform(1, 0, 0, sc, 0, 0);
  const pos = [], uv = [], nor = []; L.forEach((o, i) => {
    const [a, b, w, h] = P[i], T = String(o.t).split('\n'), al = o.a || 'center'; g.fillStyle = o.bg || '#e8b92b'; g.fillRect(a, b, w, h); g.fillStyle = o.col || '#1c1a16'; g.textAlign = al; g.textBaseline = 'middle'; let s = Math.min(h * 0.78 / T.length, o.size ? o.size * (o.res || res) : 999); g.font = font(s); const m = Math.max(...T.map(t => g.measureText(t).width)); if (m > w * 0.9) { s *= w * 0.9 / m; g.font = font(s); } T.forEach((t, j) => g.fillText(t, al === 'left' ? a + w * 0.05 : a + w / 2, b + h / 2 + (j - (T.length - 1) / 2) * s * 1.16));
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), V = (u, v) => [o.x + u * cy, o.y + v, o.z - u * sy], u0 = a / W, u1 = (a + w) / W, v1 = 1 - b * sc / H, v0 = 1 - (b + h) * sc / H, A = V(-o.w / 2, -o.h / 2), B = V(o.w / 2, -o.h / 2), C = V(o.w / 2, o.h / 2), D = V(-o.w / 2, o.h / 2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) nor.push(sy, 0, cy); });
  const m = picture(c, 1, 1, { day, night: lit }), geo = new THREE.BufferGeometry(); m.geometry.dispose(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); m.geometry = geo; return m;
}

/** Bench, looks to +z before turning. */
export const bench = (k, x, z, yaw, wood = '#4f6b45') => { k.at(x, 0, z, yaw); for (const s of [-0.75, 0.75]) k.box('#2c332f', 0.07, 0.44, 0.44, s, 0, 0).box('#2c332f', 0.06, 0.5, 0.06, s, 0.44, -0.2); for (let i = 0; i < 4; i++) k.box(wood, 1.9, 0.035, 0.09, 0, 0.44, -0.16 + i * 0.11); for (let i = 0; i < 3; i++) k.box(wood, 1.9, 0.09, 0.035, 0, 0.56 + i * 0.13, -0.23 - i * 0.02); k.at(); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;

/** Models that move: lifted by the ground below their middle, not corner by corner. */
const RIG = {}, ANCHOR = 'vec2 cityA = ( modelMatrix *\n#ifdef USE_INSTANCING\n instanceMatrix *\n#endif\n vec4( 0., 0., 0., 1. ) ).xz;\n';
export function rigid(name) { return (RIG[name] ||= (() => { const b = M[name](), m = b.clone(), key = b.customProgramCacheKey?.() || name, own = Object.hasOwn(b, 'onBeforeCompile') ? b.onBeforeCompile : null; m.userData = { ...b.userData }; m.onBeforeCompile = (s, r) => { own?.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', ANCHOR + THREE.ShaderChunk.project_vertex.replace('( modelMatrix * mvPosition ).xz', 'cityA')); }; m.customProgramCacheKey = () => 'fk-rigid-' + name + key; m.name = 'Falk_rigid_' + name; return m; })()); }
/** Is (x, z) inside the outline? */
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Puts the copies of an instanced mesh somewhere, every frame. */
export const placer = m => { const X = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0); return (i, x, y, z, yaw, k = 1) => m.setMatrixAt(i, X.compose(p.set(x, y, z), q.setFromAxisAngle(U, yaw), s.setScalar(k))); };
/** Takes a group away for good, with everything in it that nobody else uses. */
export const wipe = g => { g?.traverse(q => { q.geometry?.dispose(); if (q.material && !q.material.userData?.shared) { q.material.map?.dispose(); q.material.dispose(); } }); g?.removeFromParent(); };
/** Place at s metres along a line [[x, z], …]. */
export function along(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1]; return { L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz) || 1; return { x: P[i - 1][0] + dx * k, z: P[i - 1][1] + dz * k, dx: dx / d, dz: dz / d }; } }; }
export const turned = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Your eyes go somewhere and the yellow button says something of its own (the act of CityPlaces). follow(x, z): you go along, so that everything near stays loaded. */
export function rider(ctx) { const me = ctx.game.player; return (act, button) => { const G = ctx.ground(); if (!G.fkAt) { const at = G.at.bind(G); G.fkAt = true; G.at = (x, z) => { const b = G.act?.fk?.(); return b ? { ...b, hold: true } : at(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x = act.z = act.yaw = 0; act.fk = button; G.act = act; return act; }; }

// ── Faces of the survey: P = [[x, y, z], …], any plane; up = look at it from above. ──
export function poly(k, P, col) {
  const N = [0, 0, 0]; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; N[0] += (a[1] - b[1]) * (a[2] + b[2]); N[1] += (a[2] - b[2]) * (a[0] + b[0]); N[2] += (a[0] - b[0]) * (a[1] + b[1]); }); const A = N.map(Math.abs), l = Math.hypot(...N); if (l < 0.05) return k; const flat = A[1] / l > 0.05, ax = flat ? [0, 2] : A[0] > A[2] ? [2, 1] : [0, 1];
  for (const [i, j, q] of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[ax[0]], p[ax[1]])), [])) { const a = P[i], b = P[j], c = P[q], ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (!flat) k.tri(a, b, c, col).tri(a, c, b, col); else if (ny > 0) k.tri(a, b, c, col); else k.tri(a, c, b, col); } return k;
}
/** The part of an outline inside a square cell (Sutherland and Hodgman). */
function clip(P, x0, z0, x1, z1) { let Q = P; for (const [ax, v, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const R = [], ok = p => (p[ax] - v) * s >= 0; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length]; if (ok(a)) R.push(a); if (ok(a) !== ok(b)) { const t = (v - a[ax]) / (b[ax] - a[ax]); R.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } }); Q = R; if (!Q.length) return Q; } return Q; }
/** A flat sheet in cells of `step` metres, so that it follows the ground (hills are added corner by corner). */
export function sheet(k, P, y, col, step = 12) { const X = P.map(p => p[0]), Z = P.map(p => p[1]); for (let x = Math.floor(Math.min(...X) / step) * step; x < Math.max(...X); x += step) for (let z = Math.floor(Math.min(...Z) / step) * step; z < Math.max(...Z); z += step) { const Q = clip(P, x, z, x + step, z + step).filter((p, i, L) => { const q = L[(i + 1) % L.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; }); if (Q.length > 2 && Math.abs(area(Q)) > 0.05) k.cap(Q, y, col); } return k; }
/** Still water with small ripples: dark, and the sky in it. No snow on it. */
export const TIME = { value: 0 };
export const water = () => own('water', () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0, envMapIntensity: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10 }); m.defines = { ...m.defines, NO_SNOW: '' }; m.onBeforeCompile = s => { s.uniforms.fkT = TIME; s.vertexShader = 'varying vec3 kW;\n' + s.vertexShader.replace(BV, BV + '\nkW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float fkT; varying vec3 kW;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec2 q = mod(kW.xz, 480.); float d = length(vViewPosition), c = clamp(16. / (d + 9.), .1, 1.); vec2 r = vec2(sin(q.x * 1.3 + fkT * .9) + sin(q.y * 2.1 - fkT * 1.1 + q.x * .6) + .6 * sin(q.x * 4.3 - q.y * 2.9 + fkT * 2.1), cos(q.y * 1.7 + fkT * .8) + sin(q.x * 2.6 + fkT * 1.3) + .6 * cos(q.y * 4.9 + q.x * 1.9 - fkT * 1.9)) * .022 * c; normal = normalize(normal + (viewMatrix * vec4(r.x, 0., r.y, 0.)).xyz); }'); }; m.customProgramCacheKey = () => 'fk-water'; return m; });
/** Flat things are painted after the ground of the city (500), which writes no depth: so no slope can swallow them. */
export const flat = (mesh, order = 522) => { mesh.renderOrder = order; return mesh; };
/** Flat ground of our own on the ground of the city: sand, chalk lines, paving. */
export const soil = () => own('soil', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -14 }));
/** Chalk line from a to b. */
export const chalk = (k, a, b, w = 0.1, col = '#f0efe6', y = 0.02) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], m = Math.max(1, Math.ceil(l / 12)); for (let i = 0; i < m; i++) { const p = [mix(a[0], b[0], i / m), mix(a[1], b[1], i / m)], q = [mix(a[0], b[0], (i + 1) / m), mix(a[1], b[1], (i + 1) / m)]; k.quad([p[0] + n[0], y, p[1] + n[1]], [q[0] + n[0], y, q[1] + n[1]], [q[0] - n[0], y, q[1] - n[1]], [p[0] - n[0], y, p[1] - n[1]], col); } return k; };
/** A picture that changes: draw(g, w, h) paints it again. */
export function screen(w, h, px, draw, o = {}) { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const m = picture(c, w, h, { day: 0.08, night: 0.4, ...o }); m.again = (...a) => { draw(c.getContext('2d'), c.width, c.height, ...a); m.material.map.needsUpdate = true; if (m.material.emissiveMap) m.material.emissiveMap.needsUpdate = true; }; return m; }
export { THREE, M, many, picture };
/** Walls round things that only stand here for some hours. S = the stream; a rectangle is [x, z, yaw, u0, v0, u1, v1], u along it, v to its front. They come only when nobody stands inside, and go with rest(). */
export class Hold {
  constructor(S) { this.S = S; this.M = new Map(); }
  set(key, on, r, px, pz) {
    let o = this.M.get(key); if (!on) { if (o?.on) { o.on = false; for (const e of o.L) if (e.q) e.q[0] = e.q[2] = 1e9; } return; } const [x, z, yaw, u0, v0, u1, v1] = r, c = Math.cos(yaw), s = Math.sin(yaw); if (!o?.on) { const dx = px - x, dz = pz - z, u = dx * c - dz * s, v = dx * s + dz * c; if (u > u0 - 0.45 && u < u1 + 0.45 && v > v0 - 0.45 && v < v1 + 0.45) return; }
    if (!o) { const P = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [x + c * u + s * v, z - s * u + c * v]); this.M.set(key, o = { on: false, L: P.map((p, i) => ({ c: [...p, ...P[(i + 1) % 4]], q: null, tile: null })) }); }
    for (const e of o.L) { const t = this.S.tileAt(e.c[0], e.c[1]); if (!t?.done) continue; if (e.tile !== t) { e.q = this.S.block(...e.c); e.tile = e.q ? t : null; } else if (!o.on) Object.assign(e.q, e.c); } o.on = true;
  }
  rest() { for (const k of this.M.keys()) this.set(k, false); }
}
