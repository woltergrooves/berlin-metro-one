// Mijlpaal 0 / G2: één rendering-basis (tone mapping, kleurruimte, belichting, omgevingslicht, schaduw, mist,
// kwaliteit). Voorheen zetten drie systemen elk hun eigen tone mapping (1.07/1.08/1.12), stonden er zes lampen
// los van elkaar in de scene (samen ±3,5× "plat" licht: daardoor oogde alles vaal en zonder diepte) en schreven
// drie systemen om beurten de mist (24–70 m, 42–190 m, 34–132 m), waardoor die verspringt.
//
// Nu is dit de enige eigenaar:
//   - renderer: Khronos PBR Neutral tone mapping (houdt BVG-geel, U2-rood en U8-blauw verzadigd), sRGB-uitvoer;
//   - omgevingslicht: een kleine RoomEnvironment (PMREM) als scene.environment, zodat metaal, tegels en
//     lak echte reflecties en zachte schaduwkanten krijgen (de goedkope vervanger van ambient occlusion);
//   - één lichtset: hemisfeer + zwak ambient + "plafond"-lamp (DirectionalLight, volgt de speler);
//   - mist per omgeving: ondergronds, in de trein, open-air station (met dag/nacht) en de open stad;
//   - kwaliteit: laag / midden / hoog (pixelratio, schaduw), automatisch gekozen, te wijzigen in het GOD-menu.
//
// Andere systemen zetten deze dingen niet meer. Omgeving lezen: BerlinRender.status().
import { CLEAR } from '../city/CityHeights.js';
import { device } from './Device.js';
import { FrameGovernor } from './FrameGovernor.js';
import { PostFX } from './PostFX.js';
import { StationLight } from './StationLight.js';
import * as THREE from 'three';
import './LeanLight.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { season, weatherOn } from './Season.js';
import './Torch.js';
import { Tick } from './Tick.js';
import { clock } from './Clock.js';
import { SkyDome } from './Outdoor.js';
import { MaterialBase } from './MaterialBase.js';

const STORE_KEY = 'berlinLife.quality';
export const PROFILES = {
  laag:   { label: 'Low',   pixelRatio: 1.3,  shadows: false, env: false, envIntensity: 0 },
  midden: { label: 'Medium', pixelRatio: 1.6, shadows: true, still: true, shadowSize: 2048, env: true,  envIntensity: 1.0 },
  hoog:   { label: 'High',   pixelRatio: 1.8,  shadows: true,  env: true,  envIntensity: 1.0, shadowSize: 2048 },
  ultra:  { label: 'Ultra',  pixelRatio: 2,  shadows: true, still: true, env: true, envIntensity: 1.0, shadowSize: 4096, post: true },   // PostFX.js: only when you choose it
};

const isMobile = () => (globalThis.matchMedia?.('(pointer: coarse)').matches) || /iPad|iPhone|iPod/i.test(navigator.userAgent);

