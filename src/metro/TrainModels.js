// Berlin Life — TrainModels: the two U-Bahn cars from Blender, for every line below ground and for the trains in the open city.
//   U2 = type HK (small profile: U1–U4, and for now also U5–U9), U8 = type H. Dressed in paint, steel and seats by state/TrainLook.js.
// A car has sixteen door leaves with a pane of glass each. Doors are shut most of the time, so each side also has a copy with all its shut leaves in one piece:
// 2 draw calls instead of 32. Only the side that opens shows its loose leaves, and only while it is not completely shut.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';
import { dressTrain } from '../state/TrainLook.js';

const FILES = { U2: 'bvg-hk.glb', U8: 'bvg-h.glb' }, LEAF = /^Door_([pn])_(\d)_([LR])$/;
const loaded = new Map(), status = { models: {}, errors: [] };

/** The shut doors of one side as one mesh per material. */
function shutDoors(root, side) {
  const by = new Map(), inverse = root.matrixWorld.clone().invert(), at = new THREE.Matrix4(); let anchor = null;
  root.traverse(o => { if (LEAF.exec(o.name)?.[1] !== side) return; anchor = o.parent; o.traverse(m => { if (!m.isMesh) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(at.multiplyMatrices(inverse, m.matrixWorld)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(g); }); });
  if (!anchor) return; const g = new THREE.Group(); g.name = `Shut_${side}`;
  for (const [mat, geos] of by) { const m = new THREE.Mesh(mergeGeometries(geos, false), mat); m.name = 'Doors_shut'; m.geometry.computeBoundingSphere(); g.add(m); }
  root.add(g);
}
function load(line) {
  if (loaded.has(line)) return loaded.get(line);
  const task = (async () => {
    const r = await fetch(new URL(`/assets/trains/${FILES[line]}.gz`, location.href)); if (!r.ok) throw new Error('asset ' + r.status);
    const { scene } = await new GLTFLoader().parseAsync(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), location.href); let leaves = 0;
    scene.traverse(o => { if (LEAF.test(o.name)) leaves++; if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.geometry.computeBoundingSphere(); for (const m of [].concat(o.material)) if (m?.transparent) m.forceSinglePass = true; });
    if (leaves !== 16) throw new Error('doors missing');
    try { dressTrain(scene); } catch (e) { console.error('[TrainLook]', e); }
    status.models[line] = true; return scene;
  })().catch(e => { status.models[line] = false; status.errors.push(`${line}: ${e.message || e}`); console.warn(`[Berlin Life] train model ${line} not loaded, plain cars instead`, e); return null; });
  loaded.set(line, task); return task;
}
/** One car: { group, doors: { p: leaves, n: leaves }, shut: { p, n } }. template = null: a plain yellow car. half = half its width. */
export function makeCar(template, half = 1.6) {
  const doors = { p: [], n: [] }, shut = { p: null, n: null };
  if (!template) {
    const g = new THREE.Group(), body = new THREE.Mesh(PLAIN.box, PLAIN.body), win = new THREE.Mesh(PLAIN.box, PLAIN.glass); body.scale.set(24.6, 3.2, half * 2); body.position.y = 1.5; win.scale.set(22, 0.9, half * 2 + 0.04); win.position.y = 2; g.add(body, win); return { group: g, doors, shut };
  }
  if (!template.userData.shutDoors) { template.userData.shutDoors = true; template.updateMatrixWorld(true); shutDoors(template, 'p'); shutDoors(template, 'n'); }
  const group = template.clone(true);
  group.traverse(o => { const m = LEAF.exec(o.name); if (m) { doors[m[1]].push({ mesh: o, rest: o.position.x, dir: m[3] === 'L' ? -1 : 1 }); o.visible = false; } else if (o.name === 'Shut_p' || o.name === 'Shut_n') shut[o.name.at(-1)] = o; });
  return { group, doors, shut };
}
/** Slide the doors on side p (+z) or n (−z) of this car open by `slide` metres; the other side is shut. */
export function moveDoors(car, side, slide) {
  if (car.slid === slide && car.side === side) return; car.slid = slide; car.side = side;
  for (const k of ['p', 'n']) { const open = k === side && slide > 0; if (car.shut[k]) car.shut[k].visible = !open; for (const d of car.doors[k]) { d.mesh.visible = open || !car.shut[k]; d.mesh.position.x = d.rest + d.dir * (open ? slide : 0); } }
}
const PLAIN = { box: new THREE.BoxGeometry(1, 1, 1), body: new THREE.MeshStandardMaterial({ color: 0xf2c400, roughness: 0.5 }), glass: new THREE.MeshStandardMaterial({ color: 0x1a2228, roughness: 0.2, metalness: 0.4 }) };

export const TrainModels = { load, status: () => ({ ...status }) };
