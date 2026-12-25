// Berlin Life — StationModels: the 53 stations of the U2 and U8 as models from Blender (public/assets/stations), with their furniture (StationKit), walls, pillars and lamps (StationProfiles),
// the real surroundings of a station above ground (Surroundings) and the signs with its name. Two files load at a time; the last fourteen stations stay in memory.
//   StationModels.want(parent, 'U2', id, { at: [x, y, z], turn, station, ready })   puts the model in this group as soon as it is there; ready(true / false)
//   StationModels.drop(parent)                                                      takes it out again
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { StationProfiles } from '../state/StationProfiles.js';
import { StationKit } from '../state/StationKit.js';
import { Surroundings } from '../state/Surroundings.js';
import { MaterialBase } from '../state/MaterialBase.js';
import { still } from './Rest.js';
import { sign } from './Paint.js';

const BASE = new URL('/assets/stations/', location.href), KEEP = 14, RETRY = 15000, NAMES = new THREE.PlaneGeometry(6.2, 0.76);
const loader = new GLTFLoader(), assets = new Map(), records = new Map(), wanted = new Map(), queue = [], errors = []; let busy = 0, loads = 0;
const list = fetch(new URL('stations.json', BASE)).then(r => { if (!r.ok) throw new Error('stations.json ' + r.status); return r.json(); }).then(m => { for (const p of m.stations) StationProfiles.register(p); return new Map(m.stations.map(p => [`${p.line}:${p.id}`, p])); })
  .catch(e => { errors.push(String(e.message)); console.warn('[Berlin Life] no station models, bare platforms instead', e); return new Map(); });

async function read(a) {
  const r = await fetch(new URL(a.profile.file, BASE)); if (!r.ok) throw new Error('asset ' + r.status); const { scene } = await loader.parseAsync(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), BASE.href);
  if (!scene.getObjectByName('Station_Floor') || !scene.getObjectByName('Station_Accent')) throw new Error('not a station');
  scene.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.geometry.computeBoundingSphere(); for (const m of [].concat(o.material)) if (m?.transparent) m.forceSinglePass = true; });
  await StationKit.ready(); StationProfiles.apply(scene, a.profile); try { StationKit.furnish(scene, a.profile); } catch (e) { console.error('[StationKit]', a.key, e); } return scene;   // furniture first: copies share it
}
function pump() {
  while (busy < 2 && queue.length) { const a = queue.shift(); busy++; read(a).then(t => { a.model = t; loads++; a.done(t); }).catch(e => { a.failed = performance.now(); errors.push(`${a.key}: ${e.message}`); console.warn('[Berlin Life] station', a.key, e); a.done(null); }).finally(() => { busy--; pump(); }); }
}
function load(profile) {
  const key = `${profile.line}:${profile.id}`; let a = assets.get(key); if (a?.failed && performance.now() - a.failed > RETRY) { assets.delete(key); a = null; }
  if (!a) { a = { key, profile, refs: 0, model: null }; a.promise = new Promise(done => { a.done = done; }); assets.set(key, a); queue.push(a); pump(); } a.last = performance.now(); return a;
}
/** Let go of the stations that nobody has seen for longest. */
function trim() {
  const idle = [...assets.values()].filter(a => a.model && !a.refs).sort((a, b) => a.last - b.last);
  while (assets.size > KEEP && idle.length) { const a = idle.shift(), own = new Set(); assets.delete(a.key); a.model.traverse(o => { if (!o.isMesh) return; own.add(o.geometry); for (const m of [].concat(o.material)) { own.add(m); for (const v of Object.values(m)) if (v?.isTexture) own.add(v); } }); for (const o of own) o.dispose(); }
}
function nameSigns(profile) {
  const st = StationProfiles.wallSign(profile), n = profile.name, u2 = profile.line === 'U2', s = sign(1024, 144, (x, w, h) => {
    x.fillStyle = st.bg; x.fillRect(0, 0, w, h); if (st.bar) { x.fillStyle = st.bar; x.fillRect(0, 0, w, 7); x.fillRect(0, 137, w, 7); } if (st.border) { x.strokeStyle = st.border; x.lineWidth = 8; x.strokeRect(10, 10, 1004, 124); }
    x.fillStyle = st.fg; x.font = `700 ${n.length > 25 ? 39 : n.length > 19 ? 45 : 56}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 512, 76, 960);
  }); s.map.generateMipmaps = false;
  const im = new THREE.InstancedMesh(NAMES, s.material, 6), M = new THREE.Matrix4(); im.name = 'StationNames'; let i = 0;
  for (const y of u2 ? [-8.8, 9.2] : [-12, 12]) for (const x of u2 ? [-18, 0, 18] : [-15, 0, 15]) im.setMatrixAt(i++, M.makeRotationY(y > 0 ? 0 : Math.PI).setPosition(x, 2.3, -y + Math.sign(y) * 0.17)); im.computeBoundingSphere(); return { im, s };
}
const inScene = o => { for (; o; o = o.parent) if (o.isScene) return true; return false; };

async function want(parent, line, id, { at, turn = 0, station = null, ready = () => {} }) {
  if (records.has(parent) || wanted.has(parent)) return; const ticket = Symbol(); wanted.set(parent, ticket); const mine = () => wanted.get(parent) === ticket, profile = (await list).get(`${line}:${id}`); if (!mine()) return; if (!profile) { wanted.delete(parent); ready(false); return; }
  const a = load(profile), model = await a.promise; if (!mine()) return; wanted.delete(parent); if (!inScene(parent)) return; if (!model) { ready(false); return; }
  const root = model.clone(true), signs = nameSigns(profile); root.name = `Station:${line}:${id}`; root.position.set(...at); root.rotation.y = turn; root.add(signs.im); parent.add(still(root)); MaterialBase.treat(root); a.refs++; records.set(parent, { root, signs, asset: a, profile });
  if (line === 'U2' && profile.openAir) Surroundings.register(globalThis.__berlinMetroGame, root, station, profile); ready(true); trim();
}
function drop(parent) {
  wanted.delete(parent); const r = records.get(parent); if (!r) return; records.delete(parent); Surroundings.unregister(r.root); r.root.removeFromParent(); r.signs.im.dispose(); r.signs.s.dispose(); r.asset.refs--; r.asset.last = performance.now();
}
export const StationModels = {
  want, drop,
  /** Is the model in this group a station above ground? */
  openAir: parent => !!records.get(parent)?.profile.openAir,
  /** For the start (SpawnPoint): is anything still on its way? */
  check: () => ({ queued: queue.length, loading: busy, loads, errors: [...errors], stations: [...records.values()].map(r => `${r.profile.line}:${r.profile.name}`) }),
};
(globalThis.BerlinDev ??= {}).Stations = StationModels;