// Phones and tablets, every setting but Low: 2 = on an iPad every point of the screen its own (nothing is stretched, so nothing is soft). It was 1.5 for one evening
// (23 Dec 2026, for the speed) and that looked out of focus: the player wants it sharp. At 1.85 an iPad drew 40 to 42 pictures a second on High and Medium in the
// heaviest street, so this costs speed there; FrameGovernor may give back a little, never so much that you see it. An iPhone (3 points per point) has about half as many to draw as an iPad at 2.
const sharpness = prof => Math.min(globalThis.devicePixelRatio || 1, prof.env && (isMobile() || /Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? (device.lean > 1 ? 1.5 : 2) : prof.pixelRatio) * FrameGovernor.scale;

function storedQuality() {
  try { const q = localStorage.getItem(STORE_KEY); if (q && PROFILES[q]) return q; } catch {}
  return null;
}
// Standaard "midden": dezelfde pixelratio als vóór G2 op iPhone/iPad (geen extra GPU-last), zonder schaduw.
function autoQuality() { return isMobile() ? 'midden' : 'hoog'; }

// Per omgeving: mist, lampen en omgevingslicht. Ondergronds = warm TL-licht van boven, donkere tunnel.
const ENV = {
  ondergronds: { fog: 0x14171a, near: 30, far: 105, hemiSky: 0xfff4e4, hemiGround: 0x4a443c, hemi: 0.95, amb: 0.22, key: 1.55, keyColor: 0xfff2dc, env: 0.55 },
  // U8-perron: zelfde mist als ondergronds; de tunnel verdwijnt in het donker (geen buurstations in de verte).
  u8:          { fog: 0x14171a, near: 30, far: 105, hemiSky: 0xfff4e4, hemiGround: 0x4a443c, hemi: 0.95, amb: 0.22, key: 1.55, keyColor: 0xfff2dc, env: 0.55 },
  winkel:      { fog: 0x1c1a17, near: 20, far: 60, hemiSky: 0xfff8ec, hemiGround: 0x8a7c66, hemi: 2.0, amb: 0.95, key: 1.5, keyColor: 0xfff4e0, env: 0.5 },
  trein:       { fog: 0x0e1012, near: 34, far: 115, hemiSky: 0xfff4e4, hemiGround: 0x3c3832, hemi: 0.9,  amb: 0.22, key: 1.3,  keyColor: 0xfff2dc, env: 0.5 },
};
const _c = new THREE.Color(), _sky = new THREE.Color(), _at2 = new THREE.Vector3();
const clamp01 = v => Math.max(0, Math.min(1, v));
const mix = (a, b, t) => a + (b - a) * t;

function daylight() {
  return season.light();   // the sun of today in Berlin (Season.js)
}

function environmentOf(game) {
  const p = game.player || {};
  if (p.__walk3d && p.__walkInside && !p.__sight) return 'winkel';     // inside a shop (SpaetiRoom.js). __sight: a flat with the real street in its windows, the light of the room comes with indoor() (HomeView.js)
  if (p.__walk3d) return 'openair';   // walkable 3D neighbourhood (src/street/Walk3D.js)
  if (p.activeTrain || p.__u8Active) return 'trein';
  if (p.__line) return p.__lineOpenAir ? 'openair' : 'ondergronds';   // nieuwe lijnen (src/lines/)
  if (p.__openAirStation) return 'openair';
  if (Number.isInteger(p.__u8FullStation) || (p.__u8Area && p.position?.y < -1)) return 'u8';
  return 'ondergronds';
}

let game = null, quality = 'midden', current = '', envTex = null, frameId = null, casterTask = null;
const rig = {};
const counts = { casters: 0, receivers: 0, scans: 0 };

function applyQuality() {
  const r = game.renderer, prof = PROFILES[quality];
  r.setPixelRatio(sharpness(prof)); PostFX.set(!!prof.post && device.lean < 2);
  r.setSize(globalThis.innerWidth, globalThis.innerHeight, false);
  const wantShadows = !!prof.shadows, wantEnv = prof.env ? envTex : null;
  let recompile = false;
  if (r.shadowMap.enabled !== wantShadows) {
    r.shadowMap.enabled = wantShadows;
    r.shadowMap.type = THREE.PCFShadowMap;
    rig.key.castShadow = wantShadows;
    recompile = true;
  }
  // Omgevingslicht kost per pixel een paar textuurlookups: op "laag" uit (zuinigste stand voor oudere iPhones).
  if (game.scene.environment !== wantEnv) { game.scene.environment = wantEnv; recompile = true; }
  // Materialen moeten opnieuw compileren als schaduw of omgevingslicht aan/uit gaat.
  if (recompile) game.scene.traverse(o => { const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { x.needsUpdate = true; }); });
  if (wantShadows) {
    const s = Math.min(prof.shadowSize || 1024, [4096, 2048, 1024, 1024][device.lean]);
    if (rig.key.shadow.mapSize.x !== s) { rig.key.shadow.mapSize.set(s, s); rig.key.shadow.map?.dispose(); rig.key.shadow.map = null; }
    r.shadowMap.autoUpdate = !prof.still; r.shadowMap.needsUpdate = true;   // 'midden': the sun shadow is a still, renewed when you move
    if (prof.still) { if (casterTask) { Tick.cancel(casterTask); casterTask = null; } return; }
    if (!casterTask) casterTask = Tick.every('render.shadow-casters', 2500, markShadows);
    markShadows();
  } else if (casterTask) { Tick.cancel(casterTask); casterTask = null; }
}

