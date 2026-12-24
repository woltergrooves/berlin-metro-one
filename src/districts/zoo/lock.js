// Berlin Life — zoo/lock: the lower lock on the Landwehrkanal at work (April to October). Four turns of the crank: lower gates open, lower gates shut, water in, upper gates open.
import { THREE, Build, M, PI, mix, clamp, smooth, toCity } from './lib.js';
import { Walker } from '../../people/Crowd.js';
import { LOCK } from './map.js';

export const CRANK = toCity(LOCK, 1, 7.6);
const WORK = [['⚙️ Open the lower gates', 13], ['⚙️ Shut them again', 5], ['⚙️ Let the water in', 14], ['⚙️ Open the upper gates', 17]], RISE = 0.3, LOW = 0.02;
export class Lock {
  constructor(ctx, root, title) {
    Object.assign(this, { ctx, title, n: 0, t: 0, run: false }); const g = this.g = new THREE.Group(); g.position.set(LOCK.x, 0, LOCK.z); g.rotation.y = LOCK.yaw; root.add(g); this.leaf = [];
    for (const x of [-30, 30]) for (const s of [-1, 1]) { const k = new Build(), o = new THREE.Group(); k.box('#3d4d45', 5.75, 0.62, 0.3, 2.87, 0, 0).box('#6b5a40', 5.9, 0.08, 0.7, 2.9, 0.6, 0).box('#c9b23a', 5.6, 0.05, 0.05, 2.85, 1.5, 0.3); for (let i = 0; i < 5; i++) k.box('#c9b23a', 0.05, 0.85, 0.05, 0.2 + i * 1.33, 0.66, 0.3); o.add(k.mesh(M.stone())); o.position.set(x, 0, s * 5.2); o.userData = { s, up: x > 0 }; g.add(o); this.leaf.push(o); }
    const wm = this.wm = new THREE.MeshStandardMaterial({ name: 'Zoo_Lock', color: '#2b4a4a', roughness: 0.12, metalness: 0.15 }); wm.userData.outdoor = true; this.water = new THREE.Mesh(new THREE.PlaneGeometry(60, 10.2).rotateX(-PI / 2), wm); this.water.receiveShadow = true; g.add(this.water);
    const k = new Build(), b = this.boat = new THREE.Group(); const hull = (w, e) => [[-e, -w], [4.3 + e, -w], [5.6 + e, -w * 0.55], [6.5 + e * 1.4, 0], [5.6 + e, w * 0.55], [4.3 + e, w], [-e, w]]; k.slab('#efe9dc', hull(1.18, 0), 0.6).slab('#a5352a', hull(1.25, 0.06), 0.1, 0.6).slab('#8a6640', hull(1.02, -0.18), 0.03, 0.7).box('#8a6640', 0.5, 0.3, 1.8, 0.9, 0.72, 0).box('#dfe6e6', 0.06, 0.6, 1.9, 3.6, 0.75, 0).box('#2a2f30', 0.35, 0.8, 0.4, -0.3, 0.3, 0); b.add(k.mesh(M.plain())); g.add(b); this.man = new Walker(b, { x: 1, y: 0.7, z: 0, yaw: PI / 2, kind: 'm_old', seed: 8861 }); this.man.sit = true; this.man.seat = 0.32; this.place();
  }
  get works() { const m = this.ctx.season.month, h = this.ctx.hour; return m > 3 && m < 11 && h >= 8 && h < 20; }
  text() { const s = this.ctx.save; if (this.ctx.season.month < 4 || this.ctx.season.month > 10) return ['⚙️ The lock sleeps until April', () => this.title('Unterschleuse', 'The crank is wrapped in a potato sack. A duck uses the chamber as a hall.')]; if (!this.works) return ['⚙️ The lock · from 8 to 20', () => this.title('Unterschleuse', 'The keeper’s chair stands upside down on the table.')]; if (this.run) return ['…', null]; if (s.lock === this.ctx.clock.dayNumber) return ['⚙️ Look at the lock', () => this.title('Unterschleuse', 'Two pairs of gates and patience. This is how every boat gets from the Spree up to Kreuzberg and down again.')]; return [WORK[this.n][0], () => { if (this.run) return; this.run = true; this.t = 0; if (!this.n) this.title('The keeper hands you the crank', '“Forty-two turns to a gate. The gentleman in the boat has time. He says so every week.”'); }]; }
  place() {
    const { n } = this, u = this.run ? clamp(this.t / WORK[n][1]) : 0, open = u * WORK[n][1] / 5, lower = n === 0 ? smooth(open) : n === 1 ? 1 - smooth(u) : 0, upper = n === 3 ? smooth(open) : 0, lvl = n < 2 ? LOW : n === 2 ? mix(LOW, RISE, smooth(u)) : RISE; for (const o of this.leaf) o.rotation.y = o.userData.s * mix(PI / 2 - 0.441, 0.04, o.userData.up ? upper : lower);
    this.water.position.y = lvl; this.water.visible = lvl > LOW + 0.005; const x = n === 0 ? mix(-52, -6, smooth((u * 13 - 4) / 9)) : n < 3 ? -6 : mix(-6, 62, smooth((u * 17 - 4) / 13)), away = this.ctx.save.lock === this.ctx.clock.dayNumber && !this.run; this.boat.position.set(x, lvl - 0.02 + Math.sin((this.T || 0) * 1.3) * 0.012, 0.4); this.boat.visible = this.works && !away;
  }
  update(dt, eye) {
    this.T = (this.T || 0) + dt; if (this.run && (this.t += dt) >= WORK[this.n][1]) { this.run = false; this.t = 0; if (this.n < 3) { this.n++; const l = ['“In. Now shut the door, there is a draught.”', '“Now the little wheel, not the big one. Water is in no hurry either.”', '“Up he goes. My grandson asks where the lift is. That is the lift.”'][this.n - 1]; this.title('The lock keeper', l); } else { this.n = 0; this.ctx.save.lock = this.ctx.clock.dayNumber; this.ctx.store(); this.ctx.time(20); this.ctx.earn(200, 'A coin at the lock'); this.ctx.rep(1, 'You lifted a boat with one hand'); this.title('Through', 'The man in the boat touches his cap and throws a two euro coin on the quay. He has practised that throw for years.'); } }
    this.place(); if (this.boat.visible) { this.g.updateMatrixWorld(); const e = this.boat.worldToLocal(eye.clone().applyMatrix4(this.g.parent.matrixWorld)); this.man.update(dt, e, 70); } else this.man.drop();
  }
  dispose() { this.man.drop(); this.wm.dispose(); this.g.traverse(o => o.geometry?.dispose()); this.g.removeFromParent(); }
}
