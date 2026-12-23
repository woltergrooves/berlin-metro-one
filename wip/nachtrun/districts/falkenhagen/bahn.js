// Berlin Life — falkenhagen/bahn: the Bötzowbahn, a single track past the houses to the yard at the Johannesstift, today for freight. By the clock of the game a train of the works railway comes at ten past
// and at twenty to, on weekdays from six to eight in the evening, on Saturdays till two. How many wagons follows from day and hour. At the foot crossing by the park you can guess and then count.
import { Skin, plates, rigid, along, near, rnd, Snd, M, THREE, PI, clamp } from './lib.js';
import { RAIL } from './data.js';

export const CROSS = [-16195.6, -3150.2], WAY = along(RAIL.map(p => [...p])); const LEN = 13.6, SLOTS = [10, 40], COL = ['#6f7a6a', '#8a4a34', '#5f6f7a', '#7a6a4a'];
/** Where along the line the crossing lies. */
const MID = (() => { let b = 0, d = 1e9; for (let s = 0; s < WAY.L; s += 2) { const p = WAY.at(s), q = Math.hypot(p.x + 16199, p.z + 3150); if (q < d) { d = q; b = s; } } return b; })();
export const runs = (wd, h) => wd < 5 && h >= 6 && h < 20 || wd === 5 && h >= 7 && h < 14;
export const wagons = (day, slot) => 6 + Math.floor(rnd(day % 997, slot, 11) * 9);
export const next = (minute, wd) => { for (let q = 0; q < 200; q++) { const m = Math.ceil(minute) + q; if (SLOTS.includes(m % 60) && runs(wd, (m % 1440) / 60)) return q; } return null; };
function sign(g) { const [ox, oz] = CROSS, k = new Skin(ox, oz); for (const [x, z, y] of [[2.2, 1.9, -1.2], [-6.6, -2.4, 1.95]]) { k.at(x, 0, z, y); k.box('#8f9496', 0.09, 2.9, 0.09, 0, 0, 0); for (const s of [-1, 1]) { k.bar('#f3f1ea', [-0.62, 2.45 - s * 0.3, 0.07], [0.62, 2.45 + s * 0.3, 0.07], 0.17, 0.03).bar('#c8372c', [0.38, 2.45 + s * 0.185, 0.085], [0.62, 2.45 + s * 0.3, 0.085], 0.17, 0.03).bar('#c8372c', [-0.62, 2.45 - s * 0.3, 0.085], [-0.38, 2.45 - s * 0.185, 0.085], 0.17, 0.03); } k.at(); } g.add(k.mesh(M.plain()), plates([{ t: 'BÖTZOWBAHN\nGüterzüge :10 und :40\nRadfahrer absteigen', w: 0.9, h: 0.5, x: 2.2 + Math.sin(-1.2) * 0.12, y: 1.5, z: 1.9 + Math.cos(-1.2) * 0.12, yaw: -1.2, bg: '#e9dfb8', col: '#2b2f2c', res: 190 }])); }
export const BAHN_MARK = { n: 'Bötzowbahn', x: CROSS[0], z: CROSS[1], yaw: 0, far: 260, near: 9, make: sign };

