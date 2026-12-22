// Berlin Life — StillCrowd (23 Dec 2026): many people at once — a Christmas market, karaoke in the Mauerpark, a full stand, a dance floor.
// The people of People.js, frozen in a pose and drawn by the hundred; they sway, bob or dance in the vertex shader, everybody at their own moment.
// For the ones you talk to there is Crowd.js. One draw call per figure and pose.
//   const c = new StillCrowd(group, { max: 200 }); c.set([[x, y, z, yaw, 'sit' | 'talk' | 'stand' | 'phone' | 'dance' | 'floor', seed], …]); c.update(dt, night)
import * as THREE from 'three';
import { People } from './People.js';

const KINDS = ['m_parka', 'f_sweater', 'm_hoodie', 'f_long', 'm_shirt', 'f_stripe', 'f_office', 'm_old', 'f_old', 'm_club', 'f_club', 'm_suit'], POSE = { stand: {}, talk: { talk: true }, phone: { phone: true }, sit: { sit: true, seat: 0.45 }, floor: { sit: true, seat: 0.1 }, dance: { talk: true, speed: 0.9 } }, baked = new Map(), T = { value: 0 }, BEAT = { value: 0 };
function shape(kind, pose) {
  const k = kind + pose; if (baked.has(k)) return baked.get(k); const q = People.bake(kind, POSE[pose], kind.length * 31 + pose.length * 7 + KINDS.indexOf(kind) * 5); if (!q) return null; const m = q.material.clone(); m.name = 'Person'; m.userData = { people: true }; const own = q.material.onBeforeCompile;
  m.onBeforeCompile = s => { own(s); Object.assign(s.uniforms, { scT: T, scB: BEAT }); s.vertexShader = 'uniform float scT, scB;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    { float ph = fract(sin(dot(instanceMatrix[3].xz, vec2(12.99, 78.23))) * 43758.5) * 6.28, up = max(position.y - .25, 0.); ${pose === 'dance' ? 'float b = scB * 3.1416 + ph * .15; transformed.x += sin(b) * up * .11 + sin(scT * .7 + ph) * .05; transformed.z += cos(b * .5 + ph) * up * .06; transformed.y += abs(sin(b)) * .07 * step(.2, position.y);' : 'transformed.x += sin(scT * (.7 + .1 * ph) + ph) * up * .022; transformed.z += sin(scT * .53 + ph * 2.) * up * .018;'} }
    #endif`); }; m.customProgramCacheKey = () => 'still-' + (pose === 'dance'); const o = { geometry: q.geometry, material: m }; baked.set(k, o); return o;
}
export class StillCrowd {
  constructor(group, { max = 240, kinds = KINDS, shadow = true } = {}) { Object.assign(this, { group, max, kinds, shadow, L: [], pools: new Map(), dirty: false }); void People.preload(kinds); }
  /** The same list again costs nothing. */
  set(L) { if (L === this.L) return; this.L = L; this.dirty = true; }
  update(dt, beat = null) {
    if (this.stamp !== StillCrowd.frame) T.value = performance.now() / 1000; if (beat !== null) BEAT.value = beat; if (!this.dirty) return; const B = new Map(); let miss = false;
    for (const q of this.L.slice(0, this.max)) { const k = this.kinds[Math.abs(q[5] | 0) % this.kinds.length], id = k + '|' + q[4]; if (!B.has(id)) { const s = shape(k, q[4]); if (!s) { miss = true; continue; } B.set(id, [s, []]); } B.get(id)[1].push(q); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color(); for (const [id, m] of this.pools) if (!B.has(id)) { m.count = 0; m.visible = false; }
    for (const [id, [s, l]] of B) { let m = this.pools.get(id); if (!m || m.instanceMatrix.count < l.length) { m?.removeFromParent(); m?.dispose(); m = new THREE.InstancedMesh(s.geometry, s.material, Math.ceil(l.length * 1.3) + 4); m.name = 'StillCrowd'; m.frustumCulled = false; m.castShadow = this.shadow; m.receiveShadow = true; this.group.add(m); this.pools.set(id, m); } l.forEach((q, i) => { const r = Math.abs(Math.sin(q[5] * 12.9)) % 1, z = 0.95 + r * 0.1; m.setMatrixAt(i, M.compose(P.set(q[0], q[1], q[2]), Q.setFromAxisAngle(Y, q[3]), S.setScalar(z * (q[6] || 1)))); m.setColorAt(i, C.setScalar(0.8 + r * 0.4)); }); m.count = l.length; m.visible = l.length > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    this.dirty = miss;
  }
  clear() { this.set([]); }
  dispose() { for (const m of this.pools.values()) { m.removeFromParent(); m.dispose(); } this.pools.clear(); this.L = []; }
}
