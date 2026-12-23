// Berlin Life — outer/lib: tools of this district: flat faces by hand (Raw), own materials with floodlight, pictures on one sheet, a crowd far away.
import * as THREE from 'three';

export const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
/** A row of numbers that belongs to one seed. */
export const dice = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
/** Shared by all shaders of the district: floodlight 0–1, time, beat, joy 0–1 (arms up), and the wave that runs round the ground. */
export const LIGHT = { value: 0 }, TIME = { value: 0 }, BEAT = { value: 0 }, JOY = { value: 0 }, WAVE = { value: -99 };

const cache = {};
/** Own material, shared and never thrown away. flood = how much floodlight reaches it. */
export function mat(name, o = {}, { flood = 0, basic = false, vertex = '' } = {}) {
  return (cache[name] ||= (() => {
    const m = new (basic ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial)({ name: 'Outer_' + name, vertexColors: true, ...(basic ? {} : { roughness: 0.85 }), ...o }); m.userData = { outdoor: true, shared: true };
    if (flood || vertex) { m.onBeforeCompile = s => { Object.assign(s.uniforms, { ouL: LIGHT, ouT: TIME, ouB: BEAT, ouJ: JOY, ouW: WAVE }); if (vertex) s.vertexShader = 'uniform float ouT, ouB, ouJ, ouW; attribute vec4 who;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertex); if (flood) s.fragmentShader = 'uniform float ouL;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.95, 1., 1.06) * ouL * ${flood.toFixed(2)};`); }; m.customProgramCacheKey = () => 'outer-' + name; }
    return m;
  })());
}
const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
/** Faces one by one: q.quad(a, b, c, d, colour), corners counter-clockwise as seen from the front. */
export class Raw {
  constructor() { this.p = []; this.c = []; this.u = null; this.w = null; }
  tri(a, b, c, col) { this.p.push(...a, ...b, ...c); const k = rgb(col); this.c.push(...k, ...k, ...k); return this; }
  quad(a, b, c, d, col) { this.p.push(...a, ...b, ...c, ...a, ...c, ...d); const k = rgb(col); for (let i = 0; i < 6; i++) this.c.push(...k); return this; }
  /** A picture from a sheet: r = [u0, v0, u1, v1]. */
  uv(r) { const [a, b, c, d] = r; (this.u ||= []).push(a, b, c, b, c, d, a, b, c, d, a, d); return this; }
  /** Six faces between a bottom and a top outline of four corners each (both counter-clockwise from above). */
  hexa(B, T, col, top = col) { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(B[i], B[j], T[j], T[i], col); } return this.quad(T[0], T[1], T[2], T[3], top).quad(B[3], B[2], B[1], B[0], col); }
  mesh(m, shadow = true) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); if (this.u) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2)); if (this.w) g.setAttribute('who', new THREE.BufferAttribute(new Float32Array(this.w), 4)); g.computeVertexNormals(); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = shadow; return o; }
}
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const texture = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ── A full stand far away: everybody is four triangles, but they jump, clap and make waves ──
const PEOPLE = `{ float up = who.x, ph = who.y * 6.283, on = step(who.z, .35 + ouJ), jump = abs(sin(ouT * (6. + 2. * who.y) + ph)) * .42 * ouJ, bob = max(0., sin(ouB * 3.1416 + ph * .12)) * .16 * step(.5, who.w) * step(who.z, .8);
  float dw = abs(mod(ouW - atan(position.z, position.x) + 9.4248, 6.2832) - 3.1416); float wv = ouW > -50. ? smoothstep(.42, 0., dw) * .7 : 0.; transformed.y += (jump * on + bob + wv) * (.35 + up * .65); }`;
/** L = [[x, y, z, yaw, colour, seed, fan 0|1], …] in the axes of the group. */
export function farCrowd(L) {
  const q = new Raw(); q.w = []; const SKIN = ['#d9a883', '#c98f69', '#e6bd9b', '#8a5a3c'], HAIR = ['#2a2018', '#5a4028', '#8a6a3a', '#1a1614', '#a8a29a'];
  for (const [x, y, z, a, col, s, fan] of L) { const c = Math.cos(a), n = Math.sin(a), P = (u, v, w = 0) => [x + u * c + w * n, y + v, z - u * n + w * c], r1 = rnd(s, 1), r2 = rnd(s, 2), r3 = rnd(s, 3); q.quad(P(-0.24, 0), P(0.24, 0), P(0.2, 0.92), P(-0.2, 0.92), col); q.tri(P(-0.12, 0.9, 0.02), P(0.12, 0.9, 0.02), P(0, 1.26, 0.02), r3 < 0.35 ? HAIR[Math.floor(r1 * 5)] : SKIN[Math.floor(r2 * 4)]); if (fan) q.quad(P(-0.21, 0.76, 0.03), P(0.21, 0.76, 0.03), P(0.19, 0.9, 0.03), P(-0.19, 0.9, 0.03), fan); const n0 = fan ? 15 : 9, U = [0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]; for (let i = 0; i < n0; i++) q.w.push(U[i], r1, r2, fan ? 1 : 0); }
  const m = q.mesh(mat('crowd', { side: THREE.DoubleSide, roughness: 0.95 }, { flood: 0.42, vertex: PEOPLE }), false); m.frustumCulled = false; return m;
}
export { THREE };
