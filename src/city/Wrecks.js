// Berlin Life — Wrecks: the cars of the street that you have hit (roadmap 13d). A parked car or one of the traffic with `dmg` (state/Damage.js) gets a body of its own with real dents; CityLife then leaves it out (`wreck`).
// Hardly ever more than two or three, never more than MOST, and only close to you. A car of the street that you drive yourself is one too (`ride`).
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { CAR_SIZE } from './CityPhysics.js';
import { Shell, finish, paintOf } from './Dents.js';
import { fresh, hurt, whole } from '../state/Damage.js';

const MOST = 6, SEE = 110, Y = new THREE.Vector3(0, 1, 0), flats = new Map();
/** The parts of a model in the coordinates of the car. */
function parts(n) { if (!flats.has(n)) { const it = Props.get(n); if (!it) { void Props.load('cars'); return null; } flats.set(n, it.parts.map(p => { const g = new THREE.BufferGeometry(); for (const [k, m] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = p.geo.attributes[k], F = new Float32Array(p.geo.attributes.position.count * m); if (a) for (let i = 0; i < a.count; i++) { F[i * m] = a.getX(i); F[i * m + 1] = a.getY(i); if (m > 2) F[i * m + 2] = a.getZ(i); } g.setAttribute(k, new THREE.BufferAttribute(F, m)); } if (p.geo.index) g.setIndex(new THREE.BufferAttribute(Uint32Array.from(p.geo.index.array), 1)); g.applyMatrix4(p.at); g.normalizeNormals(); return [g, p.mat]; })); } return flats.get(n); }
class Body {
  constructor(root, n, col, P) {
    const [hl, hw, H] = CAR_SIZE[n]; this.g = new THREE.Group(); this.g.name = 'Wreck_' + n; root.add(this.g); this.own = []; this.shell = new Shell({ hl, hw, H, cab: -0.1 * hl }); for (const [g, m] of P) { let q = m; if (/^Paint/.test(m.name)) { q = m.clone(); q.vertexColors = false; q.userData = { outdoor: true }; paintOf(q, 0, [hl * 2, hw * 2, H]); finish(q, col || '#8f979c'); this.own.push(q); } this.shell.add(g, q, this.g); }
  }
  at([x, y, z, yaw], rot) { this.g.position.set(x, y, z); if (rot) this.g.quaternion.copy(rot); else this.g.quaternion.setFromAxisAngle(Y, yaw); }
  drop() { this.shell.drop(); this.g.removeFromParent(); for (const m of this.own) m.dispose(); }
}
export class Wrecks {
  constructor(root) { this.root = root; this.live = new Map(); this.t = 0; }
  /** ref = the entry of a parked car, or a car of the traffic. u, w = where on that car, d m/s. */
  hit(ref, n, col, u, w, d) { const [hl, hw] = CAR_SIZE[n]; ref.dmg ||= fresh(); const was = JSON.stringify(ref.dmg); hurt(ref.dmg, { k: n, hl, hw }, u, w, d); if (JSON.stringify(ref.dmg) === was) return; const q = this.live.get(ref); if (q) q.new = true; else if (!ref.cop) this.make(ref, n, col); }
  make(ref, n, col) { const P = parts(n); if (!P) return null; if (this.live.size >= MOST) { const [k] = this.live.keys(); this.off(k); } const b = new Body(this.root, n, col, P); b.shell.harm(ref.dmg); this.live.set(ref, { b, new: false, t: 0 }); ref.wreck = true; return b; }
  off(ref) { const q = this.live.get(ref); if (!q) return; q.b.drop(); this.live.delete(ref); ref.wreck = false; }
  /** Every frame. life = CityLife, x, z = you. */
  update(dt, life, x, z) {
    for (const [ref, q] of this.live) { if (ref === this.ride) continue; const car = !Array.isArray(ref), px = car ? ref.x : ref[0], pz = car ? ref.z : ref[2]; if (Math.hypot(px - x, pz - z) > SEE + 25 || car && !life.cars.includes(ref)) { this.off(ref); continue; } if (q.new && (q.t -= dt) <= 0) { q.new = false; q.t = 0.3; q.b.shell.harm(ref.dmg); } q.b.at(car ? [ref.x, ref.y || 0, ref.z, -ref.a] : ref, ref.rot); }
    if ((this.t -= dt) > 0) return; this.t = 1.1; for (const [t] of life.lists) if (t.d < 170) for (const q of t.parked || []) if (q.dmg && !q.own && !q.wreck && !this.live.has(q) && !whole(q.dmg) && Math.hypot(q[0] - x, q[2] - z) < SEE) this.make(q, q[6], q[5]);
  }
  /** The car of the street that you drive: ref = { dmg }. Drawn here as soon as there is something to see. → true when it is */
  mine(ref, n, col, pose, rot, see) { let q = this.live.get(ref); if (!q) { if (whole(ref.dmg)) return false; this.ride = ref; if (!this.make(ref, n, col)) return false; q = this.live.get(ref); } if (ref.new) { ref.new = false; q.b.shell.harm(ref.dmg); } q.b.g.visible = see; q.b.at(pose, rot); return true; }
  done(ref) { this.off(ref); this.ride = null; this.t = 0; }
}