// Schaduw (alleen "hoog"): treinen en reizigers werpen, perrons/vloeren van geladen stations ontvangen.
// Eén lichte ronde per 2,5 s; reeds gemarkeerde objecten worden overgeslagen.
function markShadows() {
  counts.scans++;
  const cast = root => root?.traverse?.(o => { if (o.isMesh && !o.castShadow) { o.castShadow = true; counts.casters++; } });
  for (const t of game.trains || []) cast(t.group);
  for (const t of game.u8Trains || []) cast(t.group);
  // Reizigers hangen genest in stationsgroepen: één naamronde door de scene (±10k objecten, 1× per 2,5 s).
  const people = [];
  game.scene.traverse(o => { if (o.isSkinnedMesh && !o.castShadow) people.push(o); });
  for (const o of people) { o.castShadow = true; counts.casters++; }
  for (const chunk of game.world?.chunks?.values?.() || []) {
    const root = chunk.structure; if (!root || root.userData.__renderReceive) continue;
    root.userData.__renderReceive = true;
    root.traverse(o => { if (o.isMesh) { o.receiveShadow = true; counts.receivers++; } });
  }
}

function buildRig() {
  const scene = game.scene;
  rig.hemi = new THREE.HemisphereLight(0xfff4e4, 0x4a443c, 1); rig.hemi.name = 'RenderHemi';
  rig.amb = new THREE.AmbientLight(0xffffff, 0.2); rig.amb.name = 'RenderAmbient';
  rig.key = new THREE.DirectionalLight(0xfff2dc, 1.5); rig.key.name = 'RenderKey';
  const sc = rig.key.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 0.5; sc.far = 40;
  rig.key.shadow.bias = -0.0006; rig.key.shadow.normalBias = 0.03;
  scene.add(rig.hemi, rig.amb, rig.key, rig.key.target);
  rig.sky = new SkyDome(); scene.add(rig.sky.mesh);
  for (const o of [rig.hemi, rig.amb, rig.key, rig.key.target, rig.sky.mesh]) o.userData.outside = true;   // drawn in the open city as well (Walk3D)
  // Omgevingslicht: klein (lage resolutie volstaat voor ruwe materialen), één keer gemaakt.
  const pmrem = new THREE.PMREMGenerator(game.renderer);
  const room = new RoomEnvironment();
  envTex = pmrem.fromScene(room, 0.04).texture;
  room.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
  pmrem.dispose();
}

// Under ground and indoors: a real place as light. The Vijzelgracht metro station in Amsterdam for trains and tunnels, a café for the shops (HDRIs of Poly Haven).
const rooms = {}, asked = {};
async function roomLight(n) {
  if (asked[n]) return; asked[n] = true;
  try {
    const read = async (f, w, h) => { const b = await createImageBitmap(await (await fetch(new URL(`/assets/city/tex/room_${f}.webp`, location.href))).blob()), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    const W = 512, H = 256, a = await read(n, W, H), g = await read(n + '_g', W, H), out = new Uint16Array(W * H * 4), lin = Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), hf = THREE.DataUtils.toHalfFloat, one = hf(1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, o = (y * W + x) * 4, k = 1.7 * 2 ** (g[i] / 255 * 6); out[o] = hf(lin[a[i]] * k); out[o + 1] = hf(lin[a[i + 1]] * k); out[o + 2] = hf(lin[a[i + 2]] * k); out[o + 3] = one; }
    const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; pm ??= new THREE.PMREMGenerator(game.renderer); rooms[n] = pm.fromEquirectangular(t).texture; t.dispose();
  } catch (e) { console.info('[Berlin Life] room light', n, e?.message || e); }
}

