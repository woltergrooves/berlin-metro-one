// Berlin Life — marzahn/lib: small tools of this district. The game draws everything on a flat map and lifts every corner by the height of the ground below it
// (CityHeights.js). Good for streets, wrong for a rope and for a level floor on a hill. Two answers:
//   level(group, mark)   for what stands still: every corner gets back what its own ground differs from the ground at the mark
//   rigid(material)      for what moves: the whole model is lifted by the ground below its middle
import { M, THREE } from '../kit.js';
import { ground } from './data.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const pick = (L, n) => L[((Math.floor(n) % L.length) + L.length) % L.length];
/** yaw of a model whose local x axis has to point along (dx, dz). */
export const along = (dx, dz) => Math.atan2(-dz, dx);
/** yaw of eyes that look along (dx, dz). */
export const looking = (dx, dz) => Math.atan2(-dx, -dz);
export const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Local place of a mark → city metres. */
export const world = (m, x, z) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0); return [m.x + x * c + z * s, m.z - x * s + z * c]; };

const v = new THREE.Vector3();
/** y in the group means: above `base` (metres above the sea; the ground at the mark when left out). */
export function level(g, m, base = ground(m.x, m.z)) {
  g.traverse(o => { if (!o.isMesh || !o.geometry || o.userData.leveled) return; o.userData.leveled = true; o.updateMatrix(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); const [x, z] = world(m, v.x, v.z); p.setY(i, p.getY(i) + base - ground(x, z)); } p.needsUpdate = true; o.geometry.computeBoundingSphere(); }); return g;
}
const cache = {}, ANCHOR = 'vec2 cityA = ( modelMatrix *\n#ifdef USE_INSTANCING\n instanceMatrix *\n#endif\n vec4( 0., 0., 0., 1. ) ).xz;\n', fix = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', ANCHOR + THREE.ShaderChunk.project_vertex.replace('( modelMatrix * mvPosition ).xz', 'cityA')); };
export function rigid(name) { return (cache[name] ||= (() => { const b = M[name](), m = b.clone(), key = b.customProgramCacheKey?.() || name; m.userData = { ...b.userData }; const own = Object.hasOwn(b, 'onBeforeCompile') ? b.onBeforeCompile : null; m.onBeforeCompile = (s, r) => { own?.call(m, s, r); fix(s); }; m.customProgramCacheKey = () => 'mz-rigid-' + name + key; m.name = 'Marzahn_rigid_' + name; return m; })()); }
export const rigidShadow = () => (cache.shadow ||= (() => { const m = new THREE.MeshDepthMaterial(); m.onBeforeCompile = fix; m.customProgramCacheKey = () => 'mz-rigid-depth'; return m; })());
/** Own material for this district, shared, never thrown away. */
export const mat = (name, make) => (cache['own-' + name] ||= (() => { const m = make(); m.name = 'Marzahn_' + name; m.userData = { ...m.userData, outdoor: true, shared: true }; return m; })());
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const texture = (c, repeat = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** Length along a line [[x, z], …] and the place at s metres: { x, z, dx, dz }. */
export function path(P) {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1];
  return { P, S, L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz) || 1; return { x: P[i - 1][0] + dx * k, z: P[i - 1][1] + dz * k, dx: dx / d, dz: dz / d, i, k }; } };
}
/** The nearest place on a line: { d, x, z, s }. */
export function nearest(P, x, z) { let b = { d: 1e9 }, s = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, l = dx * dx + dz * dz || 1, k = clamp(((x - ax) * dx + (z - az) * dz) / l), X = ax + dx * k, Z = az + dz * k, d = Math.hypot(X - x, Z - z), n = Math.sqrt(l); if (d < b.d) b = { d, x: X, z: Z, s: s + n * k }; s += n; } return b; }
export { THREE };
