// Berlin Life — kulturforum/lib: walls from real outlines with fronts that are drawn by the shader (windows, bricks, golden panels), so that a tower of 26 storeys costs a few hundred
// triangles. Shell collects faces, skin(name) is the material. parts() builds a whole house from the lists in data.js.
import * as THREE from 'three';
import { U } from '../../city/CityMaterials.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Local axes of a mark or a room door → city metres. */
export const place = (m, u, v) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0); return [m.x + u * c + v * s, m.z - u * s + v * c]; };
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** Moves an outline outwards by d (inwards when negative). */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }
/** Cuts an outline along the line through o with normal n and keeps the side where the normal points. */
export function half(P, o, n) { const S = p => (p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1], R = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = S(p), b = S(q); if (a >= 0) R.push(p); if (a >= 0 !== b >= 0) { const k = a / (a - b); R.push([mix(p[0], q[0], k), mix(p[1], q[1], k)]); } }); return R; }

const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
export class Shell {
  constructor() { this.P = []; this.C = []; this.T = []; }
  /** Corners counter-clockwise from the front, uv = [bays, storeys] per corner. */
  tri(a, b, c, col, ta = [0, 0], tb = ta, tc = ta) { this.P.push(...a, ...b, ...c); const k = rgb(col); this.C.push(...k, ...k, ...k); this.T.push(...ta, ...tb, ...tc); return this; }
  quad(a, b, c, d, col, ta = [0, 0], tb = ta, tc = ta, td = ta) { return this.tri(a, b, c, col, ta, tb, tc).tri(a, c, d, col, ta, tc, td); }
  /** Wall from A to B, the outside on the right hand; its head may slope (y1 at A, y2 at B). bay, st = width of a window axis and height of a storey; from = where the storeys begin. */
  wall(A, B, y0, y1, col, { bay = 3, st = 3.5, from = 0, y2 = y1, n } = {}) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 0.02 || Math.max(y1, y2) - y0 < 0.02) return this; const u = n ?? Math.max(L < bay * 0.7 ? 0 : 1, Math.round(L / bay)), v = y => (y - from) / st, e = u ? 0 : -50; return this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y2, B[1]], [A[0], y1, A[1]], col, [e, v(y0)], [e + u, v(y0)], [e + u, v(y2)], [e, v(y1)]); }
  ring(P, y0, y1, col, o) { P.forEach((p, i) => this.wall(p, P[(i + 1) % P.length], y0, y1, col, o)); return this; }
  /** Top (or underside) of an outline. y = number or f(x, z). */
  cap(P, y, col, down = false) { const f = typeof y === 'function' ? y : () => y, t = THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), []); for (const T of t) { const q = T.map(i => P[i]), up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0, c = q.map(p => [p[0], f(p[0], p[1]), p[1]]); if (up !== down) this.tri(c[0], c[1], c[2], col); else this.tri(c[0], c[2], c[1], col); } return this; }
  /** A box standing on y0: rectangle in local axes at (x, z), turned by yaw. */
  box(col, w, h, d, x, y0, z, yaw = 0, o = {}) { const c = Math.cos(yaw), s = Math.sin(yaw), q = (u, v) => [x + u * c + v * s, z - u * s + v * c], P = out([q(-w / 2, -d / 2), q(w / 2, -d / 2), q(w / 2, d / 2), q(-w / 2, d / 2)]); this.ring(P, y0, y0 + h, col, { n: 0, ...o }); return this.cap(P, y0 + h, o.top || col); }
  mesh(mat, shadow = true) { if (!this.P.length) return new THREE.Group(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.T, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; this.P = []; this.C = []; this.T = []; return m; }
}

