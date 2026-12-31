// Berlin Life — CityStream (Dec 2026): keeps the part of Berlin around you in memory.
//
//   · tiles of 500 m (public/assets/city/t2, made with tools/city) come in through two workers (CityWorker.js) and leave again;
//   · near: everything · middle: houses, streets, trees as pictures · far: the skyline per km² (public/assets/city/f2);
//   · answers questions about the ground: what do I stand on, is there a wall, where is a free spot.
// City metres: x = east − 392000, z = 5820000 − north (UTM 33N); Amsterdam lies in the same metres, 60 km to the west (Amsterdam.js). The group moves with the player's own zero point (City.js).
import * as THREE from 'three';
import { SKIP } from './CityLandmarks.js';
import { ORIGIN } from './CityHouses.js';
import { sharpen, blunt } from './CitySharp.js';
import { device } from '../state/Device.js';
import { inAms } from './Amsterdam.js';
import { H } from './CityHeights.js';
import { Cuts } from './CityCuts.js';
import { Dips } from './Dips.js';
import { DATA, halls } from './OpenStations.js';
import { U, LOOK3D, NEARBY, setArrays, walls, wallsFar, rails, thingMat, cutMat, groundMat, farMat } from './CityMaterials.js';
import { Beyond } from './CityFly.js';
import { CityLamps } from './CityLamps.js';
import { treesMat } from './CityTrees.js';
import { SOLIDS } from './CityWares.js';

