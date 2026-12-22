// Berlin Life — StreetLife (22 Dec 2026): what moves and trades in a walkable neighbourhood (Walk3D.js).
//
//   · passers-by on a network of pavement points (no fixed loops), couples chatting by the doors, busy by the clock;
//   · traffic on the real streets (public/assets/walk/<slug>-traffic.json, tools/walk/osm2routes.py): cars, vans, beige
//     taxis and yellow double-deckers that keep their distance and stop for you; parked cars along the kerb;
//   · shop signs with the real names from OpenStreetMap on the façades, and shops you can walk into (SpaetiRoom.js).
import * as THREE from 'three';
import { Walker, nextSeed } from '../people/Crowd.js';
import { People, contactShadow } from '../people/People.js';
import { rush } from '../people/LineCrowd.js';
import { Fleet } from './Vehicles.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const _y = new THREE.Vector3(0, 1, 0);
const SIGN = { food: ['#8e2a22', '#ffe9c9'], cafe: ['#4a3222', '#f6e7cf'], bar: ['#2b1f33', '#ffd76a'], spaeti: ['#f0c419', '#1a1a1a'], shop: ['#1f3f63', '#ffffff'], culture: ['#23524c', '#ffffff'], other: ['#ece8df', '#2a2a2a'] };

export class StreetLife {
  constructor({ group, pack, traffic, free, crosses, inside, spots }) {
    Object.assign(this, { group, pack, free, crosses, inside }); this.geos = []; this.mats = []; this.t = 0; this.stats = { people: 0, cars: 0, signs: 0 };
    this.mobile = People.mobile(); this.eye = new THREE.Vector3();
    this.roads = pack.areas.filter(a => a[0] === 0).map(a => poly(a, 1)); this.ribbons = pack.r.filter(r => r[0] >= 40).map(r => [r[0] / 20, poly(r, 1)]);
    this.buildNet(); this.signs(spots); if (traffic) this.buildTraffic(traffic); this.people = []; this.pairs = [];
  }
  onRoad(x, z) { for (const p of this.roads) if (inPoly(p, x, z)) return true; for (const [w, p] of this.ribbons) for (let i = 1; i < p.length; i++) if (segDist(x, z, p[i - 1], p[i]) < w + 0.3) return true; return false; }
  // ── Pavement network ──
  buildNet() {
    const S = 5, R = Math.min(165, this.pack.radius - 30), id = new Map(); this.nodes = [];
    for (let i = -R; i <= R; i += S) for (let j = -R; j <= R; j += S) { const x = i + ((j * 7.3 + i * 3.1) % 1.6), z = j + ((i * 5.7 + j * 2.9) % 1.6); if (!this.free(x, z) || this.inside(x, z) || this.onRoad(x, z)) continue; id.set(i + ',' + j, this.nodes.length); this.nodes.push({ x, z, to: [] }); }
    for (const [k, a] of id) { const [i, j] = k.split(',').map(Number); for (const [di, dj] of [[S, 0], [0, S], [S, S], [S, -S]]) { const b = id.get((i + di) + ',' + (j + dj)); if (b === undefined) continue; const p = this.nodes[a], q = this.nodes[b]; if (this.crosses(p.x, p.z, q.x, q.z) || this.onRoad((p.x + q.x) / 2, (p.z + q.z) / 2)) continue; p.to.push(b); q.to.push(a); } }
    // Only parts of the network that are big enough to stroll in.
    const comp = new Int32Array(this.nodes.length).fill(-1); this.big = [];
    for (let s = 0; s < this.nodes.length; s++) { if (comp[s] >= 0) continue; const st = [s], m = []; comp[s] = s; while (st.length) { const n = st.pop(); m.push(n); for (const q of this.nodes[n].to) if (comp[q] < 0) { comp[q] = s; st.push(q); } } if (m.length > 14) this.big.push(...m); }
  }
  spawnNode(min, max) { for (let i = 0; i < 24; i++) { const k = pick(this.big), n = this.nodes[k], d = Math.hypot(n.x - this.eye.x, n.z - this.eye.z); if (d > min && d < max) return k; } return -1; }
  pedestrians(dt, minutes) {
    const h = (minutes / 60) % 24, busy = Math.max(rush(h), 0.75 * Math.exp(-((h - 21.5) ** 2) / 7)), want = Math.round((this.mobile ? 19 : 30) * busy); this.busy = busy;
    if (!this.big.length) return;
    while (this.people.length < want) { const k = this.spawnNode(this.people.length < want - 2 ? 3 : 28, 58); if (k < 0) break; const n = this.nodes[k], p = { w: new Walker(this.group, { x: n.x, y: 0.12, z: n.z, yaw: rnd(0, 6.28), speed: rnd(1.05, 1.6) }), at: k, from: -1, rest: 0 }; this.people.push(p); }
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i], w = p.w;
      if (p.rest > 0) { p.rest -= dt; if (p.rest <= 0) w.phone = false; }
      else if (!w.target) {
        const o = this.nodes[p.at], h0 = w.yaw; let best = -1, bs = -9;
        for (const q of o.to) { const n = this.nodes[q], a = Math.cos(Math.atan2(n.x - o.x, n.z - o.z) - h0) + Math.random() * 0.9 - (q === p.from ? 1.6 : 0); if (a > bs) { bs = a; best = q; } }
        if (best < 0) { p.rest = 5; continue; } p.from = p.at; p.at = best; const n = this.nodes[best]; w.to(n.x + rnd(-0.7, 0.7), n.z + rnd(-0.7, 0.7)); if (!this.free(w.target[0], w.target[1])) w.to(n.x, n.z);
      }
      w.update(dt, this.eye, 60);
      if (!w.target && p.rest <= 0 && Math.random() < 0.05) { p.rest = rnd(4, 14); w.phone = Math.random() < 0.7; }
      if (w.dist > 66 || this.people.length > want + 4) { w.drop(); this.people.splice(i, 1); }
    }
    // Two people talking by a door.
    if (!this.pairs.length && this.doors) for (const d of this.doors.filter((_, i) => i % 3 === 0).slice(0, 7)) { const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw), x = d.x + nx * 1.7 + nz * 1.6, z = d.z + nz * 1.7 - nx * 1.6; if (!this.free(x, z) || this.inside(x, z) || this.onRoad(x, z)) continue;
      for (const s of [1, -1]) { const w = new Walker(this.group, { x: x + nz * 0.46 * s, y: 0.12, z: z - nx * 0.46 * s, yaw: Math.atan2(-nz * s, nx * s) }); w.pair = s; this.pairs.push(w); } }
    this.t += dt; for (const w of this.pairs) { w.talk = Math.sin(this.t * 0.23 + w.seed) * w.pair > -0.15; w.update(dt, this.eye, busy > 0.3 ? 48 : 0); }
    this.stats.people = this.people.filter(p => p.w.fig).length + this.pairs.filter(w => w.fig).length;
  }
  // ── Traffic ──
  buildTraffic(T) {
    const n = this.mobile ? 15 : 22, parked = T.parked.slice(0, this.mobile ? 60 : 90), types = ['hatch', 'sedan', 'hatch', 'van', 'hatch', 'sedan'], count = { hatch: 0, sedan: 0, van: 0, bus: 2 }, plan = [];
    for (let i = 0; i < parked.length; i++) { const t = types[(i * 7) % 6]; count[t]++; plan.push([t, parked[i]]); }
    const moving = []; for (let i = 0; i < n; i++) { const t = i < 2 ? 'bus' : i % 6 === 3 ? 'sedan' : types[(i * 5) % 6]; if (t !== 'bus') count[t]++; moving.push([t, i % 6 === 3 && i >= 2 ? '#d9c79a' : null]); }
    this.fleet = new Fleet(this.group, count); this.geos.push(...this.fleet.geos); this.mats.push(...this.fleet.mats); this.parkedSegs = [];
    plan.forEach(([t, [x, z, a]], i) => { const h = this.fleet.add(t, null, i * 3 + 1); if (!h) return; x /= 10; z /= 10; this.fleet.place(h, x, 0.07, z, a); this.blob(x, z, a, h.len); const c = Math.cos(a), s = Math.sin(a), L = h.len / 2, W = 0.92, q = [[L, W], [L, -W], [-L, -W], [-L, W]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); for (let k = 0; k < 4; k++) this.parkedSegs.push([q[k], q[(k + 1) % 4]]); });
    this.routes = T.routes.map(r => { const p = []; for (let i = 0; i + 1 < r.p.length; i += 2) p.push([r.p[i] / 10, r.p[i + 1] / 10]); const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, cum, L: cum.at(-1), main: r.m }; });
    const big = this.routes.filter(r => r.main > 0.7);
    this.cars = moving.map(([t, col], i) => { const h = this.fleet.add(t, col, i * 3), r = t === 'bus' && big.length ? big[i % big.length] : this.routes[i % this.routes.length], c = { h, r, s: rnd(0.05, 0.95) * r.L, v: 6, vmax: t === 'bus' ? 7.5 : rnd(7.5, 10.5), stuck: 0, x: 0, z: 0, a: 0, bus: t === 'bus' }; c.shadow = this.blob(0, 0, 0, h.len); return c; });
    this.fleet.done(); this.stats.cars = this.cars.length + plan.length;
  }
  // Contact shadows of all vehicles in one instanced mesh.
  blob(x, z, a, len) {
    if (!this.blobs) { const b = contactShadow(); this.blobs = new THREE.InstancedMesh(b.geometry, b.material.clone(), 140); this.blobs.material.polygonOffset = false; this.mats.push(this.blobs.material); this.blobs.name = 'VehicleShadows'; this.blobs.count = 0; this.blobs.frustumCulled = false; this.blobs.renderOrder = 1; this.group.add(this.blobs); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); }
    const h = { k: this.blobs.count++, len }; this.moveBlob(h, x, z, a); return h;
  }
  moveBlob(h, x, z, a) { this._m.compose(this._v.set(x, 0.1, z), this._q.setFromAxisAngle(_y, -a), this._s.set(h.len * 1.18, 1, 2.5)); this.blobs.setMatrixAt(h.k, this._m); this.blobs.instanceMatrix.needsUpdate = true; }
  pose(c) { const r = c.r; let i = c.i || 1; if (r.cum[i - 1] > c.s) i = 1; while (i < r.cum.length - 1 && r.cum[i] < c.s) i++; c.i = i; const a = r.p[i - 1], b = r.p[i], f = Math.max(0, Math.min(1, (c.s - r.cum[i - 1]) / (r.cum[i] - r.cum[i - 1] || 1))), y = Math.atan2(b[1] - a[1], b[0] - a[0]); c.x = a[0] + (b[0] - a[0]) * f; c.z = a[1] + (b[1] - a[1]) * f; c.a += Math.atan2(Math.sin(y - c.a), Math.cos(y - c.a)) * (c.fresh ? 1 : 0.22); c.fresh = false; }
  drive(dt) {
    if (!this.cars) return;
    for (const c of this.cars) {
      const fx = Math.cos(c.a), fz = Math.sin(c.a); let gap = 60, soft = false;
      for (const o of this.cars) { if (o === c) continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx + dz * fz, l = Math.abs(-dx * fz + dz * fx); if (f > 0 && f < 26 && l < 1.9 + f * 0.05) { const g = f - (c.h.len + o.h.len) / 2, same = Math.cos(o.a - c.a) > 0.3; if (!same && c.h.k + c.h.len > o.h.k + o.h.len) continue; if (g < gap) { gap = g; soft = !same; } } }
      { const dx = this.eye.x - c.x, dz = this.eye.z - c.z, f = dx * fx + dz * fz, l = Math.abs(-dx * fz + dz * fx); if (f > 0 && f < 18 && l < 1.7) { gap = Math.min(gap, f - c.h.len / 2 - 1.2); soft = false; } }
      const bend = Math.abs(Math.atan2(Math.sin((c.pa ?? c.a) - c.a), Math.cos((c.pa ?? c.a) - c.a))) / Math.max(dt, 0.01); c.pa = c.a;
      let goal = Math.min(c.vmax, c.vmax / (1 + bend * 1.4), Math.max(0, (gap - 1.6) * 0.8)); if (goal < 0.3) { c.stuck += dt; if (soft && c.stuck > 4) goal = 2; } else c.stuck = 0; if (soft && c.stuck > 14) c.stuck = 0;
      c.v += Math.max(-7 * dt, Math.min(2.2 * dt, goal - c.v)); c.s += Math.max(0, c.v) * dt;
      if (c.s >= c.r.L) { const free = this.routes.filter(r => (!c.bus || r.main > 0.7) && !this.cars.some(o => o !== c && Math.hypot(o.x - r.p[0][0], o.z - r.p[0][1]) < 14) && Math.hypot(r.p[0][0] - this.eye.x, r.p[0][1] - this.eye.z) > 70); if (!free.length) { c.s = c.r.L; continue; } c.r = pick(free); c.s = 0; c.i = 1; c.fresh = true; }
      this.pose(c); this.fleet.place(c.h, c.x, 0.07, c.z, c.a); this.moveBlob(c.shadow, c.x, c.z, c.a);
    }
  }
  // ── Signs with the real names ──
  signs(spots) {
    const W = 512, H = 64, cols = 4, max = 116, list = this.pack.pois.map(p => ({ ...p, d: Math.hypot(p.x, p.z), spot: spots.findIndex(s => s.name === p.name && Math.hypot(s.x - p.x, -s.y - p.z) < 25) }));
    spots.forEach((s, i) => { if (!list.some(p => p.spot === i)) list.push({ name: s.name, kind: { spati: 'spaeti', bar: 'bar', club: 'bar', cafe: 'cafe', bakery: 'cafe', imbiss: 'food', restaurant: 'food', culture: 'culture', sight: 'culture' }[s.kind] || 'shop', x: s.x, z: -s.y, d: Math.hypot(s.x, s.y), spot: i }); });
    list.sort((a, b) => (b.spot >= 0) - (a.spot >= 0) || a.d - b.d);
    const cv = document.createElement('canvas'); cv.width = W * cols; cv.height = H * Math.ceil((max + 4) / cols); const g = cv.getContext('2d'), P = [], U = [], N = [], used = []; this.doors = []; let n = 0;
    for (const p of list) {
      if (n >= max) break; if (/doctor|dentist|kindergarten|school|social|worship|parking|telephone/.test(p.osm || '')) continue;
      let best = null;
      for (const b of this.pack.b) { if (b[1] > 22 || b[0] < 30) continue; const q = this.polys?.get(b) || poly(b, 3); (this.polys ??= new Map()).set(b, q); if (Math.abs(q[0][0] - p.x) > 90 || Math.abs(q[0][1] - p.z) > 90) continue;
        const cw = area(q) > 0 ? 1 : -1; for (let i = 0; i < q.length; i++) { const a = q[i], c = q[(i + 1) % q.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 2.6) continue; const t = Math.max(1.3 / L, Math.min(1 - 1.3 / L, ((p.x - a[0]) * (c[0] - a[0]) + (p.z - a[1]) * (c[1] - a[1])) / (L * L))), x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t, d = Math.hypot(p.x - x, p.z - z); if (d > 16 || (best && d >= best.d)) continue;
          const nx = (c[1] - a[1]) / L * cw, nz = -(c[0] - a[0]) / L * cw; if (this.inside(x + nx * 1.2, z + nz * 1.2)) continue; best = { d, x, z, nx, nz, room: L }; } }
      if (!best) continue; const w = Math.min(3.6, best.room - 0.3); if (used.some(u => Math.hypot(u.x - best.x, u.z - best.z) < (u.w + w) / 2 + 0.15)) { if (p.spot < 0) continue; best.up = 0.62; }
      used.push({ x: best.x, z: best.z, w }); const yaw = Math.atan2(best.nx, best.nz); if (p.spot >= 0) this.doors.push({ x: best.x, z: best.z, yaw, name: p.name, spot: p.spot, kind: spots[p.spot].kind });
      const cx = (n % cols) * W, cy = ((n / cols) | 0) * H, [bg, fg] = SIGN[p.kind] || SIGN.other; n++;
      g.fillStyle = bg; g.fillRect(cx, cy, W, H); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(cx, cy, W, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(cx, cy + H - 4, W, 4); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const serif = (p.name.length * 7) % 3 === 0; let fs = 42; do { g.font = `${serif ? '700' : '800'} ${fs}px ${serif ? 'Georgia, serif' : 'Arial, sans-serif'}`; fs -= 2; } while (g.measureText(p.name).width > W - 36 && fs > 16); g.fillText(p.name, cx + W / 2, cy + H / 2 + 1);
      const h = w * H / W * 1.25, y0 = 2.72 + (best.up || 0), tx = best.nz, tz = -best.nx, e = 0.09, o = [best.x + best.nx * e, best.z + best.nz * e], c = (s, y) => [o[0] + tx * w / 2 * s, y, o[1] + tz * w / 2 * s], a = c(-1, y0), b = c(1, y0), d = c(1, y0 + h), f = c(-1, y0 + h), u0 = cx / cv.width, u1 = (cx + W) / cv.width, v0 = 1 - (cy + H - 1) / cv.height, v1 = 1 - (cy + 1) / cv.height;
      P.push(...a, ...b, ...d, ...a, ...d, ...f); U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) N.push(best.nx, 0, best.nz);
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.signTex = t; this.signMat = new THREE.MeshStandardMaterial({ name: 'ShopSigns', map: t, roughness: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.05, side: THREE.DoubleSide }); this.signMat.userData.outdoor = true;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const m = new THREE.Mesh(geo, this.signMat); m.name = 'ShopSigns'; this.group.add(m); this.geos.push(geo); this.mats.push(this.signMat); this.stats.signs = n;
  }
  /** The shop whose door you are standing at. */
  shopAt(x, z) { let best = null, bd = 3.4; for (const d of this.doors) { const q = Math.hypot(d.x - x, d.z - z); if (q < bd) { bd = q; best = d; } } return best; }
  update(dt, eye, minutes, night) { this.eye.copy(eye); this.pedestrians(dt, minutes); this.drive(dt); this.fleet?.sync(this.eye); if (night !== this.nightWas) { this.nightWas = night; this.signMat.emissiveIntensity = 0.05 + night * 0.75; this.fleet?.night(night); } }
  sleep() { for (const p of this.people) p.w.drop(); for (const w of this.pairs) w.drop(); this.people = []; }
  dispose() { this.sleep(); this.signTex?.dispose(); }
}
const poly = (a, f) => { const o = []; for (let i = f; i + 1 < a.length; i += 2) o.push([a[i] / 10, a[i + 1] / 10]); return o; };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function inPoly(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1e-9))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
