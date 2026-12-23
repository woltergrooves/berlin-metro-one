// Berlin Life — kulturforum/c_folk: many people outside for few triangles. Up to five round you are real figures (StillCrowd), everybody further away than 24 metres is a small shape of about a hundred triangles.
// So a list has to be spread out: whoever stands too close to too many others is left out while you are there.
import { Build, M, THREE } from '../kit.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { rnd } from './lib.js';

const REAL = 5, NEAR = 24, COAT = ['#2b2d33', '#5b3b3a', '#2f3f4a', '#8a7a5a', '#a8493a', '#d8cfb8', '#44503a', '#3a4a66'];
function shapes(floor) {
  const y = floor ? 0.1 : 0.82, a = new Build(), b = new Build(); a.add(new THREE.CylinderGeometry(0.17, 0.15, 0.6, 7, 1, true).scale(1, 1, 0.7), '#ffffff', 0, y + 0.3, 0); for (const s of [-1, 1]) { a.add(new THREE.BoxGeometry(0.08, 0.56, 0.09).rotateX(-0.3), '#dddddd', s * 0.2, y + 0.3, 0.05); if (floor) b.box('#2a2d36', 0.13, 0.13, 0.8, s * 0.09, 0.02, 0.38); else b.box('#2a2d36', 0.13, 0.84, 0.14, s * 0.085, 0, 0); }
  b.add(new THREE.SphereGeometry(0.105, 7, 5).scale(1, 1.18, 1), '#d9ab8a', 0, y + 0.76, 0.01).add(new THREE.SphereGeometry(0.115, 7, 3, 0, 7, 0, 1.5), '#4a382b', 0, y + 0.785, -0.015); return [a, b].map(k => k.mesh(M.plain()).geometry);
}
export class Folk {
  constructor(root, max = 50) { this.root = root; this.max = max; this.L = []; this.t = 0; this.sets = null; this.near = new StillCrowd(root, { max: REAL }); this.key = ''; }
  make() { this.sets = [false, true].map(f => shapes(f).map(g => { const m = new THREE.InstancedMesh(g, M.plain(), this.max); m.frustumCulled = false; m.count = 0; m.castShadow = true; m.visible = false; this.root.add(m); return m; })); }
  /** Same list as StillCrowd: [x, y, z, yaw, pose, seed]. */
  set(L) { this.L = L.slice(0, this.max); this.key = ''; this.t = 0; }
  update(dt, x, z) {
    this.near.update(dt); if ((this.t -= dt) > 0) return; this.t = 0.5; if (!this.L.length) { if (this.sets) for (const m of this.sets.flat()) m.visible = false; this.near.clear(); return; }
    const all = this.L.map((q, i) => [Math.hypot(q[0] - x, q[2] - z), i]).filter(q => q[0] < NEAR).sort((a, b) => a[0] - b[0]).map(q => q[1]), by = all.slice(0, REAL).sort((a, b) => a - b), key = by.join() + '|' + all.slice(REAL).sort().join() + '|' + this.L.length; if (key === this.key) return; this.key = key; if (!this.sets) this.make();
    this.near.set(by.map(i => this.L[i])); const T = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), n = [0, 0];
    this.L.forEach((q, i) => { if (all.includes(i)) return; const f = q[4] === 'floor' ? 1 : 0, j = n[f]++; T.compose(P.set(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), S.setScalar(0.95 + rnd(q[5]) * 0.1)); for (const m of this.sets[f]) m.setMatrixAt(j, T); this.sets[f][0].setColorAt(j, C.set(COAT[Math.abs(q[5]) % 8])); });
    this.sets.forEach((s, f) => { for (const m of s) { m.count = n[f]; m.visible = n[f] > 0; m.instanceMatrix.needsUpdate = true; } if (s[0].instanceColor) s[0].instanceColor.needsUpdate = true; });
  }
  dispose() { this.near.dispose(); if (this.sets) for (const m of this.sets.flat()) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.sets = null; this.L = []; }
}
