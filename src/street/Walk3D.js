// Berlin Life — Walk3D: a walkable 3D neighbourhood (trial, 2 Dec 2026): Kottbusser Tor.
//
// The only owner of the walkable 3D streets. Taking the Ausgang at Kottbusser Tor (U1 or U8) now asks:
// "3D neighbourhood (beta)" or "Street View". In 3D you walk at street level through the real street plan from
// OpenStreetMap (public/assets/walk/kottbusser-tor.json, made with tools/walk/osm2walk.py — © OpenStreetMap
// contributors, ODbL): buildings with Berlin façades (Surroundings.buildPack), the NKZ arching over Adalbertstraße,
// the U1 Hochbahn with its station hall and passing trains, carriageways, kerbs, lamps, benches, trees and the
// names of real shops and cafés when you are close. The U-Bahn entrances take you back underground:
// U1 stairs → U1 platform, U8 stairs → U8 platform. "Street View" in the top bar opens Google at the spot you are.
//
// The neighbourhood lives in its own area (AREA, far from all line worlds). Player flag: player.__walk3d.
// Off switch: localStorage 'berlin-walk3d' = '0' (then the exit goes straight to Street View, as before).
// Console: BerlinWalk3D.status(), .enter('U8' | 'U1'), .leave(), .teleport(x, z).
import * as THREE from 'three';
import { Tick } from '../state/Tick.js';
import { CONFIG } from '../config.js';
import { groundMaterial } from '../state/Outdoor.js';
import { StreetLife } from './StreetLife.js';
import { StreetDress } from './StreetDress.js';
import { Props } from '../state/Props.js';
import { surface } from '../state/Surface.js';
import { pillarGeometry } from '../state/StationKit.js';
import { SpaetiRoom } from './SpaetiRoom.js';
import { clock } from '../state/Clock.js';
import { buildPack, tintPack, disposePack, osmCredit, Batch } from '../state/Surroundings.js';
import { U8_STOPS, U8_ALEX_INDEX, stopX } from '../systems/U8FullLineVisual.js';

const AREA = new THREE.Vector3(-3000, 0, -9000);       // origin of the neighbourhood in the game world
const RADIUS = 0.34;                                     // player radius for collisions (m)
const CELL = 8;                                          // collision grid (m)
const ROOM = new THREE.Vector3(0, -60, 0);               // where the inside of a shop stands (below the street, never seen)
const SPOTS = {
  'kottbusser-tor': {
    name: 'Kottbusser Tor', pack: 'kottbusser-tor', u1: 'kottbusser-tor', u8: U8_STOPS.findIndex(s => s.name === 'Kottbusser Tor'),
    arrive: { U1: 'A', U3: 'A', U8: 'E' },
  },
};
const ENTRANCE_NAMES = { U1: 'U1 · U3 · Hochbahn', U8: 'U8 · Wittenau · Hermannstraße' };

let game = null, built = null, packP = null, spot = null, ctx = null, grid = null, ui = null, room = null, inside = false, trafficP = null, shop = null, lastTint = 0, idleSince = 0;
const status = { installed: false, chooser: 0, enters: 0, leaves: 0, streetView: 0, blocked: 0, built: false, buildMs: 0, error: null };

const enabled = () => { try { return localStorage.getItem('berlin-walk3d') !== '0'; } catch { return true; } };
const C = c => new THREE.Color(c);
const unpack = (a, from, s = 10) => { const out = []; for (let i = from; i + 1 < a.length; i += 2) out.push([a[i] / s, a[i + 1] / s]); return out; };
const spotOf = next => next && !next.__walkSkip && Object.values(SPOTS).find(s => s.name === next.name && /U1|U3|U8/.test(next.line || '')) || null;

// ── Pack + building ──────────────────────────────────────────────────────────────────────────────────
function loadPack(s) {
  packP ??= fetch(new URL(`/assets/walk/${s.pack}.json`, location.href)).then(r => { if (!r.ok) throw new Error('walk pack ' + r.status); return r.json(); })
    .catch(e => { packP = null; throw e; });
  return packP;
}

function std(name, extra = {}) { const m = new THREE.MeshStandardMaterial({ name, roughness: 0.9, metalness: 0, ...extra }); m.userData.outdoor = true; return m; }