const WOOD = 9000;
export const T = 500, CELL = 8, NAV = { yard: 0, road: 1, walk: 2, house: 3, water: 4, green: 5, path: 6 };
const base = new URL('/assets/city/', location.href).href, key = (i, j) => i * 4096 + j, geoOf = (r, scaleless) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r.p, r.p instanceof Float32Array && !r.q ? 3 : 4)); if (r.q) g.setAttribute('normal', new THREE.BufferAttribute(r.q, 4, true)); if (r.u) g.setAttribute('aU', new THREE.BufferAttribute(r.u, 2)); if (r.k && r.q) g.setAttribute('aK', new THREE.BufferAttribute(r.k, 4)); if (r.t) g.setAttribute('aT', new THREE.BufferAttribute(r.t, 4, true)); g.setIndex(new THREE.BufferAttribute(r.i, 1)); void scaleless; return g; };
function free() { this.array = null; }   // vertex data lives on the GPU only
const _v = new THREE.Vector3();
export class CityStream {
  constructor(group, { near = 430, keep = 640, far = 2600, low = false } = {}) {
    Object.assign(this, { group, near, keep, far, low }); LOOK3D.deep = !low; this.tiles = new Map(); this.kms = new Map(); this.missing = new Set(); this.jobs = new Map(); this.seq = 0; this.queue = []; this.vx = this.vz = 0; this.stats = { tiles: 0, loads: 0, errors: 0, ms: 0, far: 0 }; this.listeners = [];
    const n = device.lean ? 1 : Math.min(2, (navigator.hardwareConcurrency || 2)); this.workers = Array.from({ length: n }, () => { const w = new Worker(new URL('./CityWorker.js', import.meta.url), { type: 'module' }); w.busy = 0; w.onmessage = e => this.receive(w, e.data); w.onerror = e => { console.error('[City] worker', e.message); this.stats.errors++; }; return w; });
    this.ready = new Promise(ok => { this._ok = ok; }); this.shared = []; this.index = null;
    fetch(base + 'index.json').then(r => (r.ok ? r.json() : null)).then(j => { if (j) this.index = { t: new Set(j.t), f: new Set(j.f) }; }).catch(() => {});
    this.dips = base + 'h/dips.bin'; Dips.load(this.dips); this.under = false; this.cuts = H.off ? null : base + 'h/cuts.bin'; this.cutsReady = H.off; if (this.cuts) Cuts.load(this.cuts).then(() => { this.cutsReady = true; H.cut = Cuts.at; });
    this.lampUrl = base + 'nav/car.bin'; this.lamps = new CityLamps(this); this.region = null;   // the first question decides which façades come: Berlin or Amsterdam
  }
  /** Which city is x in? Another one than before: other façades, and `ready` waits for those. */
  city(x) { const ams = inAms(x); if (ams === this.region) return this.ready; if (this.region !== null) { this.ready = new Promise(ok => { this._ok = ok; }); this.tallMesh?.removeFromParent(); this.tallMesh?.geometry.dispose(); this.tallMesh = this.tallAll = null; this.tall = false; } this.region = ams; this.textures(ams); return this.ready; }
  /** The façades of the city where you are. Two cities never show at once: they lie 60 km apart. */
  textures(ams) {
    const size = this.low || device.lean ? 512 : 1024, w = this.workers[0], n = (this._tex = (this._tex || 0) + 1), put = a => { if (n !== this._tex) return; blunt(); setArrays(a); U.ams.value = ams ? 1 : 0; this._ok(true); if (!this.low && device.lean < 2) setTimeout(() => { if (n === this._tex) sharpen(globalThis.__berlinMetroGame?.renderer, ams); }, 2500); };
    const main = () => import('./CityTextures.js').then(m => m.buildArrays(base + 'tex/', size, ams)).then(put).catch(e => { console.error('[City] textures', e); this.stats.errors++; });
    if (typeof OffscreenCanvas === 'undefined') return main(); (this._wait ||= []).push(a => (a ? put(a) : main())); this.onTextures = a => this._wait.shift()?.(a); w.postMessage({ textures: base + 'tex/', size, ams });
  }
  on(f) { this.listeners.push(f); }
  // ── Which tiles ──
  update(x, z, view) {
    const px = this.x ?? x, pz = this.z ?? z, now = performance.now(), dt = (now - (this.at || now)) / 1000; this.at = now; if (dt > 0) { const u = (x - px) / dt, w = (z - pz) / dt, k = Math.min(1, dt * 1.5), ok = Math.hypot(u, w) < 90; this.vx += ((ok ? u : 0) - this.vx) * k; this.vz += ((ok ? w : 0) - this.vz) * k; }
    this.city(x); this.x = x; this.z = z; if (!DATA.list || this.stairs === null) return; const V = Math.hypot(this.vx, this.vz), q = V > 14 ? Math.min(6, 170 / V) : 0, ax = this.vx * q, az = this.vz * q;   // driving fast: what lies ahead comes first, up to 170 m further
    const R = this.near, i0 = Math.floor((x - R + Math.min(0, ax)) / T), i1 = Math.floor((x + R + Math.max(0, ax)) / T), j0 = Math.floor((z - R + Math.min(0, az)) / T), j1 = Math.floor((z + R + Math.max(0, az)) / T), want = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const d = this.dist(i, j, x, z), e = q ? this.dist(i, j, x + ax, z + az) : d; if (d < R || e < R && d < this.keep - 30) want.push([Math.min(d, e), i, j]); }
    want.sort((a, b) => a[0] - b[0]); for (const [d, i, j] of want) { const k = key(i, j); if (this.tiles.has(k) || this.missing.has(k)) continue; if (this.index && !this.index.t.has(`${i}_${j}`)) { this.missing.add(k); continue; } this.load(i, j, d); }
    for (const [k, t] of this.tiles) { const d = this.dist(t.i, t.j, x, z); t.d = d; if (d > this.keep) { this.drop(k, t); continue; } if (t.chunks) for (const c of t.chunks) { const dc = Math.max(Math.abs(x - c.x) - 125, Math.abs(z - c.z) - 125, 0); if (c.detail) { c.detail.visible = dc < 130; c.detail.geometry.setDrawRange(0, dc < 45 ? Infinity : c.detail.userData.split); } if (c.rail) c.rail.visible = dc < 110; if (c.fence) c.fence.visible = dc < 260; if (c.things) c.things.visible = dc < 210; if (LOOK3D.deep) { if (c.walls) c.walls.material = this.close(c.walls, t, x, z) ? walls() : wallsFar(); if (c.street) c.street.material = this.close(c.street, t, x, z) ? t.matS : t.matSF; } } }
    // skyline
    const F = this.far, a0 = Math.floor((x - F) / 1000), a1 = Math.floor((x + F) / 1000), b0 = Math.floor((z - F) / 1000), b1 = Math.floor((z + F) / 1000);
    for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const k = key(i, j), d = Math.hypot(Math.max(i * 1000 - x, 0, x - i * 1000 - 1000), Math.max(j * 1000 - z, 0, z - j * 1000 - 1000)); if (d < F && !this.kms.has(k)) { const o = { i, j, m: null }; this.kms.set(k, o); const none = this.index && !this.index.f.has(`k${i}_${j}`); if (none && this.region) { o.m = []; continue; } this.post({ far: 1, k: `${i}_${j}`, trees: this.region ? null : base + 'fartrees.bin', url: none ? null : `${base}f2/k${i}_${j}.bct`, looks: this.region ? null : base + 'farlook.bin' }, (r, t) => this.addFar(o, r, t), 900 + d); } }
    for (const [k, o] of this.kms) { if (!o.m) continue; if (Math.abs(o.i * 1000 + 500 - x) > F + 900 || Math.abs(o.j * 1000 + 500 - z) > F + 900) { for (const m of o.m) if (m) { m.removeFromParent(); m.geometry.dispose(); } this.kms.delete(k); this.wood = null; if (o.m.length) this.stats.far--; continue; } o.m.forEach((m, q) => { if (m) { const t = this.tiles.get(key(o.i * 2 + (q & 1), o.j * 2 + (q >> 1))); m.visible = !(t && t.done); } }); }
    if (!this.tall && this.tiles.size) { const ams = this.region; this.tall = true; this.post({ far: 2, url: `${base}f2/tall_${this.region ? 'ams' : 0}.bct`, skip: SKIP }, r => { if (ams !== this.region) return; const g = r?.[0] && geoOf(r[0]); if (!g) return; this.tallMesh = new THREE.Mesh(g, farMat()); this.tallMesh.scale.setScalar(0.25); this.tallMesh.name = 'City_Tall'; if (ams) { this.tallMesh.position.set(-62000, 0, 3000); for (let i = 0; i < r[0].parts.length; i += 4) { r[0].parts[i + 2] -= 62000; r[0].parts[i + 3] += 3000; } } this.tallAll = { i: g.index.array.slice(), parts: r[0].parts }; this.tallKey = ''; this.lamps.high(ams ? null : [...r[0].tops, 80.5, 366, -156.9, 80.5, 228, -156.9, -8866.2, 147, 1396]); this.tallMesh.frustumCulled = false; this.tallMesh.matrixAutoUpdate = true; this.group.add(this.tallMesh); this.shared.push(g); }, 1e6); }
    this.towers(); this.woods(x, z); this.lamps.update(x, z); if (!this.region && (this.beyond ||= new Beyond(this.group))) this.beyond.update(x, z, !this.flying); else if (this.beyond) this.beyond.mesh.visible = false;
    // the modelled houses around Alexanderplatz: one set, seen from far as well
    if (!this.houses && Math.hypot(x - ORIGIN[0], z - ORIGIN[1]) < 3600) { const g = this.houses = new THREE.Group(); g.name = 'City_Houses'; g.position.set(ORIGIN[0], 0, ORIGIN[1]); this.group.add(g); this.post({ houses: 1 }, r => { if (!r || this.houses !== g) return; for (const h of r.houses) { const m = this.mesh({ root: g }, geoOf(h), walls(), 'City_House_' + h.name, 0, 1 / 40, h.box); m.castShadow = true; } }, 200); }
    this.finish(); void view;
  }
  /** Does a piece of a tile come within the distance where the fine things on walls and streets show? */
  close(m, t, x, z) { const b = m.userData.box; return !b || Math.hypot(Math.max(b[0] + t.cx - x, x - b[3] - t.cx, 0), Math.max(b[2] + t.cz - z, z - b[5] - t.cz, 0)) < NEARBY; }
  dist(i, j, x, z) { return Math.max(i * T - x, x - i * T - T, j * T - z, z - j * T - T, 0); }
  load(i, j, d) { const t = { i, j, cx: (i + 0.5) * T, cz: (j + 0.5) * T, d, chunks: null, done: false }; this.tiles.set(key(i, j), t); this.stats.tiles = this.tiles.size; this.post({ url: `${base}t2/${i}_${j}`, detail: !this.low, bitmap: true, skip: SKIP, cuts: this.cuts, dips: this.dips, halls: halls((i + 0.5) * T, (j + 0.5) * T), stairs: this.stairsIn((i + 0.5) * T, (j + 0.5) * T), places: `${base}p/${i}_${j}.json` }, r => this.addTile(t, r), d); }
  /** The stairs of stations in and around a tile, for KeepClear.js. `stairs` = the entrances (CityStations.js); null = still to come. */
  stairsIn(cx, cz) { const L = (this.stairs || []).filter(e => !e.up && Math.abs(e.x - cx) < 262 && Math.abs(e.z - cz) < 262).map(e => [e.x - cx, e.z - cz, e.dir, e.w]); return L.length ? L : null; }
  // ── Workers: nearest job first ──
  post(msg, done, prio) { msg.id = ++this.seq; this.jobs.set(msg.id, { msg, done, prio, sent: false }); this.pump(); }
  pump() { for (const w of this.workers) while (w.busy < 1) { let best = null; for (const j of this.jobs.values()) if (!j.sent && (!best || j.prio < best.prio)) best = j; if (!best) return; best.sent = true; w.busy++; w.postMessage(best.msg); } }
  receive(w, r) {
    if ('textures' in r) { this.onTextures?.(r.textures); return; } w.busy--; const j = this.jobs.get(r.id); this.jobs.delete(r.id); this.pump(); if (!j) return;
    if (r.error) { this.stats.errors++; if (!/ 404/.test(r.error)) console.warn('[City]', j.msg.url, r.error); j.done(null); return; } j.done(r.far || r, r.trees);
  }
  /** The skyline while you fly: its roofs take their colour from the aerial photograph of their square of 4 km (CityFly.js; air: Map of 'i_j' → { map, at }). */
  farOf(o) { return farMat(this.air?.get(`${Math.floor(o.i / 4)}_${Math.floor(o.j / 4)}`)); }
  setAir(air) { this.air = air; for (const o of this.kms.values()) for (const m of o.m || []) if (m) m.material = this.farOf(o); }
  addFar(o, r, trees) {
    o.m = (r || []).map(q => { if (!q) return null; const m = new THREE.Mesh(geoOf(q), this.farOf(o)); m.name = 'City_Far'; m.scale.setScalar(0.25); m.position.set(o.i * 1000 + 500, 0, o.j * 1000 + 500); m.updateMatrix(); m.matrixAutoUpdate = false; this.group.add(m); for (const a of Object.values(m.geometry.attributes)) a.onUpload(free); return m; }); o.trees = trees; this.wood = null; if (o.m.length) this.stats.far++;
  }
  addTile(t, r) {
    const k = key(t.i, t.j); if (this.tiles.get(k) !== t) return; if (!r) { this.tiles.delete(k); this.missing.add(k); return; }
    this.stats.loads++; this.stats.ms = r.ms?.[1]; Object.assign(t, { nav: r.nav, meta: r.meta, objects: r.objects, trees: r.trees, cars: r.cars, graph: r.graph, doors: r.doors, rails: r.rails, places: r.places, segs: r.segs, hop: r.hop, lev: r.lev, cob: r.cob }); t.chunks = []; this.queue.push([t, r, 0]);
  }
  /** One piece per frame goes to the graphics card. */
  finish(max = 1) {
    while (max-- > 0 && this.queue.length) {
      const q = this.queue[0], [t, r, n] = q; if (this.tiles.get(key(t.i, t.j)) !== t) { r.cover?.close?.(); this.queue.shift(); continue; }
      if (n === 0) {
        const ao = new THREE.DataTexture(r.ao, T, T, THREE.RGBAFormat); ao.magFilter = ao.minFilter = THREE.LinearFilter; ao.needsUpdate = true; ao.onUpdate = () => { ao.image.data = null; ao.onUpdate = null; }; let cov;
        if (r.cover) { cov = new THREE.Texture(r.cover); cov.flipY = false; cov.generateMipmaps = true; cov.minFilter = THREE.LinearMipmapLinearFilter; cov.anisotropy = 4; cov.needsUpdate = true; cov.onUpdate = () => { r.cover.close?.(); cov.onUpdate = null; }; } else { cov = new THREE.TextureLoader().load(`${base}t2/${t.i}_${t.j}.webp`); cov.flipY = false; }
        let cut = null; if (r.cut) { cut = t.cut = new THREE.DataTexture(r.cut.tex, T, T, THREE.RedFormat); cut.magFilter = cut.minFilter = THREE.LinearFilter; cut.unpackAlignment = 1; cut.needsUpdate = true; } t.ao = ao; t.cov = cov; t.matG = groundMat(cov, ao, false, cut); t.matS = groundMat(cov, ao, true, cut); t.matSF = LOOK3D.deep ? groundMat(cov, ao, true, cut, false) : t.matS; t.root = new THREE.Group(); t.root.name = `City_${t.i}_${t.j}`; t.root.position.set(t.cx, 0, t.cz); this.group.add(t.root);
        const g = new THREE.PlaneGeometry(T, T, 32, 32).rotateX(-Math.PI / 2); this.mesh(t, g, t.matG, 'City_Ground', 500); this.trees(t, r.trees); t.grid = null; for (const c of [r.cut?.mesh, r.cut?.more]) if (c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(c.q, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(c.s, 1)); g.setIndex(new THREE.BufferAttribute(c.i, 1)); g.computeBoundingSphere(); this.mesh(t, g, cutMat(), 'City_Cutting', 0); }
      } else {
        const c = r.chunks[n - 1], o = { x: t.cx + ((n - 1) & 1 ? 125 : -125), z: t.cz + ((n - 1) >> 1 ? 125 : -125) };
        for (const [name, mat] of [['walls', walls()], ['detail', walls()], ['rail', rails()], ['fence', rails()], ['things', thingMat()], ['tall', thingMat()]]) if (c[name]) { const m = this.mesh(t, geoOf(c[name]), mat, 'City_' + name, 0, 1 / 40, c[name].box); m.castShadow = name !== 'fence'; m.receiveShadow = true; o[name] = m; m.userData.split = c[name].split ?? Infinity; if (name === 'detail' || name === 'rail') m.visible = false; }
        if (c.street) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.street.p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(c.street.k, 1)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(c.street.n * 4).fill(127), 4, true)); g.setIndex(new THREE.BufferAttribute(c.street.i, 1)); g.computeBoundingSphere(); o.street = this.mesh(t, g, t.matS, 'City_Street', 501); g.computeBoundingBox(); const b = g.boundingBox; o.street.userData.box = [b.min.x, 0, b.min.z, b.max.x, 0, b.max.z]; }
        t.chunks.push(o);
      }
      if (++q[2] > 4) { this.queue.shift(); t.done = true; for (const f of this.listeners) f('add', t); }
    }
  }
  mesh(t, g, mat, name, order, scale = 1, box = null) {
    if (box) { g.boundingSphere = new THREE.Sphere(new THREE.Vector3((box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2).divideScalar(scale), Math.hypot(box[3] - box[0], box[4] - box[1], box[5] - box[2]) / 2 / scale); for (const a of Object.values(g.attributes)) a.onUpload(free); g.index.onUpload(free); }
    const m = new THREE.Mesh(g, mat); m.name = name; m.renderOrder = order; m.scale.setScalar(scale); m.updateMatrix(); m.matrixAutoUpdate = false; m.receiveShadow = true; m.userData.box = box; t.root.add(m); return m;
  }
  trees(t, d) {
    const n = d.g.length; if (!n) return; const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4), s = new Uint8Array(d.g); for (let i = 0; i < n; i++) { a[i * 4] = d.v[i * 2]; a[i * 4 + 1] = d.v[i * 2 + 1]; a[i * 4 + 2] = d.h[i] / 5; a[i * 4 + 3] = Math.max(1.6, d.c[i] / 10); }
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(s, 1)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 10, 0), 360);
    t.treeA = a; this.mesh(t, g, treesMat(), 'City_Trees', 0).receiveShadow = false;
  }
  drop(k, t) {
    this.tiles.delete(k); this.stats.tiles = this.tiles.size; for (const f of this.listeners) f('drop', t); if (!t.root) return; t.root.removeFromParent(); t.root.traverse(o => o.geometry?.dispose()); t.matG?.dispose(); t.matS?.dispose(); t.matSF?.dispose(); t.ao?.dispose(); t.cov?.dispose(); t.cut?.dispose();
  }
  /** The tall houses of the skyline go where the real ones stand (they lay in the same plane: cream walls with grey squares). */
  towers() {
    const A = this.tallAll; if (!A) return; const k = this.doneKey(); if (k === this.tallKey) return; this.tallKey = k; const x = this.tallMesh.geometry.index, P = A.parts; let n = 0;
    for (let i = 0; i < P.length; i += 4) { if (this.tiles.get(key(Math.floor(P[i + 2] / T), Math.floor(P[i + 3] / T)))?.done) continue; x.array.set(A.i.subarray(P[i], P[i + 1]), n); n += P[i + 1] - P[i]; } x.needsUpdate = true; this.tallMesh.geometry.setDrawRange(0, n);
  }
  /** Trees beyond the tiles, one picture for all of a square of 25 m: rows along the streets, parks and woods as dark green between the houses. One call; further away fewer and wider ones, at most WOOD of them. */
  woods(x, z) {
    const near = Math.floor(x / 200) + ',' + Math.floor(z / 200) + ',' + this.far + !!this.flying, k = near + '|' + this.doneKey(); if (k === this.wood) return; this.wood = k; const L = [], now = this.far;
    for (const o of this.kms.values()) { const A = o.trees; if (!A) continue; const X = o.i * 1000, Z = o.j * 1000, has = [0, 1, 2, 3].map(q => !!this.tiles.get(key(o.i * 2 + (q & 1), o.j * 2 + (q >> 1)))?.done); for (let i = 0; i < A.length; i += 5) { if (has[(A[i] >= 500 ? 1 : 0) + (A[i + 1] >= 500 ? 2 : 0)]) continue; const a = A[i] + X, b = A[i + 1] + Z, d = Math.hypot(a - x, b - z); if (d > now) continue; const p = Math.min(1, (1300 / d) ** 1.6), r = Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1; if (r > p) continue; const w = Math.min(1.5, p ** -0.4); L.push([a, b, A[i + 2], A[i + 3] * w, A[i + 4], d]); } }
    const g0 = this.woodMesh, most = this.flying ? WOOD : WOOD * 0.45, n = Math.min(most, L.length) | 0; if (L.length > most) L.sort((a, b) => a[5] - b[5]); if (!g0) { if (!n) return; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(WOOD * 4), 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Uint8Array(WOOD), 1)); const m = this.woodMesh = new THREE.Mesh(g, treesMat()); m.name = 'City_Woods'; m.frustumCulled = false; m.matrixAutoUpdate = false; this.group.add(m); }
    const m = this.woodMesh, A = m.geometry.attributes.iA, S = m.geometry.attributes.iS; for (let i = 0; i < n; i++) { const q = L[i]; A.array[i * 4] = q[0]; A.array[i * 4 + 1] = q[1]; A.array[i * 4 + 2] = q[2]; A.array[i * 4 + 3] = q[3]; S.array[i] = q[4]; } m.geometry.instanceCount = n; m.visible = n > 0; A.needsUpdate = S.needsUpdate = true; this.stats.woods = n;
  }
  doneKey() { let k = ''; for (const [q, t] of this.tiles) if (t.done) k += q + ','; return k; }
  clear() { this.wood = null; if (this.woodMesh) this.woodMesh.visible = false; if (this.houses) { this.houses.removeFromParent(); this.houses.traverse(o => o.geometry?.dispose()); this.houses = null; } for (const [k, t] of this.tiles) this.drop(k, t); for (const o of this.kms.values()) for (const m of o.m || []) if (m) { m.removeFromParent(); m.geometry.dispose(); } this.kms.clear(); this.queue.length = 0; for (const j of this.jobs.values()) j.done = () => {}; this.stats.far = 0; }
  // ── Questions about the ground ──
  tileAt(x, z) { return this.tiles.get(key(Math.floor(x / T), Math.floor(z / T))); }
  nav(x, z) { const t = this.tileAt(x, z); if (!t?.nav) return -1; return t.nav[Math.min(499, Math.floor(z - t.cz + 250)) * 500 + Math.min(499, Math.floor(x - t.cx + 250))]; }
  /** Is the carriageway here made of setts? (one bit per square of 2 m, CityWorker) */
  setts(t, x, z) { if (!t?.cob) return false; const k = Math.min(249, (z - t.cz + 250) >> 1) * 250 + Math.min(249, (x - t.cx + 250) >> 1); return (t.cob[k >> 3] >> (k & 7) & 1) === 1; }
  gridOf(t) {
    if (t.grid && t.solidN !== SOLIDS.size) this.solids(t); if (t.grid || !t.segs) return t.grid; const G = t.grid = new Map(), S = t.segs, low = new Map(); for (let i = 0; i < (t.hop?.length || 0); i += 2) low.set(t.hop[i] * 4, t.hop[i + 1]); const lev = new Map(); for (let i = 0; i < (t.lev?.length || 0); i += 2) lev.set(t.lev[i] * 4, t.lev[i + 1]); for (let i = 0; i < S.length; i += 4) this.seg(G, [S[i] + t.cx, S[i + 1] + t.cz, S[i + 2] + t.cx, S[i + 3] + t.cz, low.get(i), lev.get(i)]); this.solids(t); return G;
  }
  solids(t) { t.solidN = SOLIDS.size; t.solid ||= new Set(); for (const [k, L] of SOLIDS) { if (t.solid.has(k)) continue; t.solid.add(k); for (let i = 0; i < L.length; i += 4) if (this.tileAt(L[i], L[i + 1]) === t) this.seg(t.grid, L.slice(i, i + 4)); } }
  seg(G, s) { const x0 = Math.floor(Math.min(s[0], s[2]) / CELL), x1 = Math.floor(Math.max(s[0], s[2]) / CELL), z0 = Math.floor(Math.min(s[1], s[3]) / CELL), z1 = Math.floor(Math.max(s[1], s[3]) / CELL); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = (x + 8192) * 16384 + z + 8192; let l = G.get(k); if (!l) G.set(k, l = []); l.push(s); } }
  /** What kind of block this is, one letter (tools/city/build_places.py, BLOCK), '-' = nobody knows. */
  kind(x, z) { const t = this.tileAt(x, z), k = t?.places?.k; return k ? k[Math.min(9, Math.floor((z - t.cz + 250) / 50)) * 10 + Math.min(9, Math.floor((x - t.cx + 250) / 50))] || '-' : '-'; }
  /** Extra obstacles (stairs, parked cars …) belong to the tile they stand in. */
  block(x0, z0, x1, z1) { const t = this.tileAt(x0, z0), q = [x0, z0, x1, z1]; if (t && this.gridOf(t)) { this.seg(t.grid, q); return q; } return null; }
  cells(x, z) { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), out = []; for (const [, t] of this.tiles) { if (!t.segs || this.dist(t.i, t.j, x, z) > 60) continue; const G = this.gridOf(t); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = G.get((cx + i + 8192) * 16384 + cz + j + 8192); if (l) out.push(l); } } return out; }
  /** The A100 below the street: `under` = whoever asks now is down there (only set while his step is worked out). A line can be there for one of the two only: s[5] = 1 down there, 2 up here. */
  lets(s) { return s[5] !== undefined && (s[5] === 1) !== this.under; }
  /** over: height you clear (Jump.js). s[4] = height of a low fence; without it nobody gets over. */
  crosses(ax, az, bx, bz, list = this.cells(ax, az), over = 0) {
    const d = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); for (const l of list) for (const s of l) if (!(s[4] <= over) && !this.lets(s) && d(s[0], s[1], s[2], s[3], ax, az) * d(s[0], s[1], s[2], s[3], bx, bz) < 0 && d(ax, az, bx, bz, s[0], s[1]) * d(ax, az, bx, bz, s[2], s[3]) < 0) return true; return false;
  }
  resolve(x0, z0, x, z, R = 0.34, over = 0) {
    const L = this.cells(x, z); if (this.crosses(x0, z0, x, z, L, over)) return [x0, z0, true]; let hit = false;
    for (let it = 0; it < 3; it++) { let moved = false; for (const l of L) for (const s of l) { if (s[4] <= over || this.lets(s)) continue; const dx = s[2] - s[0], dz = s[3] - s[1], q = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1e-9))), ex = x - s[0] - dx * q, ez = z - s[1] - dz * q, d = Math.hypot(ex, ez); if (d < R) { const k = (R - d + 1e-4) / (d || 1e-6); x += (d ? ex : -dz) * k; z += (d ? ez : dx) * k; moved = hit = true; } } if (!moved) break; }
    const n = this.nav(x, z); if (n === NAV.house && this.nav(x0, z0) !== NAV.house || n === NAV.water && this.nav(x0, z0) !== NAV.water) { if (this.inHouse(x, z) || n === NAV.water) return [x0, z0, true]; } return [x, z, hit];
  }
  inHouse(x, z) { return this.nav(x, z) === NAV.house && this.nav(x + 1, z) === NAV.house && this.nav(x - 1, z) === NAV.house && this.nav(x, z + 1) === NAV.house && this.nav(x, z - 1) === NAV.house; }
  free(x, z, r = 0.44) { const n = this.nav(x, z); if (n === NAV.house || n === NAV.water) return false; for (const l of this.cells(x, z)) for (const s of l) { if (this.lets(s)) continue; const dx = s[2] - s[0], dz = s[3] - s[1], q = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1e-9))); if (Math.hypot(x - s[0] - dx * q, z - s[1] - dz * q) < r) return false; } return true; }
  freeNear(x, z, walk = true) { for (const want of walk ? [1, 0] : [0]) for (let d = 0; d < 60; d += d < 8 ? 1 : 2) for (let k = 0; k < (d ? 16 : 1); k++) { const a = k / 16 * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, n = this.nav(px, pz); if ((!want || n === NAV.walk || n === NAV.path) && this.free(px, pz)) return [px, pz]; } return [x, z]; }
  loaded(x, z, r = 120) { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const i = Math.floor((x + a) / T), j = Math.floor((z + b) / T), t = this.tiles.get(key(i, j)); if (!t ? !this.missing.has(key(i, j)) : !t.done) return false; } return true; }
}
void _v;
