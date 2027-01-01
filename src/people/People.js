// Berlin Life — People (22 Dec 2026): the only owner of how human beings look and move.
//
// Models: public/assets/people/<id>.glb, built with tools/people/build_people.py from the open MakeHuman system
// (credits: docs/CREDITS-3D.md). One skinned mesh and one 768 px atlas per person, two levels of detail that share a
// skeleton. Clothes are re-tinted per passenger in the shader, so a dozen bodies make a varied crowd without more downloads.
//
// Movement is computed, not played back: hip/knee/ankle curves of a normal human gait, driven by the distance walked
// (feet do not slide), the pelvis height follows from the legs, arms and shoulders counter-swing. Standing people shift
// their weight, breathe and look around; there are poses for sitting, using a phone, hands in the pockets and talking.
//
// Since 24 Dec 2026 walking and standing are recorded (Motion.js), a way of their own for everybody; the computed pose stays below it for everything else.
//
//   People.preload(ids?)          start loading (returns a Promise)
//   People.spawn({ seed, kind })  → Figure or null while the models are still loading
//   figure.wear({ skin, hair, top, legs, shoes })   your own figure: colours as sRGB strings, null = as it was made (state/Self.js)
//   figure.update(dt, { speed, sit, phone, talk, look, crank, down, rise, act })   act = a name in ACTS (street/Gestures.js) · figure.release()   (down 0 … 1 = lying on the ground, rise 0 … 1 = crouching while getting up: Walker.tumble)
//   BerlinDev.People.status()
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { UNIFORM, CLOTH, dressPolice } from './PoliceOutfit.js';
import { handed } from '../state/Weight.js';
import { loadMotion, moment, ready as recorded, turn, wayOf } from './Motion.js';

const BASE = new URL('/assets/people/', location.href);
const CROWD = ['m_parka', 'f_sweater', 'm_hoodie', 'f_long', 'm_shirt', 'f_stripe', 'm_suit', 'f_office', 'm_old', 'f_old', 'm_club', 'f_club'];
const LOD_NEAR = 11;                                   // m: closer than this → full detail
const TOPS = [null, 0x3d5a73, 0x8b3f39, 0x55683f, 0x6b536f, 0xa86a33, 0x2f3338, 0xc7b48f, 0x3a6b68, 0x7d8288, 0xb8a13a, null];
const BOTTOMS = [null, null, 0x2b3038, 0x3a4a63, 0x4a443c, 0x55585c, null];

let manifest = null, manifestP = null;
const models = new Map(), pools = new Map(), mats = new Map();
const counts = { spawned: 0, live: 0, pooled: 0, errors: [] };
const loader = new GLTFLoader();
const rad = d => d * Math.PI / 180;

function loadManifest() {
  return manifestP ??= fetch(new URL('people.json', BASE)).then(r => { if (!r.ok) throw new Error('people ' + r.status); return r.json(); }).then(j => (manifest = j)).catch(e => { manifestP = null; throw e; });
}
function loadModel(id) {
  if (!models.has(id)) {
    const entry = { ready: false, scene: null, tex: null };
    if (UNIFORM[id]) { entry.p = loadModel(UNIFORM[id].base).p.then(b => { if (!b) { models.delete(id); return null; } Object.assign(entry, { scene: b.scene, tex: b.tex, info: { ...b.info, fixed: true }, ready: true }); return entry; }); models.set(id, entry); return entry; }   // the same body in other clothes
    entry.p = loadManifest().then(() => loader.loadAsync(new URL(id + '.glb', BASE).href)).then(g => { prepare(id, entry, g.scene); entry.ready = true; return entry; })
      .catch(e => { counts.errors.push(id + ': ' + String(e.message || e)); models.delete(id); return null; });
    models.set(id, entry);
  }
  return models.get(id);
}

// ── Model → template ─────────────────────────────────────────────────────────────────────────────────────
function prepare(id, entry, scene) {
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (o.isSkinnedMesh) {
      const lod = /LOD1/.test(o.name) || /LOD1/.test(o.parent?.name || '') ? 1 : 0; o.userData.lod = lod;
      entry.tex ??= o.material.map; o.frustumCulled = true; o.castShadow = false; o.receiveShadow = false;
      o.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.15);
    }
  });
  if (entry.tex) { entry.tex.anisotropy = 4; entry.tex.minFilter = THREE.LinearMipmapLinearFilter; }
  entry.scene = scene; entry.info = manifest.people[id];
  handed([entry.tex], () => { for (const part of ['top', 'bottom', 'shoes', 'hair', 'head']) mean(entry, part); });   // the page lets go of the picture: what Wardrobe wants to know of it is read first
}

// ── Light on people (1 Jan 2027) ──
// Skin lets light in: where it turns from light to shade, and in the shade itself, it goes red instead of grey. Hair and cloth take a thin bright line from a sun (or a lamp) behind them, with its shadow, so nobody glows in the dark.
const FLESH = `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { float pNL = dot(geometryNormal, directLight.direction), pNV = clamp(dot(geometryNormal, geometryViewDir), 0., 1.);
          if (skinK > 0.) { float edge = smoothstep(.0, .12, pNL) * smoothstep(.62, .12, pNL); reflectedLight.directDiffuse *= mix(vec3(1.), vec3(1.42, .98, .86), edge * skinK); reflectedLight.indirectDiffuse *= mix(vec3(1.), vec3(1.10, .985, .94), skinK); }
          float back = smoothstep(.15, -.65, dot(geometryViewDir, directLight.direction)); reflectedLight.directDiffuse += directLight.color * max(pNL, 0.) * pow(1. - pNV, 2.5) * back * (.05 + .22 * diffuseColor.rgb); }
        #endif`;