let curPack = null;
function build(pack) { curPack = pack;
  const t0 = performance.now();
  // Buildings, green, trees, road ribbons, the Fernsehturm: shared with the station packs.
  // Heights in this pack are decimetres (buildPack expects metres): without this every house stood ten times too tall.
  // Footpaths end at the kerb: OpenStreetMap draws them on across the carriageway.
  const lanes = pack.areas.filter(a => a[0] === 0).map(a => unpack(a, 1)), onLane = (x, z) => lanes.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }), ways = [];
  for (const r of pack.r) { if (r[0] >= 30 || r[0] < 0) { ways.push(r); continue; } const p = unpack(r, 1); let cur = []; const end = () => { if (cur.length > 2) ways.push([r[0], ...cur]); cur = []; };
    for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.ceil(L / 1.5)); for (let k = i === 1 ? 0 : 1; k <= n; k++) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n; if (onLane(x, z)) end(); else if (!cur.length || k === n || k === 0) cur.push(x * 10, z * 10); else { cur.length >= 4 && k > 1 && cur.splice(-2, 2); cur.push(x * 10, z * 10); } } } end(); }
  const hall = pack.b.filter(b => b[1] > 45 && b[0] > 90), base = buildPack({ ...pack, r: ways, b: pack.b.filter(b => !hall.includes(b)).map(b => [b[0] / 10, b[1] / 10, ...b.slice(2)]) }, { line: 'U1', steel: '#4b6356' });
  const group = base.group; group.name = 'Walk3D_' + pack.slug; group.position.copy(AREA);
  const mats = base.mats, geos = base.geos;
  const add = (b, mat, name) => { const m = b.mesh(mat, name); if (m) { group.add(m); geos.push(m.geometry); } if (!mats.includes(mat)) mats.push(mat); return m; };
  const UP = new THREE.Vector3(0, 1, 0);

  // Street surfaces (area:highway): carriageway, pavement, traffic islands, cycle lanes.
  const areas = new Batch(), AC = [C('#46474a'), C('#a29c92'), C('#8f8a80'), C('#9a5a4c')], AY = [0.06, 0.1, 0.11, 0.08];
  for (const a of pack.areas) { const p = unpack(a, 1); if (p.length >= 3) try { areas.flat(p, AY[a[0]] ?? 0.06, AC[a[0]] || AC[0]); } catch {} }
  add(areas, groundMaterial('Walk3D_Areas', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), 'Walk3D_Areas');

  // Kerbs (light stone strip) and fences / walls / hedges.
  const kerbs = new Batch(), bars = new Batch(), KERB = C('#c2bdb3'), BAR = [C('#3c4043'), C('#9a8f80'), C('#4f6b3a')], BH = [1.3, 1.9, 1.4];
  for (const k of pack.kerbs) { const p = unpack(k, 0); for (let i = 1; i < p.length; i++) kerbs.beam(p[i - 1], p[i], 0, 0.13, 0.26, KERB); }
  for (const b of pack.barriers) {
    const p = unpack(b, 1);
    for (let i = 1; i < p.length; i++) {
      if (b[0] !== 0) { bars.beam(p[i - 1], p[i], 0, BH[b[0]], b[0] === 2 ? 0.8 : 0.3, BAR[b[0]]); continue; }
      // Fence: two rails and a post every 2.5 m (see-through, not a dark wall).
      for (const y of [0.15, 1.15]) bars.beam(p[i - 1], p[i], y, y + 0.05, 0.05, BAR[0]);
      const [ax, az] = p[i - 1], [bx, bz] = p[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.05) continue;
      for (let t = 0; t <= L; t += 2.5) bars.box(ax + (bx - ax) * t / L, 0.6, az + (bz - az) * t / L, 0.05, 1.2, 0.05, BAR[0]);
    }
  }
  add(kerbs, std('Walk3D_Kerbs', { vertexColors: true }), 'Walk3D_Kerbs');
  add(bars, std('Walk3D_Barriers', { vertexColors: true, roughness: 0.8 }), 'Walk3D_Barriers');

  // Undersides of bridging buildings (NKZ over Adalbertstraße, roofs): you see them from below.
  const unders = new Batch();
  for (const b of pack.b) { const mh = b[1] / 10; if (mh < 2 || hall.includes(b)) continue; const p = unpack(b, 3); try { unders.flat(p, mh, C('#6e6a63')); } catch {} }
  const um = add(unders, std('Walk3D_Undersides', { vertexColors: true, side: THREE.DoubleSide }), 'Walk3D_Undersides');

  // U1 Hochbahn: steel viaduct along the real line, columns in pairs, the station hall comes from OSM (layer 3).
  const via = new Batch(), STEEL = C('#4b6356'), DARK = C('#2d3a33'), STONE = C('#8b8378'), D = pack.elev, cols = [];
  const lines = pack.viaduct.map(v => unpack(v, 0));
  for (const pts of lines) {
    let acc = 5;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05) continue;
      const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
      const off = (p, o) => [p[0] + nx * o, p[1] + nz * o];
      for (const o of [-4.1, -1.4, 1.4, 4.1]) via.beam(off(a, o), off(b, o), D - (Math.abs(o) > 2 ? 1.5 : 0.95), D - 0.25, Math.abs(o) > 2 ? 0.45 : 0.3, STEEL);   // main + rail girders
      via.beam(a, b, D - 0.25, D, 9.2, DARK);                       // deck
      for (let t = 1.5; t < L; t += 3) { const p = [a[0] + dx * t / L, a[1] + dz * t / L]; via.beam(off(p, -4.1), off(p, 4.1), D - 0.75, D - 0.25, 0.22, DARK); }   // cross girders
      const near = Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) < 220 + L / 2;
      for (const s of [-1, 1]) {
        const p = (o, q) => off(q, o * s); via.beam(p(4.1, a), p(4.1, b), D - 1.56, D - 1.5, 0.72, STEEL); via.beam(p(4.1, a), p(4.1, b), D - 0.31, D - 0.25, 0.72, STEEL);   // flanges
        for (const [y0, y1, t] of [[0, 0.3, 0.1], [0.58, 0.63, 0.05], [0.98, 1.05, 0.08]]) via.beam(p(4.5, a), p(4.5, b), D + y0, D + y1, t, STEEL);
        for (const r of [0.72, 2.16]) via.beam(p(r, a), p(r, b), D, D + 0.14, 0.07, C('#6f6f6d'));                                                                     // rails
        if (near) for (let t = 0.65; t < L; t += 1.3) { const q = [a[0] + dx * t / L, a[1] + dz * t / L], w = off(q, 4.36 * s), v = off(q, 4.5 * s), g = [dx / L * 0.035, dz / L * 0.035]; via.beam([w[0] - g[0], w[1] - g[1]], [w[0] + g[0], w[1] + g[1]], D - 1.5, D - 0.31, 0.16, STEEL); via.beam([v[0] - g[0], v[1] - g[1]], [v[0] + g[0], v[1] + g[1]], D, D + 1.0, 0.05, STEEL); }
      }
      while (acc < L) {
        const x = a[0] + dx * acc / L, z = a[1] + dz * acc / L;
        if (Math.hypot(x, z) < pack.radius + 30) for (const s of [-1, 1]) {
          const cx = x + nx * 2.7 * s, cz = z + nz * 2.7 * s;
          via.box(cx, 0.3, cz, 0.95, 0.6, 0.95, STONE); via.box(cx, 0.63, cz, 0.78, 0.08, 0.78, STONE); cols.push([cx, cz, Math.atan2(-dz, dx)]);
        }
        via.beam([x + nx * 3, z + nz * 3], [x - nx * 3, z - nz * 3], D - 1.9, D - 1.5, 0.45, STEEL);
        acc += 13;
      }
      acc -= L;
    }
  }
  add(via, surface(std('Walk3D_Viaduct', { vertexColors: true, roughness: 0.55, metalness: 0.35 }), 'paint', { dirt: 0.15 }), 'Walk3D_Viaduct');
  if (cols.length) { const cg = pillarGeometry('steel', 0.56, D - 1.5 - 0.66, false), cm = surface(std('Walk3D_Columns', { color: STEEL, roughness: 0.45, metalness: 0.1 }), 'paint'), im = new THREE.InstancedMesh(cg, cm, cols.length), M = new THREE.Matrix4(); cols.forEach(([x, z, a], i) => im.setMatrixAt(i, M.makeRotationY(a + Math.PI / 2).setPosition(x, 0.66 + (D - 1.5 - 0.66) / 2, z))); im.name = 'Walk3D_Columns'; im.computeBoundingSphere(); group.add(im); mats.push(cm); }

  // The station hall on the viaduct: steel frames, a window band and a curved pale green roof with a glass ridge, on the real (bent) outline.
  for (const b of hall) {
    const q = unpack(b, 3), H = new Batch(), GL = new Batch(), ROOF = C('#93a08c'), FR = C('#4b6356'), PAN = C('#6f8576'), GLASS = C('#26343b'), LAN = C('#b8cbd0');
    const at = x => { const z = []; for (let i = 0; i < q.length; i++) { const u = q[i], v = q[(i + 1) % q.length]; if ((u[0] > x) !== (v[0] > x)) z.push(u[1] + (v[1] - u[1]) * (x - u[0]) / (v[0] - u[0])); } return z.length > 1 ? [Math.min(...z), Math.max(...z)] : null; };
    const xs = q.map(p => p[0]), x0 = Math.min(...xs) + 0.4, x1 = Math.max(...xs) - 0.4, N = Math.round((x1 - x0) / 3), S = []; for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, z = at(x); if (z && z[1] - z[0] > 5) S.push([x, (z[0] + z[1]) / 2, (z[1] - z[0]) / 2]); }
    const arc = (s, t) => { const a = t * 2 - 1; return [s[0], D + 3.3 + 2.5 * (1 - a * a), s[1] + s[2] * a]; }, V = (x, y, z) => new THREE.Vector3(x, y, z);
    for (let i = 1; i < S.length; i++) {
      const u = S[i - 1], v = S[i];
      for (const s of [-1, 1]) {
        const w = (o, y, k = 0) => [o[0], D + y, o[1] + s * (o[2] + k)], n = V(0, 0, s);
        H.quad(w(u, -0.4), w(v, -0.4), w(v, 1.25), w(u, 1.25), PAN, null, n); GL.quad(w(u, 1.25), w(v, 1.25), w(v, 2.95), w(u, 2.95), GLASS, null, n); H.quad(w(u, 2.95), w(v, 2.95), w(v, 3.3), w(u, 3.3), FR, null, n);
        H.beam([u[0], u[1] + s * u[2]], [v[0], v[1] + s * v[2]], D + 1.18, D + 1.3, 0.14, FR); H.beam([u[0], u[1] + s * (u[2] + 0.12)], [v[0], v[1] + s * (v[2] + 0.12)], D + 3.22, D + 3.36, 0.3, FR);
        for (const t of [0, 0.5]) { const mx = u[0] + (v[0] - u[0]) * t, mz = u[1] + (v[1] - u[1]) * t + s * (u[2] + (v[2] - u[2]) * t + 0.03); H.box(mx, D + 1.45, mz, t ? 0.07 : 0.2, 3.7, t ? 0.08 : 0.2, FR); }
      }
      const K = 12; for (let k = 0; k < K; k++) { const mid = k === 5 || k === 6, a = arc(u, k / K), b2 = arc(v, k / K), c = arc(v, (k + 1) / K), e = arc(u, (k + 1) / K), n = V(0, 1, ((k + 0.5) / K * 2 - 1) * 0.7); if (mid) for (const p of [a, b2, c, e]) p[1] += 0.35; (mid ? GL : H).quad(a, b2, c, e, mid ? LAN : ROOF, null, n); H.quad(a.map((q, j) => j === 1 ? q - 0.06 : q), b2.map((q, j) => j === 1 ? q - 0.06 : q), c.map((q, j) => j === 1 ? q - 0.06 : q), e.map((q, j) => j === 1 ? q - 0.06 : q), C('#6b7a6c'), null, V(0, -1, 0)); }
      for (const t of [5 / 12, 7 / 12]) { const a = arc(u, t), b2 = arc(v, t); H.quad(a, b2, [b2[0], b2[1] + 0.36, b2[2]], [a[0], a[1] + 0.36, a[2]], FR, null, V(0, 0, t < 0.5 ? -1 : 1)); }
    }
    for (const e of [S[0], S.at(-1)]) for (let k = 0; k < 12; k++) { const a = arc(e, k / 12), b2 = arc(e, (k + 1) / 12), y = D + 3.0; H.quad([a[0], y, a[2]], [b2[0], y, b2[2]], b2, a, k % 2 ? PAN : FR, null, V(e === S[0] ? -1 : 1, 0, 0)); }
    add(H, surface(std('Walk3D_Hall', { vertexColors: true, roughness: 0.5, metalness: 0.15, side: THREE.DoubleSide }), 'paint', { dirt: 0 }), 'Walk3D_Hall'); add(GL, std('Walk3D_HallGlass', { vertexColors: true, roughness: 0.06, metalness: 0.3, envMapIntensity: 1.6, side: THREE.DoubleSide }), 'Walk3D_HallGlass');
  }

  // U-Bahn entrances: stair opening with railings (U8, down) or a sign post at the stairs up (U1).
  const ent = new Batch(), RAIL = C('#2b2f33'), BLUE = C('#1b4b9a'), entrances = [];
  for (const e of pack.entrances) {
    const yaw = e.dir ?? 0, ca = Math.cos(yaw), sa = Math.sin(yaw);
    const L = (x, z) => [e.x + x * ca - z * sa, e.z + x * sa + z * ca];   // local: +x = walk-in direction
    if (e.line === 'U8') {
      // Opening 1.8 × 4 m, railings on three sides; you walk in from −x.
      ent.box(...L(1.7, 0).flatMap((v, i) => i ? [0.125, v] : [v]), 4.2, 0.03, 2.1, C('#1d1f22'), -yaw);       // stair opening
      for (let k = 0; k < 7; k++) ent.box(...L(0.1 + k * 0.55, 0).flatMap((v, i) => i ? [0.145, v] : [v]), 0.08, 0.01, 2.0, C('#8a8780'), -yaw);   // step edges
      for (const [ax, az, bx, bz] of [[-0.4, -1.05, 3.8, -1.05], [-0.4, 1.05, 3.8, 1.05], [3.8, -1.05, 3.8, 1.05]]) ent.beam(L(ax, az), L(bx, bz), 0.95, 1.05, 0.06, RAIL);
      for (const [x, z] of [[-0.4, -1.05], [-0.4, 1.05], [3.8, -1.05], [3.8, 1.05]]) { const [px, pz] = L(x, z); ent.box(px, 0.5, pz, 0.06, 1.0, 0.06, RAIL); }
    }
    const [sx, sz] = L(-0.6, e.line === 'U8' ? -1.3 : 0);
    ent.box(sx, 1.3, sz, 0.09, 2.6, 0.09, RAIL);
    ent.box(sx, 2.85, sz, 0.7, 0.7, 0.08, BLUE, -yaw + Math.PI / 2);
    entrances.push({ ...e, yaw, sign: [sx, sz], at: L(e.line === 'U8' ? 1.4 : 0.2, 0) });
  }
  add(ent, std('Walk3D_Entrances', { vertexColors: true, roughness: 0.5 }), 'Walk3D_Entrances');
  // "U" on the signs (one shared texture).
  const uTex = signTexture('U', '#1b4b9a');
  const uMat = new THREE.MeshBasicMaterial({ map: uTex, side: THREE.DoubleSide }); mats.push(uMat);
  const uGeo = new THREE.PlaneGeometry(0.6, 0.6); geos.push(uGeo);
  const uMesh = new THREE.InstancedMesh(uGeo, uMat, entrances.length * 2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  entrances.forEach((e, i) => { for (const s of [0, 1]) {
    q.setFromEuler(new THREE.Euler(0, Math.PI / 2 - e.yaw + s * Math.PI, 0));
    const off = s ? -0.045 : 0.045, ox = Math.cos(e.yaw) * off, oz = Math.sin(e.yaw) * off;
    m4.compose(new THREE.Vector3(e.sign[0] + ox, 2.85, e.sign[1] + oz), q, new THREE.Vector3(1, 1, 1)); uMesh.setMatrixAt(i * 2 + s, m4);
  } });
  uMesh.name = 'Walk3D_USigns'; group.add(uMesh);

  // Street furniture from OSM: lamps, benches, bins, bike stands, traffic lights, hydrants, bus stop poles.
  const props = {};   // street furniture: StreetDress (enter)

  // A U1 train on the viaduct now and then.
  const train = buildTrain(lines); if (train) { group.add(train.mesh); geos.push(...train.geos); mats.push(...train.mats); }

  // Collision: ground-reaching buildings, fences/walls, viaduct columns, U8 railings.
  grid = new Map();
  const seg = (a, b) => {
    const x0 = Math.floor(Math.min(a[0], b[0]) / CELL), x1 = Math.floor(Math.max(a[0], b[0]) / CELL), z0 = Math.floor(Math.min(a[1], b[1]) / CELL), z1 = Math.floor(Math.max(a[1], b[1]) / CELL);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x + ',' + z; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([a[0], a[1], b[0], b[1]]); }
  };
  let segs = 0;
  for (const b of pack.b) {
    if (b[1] / 10 > 2.2) continue;   // bridging / roof: you walk underneath
    const p = unpack(b, 3); for (let i = 0; i < p.length; i++) { seg(p[i], p[(i + 1) % p.length]); segs++; }
  }
  for (const b of pack.barriers) { const p = unpack(b, 1); for (let i = 1; i < p.length; i++) { seg(p[i - 1], p[i]); segs++; } }
  for (const [x, z] of cols) { const r = 0.45; seg([x - r, z - r], [x + r, z - r]); seg([x + r, z - r], [x + r, z + r]); seg([x + r, z + r], [x - r, z + r]); seg([x - r, z + r], [x - r, z - r]); segs += 4; }
  for (const e of entrances) if (e.line === 'U8') {
    const ca = Math.cos(e.yaw), sa = Math.sin(e.yaw), L = (x, z) => [e.x + x * ca - z * sa, e.z + x * sa + z * ca];
    seg(L(-0.4, -1.05), L(3.8, -1.05)); seg(L(-0.4, 1.05), L(3.8, 1.05)); seg(L(3.8, -1.05), L(3.8, 1.05)); segs += 3;
  }
  group.traverse(m => { if (m.isMesh && !/Far|Labels/.test(m.name)) { m.receiveShadow = true; m.castShadow = !/Ground|Green|Water|Roads|Rails|Areas|USigns|LampHeads|LampPools|U1Train|ubahn/.test(m.name); } });   // sun shadows
  status.buildMs = Math.round(performance.now() - t0); status.segments = segs; status.built = true;
  return { seg, group, mats, geos, walls: base.walls, far: base.far, entrances, pois: pack.pois, props, train, pack, unders: um };
}

