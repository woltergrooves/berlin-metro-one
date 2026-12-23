// Berlin Life — gruenau/crew: rowing boats and the people in them. Everything is worked out from one number per boat, the phase of the stroke: 0 … 1 the blades pull through the water, 1 … 2 the slide rolls
// forward again. Eights and singles together are six draw calls. Boats: local +z = bow, y = 0 the water. People sit with their back to the bow, the cox looks ahead.
import { THREE, M, Skin, clamp, mix, smooth, rnd } from './lib.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), ONE = V(1, 1, 1);
export const SEATS = Array.from({ length: 8 }, (_, k) => -5.2 + k * 1.36), COX = -6.95, LEN8 = 8.8, LEN1 = 4.1;
/** A shell: half length L, half width W. Round below, decks at both ends, the open part dark. Coloured white where the club colour goes. */
function shell(L, W, open) {
  const N = 26, k = new Skin(), P = []; for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, w = W * Math.pow(Math.max(0, 1 - Math.abs(t) ** 2.4), 0.75) + 0.012, d = 0.17 * Math.pow(Math.max(0, 1 - Math.abs(t) ** 4), 0.6), y = 0.24 + Math.abs(t) ** 6 * 0.05; P.push([[-w, y], [-w * 0.86, 0.1 - d * 0.3], [-w * 0.45, 0.02 - d], [w * 0.45, 0.02 - d], [w * 0.86, 0.1 - d * 0.3], [w, y], [0, y + 0.05]].map(q => [q[0], q[1], t * L])); }
  for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1], z = (a[0][2] + b[0][2]) / 2, mid = z > open[0] && z < open[1]; for (let j = 0; j < 5; j++) k.quad(a[j], a[j + 1], b[j + 1], b[j], j === 0 || j === 4 ? '#ffffff' : '#d9dcdc'); if (mid) { const c = '#3a3d3e'; k.quad([a[5][0], 0.12, a[5][2]], [a[0][0], 0.12, a[0][2]], [b[0][0], 0.12, b[0][2]], [b[5][0], 0.12, b[5][2]], c); for (const [m, s] of [[0, 1], [5, -1]]) k.quad(a[m], [a[m][0] + s * 0.03, a[m][1] + 0.015, a[m][2]], [b[m][0] + s * 0.03, b[m][1] + 0.015, b[m][2]], b[m], '#f4f4f0').quad([a[m][0] + s * 0.03, a[m][1], a[m][2]], [a[m][0] + s * 0.03, 0.12, a[m][2]], [b[m][0] + s * 0.03, 0.12, b[m][2]], [b[m][0] + s * 0.03, b[m][1], b[m][2]], '#5a5e60'); } else k.quad(a[6], a[0], b[0], b[6], '#f3f3ef').quad(a[5], a[6], b[6], b[5], '#f3f3ef'); }
  k.ball('#f7f7f4', 0.03, 0, 0.27, L + 0.02, 8); return k;
}
const slide = (k, z) => { k.box('#2b2e30', 0.03, 0.03, 0.75, -0.11, 0.24, z).box('#2b2e30', 0.03, 0.03, 0.75, 0.11, 0.24, z).box('#c9ccce', 0.3, 0.26, 0.03, 0, 0.1, z - 0.78); for (const s of [-1, 1]) k.box('#1d1f22', 0.09, 0.05, 0.24, s * 0.08, 0.2, z - 0.7); };
/** The outrigger to the pin. */
const rig = (k, s, z, x = 0.84) => { const p = [s * x, 0.4, z - 0.3]; for (const q of [-0.62, -0.05]) k.bar('#b9bdc0', [s * 0.2, 0.26, z + q], p, 0.025); k.bar('#b9bdc0', [s * 0.24, 0.12, z - 0.3], p, 0.02).box('#2b2e30', 0.05, 0.1, 0.05, p[0], 0.4, p[2]); };
const side8 = k => (k % 2 ? 1 : -1);
/** x = pin, inboard, outboard for sweep and sculls. */
const OAR = { 8: [0.84, 1.12, 2.62], 1: [0.8, 0.87, 2.0] };