// ── Material: one program for everybody, tints as uniforms ───────────────────────────────────────────────
function material(id, entry, top, bottom, shoes = null) {
  const key = `${id}|${top}|${bottom}`;
  if (mats.has(key)) return mats.get(key);
  const T = manifest.tiles, a = entry.info.avg || {}, U = {
    uHeadTile: { value: new THREE.Vector4(...T.head) }, uHandTile: { value: new THREE.Vector4(...T.hands) }, uTopTile: { value: new THREE.Vector4(...T.top) }, uBottomTile: { value: new THREE.Vector4(...T.bottom) },
    uTop: { value: new THREE.Vector4(0, 0, 0, 0) }, uBottom: { value: new THREE.Vector4(0, 0, 0, 0) }, uAvg: { value: new THREE.Vector2(lin(a.top ?? 0.4), lin(a.bottom ?? 0.3)) },
  };
  if (top != null) { const c = new THREE.Color(top); U.uTop.value.set(c.r, c.g, c.b, 1); }
  if (bottom != null) { const c = new THREE.Color(bottom); U.uBottom.value.set(c.r, c.g, c.b, 1); }
  if (shoes != null) { U.uShoeTile = { value: new THREE.Vector4(...T.shoes) }; U.uShoe = { value: new THREE.Color(shoes) }; }
  const m = new THREE.MeshStandardMaterial({ name: 'Person', map: entry.tex, roughness: 0.86, metalness: 0, alphaTest: 0.42, side: THREE.DoubleSide });
  m.userData.people = true;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.fragmentShader = 'float skinK = 0.; uniform vec4 uHeadTile,uHandTile,uTopTile,uBottomTile,uTop,uBottom; uniform vec2 uAvg;\nbool inTile(vec2 p, vec4 t){return p.x>t.x&&p.y>t.y&&p.x<t.x+t.z&&p.y<t.y+t.w;}\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        float pl = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)); skinK = inTile(vMapUv, uHeadTile) || inTile(vMapUv, uHandTile) ? 1. : 0.;
        if (uTop.a > .5 && inTile(vMapUv, uTopTile)) diffuseColor.rgb = uTop.rgb * clamp(pl / uAvg.x, .12, 2.2);
        else if (uBottom.a > .5 && inTile(vMapUv, uBottomTile)) diffuseColor.rgb = uBottom.rgb * clamp(pl / uAvg.y, .12, 2.2);`).replace('#include <lights_fragment_end>', FLESH);
    if (shoes != null) s.fragmentShader = 'uniform vec4 uShoeTile; uniform vec3 uShoe;\n' + s.fragmentShader.replace('float pl = dot', 'if (inTile(vMapUv, uShoeTile)) diffuseColor.rgb = uShoe * (.5 + diffuseColor.g);\n        float pl = dot');
  };
  m.customProgramCacheKey = () => (shoes != null ? 'berlin-person-shoes' : 'berlin-person');
  mats.set(key, m); return m;
}
/** Mean colour (linear) of one part of the picture of a model, read once: a new colour is made from the old one, so that shadows and folds stay.
 *  Measured only where the body uses the picture (at its corners): a part also holds empty edges, and with those a dark jumper came out much darker than the colour you chose. */
function mean(entry, name) {
  const M = (entry.means ||= {}); if (M[name]) return M[name]; const t = manifest.tiles[name], im = entry.tex?.image, out = [0.35, 0.35, 0.35]; if (!im?.width || !t) return out;
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), k = name === 'head' ? 0.25 : 0; g.drawImage(im, t[0] * im.width, t[1] * im.height, t[2] * im.width, t[3] * im.height, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; let n = 0, r = [0, 0, 0];
  const add = (x, y) => { if (!(x >= k && y >= k && x < 1 - k && y < 1 - k)) return; const i = (Math.floor(y * N) * N + Math.floor(x * N)) * 4; if (d[i + 3] <= 140) return; n++; for (let j = 0; j < 3; j++) r[j] += (d[i + j] / 255) ** 2.2; };
  if (name !== 'head') entry.scene?.traverse(o => { const uv = o.geometry?.attributes.uv; if (uv) for (let i = 0; i < uv.count; i++) add((uv.getX(i) - t[0]) / t[2], (uv.getY(i) - t[1]) / t[3]); }); if (n < 20) { n = 0; r = [0, 0, 0]; for (let i = 0; i < N * N; i += 7) add((i % N + 0.5) / N, (Math.floor(i / N) + 0.5) / N); }
  if (n) for (let j = 0; j < 3; j++) out[j] = Math.max(name === 'head' ? 0.012 : 0.002, r[j] / n); return (M[name] = out);
}
/** A material of one figure alone: skin (face and hands), hair and brows, top, trousers, shoes. */
function ownMaterial(entry, look) {
  const T = manifest.tiles, V = t => new THREE.Vector4(...t), U = { tTop: { value: V(T.top) }, tLegs: { value: V(T.bottom) }, tShoes: { value: V(T.shoes) }, tHair: { value: V(T.hair) }, tBrow: { value: V(T.brows) }, tHead: { value: V(T.head) }, tHand: { value: V(T.hands) } }, lum = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  U.even = { value: new THREE.Vector4() };   // cloth that is nearly black in the picture: its few shades would become blotches in a light colour, so they count less
  for (const [i, [k, part]] of [['top', 'top'], ['legs', 'bottom'], ['shoes', 'shoes'], ['hair', 'hair']].entries()) { const c = look[k] ? new THREE.Color(look[k]) : null, l = Math.max(0.003, lum(mean(entry, part))); if (i < 2) U.even.value.setComponent(i, 0.8 * Math.max(0, Math.min(1, (0.022 - l) / 0.012))); U['c' + k] = { value: c ? new THREE.Vector4(c.r, c.g, c.b, 1 / l) : new THREE.Vector4(0, 0, 0, 0) }; }
  const skin = look.skin ? new THREE.Color(look.skin) : null, a = mean(entry, 'head'); U.cskin = { value: skin ? new THREE.Vector3(skin.r / a[0], skin.g / a[1], skin.b / a[2]) : new THREE.Vector3(1, 1, 1) }; U.skin = { value: skin ? new THREE.Vector4(skin.r, skin.g, skin.b, 1 / lum(a)) : new THREE.Vector4(0, 0, 0, 0) };
  const m = new THREE.MeshStandardMaterial({ name: 'Person', map: entry.tex, roughness: 0.86, metalness: 0, alphaTest: 0.42, side: THREE.DoubleSide }); m.userData.people = true;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.fragmentShader = 'float skinK = 0.; uniform vec4 tTop,tLegs,tShoes,tHair,tBrow,tHead,tHand,ctop,clegs,cshoes,chair,even; uniform vec3 cskin; uniform vec4 skin;\nbool inTile(vec2 p, vec4 t){return p.x>t.x&&p.y>t.y&&p.x<t.x+t.z&&p.y<t.y+t.w;}\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float pl = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)); vec2 pu = vMapUv;
        #define DYE(c, hi, ev) if (c.a > 0.) diffuseColor.rgb = c.rgb * mix(clamp(pl * c.a, .14, hi), 1., ev);
        if (inTile(pu, tTop)) { DYE(ctop, 2.2, even.x) } else if (inTile(pu, tLegs)) { DYE(clegs, 2.2, even.y) } else if (inTile(pu, tShoes)) { DYE(cshoes, 1.9, 0.) } else if (inTile(pu, tHair) || inTile(pu, tBrow)) { DYE(chair, 2.4, 0.) } else if (inTile(pu, tHead) || inTile(pu, tHand)) { skinK = 1.; if (skin.a > 0.) diffuseColor.rgb = mix(min(vec3(1.), diffuseColor.rgb * cskin), skin.rgb * clamp(pl * skin.a, .2, 1.2), .65); }`).replace('#include <lights_fragment_end>', FLESH); };
  m.customProgramCacheKey = () => 'berlin-person-own'; return m;
}
const lin = v => Math.max(0.02, Math.pow(v, 2.2));