function signTexture(text, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.font = 'bold 50px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 32, 35);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// One yellow U1 (4 small cars) shuttling along the longest viaduct line, stopping at the station.
function buildTrain(lines) {
  const pts = lines.reduce((a, b) => (len(b) > len(a) ? b : a), []); if (pts.length < 2) return null;
  const mesh = new THREE.Group(); mesh.name = 'Walk3D_U1Train'; Props.scatter(mesh, 'ubahn', [[-12.5, 0, 0, 0], [-37.6, 0, 0, 0]], { dynamic: true });
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum.at(-1);
  // Station = point of the line nearest to the origin (the U1 stop node).
  let sAt = 0, bd = 1e9; for (let i = 0; i < pts.length; i++) { const d = Math.hypot(...pts[i]); if (d < bd) { bd = d; sAt = cum[i]; } }
  return { mesh, geos: [], mats: [], pts, cum, total, station: sAt, t: 0, dir: 1 };
}
const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
function at(tr, s) {
  s = Math.max(0, Math.min(tr.total, s)); let i = 1; while (i < tr.cum.length - 1 && tr.cum[i] < s) i++;
  const a = tr.pts[i - 1], b = tr.pts[i], f = (s - tr.cum[i - 1]) / ((tr.cum[i] - tr.cum[i - 1]) || 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
// Timetable (loop of 150 s): brake into the station, stand 20 s, pull out; direction alternates every loop.
function updateTrain(tr, dt) {
  if (!tr) return;
  tr.t += dt; const T = 150, A = 40, k = tr.t % T, dir = Math.floor(tr.t / T) % 2 ? -1 : 1, v = 11;
  const s = k < A ? tr.station - dir * v * (A - k) * (A - k) / (2 * A) : k < A + 20 ? tr.station : tr.station + dir * v * (k - A - 20) * (k - A - 20) / (2 * A);
  tr.mesh.visible = s > 0 && s < tr.total; tr.s = Math.round(s);
  if (!tr.mesh.visible) return;
  const [x, z, a] = at(tr, s);
  tr.mesh.position.set(x, built.pack.elev + 0.05, z); tr.mesh.rotation.y = -a + (dir < 0 ? Math.PI : 0);
}

// ── Collision ────────────────────────────────────────────────────────────────────────────────────────
function cells(x, z) { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = grid.get((cx + i) + ',' + (cz + j)); if (s) out.push(s); } return out; }
function crosses(ax, az, bx, bz, s) {
  const d = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
  const d1 = d(s[0], s[1], s[2], s[3], ax, az), d2 = d(s[0], s[1], s[2], s[3], bx, bz), d3 = d(ax, az, bx, bz, s[0], s[1]), d4 = d(ax, az, bx, bz, s[2], s[3]);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function resolve(x0, z0, x, z) {
  for (const list of cells(x, z)) for (const s of list) if (crosses(x0, z0, x, z, s)) return [x0, z0, true];   // never through a wall
  let hit = false;
  for (let it = 0; it < 3; it++) {
    let moved = false;
    for (const list of cells(x, z)) for (const s of list) {
      const dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / L2));
      const px = s[0] + dx * t, pz = s[1] + dz * t, ex = x - px, ez = z - pz, d = Math.hypot(ex, ez);
      if (d < RADIUS) { const k = (RADIUS - d + 1e-4) / (d || 1e-6); x += (d ? ex : -dz) * k; z += (d ? ez : dx) * k; moved = hit = true; }
    }
    if (!moved) break;
  }
  return [x, z, hit];
}
const free = (x, z) => { for (const list of cells(x, z)) for (const s of list) { const dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / L2)); if (Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) < RADIUS + 0.1) return false; } return true; };