// Outdoors: horizon colour (also the fog), sun by the clock, a sky dome and one still sun shadow of ±55 m around you.
const _low = { x: 0, y: 0 };   // x: how near the sun is to the horizon · y: how far it has set
const _z = new THREE.Color(), _sun = new THREE.Vector3(), _at = new THREE.Vector3(1e9, 0, 0);
const dusk = d => Math.max(0, 1 - Math.abs(d - 0.16) / 0.2);
function horizon(out, d) { const g = Math.max(season.grey, season.fog), k = Math.min(1, d * 1.35); return out.setHex(0x0c1220).lerp(_c.setHex(0x2a231d), g * 0.75).lerp(_c.setHex(0xb9cbd6).lerp(_z.setHex(0xa3a9ac), g), k).lerp(_c.setHex(0xe3a294), dusk(d) * Math.min(1, d * 14) * 0.6 * (1 - 0.85 * g)); }
function shadowBox(r, far) { const c = rig.key.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.far = far; c.updateProjectionMatrix(); game.renderer.shadowMap.needsUpdate = true; }
// Open city: the sky dome itself, blurred, is the ambient light and what windows and cars reflect. Renewed when the light has changed.
let skyAt = -1, skyRev = -1, pm = null, skyScene = null;
function skyLight(d) {
  if (!PROFILES[quality].env || Math.abs(d - skyAt) < (_low.x > 0.05 ? 0.035 : 0.07) && rig.skyEnv && skyRev === season.rev) return; skyAt = d; skyRev = season.rev; pm ??= new THREE.PMREMGenerator(game.renderer);
  if (!skyScene) { skyScene = new THREE.Scene(); const g = new THREE.Mesh(new THREE.SphereGeometry(290, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false })); skyScene.add(new THREE.Mesh(rig.sky.mesh.geometry, rig.sky.mesh.material), g); skyScene.userData.ground = g.material; }
  sunAndSky(game.player); rig.sky.u.hdr.value = 1; const z0 = rig.sky.u.zen.value.clone(); rig.sky.u.zen.value.lerp(_z.setHex(0xa9b4bb), 0.62 * Math.min(1, d * 2)); skyScene.userData.ground.color.setHex(0x6d6a62).multiplyScalar(0.12 + d * 0.75); const old = rig.skyEnv, tm = game.renderer.toneMapping, p0 = rig.sky.mesh.position; void p0; game.renderer.toneMapping = THREE.NoToneMapping; rig.skyEnv = pm.fromScene(skyScene, 0, 0.1, 400, { size: 128 }); rig.sky.u.zen.value.copy(z0); rig.sky.u.hdr.value = 0.3; game.renderer.toneMapping = tm; old?.dispose();
}
let lastSun = -9;
function sunAndSky(p) {
  const d = daylight(), h = clock.minute / 60, a = d > 0.02 ? clamp01((h - season.rise) / (season.down - season.rise)) * Math.PI : 1.9, pos = p.__sight || p.position, u = rig.sky.u;
  { const real = Math.sin(a) * season.high, y = d > 0.02 ? Math.max(0.2, real) : 0.5, c = Math.sqrt(1 - y * y), n = Math.hypot(Math.cos(a), 0.62); _sun.set(Math.cos(a) / n * c, y, 0.62 / n * c);   // rises in the east (+x), stands in the south (+z), low in winter
    _low.x = d > 0.02 ? 1 - clamp01((Math.asin(Math.min(1, Math.max(0, real))) * 57.3 - 1.5) / 11) : 0; _low.x *= _low.x * (3 - 2 * _low.x) * Math.min(1, d * 14); _low.y = clamp01((0.2 - d) / 0.16); }
  u.city.value = p.__walk3d ? 1 : 0; u.grey.value = Math.max(season.grey, season.fog); if (p.__walk3d) { rig.sky.photos(Math.max(season.grey, season.fog)); if (rig.sky.fresh) { rig.sky.fresh = false; skyAt = -1; } }
  const eye = game.camera?.getWorldPosition?.(rig.sky.mesh.position) || rig.sky.mesh.position.copy(pos); void eye;
  horizon(u.hor.value, d); u.zen.value.setHex(0x050914).lerp(_z.setHex(0x4f7fae), Math.min(1, d * 1.15)); u.sun.value.copy(_sun); u.day.value = d; u.low.value = _low.x; u.gone.value = _low.y; u.t.value = performance.now() / 1000;
  u.sunCol.value.setHex(d > 0.5 ? 0xfff2d8 : 0xffb070).multiplyScalar(d > 0.02 ? Math.min(1, 0.35 + d) : 0.12);
  const span = p.__walk3d ? (p.__flyH > 60 ? 420 : p.__flyH > 25 ? 200 : 95) : 55; if (rig.wide !== span) { rig.wide = span; shadowBox(span, 320); _at.set(1e9, 0, 0); }
  // Move the lamp (and renew the shadow) only after a few metres or when the sun has moved: the still stays sharp and cheap.
  if (_at.distanceTo(pos) > 7 + (p.__speed || 0) * 1.1 || Math.abs(h - lastSun) > 0.25 || !PROFILES[quality].still) {
    _at.copy(pos); lastSun = h; rig.key.position.copy(pos).addScaledVector(_sun, 120); rig.key.target.position.copy(pos); rig.key.target.updateMatrixWorld(); game.renderer.shadowMap.needsUpdate = true; rig.renew = performance.now() + 900;
  } else if (rig.renew && performance.now() > rig.renew) { rig.renew = performance.now() + 5000; game.renderer.shadowMap.needsUpdate = true; }   // late-loaded buildings
}

