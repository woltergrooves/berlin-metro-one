// Berlin Life — savignyplatz/lib: stucco house fronts, plain yard walls, roofs from the survey, a frame with its own axes, brick, and a few sounds made on the spot (the same tools as in the Bergmannkiez).
//   const K = new Kits(x, z); stuck(K, A, B, { … }); K.into(group)      A is left and B right for somebody who stands outside; both in metres from the middle (x, z) of the mark
//   One Works per material: s stone · p painted wood and plaster · g glass · m iron · l light · i inside (never quite dark). One mesh each.
import { Build, M, THREE } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, angle = a => Math.atan2(Math.sin(a), Math.cos(a)), eur = c => `€${(c / 100).toFixed(2)}`;
/** The same number for the same place and day, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
/** The streets here run 7 degrees off the map (6.8 in most of the survey). */
export const YAW = -6.9 * PI / 180;
/** A place with its own axes: to(u, v) → city metres, from(x, z) → own axes. */
export const frame = (x, z, yaw = YAW) => { const c = Math.cos(yaw), s = Math.sin(yaw); return { x, z, yaw, to: (u, v) => [x + u * c + v * s, z - u * s + v * c], from: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] }; };
export class Works extends Build {
  constructor() { super(); this.q = new Map(); }
  tri(col, a, b, c) { let L = this.q.get(col); if (!L) this.q.set(col, (L = [])); if (this.m) { const v = new THREE.Vector3(); for (const p of [a, b, c]) { v.set(p[0], p[1], p[2]).applyMatrix4(this.m); L.push(v.x, v.y, v.z); } } else L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); return this; }
  /** Corners counter-clockwise as seen from the front. */
  quad(col, a, b, c, d) { return this.tri(col, a, b, c).tri(col, a, c, d); }
  mesh(mat, shadow = true) { const m = this.m; this.m = null; for (const [col, L] of this.q) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L), 3)); g.computeVertexNormals(); this.add(g, col); } this.q.clear(); this.m = m; return super.mesh(mat, shadow); }
}