export const CLUBS = [['RG Regattastraße', '#1f6f78', '#f2c14a'], ['Achter Kladow 07', '#a8322d', '#f4f2ea'], ['Uni-Achter', '#23407c', '#e8e4da'], ['RV Krumme Bucht', '#3f7a3c', '#f4f2ea'], ['Alte Herren Schmöckwitz', '#5b3a63', '#e0a33a'], ['Ruderinnen Oberspree', '#d0672a', '#20262b']];
const SKIN = ['#e6bd9d', '#d3a27e', '#f0cbb0', '#b27f5a', '#8a5a3c', '#e9c4a6', '#dcae8c', '#c4926c'];

export class Fleet {
  constructor(root, max = 6) {
    this.root = root; const m = M.plain(), R = max * 9, add = (geo, n, name) => { const q = new THREE.InstancedMesh(geo, m, n); q.name = 'Gruenau_' + name; q.frustumCulled = false; q.castShadow = true; q.receiveShadow = true; q.count = 0; root.add(q); return q; }, geo = k => k.mesh(m).geometry;
    const h8 = shell(LEN8, 0.29, [-7.4, 5.0]), h1 = shell(LEN1, 0.15, [-1.2, 0.7]); SEATS.forEach((z, k) => { slide(h8, z); rig(h8, side8(k), z); }); h8.box('#2b2e30', 0.34, 0.24, 0.06, 0, 0.12, COX - 0.2); slide(h1, 0); rig(h1, 1, 0, 0.8); rig(h1, -1, 0, 0.8);
    const t = new Skin(); t.lathe('#ffffff', [[0.02, -0.02], [0.13, 0], [0.145, 0.16], [0.175, 0.4], [0.16, 0.52], [0.07, 0.575], [0.001, 0.58]], 0, 0, 0, 10); const hd = new Skin(); hd.cyl('#ffffff', 0.045, 0.045, 0.12, 0, -0.06, 0, 8).ball('#ffffff', 0.105, 0, 0.13, 0, 10); hd.add(new THREE.SphereGeometry(0.113, 12, 6, 0, Math.PI * 2, 0, 1.5).rotateX(0.5), '#4a3626', 0, 0.142, 0.014).ball('#ffffff', 0.02, 0, 0.115, -0.104, 6); for (const e of [-1, 1]) hd.ball('#2a2320', 0.011, e * 0.036, 0.14, -0.096, 6).ball('#e0a890', 0.022, e * 0.1, 0.125, 0.005, 6); hd.box('#a86a58', 0.045, 0.008, 0.01, 0, 0.076, -0.09);
    const oar = L => { const k = new Skin(), [, a, b] = OAR[L]; k.cyl('#20262b', 0.022, 0.022, a + b - 0.45, 0, 0, 0, 6).cyl('#c08a4c', 0.026, 0.026, 0.4, 0, -0.02, 0, 6); k.box('#ffffff', L > 1 ? 0.25 : 0.21, L > 1 ? 0.55 : 0.46, 0.012, 0.02, a + b - 0.5, 0); return geo(k).translate(0, -a, 0); };
    this.h8 = add(geo(h8), max, 'Eight'); this.h1 = add(geo(h1), max, 'Single'); this.torso = add(geo(t), R, 'Torso'); this.head = add(geo(hd), R, 'Head'); const lg = new Skin(); lg.cyl('#ffffff', 0.5, 0.42, 1, 0, -0.5, 0, 7); this.limb = add(geo(lg), R * 8, 'Limb'); this.o8 = add(oar(8), max * 8, 'Oar'); this.o1 = add(oar(1), max * 2, 'Scull'); this.all = [this.h8, this.h1, this.torso, this.head, this.limb, this.o8, this.o1];
    this.B = new THREE.Matrix4(); this.X = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.q2 = new THREE.Quaternion(); this.c = new THREE.Color(); this.e = new THREE.Euler(0, 0, 0, 'YXZ');
  }
  put(m, p, q, s, col) { const i = m.count++; m.setMatrixAt(i, this.X.compose(p, q, s).premultiply(this.B)); m.setColorAt(i, this.c.set(col)); }
  /** A bar from a to b, t thick. */
  bone(a, b, t, col) { const d = V().subVectors(b, a), l = d.length() || 1; this.put(this.limb, V().addVectors(a, b).multiplyScalar(0.5), this.q.setFromUnitVectors(UP, d.divideScalar(l)), V(t, l, t), col); }
  /** Two bars with a joint that bends towards `dir`. */
  joint(a, b, l, dir, t0, t1, c0, c1) { const d = V().subVectors(b, a), n = d.length(), h = Math.sqrt(Math.max(0, l * l - n * n / 4)), k = V().addVectors(a, b).multiplyScalar(0.5); d.normalize(); const p = dir.clone().addScaledVector(d, -dir.dot(d)).normalize(); k.addScaledVector(p, h); this.bone(a, k, t0, c0); this.bone(k, b, t1, c1); }
  /** L = [{ n: 8 | 1, x, z, y, yaw, roll, ph (0 … 2), col, blade, skip (this seat is you), lean, seed, tired }] */
  draw(L) {
    for (const m of this.all) m.count = 0; for (const b of L) this.boat(b); for (const m of this.all) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.visible = m.count > 0; }
  }
  boat(b) {
    this.B.compose(V(b.x, b.y ?? 0.02, b.z), new THREE.Quaternion().setFromEuler(this.e.set(b.pitch || 0, b.yaw, b.roll || 0)), ONE); this.put(b.n === 8 ? this.h8 : this.h1, V(), this.q2.identity(), ONE, b.col); const Z = b.n === 8 ? SEATS : [0];
    for (let k = 0; k < Z.length; k++) this.rower(b, k, Z[k]); if (b.n === 8 && b.skip !== 'cox') { const h = V(0, 0.18, COX), s = b.seed || 1; this.q2.setFromEuler(new THREE.Euler(0.12, 0, 0)); this.put(this.torso, h, this.q2, V(0.92, 0.86, 0.92), b.col); this.put(this.head, V(0, 0.73, COX + 0.07), this.q2.setFromEuler(new THREE.Euler(0, Math.PI, 0)), ONE, SKIN[s % 8]); for (const e of [-1, 1]) { this.joint(V(e * 0.09, 0.22, COX), V(e * 0.1, 0.2, COX + 0.62), 0.4, UP, 0.12, 0.085, '#20262b', '#20262b'); this.joint(V(e * 0.17, 0.62, COX), V(e * 0.2, 0.34, COX + 0.2), 0.24, V(e, -0.4, -0.4), 0.075, 0.06, b.col, SKIN[s % 8]); } }
  }
  rower(b, i, z0) {
    // everybody is a hair late or early, and more so when they do not listen
    const n = b.n, w = ((b.ph || 0) + (rnd(i, b.seed || 1) - 0.5) * (0.03 + (b.ragged || 0) * 0.16) + 2) % 2, q = pull(w), skin = SKIN[(i * 3 + (b.seed || 1)) % 8], dz = z0 + mix(-0.34, 0.16, q.leg), be = mix(0.5, -0.36, q.back), hip = V(0, 0.33, dz), me = b.skip === i, sh = V(0, 0.33 + 0.5 * Math.cos(be), dz - 0.5 * Math.sin(be)), hands = [], O = OAR[n], a = mix(0.98, -0.6, q.arc), ty = q.wet ? -0.168 : -0.075 + (b.lift || 0), sides = n === 8 ? [side8(i)] : [-1, 1];
    for (const s of sides) {
      const pin = V(s * O[0], 0.44, z0 - 0.3), c = Math.cos(a), si = Math.sin(a), dir = V(s * c, ty * (n === 8 ? 1 : 1.25), si).normalize(); this.q.setFromUnitVectors(UP, dir); this.q2.setFromAxisAngle(UP, (s > 0 ? -a : a) + (q.wet ? 0 : 1.45 * q.feather)); this.put(n === 8 ? this.o8 : this.o1, pin, this.q.multiply(this.q2), ONE, b.blade || '#f4f2ea'); const end = r => pin.clone().addScaledVector(dir, -r); if (n === 8) hands.push([-s, end(O[1] - 0.03)], [s, end(O[1] - 0.4)]); else hands.push([s, end(O[1] - 0.04)]);
    }
    if (me) { for (const [e, h] of hands) this.bone(h.clone().add(V(e * 0.05, 0.02, 0.06)), V(e * 0.3, 0.62, dz + 0.1), 0.075, skin); for (const e of [-1, 1]) this.joint(V(e * 0.09, 0.3, dz), V(e * 0.085, 0.24, z0 - 0.72), 0.46, UP, 0.15, 0.1, '#20262b', skin); return; }
    this.q2.setFromEuler(new THREE.Euler(-be, 0, 0)); this.put(this.torso, hip, this.q2, ONE, b.col); this.q2.setFromEuler(new THREE.Euler(-be * 0.45, 0, 0)); this.put(this.head, sh.clone().add(V(0, 0.12, -Math.sin(be) * 0.08)), this.q2, ONE, skin);
    for (const [e, h] of hands) this.joint(V(e * 0.17, sh.y - 0.03, sh.z), h, 0.31, V(e, -0.7, 0.5), 0.085, 0.065, b.col, skin); for (const e of [-1, 1]) this.joint(V(e * 0.085, 0.3, dz), V(e * 0.085, 0.24, z0 - 0.72), 0.46, UP, 0.15, 0.1, '#20262b', skin);
  }
  drop() { for (const m of this.all) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } }
}
/** Legs, then back, then arms, and in the other order forward again. */
export function pull(w) { if (w < 1) { const leg = smooth(clamp(w / 0.72)), back = smooth(clamp((w - 0.3) / 0.5)), arm = smooth(clamp((w - 0.6) / 0.4)); return { leg, back, arc: leg * 0.55 + back * 0.25 + arm * 0.2, wet: w > 0.02 && w < 0.96, feather: 0 }; } const r = w - 1, leg = 1 - smooth(clamp((r - 0.28) / 0.72)), back = 1 - smooth(clamp((r - 0.12) / 0.34)), arm = 1 - smooth(clamp(r / 0.26)); return { leg, back, arc: leg * 0.55 + back * 0.25 + arm * 0.2, wet: false, feather: r < 0.08 ? r / 0.08 : r > 0.78 ? Math.max(0, 1 - (r - 0.78) / 0.14) : 1 }; }