// ── Contact shadow (one shared texture) ──────────────────────────────────────────────────────────────────
let blobGeo = null, blobMat = null;
export function contactShadow(w = 0.95, l = 0.8) {
  if (!blobMat) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(0.45, 'rgba(0,0,0,.34)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); blobMat = new THREE.MeshBasicMaterial({ name: 'ContactShadow', map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    blobMat.userData.people = true; blobGeo = new THREE.PlaneGeometry(1, 1); blobGeo.rotateX(-Math.PI / 2);
  }
  const m = new THREE.Mesh(blobGeo, blobMat); m.name = 'ContactShadow'; m.scale.set(w, 1, l); m.position.y = 0.02; m.renderOrder = 1; return m;
}
let phoneGeo = null, phoneMat = null;
function phoneMesh() {
  phoneGeo ??= new THREE.BoxGeometry(0.074, 0.15, 0.009); phoneMat ??= new THREE.MeshStandardMaterial({ name: 'PersonPhone', color: 0x14161a, emissive: 0x6f8fb8, emissiveIntensity: 0.35, roughness: 0.3 });
  phoneMat.userData.people = true; const m = new THREE.Mesh(phoneGeo, phoneMat); m.visible = false; return m;
}

// ── Gait (degrees, 0 = heel strike; sagittal plane, normal walking) ─────────────────────────────────────
const HIP = [28, 27, 23, 17, 11, 5, -1, -6, -10, -12, -10, -4, 5, 15, 23, 29, 32, 32, 30, 28];
const KNEE = [4, 11, 17, 18, 15, 11, 8, 6, 6, 10, 20, 34, 50, 60, 61, 53, 38, 20, 6, 2];
const FOOT = [2, -5, -3, 2, 5, 7, 9, 10, 9, 3, -9, -17, -14, -7, -2, 1, 2, 2, 1, 2];   // ankle dorsiflexion (+)
const curve = (a, p) => { p = (p - Math.floor(p)) * a.length; const i = p | 0, f = p - i, n = a.length, p0 = a[(i + n - 1) % n], p1 = a[i], p2 = a[(i + 1) % n], p3 = a[(i + 2) % n];
  return p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); };

const NAMES = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r',
  'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
