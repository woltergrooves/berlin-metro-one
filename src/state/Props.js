// Berlin Life — Props (22 Dec 2026): the library of real 3D objects (benches, machines, bikes, cars, lamps …).
// Made from CC0 / CC-BY models by tools/props (credits: docs/CREDITS-3D.md). Four small files, loaded when first asked for:
//   station · street · cars · shop
// Props.scatter(parent, 'bench_slat', [[x, y, z, yaw, scale?, colour?], …]) → a group that fills itself when the file is there.
// All copies of one object are drawn at once (InstancedMesh per material). Group names start with 'Prop_' so BlenderStationsV1 keeps them.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { handed, texturesOf } from './Weight.js';
import { coat } from './Coat.js';

const SET = {
  station: 'bench_slat bench_row ticket snack bin hose camera signal bottles bottles2 extinguisher',
  street: 'bench_city shelter bike bike_old scooter stand wheelie dumpster post cabinet light_car light_ped lamp lamp_old hydrant phone cafe parasol planter trashbag carton manhole monobloc aircon ubahn',
  cars: 'car_hatch car_sedan car_wagon car_van car_old car_suv bus car_hatch_lo car_sedan_lo car_wagon_lo car_van_lo car_old_lo car_suv_lo bus_lo',
  shop: 'crate fridge doner goods counter',
};
const setOf = {}; for (const [s, l] of Object.entries(SET)) for (const n of l.split(' ')) setOf[n] = s;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const files = new Map(), items = new Map(), status = { sets: [], groups: 0, errors: [] };
const COLOR = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

/** 'Paint' takes the colour of the instance, but only where the paint is light and grey: tyres, lamps and stickers stay as they are. */
function paintShader(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#ifdef USE_COLOR
    { vec3 c0 = diffuseColor.rgb; float hi = max(c0.r, max(c0.g, c0.b)), lo = min(c0.r, min(c0.g, c0.b)); float k = smoothstep(0.16, 0.42, hi) * (1.0 - smoothstep(0.12, 0.3, (hi - lo) / max(hi, 0.02)));
      diffuseColor.rgb = mix(c0, c0 * vColor.rgb, k); }
    #endif`); };
  m.customProgramCacheKey = () => 'berlin-paint';
}
function dress(m, item) {
  m.userData.outdoor = true;   // MaterialBase: hands off
  if (m.name === 'Paint') { paintShader(m); if (setOf[item] === 'cars') { m.roughness = 0.3; m.metalness = 0.15; m.envMapIntensity = 1.35; m.roughnessMap = m.metalnessMap = null; coat(m); } }
  if (setOf[item] === 'cars' && m.name === 'Tex') m.color.setScalar(0.78);
  if (/^car_wagon/.test(item)) m.side = THREE.DoubleSide;   // rear bumper, lamps and grille were built inside out
  if (item === 'ubahn') { m.roughness = 0.3; m.metalness = 0.1; if (m.map) { m.map.magFilter = m.map.minFilter = THREE.NearestFilter; m.map.generateMipmaps = false; } }
  if (item === 'snack') m.side = THREE.DoubleSide;
  if (m.name === 'Glass') { m.transparent = false; m.opacity = 1; m.envMapIntensity = 1.6; if (item === 'shelter' || item === 'snack') { m.transparent = true; m.opacity = item === 'snack' ? 0.12 : 0.28; m.color.set('#b9cdd4'); m.depthWrite = false; } }
  for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 4;
  return m;
}
export function loadSet(set) {
  if (!files.has(set)) files.set(set, loader.loadAsync(new URL(`/assets/props/${set}.glb`, location.href).href).then(g => {
    const seen = new Map(); g.scene.updateMatrixWorld(true);
    for (const n of g.scene.children) {
      const parts = [], box = new THREE.Box3(); n.traverse(o => { if (!o.isMesh) return; let mat = seen.get(o.material); if (!mat) seen.set(o.material, mat = dress(o.material, n.name)); o.geometry.computeBoundingBox(); parts.push({ geo: o.geometry, mat, at: o.matrixWorld.clone() }); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); });
      items.set(n.name, { parts, box });
    }
    handed(texturesOf(g.scene));
    status.sets.push(set); return items;
  }).catch(e => { status.errors.push(set + ': ' + (e.message || e)); console.error('[Props]', set, e); files.delete(set); return null; }));
  return files.get(set);
}
const matrixOf = (q, out) => out.compose(P.set(q[0], q[1], q[2]), q.rot ? Q.copy(q.rot) : Q.setFromAxisAngle(Y, q[3] || 0), S.setScalar(q[4] || 1));   // q.rot: knocked over (CityPhysics.js)
function fill(group, item, list, { cast = false, receive = true, dynamic = false, max = list.length } = {}) {
  const n = Math.max(max, list.length); if (!n) return; if (dynamic && !list.length) group.visible = true;
  for (const p of item.parts) {
    const im = new THREE.InstancedMesh(p.geo, p.mat, n); im.name = group.name + ':' + p.mat.name; im.castShadow = cast && !p.mat.transparent; im.receiveShadow = receive; im.userData.at = p.at;
    if (p.mat.name === 'Paint') for (let i = 0; i < n; i++) im.setColorAt(i, WHITE);
    list.forEach((q, i) => { im.setMatrixAt(i, matrixOf(q, M).multiply(p.at)); if (p.mat.name === 'Paint' && q[5]) im.setColorAt(i, COLOR.set(q[5])); });
    im.count = list.length; im.frustumCulled = !dynamic; if (dynamic) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); else im.computeBoundingSphere(); group.add(im);
  }
}
export const Props = {
  load: loadSet, get: name => items.get(name) || null,
  /** Many copies of one object. The group exists at once; the meshes follow when the file has loaded. */
  scatter(parent, name, list, opts = {}) {
    const g = new THREE.Group(); g.name = 'Prop_' + name; g.userData.prop = name; parent.add(g); status.groups++;
    const go = () => { const it = items.get(name); if (it && !g.userData.dropped) { fill(g, it, list, opts); opts.ready?.(g, it); } };
    if (items.has(name)) go(); else loadSet(setOf[name]).then(r => r && go());
    return g;
  },
  /** Many moving or streamed copies: { group, set(list) } — set() draws exactly this list (same format as scatter). */
  pool(parent, name, max, opts = {}) { const group = this.scatter(parent, name, [], { ...opts, dynamic: true, max }); return { group, set(list) { const n = Math.min(max, list.length); for (const im of group.children) { for (let i = 0; i < n; i++) { const q = list[i]; im.setMatrixAt(i, matrixOf(q, M).multiply(im.userData.at)); if (im.instanceColor) im.setColorAt(i, q[5] ? COLOR.set(q[5]) : WHITE); } im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } } }; },
  /** Move copy i of a dynamic group. */
  move(group, i, q) { for (const im of group.children) { im.setMatrixAt(i, matrixOf(q, M).multiply(im.userData.at)); im.instanceMatrix.needsUpdate = true; } },
  paint(group, i, colour) { for (const im of group.children) if (im.instanceColor) { im.setColorAt(i, COLOR.set(colour)); im.instanceColor.needsUpdate = true; } },
  drop(group) { group.userData.dropped = true; for (const im of group.children) im.dispose?.(); group.removeFromParent(); },   // geometry and materials are shared: they stay
  status: () => ({ ...status, items: items.size }),
};
(globalThis.BerlinDev ??= {}).Props = Props;