// ── The fronts. w: window [width, height, sill, panes side by side] in metres in a cell of bay × st. look: 0 stone, 1 brick, 2 panels, 3 brick with stripes, 4 white wall with portholes, 5 terracotta rods, 6 stripes of brown and rose ceramic. ──
const SKINS = {
  tower: { bay: 2.65, st: 3.78, w: [1.42, 2.05, 0.95, 2], frame: '#23302c', glass: '#26343a', look: 1, lit: 0.3 },
  terra: { bay: 2.7, st: 3.69, w: [1.9, 2.5, 0.6, 2], frame: '#6a5648', glass: '#2c383c', look: 2, lit: 0.34, rough: 0.8 },
  arcade: { bay: 5.3, st: 7.6, w: [4.1, 6.3, 0.3, 4], frame: '#23302c', glass: '#2b3a40', look: 0, lit: 0.85 },
  pale: { bay: 3.1, st: 3.55, w: [1.55, 2.25, 0.7, 2], frame: '#4b4943', glass: '#2a343a', look: 0, lit: 0.36 },
  sheer: { bay: 1.45, st: 3.6, w: [1.36, 3.1, 0.42, 1], frame: '#8e9aa1', glass: '#33505f', look: 0, lit: 0.42, shine: 0.55 },
  huth: { bay: 2.75, st: 3.7, w: [1.6, 2.2, 0.85, 3], frame: '#e9e4d6', glass: '#27302f', look: 0, lit: 0.4 },
  shop: { bay: 3.6, st: 4.4, w: [3, 3.3, 0.35, 3], frame: '#3a2f28', glass: '#3a4344', look: 0, lit: 0.95 },
  gold: { bay: 1.3, st: 2.4, w: [0, 0, 0, 1], frame: '#000000', glass: '#000000', look: 2, lit: 0, metal: 0.3, rough: 0.42 },
  stack: { bay: 7.2, st: 3.88, w: [0.5, 1.7, 1.1, 1], frame: '#6b5a2c', glass: '#22282a', look: 2, lit: 0.4, metal: 0.4, rough: 0.45 },
  ribbon: { bay: 3.6, st: 4.25, w: [3.56, 1.75, 1.15, 3], frame: '#5d6365', glass: '#2c3a40', look: 0, lit: 0.55 },
  white: { bay: 3.4, st: 3.25, w: [0, 0, 0, 1], frame: '#000000', glass: '#2d3a40', look: 4, lit: 0.8 },
  pane: { bay: 1.5, st: 3.1, w: [1.42, 2.98, 0.06, 1], frame: '#c9cdca', glass: '#3b4c52', look: 0, lit: 0.95 },
  stripe: { bay: 4, st: 4, w: [0, 0, 0, 1], frame: '#000000', glass: '#000000', look: 3, lit: 0 },
  villa: { bay: 4.3, st: 6.4, w: [1.7, 3, 1.5, 2], frame: '#e6dcc6', glass: '#2a3033', look: 0, lit: 0.3 },
  calm: { bay: 4.8, st: 5.4, w: [2, 2.7, 1.3, 2], frame: '#6a655a', glass: '#2a3033', look: 0, lit: 0.25 },
  lawn: { bay: 4, st: 4, w: [0, 0, 0, 1], frame: '#000000', glass: '#000000', look: 0, lit: 0, rough: 0.97 },
  rod: { bay: 2.7, st: 3.65, w: [2.02, 2.35, 0.75, 2], frame: '#5f5148', glass: '#2b383d', look: 5, lit: 0.34 },
  red: { bay: 3.4, st: 3.6, w: [1.5, 2.15, 0.85, 1], frame: '#4a3a34', glass: '#2a3236', look: 0, lit: 0.42 },
  steel: { bay: 3, st: 3.6, w: [2.7, 2.35, 0.95, 2], frame: '#c4cac9', glass: '#38505a', look: 2, lit: 0.45, rough: 0.6 },
  stripes: { bay: 2.4, st: 3.6, w: [1.5, 1.7, 0.95, 1], frame: '#3f3430', glass: '#27323a', look: 6, lit: 0.4 },
  clinker: { bay: 3.6, st: 3.6, w: [1.9, 2.2, 0.8, 2], frame: '#ddd8cc', glass: '#2a3438', look: 1, lit: 0.36 },
  lime: { bay: 3.3, st: 3.6, w: [1.95, 2.45, 0.6, 2], frame: '#55524a', glass: '#2b363b', look: 0, lit: 0.36 },
  green: { bay: 1.45, st: 3.6, w: [1.36, 3.1, 0.42, 1], frame: '#7f9593', glass: '#28494c', look: 0, lit: 0.42, shine: 0.55 },
  hall1913: { bay: 3.1, st: 5, w: [1.7, 3.1, 1, 3], frame: '#e8e2d2', glass: '#2a3032', look: 0, lit: 0.3 },
  raw: { bay: 5, st: 4.3, w: [3.9, 3.3, 0.3, 1], frame: '#8a8f90', glass: '#1b1f21', look: 0, lit: 0.05 },
};
export const cell = n => ({ bay: SKINS[n]?.bay ?? 3, st: SKINS[n]?.st ?? 3.5 });
const cache = {};
export function skin(name) {
  if (cache[name]) return cache[name]; const o = SKINS[name], v3 = c => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); }, m = new THREE.MeshStandardMaterial({ name: 'Kulturforum_' + name, vertexColors: true, roughness: o.rough ?? 0.86, metalness: o.metal ?? 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gndC: U.gndC, night: U.night, kWin: { value: new THREE.Vector4(...o.w) }, kCell: { value: new THREE.Vector2(o.bay, o.st) }, kFrame: { value: v3(o.frame) }, kGlass: { value: v3(o.glass) }, kLook: { value: new THREE.Vector4(o.look, o.lit, o.shine ?? 0.3, 0) } });
    s.vertexShader = 'varying vec3 kW, kN; varying vec2 kT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz; kT = uv;');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray gndC; uniform float night; uniform vec4 kWin, kLook; uniform vec2 kCell; uniform vec3 kFrame, kGlass; varying vec3 kW, kN; varying vec2 kT; float kG = 0., kLit = 0.; vec3 kWarm = vec3(0.);
      float kh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float kin(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1. - smoothstep(b - w, b + w, v)); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 an = abs(kN); vec2 q = an.y > .6 ? kW.xz : an.x > an.z ? kW.zy : kW.xy; q = mod(q, 480.); float g = texture(gndC, vec3(q * .55, 1.)).g / .49, b = texture(gndC, vec3(q.yx * .06, 8.)).g / .36; vec2 ce = floor(kT), f = (kT - ce) * kCell, w = fwidth(kT) * kCell * .75 + 1e-4; float side = step(an.y, .6), fine = max(w.x, w.y);
        if (kLook.x < 1.5 || kLook.x > 2.5) diffuseColor.rgb *= mix(1., g, .4) * mix(1., b, .26);
        if (abs(kLook.x - 1.) < .1 || abs(kLook.x - 3.) < .1) { float c = fract(q.y / .077), u = fract(q.x / .25 + .5 * step(.5, fract(q.y / .154))); float j = max(1. - smoothstep(0., .16, c), 1. - smoothstep(0., .05, u)); j *= side * (1. - smoothstep(.006, .022, fine)); vec2 id = vec2(floor(q.x / .25 + .5 * step(.5, fract(q.y / .154))), floor(q.y / .077)); diffuseColor.rgb *= 1. + (kh(id) - .5) * .28 * side * (1. - smoothstep(.01, .035, fine)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .48, .42), j * .5); }
        if (abs(kLook.x - 3.) < .1) { float p = mod(q.y, 1.232), s1 = kin(p, .0, .231, fine); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .105, .06) * mix(1., g, .5), s1 * side * .92); }
        if (abs(kLook.x - 2.) < .1) { vec2 pc = vec2(q.x / 1.3, q.y / 2.4 + .5 * step(.5, fract(q.x / 2.6))), pi = floor(pc), pf = fract(pc); float e = min(min(pf.x, 1. - pf.x) * 1.3, min(pf.y, 1. - pf.y) * 2.4), k = 1. - smoothstep(.02, .02 + fine * 1.4 + .012, e); float bulge = (pf.y - .5) * .22 + (pf.x - .5) * .1; diffuseColor.rgb *= (1. + side * (1. - smoothstep(.2, .7, fine)) * (bulge + (kh(pi) - .5) * .16)) * (1. - k * .55 * side * (1. - smoothstep(.05, .3, fine))) * mix(1., b, .16); }
        if (abs(kLook.x - 5.) < .1) { float rd = fract(q.y / .152), k = 1. - smoothstep(.02, .06, fine), v = min(fract(q.x / 1.35), 1. - fract(q.x / 1.35)) * 1.35; diffuseColor.rgb *= 1. + side * ((abs(rd - .5) * -.62 + .1) * k + (kh(vec2(floor(q.x / 1.35), floor(q.y / 3.65))) - .5) * .12); diffuseColor.rgb *= 1. - side * .4 * (1. - smoothstep(.015, .015 + fine * 1.4, v)) * (1. - smoothstep(.06, .4, fine)); }
        if (abs(kLook.x - 6.) < .1) { float p = q.y / 1.2, s1 = kin(fract(p), .0, .42, fine / 1.2), jt = min(fract(q.x / .6), 1. - fract(q.x / .6)) * .6; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .095, .07) * mix(1., g, .4), side * mix(s1, .42, smoothstep(.5, 1.4, fine))); diffuseColor.rgb *= 1. - side * .28 * (1. - smoothstep(.008, .008 + fine * 1.4, jt)) * (1. - smoothstep(.02, .12, fine)); }
        float win = 0.; vec2 id = ce + floor(kW.xz / 23.);
        if (kWin.x > 0.) { float x0 = (kCell.x - kWin.x) * .5; win = kin(f.x, x0, kCell.x - x0, w.x) * kin(f.y, kWin.z, kWin.z + kWin.y, w.y) * side * step(-1., kT.x); float inx = kin(f.x, x0 + .07, kCell.x - x0 - .07, w.x) * kin(f.y, kWin.z + .07, kWin.z + kWin.y - .07, w.y), mu = abs(fract((f.x - x0) / kWin.x * kWin.w + .5) - .5) * kWin.x / kWin.w; inx *= mix(smoothstep(.03, .03 + w.x, mu), 1., step(kWin.w, 1.5)); inx = mix(inx, .8, smoothstep(.12, .4, fine)); float h = kh(id), top = 1. - .5 * smoothstep(kWin.z + kWin.y - .5, kWin.z + kWin.y - .1, f.y); vec3 gl = kGlass * (.7 + .6 * h) * top; gl = mix(gl, vec3(.55, .52, .46), step(.72, kh(id + 3.)) * step(f.y, kWin.z + kWin.y * (.25 + .5 * h)) * .35); vec3 c = mix(kFrame, gl, inx); float ar = kWin.x * kWin.y / (kCell.x * kCell.y); float fa = smoothstep(.5, 1.4, max(fwidth(kT.x), fwidth(kT.y)) * 1.6); win = mix(win, ar * side * step(-1., kT.x), fa); diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .35 * side * kin(f.y, kWin.z - .14, kWin.z, w.y) * kin(f.x, x0 - .1, kCell.x - x0 + .1, w.x) * (1. - fa)), c, win); kG = win * mix(inx, .85, fa); kLit = mix(step(1. - kLook.y, h), kLook.y, fa) * kG; kWarm = mix(vec3(1., .66, .34), vec3(1., .88, .7), kh(id + 9.)); }
        if (abs(kLook.x - 4.) < .1) { vec2 pq = vec2(q.x, kW.y); vec2 big = floor(pq / vec2(9.4, 3.4)); vec2 c = floor(pq / vec2(.62, .58)), pf = (fract(pq / vec2(.62, .58)) - .5) * vec2(.62, .58); float on = step(.74, kh(big)) * step(.4, kh(c)) * side * step(.9, mod(pq.y, 3.4)), r = length(pf), d = 1. - smoothstep(.12 - fine, .12 + fine, r); float rb = step(kh(big), .46) * side * kin(mod(pq.y, 3.4), 1.05, 2.35, w.y); d = max(d * on * (1. - smoothstep(.1, .3, fine)), rb); vec3 tint = mix(kGlass, mix(vec3(.33, .36, .36), mix(vec3(.14, .24, .38), mix(vec3(.5, .4, .16), vec3(.4, .15, .12), step(.9, kh(c + 5.))), step(.8, kh(c + 5.))), step(.62, kh(c + 5.))), 1. - step(.01, rb)); diffuseColor.rgb = mix(diffuseColor.rgb, tint, d); kG = d; kLit = d * .8; kWarm = mix(vec3(1., .8, .55), tint * 2.4, 1. - step(.01, rb)); }
      }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .1, kG);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, kLook.z, kG);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += kWarm * kLit * night * .62;');
  };
  m.customProgramCacheKey = () => 'kulturforum-front'; m.userData.outdoor = m.userData.shared = true; return (cache[name] = m);
}

