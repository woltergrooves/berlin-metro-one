// Berlin Life — Track (22 Dec 2026): real permanent way for every line: ballast between the sleepers, rails with a proper profile,
// fastenings, and the covered conductor rail. One builder for the stations (StationKit), the U2 / U8 tunnels and the newer lines (LineWorld).
import * as THREE from 'three';
import { surface } from './Surface.js';
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';

let M = null;
export function trackMaterials() {
  if (M) return M; const std = (name, color, o, kind, over) => { const m = new THREE.MeshStandardMaterial({ name, color, metalness: 0, roughness: 0.95, ...o }); if (kind) surface(m, kind, over); m.userData.outdoor = true; return m; };
  return (M = {
    ballast: std('Track_Ballast', '#6d655c', {}, 'ballast'), sleeper: std('Track_Sleeper', '#8b857b', { roughness: 0.9 }, 'concrete', { tile: 1.3, dirt: 0 }), wall: std('Track_Wall', '#77736b', {}, 'concrete'),
    rail: std('Track_Rail', '#5b4a3d', { roughness: 0.55, metalness: 0.55 }), top: std('Track_RailTop', '#c9ced2', { roughness: 0.22, metalness: 0.95 }), cover: std('Track_Cover', '#c9a43a', { roughness: 0.6 }, 'paint', { dirt: 0 }), dark: std('Track_Fix', '#2b2927', { roughness: 0.6, metalness: 0.5 }),
  });
}
const strip = (pts, len) => {   // closed outline [z, y] pulled along x
  const P = [], N = [], U = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], dz = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dz, dy) || 1, n = [0, -dz / L, dy / L], h = len / 2; if (a[2]) continue;
    const q = [[-h, a[1], a[0]], [h, a[1], a[0]], [h, b[1], b[0]], [-h, b[1], b[0]]]; for (const k of [0, 2, 1, 0, 3, 2]) { P.push(...q[k]); N.push(0, -n[1], -n[2]); U.push(q[k][0], q[k][1]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
};
const RAIL = [[-0.07, 0], [-0.07, 0.015], [-0.012, 0.035], [-0.012, 0.105], [-0.036, 0.118], [-0.036, 0.148], [0.036, 0.148], [0.036, 0.118], [0.012, 0.105], [0.012, 0.035], [0.07, 0.015], [0.07, 0]];
const orient = g => { const p = g.attributes.position, n = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t = new THREE.Vector3(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); t.copy(b).sub(a).cross(c.sub(a)); if (t.x * n.getX(i) + t.y * n.getY(i) + t.z * n.getZ(i) < 0) for (let k = 0; k < 3; k++) n.setXYZ(i + k, -n.getX(i + k), -n.getY(i + k), -n.getZ(i + k)); } return g; };
const outward = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s > 0 ? [...pts].reverse() : pts; };   // strip() winds inwards for counter-clockwise outlines
export const profile = (pts, len) => orient(strip(outward(pts), len));
/** The parts of one track along x, centred on (0, 0) with the top of the rail at y = 0. third = side of the conductor rail (+1, −1 or 0). */
export function trackParts(len, { width = 4, third = 1, gauge = 0.7175, slab = 0.62 } = {}) {
  const m = trackMaterials(), out = [], w = width / 2, add = (mat, g) => out.push([mat, g]);
  // Ballast: a gentle crown, a little lower between the rails so the sleepers stand free.
  add(m.ballast, profile([[-w, -0.34], [-1.75, -0.225], [-0.9, -0.215], [-0.45, -0.235], [0.45, -0.235], [0.9, -0.215], [1.75, -0.225], [w, -0.34], [w, -slab], [-w, -slab]], len));
  for (const s of [-1, 1]) { add(m.rail, profile(RAIL.map(([z, y]) => [z + s * gauge, y - 0.15]), len)); add(m.top, new THREE.PlaneGeometry(len, 0.05).rotateX(-Math.PI / 2).translate(0, 0.0005, s * gauge)); }
  if (third) { const z = third * (gauge + 0.62); add(m.rail, new THREE.BoxGeometry(len, 0.08, 0.07).translate(0, 0.0, z)); add(m.cover, new THREE.BoxGeometry(len, 0.03, 0.2).translate(0, 0.09, z)); add(m.cover, new THREE.BoxGeometry(len, 0.13, 0.025).translate(0, 0.035, z + third * 0.095)); }
  return out;
}
let SL = null, FX = null;
export function sleeperGeometry() { if (!SL) { SL = profile([[-0.13, -0.34], [-0.13, -0.19], [-0.1, -0.16], [0.1, -0.16], [0.13, -0.19], [0.13, -0.34]], 2.4).rotateY(Math.PI / 2); } return SL; }
function fixGeometry() { if (!FX) { const P = [], N = [], U = []; for (const z of [-0.83, -0.605, 0.605, 0.83]) { const b = new THREE.BoxGeometry(0.13, 0.045, 0.09).translate(0, -0.135, z).toNonIndexed(); P.push(...b.attributes.position.array); N.push(...b.attributes.normal.array); U.push(...b.attributes.uv.array); } FX = new THREE.BufferGeometry(); FX.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); FX.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); FX.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); } return FX; }
/** Ready-made track as a group: axis x (rotate the group for U2), rail top at y. walls = [z, z] side walls of the trough up to height `wallTop`. */
export function buildTrack(len, opts = {}) {
  const m = trackMaterials(), g = new THREE.Group(); g.name = 'Prop_Track'; const own = [];
  for (const [mat, geo] of trackParts(len, opts)) { const q = new THREE.Mesh(geo, mat); q.receiveShadow = true; q.name = 'Prop_' + mat.name; g.add(q); own.push(geo); }
  for (const z of opts.walls || []) { const h = opts.wallTop + 0.62, geo = new THREE.BoxGeometry(len, h, 0.16); geo.translate(0, -0.62 + h / 2, z); own.push(geo); g.add(new THREE.Mesh(geo, m.wall)); }
  const step = opts.step || 0.68, n = Math.floor(len / step), M4 = new THREE.Matrix4();
  for (const [geo, mat] of [[sleeperGeometry(), m.sleeper], [fixGeometry(), m.dark]]) { const im = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) im.setMatrixAt(i, M4.makeTranslation(-len / 2 + (i + 0.5) * len / n, 0, 0)); im.computeBoundingSphere(); im.name = 'Prop_' + mat.name; im.receiveShadow = true; g.add(im); }
  g.userData.dispose = () => { for (const x of own) x.dispose(); g.traverse(o => o.isInstancedMesh && o.dispose()); }; return g;
}
/**
 * Several stretches of track as one group with one mesh per material, however many there are: a station or a tunnel with both its tracks costs what one track did.
 * list = [{ len, at: [x, y, z], turn (around the upright axis), …the options of trackParts, walls, wallTop, step }]
 */