function applyEnvironment() {
  const scene = game.scene, fog = scene.fog, p = game.player, kind = environmentOf(game);
  const prof = PROFILES[quality];
  let e; const st = prof.env ? StationLight.update(game, daylight()) : null;
  if (kind === 'openair') {
    // Open-air station: dag/nacht uit de spelklok.
    const d = daylight();
    horizon(_sky, d);
    e = { near: mix(40, 60, d), far: mix(140, 220, d), hemi: mix(0.34, 0.8, d), amb: mix(0.1, 0.08, d), key: mix(0.18, 2.5, d), env: mix(0.2, 0.42, d) };
    if (!p.__walk3d) { e.hemi = st ? mix(0.42, 0.85, d) : 0.85; e.amb = st ? 0.1 : mix(0.3, 0.1, d); if (prof.env) { skyLight(d); e.env = mix(0.5, 0.72, d); } }   // open-air station: the platform lamps are on
    else { e.near = mix(120, 420, d); e.far = mix(1100, 3300, d); e.hemi = mix(0.55, 0.95, d); e.amb = mix(0.3, 0.42, d); e.key = mix(0.25, 6.0, d); e.env = mix(0.7, 0.78, d); const g = Math.max(season.grey, season.fog); e.key *= 1 - 0.94 * g; e.env *= 1 + 0.35 * g * d; e.hemi *= 1 + 0.12 * g; if (season.fog > 0.04) { const v = 78 * 10 ** ((1 - season.fog) * 2); e.far = Math.min(e.far, v); e.near = Math.min(e.near, v * 0.05); } const wetAir = Math.max(season.rain, season.snowing); if (wetAir > 0.05) { e.far *= 1 - 0.5 * wetAir; e.near *= 1 - 0.7 * wetAir; } const cl = clamp01(d * 1.3 - 0.3) * (1 - g) * (p.__flyH > 20 ? 1 : 0.4); e.hemi *= 1 - 0.26 * cl; e.amb *= 1 - 0.5 * cl; e.env *= 1 - 0.16 * cl; e.key *= 1 + 0.1 * cl; rig.clear = cl; skyLight(d); if (p.__flyH > 20) { const k = Math.min(1, p.__flyH / 500), up = clamp01((p.__flyH - 20) / 60) * (1 - clamp01(d * 2.5)); e.near *= 1 + k * 3; e.far *= (1 + k * 3.4) * (1 + 0.9 * up); e.env *= 1 - 0.55 * up; e.hemi *= 1 - 0.55 * up; e.amb *= 1 - 0.55 * up; } CLEAR.x = clamp01(1 - 1.4 * Math.max(season.fog, wetAir * 0.7)); if (g > 0.3) e.far *= 1 - 0.18 * g; else if (season.wet > 0.4 && wetAir < 0.05) { e.near *= 1.5; e.far *= 1.25; } }   // open city: the sky itself (in a shop: its lamps) gives the light
    if (fog) { fog.color.copy(_sky); if (p.__walk3d) { const g = Math.max(season.grey, season.fog), n = 0.15 * (1 - clamp01(d / 0.3)), c = fog.color, v = 0.55 + 0.6 * g, w = 1 - 0.85 * g; c.setRGB(c.r * (1 - n) + n * (0.078 * v + 0.02 * w), c.g * (1 - n) + n * (0.058 * v + 0.025 * w), c.b * (1 - n) + n * (0.044 * v + 0.045 * w)); c.r *= 1 + 0.12 * _low.x * w; c.b *= 1 - 0.09 * _low.x * w; } } if (scene.background?.isColor) scene.background.copy(_sky);
    rig.hemi.color.setHex(0xdfeeff); rig.hemi.groundColor.setHex(0x5a5650); if (p.__walk3d && rig.clear) rig.hemi.color.lerp(_z.setHex(0xc4dcff), rig.clear);   // clear noon as on the oblique photographs of 2025: less light from all sides, deeper and bluer shade
    if (p.__walk3d && rig.clear) rig.hemi.groundColor.lerp(_z.setHex(0x9a8a72), 0.62 * rig.clear);   // bounce light: a street in the sun throws warm light back up against walls, under balconies, cars and chins
    if (p.__walk3d && _low.x > 0.02) rig.hemi.color.lerp(_z.setHex(_low.y > 0.5 ? 0xa9a2dc : 0xffbdbf), 0.42 * _low.x * (1 - Math.max(season.grey, season.fog)));   // the pink of the sky comes down on everything
    rig.key.color.setHex(d > 0.5 ? 0xfff6ea : d > 0.06 ? 0xffc48a : 0x9fb4ff);
  } else {
    e = ENV[kind]; if (st) e = { ...e, hemi: st.env ? 0.16 : 0.5, amb: st.env ? 0.03 : 0.1, key: 0.42, env: st.env ? 1 : 0.4 };   // the lamps of the station do the work (StationLight.js)
    if (fog) fog.color.setHex(e.fog);
    if (scene.background?.isColor) scene.background.setHex(e.fog);   // onder de grond geen hemel door tunnelgaten: achtergrond = mistkleur
    rig.hemi.color.setHex(e.hemiSky); rig.hemi.groundColor.setHex(e.hemiGround); rig.key.color.setHex(e.keyColor);
  }
  if (fog) { fog.near = e.near; fog.far = e.far; const w = p?.__wideRoom; if (w && performance.now() - w[1] < 400) { fog.near = w[0] * 0.5; fog.far = w[0]; } }   // a hall of 150 m (districts/ber/hall.js) asks for more every frame
  rig.hemi.intensity = e.hemi; rig.amb.intensity = e.amb; rig.key.intensity = e.key;
  weatherOn(!!p?.__walk3d && (!p.__walkInside || !!p.__sight)); const wantEnv = prof.env ? (st?.env || (kind === 'openair' && rig.skyEnv ? rig.skyEnv.texture : (kind === 'winkel' ? rooms.cafe : rooms.metro) || envTex)) : null; if (prof.env) roomLight(kind === 'winkel' ? 'cafe' : 'metro'); if (scene.environment !== wantEnv && scene.environment && wantEnv) scene.environment = wantEnv;
  scene.environmentIntensity = e.env * prof.envIntensity;
  const out = kind === 'openair'; rig.sky.mesh.visible = out;
  if (out) { sunAndSky(p); current = kind; return; }
  if (rig.wide) { rig.wide = false; shadowBox(18, 40); }
  // Lamp volgt de speler: bijna loodrecht van boven (zoals plafondverlichting), schaduw valt onder treinen/mensen.
  const pos = p?.position;
  if (pos) {
    const ox = kind === 'openair' ? 9 : 2.5, oz = kind === 'openair' ? 6 : 3.5;
    rig.key.position.set(pos.x + ox, pos.y + 16, pos.z + oz);
    rig.key.target.position.set(pos.x, pos.y - 2, pos.z);
  }
  current = kind;
}

