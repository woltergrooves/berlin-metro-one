// Berlin Life — StreetDress (22 Dec 2026): the furniture of a walkable street, from the prop library (Props.js).
// What OpenStreetMap knows (lamps, benches, bins, bike stands, traffic lights, hydrants, bus stops) stands where it really stands;
// what it does not know (bikes, wheelie bins, switch cabinets, letter boxes, café tables, cartons, scooters) is spread along the façades.
// Only what is near you is drawn in full (sync), further off lamps and lights are simple.
import * as THREE from 'three';
import { Props } from '../state/Props.js';

const R0 = 62, hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const BINS = ['#26292c', '#1f4f8f', '#e0b414', '#5d3d22', '#26292c'];   // rest, paper, packaging, organic: the Berlin colours
export class StreetDress {
  constructor({ group, pack, life, free, inside, seg }) {
    Object.assign(this, { group, life, free, inside }); this.lists = {}; this.pools = {}; this.geos = []; this.mats = []; this.at = null;
    const by = new Map(); for (const [k, x, z] of pack.props) { if (!by.has(k)) by.set(k, []); by.get(k).push([x / 10, z / 10]); }
    const add = (name, x, z, yaw = 0, s = 1, c = null, y = 0.1) => (this.lists[name] ||= []).push([x, y, z, yaw, s, c]), solid = (x, z, r) => { seg([x - r, z - r], [x + r, z - r]); seg([x + r, z - r], [x + r, z + r]); seg([x + r, z + r], [x - r, z + r]); seg([x - r, z + r], [x - r, z - r]); };
    this.lamps = by.get(0) || [];
    for (const [x, z] of this.lamps) add('lamp', x, z, hash(x, z) * 6.28, 0.8);
    for (const [x, z] of by.get(1) || []) add('bench_city', x, z, this.toRoad(x, z));
    for (const [x, z] of by.get(2) || []) { add('bin', x, z, hash(x, z) * 6.28, 1, '#ee7a12'); if (hash(z, x) > 0.7) add('trashbag', x + 0.5, z + 0.2, x, 0.8); }   // orange, as the city cleaning has them
    for (const [x, z] of by.get(3) || []) { const a = this.toRoad(x, z) + Math.PI / 2; for (let i = -1; i <= 1; i++) { const px = x + Math.cos(a) * i * 0.95, pz = z - Math.sin(a) * i * 0.95; add('stand', px, pz, a + Math.PI / 2); const h = hash(px, pz); if (h > 0.3) add(h > 0.65 ? 'bike' : 'bike_old', px + Math.cos(a) * 0.17, pz - Math.sin(a) * 0.17, a + Math.PI / 2 + (h > 0.5 ? Math.PI : 0)); } }
    for (const [x, z] of by.get(4) || []) add(hash(x, z) > 0.42 ? 'light_car' : 'light_ped', x, z, this.toRoad(x, z) + Math.PI / 2);
    for (const [x, z] of by.get(5) || []) add('hydrant', x, z, hash(x, z) * 6.28);
    for (const [x, z] of by.get(6) || []) { const a = this.toRoad(x, z); let done = false; for (const back of [1.2, 2.2, 3.4, 0.4]) for (const o of [3, -3, 4.5, -4.5]) { if (done) break; const b = [x - Math.sin(a) * back + Math.cos(a) * o, z - Math.cos(a) * back - Math.sin(a) * o]; if (this.clear(...b, 0.7) && this.clear(b[0] + Math.cos(a) * 1.5, b[1] - Math.sin(a) * 1.5, 0.2) && this.clear(b[0] - Math.cos(a) * 1.5, b[1] + Math.sin(a) * 1.5, 0.2)) { done = true; add('shelter', b[0], b[1], a); solid(b[0] - Math.sin(a) * 0.5, b[1] - Math.cos(a) * 0.5, 0.35); } } }
    this.stops = by.get(6) || []; this.walls(pack, add, solid); this.cafes(add, solid);
    // One old phone booth and a few letter boxes, by the entrances of the U-Bahn.
    const near = (pack.entrances || []).flatMap(e => [[4, 2.6], [-3, 2.8], [4, -2.6], [-3, -2.8]].map(([a, b]) => [e.x + a, e.z + b])); let k = 0;
    for (const [x, z] of near) if (k < 4 && this.clear(x, z, 0.8) && !this.used?.some(u => Math.hypot(u[0] - x, u[1] - z) < 22)) { const n = k++ === 1 ? 'phone' : 'post'; add(n, x, z, this.toRoad(x, z)); solid(x, z, 0.35); (this.used ||= []).push([x, z]); }
    // Covers in the carriageway.
    for (const [w, p] of life.ribbons) if (w > 2.4) for (let i = 1, acc = 9; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (; acc < L; acc += 31) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * acc / L, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * acc / L; if (Math.hypot(x, z) < 170) add('manhole', x + 0.8, z, 0, 1, null, 0.012); } acc -= L; }
    const MAX = { lamp: 14, bin: 16, stand: 30, bike: 14, bike_old: 12, wheelie: 36, light_car: 14, light_ped: 12, manhole: 18, cafe: 14, parasol: 10, cabinet: 8 }, few = this.life.mobile ? 0.6 : 1;
    for (const n of Object.keys(this.lists)) this.pools[n] = Props.pool(group, n, Math.ceil((MAX[n] || 12) * few), { cast: !/manhole|stand|bike/.test(n) });
    this.simple(by); this.busSigns();
  }
  /** Direction (rotation.y of an object whose front is +z) towards the nearest carriageway. */
  toRoad(x, z) {
    let bd = 1e9, bx = 0, bz = 1; for (const [, p] of this.life.ribbons) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1e-9))), qx = a[0] + dx * t - x, qz = a[1] + dz * t - z, d = qx * qx + qz * qz; if (d < bd && d > 0.5) { bd = d; bx = qx; bz = qz; } }
    return Math.atan2(bx, bz);
  }
  clear(x, z, r) { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (!this.free(x + a, z + b) || this.inside(x + a, z + b) || this.life.onRoad(x + a, z + b)) return false; return !(this.life.doors || []).some(d => Math.hypot(d.x - x, d.z - z) < 1.9 + r * 0.5); }
  // ── Along the façades ──
  walls(pack, add, solid) {
    let n = 0; const R = Math.min(170, pack.radius - 40);
    for (const b of pack.b) {
      if (b[1] > 22 || b[0] < 60) continue; const q = []; for (let i = 3; i + 1 < b.length; i += 2) q.push([b[i] / 10, b[i + 1] / 10]); let A = 0; for (let i = 0; i < q.length; i++) { const u = q[i], v = q[(i + 1) % q.length]; A += u[0] * v[1] - v[0] * u[1]; } const cw = A > 0 ? 1 : -1;
      for (let i = 0; i < q.length; i++) {
        const u = q[i], v = q[(i + 1) % q.length], L = Math.hypot(v[0] - u[0], v[1] - u[1]); if (L < 7) continue; const nx = (v[1] - u[1]) / L * cw, nz = -(v[0] - u[0]) / L * cw, tx = (v[0] - u[0]) / L, tz = (v[1] - u[1]) / L, yaw = Math.atan2(nx, nz);
        for (let s = 3 + hash(u[0], u[1]) * 6; s < L - 2.5; s += 6 + hash(s, u[0]) * 9) {
          const x0 = u[0] + tx * s, z0 = u[1] + tz * s; if (Math.hypot(x0, z0) > R || n > 330) continue; const at = d => [x0 + nx * d, z0 + nz * d], h = hash(x0, z0), [cx, cz] = at(0.75), [ax, az] = at(1.3); if (!this.clear(ax, az, 0.4) || this.inside(cx, cz)) continue; n++;
          if (h < 0.17) { const k = 2 + ((h * 100) | 0) % 3; for (let i = 0; i < k; i++) { const [x, z] = [cx + tx * (i - k / 2) * 0.68, cz + tz * (i - k / 2) * 0.68]; add('wheelie', x - nx * 0.25, z - nz * 0.25, yaw + (hash(x, z) - 0.5) * 0.25, 1, BINS[(i + n) % 5]); } solid(cx, cz, 0.45); }
          else if (h < 0.42) { const [x, z] = at(0.42); add(h < 0.3 ? 'bike' : 'bike_old', x, z, yaw + (h < 0.24 ? 0 : Math.PI) + 0.06); if (h > 0.36) add('bike', x + nx * 0.4 + tx * 0.5, z + nz * 0.4 + tz * 0.5, yaw + 0.12); }
          else if (h < 0.5) { const [x, z] = at(0.3); add('cabinet', x, z, yaw); solid(x, z, 0.4); }
          else if (h < 0.6) { const [x, z] = at(0.45); add('carton', x, z, yaw + h * 9); add('carton', x + tx * 0.6, z + tz * 0.6, yaw + h * 30, 0.8); add('trashbag', x - tx * 0.55, z - tz * 0.55, h * 40); if (h > 0.56) add('monobloc', x + tx * 1.4, z + tz * 1.4, yaw + 0.5); }
          else if (h < 0.7) { const [x, z] = at(0.5); add('planter', x, z, yaw); solid(x, z, 0.35); }
          else if (h < 0.78) { const [x, z] = at(1.5); add('scooter', x, z, yaw + 0.8 + h, 1); if (h > 0.74) add('scooter', x + tx * 0.7, z + tz * 0.7, yaw + 0.6, 1); }
          else if (h < 0.84) { const [x, z] = at(0.9); add('dumpster', x, z, yaw, 0.92); solid(x, z, 0.8); }
          if (h > 0.62 && L > 9) add('aircon', x0 + nx * 0.24 + tx * 1.2, z0 + nz * 0.24 + tz * 1.2, yaw, 0.9, null, 3.55);
        }
      }
    }
  }
  cafes(add, solid) {
    for (const d of this.life.doors || []) {
      if (!/cafe|bar|imbiss|restaurant|bakery/.test(d.kind)) continue; const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw), tx = nz, tz = -nx;
      for (const s of [-1, 1]) for (const k of [0, 1]) { const o = s * (2.7 + k * 2.1), x = d.x + nx * 1.55 + tx * o, z = d.z + nz * 1.55 + tz * o; if (!this.clear(x, z, 0.9)) break; add('cafe', x, z, d.yaw + Math.PI / 2 + (hash(x, z) - 0.5) * 0.4); if (hash(z, x) > 0.45 && d.kind !== 'imbiss') add('parasol', x + nx * 0.62, z + nz * 0.62, 0); solid(x, z, 0.32); }
    }
  }
  // ── Simple stand-ins for further away, and the light at night ──
  simple(by) {
    const own = (geo, mat, list, name, put) => { if (!list.length) return null; const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(); list.forEach((q, i) => { M.makeTranslation(q[0], 0.1, q[1]); put?.(M, q); m.setMatrixAt(i, M); }); m.name = name; m.computeBoundingSphere(); this.group.add(m); this.geos.push(geo); if (!this.mats.includes(mat)) this.mats.push(mat); return m; };
    const dark = new THREE.MeshStandardMaterial({ name: 'Walk3D_Props', color: '#1d2322', roughness: 0.6, metalness: 0.3 }); dark.userData.outdoor = true;
    const pole = (r, h) => new THREE.CylinderGeometry(r, r * 1.3, h, 6).translate(0, h / 2, 0); this.far = own(pole(0.05, 4.1), dark, this.lamps, 'Walk3D_LampPosts');
    const head = this.lampMat = new THREE.MeshStandardMaterial({ name: 'Walk3D_LampHeads', color: '#e8e2cf', emissive: '#ffcf8a', emissiveIntensity: 0, roughness: 0.4 }); head.userData.outdoor = true; own(new THREE.CylinderGeometry(0.15, 0.1, 0.3, 6).translate(0, 4.42, 0), head, this.lamps, 'Walk3D_LampHeads');
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), rg = cx.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,206,138,.75)'); rg.addColorStop(0.4, 'rgba(255,190,110,.28)'); rg.addColorStop(1, 'rgba(255,180,100,0)'); cx.fillStyle = rg; cx.fillRect(0, 0, 64, 64);
    this.poolMat = new THREE.MeshBasicMaterial({ name: 'Walk3D_LampPools', map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -10 });
    this.lightPools = own(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2).translate(0, 0.03, 0), this.poolMat, this.lamps, 'Walk3D_LampPools'); if (this.lightPools) { this.lightPools.renderOrder = 2; this.lightPools.visible = false; }
  }
  busSigns() {
    if (!this.stops.length) return; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f0d722'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#1c7a3e'; x.beginPath(); x.arc(64, 64, 55, 0, 7); x.stroke(); x.fillStyle = '#1c7a3e'; x.font = '900 84px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', 64, 69);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.4, name: 'Walk3D_BusSign' }), post = new THREE.MeshStandardMaterial({ color: '#8d9296', roughness: 0.4, metalness: 0.6, name: 'Walk3D_BusPost' }); mat.userData.outdoor = post.userData.outdoor = true;
    const g1 = new THREE.CircleGeometry(0.26, 28).translate(0, 2.72, 0.05), g2 = new THREE.CylinderGeometry(0.035, 0.035, 2.95, 10).translate(0, 1.47, 0), a = new THREE.InstancedMesh(g1, mat, this.stops.length), b = new THREE.InstancedMesh(g2, post, this.stops.length), M = new THREE.Matrix4();
    this.stops.forEach(([px, pz], i) => { M.makeRotationY(this.toRoad(px, pz) + Math.PI / 2).setPosition(px, 0.1, pz); a.setMatrixAt(i, M); b.setMatrixAt(i, M); }); for (const m of [a, b]) { m.name = 'Walk3D_BusStops'; m.computeBoundingSphere(); this.group.add(m); } this.geos.push(g1, g2); this.mats.push(mat, post);
  }
  sync(eye) {
    if (this.at && Math.hypot(eye.x - this.at[0], eye.z - this.at[1]) < 2.5 && this.ready === Props.status().sets.length) return; this.at = [eye.x, eye.z]; this.ready = Props.status().sets.length;
    for (const [n, pool] of Object.entries(this.pools)) { const r = n === 'manhole' ? 34 : R0, L = this.lists[n].map(q => [(q[0] - eye.x) ** 2 + (q[2] - eye.z) ** 2, q]).filter(a => a[0] < r * r).sort((a, b) => a[0] - b[0]); pool.set(L.map(a => a[1])); }
  }
  counts() { return Object.fromEntries(Object.entries(this.lists).map(([k, v]) => [k, v.length])); }
}