export function buildTracks(list) {
  const m = trackMaterials(), by = new Map(), ties = [], group = new THREE.Group(), own = [], T = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0); group.name = 'Prop_Track';
  const put = (mat, geo) => { const g = geo.index ? geo.toNonIndexed() : geo; if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g.applyMatrix4(T)); };
  for (const { len, at, turn = 0, walls = [], wallTop = 0, step = 0.68, ...opts } of list) {
    T.compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromAxisAngle(up, turn), one); for (const [mat, geo] of trackParts(len, opts)) put(mat, geo);
    for (const z of walls) { const h = wallTop + 0.62; put(m.wall, new THREE.BoxGeometry(len, h, 0.16).translate(0, -0.62 + h / 2, z)); }
    for (let i = 0, n = Math.floor(len / step); i < n; i++) ties.push(new THREE.Matrix4().makeTranslation(-len / 2 + (i + 0.5) * len / n, 0, 0).premultiply(T));
  }
  for (const [mat, geos] of by) { const geo = mergeGeometries(geos, false), q = new THREE.Mesh(geo, mat); q.receiveShadow = true; q.name = 'Prop_' + mat.name; group.add(q); own.push(geo); }
  for (const [geo, mat] of [[sleeperGeometry(), m.sleeper], [fixGeometry(), m.dark]]) { const im = new THREE.InstancedMesh(geo, mat, ties.length); ties.forEach((t, i) => im.setMatrixAt(i, t)); im.computeBoundingSphere(); im.name = 'Prop_' + mat.name; im.receiveShadow = true; group.add(im); }
  group.userData.dispose = () => { for (const g of own) g.dispose(); group.traverse(o => o.isInstancedMesh && o.dispose()); }; return group;
}