const ROW = new Float32Array(64), _m = new THREE.Quaternion(), _n = new THREE.Quaternion(), _d = new THREE.Vector3(), LIMB = [['thigh_', 't', 9], ['calf_', 'c', 15], ['upperarm_', 'u', 27], ['lowerarm_', 'f', 33]];
const _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const Y = new THREE.Vector3(0, 1, 0);
const ease = (a, b, k) => a + (b - a) * k, beat = (t, n) => Math.sin(t * Math.PI * 2 * n), up01 = v => 0.5 + 0.5 * v;
/** What arms do for a gesture: (t, right) → [upper arm forward (−), elbow, away from the body, inwards, forearm to the side]. body: what hips and knees do. */
export const ACTS = {
  stand: { arm: () => [0.02, 0.2, 0.05, 0.05, 0] },   // straight, for a passport picture
  wave: { arm: (t, r) => (r ? [-1.25, 1.62, 0.5, -0.1, -0.28 + 0.42 * beat(t, 1.9)] : [0.02, 0.22, 0.06, 0.05, 0]) },
  dance: { arm: (t, r) => { const q = beat(t, 1) * (r ? 1 : -1); return [-0.95 - 0.55 * q, 1.45 + 0.35 * beat(t + 0.12, 2), 0.42 + 0.12 * q, 0.15, 0.1 * q]; }, body: t => ({ yaw: 0.22 * beat(t, 1), roll: 0.1 * beat(t, 1), x: 0.06 * beat(t, 1), knee: 0.16 + 0.26 * up01(beat(t, 2)), side: 0.2 * beat(t, 1), nod: 0.13 * beat(t, 2) }) },
  smoke: { arm: (t, r) => { const p = (t % 7) / 7, k = r ? Math.min(1, Math.max(0, p < 0.5 ? (p - 0.12) * 9 : (0.62 - p) * 9)) : 0; return r ? [ease(-0.22, -0.72, k), ease(1.25, 2.02, k), ease(0.1, 0.06, k), ease(0.25, 0.4, k), -0.62 * k] : [0.03, 0.75, 0.05, 0.75, 0]; } },
  lean: { arm: (t, r) => [r ? -0.42 : -0.34, 1.36, 0.12, r ? 1.3 : 1.2, 0], body: () => ({ wall: 1, pitch: -0.05 }) },
  selfie: { arm: (t, r) => (r ? [-1.52, 0.12, 0.34, 0.05, 0] : [0.02, 0.2, 0.05, 0.05, 0]), phone: 1 },
  clap: { arm: t => [-0.72, 1.22, 0.1, 0.78 + 0.2 * beat(t, 2.6), 0] },
  shrug: { arm: t => { const k = Math.sin(Math.min(1, (t % 2.8) / 1.5) * Math.PI) ** 0.7; return [-0.12 * k, 0.2 + 1.25 * k, 0.12 + 0.1 * k, 0.1 - 0.72 * k, 0]; }, body: t => { const k = Math.sin(Math.min(1, (t % 2.8) / 1.5) * Math.PI) ** 0.7; return { roll: 0.02 * k, tilt: 0.2 * k, lift: 0.05 * k }; } },
};

