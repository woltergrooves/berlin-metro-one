// Berlin Life — Vehicles (22 Dec 2026): cars, vans, beige taxis and yellow buses from the prop library (Props.js, set 'cars').
// Same small interface as before: add() reserves a vehicle, place() moves it, night() switches the lamps on.
import * as THREE from 'three';
import { Props } from '../state/Props.js';

const C = c => new THREE.Color(c);
// Kinds the traffic asks for → the models that fit. L/W = length and width in metres, lamps [y front, y rear].
const MODEL = {
  car_hatch: { L: 4.05, W: 1.76, y: [0.72, 0.92] }, car_old: { L: 4.55, W: 1.69, y: [0.62, 0.72] }, car_suv: { L: 4.36, W: 1.8, y: [0.8, 0.98] },
  car_sedan: { L: 4.75, W: 1.82, y: [0.66, 0.92] }, car_wagon: { L: 4.75, W: 1.81, y: [0.64, 0.92] }, car_van: { L: 5.15, W: 1.95, y: [0.82, 1.0] }, bus: { L: 12, W: 2.5, y: [0.75, 1.0] },
};
const KIND = { hatch: ['car_hatch', 'car_old', 'car_hatch', 'car_suv'], sedan: ['car_wagon', 'car_sedan', 'car_wagon'], van: ['car_van'], bus: ['bus'] };
const COLORS = ['#c9ccce', '#17191d', '#5b6167', '#eeeeea', '#1f3050', '#7a1f22', '#8a8f86', '#27443a', '#b9b4a6', '#33373d', '#a9adb1', '#0f1b2c'];
export class Fleet {
  constructor(group, counts) {
    this.sets = {}; this.geos = []; this.mats = []; this.list = []; let total = 0;
    for (const [kind, n] of Object.entries(counts)) { const m = KIND[kind]; for (let i = 0; i < n; i++) { const k = m[i % m.length]; (this.sets[k] ||= { n: 0, max: 0, q: [] }).max++; total++; } }
    // Close by the full model, further off a simple one (sync() sorts them every frame).
    for (const [k, s] of Object.entries(this.sets)) { s.q = Array.from({ length: s.max }, () => [0, -50, 0, 0, 1, null]); s.near = Props.pool(group, k, Math.min(s.max, 16)); s.far = Props.pool(group, k + '_lo', s.max); s.a = []; s.b = []; }
    // Lamps: small glowing discs, only drawn in the dark.
    const g = new THREE.CircleGeometry(0.13, 10); g.scale(1.25, 1, 1); const glow = this.glow = new THREE.MeshBasicMaterial({ name: 'VehicleLights', toneMapped: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    this.lamps = new THREE.InstancedMesh(g, glow, total * 4); this.lamps.name = 'Prop_VehicleLights'; this.lamps.frustumCulled = false; this.lamps.visible = false; this.lamps.count = 0; const F = C('#fff1d2'), R = C('#ff2a18'); for (let i = 0; i < total * 4; i++) this.lamps.setColorAt(i, i % 4 < 2 ? F : R);
    group.add(this.lamps); this.geos.push(g); this.mats.push(glow); this.i = 0; this.turn = {};
    this._m = new THREE.Matrix4(); this._l = new THREE.Matrix4();
  }
  /** Reserve one vehicle; returns a handle for place(). */
  add(kind, colour = null, i = 0) {
    const m = KIND[kind], t = this.turn[kind] = (this.turn[kind] ?? -1) + 1, name = m[t % m.length], s = this.sets[name]; if (!s || s.n >= s.max) return null;
    const k = s.n++; if (kind !== 'bus') { const c = colour || (kind === 'van' && k % 3 ? '#eeeeea' : COLORS[(i * 5 + k * 3) % COLORS.length]); s.q[k][5] = c; }
    return { type: name, k, n: this.i++, len: MODEL[name].L };
  }
  place(h, x, y, z, yaw) {
    const s = this.sets[h.type], q = s.q[h.k], D = MODEL[h.type]; q[0] = x; q[1] = y; q[2] = z; q[3] = -yaw;
    this._m.makeRotationY(-yaw).setPosition(x, y, z);
    for (let j = 0; j < 4; j++) { const front = j < 2; this._l.makeRotationY(front ? Math.PI / 2 : -Math.PI / 2).setPosition((front ? 1 : -1) * (D.L / 2 - 0.06), front ? D.y[0] : D.y[1], (j % 2 ? 1 : -1) * (D.W / 2 - 0.3)); this.lamps.setMatrixAt(h.n * 4 + j, this._l.premultiply(this._m)); }
    this.lamps.instanceMatrix.needsUpdate = true;
  }
  /** Every frame, with the eye in the same space as the cars. */
  sync(eye) {
    for (const s of Object.values(this.sets)) {
      s.a.length = s.b.length = 0; for (let i = 0; i < s.n; i++) { const q = s.q[i], d = (q[0] - eye.x) ** 2 + (q[2] - eye.z) ** 2; if (d < 26 * 26 && s.a.length < 16) s.a.push(q); else if (d < 190 * 190) s.b.push(q); }
      s.near.set(s.a); s.far.set(s.b);
    }
  }
  done() { this.lamps.count = this.i * 4; }
  night(n) { this.glow.opacity = Math.min(1, n * 1.3); this.lamps.visible = n > 0.02; }
}