export const RenderBase = {
  install(g) {
    if (game) return;
    game = g;
    quality = device.lean > 2 ? 'laag' : storedQuality() || autoQuality();   // two crashes: the lightest one (Device.js)
    const r = g.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    buildRig();
    applyQuality(); FrameGovernor.start(() => { game.renderer.setPixelRatio(sharpness(PROFILES[quality])); });
    applyEnvironment();
    // Als eerste geregistreerd: dit `before`-deel loopt als laatste vóór de render en heeft dus het laatste woord.
    frameId = Tick.frame('RenderBase', { before: applyEnvironment });
  },
  get quality() { return quality; },
  /** Daglicht 0 (nacht) … 1 (middag) uit de spelklok; hemelkleur buiten (G4: verlichte ramen, verre silhouetten). */
  get daylight() { return daylight(); },
  /** Direction of the sun (or moon) in the world. */
  get sun() { return _sun; },
  get sky() { return horizon(_sky, daylight()); },
  setQuality(q) {
    if (!PROFILES[q] || !game) return false;
    quality = q;
    try { localStorage.setItem(STORE_KEY, q); } catch {}
    device.reset();
    applyQuality();
    MaterialBase.rescan?.();   // G3a: laag → midden zet Lambert-materialen direct om
    return true;
  },
  /** Draws a room while the street outside has its own light (HomeView.js): lamps from above and what comes in through the windows, no haze, no rain on the floor. cosy = 1: only the lamps. */
  indoor(draw, cosy = 0) {
    if (!rig.hemi) return draw(); const s = game.scene, fog = s.fog, d = daylight() * (1 - cosy), W = ENV.winkel, L = [rig.hemi, rig.amb, rig.key], was = L.map(l => [l.intensity, l.color.getHex(THREE.LinearSRGBColorSpace)]), g0 = rig.hemi.groundColor.getHex(THREE.LinearSRGBColorSpace), p0 = rig.key.position.clone(), t0 = rig.key.target.position.clone(), env = s.environment, ei = s.environmentIntensity, f0 = fog && [fog.near, fog.far], at = game.camera.getWorldPosition(_at2);
    rig.hemi.intensity = mix(0.95, 1.25, d); rig.amb.intensity = mix(0.35, 0.45, d); rig.key.intensity = mix(0.8, 0.95, d); rig.hemi.color.setHex(0xffe9cc).lerp(_c.setHex(0xf6f8ff), d); rig.hemi.groundColor.setHex(W.hemiGround); rig.amb.color.setHex(0xffe2c0).lerp(_c.setHex(0xffffff), d); rig.key.color.setHex(0xffdcae).lerp(_c.setHex(W.keyColor), d); rig.key.position.set(at.x + 2.5, at.y + 16, at.z + 3.5); rig.key.target.position.set(at.x, at.y - 2, at.z); rig.key.target.updateMatrixWorld(); if (fog) { fog.near = 400; fog.far = 900; } weatherOn(false); roomLight('cafe'); if (env) s.environment = rooms.cafe || envTex || env; s.environmentIntensity = W.env * PROFILES[quality].envIntensity * mix(0.75, 1, d);
    try { draw(); } finally { L.forEach((l, i) => { l.intensity = was[i][0]; l.color.setHex(was[i][1], THREE.LinearSRGBColorSpace); }); rig.hemi.groundColor.setHex(g0, THREE.LinearSRGBColorSpace); rig.key.position.copy(p0); rig.key.target.position.copy(t0); rig.key.target.updateMatrixWorld(); if (fog) [fog.near, fog.far] = f0; weatherOn(true); s.environment = env; s.environmentIntensity = ei; }
  },
  /** The speed test: another setting for a moment, without remembering it. */
  trial(q) { if (PROFILES[q] && game) { quality = q; applyQuality(); } },
  status() {
    const r = game?.renderer;
    return { quality, auto: !storedQuality(), environment: current, toneMapping: 'Neutral', exposure: r?.toneMappingExposure,
      pixelRatio: r?.getPixelRatio(), shadows: !!r?.shadowMap.enabled, ...counts,
      materials: MaterialBase.status?.() && (({ converted, tuned }) => ({ converted, tuned }))(MaterialBase.status()),
      stationProfiles: globalThis.BerlinStationProfiles?.status?.().templates ?? null };
  },
  // GOD-menu: kwaliteitskeuze.
  mountGod(panel, tools) {
    if (document.querySelector('#renderQualityGod')) return;
    const d = document.createElement('div');
    d.id = 'renderQualityGod';
    d.style.cssText = 'margin:6px 10px;padding:8px 10px;border-radius:10px;background:#ffffff12;border:1px solid #ffffff22;color:#fff;font:700 12px Arial;line-height:1.45;display:block;text-align:left';
    const draw = () => {
      const s = RenderBase.status();
      d.innerHTML = `<div style="display:block">🎨 Graphics quality${s.auto ? ' (automatic)' : ''}</div>` +
        `<div style="display:flex;gap:6px;margin-top:6px">${Object.entries(PROFILES).map(([k, v]) =>
          `<button data-q="${k}" style="flex:1;min-height:36px;border-radius:8px;border:1px solid #ffffff33;font:700 12px Arial;background:${k === s.quality ? '#ffcf5c' : '#ffffff18'};color:${k === s.quality ? '#111' : '#fff'}">${v.label}</button>`).join('')}</div>` +
        `<button data-speed style="width:100%;min-height:36px;margin-top:6px;border-radius:8px;border:1px solid #ffffff33;font:700 12px Arial;background:#ffffff18;color:#fff">⏱ Speed test · 2 minutes</button>` +
        `<div style="display:block;font-weight:400;opacity:.8;margin-top:4px">Pixelratio ${s.pixelRatio?.toFixed(2)} · shadows ${s.shadows ? 'on' : 'off'} · surroundings: ${s.environment}</div>` +
        `<div style="display:block;font-weight:400;opacity:.8">Materials (G3a): ${s.materials ? `${s.materials.converted} converted to PBR, ${s.materials.tuned} tuned${s.quality === 'laag' ? ' · low: Lambert stays' : ''}` : '—'}</div>` +
        `<div style="display:block;font-weight:400;opacity:.8">Stationsprofielen (G3b): ${(() => { const p = globalThis.BerlinStationProfiles?.status?.(); return p ? `${p.profiles} stations · ${p.templates} geladen${p.failed ? ` · ${p.failed} skipped` : ''}` : '—'; })()}</div>` +
        `<div style="display:block;font-weight:400;opacity:.8">Open-air station surroundings (G4): ${(() => { const g = globalThis.BerlinSurroundings?.status?.(); return g ? `${g.packs} packs · loaded: ${g.loaded.join(', ') || 'none'}${g.failed ? ` · ${g.failed} errors` : ''} · © OpenStreetMap contributors` : '—'; })()}</div>`;
      d.querySelector('button[data-speed]').onclick = ev => { ev.stopPropagation(); panel.classList.remove('on'); globalThis.BerlinSpeedTest?.open(); };
      d.querySelectorAll('button[data-q]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); RenderBase.setQuality(b.dataset.q); draw(); game.ui?.notify?.(`Graphics quality: ${PROFILES[b.dataset.q].label}`); }; });
    };
    tools.parentNode.insertBefore(d, tools);
    draw();
    let last = '';
    Tick.every('god.render-quality', 1500, () => { if (!panel.classList.contains('on')) return; const k = JSON.stringify(RenderBase.status()); if (k !== last) { last = k; draw(); } });
  },
};
globalThis.BerlinRender = RenderBase;
