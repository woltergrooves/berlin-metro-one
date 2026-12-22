// Berlin Life — CityStreetLife (22 Dec 2026, step 7): the street by the hour.
//   guests   people at the tables in front of cafés, bars and restaurants while these are open, most of them in the evening
//   queue    in front of a club, late at night
//   doors    a small plate at every shop with a known kind: OFFEN or GESCHLOSSEN (opening hours: Places.js; general shops 10–20, chemist 8–19, bank 9–16)
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { People } from '../people/People.js';
import { season } from '../state/Season.js';

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); }, OTHER = { shop: [10, 20], pharmacy: [8, 19], bank: [9, 16], culture: [10, 18] }, MAXP = 28;
export class CityStreetLife {
  constructor(group, life) {
    Object.assign(this, { group, life, guests: new Map(), line: [], wait: 0 }); this.max = People.mobile() ? 5 : 9; const g = this.geo = new THREE.PlaneGeometry(0.44, 0.13);
    this.plates = [['OFFEN', '#1f7a3d'], ['GESCHLOSSEN', '#9c2a22']].map(([t, bg]) => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 256; c.height = 76; q.fillStyle = bg; q.fillRect(0, 0, 256, 76); q.strokeStyle = '#fff'; q.lineWidth = 4; q.strokeRect(6, 6, 244, 64); q.fillStyle = '#fff'; q.font = '800 32px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, 128, 40, 224); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ name: 'City_DoorPlate', map: x, emissive: '#ffffff', emissiveMap: x, emissiveIntensity: 0.12, roughness: 0.5 }); m.userData.outdoor = true; const im = new THREE.InstancedMesh(g, m, MAXP); im.name = 'City_DoorPlate'; im.count = 0; im.frustumCulled = false; group.add(im); return im; });
  }
  hours(h, [a, b]) { return h >= a && h < b || h + 24 >= a && h + 24 < b; }
  open(p, h) { const S = globalThis.BerlinStreet, k = S?.fromSign?.(p); if (k) return S.isOpen(k); const o = OTHER[p.kind]; return o ? this.hours(h, o) : null; }
  signs(h) {
    const L = [[], []], M = new THREE.Matrix4(), e = this.life.eye; for (const p of this.life.signsNear || []) { if (Math.hypot(p.x - e.x, p.z - e.z) > 45) continue; const o = this.open(p, h); if (o !== null) L[o ? 0 : 1].push(p); }
    this.plates.forEach((im, i) => { const n = Math.min(MAXP, L[i].length); for (let k = 0; k < n; k++) { const p = L[i][k], nx = Math.sin(p.yaw), nz = Math.cos(p.yaw), s = Math.min(0.9, (p.sw || 2) * 0.3); M.makeRotationY(p.yaw).setPosition(p.x + nx * 0.2 + nz * s, 1.62, p.z + nz * 0.2 - nx * s); im.setMatrixAt(k, M); } im.count = n; im.instanceMatrix.needsUpdate = true; });
  }
  tables(h) {   // free chairs near you: two at every table, one at (0, ±0.55) of the set
    const e = this.life.eye, evening = Math.max(0.25, Math.exp(-((h - 20) ** 2) / 9), 0.7 * Math.exp(-((h - 13) ** 2) / 5)), L = [], warm = season.rain > 0.1 || season.snowing > 0.1 ? 0 : season.temp > 14 ? 1 : season.temp > 6 ? 0.55 : 0.15; if (h > 1 && h < 8.5 || !warm) return L;
    for (const [t, l] of this.life.lists) { if (t.d > 40) continue; for (const q of l.cafe || []) { const d = Math.hypot(q[0] - e.x, q[2] - e.z); if (d > 38 || hash(q[0], q[2]) > evening * warm) continue; const p = (t.pois || []).find(o => Math.hypot(o.x - q[0], o.z - q[2]) < 3.4); if (p && this.open(p, h) === false) continue; for (const s of hash(q[2], q[0]) > 0.4 ? [1, -1] : [1]) L.push([d, `${q[0].toFixed(1)},${q[2].toFixed(1)},${s}`, q, s]); } }
    return L.sort((a, b) => a[0] - b[0]).slice(0, this.max);
  }
  club(h) { if (!(h >= 22.5 || h < 5)) return null; const e = this.life.eye; for (const [, L] of globalThis.BerlinWalk3D?.spots?.() || []) for (const p of L) if (p.kind === 'club' && Math.hypot(p.x - e.x, p.z - e.z) < 48) return p; return null; }
  update(dt, minutes, off) {
    const e = this.life.eye, h = (minutes / 60) % 24; if ((this.wait -= dt) <= 0) {
      this.wait = 1.3; this.signs(h); const T = off ? [] : this.tables(h), keep = new Set(T.map(q => q[1])); for (const [k, w] of this.guests) if (!keep.has(k)) { w.drop(); this.guests.delete(k); }
      for (const [d, k, q, s] of T) { if (this.guests.has(k) || d < 5 && this.seen) continue; const a = q[3], x = q[0] + Math.sin(a) * 0.56 * s, z = q[2] + Math.cos(a) * 0.56 * s, w = new Walker(this.group, { x, y: 0.1, z, yaw: s > 0 ? a + Math.PI : a, seed: Math.floor(hash(x, z) * 1e6) }); w.sit = true; w.seat = 0.45; w.phone = hash(z, x) > 0.7; w.talk = !w.phone && s > 0; this.guests.set(k, w); } this.seen = true;
      const c = off ? null : this.club(h), id = c ? c.name : null; if (id !== this.at) { for (const w of this.line) w.drop(); this.line = []; this.at = id; if (c) { const S = this.life.stream, nx = Math.sin(c.yaw || 0), nz = Math.cos(c.yaw || 0); for (let i = 0; i < (People.mobile() ? 5 : 8); i++) { const x = c.x + nx * 1.5 + nz * (1.4 + i * 0.85), z = c.z + nz * 1.5 - nx * (1.4 + i * 0.85); if (!S.free(x, z, 0.35)) continue; const w = new Walker(this.group, { x, y: 0.1, z, yaw: Math.atan2(-nz, nx), kind: i % 2 ? 'm_club' : null, seed: 7000 + i * 13 }); w.phone = i % 3 === 1; w.talk = i % 3 === 0; this.line.push(w); } } }
    }
    for (const w of this.guests.values()) w.update(dt, e, 46); for (const w of this.line) w.update(dt, e, 58);
  }
  sleep() { for (const w of [...this.guests.values(), ...this.line]) w.drop(); this.guests.clear(); this.line = []; this.at = null; this.seen = false; }
}