// ── Materials of our own ──
const mats = {};
/** Rooms of the house: a little light of their own, warmer at night. */
export function inside() {
  if (mats.i) return mats.i; const m = new THREE.MeshStandardMaterial({ name: 'District_Inside', vertexColors: true, roughness: 0.85 }); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => { s.uniforms.night = U.night; s.fragmentShader = 'uniform float night;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.17, .165, .16), vec3(.42, .31, .19), night);'); }; m.customProgramCacheKey = () => 'sav-inside'; return (mats.i = m);
}
/** Brick, worked out in the shader from the place on the wall. */
export function brick(lit = false) {
  const k = 'b' + +lit; if (mats[k]) return mats[k]; const m = new THREE.MeshStandardMaterial({ name: 'District_Brick', vertexColors: true, roughness: 0.9 }); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => {
    s.uniforms.night = U.night; s.vertexShader = 'varying vec3 bP, bN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbP = position; bN = normal;');
    s.fragmentShader = 'varying vec3 bP, bN; uniform float night;\nfloat bh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(bN); if (abs(n.y) < .5) { float u = dot(bP.xz, normalize(vec2(-n.z, n.x) + 1e-5)) / .25, v = bP.y / .077, r = floor(v); u += .5 * mod(r, 2.) + 200.; float fu = fwidth(u), fv = fwidth(v), near = 1. - smoothstep(.35, .9, max(fv, fu * .6)); vec2 f = vec2(fract(u), fract(v));
        float j = min(smoothstep(.0, .05 + fu, min(f.x, 1. - f.x)), smoothstep(.0, .13 + fv, min(f.y, 1. - f.y))), c = bh(vec2(floor(u), r)); diffuseColor.rgb *= mix(1., mix(.72, 1., j) * (.84 + .3 * c), near); diffuseColor.rgb *= .94 + .12 * bh(floor(vec2(u * .17, v * .035))); diffuseColor.rgb *= .88 + .12 * smoothstep(0., 2.5, bP.y); } }`);
    if (lit) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * night * (1. - abs(normalize(bN).y)) * mix(.55, .1, smoothstep(0., 34., bP.y));');
  }; m.customProgramCacheKey = () => 'sav-brick' + lit; return (mats[k] = m);
}

export class Kits {
  constructor(x = 0, z = 0) { this.x = x; this.z = z; for (const k of 'spgmlib') this[k] = new Works(); }
  /** City metres → metres from the middle of the mark. */
  at(x, z) { return [x - this.x, z - this.z]; }
  into(g, { lit = false } = {}) { for (const [k, m, sh] of [['s', M.stone(), true], ['p', M.plain(), true], ['g', M.glass(), false], ['m', M.metal(), true], ['l', M.glow(), false], ['i', inside(), true], ['b', brick(lit), true]]) if (this[k].g.length || this[k].q.size) g.add(this[k].mesh(m, sh)); return g; }
}

/** Points on a wall: u along it, v up, q out of it. */
export const plane = (A, B, y0 = 0) => { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; return { L, ux, uz, yaw: Math.atan2(-uz, ux), P: (u, v, q = 0) => [A[0] + ux * u - uz * q, y0 + v, A[1] + uz * u + ux * q] }; };
/** A sheet on the wall, and a bump of four or five faces that stands out of it. */
export const sheet = (k, c, W, u0, u1, v0, v1, q = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) k.quad(c, W.P(u0, v0, q), W.P(u1, v0, q), W.P(u1, v1, q), W.P(u0, v1, q)); };
export const bump = (k, c, W, u0, u1, v0, v1, q, q0 = 0, sides = true, up = true, low = true) => { const P = W.P; sheet(k, c, W, u0, u1, v0, v1, q); if (up) k.quad(c, P(u0, v1, q), P(u1, v1, q), P(u1, v1, q0), P(u0, v1, q0)); if (low) k.quad(c, P(u0, v0, q0), P(u1, v0, q0), P(u1, v0, q), P(u0, v0, q)); if (sides) k.quad(c, P(u0, v0, q0), P(u0, v0, q), P(u0, v1, q), P(u0, v1, q0)).quad(c, P(u1, v0, q), P(u1, v0, q0), P(u1, v1, q0), P(u1, v1, q)); };
/** The four sides of a hole, d deep. */
export const reveal = (k, c, W, a, e, y, t, d, floor = true) => { const P = W.P; k.quad(c, P(a, y, 0), P(a, y, -d), P(a, t, -d), P(a, t, 0)).quad(c, P(e, y, -d), P(e, y, 0), P(e, t, 0), P(e, t, -d)).quad(c, P(a, t, -d), P(e, t, -d), P(e, t, 0), P(a, t, 0)); if (floor) k.quad(c, P(a, y, 0), P(e, y, 0), P(e, y, -d), P(a, y, -d)); };
/** A casement window of that time: white wood, two wings, a light above. */
export const casement = (K, W, a, e, y, t, d, { wood = '#eeeae0', pane = '#27313a', cross = 0.72, door = false } = {}) => { sheet(K.p, wood, W, a, e, y, t, -d); const m = (a + e) / 2, s = y + (t - y) * cross, f = 0.07, q = -d + 0.015, lo = door ? y + 0.55 : y + f; for (const [u0, u1] of [[a + f, m - 0.045], [m + 0.045, e - f]]) { sheet(K.g, pane, W, u0, u1, lo, s - 0.05, q); sheet(K.g, pane, W, u0, u1, s + 0.05, t - f, q); } };
/** What is left of the wall above a round arch (c middle, r radius, s spring line, top). */
export const spandrel = (k, col, W, c, r, s, top, n = 8, q = 0, rise = r) => { for (let j = 0; j < n; j++) { const f = -1 + 2 * j / n, g = f + 2 / n, y = z => s + rise * Math.sqrt(Math.max(0, 1 - z * z)); k.quad(col, W.P(c + f * r, y(f), q), W.P(c + g * r, y(g), q), W.P(c + g * r, top, q), W.P(c + f * r, top, q)); } };
/** The rounded underside and the raised edge of an arch. */
export const archring = (k, col, W, c, r, s, d, edge = 0.22, out = 0.09, n = 10, rise = r) => { const at = (i, e) => { const a = PI - i / n * PI; return [c + Math.cos(a) * (r + e), s + Math.sin(a) * (rise + e)]; }; for (let i = 0; i < n; i++) { const [a, b] = at(i, 0), [x, y] = at(i + 1, 0), [a2, b2] = at(i, edge), [x2, y2] = at(i + 1, edge), P = W.P; if (d) k.quad(col, P(a, b, -d), P(x, y, -d), P(x, y, out), P(a, b, out)); k.quad(col, P(a, b, out), P(x, y, out), P(x2, y2, out), P(a2, b2, out)).quad(col, P(a2, b2, out), P(x2, y2, out), P(x2, y2, 0), P(a2, b2, 0)); } };
export const railing = (K, W, a, e, y, q, { h = 0.95, gap = 0.3, c = '#23282a', side = true } = {}) => { const n = Math.max(2, Math.round((e - a) / gap)), k = K.m; for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n; sheet(k, c, W, u - 0.011, u + 0.011, y, y + h, q); } bump(k, c, W, a, e, y + h - 0.02, y + h + 0.03, q + 0.02, q - 0.03); bump(k, c, W, a, e, y + 0.1, y + 0.13, q + 0.01, q - 0.01, false); sheet(k, c, W, a, e, y + h * 0.7, y + h * 0.7 + 0.02, q); if (side) for (const u of [a, e]) { const o = u === a ? -1 : 1, P = W.P; for (const [v0, v1] of [[y + h - 0.02, y + h + 0.03], [y + 0.1, y + 0.13]]) { const L = [P(u, v0, 0), P(u, v0, q), P(u, v1, q), P(u, v1, 0)]; o < 0 ? k.quad(c, ...L) : k.quad(c, L[1], L[0], L[3], L[2]); } for (let i = 1; i < 4; i++) { const z = q * i / 4, L = [P(u, y, z - 0.011), P(u, y, z + 0.011), P(u, y + h, z + 0.011), P(u, y + h, z - 0.011)]; o < 0 ? k.quad(c, ...L) : k.quad(c, L[1], L[0], L[3], L[2]); } } };

/** A street front with stucco. o: h eaves · col wall · low colour of the ground floor · trim · n bays · kinds ['win' | 'shop' | 'gate' | 'open' | 'door'] per bay · style 0…3 · balc(i, j) · wood · seed */
export function stuck(K, A, B, { h = 19, col = '#d9c9a4', low = null, trim = '#e8dfca', n = 0, kinds = [], style = 0, balc = () => false, wood = '#5a3a24', shop = '#3b4a3c', ground: G = 4.35, gw = 2.8, seed = 1, rows = 0 } = {}) {
  const W = plane(A, B), { L, P } = W, s = K.s, N = n || Math.max(1, Math.round((L - 0.4) / 3)), b = L / N, lo = low || col, J = rows || Math.max(1, Math.round((h - 1 - G) / 3.75)), sh = (h - 1 - G) / J, dark = '#8d8268', holes = [];
  // the ground floor
  for (let i = 0; i < N; i++) { const c = (i + 0.5) * b, kind = kinds[i] || 'win'; let w = Math.min(1.2, b - 0.5), y = 1.5, t = 3.7;
    if (kind === 'shop') { w = b - 0.62; y = 0.5; t = 3.45; } else if (kind === 'gate' || kind === 'open') { w = Math.min(gw, b - 0.4); y = 0; t = G - 0.6; } else if (kind === 'door') { w = 1.35; y = 0.02; t = 3.2; } const a = c - w / 2, e = c + w / 2; holes.push([a, e, y, t]);
    sheet(s, lo, W, i * b, a, 0, G); sheet(s, lo, W, e, (i + 1) * b, 0, G); if (y) sheet(s, lo, W, a, e, 0, y);
    if (kind === 'gate' || kind === 'open') { const r = w / 2, sp = t - 0.95; spandrel(s, lo, W, c, r, sp, G, 10, 0, 0.95); archring(s, trim, W, c, r, sp, 0.35, 0.24, 0.1, 12, 0.95); for (const [u0, u1] of [[a - 0.24, a], [e, e + 0.24]]) bump(s, trim, W, u0, u1, 0, sp, 0.1); bump(s, trim, W, c - 0.2, c + 0.2, t - 0.12, t + 0.42, 0.2);
      if (kind === 'gate') { s.quad(lo, P(a, 0, 0), P(a, 0, -0.35), P(a, sp, -0.35), P(a, sp, 0)).quad(lo, P(e, 0, -0.35), P(e, 0, 0), P(e, sp, 0), P(e, sp, -0.35)); sheet(K.p, wood, W, a, e, 0, 2.65, -0.33); sheet(K.g, '#2c2a26', W, a, e, 2.65, t, -0.34); bump(K.p, wood, W, a, e, 2.6, 2.75, -0.24, -0.33); for (const q of [-1, 1]) for (const [v0, v1] of [[0.25, 1.05], [1.2, 2.45]]) bump(K.p, '#6d4a30', W, c + q * w / 4 - w * 0.17, c + q * w / 4 + w * 0.17, v0, v1, -0.27, -0.33); bump(K.p, '#3a2416', W, c - 0.05, c + 0.05, 0, 2.6, -0.25, -0.33); bump(K.m, '#b89a55', W, c + 0.12, c + 0.17, 1.05, 1.3, -0.16, -0.27); for (const q of [-0.3, 0.3]) sheet(K.p, wood, W, c + q * w - 0.03, c + q * w + 0.03, 2.7, t - 0.1, -0.32); } }
    else { sheet(s, lo, W, a, e, t, G); reveal(s, lo, W, a, e, y, t, 0.24);
      if (kind === 'shop') { sheet(K.p, shop, W, a, e, y, t, -0.2); const d = i % 2 ? a + 1.05 : e - 1.05; for (const [u0, u1, v0] of i % 2 ? [[a + 0.1, d - 0.06, 0.75], [d + 0.06, e - 0.08, 0.95]] : [[a + 0.08, d - 0.06, 0.95], [d + 0.06, e - 0.1, 0.75]]) { sheet(K.g, '#3d3b34', W, u0, u1, v0, 2.7, -0.185); sheet(K.g, '#33342f', W, u0, u1, 2.82, t - 0.1, -0.185); } bump(s, '#8f887a', W, i % 2 ? a : d, i % 2 ? d : e, 0, 0.32, 0.36); bump(s, '#a19a8b', W, i % 2 ? a : d, i % 2 ? d : e, 0.32, 0.5, 0.05); }
      else if (kind === 'door') { sheet(K.p, wood, W, a, e, y, 2.5, -0.22); sheet(K.g, '#2c2a26', W, a, e, 2.55, t, -0.22); for (const q of [-1, 1]) bump(K.p, '#6d4a30', W, c + q * w / 4 - 0.22, c + q * w / 4 + 0.22, 0.3, 2.3, -0.17, -0.22); bump(s, '#a19a8b', W, a - 0.1, e + 0.1, 0, 0.16, 0.42); }
      else { casement(K, W, a, e, y, t, 0.2); bump(s, trim, W, a - 0.1, e + 0.1, y - 0.14, y, 0.12); bump(s, trim, W, c - 0.17, c + 0.17, t, t + 0.36, 0.1); if (w > 0.9) { sheet(K.g, '#1d2124', W, c - 0.45, c + 0.45, 0.22, 0.6, 0.085); for (const q of [-0.22, 0, 0.22]) sheet(K.m, '#3a3d3e', W, c + q - 0.015, c + q + 0.015, 0.22, 0.6, 0.1); } } } }
  let from = 0; const strip = (c, v0, v1, q) => { from = 0; for (const [a, e, y, t] of holes) { if (y < v1 && t > v0) { sheet(s, c, W, from, a - 0.02, v0, v1, q); from = e + 0.02; } } sheet(s, c, W, from, L, v0, v1, q); };
  from = 0; for (const [a, e, y] of [...holes, [L, L, 0]]) { if (y < 0.75) { if (a - from > 0.3) bump(s, dark, W, from, a - (y ? 0 : 0.25), 0, 0.72, 0.07); from = e + (y ? 0 : 0.25); } } if (style !== 3) for (let v = 1.15; v < G - 0.5; v += 0.62) strip(dark, v, v + 0.045, 0.006); bump(s, trim, W, -0.02, L + 0.02, G - 0.28, G, 0.16);
  // the floors above
  for (let j = 0; j < J; j++) { const y0 = G + j * sh, best = j === (J > 3 ? 1 : 0), top = j === J - 1, w = Math.min(1.12, b - 0.55); let at = 0; const t = y0 + Math.min(sh - 0.62, best ? 2.95 : 2.78);
    for (let i = 0; i < N; i++) { const c = (i + 0.5) * b, a = c - w / 2, e = c + w / 2, bal = b > 2 && balc(i, j), y = y0 + (bal ? 0.12 : 0.72); sheet(s, col, W, at, a, y0, y0 + sh); at = e; sheet(s, col, W, a, e, y0, y); sheet(s, col, W, a, e, t, y0 + sh); reveal(s, trim, W, a, e, y, t, 0.2, false); casement(K, W, a, e, y, t, 0.17, { door: bal, cross: 0.7 });
      for (const [u0, u1] of [[a - 0.17, a], [e, e + 0.17]]) bump(s, trim, W, u0, u1, y, t, 0.06, 0, j < 2, false, false); if (!bal) bump(s, trim, W, a - 0.24, e + 0.24, y - 0.16, y, 0.16, 0, j < 2, j < 1);
      const kind = top ? 3 : style === 0 ? (best ? 0 : 2) : style === 1 ? (best ? 1 : j ? 2 : 0) : style === 2 ? (i % 2 ? 0 : 1) : 2; bump(s, trim, W, a - 0.2, e + 0.2, t, t + (kind === 3 ? 0.14 : 0.26), kind === 3 ? 0.08 : 0.07, 0, false, false, kind === 3); if (kind < 3) bump(s, trim, W, a - 0.32, e + 0.32, t + 0.26, t + 0.38, 0.26, 0, j < 2, kind === 2 && !j);
      if (kind === 0 && t + 0.86 < y0 + sh) { const v = t + 0.38, k = t + 0.84; s.tri(trim, P(a - 0.32, v, 0.2), P(e + 0.32, v, 0.2), P(c, k, 0.2)).quad(trim, P(a - 0.32, v, 0.26), P(c, k, 0.26), P(c, k, 0), P(a - 0.32, v, 0)).quad(trim, P(c, k, 0.26), P(e + 0.32, v, 0.26), P(e + 0.32, v, 0), P(c, k, 0)); }
      if (kind === 1 && t + 0.8 < y0 + sh) for (let q = 0; q < 4; q++) { const f = z => [c + (z / 2 - 1) * (w / 2 + 0.32), t + 0.38 + 0.4 * (1 - (z / 2 - 1) ** 2)], [x0, v0] = f(q), [x1, v1] = f(q + 1); s.quad(trim, P(x0, t + 0.38, 0.2), P(x1, t + 0.38, 0.2), P(x1, v1, 0.2), P(x0, v0, 0.2)).quad(trim, P(x0, v0, 0.26), P(x1, v1, 0.26), P(x1, v1, 0), P(x0, v0, 0)); }
      if (bal) { const u0 = c - Math.min(1.35, b / 2 - 0.12), u1 = c + Math.min(1.35, b / 2 - 0.12); bump(s, trim, W, u0, u1, y0 - 0.06, y0 + 0.1, 0.98); for (const q of [u0 + 0.25, u1 - 0.45]) bump(s, trim, W, q, q + 0.2, y0 - 0.42, y0 - 0.06, 0.42); railing(K, W, u0 + 0.03, u1 - 0.03, y0 + 0.1, 0.93); if (rnd(i, j, seed) > 0.5) { bump(K.p, '#8a5a3a', W, c - 0.7, c + 0.5, y0 + 0.72, y0 + 0.92, 1.1, 0.95, false, false); const C = ['#c43a48', '#e2a83a', '#d96a8a', '#e8e2d4'][(i + j) % 4], P0 = W.P; for (let q = 0; q < 4; q++) K.p.tri(q % 2 ? C : '#5a8a3e', P0(c - 0.72 + q * 0.3, y0 + 0.9, 1.08), P0(c - 0.4 + q * 0.3, y0 + 0.9, 1.1), P0(c - 0.56 + q * 0.3, y0 + 1.2, 1.04)).tri('#4d7a36', P0(c - 0.6 + q * 0.3, y0 + 0.9, 1.02), P0(c - 0.25 + q * 0.3, y0 + 0.9, 1.02), P0(c - 0.42 + q * 0.3, y0 + 1.14, 1.0)); } }
    } sheet(s, col, W, at, L, y0, y0 + sh); if (j) bump(s, trim, W, 0, L, y0 - 0.02, y0 + 0.13, 0.07, 0, false);
  }
  // frieze, brackets, cornice
  const y = h - 1; sheet(s, col, W, 0, L, y, h - 0.35); bump(s, trim, W, 0, L, y - 0.02, y + 0.1, 0.08, 0, false); const m = Math.max(1, Math.round(L / 1.5)); for (let i = 0; i < m; i++) { const c = (i + 0.5) * L / m; bump(s, trim, W, c - 0.13, c + 0.13, h - 0.72, h - 0.35, 0.42, 0, true, false); } bump(s, trim, W, -0.12, L + 0.12, h - 0.35, h - 0.16, 0.55); bump(s, trim, W, -0.2, L + 0.2, h - 0.16, h, 0.68);
  return { W, b, N };
}
/** The side to the yard: plaster, plain windows that lie on it. holes: [u0, u1, v1] doors that stay open. */
export function yardside(K, A, B, { h, y0 = 0, col = '#c9bfa6', pitch = 4.4, sh = 3.6, from = 1.1, w = 1, wh = 1.75, holes = [], kit = 's', off = 0, dark = null } = {}) {
  const W = plane(A, B), k = K[kit], L = W.L; let at = 0; for (const [u0, u1, v1] of [...holes].sort((a, b) => a[0] - b[0])) { sheet(k, col, W, at, u0, y0, h); sheet(k, col, W, u0, u1, v1, h); at = u1; } sheet(k, col, W, at, L, y0, h); if (L < 1.6 || h - y0 < 3) return W;
  if (y0 < 0.5) { at = 0; for (const [u0, u1] of [...holes, [L, L]]) { sheet(k, '#8b8372', W, at, u0, 0, 0.55, 0.02); at = u1; } } const n = Math.max(1, Math.round(L / pitch)); for (let y = from; y + wh < h - 0.3; y += sh) { if (y < y0) continue; for (let i = 0; i < n; i++) { const c = (i + 0.5) * L / n + off; if (holes.some(q => y < q[2] && c + w > q[0] && c - w < q[1])) continue; if (dark?.(c, y)) continue; sheet(K.p, '#e4dfd2', W, c - w / 2, c + w / 2, y, y + wh, 0.02); sheet(K.g, '#28313a', W, c - w / 2 + 0.07, c + w / 2 - 0.07, y + 0.07, y + wh - 0.07, 0.035); } } return W;
}
/** Roof faces of the survey: [kind, x, z, y, …] in decimetres. */
export function roofs(k, list, X, Z, { roof = '#6a5a52', gable = '#c2b69c', skip = () => false, O = [-6100, 1600] } = {}) {
  for (const [f, ...r] of list) { const p = []; for (let i = 0; i < r.length; i += 3) p.push([r[i] / 10 + O[0] - X, r[i + 2] / 10, r[i + 1] / 10 + O[1] - Z]); if (p.length < 3 || skip(f, p)) continue; let nx = 0, ny = 0, nz = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }); const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), flat = ay > ax && ay > az ? q => [q[0], q[2]] : ax > az ? q => [q[1], q[2]] : q => [q[0], q[1]];
    const c = f === 0 ? roof : gable; for (const [a, b, e] of THREE.ShapeUtils.triangulateShape(p.map(q => new THREE.Vector2(...flat(q))), [])) { const A = p[a], B = p[b], C = p[e], up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (f === 0) up > 0 ? k.tri(c, A, B, C) : k.tri(c, A, C, B); else k.tri(c, A, B, C).tri(c, A, C, B); } }
}
/** A shrub: a dark round heart and a skin of small leaves around it, flat by `f`. */
export const bush = (k, col, x, y, z, r, seed = 0, f = 1, n = Math.round(26 + r * 110)) => { k.add(new THREE.IcosahedronGeometry(r * 0.8, 1).scale(1, f, 1), new THREE.Color(col).multiplyScalar(0.62), x, y + r * f * 0.7, z); const q = new Float32Array(n * 9), N = new Float32Array(n * 9), s = 0.07 + r * 0.13; for (let i = 0; i < n; i++) { const a = i * 2.4 + rnd(i, seed) * 0.9, v = 1 - 1.75 * ((i + 0.5) / n), h = Math.sqrt(Math.max(0, 1 - v * v)), R = r * (0.86 + 0.24 * rnd(seed, i)), nx = Math.cos(a) * h, nz = Math.sin(a) * h, t = rnd(i, seed, 2) * TAU, c = [nx * R, v * R * f, nz * R]; for (let e = 0; e < 3; e++) { const w = t - e * 2.09, o = Math.cos(w) * s, u = Math.sin(w) * s; q.set([c[0] - nz * o - nx * v * u + nx * 0.03, c[1] + h * u, c[2] + nx * o - nz * v * u + nz * 0.03], i * 9 + e * 3); N.set([nx * 0.8, v * 0.7 + 0.45, nz * 0.8], i * 9 + e * 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return k.add(g, col, x, y + r * f * 0.7, z); };
export const drop = g => { g?.removeFromParent(); g?.traverse(o => { if (!o.isMesh) return; o.geometry?.dispose(); if (!o.material?.userData?.shared) { o.material?.map?.dispose(); o.material?.dispose?.(); } }); };

// ── Sounds: worked out, nothing is downloaded ──
const noise = c => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }; let buf = null;
const puff = (f, q, t, v, at = 0, type = 'bandpass') => { const c = Ambience.ctx; if (!c) return; buf ||= noise(c); const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), T = c.currentTime + at; s.buffer = buf; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, T + t); s.connect(l).connect(g).connect(Ambience.master); s.start(T, (at * 7) % 0.7); s.stop(T + t + 0.05); };
const tone = (f, t, v, at = 0, type = 'sine', to = f) => { const c = Ambience.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, T + t); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, T + t); o.connect(g).connect(Ambience.master); o.start(T); o.stop(T + t + 0.05); };
export const Snd = {
  puff, tone,
  step(i = 0, wood = false) { puff(wood ? 190 + i % 3 * 25 : 420 + i % 4 * 60, 1.2, 0.11, wood ? 0.3 : 0.16); if (wood) tone(92 + i % 2 * 9, 0.09, 0.08, 0, 'triangle'); if (wood && i % 9 === 4) tone(410, 0.28, 0.012, 0.02, 'sawtooth', 520); },
  door() { puff(300, 0.8, 0.3, 0.2); tone(150, 0.22, 0.1, 0.12, 'triangle', 80); }, knock() { for (const t of [0, 0.17]) puff(240, 3, 0.09, 0.4, t); }, bell() { tone(1320, 0.7, 0.05); tone(1980, 0.5, 0.02, 0.01); tone(1320, 0.8, 0.05, 0.28); },
  wood() { puff(260, 2, 0.12, 0.45); tone(130, 0.14, 0.12, 0.02, 'triangle', 95); }, click() { puff(2600, 4, 0.03, 0.16); }, till() { tone(1560, 0.16, 0.04); tone(2080, 0.28, 0.04, 0.09); }, clink() { tone(2350, 0.5, 0.035); tone(3120, 0.35, 0.02, 0.03); },
  water(t = 0.7) { puff(900, 0.7, t, 0.13); puff(2300, 1.2, t * 0.8, 0.06, 0.05); }, creak() { tone(310, 0.42, 0.03, 0, 'sawtooth', 230); puff(700, 5, 0.3, 0.05); }, crackle() { for (let i = 0; i < 7; i++) puff(3200, 3, 0.02, 0.05, i * 0.09 + (i % 3) * 0.03); },
};

/** Outline in the order plane() wants: walking along it the outside lies to the right of the heart. */
export const out = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s > 0 ? [...P].reverse() : [...P]; };
/** Flat roof (or floor) on an outline [[x, z], …], with holes. */
export const cap = (k, col, P, y, holes = [], down = false) => { const V = p => new THREE.Vector2(p[0], p[1]), all = [...P, ...holes.flat()]; for (const t of THREE.ShapeUtils.triangulateShape(P.map(V), holes.map(h => h.map(V)))) { const [a, b, c] = t.map(i => all[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0, L = [a, b, c].map(p => [p[0], y, p[1]]); up !== down ? k.tri(col, ...L) : k.tri(col, L[0], L[2], L[1]); } };