// ── Enter / leave ────────────────────────────────────────────────────────────────────────────────────
function lineOf(next) { return /U8/.test(next?.line || '') && next?.returnKind === 'u8' ? 'U8' : /U3/.test(next?.line || '') ? 'U3' : next?.returnKind === 'u8' ? 'U8' : 'U1'; }

async function enter(next, s = spotOf(next) || SPOTS['kottbusser-tor']) {
  const p = game.player; if (p.__walk3d) return true;
  spot = s; ctx = next || { name: s.name, line: 'U8', returnKind: 'u8', index: s.u8 };
  fade(true, `${s.name} · 3D neighbourhood`);
  try {
    const pack = await loadPack(s);
    trafficP ??= Promise.all([fetch(new URL(`/assets/walk/${s.pack}-traffic.json`, location.href)).then(r => (r.ok ? r.json() : null)).catch(() => null), Promise.resolve(globalThis.BerlinStreet?.load?.(s.name)).catch(() => null)]);
    const [traffic, places] = await trafficP;
    if (!built) {
      built = build(pack); game.scene.add(built.group); const t0 = performance.now();
      try {
        built.life = new StreetLife({ group: built.group, pack, traffic, free, inside: insideBuilding, spots: places?.places || [], crosses: (a, b, c, d) => { for (const l of cells(a, b)) for (const q of l) if (crosses(a, b, c, d, q)) return true; return false; } });
        built.geos.push(...built.life.geos); built.mats.push(...built.life.mats); for (const [a, b] of built.life.parkedSegs || []) built.seg(a, b); status.labels = built.life.stats.signs;
        const dr = built.dress = new StreetDress({ group: built.group, pack, life: built.life, free, inside: insideBuilding, seg: built.seg }); built.geos.push(...dr.geos); built.mats.push(...dr.mats); Object.assign(built.props, { lampMat: dr.lampMat, pools: dr.lightPools, poolMat: dr.poolMat }); status.dress = dr.counts(); lastTint = 0;
      } catch (e) { console.error('[Walk3D] street life', e); status.error = String(e); }
      status.lifeMs = Math.round(performance.now() - t0);
    }
  } catch (e) { status.error = String(e); console.error('[Walk3D]', e); fade(false); game.ui?.notify?.('3D neighbourhood not available · Street View instead'); openStreetView(ctx); return false; }
  // Off the line / U8 platform: the line runtimes notice we are far away and let go.
  p.activeTrain = null; p.__u8Active = false; p.__u8Area = false; p.__u8FullStation = null; p.__u8ActiveTrainId = null;
  p.__openAirStation = false; globalThis.__berlinMetroU8Passenger = false;
  if (p.__lineTrain) { p.__lineTrain.rider = false; p.__lineTrain = null; p.__lineRide = null; }
  p.__line = null; p.__lineStation = null; p.__lineOpenAir = false;
  p.__walk3d = true; built.group.visible = true;
  const e = built.entrances.find(x => x.ref === s.arrive[lineOf(ctx)]) || built.entrances[0];
  placeNear(e);
  status.enters++; status.from = lineOf(ctx); idleSince = 0;
  showBar(true); fade(false);
  game.ui?.notify?.(`${s.name} · Ausgang ${e.ref} · 3D neighbourhood (beta)`);
  return true;
}
function placeNear(e) {
  const p = game.player;
  // Step out of the entrance (against the walk-in direction), first free spot on a small spiral.
  const back = e.yaw + Math.PI;
  for (const d of (e.line === 'U8' ? [2.4, 3.2, 4.2, 5.5, 7] : [3.4, 4.2, 5.5, 7])) for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, Math.PI]) {
    const a = back + da, x = e.at[0] + Math.cos(a) * d, z = e.at[1] + Math.sin(a) * d;
    if (free(x, z) && !insideBuilding(x, z)) { setPos(x, z); p.pitch = 0; lookAway(e, x, z); return; }
  }
  setPos(e.at[0] - 3, e.at[1]);
}
// Face away from the stairs (into the street).
function lookAway(e, x, z) { const dx = x - e.at[0], dz = z - e.at[1]; game.player.yaw = Math.atan2(-dx, -dz); }
// Nearest free spot (spiral) — for teleports that land in a building.
function freeNear(x, z) {
  if (free(x, z) && !insideBuilding(x, z)) return [x, z];
  for (let d = 1; d < 40; d += 1) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (free(px, pz) && !insideBuilding(px, pz)) return [px, pz]; }
  return [x, z];
}
function insideBuilding(x, z) {
  for (const b of (built?.pack || curPack).b) {
    if (b[1] > 22) continue; let c = false;
    for (let i = 3, j = b.length - 2; i + 1 < b.length; j = i, i += 2) { const xi = b[i] / 10, zi = b[i + 1] / 10, xj = b[j] / 10, zj = b[j + 1] / 10; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
    if (c) return true;
  }
  return false;
}
function setPos(x, z) { const p = game.player; p.position.set(AREA.x + x, AREA.y + CONFIG.player.eyeHeight + (inside ? ROOM.y : 0.1), AREA.z + z); }
const local = () => { const p = game.player.position; return [p.x - AREA.x, p.z - AREA.z]; };

function hide() {
  const p = game.player; p.__walk3d = false;
  if (built) { built.group.visible = false; built.life?.sleep(); } inside = p.__walkInside = false; room?.group && (room.group.visible = false); globalThis.BerlinStreet?.closeShop?.();
  showBar(false); idleSince = performance.now();
  const c = osmCredit(); if (c) c.style.display = 'none';
}

/** Back underground: U1 stairs → U1 platform (exit stairs), U8 stairs → U8 platform (exit end). */
function leave(lineId = status.from || 'U8', e = null) {
  if (!game.player.__walk3d) return false;
  hide(); status.leaves++;
  const p = game.player;
  if (lineId === 'U8') {
    const idx = spot?.u8 ?? 18, alex = game.stations.find(s => s.id === 'alexanderplatz');
    p.__line = null; p.__u8Active = false; p.__u8ActiveTrainId = null; p.__u8FullStation = idx; p.__u8Area = true;
    p.position.set(stopX(idx) + 20.4, CONFIG.player.eyeHeight - 4, alex.z + 49); p.yaw = Math.PI / 2; p.pitch = 0;
    for (const s of U8_STOPS) { if (s.id === U8_ALEX_INDEX) continue; const q = game.scene.getObjectByName(`U8:${s.name}`); if (q) q.visible = s.id === idx; }
  } else {
    const L = globalThis.BerlinLines?.U1, i = L?.stations?.findIndex(s => s.id === spot?.u1 && !s.shared);
    if (L?.enter && i >= 0) L.enter(i, { at: 'exit' });
  }
  game.ui?.notify?.(`${spot?.name || 'Kottbusser Tor'} · ${lineId}${e ? ' · Eingang ' + e.ref : ''}`);
  return true;
}

// Street View from where you stand (the original exit context, so "← U-Bahn" there still brings you back).
function openStreetView(c = ctx) {
  const ov = game.__allStreetOverlay; if (!ov?.open) return;
  const [x, z] = local(), lat = 52.4990137 - z / 110574, lng = 13.4178906 + x / (Math.cos(52.4990137 * Math.PI / 180) * 111320);
  const heading = ((-game.player.yaw * 180 / Math.PI) % 360 + 360) % 360;
  if (game.player.__walk3d) hide();
  status.streetView++;
  ov.open({ ...c, lat, lng, heading, __walkSkip: true });
}

// ── Per frame ────────────────────────────────────────────────────────────────────────────────────────
function inputMove(p, delta) {
  const f = p.input.moveY, s = p.input.moveX; if (Math.hypot(f, s) < 0.02) return null;
  const k = CONFIG.player.speed * 1.1 * delta / Math.max(1, Math.hypot(f, s));
  return [(s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * k, (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * k];
}
function move(p, delta) {
  const mv = inputMove(p, delta); if (!mv) return;
  let [x, z] = local();
  if (inside) { const [a, b] = room.resolve(x, z, x + mv[0] * 0.8, z + mv[1] * 0.8); if (room.leaving(a, b)) return goOutside(); setPos(a, b); return; }
  const steps = Math.max(1, Math.ceil(Math.hypot(...mv) / 0.15));
  for (let i = 0; i < steps; i++) {
    const nx = x + mv[0] / steps, nz = z + mv[1] / steps;
    // Entrance: walking into the stairs.
    for (const e of built.entrances) {
      const d = Math.hypot(nx - e.at[0], nz - e.at[1]);
      if (d < (e.line === 'U8' ? 1.1 : 2.0) && Math.hypot(x - e.at[0], z - e.at[1]) > d) { leave(e.line === 'U1' ? 'U1' : 'U8', e); return; }
    }
    const [rx, rz, hit] = resolve(x, z, nx, nz); if (hit) status.blocked++;
    x = Math.max(-built.pack.radius + 4, Math.min(built.pack.radius - 4, rx)); z = Math.max(-built.pack.radius + 4, Math.min(built.pack.radius - 4, rz));
  }
  setPos(x, z);
}

function frame() {
  const p = game.player;
  if (!p.__walk3d) {
    // Disposed after a minute away (memory on iPhone/iPad); rebuilt on the next visit.
    if (built && idleSince && performance.now() - idleSince > 60000 && !built.group.visible) { disposePack(built); built.life?.dispose(); room?.dispose(); room = null; built = null; grid = null; status.built = false; }
    return;
  }
  if (!built) return;
  // Teleported away (GOD menu, phone, save restore)? Then we are no longer walking here.
  if (Math.abs(p.position.x - AREA.x) > 600 || Math.abs(p.position.z - AREA.z) > 600) { hide(); status.leftByTeleport = (status.leftByTeleport || 0) + 1; return; }
  const t = performance.now(), dt = Math.min(0.25, (t - (frame.last || t)) / 1000); frame.last = t;
  updateTrain(built.train, dt);
  const [x, z] = local(); life(dt, x, z);
  const now = performance.now();
  if (now - lastTint > 500) {
    lastTint = now;
    const d = globalThis.BerlinRender?.daylight ?? 1, night = Math.round(Math.max(0, Math.min(1, (0.5 - d) * 2.4)) * 50) / 50;
    tintPack(built, night, game.scene?.fog?.color, d);
    if (built.props.lampMat) built.props.lampMat.emissiveIntensity = night * 2.2; if (built.props.pools) { built.props.pools.visible = night > 0.02; built.props.poolMat.opacity = night * 0.55; }
    const c = osmCredit(); if (c) c.style.display = 'block';
  }
}

// ── Shops: a card at the door, a real room for a Späti ─────────────────────────────────────────────────
const _eye = new THREE.Vector3();
function life(dt, x, z) {
  const d = globalThis.BerlinRender?.daylight ?? 1, night = Math.round(Math.max(0, Math.min(1, (0.5 - d) * 2.4)) * 50) / 50, e = game.camera?.getWorldPosition?.(_eye) || _eye.copy(game.player.position); e.sub(AREA);
  if (inside) { e.sub(ROOM); const at = room.atCounter(x, z); room.update(dt, e, d, at && !!globalThis.BerlinStreet?.shopOpen?.()); action(at ? 'Talk · buy something' : '', () => globalThis.BerlinStreet?.shop?.(spot.name, shop.spot)); return; }
  built.life?.update(dt, e, clock.minute, night); built.dress?.sync(e);
  const s = built.life?.shopAt(x, z) || null; if (s) shop = s;
  action(s ? (s.kind === 'spati' ? `Go in · ${s.name}` : s.name) : '', () => { if (!s) return; if (s.kind === 'spati') goInside(); else globalThis.BerlinStreet?.shop?.(spot.name, s.spot); });
}
let actionText = null, actionFn = null;
function action(text, fn) { actionFn = fn; if (text === actionText) return; actionText = text; const b = ensureUi().go; b.textContent = text; b.style.display = text ? 'block' : 'none'; }
function goInside() {
  if (inside || !shop) return; fade(true, shop.name);
  setTimeout(() => { try { room ??= new SpaetiRoom(); room.group.position.copy(ROOM); if (room.group.parent !== built.group) built.group.add(room.group); room.group.visible = true; inside = game.player.__walkInside = true; status.shops = (status.shops || 0) + 1; setPos(...room.entry()); game.player.yaw = 0.5; game.player.pitch = -0.05; showBar(true); } finally { setTimeout(() => fade(false), 120); } }, 60);
}
function goOutside() {
  fade(true, ''); inside = game.player.__walkInside = false; room.group.visible = false; globalThis.BerlinStreet?.closeShop?.(); const nx = Math.sin(shop.yaw), nz = Math.cos(shop.yaw);
  setPos(...freeNear(shop.x + nx * 1.1, shop.z + nz * 1.1)); game.player.yaw = Math.atan2(-nx, -nz); game.player.pitch = 0; showBar(true); setTimeout(() => fade(false), 160);
}

// ── UI: exit choice, top bar, fade ───────────────────────────────────────────────────────────────────
const CSS = `
#walk3dChoice{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(6,8,11,.55);font:600 15px system-ui,-apple-system,Arial}
#walk3dChoice .box{width:min(340px,88vw);background:#15181d;color:#fff;border-radius:18px;padding:18px 16px 14px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#walk3dChoice h3{margin:0 0 4px;font-size:17px}#walk3dChoice p{margin:0 0 14px;color:#aab2bc;font-weight:500;font-size:13px}
#walk3dChoice button{display:block;width:100%;margin:8px 0 0;padding:13px 14px;border:0;border-radius:12px;font:700 15px system-ui,-apple-system,Arial;text-align:left;cursor:pointer}
#walk3dChoice .a{background:#224f86;color:#fff}#walk3dChoice .b{background:#2a2f36;color:#fff}#walk3dChoice .c{background:none;color:#8d96a1;text-align:center;font-weight:600}
#walk3dChoice small{display:block;font-weight:500;font-size:12px;opacity:.75;margin-top:2px}
#walk3dBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:30;display:none;gap:6px;align-items:center;background:rgba(16,18,22,.82);color:#fff;border-radius:14px;padding:6px 6px 6px 12px;font:700 13px system-ui,-apple-system,Arial}
#walk3dBar button{border:0;border-radius:10px;padding:8px 10px;font:700 12px system-ui,-apple-system,Arial;color:#fff;background:#2e343c;cursor:pointer}
#walk3dBar button.u{background:#224f86}
#walk3dGo{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:31;display:none;border:0;border-radius:14px;padding:13px 20px;min-height:46px;font:800 15px system-ui,-apple-system,Arial;color:#1a1a1a;background:#f0c419;box-shadow:0 6px 22px rgba(0,0,0,.45);cursor:pointer;touch-action:manipulation}
#walk3dFade{position:fixed;inset:0;z-index:59;background:#080a0d;color:#fff;display:none;place-items:center;font:700 14px system-ui,-apple-system,Arial;pointer-events:none}`;
function ensureUi() {
  if (ui) return ui;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'walk3dBar';
  bar.innerHTML = `<span class="t">Kottbusser Tor · 3D</span><button class="sv">Street View</button><button class="u">↓ U-Bahn</button>`;
  bar.querySelector('.sv').onclick = () => openStreetView();
  bar.querySelector('.u').onclick = () => leave();
  for (const ev of ['pointerdown', 'touchstart']) bar.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const go = document.createElement('button'); go.id = 'walk3dGo'; go.onclick = () => actionFn?.(); for (const ev of ['pointerdown', 'touchstart']) go.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const fadeEl = document.createElement('div'); fadeEl.id = 'walk3dFade';
  document.body.append(bar, go, fadeEl);
  return (ui = { bar, go, fade: fadeEl });
}
function showBar(on) { const u = ensureUi(); u.bar.style.display = on && !inside ? 'flex' : 'none'; if (!on) action('', null); if (on) u.bar.querySelector('.t').textContent = `${spot?.name || ''} · 3D`; }
function fade(on, text = '') { const u = ensureUi(); u.fade.style.display = on ? 'grid' : 'none'; u.fade.textContent = text; }

function choose(next, s, open) {
  ensureUi(); status.chooser++;
  document.getElementById('walk3dChoice')?.remove();
  const el = document.createElement('div'); el.id = 'walk3dChoice';
  el.innerHTML = `<div class="box"><h3>${s.name} · Ausgang</h3><p>How do you want to go outside?</p>
    <button class="a">3D neighbourhood <small>Walk the real streets around the Kotti · beta</small></button>
    <button class="b">Street View <small>Google's photos of the street</small></button>
    <button class="c">Stay in the station</button></div>`;
  const done = () => el.remove();
  el.querySelector('.a').onclick = () => { done(); enter(next, s); };
  el.querySelector('.b').onclick = () => { done(); open({ ...next, __walkSkip: true }); };
  el.querySelector('.c').onclick = () => { done(); stay(next); };
  for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  document.body.appendChild(el);
}
// "Stay": back where the exit put you (same as returning from Street View).
function stay(next) {
  if (next?.returnKind === 'line') { try { next.onReturn?.(); } catch (e) { console.error('[Walk3D] stay', e); } return; }
  if (next?.returnKind === 'u8') { leaveTo(next.index); }
}
function leaveTo(idx) {
  const p = game.player, alex = game.stations.find(s => s.id === 'alexanderplatz');
  p.__u8FullStation = idx; p.__u8Area = true; p.position.set(stopX(idx) + 20.4, CONFIG.player.eyeHeight - 4, alex.z + 49); p.yaw = Math.PI / 2;
}

// ── Install ─────────────────────────────────────────────────────────────────────────────────────────
function installHooks(g) {
  const ov = g.__allStreetOverlay, open = ov.open;
  ov.open = function (next) {
    const s = enabled() && !g.player.__walk3d ? spotOf(next) : null;
    if (!s) return open.call(this, next);
    choose(next, s, n => open.call(ov, n));
    return Promise.resolve();
  };
  const p = g.player, base = p.updateMovement;
  p.updateMovement = function (delta) { if (this.__walk3d) return move(this, delta); return base.call(this, delta); };
  const hud = g.ui;
  if (hud?.updatePlayer) {
    const hbase = hud.updatePlayer.bind(hud), q = id => document.querySelector(id);
    hud.updatePlayer = function (player, ...args) {
      hbase(player, ...args);
      if (!player?.__walk3d) return;
      const badge = q('#hud')?.querySelector?.('.station-chip .u-badge');
      if (badge) { badge.textContent = 'U'; badge.style.background = '#224f86'; badge.style.color = '#fff'; }
      q('#routeProgress')?.classList?.add('hidden');
      const n = q('#stationName'), t = q('#trainStatus'), h = q('#hint');
      if (n) n.textContent = inside ? shop?.name : spot?.name || 'Kottbusser Tor';
      if (t) t.textContent = inside ? 'Späti · open late' : 'Kreuzberg · 3D neighbourhood (beta)';
      if (h) h.textContent = inside ? 'Walk to the counter to buy something · the door takes you back outside.' : 'Walk around the Kotti · step up to a shop door · blue U signs: U8 stairs down, U1 stairs up.';
    };
  }
  const r = g.renderer, render = r.render, sky = new THREE.Color();
  r.render = function (scene, camera) {
    if (scene !== g.scene || !g.player.__walk3d) return render.call(this, scene, camera);
    const bg = scene.background; sky.copy(globalThis.BerlinRender?.sky || sky.setHex(0x9db7c5)); scene.background = sky;
    try { return render.call(this, scene, camera); } finally { scene.background = bg; }
  };
  Tick.frame('Walk3D', { before: frame });
}

async function install() {
  for (let i = 0; i < 900; i++) {
    const g = globalThis.__berlinMetroGame;
    if (g?.player && g.scene && g.renderer && g.__allStreetOverlay?.open && globalThis.BerlinStreet && globalThis.BerlinLines?.U1) {
      await Tick.sleep(400, 'boot.Walk3D');   // after StreetScreen has wrapped the overlay: our choice comes first
      game = g; installHooks(g); status.installed = true; console.info('[Metro] Walk3D ready (Kottbusser Tor)');
      return;
    }
    await Tick.sleep(150, 'boot.Walk3D');
  }
}
install().catch(e => { status.error = String(e); console.error('[Walk3D]', e); });

globalThis.BerlinWalk3D = {
  status: () => ({ ...status, name: spot?.name || 'Kottbusser Tor', active: !!game?.player?.__walk3d, at: game?.player?.__walk3d ? local().map(v => Math.round(v * 10) / 10) : null,
    draw: built ? built.group.children.length : 0, inside, life: built?.life?.stats || null, entrances: built?.entrances.map(e => e.ref + ':' + e.line) || [] }),
  enter: (line = 'U8') => enter(line === 'U8' ? { name: 'Kottbusser Tor', line: 'U8', returnKind: 'u8', index: SPOTS['kottbusser-tor'].u8 }
    : { name: 'Kottbusser Tor', line: 'U1', returnKind: 'line', onReturn: () => { const L = globalThis.BerlinLines.U1; L.enter(L.stations.findIndex(s => s.id === 'kottbusser-tor' && !s.shared), { at: 'exit' }); } }),
  leave, streetView: () => openStreetView(), goInside, goOutside, life: () => built?.life, shop: () => shop, setShop: i => { shop = built.life.doors[i]; return shop; },
  teleport: (x, z) => { if (!game?.player?.__walk3d) return null; const q = freeNear(x, z); setPos(...q); return q; },
  entrances: () => built?.entrances || [],
};