/** Houses from a list of parts (data.js). style: letter → { skin, col, roof, from }. Returns a map skin → Shell to add things to. sag = how much the folds of the roof hang through. */
export function parts(list, style, { sag = 0, rim = null } = {}) {
  const S = new Map(), of = n => { let s = S.get(n); if (!s) S.set(n, (s = new Shell())); return s; }, folds = [];
  for (const [k, y0, y1, dir, fall, ...v] of list) {
    const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i] / 10, v[i + 1] / 10]); const q = style[k], s = of(q.skin), a = dir * PI / 180, D = [Math.sin(a), -Math.cos(a)], pr = P.map(p => p[0] * D[0] + p[1] * D[1]), lo = Math.min(...pr), hi = Math.max(...pr), H = dir < 0 ? () => y1 : (x, z) => y1 - fall * (x * D[0] + z * D[1] - lo) / (hi - lo || 1), o = { ...cell(q.skin), from: q.from ?? 0 };
    P.forEach((p, i) => { const r = P[(i + 1) % P.length], h0 = H(...p), h1 = H(...r); if (sag && dir >= 0) { let a0 = p, b0 = h0; for (let j = 1; j <= 4; j++) { const t = j / 4, L = Math.hypot(r[0] - p[0], r[1] - p[1]), a1 = [mix(p[0], r[0], t), mix(p[1], r[1], t)], b1 = mix(h0, h1, t) - 4 * t * (1 - t) * sag * L; s.wall(a0, a1, y0, b0, q.col, { ...o, y2: b1 }); a0 = a1; b0 = b1; } } else s.wall(p, r, y0, h0, q.col, { ...o, y2: h1 }); });
    if (dir >= 0) folds.push([P, H, q]); else of(q.flat || 'plain').cap(P, y1, q.roof); if (y0 > 2.4) of(q.flat || 'plain').cap(P, y0, q.under || '#8b8d8a', true);
  }
  // folds: every edge hangs through by the same rule, so that neighbours still meet
  const seen = new Map(), key = (a, b) => [a, b].map(p => p.map(v => v.toFixed(1)).join()).sort().join('|');
  for (const [P, H, q] of folds) { const sh = of('plain'); if (!sag) { sh.cap(P, H, q.roof); continue; } for (const T of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(...p)), [])) { const [A, B, C] = T.map(i => P[i]), N = 5, dl = (p, r) => sag * Math.hypot(p[0] - r[0], p[1] - r[1]), dab = dl(A, B), dbc = dl(B, C), dca = dl(C, A), pt = (i, j) => { const u = i / N, w = j / N, t = 1 - u - w, x = A[0] * t + B[0] * u + C[0] * w, z = A[1] * t + B[1] * u + C[1] * w; return [x, H(x, z) + 0.03 - 4 * (t * u * dab + u * w * dbc + w * t * dca), z]; }, up = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0, f = (a, b, c) => (up ? sh.tri(a, b, c, q.roof) : sh.tri(a, c, b, q.roof)); for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { f(pt(i, j), pt(i + 1, j), pt(i, j + 1)); if (i + j < N - 1) f(pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)); } }
    P.forEach((p, i) => { const r = P[(i + 1) % P.length], k = key(p, r), e = seen.get(k); if (e) e.n++; else seen.set(k, { n: 1, p, r, h: [H(...p), H(...r)] }); }); }
  if (rim) for (const e of seen.values()) { if (e.n > 1) continue; const L = Math.hypot(e.r[0] - e.p[0], e.r[1] - e.p[1]), nx = -(e.r[1] - e.p[1]) / L * 0.16, nz = (e.r[0] - e.p[0]) / L * 0.16, sh = of('plain'), at = t => [mix(e.p[0], e.r[0], t) + nx, mix(e.h[0], e.h[1], t) - 4 * t * (1 - t) * sag * L, mix(e.p[1], e.r[1], t) + nz]; for (let j = 0; j < 4; j++) { const a = at(j / 4), b = at((j + 1) / 4), dn = p => [p[0], p[1] - 0.42, p[2]], upp = p => [p[0], p[1] + 0.2, p[2]], bk = p => [p[0] - nx * 4, p[1] + 0.2, p[2] - nz * 4]; sh.quad(dn(a), dn(b), upp(b), upp(a), rim); sh.quad(upp(a), upp(b), bk(b), bk(a), rim); } }
  return S;
}
/** A ledge or rail from a to b at one height, h high and w wide, lying flat whatever its direction (a bar of the kit twists). */
export const ledge = (k, col, a, b, h, w = h) => k.box(col, Math.hypot(b[0] - a[0], b[2] - a[2]), h, w, (a[0] + b[0]) / 2, a[1] - h / 2, (a[2] + b[2]) / 2, -Math.atan2(b[2] - a[2], b[0] - a[0]));
