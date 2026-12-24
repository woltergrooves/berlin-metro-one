// Berlin Life — CityTrains (23 Dec 2026): U-Bahn trains close to you in the open city, with the good model of the metro (bvg-hk.glb, TrainLook.js): an interior you can
// walk about in, doors that open at the platform, the destination above the driver's window. CityRail.js says where every train is; further away it draws plain boxes.
// One model has 45,000 triangles, so at most MAX units are drawn, nearest first, all copies of a part in one go (about 12 draw calls together).
import * as THREE from 'three';
import { U } from './CityMaterials.js';
import { COL } from './MapLines.js';
import { TrainModels } from '../metro/TrainModels.js';

/** One unit is 24.9 m long, a train has four. HALF = half the width of the car, DOORS = middle of the doors along the unit. */
export const UNIT = 24.9, UNITS = 4, WIDE = 0.72, HALF = 1.815 * WIDE, DOORS = [-8, -2.7, 2.7, 8], FLOOR = 0.95;
const MAX = 5, NEAR = 62, short = n => n.replace(/^(S\+U|U\+S|S|U) /, '').replace('straße', 'str.').replace('Straße', 'Str.');
export class CityTrains {
  constructor(group) { this.group = group; this.parts = null; this.films = new Map(); this.plates = []; this.stats = { units: 0 }; this.low = globalThis.BerlinRender?.quality === 'laag'; }
  async load() {
    if (this.asked) return; this.asked = true; try { const root = await TrainModels.load('U2'); if (root) this.build(root); } catch (e) { console.warn('[City] train model', e); }
  }
  /** The metro lights its trains itself; out here the lamps inside shine a little by day and fully at night. */
  lit(m) {
    if (!/Atlas/.test(m.name)) return m; const c = m.clone(), f = m.onBeforeCompile; c.userData = { ...m.userData, outdoor: true }; c.onBeforeCompile = (s, r) => { f?.call(m, s, r); s.uniforms.night = U.night; s.fragmentShader = 'uniform float night;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (abs(vTp.z) < 1.62 && vTp.y > .2 && vTp.y < 2.95) totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .95, .86) * mix(.2, .62, night);'); }; c.customProgramCacheKey = () => 'berlin-train-city'; return c;
  }
  build(root) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), G = new Map(), mats = new Map(), mat = m => mats.get(m) || mats.set(m, this.lit(m)).get(m); root.traverse(o => {
      if (!o.isMesh || o.name === 'Doors_shut') return; let d = o; while (d && !/^Door_[pn]_\d_[LR]$/.test(d.name)) d = d.parent; const at = inv.clone().multiply(o.matrixWorld), n = d && /^Door_([pn])_(\d)_([LR])$/.exec(d.name), k = n ? n[1] + n[3] + (o === d || o.name !== 'DoorPane' ? '' : 'pane') : o.uuid; if (!G.has(k)) G.set(k, { geo: o.geometry, mat: mat(o.material), door: n && { p: n[1] === 'p' ? 1 : -1, d: n[3] === 'L' ? -1 : 1 }, at: [] }); G.get(k).at.push(at);
    });
    this.parts = [...G.values()].map(p => { const im = new THREE.InstancedMesh(p.geo, p.mat, MAX * p.at.length); im.name = 'City_Train'; im.count = 0; im.visible = false; im.frustumCulled = false; im.receiveShadow = !p.mat.transparent; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(im); return { ...p, im }; });
  }
  film(ref, to) {
    const k = ref + to; let m = this.films.get(k); if (m) return m; if (this.films.size > 16) { for (const q of this.films.values()) { q.map.dispose(); q.dispose(); } this.films.clear(); } const c = document.createElement('canvas'); c.width = 768; c.height = 100; const x = c.getContext('2d'); x.fillStyle = '#080b0b'; x.fillRect(0, 0, 768, 100); x.fillStyle = COL[ref] || '#1b4b9a'; x.fillRect(14, 16, 96, 68); x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = ref === 'U4' ? '#16191d' : '#fff'; x.font = '800 54px Arial'; x.fillText(ref, 62, 52); x.fillStyle = '#ffd05b'; x.textAlign = 'left'; let f = 60; do x.font = `600 ${f}px monospace`; while (x.measureText(to).width > 620 && (f -= 2) > 20); x.fillText(to, 128, 54);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; m = new THREE.MeshBasicMaterial({ name: 'City_TrainFilm', map: t, toneMapped: false }); m.userData.outdoor = true; this.films.set(k, m); return m;
  }
  /** V = the vehicles of CityRail → set of `trip|unit` that are drawn here (CityRail leaves their boxes out), or null. */
  update(V, x, z, mine, night) {
    const L = []; for (const o of V) o.units?.forEach((u, i) => { if (!u) return; const d = Math.max(0, Math.hypot(u.x - x, u.z - z) - UNIT / 2) - (o.id === mine ? 30 : 0); if (d < (this.low ? 26 : NEAR)) L.push([d, o, u, i]); }); if (L.length || V.some(o => o.units)) void this.load(); if (!this.parts) return null;
    L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, this.low ? 3 : MAX); const M = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, WIDE), out = new Set(), all = L.map(([, o, u, i]) => { out.add(o.id + '|' + i); return [o, new THREE.Matrix4().compose(P.set(u.x, u.y + FLOOR, u.z), Q.setFromAxisAngle(Y, u.yaw).multiply(Q2.setFromAxisAngle(Z, u.pitch)), S), i]; });
    for (const p of this.parts) { let n = 0; for (const [o, m] of all) { const open = p.door && o.side === p.door.p ? o.door * 1.05 * p.door.d : 0; for (const at of p.at) { W.copy(at); W.elements[12] += open; p.im.setMatrixAt(n++, M.multiplyMatrices(m, W)); } } p.im.count = n; p.im.visible = n > 0; p.im.instanceMatrix.needsUpdate = true; }
    let k = 0; for (const [o, m, i] of all) for (const e of i === 0 ? [1] : i === UNITS - 1 ? [-1] : []) { const g = (this.plates[k] ||= (() => { const q = new THREE.Mesh(this.pg ||= new THREE.PlaneGeometry(1.62, 0.215), null); q.name = 'City_TrainFilm'; q.matrixAutoUpdate = false; this.group.add(q); return q; })()); k++; g.material = this.film(o.l.ref, short(o.pat && o.l.stops[o.pat.idx.at(-1)][1] || '')); g.matrix.copy(m).multiply(W.makeRotationY(e * Math.PI / 2).setPosition(e * 11.532, 2.675, 0)); g.matrixWorldNeedsUpdate = true; g.visible = true; } for (; k < this.plates.length; k++) this.plates[k].visible = false;
    this.stats.units = L.length; void night; return out;
  }
  sleep() { for (const p of this.parts || []) p.im.visible = false; for (const p of this.plates) p.visible = false; }
}
