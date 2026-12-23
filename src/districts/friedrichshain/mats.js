// Berlin Life — Friedrichshain: materials and shapes that only this district needs (brick, concrete, planks, spray paint; pointed arches; flat skins).
import { Build, THREE } from '../kit.js';
import { surface } from '../../state/Surface.js';

const PI = Math.PI, cache = {};
/** 0 by day, 1 at night: set once a frame by live.js; walls with floodlights on them follow. */
export const NIGHT = { value: 0 };
const make = (k, kind, o = {}, over = {}, lit = 0) => (cache[k] ||= (() => { const q = new THREE.MeshStandardMaterial({ name: 'Fhain_' + k, vertexColors: true, roughness: 0.9, ...o }); if (lit) { q.onBeforeCompile = s => { s.uniforms.fhNight = NIGHT; s.vertexShader = 'varying vec3 fhW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfhW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float fhNight; varying vec3 fhW;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * fhNight * ${lit.toFixed(2)} * mix(1., .35, smoothstep(0., 34., fhW.y));`); }; q.customProgramCacheKey = () => 'fhain-lit' + lit; } const m = surface(q, kind, over); m.userData.outdoor = m.userData.shared = true; return m; })());
export const F = {
  brick: () => make('brick', 'brick', {}, { dirt: 0.12 }), litBrick: () => make('litBrick', 'brick', {}, { dirt: 0.12 }, 0.5), concrete: () => make('concrete', 'concrete', { roughness: 0.86 }, { c: 1.2 }), planks: () => make('planks', 'planks', { roughness: 0.75 }), steel: () => make('steel', 'paint', { roughness: 0.5, metalness: 0.35 }),
  /** Brick you only see from the front: what stands behind it looks out through it. */
  skin: () => make('skin', 'brick', {}, { dirt: 0.1 }, 0.4),
};
/** Pointed arch (or a round one when rise = w / 2): outline of the opening from the left foot over the top to the right foot. */
export function lancet(w, y0, spring, rise, n = 8) {
  const r = w / 2, R = (r * r + rise * rise) / (2 * r), a1 = Math.asin(Math.min(1, rise / R)), P = [[-r, y0], [-r, spring]]; for (let i = 1; i <= n; i++) { const a = a1 * i / n; P.push([R - r - R * Math.cos(a), spring + R * Math.sin(a)]); }
  for (let i = P.length - 2; i >= 0; i--) P.push([-P[i][0], P[i][1]]); return P;
}
/** Flat segment arch: spring at y0, crown at y1. */
export function segment(w, y0, y1, n = 16) { const r = w / 2, h = y1 - y0, R = (r * r + h * h) / (2 * h), P = []; for (let i = 0; i <= n; i++) { const x = -r + w * i / n; P.push([x, y1 - R + Math.sqrt(R * R - x * x)]); } return P; }
const shape = (pts, holes) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p)))); return s; };
export const moved = (P, dx, dy = 0) => P.map(([x, y]) => [x + dx, y + dy]);
export class Works extends Build {
  /** A standing wall with openings, d thick (front at z + d); outline and holes in [x, y]. */
  wall(col, pts, holes, d, x = 0, y = 0, z = 0, ry = 0) { return this.add(new THREE.ExtrudeGeometry(shape(pts, holes), { depth: d, bevelEnabled: false }), col, x, y, z, ry); }
  /** One flat face looking to +z (ry turns it); nothing to be seen from behind. */
  face(col, pts, holes = [], x = 0, y = 0, z = 0, ry = 0) { return this.add(new THREE.ShapeGeometry(shape(pts, holes)), col, x, y, z, ry); }
  /** A band round an opening, t wide, d thick. */
  band(col, P, t, d, x, y, z, ry = 0) { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], L = Math.hypot(c - a, e - b); if (L < 1e-3) continue; const g = new THREE.BoxGeometry(t, L + t * 0.35, d).translate(-t / 2, 0, d / 2).rotateZ(Math.atan2(e - b, c - a) - PI / 2).translate((a + c) / 2, (b + e) / 2, 0); this.add(g, col, x, y, z, ry); } return this; }
  /** Triangles by hand: [[x, y, z] × 3, …] */
  tris(col, T) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.flat(), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(T.length * 2), 2)); return this.add(g, col); }
}
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
/** City metres → local axes of something that stands at (x, z) with this yaw, and back. */
export const local = (m, X, Z) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0), a = X - m.x, b = Z - m.z; return [a * c - b * s, a * s + b * c]; };
export const city = (m, u, v) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0); return [m.x + u * c + v * s, m.z - u * s + v * c]; };