export class Figure {
  constructor(id, entry) {
    this.id = id; this.info = entry.info;
    this.root = new THREE.Group(); this.root.name = 'Person_' + id;
    this.body = cloneSkinned(entry.scene); this.root.add(this.body);
    this.meshes = [null, null]; this.bones = {}; this.parentOf = {};
    this.body.updateMatrixWorld(true);
    this.body.traverse(o => { if (o.isSkinnedMesh) { this.meshes[o.userData.lod] = o; o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.3); } else if (o.isBone && NAMES.includes(o.name)) this.bones[o.name] = o; });
    this.meshes[1].visible = false;
    // Rest data: local rotation, rotation in the axes of the figure, joint positions.
    const inv = _q.setFromRotationMatrix(this.body.matrixWorld).invert().clone();
    this.rest = {};
    for (const n of NAMES) { const b = this.bones[n]; if (!b) continue;
      const wq = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(inv), wp = this.body.worldToLocal(b.getWorldPosition(new THREE.Vector3()));
      this.rest[n] = { lq: b.quaternion.clone(), lp: b.position.clone(), wq, iq: wq.clone().invert(), wp }; this.parentOf[n] = NAMES.includes(b.parent?.name) ? b.parent.name : null; }
    const R = this.rest, dir = (a, b) => _v.copy(R[b].wp).sub(R[a].wp).normalize().clone();
    this.thigh = R.thigh_l.wp.distanceTo(R.calf_l.wp); this.shin = R.calf_l.wp.distanceTo(R.foot_l.wp); this.ankle = R.foot_l.wp.y; this.hipY = R.thigh_l.wp.y;
    // Arms: from the modelled A-pose to hanging down.
    this.down = {}; this.hang = {};
    for (const s of ['l', 'r']) {
      const out = s === 'l' ? Math.sign(R.upperarm_l.wp.x) : Math.sign(R.upperarm_r.wp.x);
      this.down['u' + s] = new THREE.Quaternion().setFromUnitVectors(dir('upperarm_' + s, 'lowerarm_' + s), (this.hang['u' + s] = new THREE.Vector3(out * 0.13, -1, -0.03).normalize()));
      this.down['f' + s] = new THREE.Quaternion().setFromUnitVectors(dir('lowerarm_' + s, 'hand_' + s), (this.hang['f' + s] = new THREE.Vector3(out * 0.03, -1, 0.05).normalize()));
      this['out' + s] = out;
      this.down['t' + s] = new THREE.Quaternion().setFromUnitVectors(dir('thigh_' + s, 'calf_' + s), (this.hang['t' + s] = new THREE.Vector3(out * 0.012, -1, 0).normalize()));
      this.down['c' + s] = new THREE.Quaternion().setFromUnitVectors(dir('calf_' + s, 'foot_' + s), (this.hang['c' + s] = new THREE.Vector3(out * 0.012, -1, -0.03).normalize()));
    }
    this.Q = {}; for (const n of NAMES) this.Q[n] = new THREE.Quaternion();
    this.shadow = contactShadow(); this.root.add(this.shadow);
    this.phone = phoneMesh(); this.root.add(this.phone);
    this.k = { walk: 0, sit: 0, phone: 0, pocket: 0, talk: 0, pose: 0, act: 0 }; this.pose = null; this.act = null; this.own = null; this.phase = 0; this.t = 0; this.lookYaw = 0; this.lookPitch = 0; this.lookT = 0; this.lookTo = [0, 0]; this.lodD = 0; if (UNIFORM[id]) dressPolice(this, manifest.tiles.top, [manifest.tiles.head, manifest.tiles.hair]);
  }
  dress(seed, plain = false) {
    this.seed = seed; const r = mulberry(seed * 7919 + 13), e = models.get(this.id); this.own?.dispose(); this.own = null; this.act = null;
    let top = null, bottom = null;
    if (!this.info.fixed && !plain) { top = TOPS[(r() * TOPS.length) | 0]; bottom = BOTTOMS[(r() * BOTTOMS.length) | 0]; }
    const uni = UNIFORM[this.id], m = uni ? material(this.id, e, CLOTH.top, CLOTH.bottom, CLOTH.shoes) : material(this.id, e, top, bottom); for (const x of this.meshes) x.material = m;
    const s = 0.965 + r() * 0.07; this.scale = s; this.body.scale.setScalar(s); this.bones.head?.scale.setScalar(1);
    this.phase = r(); this.t = r() * 40; this.sway = 0.7 + r() * 0.6; this.lean = r() < 0.5 ? -1 : 1; this.pockets = r() < (this.info.g === 'male' ? 0.4 : 0.2);
    this.way = undefined; for (const k in this.k) this.k[k] = 0; this.shadow.visible = true; this.root.visible = true; this.phone.visible = false; return this;
  }
  /** A child: f = how tall against a grown-up (childSize). The head stays nearly as big as it was. */
  young(f) { this.scale *= f; this.body.scale.setScalar(this.scale); this.bones.head?.scale.setScalar(f ** -0.55); return this; }
  /** Colours of its own (your figure). Goes back to the wardrobe of the crowd at the next dress(). */
  wear(look) { const e = models.get(this.id); if (!e?.tex) return this; this.own?.dispose(); this.own = ownMaterial(e, look); for (const x of this.meshes) x.material = this.own; return this; }
  /** Set the total rotation (from the modelled pose, in figure axes) of a bone. */
  apply(n) {
    const R = this.rest[n]; if (!R) return; const par = this.parentOf[n];
    _p.identity(); if (par) _p.copy(this.Q[par]).invert();
    _q.copy(_p).multiply(this.Q[n]);                                            // relative to the parent, still in figure axes
    this.bones[n].quaternion.copy(R.lq).multiply(_p.copy(R.iq).multiply(_q).multiply(R.wq));
  }
  update(dt, s = {}) {
    dt = Math.min(0.1, dt); this.t += dt;
    const K = this.k, f = 1 - Math.exp(-dt * 9), speed = s.speed || 0;
    K.walk = ease(K.walk, speed > 0.06 ? 1 : 0, 1 - Math.exp(-dt * 7)); K.sit = ease(K.sit, s.sit ? 1 : 0, f); K.phone = ease(K.phone, s.phone ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (s.act) { if (this.act !== s.act) this.actT = 0; this.act = s.act; } this.actT = (this.actT || 0) + dt; K.act = ease(K.act, s.act && ACTS[s.act] ? 1 : 0, 1 - Math.exp(-dt * 7)); const A = K.act > 0.01 ? ACTS[this.act] : null, B = A?.body?.(this.actT) || null, bk = K.act;
    if (s.pose) this.pose = s.pose; K.pose = ease(K.pose, s.pose ? 1 : 0, 1 - Math.exp(-dt * 6)); K.pocket = ease(K.pocket, this.pockets && !s.phone && !s.talk && !s.sit && !s.pose && !s.act ? 1 : 0, 1 - Math.exp(-dt * 4)); K.talk = ease(K.talk, s.talk ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (s.lod !== undefined) { const far = s.lod > LOD_NEAR ? 1 : 0; if (this.meshes[far].visible !== true) { this.meshes[far].visible = true; this.meshes[1 - far].visible = false; } }
    const t = this.t, W = K.walk * (1 - K.sit), S = K.sit, P = K.phone, I = (1 - W) * (1 - S), Q = this.Q;
    const v = Math.max(speed, 0.3), stride = 1.38 * Math.sqrt(Math.min(2.4, v) / 1.3) * (this.info.h / 1.72), amp = Math.min(1.35, Math.sqrt(v / 1.3)) * W;
    const run = Math.max(0, Math.min(1, (speed - 1.9) / 1.2)), free = s.crank === undefined && !s.down && !s.rise && recorded(); if (free && !this.way) this.way = wayOf(this.seed, this.info);
    const way = free ? this.way : null, leg = (this.thigh + this.shin) * this.scale, wWalk = way ? W * (1 - run) : 0, wStill = way ? I * (1 - Math.max(K.pose, K.act)) : 0, rec = Math.min(1, wWalk + wStill);
    if (speed > 0.02) this.phase += speed * dt / (way ? ease(way.stride * leg * Math.min(1.35, (v / (way.stride * leg / way.time)) ** 0.32), stride, run) : stride);
    const ph = this.phase;
    // Look around: a new target now and then; down at the phone; or at a given direction.
    if ((this.lookT -= dt) < 0) { this.lookT = 1.4 + Math.random() * 4; this.lookTo = Math.random() < 0.4 ? [0, 0] : [(Math.random() - 0.5) * 1.3, (Math.random() - 0.4) * 0.22]; }
    let ly = this.lookTo[0] * (1 - 0.75 * W) * (1 - P), lp = this.lookTo[1] * (1 - W) + 0.52 * P;
    if (s.look !== undefined && s.look !== null) { ly = Math.max(-1.1, Math.min(1.1, s.look)); lp = 0.03; }
    const kl = 1 - Math.exp(-dt * 3.2); this.lookYaw = ease(this.lookYaw, ly, kl); this.lookPitch = ease(this.lookPitch, lp, kl);
    const c2 = Math.cos(ph * Math.PI * 2), breathe = Math.sin(t * 1.5) * 0.012, shift = Math.sin(t * 0.33 * this.sway + this.lean) * I;
    // Pelvis and spine
    const yaw = 0.09 * amp * c2, roll = 0.03 * amp * Math.sin(ph * Math.PI * 2) + 0.035 * shift, leanF = 0.035 * W + 0.16 * run + 0.05 * P * (1 - S) + 0.02;
    e3(Q.pelvis, -0.06 * S + 0.02 * W, yaw, roll);
    e3(Q.spine_01, leanF * 0.5 - 0.05 * S, yaw * 0.4, -roll * 0.3);
    e3(Q.spine_02, leanF + breathe + 0.02 * S, -yaw * 0.3, -roll * 0.5);
    e3(Q.spine_03, leanF + breathe * 1.6 + 0.07 * P + 0.05 * S, -yaw * 1.0, -roll * 0.6);
    e3(Q.neck_01, leanF * 0.6 + 0.10 * P + this.lookPitch * 0.35, this.lookYaw * 0.4 - yaw * 0.3, 0);
    e3(Q.head, this.lookPitch + (K.talk ? Math.sin(t * 5.1) * 0.02 * K.talk : 0), this.lookYaw, Math.sin(t * 0.5 + this.lean) * 0.03 * I);
    if (B) { e3(Q.pelvis, (B.pitch || 0) * bk, (B.yaw || 0) * bk, (B.roll || 0) * bk); e3(Q.spine_02, leanF + breathe, -(B.yaw || 0) * 0.7 * bk, -(B.roll || 0) * bk); e3(Q.spine_03, leanF + breathe * 1.6, -(B.yaw || 0) * 1.3 * bk, -(B.roll || 0) * 1.4 * bk); e3(Q.head, this.lookPitch + (B.nod || 0) * bk, this.lookYaw, (B.tilt || 0) * bk); }
    // On a bike (s.crank = angle of the pedals): the feet follow the pedals, the back leans forward, both hands on the bar
    const bike = s.crank !== undefined, hipAt = ((s.seat ?? 0.9) + 0.085 * this.scale) / this.scale; if (bike) { e3(Q.spine_01, 0.16, 0, 0); e3(Q.spine_02, 0.26 + breathe, 0, 0); e3(Q.spine_03, 0.3 + breathe, 0, 0); }
    // Legs
    let low = -9;
    for (const [side, o] of [['l', 0], ['r', 0.5]]) {
      const out = side === 'l' ? this.outl : this.outr, sh = out * shift;       // weight on one leg, the other relaxed
      const relax = Math.max(0, sh) * 0.16;
      let hip = rad(curve(HIP, ph + o)) * amp * (1 + 0.25 * run) + relax, knee = rad(curve(KNEE, ph + o)) * (0.35 * W + 0.65 * amp) * (1 + 0.45 * run) + relax * 2 + 0.03;
      let ank = rad(curve(FOOT, ph + o)) * amp;
      const floor = s.seat !== undefined && s.seat < 0.25; hip = ease(hip, rad(floor ? (out * this.lean > 0 ? 118 : 92) : 83), S); knee = ease(knee, rad(floor ? (out * this.lean > 0 ? 96 : 14) : 86 + 6 * this.lean * out), S);   // on the ground: one leg straight, one knee up
      if (bike) { const a = s.crank + (side === 'l' ? 0 : Math.PI), fz = (0.17 + 0.165 * Math.sin(a)) / this.scale, fy = hipAt - (0.38 + 0.165 * Math.cos(a)) / this.scale, T = this.thigh, C = this.shin, D = Math.min(T + C - 0.004, Math.hypot(fz, fy)); hip = Math.atan2(fz, fy) + Math.acos(Math.min(1, (T * T + D * D - C * C) / (2 * T * D))); knee = Math.PI - Math.acos(Math.max(-1, (T * T + C * C - D * D) / (2 * T * C))); }
      if (s.down) { hip = ease(hip, out > 0 ? 0.42 : 0.08, s.down); knee = ease(knee, out > 0 ? 0.85 : 0.18, s.down); } if (s.rise) { hip += 1.5 * s.rise; knee += 2.05 * s.rise; }
      if (B && !bike) { const w = (B.knee || 0) * bk, o1 = (B.side || 0) * out * bk; hip += w * 0.5 + Math.max(0, o1) * 0.7; knee += w + Math.max(0, o1) * 1.3; if (B.wall && out * this.lean > 0) { hip = ease(hip, 0.62, bk); knee = ease(knee, 1.42, bk); } }
      const splay = bike ? out * 0.02 : out * (0.03 * I + 0.09 * S - 0.01 * W), toe = out * (0.14 - 0.06 * W);
      e3(_q, -hip, toe * 0.5, splay); Q['thigh_' + side].copy(_q).multiply(this.down['t' + side]);
      e3(_q, -hip + knee, toe * 0.7, splay * 0.4); Q['calf_' + side].copy(_q).multiply(this.down['c' + side]);
      const flat = -hip + knee;                                                  // foot: level when planted, follows the curve when walking
      e3(Q['foot_' + side], ease(0, Math.max(-0.5, Math.min(0.7, flat - ank)) * 0.62, W), toe, 0);
      e3(Q['ball_' + side], 0, toe, 0);
      const y = -this.thigh * Math.cos(hip) - this.shin * Math.cos(knee - hip);
      const need = -y; if (need > low) low = need;
    }
    // Arms
    for (const side of ['l', 'r']) {
      const o = side === 'l' ? 0.5 : 0, out = side === 'l' ? this.outl : this.outr, sw = Math.cos((ph + o) * Math.PI * 2);
      const swing = -sw * 0.36 * amp * (1 - 0.85 * K.pocket), hold = side === 'r' ? P : P * (this.lean > 0 ? 0.85 : 0), rest = 1 - hold;
      let ua = swing * rest - 0.05 * I + 0.1 * K.pocket, el = (0.16 + 0.16 * W + 0.12 * Math.max(0, -sw) * amp + 1.15 * run) * rest + 0.42 * K.pocket * rest, ab = 0.02 + 0.1 * K.pocket + 0.02 * breathe, inn = 0.15 * K.pocket;
      if (S) { ua = ease(ua, -0.42, S * rest); el = ease(el, 0.95, S * rest); inn = ease(inn, 0.3, S * rest); }
      ua = ease(ua, -0.5 - 0.1 * S, hold); el = ease(el, 1.62, hold); inn = ease(inn, side === 'r' ? 0.42 : 0.5, hold);
      if (K.talk > 0.01 && side === (this.lean > 0 ? 'l' : 'r')) { const g = K.talk * (0.6 + 0.4 * Math.sin(t * 0.9)); ua = ease(ua, -0.38 + 0.12 * Math.sin(t * 2.7), g); el = ease(el, 1.25 + 0.25 * Math.sin(t * 3.4), g); }
      if (K.pose > 0.01) {   // hands on an instrument: left = the neck, right = the strings or the bow
        const j = K.pose, L = side === 'l', v = this.pose === 'violin', st = this.stroke = Math.sin(t * (v ? 3.1 : 8.6)); ua = ease(ua, L ? (v ? -0.8 : -0.5) : (v ? -0.92 - st * 0.16 : -0.02), j); el = ease(el, L ? (v ? 1.62 : 1.5) : (v ? 1.35 - st * 0.3 : 1.25 + st * 0.09), j); inn = ease(inn, L ? (v ? 0.25 : -0.12 + Math.sin(t * 0.8) * 0.08) : (v ? 0.42 : 1.0), j); ab = ease(ab, L ? (v ? 0.25 : 0.32) : (v ? 0.5 : 0.28), j); }
      let roll2 = 0; if (A) { const q = A.arm(this.actT, side === 'r'); ua = ease(ua, q[0], bk); el = ease(el, q[1], bk); ab = ease(ab, q[2], bk); inn = ease(inn, q[3], bk); roll2 = q[4] * bk; }
      if (s.down) { ua = ease(ua, out > 0 ? -0.9 : -0.25, s.down); el = ease(el, out > 0 ? 0.9 : 0.35, s.down); ab = ease(ab, 0.62, s.down); inn = ease(inn, 0, s.down); } if (s.rise) { ua = ease(ua, -0.75, s.rise); el = ease(el, 0.35, s.rise); }
      if (bike) { ua = -0.85; el = 0.35; ab = 0.1; inn = 0.02; }
      const tw = -1.15 * (1 - hold) - 0.1 * hold + 0.75 * S * (1 - hold);              // thumbs forward, palms to the body
      e3(_q, ua, -yaw * 0.8, out * ab); Q['upperarm_' + side].copy(_q).multiply(this.down['u' + side]);
      e3(_q, ua - el, out * -inn, out * (ab * 0.5 + roll2)); _q.multiply(_p.setFromAxisAngle(Y, out * tw * 0.45)); Q['lowerarm_' + side].copy(_q).multiply(this.down['f' + side]);
      e3(_q, ua - el - 0.06 + 0.35 * hold, out * -inn * 1.1, out * roll2); _q.multiply(_p.setFromAxisAngle(Y, out * tw)); Q['hand_' + side].copy(_q).multiply(this.down['f' + side]);
      e3(Q['clavicle_' + side], 0, Q.spine_03.y * 1.6, 0); Q['clavicle_' + side].copy(Q.spine_03);
    }
    // The recorded movement over it. Arms that are busy (telephone, talking, an instrument) stay as computed.
    if (rec > 0.002) {
      const R = moment(way, ph, wWalk, t + this.seed % 50, wStill, ROW), q3 = i => turn(_m, R[i], R[i + 1], R[i + 2]), up = rec * (1 - 0.75 * P); _n.copy(q3(0)); const chest = q3(3).clone();
      Q.pelvis.slerp(_n, rec); Q.spine_01.slerp(_q.copy(_n).slerp(chest, 0.35), up); Q.spine_02.slerp(_q.copy(_n).slerp(chest, 0.7), up); Q.spine_03.slerp(chest, up); q3(6); e3(_q, this.lookPitch, this.lookYaw, 0); _m.multiply(_q); Q.head.slerp(_m, up); Q.neck_01.slerp(_q.copy(chest).slerp(_m, 0.45), up);
      let lowest = -9; for (const [j, side] of ['l', 'r'].entries()) {
        const out = side === 'l' ? this.outl : this.outr, busy = Math.max(side === 'r' ? P : P * (this.lean > 0 ? 0.85 : 0), side === (this.lean > 0 ? 'l' : 'r') ? K.talk : 0, K.pose), tw = -1.15 + 0.6 * W;
        for (const [n, h, at] of LIMB) { const i = at + j * 3; _d.set(R[i], R[i + 1], R[i + 2]).normalize(); _m.setFromUnitVectors(this.hang[h + side], _d); if (n === 'lowerarm_') _m.multiply(_n.setFromAxisAngle(Y, out * tw * 0.45)); _m.multiply(this.down[h + side]); Q[n + side].slerp(_m, at > 20 ? rec * (1 - busy) : rec); if (n === 'lowerarm_') { _n.setFromUnitVectors(this.hang[h + side], _d).multiply(_m.setFromAxisAngle(Y, out * tw)).multiply(this.down[h + side]); Q['hand_' + side].slerp(_n, rec * (1 - busy)); } }
        const f = 21 + j * 3, pit = Math.atan2(R[f + 1], Math.hypot(R[f], R[f + 2])) - way.flat[j], toe = Math.max(-0.5, Math.min(0.5, Math.atan2(R[f], R[f + 2]))); e3(_q, -pit, toe, 0); Q['foot_' + side].slerp(_q, rec); e3(_q, Math.max(0, -pit) * 0.45, toe, 0); Q['ball_' + side].slerp(_q, rec);
        lowest = Math.max(lowest, -this.thigh * R[10 + j * 3] - this.shin * R[16 + j * 3] + 0.15 * Math.sin(Math.max(0, -pit)));
        Q['clavicle_' + side].copy(Q.spine_03);
      } low = ease(low, lowest, rec);
    }
    // Pelvis height: the longest leg touches the ground; sitting: seat height.
    const standY = low + this.ankle - this.hipY, seat = (s.seat ?? 0.44) / this.scale + 0.085 - this.hipY;
    this.dy = ease(standY, seat, S);
    for (const n of NAMES) this.apply(n);
    const pel = this.bones.pelvis, R = this.rest.pelvis;
    // Pelvis position in the axes of its parent (Root bone may be rotated: go through world axes of the figure).
    _w.set(-0.018 * Math.sin(ph * Math.PI * 2) * amp + 0.03 * shift + (B?.x || 0) * bk, this.dy, -0.02 * S);
    if (!this.toParent) { const par = pel.parent; this.toParent = new THREE.Matrix4().copy(par.matrixWorld).invert().multiply(this.body.matrixWorld); this.toParent.setPosition(0, 0, 0); }
    pel.position.copy(R.lp).add(_w.applyMatrix4(this.toParent));
    this.shadow.scale.set(ease(0.95, 1.05, S), 1, ease(0.72 + 0.45 * W, 1.1, S));
    // Phone in the right hand
    const showPhone = P > 0.6 || !!A?.phone && bk > 0.6; if (this.phone.visible !== showPhone) this.phone.visible = showPhone;
    if (showPhone) { this.bones.hand_r.updateWorldMatrix(true, false); this.root.worldToLocal(this.phone.position.setFromMatrixPosition(this.bones.hand_r.matrixWorld)); this.phone.position.y += 0.05; this.phone.position.z += 0.07; this.phone.position.x -= this.outr * 0.03; this.phone.rotation.set(A?.phone ? 0 : -0.75, 0, 0); }
  }
  release() { this.own?.dispose(); this.own = null; for (const o of this.bits || []) o.removeFromParent(); this.bits = null; this.root.removeFromParent(); const p = pools.get(this.id) || []; if (p.length < 6) { p.push(this); counts.pooled++; } else this.meshes.forEach(m => m.skeleton.dispose?.()); pools.set(this.id, p); counts.live--; }
}
function e3(q, x, y, z) { _e.set(x, y, z); q.setFromEuler(_e); return q; }
function mulberry(a) { a = a >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const YEARS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'], TALL = [0, 0.45, 0.5, 0.55, 0.6, 0.64, 0.68, 0.71, 0.745, 0.775, 0.8, 0.835, 0.865, 0.9, 0.93, 0.96];
/** How tall somebody is against a grown-up, from the name over the balloon: "Ida, seven", "Yunus, 11", "A boy with one skate" (twelve). `age` in the cast says it outright. */
export function childSize(name = '', age = 0) { const q = /, (\d{1,2}|[a-z]+)(?=,|$)/.exec(name || ''), n = age || (q ? +q[1] || YEARS.indexOf(q[1]) : 0) || (/^(An? |The )?(boy|girl)\b/i.test(name || '') ? 12 : 0); return n > 0 && n < 16 ? TALL[n] : 1; }

const mobile = () => globalThis.matchMedia?.('(pointer: coarse)').matches || /iPad|iPhone|iPod/i.test(navigator.userAgent);
export const People = {
  CROWD,
  preload(ids = CROWD) { void loadMotion(); return Promise.all(ids.map(i => loadModel(i).p)); },
  /** A person; kind = a fixed id ('m_staff', 'hoff', …) or nothing for a random passer-by (stable per seed). */
  spawn({ seed = (Math.random() * 1e6) | 0, kind = null, plain = false } = {}) {
    let id = kind;
    if (!id) { const ready = CROWD.filter(i => models.get(i)?.ready); if (!ready.length) { this.preload(CROWD); return null; } id = CROWD[seed % CROWD.length]; if (!models.get(id)?.ready) { loadModel(id); id = ready[seed % ready.length]; } }
    const e = loadModel(id); if (!e.ready) return null;
    const pool = pools.get(id); let f = pool?.pop(); if (f) counts.pooled--; else f = new Figure(id, e);
    counts.spawned++; counts.live++; return f.dress(seed, plain);
  },
  mobile,
  /** One person in one pose as a plain shape, for crowds (StillCrowd.js) → { geometry, material } or null while the model is loading. */
  bake(id, state, seed = 1) {
    const f = this.spawn({ kind: id, seed }); if (!f) return null; for (let i = 0; i < 60; i++) { f.lookT = 9; f.lookTo = [0, 0]; f.update(0.1, state); } f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.root.updateMatrixWorld(true); const m = f.meshes[1], g0 = m.geometry, P = g0.attributes.position, N = g0.attributes.normal, n = P.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3), v = new THREE.Vector3(), w = new THREE.Vector3(); m.skeleton.update();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); w.fromBufferAttribute(N, i).multiplyScalar(0.01).add(v); m.applyBoneTransform(i, v); m.applyBoneTransform(i, w); v.applyMatrix4(m.matrixWorld); w.applyMatrix4(m.matrixWorld).sub(v).normalize(); v.toArray(a, i * 3); w.toArray(b, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b, 3)); g.setAttribute('uv', g0.attributes.uv); if (g0.index) g.setIndex(g0.index); const out = { geometry: g, material: m.material }; f.release(); return out;
  },
  status() { return { ...counts, errors: [...counts.errors], models: [...models].filter(([, e]) => e.ready).map(([k]) => k), materials: mats.size }; },
};
(globalThis.BerlinDev ??= {}).People = People;