/** Soft at both edges. */
const ring = () => { const g = new THREE.RingGeometry(0.5, 1, 18, 3), n = g.attributes.position.count, a = new Float32Array(n * 3), p = g.attributes.position; for (let i = 0; i < n; i++) { const v = Math.max(0, 1 - Math.abs(Math.hypot(p.getX(i), p.getY(i)) - 0.76) / 0.2); a.fill(v, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.rotateX(-Math.PI / 2); };
/** The whirls that every blade leaves behind. They tell a rower more about the last stroke than any coach. */
export class Whirls {
  constructor(root, max = 220) { const g = ring(), m = new THREE.MeshBasicMaterial({ name: 'Gruenau_whirl', color: '#ffffff', vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); m.userData.outdoor = true; this.m = new THREE.InstancedMesh(g, m, max); this.m.frustumCulled = false; this.m.count = 0; this.m.renderOrder = 3; root.add(this.m); this.L = []; this.max = max; this.X = new THREE.Matrix4(); this.c = new THREE.Color(); }
  add(x, z, v = 1) { this.L.push([x, z, 0, v]); if (this.L.length > this.max) this.L.shift(); }
  /** One stroke of a boat: a whirl at every blade. */
  stroke(b, v = 1) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw), Z = b.n === 8 ? SEATS : [0, 0], r = b.n === 8 ? 3.05 : 2.6; Z.forEach((z, i) => { const e = b.n === 8 ? side8(i) : i ? 1 : -1, X = e * r, D = z - 0.9; this.add(b.x + X * c + D * s, b.z - X * s + D * c, v); }); }
  update(dt, light = 1) { const L = this.L; for (const p of L) p[2] += dt; while (L.length && L[0][2] > 7) L.shift(); L.forEach((p, i) => { const k = p[2] / 7, r = 0.12 + 0.62 * Math.sqrt(k) * (0.7 + 0.3 * p[3]); this.m.setMatrixAt(i, this.X.makeScale(r, 1, r).setPosition(p[0], 0.06, p[1])); this.m.setColorAt(i, this.c.setScalar(0.34 * (1 - k) * p[3] * light)); }); this.m.count = L.length; this.m.visible = L.length > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
  drop() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.m.dispose(); }
}