export class Train {
  constructor(root) { this.root = root; this.on = null; this.last = -1; }
  make() { const e = new Skin(), w = new Skin(); // engine and hopper wagon, length along z
    e.box('#2b2f30', 2.5, 0.5, 13, 0, 0.7, 0).box('#c8542c', 2.7, 1.9, 7.4, 0, 1.2, 2.4).box('#c8542c', 2.9, 3, 2.6, 0, 1.2, -2.8).box('#e9e2cf', 2.92, 0.28, 13, 0, 1.2, 0).box('#c8542c', 2.7, 1.8, 2.2, 0, 1.2, -5.3).box('#26333a', 2.94, 0.85, 1.9, 0, 2.95, -2.8).box('#26333a', 2.2, 0.8, 2.64, 0, 2.95, -2.8).box('#4a4d4c', 2.7, 0.12, 2.9, 0, 4.2, -2.8).box('#f6ecc4', 0.3, 0.3, 0.06, -0.8, 2.4, 6.12).box('#f6ecc4', 0.3, 0.3, 0.06, 0.8, 2.4, 6.12); for (const z of [-5, -3.4, 3.4, 5]) for (const x of [-0.75, 0.75]) e.add(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 14).rotateZ(PI / 2), '#3a3c3b', x, 0.62, z);
    w.box('#5a5d5a', 2.4, 0.3, 12.6, 0, 0.95, 0); const P = [[-1.45, 3.7], [1.45, 3.7], [1.45, 2.3], [0.7, 1.25], [-0.7, 1.25], [-1.45, 2.3]].reverse(); w.prism('#ffffff', P, 11.4, 0, 0, -5.7); w.box('#cfcabb', 2.6, 0.18, 10.8, 0, 3.62, 0); for (let i = 0; i < 7; i++) for (const s of [-1.48, 1.48]) w.box('#dcdad2', 0.07, 1.4, 0.12, s, 2.3, -5.1 + i * 1.7); for (const z of [-4.9, -3.2, 3.2, 4.9]) for (const x of [-0.75, 0.75]) w.add(new THREE.CylinderGeometry(0.46, 0.46, 0.13, 12).rotateZ(PI / 2), '#4a4a47', x, 0.6, z); this.e = e.mesh(M.plain()); const m = w.mesh(rigid('plain')); this.w = new THREE.InstancedMesh(m.geometry, m.material, 16); this.w.frustumCulled = false; this.w.castShadow = true; for (let i = 0; i < 16; i++) this.w.setColorAt(i, new THREE.Color(COL[Math.floor(rnd(i, 8) * 4)])); this.X = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.U = new THREE.Vector3(0, 1, 0); this.one = new THREE.Vector3(1, 1, 1); }
  start(day, slot) { if (!this.e) this.make(); this.on = { n: wagons(day, slot), t: 0, dir: Math.floor(slot / 30) % 2 ? 1 : -1, k: 0, slot }; this.root.add(this.e, this.w); this.w.count = this.on.n; }
  /** → true while a train is near the crossing. */
  update(dt, x, z, minute, wd, day) {
    const m = Math.floor(minute), slot = SLOTS.includes(m % 60) && runs(wd, minute / 60) ? m : -1; if (slot >= 0 && slot !== this.last && !this.on && near(x, z, CROSS, 420)) { this.last = slot; this.start(day, slot); } else if (slot < 0) this.last = -1; const T = this.on; if (!T) return false; T.t += dt; const s0 = MID - T.dir * (260 - T.t * 8.6), d = Math.hypot(x - CROSS[0], z - CROSS[1]), v = clamp(1.1 - d / 330, 0, 1);
    const put = (s, m2, i) => { const p = WAY.at(clamp(s, 0, WAY.L)), y = Math.atan2(p.dx * T.dir, p.dz * T.dir); if (i === undefined) { m2.position.set(p.x, 0.12, p.z); m2.rotation.y = y; } else m2.setMatrixAt(i, this.X.compose(this.p.set(p.x, 0.12, p.z), this.q.setFromAxisAngle(this.U, y), this.one)); }; put(s0, this.e); for (let i = 0; i < T.n; i++) put(s0 - T.dir * LEN * (i + 1), this.w, i); this.w.instanceMatrix.needsUpdate = true; if ((T.h = (T.h || 0) - dt) < 0) { T.h = 0.32; Snd.diesel(v * 0.8); } if (!T.horn && T.t > 15) { T.horn = true; Snd.horn(v * 0.7); } const c = Math.floor((T.t * 8.6 - 260) / LEN); if (c > T.k && c <= T.n) { T.k = c; Snd.wagon(v); }
    if (T.t * 8.6 > 520 + T.n * LEN) { this.e.removeFromParent(); this.w.removeFromParent(); this.gone = { n: T.n, slot: T.slot }; this.on = null; } return !!this.on;
  }
  /** Is the crossing itself taken right now? */
  busy() { const T = this.on; if (!T) return false; const a = T.t * 8.6 - 260; return a > -45 && a < (T.n + 1) * LEN + 6; }
  drop() { this.e?.removeFromParent(); this.w?.removeFromParent(); this.on = null; }
}
