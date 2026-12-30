// Berlin Life — life/Pitch: the picture of a small match on half of a real pitch (roadmap 42): two goals, cones, a ball, a board with numbers to turn over, eleven people in shirts. What happens is life/kick.js.
//   new Pitch(root, [x, z, yaw of the long side of the real pitch], { shirts: [ours, theirs], people: [{ k, seed } × 5], short })      draw(dt, kick, eye)      drop()
//   to(x, z) metres in the city → [u, v] on the small pitch      from(u, v) back again      yaw(a) the way you look → the angle of kick.js
import { THREE } from './Talk.js';
import { People } from '../people/People.js';
import { Kit } from '../street/RoomKit.js';
import { BAR, GOAL, LEN, WID } from './kick.js';

const OFF = 23, KIND = ['m_hoodie', 'm_shirt', 'f_sweater', 'm_parka', 'f_stripe', 'm_club'];
export class Pitch {
  constructor(root, [x, z, yaw], o) {
    const c = Math.cos(yaw), n = Math.sin(yaw); this.x = x + OFF * c; this.z = z - OFF * n; this.a = Math.atan2(-c, n); this.c = Math.cos(this.a); this.s = Math.sin(this.a); if (!root) return; this.o = o; const g = (this.g = new THREE.Group()), k = (this.kit = new Kit(g)); g.name = 'LifePitch'; g.position.set(this.x, 0.1, this.z); g.rotation.y = this.a; root.add(g);
    const b = new THREE.Group(), white = k.c('#f2f3ef', 0.5), net = k.c('#c9cfcf', 0.9), wood = k.c('#7d5636', 0.8); g.add(b);
    for (const s of [-1, 1]) { const X = s * LEN; for (const v of [-GOAL, GOAL]) { k.box(white, 0.09, BAR, 0.09, X, BAR / 2, v, b); k.box(net, 0.03, 0.03, 0.9, X + s * 0.45, 0.02, v, b).rotation.y = Math.PI / 2; } k.box(white, 0.09, 0.09, GOAL * 2 + 0.09, X, BAR, 0, b); for (let i = 0; i <= 10; i++) { const q = k.box(net, 0.012, 2.15, 0.012, X + s * 0.42, BAR / 2, -GOAL + i * GOAL / 5, b); q.rotation.z = s * 0.4; } for (let i = 1; i < 6; i++) k.box(net, 0.012, 0.012, GOAL * 2, X + s * i * 0.15, BAR - i * 0.36, 0, b); }
    for (const u of [-LEN, -LEN / 2, 0, LEN / 2, LEN]) for (const v of [-WID, WID]) k.mesh(new THREE.ConeGeometry(0.13, 0.28, 14), k.c('#f0762a', 0.6), u, 0.14, v, b); for (const s of [-1, 1]) k.box(wood, 0.06, 1.7, 0.06, s * 0.75, 0.85, WID + 2.2, b); k.bake(b);
    this.cv = document.createElement('canvas'); this.cv.width = 512; this.cv.height = 256; this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; const m = k.mat({ map: this.tx, roughness: 0.9 }); for (const s of [0, 1]) k.mesh(new THREE.PlaneGeometry(1.7, 0.85), m, 0, 1.55, WID + 2.2 + (s ? 0.03 : -0.03), g).rotation.y = s ? 0 : Math.PI; k.box(wood, 1.8, 0.95, 0.04, 0, 1.55, WID + 2.2, g);
    this.ball = k.mesh(new THREE.IcosahedronGeometry(0.115, 2), k.c('#f4f4ee', 0.5), 0, 0.11, 0, g); this.ball.castShadow = true; this.spot = k.mesh(new THREE.CircleGeometry(0.16, 16).rotateX(-Math.PI / 2), k.mat({ color: '#0c140c', transparent: true, opacity: 0.35, depthWrite: false }, true), 0, 0.02, 0, g);
    const T = o.people || []; this.L = Array.from({ length: 12 }, (_, i) => (i ? { i, k: i < 6 ? T[i - 1].k : KIND[i - 6], seed: i < 6 ? T[i - 1].seed : 9940 + i * 13, shirt: i === 1 ? '#c9b23a' : i === 6 ? '#3a3a40' : o.shirts[i > 5 ? 1 : 0], y: 0, fig: null } : null)).filter(Boolean);
  }
  to(x, z) { const a = x - this.x, b = z - this.z; return [a * this.c - b * this.s, a * this.s + b * this.c]; }
  from(u, v) { return [this.x + u * this.c + v * this.s, this.z - u * this.s + v * this.c]; }
  yaw(a) { const x = -Math.sin(a), z = -Math.cos(a); return Math.atan2(x * this.s + z * this.c, x * this.c - z * this.s); }
  board(t, sub) { if (this.said === t + sub) return; this.said = t + sub; const x = this.cv.getContext('2d'); x.fillStyle = '#23352c'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f2efe2'; x.textAlign = 'center'; x.font = '900 136px Arial'; x.fillText(t, 256, 140); x.font = '700 38px Arial'; x.fillText(sub, 256, 218, 490); this.tx.needsUpdate = true; }
  /** eye: the camera in city metres. */
  draw(dt, K, eye) {
    const B = K.ball; this.ball.position.set(B.u, B.y, B.v); this.ball.rotation.z -= B.du * dt * 8; this.ball.rotation.x += B.dv * dt * 8; this.spot.position.set(B.u, 0.02, B.v); this.board(K.score.join(' : '), `KANAL 08 – ${this.o.short}`.toUpperCase());
    for (const q of this.L) { const p = K.P[q.i]; if (!q.fig) { if ((this.wait = (this.wait || 0) - dt) > 0) continue; q.fig = People.spawn({ seed: q.seed, kind: q.k }); if (!q.fig) { this.wait = 0.4; continue; } q.fig.wear({ top: q.shirt, legs: q.i > 5 ? '#26292c' : '#e9e4d2' }); this.g.add(q.fig.root); q.y = p.s ? -Math.PI / 2 : Math.PI / 2; } const r = q.fig.root, a = p.sp > 0.5 ? Math.atan2(p.du, p.dv) : Math.atan2(B.u - p.u, B.v - p.v); q.y += Math.atan2(Math.sin(a - q.y), Math.cos(a - q.y)) * (1 - Math.exp(-dt * 9)); r.position.set(p.u, 0, p.v); r.rotation.y = q.y; const [X, Z] = this.from(p.u, p.v); q.fig.update(dt, { speed: p.sp > 0.25 ? Math.min(4.6, p.sp) : 0, lod: Math.hypot(X - eye.x, Z - eye.z) }); }
  }
  drop() { for (const q of this.L || []) { q.fig?.release(); q.fig = null; } this.g?.removeFromParent(); this.tx?.dispose(); this.kit?.dispose(); this.g = null; }
}
