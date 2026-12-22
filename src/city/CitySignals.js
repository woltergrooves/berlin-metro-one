// Berlin Life — CitySignals (22 Dec 2026, step 7): traffic lights that work.
// The masts stand where the survey of Berlin has them. Masts close together are one crossing with one clock: first the main road, then the side road,
// with amber and a moment of red for everybody in between. Cars stop at the line, people on foot wait, and near a crossing you hear the ticking that
// blind people walk by. All crossings run on the same clock (seconds), each with its own shift, so a crossing goes on when you are not there.
import * as THREE from 'three';

const CYCLE = 56, G0 = 22, G1 = 50, MAXM = 26, RED = 0, AMBER = 1, GREEN = 2, READY = 3;   // READY = red and amber, just before green
const LENS = [['#ff2a1a', '#2a0605'], ['#ffb21a', '#2a1c04'], ['#1fe07a', '#04200f'], ['#ff2a1a', '#2a0605'], ['#1fe07a', '#04200f']].map(l => l.map(c => new THREE.Color(c)));
const H = [3.02, 2.76, 2.5, 2.16, 1.96];
export class CitySignals {
  constructor(group) {
    this.list = []; this.masts = []; this.near = []; const m = this.mat = new THREE.MeshBasicMaterial({ name: 'City_SignalLens', toneMapped: false }); m.userData.outdoor = true; const g = this.geo = new THREE.CircleGeometry(1, 14); this.im = new THREE.InstancedMesh(g, m, MAXM * 5); this.im.name = 'City_SignalLens'; this.im.count = 0; this.im.frustumCulled = false; for (let i = 0; i < MAXM * 5; i++) this.im.setColorAt(i, LENS[0][1]); group.add(this.im); this.t = 0;
  }
  /** masts: [[x, y, z, yaw …]] of all loaded tiles; edges: the street network. Turns every mast towards the traffic it is for. */
  build(masts, edges) {
    const left = masts.slice(), out = []; this.masts = [];
    while (left.length) { const g = [left.pop()]; for (let i = 0; i < g.length; i++) for (let k = left.length - 1; k >= 0; k--) if (Math.hypot(left[k][0] - g[i][0], left[k][2] - g[i][2]) < 24 && Math.hypot(left[k][0] - g[0][0], left[k][2] - g[0][2]) < 48) g.push(...left.splice(k, 1)); out.push(g); }
    this.list = out.map(g => {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of g) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); } const x = (x0 + x1) / 2, z = (z0 + z1) / 2; let best = null;
      for (const e of edges) { if (e.cls > 6) continue; for (let i = 1; i < e.p.length; i++) { const a = e.p[i - 1], b = e.p[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1) continue; const q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l))), d = Math.hypot(x - a[0] - dx * q, z - a[1] - dz * q); if (d > 30) continue; const s = e.cls * 6 + d; if (!best || s < best[0]) best = [s, dx / l, dz / l]; } }
      const u = best ? [best[1], best[2]] : [1, 0], c = { x, z, u, r: 9, off: Math.abs(Math.round(x * 3.7 + z * 1.9)) % CYCLE, n: g.length, one: g.length < 2 }, dirs = [[u[0], u[1]], [-u[0], -u[1]], [-u[1], u[0]], [u[1], -u[0]]]; let sum = 0;
      for (const q of g) { const px = q[0] - x, pz = q[2] - z; sum += (Math.abs(px * u[0] + pz * u[1]) + Math.abs(-px * u[1] + pz * u[0])) / 2; let d = dirs[0], bs = -1e9; for (const k of dirs) { const along = -(px * k[0] + pz * k[1]), right = -px * k[1] + pz * k[0], s = Math.min(along, right); if (s > bs) { bs = s; d = k; } } q[3] = Math.atan2(-d[0], -d[1]); this.masts.push({ q, c, g: this.group(c, d[0], d[1]) }); }
      c.r = Math.max(7, Math.min(20, sum / g.length + 2)); return c; });
  }
  group(c, dx, dz) { return Math.abs(dx * c.u[0] + dz * c.u[1]) > 0.707 ? 0 : 1; }
  /** Light for traffic of group g (0 = along the main road). */
  state(c, g) { const t = (this.t + c.off) % CYCLE; if (g === 0) return t < G0 ? GREEN : t < G0 + 3 ? AMBER : t > CYCLE - 1.6 ? READY : RED; return t >= 28 && t < G1 ? GREEN : t >= G1 && t < G1 + 3 ? AMBER : t > 26.4 && t < 28 ? READY : RED; }
  /** May people cross the road that the traffic of group g uses? Only while the other direction drives, and not in its last seconds. */
  walk(c, g) { const t = (this.t + c.off) % CYCLE; return g === 0 ? t >= 29 && t < G1 - 5 : t >= 1 && t < G0 - 5; }
  /** Room for a car before the line (metres), or Infinity. */
  gap(x, z, fx, fz, v, len) {
    let m = Infinity; for (const c of this.near) { const dx = c.x - x, dz = c.z - z, f = dx * fx + dz * fz; if (f < c.r || f > 60 || Math.abs(-dx * fz + dz * fx) > c.r + 5) continue; const s = this.state(c, this.group(c, fx, fz)); if (s === GREEN) continue; const stop = f - c.r - len / 2; if (stop < -1.2 || s === AMBER && stop < v * v / 8) continue; m = Math.min(m, stop + 1.8); } return m;
  }
  /** Someone on foot heading (dx, dz) from (x, z): is the light against them? */
  against(x, z, dx, dz) { for (const c of this.near) if (Math.hypot(c.x - x, c.z - z) < c.r + 9 && !this.walk(c, 1 - this.group(c, dx, dz))) return true; return false; }
  closest(x, z) { let d = 1e9; for (const m of this.masts) d = Math.min(d, Math.hypot(m.q[0] - x, m.q[2] - z)); return d; }
  update(dt, x, z) {
    this.t += dt; if ((this.wait = (this.wait || 0) - dt) > 0) return; this.wait = 0.25; this.near = this.list.filter(c => Math.hypot(c.x - x, c.z - z) < 300);
    if (!this.at || Math.hypot(x - this.at[0], z - this.at[1]) > 4 || this.at[2] !== this.masts) { this.at = [x, z, this.masts]; this.show = this.masts.map(m => [Math.hypot(m.q[0] - x, m.q[2] - z), m]).filter(q => q[0] < 110).sort((a, b) => a[0] - b[0]).slice(0, MAXM).map(q => q[1]); const M = new THREE.Matrix4(), R = new THREE.Matrix4(); let k = 0; for (const { q } of this.show) for (let i = 0; i < 5; i++) { const car = i < 3, r = car ? 0.098 : 0.075, a = car ? q[3] : q[3] - Math.PI / 2, f = car ? 0.262 : 0.262; M.makeScale(r, r, r).premultiply(R.makeRotationY(a)).setPosition(q[0] + Math.sin(a) * f, q[1] + H[i], q[2] + Math.cos(a) * f); this.im.setMatrixAt(k++, M); } this.im.count = k; this.im.instanceMatrix.needsUpdate = true; }
    let k = 0; for (const m of this.show) { const s = this.state(m.c, m.g), w = this.walk(m.c, m.g), on = [s === RED || s === READY, s === AMBER || s === READY, s === GREEN, !w, w]; for (let i = 0; i < 5; i++) this.im.setColorAt(k++, LENS[i][on[i] ? 0 : 1]); } if (k) this.im.instanceColor.needsUpdate = true;
  }
  /** Mast for CityLife.shapes(): the parts, as [geometry, colour]. The light for cars looks along +z, the one for people along −x. */
  static parts(cyl, box) { const D = '#1d2123', P = '#8d9396'; return [[cyl(0.065, 0.055, 3.3, 0), P], [box(0, 2.76, 0.16, 0.27, 0.86, 0.2), D], ...[3.02, 2.76, 2.5].map(y => [box(0, y + 0.115, 0.31, 0.22, 0.02, 0.12), D]), [box(-0.16, 2.06, 0, 0.2, 0.46, 0.22), D], [box(0.02, 1.25, 0.08, 0.13, 0.22, 0.09), '#e8c21a']]; }
}
