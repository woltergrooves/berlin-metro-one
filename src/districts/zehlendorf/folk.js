// Berlin Life — zehlendorf/folk: who is about on the shore of the Schlachtensee. Forty people on their way round it, joggers, couples, people with a dog, always at the place where the clock puts them, so that
// everybody meets the same ones. On hot days towels on the meadows and heads in the water, on cold days gulls on the edge of the ice. Dog = the dogs, also the one that walks with you (round.js).
import { Skin, along, ROUND, NIGHT, near, rnd, clamp, mix, PI, TAU, THREE } from './lib.js';
import { Build, M, many } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { MEADOWS } from './see.js';

const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Coats: body, back and ears, belly, size, length of the legs, long body. */
export const COATS = { kruemel: ['#b99a6b', '#6f5a40', '#e2d2b2', 0.8, 0.6, 1.25], gold: ['#d3a660', '#c08f48', '#ead0a0', 1.25, 1, 1.05], black: ['#26241f', '#171613', '#3b3831', 1.05, 1.1, 1], white: ['#ece6d8', '#8a5a34', '#f7f3ea', 0.72, 0.8, 1], grey: ['#8b8c8a', '#55565a', '#c9c8c2', 1.4, 1.15, 1.05] };
export class Dog {
  constructor(root, coat = 'kruemel') {
    const [a, b, c, z, leg, long] = COATS[coat], m = M.plain(), g = this.g = new THREE.Group(), L = 0.24 * leg, k = new Build(); this.H = L; Object.assign(this, { x: 0, z: 0, y: 0, yaw: 0, v: 0, ph: 0, sit: 0, wag: 0, coat }); g.scale.setScalar(z);
    const el = (kit, col, r, x, y, q, sx, sy, sz, n = 10) => kit.add(new THREE.SphereGeometry(r, n, 7).scale(sx, sy, sz), col, x, y, q); const T = this.trunk = new THREE.Group(); g.add(T);
    el(k, a, 0.13, 0, L + 0.08, 0.14 * long, 0.95, 1.05, 1.35); el(k, a, 0.12, 0, L + 0.09, -0.12 * long, 0.95, 1, 1.45); el(k, b, 0.105, 0, L + 0.14, 0.01, 0.9, 0.75, 2.3 * long); el(k, c, 0.1, 0, L + 0.03, 0.16 * long, 0.8, 0.9, 1.1); T.add(k.mesh(m));
    const h = new Build(); el(h, a, 0.085, 0, 0.09, 0.05, 1, 0.95, 1.1); el(h, a, 0.05, 0, 0.065, 0.15, 0.85, 0.75, 1.5); el(h, '#15130f', 0.018, 0, 0.078, 0.225, 1.2, 0.9, 0.9, 6); for (const s of [-1, 1]) { el(h, b, 0.05, s * 0.075, 0.09, 0.03, 0.45, 1.25, 0.9, 8); el(h, '#15130f', 0.012, s * 0.036, 0.115, 0.125, 1, 1, 1, 6); } h.bar(a, [0, -0.06, -0.06], [0, 0.07, 0.02], 0.1, 0.11).box('#b03a2e', 0.13, 0.028, 0.13, 0, -0.03, -0.05); const Q = this.head = new THREE.Group(); Q.position.set(0, L + 0.2, 0.25 * long + 0.04); Q.add(h.mesh(m)); T.add(Q);
    const t = new Build().bar(b, [0, 0, 0], [0, 0.13, -0.13], 0.032).bar(a, [0, 0.12, -0.12], [0, 0.22, -0.15], 0.024), W = this.tail = new THREE.Group(); W.position.set(0, L + 0.14, -0.25 * long - 0.02); W.add(t.mesh(m)); T.add(W);
    const l = new Build().bar(a, [0, 0, 0], [0, -L, 0.01], 0.05).box(c, 0.055, 0.035, 0.08, 0, -L - 0.01, 0.02).mesh(m); this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const o = new THREE.Mesh(l.geometry, m); o.castShadow = true; o.position.set(s * 0.07, L + 0.02, f * 0.17 * long); g.add(o); return o; }); root.add(g);
  }
  put(x, z, yaw = this.yaw) { this.x = x; this.z = z; this.yaw = yaw; this.v = 0; return this; }
  /** One step towards (x, z). go(x, z) says whether a dog may stand there. → metres still to go */
  to(dt, x, z, top, go) { const d = Math.hypot(x - this.x, z - this.z), want = d < 0.12 ? 0 : Math.min(top, d * 2.6); this.v = mix(this.v, want, clamp(dt * 5)); if (d > 0.12) { this.yaw += turn(Math.atan2(x - this.x, z - this.z) - this.yaw) * clamp(dt * 8); const s = Math.min(d, this.v * dt), a = this.x + (x - this.x) / d * s, b = this.z + (z - this.z) / d * s; if (!go || go(a, b)) { this.x = a; this.z = b; } else { this.v = 0; return d; } } return d; }
  /** o: sit, swim, sniff, happy 0 … 1 */
  pose(dt, { sit = false, swim = false, sniff = false, happy = 0.4, y = 0 } = {}) {
    this.ph += dt * (swim ? 9 : 4 + this.v * 4.4); this.t = (this.t || 0) + dt; const run = clamp(this.v / 1.6) * (this.v > 0.1 ? 1 : 0), S = (this.sit = mix(this.sit, sit ? 1 : 0, clamp(dt * 7))), g = this.g; this.y = mix(this.y, y - (swim ? this.H * 0.55 * g.scale.x + 0.1 : 0), clamp(dt * 6)); g.position.set(this.x, this.y + Math.abs(Math.sin(this.ph)) * 0.025 * run, this.z); g.rotation.y = this.yaw; this.trunk.rotation.x = -S * 0.62 + (swim ? -0.12 : 0) + Math.sin(this.ph * 2) * 0.03 * run; this.trunk.position.set(0, -S * 0.03, -S * 0.03);
    this.legs.forEach((l, i) => { const f = i < 2, w = Math.sin(this.ph + (i === 0 || i === 3 ? 0 : PI)); l.rotation.x = (swim ? w * 0.7 : w * 0.62 * run) + (S && !f ? -S * 1.25 : 0); l.position.y = this.H + 0.02 - (f ? -S * 0.09 : S * 0.13); }); this.head.rotation.x = S * 0.55 + (sniff ? 0.95 + Math.sin(this.t * 7) * 0.1 : 0) + (swim ? -0.25 : 0); this.head.rotation.y = Math.sin(this.t * 0.7) * 0.4 * (1 - run); this.tail.rotation.set(0, Math.sin(this.t * (6 + happy * 12)) * 0.75 * happy, 0); g.visible = true;
  }
  hide() { this.g.visible = false; }
}

// ── On their way round ── 44 of them, one every 120 metres or so; which ones show themselves depends on hour, weekday and weather
const KIND = i => { const r = rnd(i, 5); return r < 0.34 ? 'run' : r < 0.62 ? 'two' : r < 0.86 ? 'dog' : 'one'; }, RUN = ['m_shirt', 'f_stripe', 'm_hoodie', 'f_sweater'], WALK = ['f_old', 'm_old', 'f_long', 'm_parka', 'f_sweater', 'm_hoodie', 'f_office'], DOGS = ['gold', 'black', 'white', 'grey'];
const HI = ['Moin.', 'Nice, isn’t it?', 'He does not bite. He only thinks loudly.', 'Three kilometres to go!', 'The other way round it is uphill.', 'On the left!', 'Do not tell my knee.', 'No signal here. Wonderful.', 'Kommst du, Berta? Berta!', 'We are doing it anticlockwise today. Wild.'];
export class Folk {
  constructor(ctx, root) { Object.assign(this, { ctx, root, on: new Map(), dogs: DOGS.map(() => null), slow: 0, L: [] }); this.crowd = new StillCrowd(root, { max: 70, shadow: false }); this.key = ''; }
  busy() { const s = this.ctx.season, h = this.ctx.hour, wd = this.ctx.clock.weekday; if (h < 5.5 || h > 23) return 0; return clamp((h < 7 || h > 21 ? 0.25 : wd > 4 ? 1 : h > 15.5 && h < 20 ? 0.8 : 0.5) * (1 - s.rain * 0.8) * (s.temp > 24 ? 0.8 : s.temp < -4 ? 0.6 : 1)); }
  /** Place of number i now: [s, metres per second, direction]. */
  where(i, T) { const k = KIND(i), v = k === 'run' ? 2.5 + rnd(i, 6) : 1.05 + rnd(i, 6) * 0.3, d = rnd(i, 7) < 0.55 ? 1 : -1; return [((i * ROUND / 44 + rnd(i, 8) * 90 + T * v * d) % ROUND + ROUND) % ROUND, v, d]; }
  update(dt, eye, x, z, s0, off) {
    const T = Date.now() / 1000, R = this.ctx.season; if ((this.slow -= dt) <= 0) { this.slow = 0.6; const B = this.busy(), want = []; if (off < 90) for (let i = 0; i < 44; i++) { if (rnd(i, 9) > B) continue; const [s] = this.where(i, T); let d = Math.abs(s - s0); d = Math.min(d, ROUND - d); if (d < 95) want.push([d, i]); } want.sort((a, b) => a[0] - b[0]); const keep = new Set(want.slice(0, 5).map(q => q[1])); for (const [i, o] of this.on) if (!keep.has(i)) { for (const w of o.w) w.drop(); if (o.dog !== undefined) { this.dogs[o.dog]?.hide(); } this.on.delete(i); }
      for (const i of keep) if (!this.on.has(i)) { const k = KIND(i), run = k === 'run', L = run ? RUN : WALK, o = { k, w: [] }, day = this.ctx.clock.dayNumber; for (let n = 0; n < (k === 'two' ? 2 : 1); n++) { const w = new Walker(this.root, { x: 0, y: 0, z: 0, seed: 6100 + i * 3 + n, kind: L[Math.floor(rnd(i, n, day % 9) * L.length)] }); w.talk = k === 'two' && n === 0; o.w.push(w); } if (k === 'dog') { const n = i % 4, taken = [...this.on.values()].some(q => q.dog === n); if (!taken) { this.dogs[n] ||= new Dog(this.root, DOGS[n]); o.dog = n; o.fresh = true; } } this.on.set(i, o); this.said ||= 0; }
      this.meadow(R); }
    for (const [i, o] of this.on) { const [s, v, d] = this.where(i, T); o.w.forEach((w, n) => { const side = d * (0.55 + n * 0.85), p = along(s, side), q = along(s + d * 2.4, side); if (Math.hypot(w.pos.x - p[0], w.pos.z - p[1]) > 3) { w.pos.x = p[0]; w.pos.z = p[1]; w.yaw = w.face = Math.atan2(p[2] * d, p[3] * d); w.v = v; } w.pace = v * (1 + clamp(Math.hypot(q[0] - w.pos.x, q[1] - w.pos.z) - 2.4, -0.3, 0.6)); w.target = q; w.update(dt, eye, 60); });
      if (o.dog !== undefined) { const D = this.dogs[o.dog], p = along(s + d * (1.6 + Math.sin(T * 0.3 + i) * 1.4), d * (1.6 + Math.sin(T * 0.21 + i) * 0.8)); if (o.fresh || Math.hypot(D.x - p[0], D.z - p[1]) > 8) { D.put(p[0], p[1], Math.atan2(p[2] * d, p[3] * d)); o.fresh = false; } D.to(dt, p[0], p[1], 3.4); D.pose(dt, { sniff: Math.sin(T * 0.3 + i) < -0.75, happy: 0.7 }); } }
    this.crowd.update(dt); if (this.heads?.count) { const m = new THREE.Matrix4(); this.swim.forEach(([a, b, c], i) => { const w = T * 0.12 + i * 2; this.heads.setMatrixAt(i, m.makeTranslation(a + Math.sin(w) * 5, Math.sin(T * 1.7 + i) * 0.03, b + Math.cos(w * 0.8) * 4)); void c; }); this.heads.instanceMatrix.needsUpdate = true; }
  }
  /** What somebody close by calls out to you, once in a while. */
  hello(x, z) { for (const [i, o] of this.on) { const w = o.w[0]; if (!o.hi && Math.hypot(w.pos.x - x, w.pos.z - z) < 3.4) { o.hi = true; if (rnd(i, 11, this.ctx.clock.dayNumber) < 0.6) return HI[(i * 7 + this.ctx.clock.dayNumber) % HI.length]; } } return null; }
  meadow(R) {
    const h = this.ctx.hour, sun = R.temp > 18 && R.rain < 0.1 && h > 9.5 && h < 20.5, full = sun ? clamp((R.temp - 15) / 9) * clamp(1.25 - Math.abs(h - 15) / 6) : 0, ice = R.temp < 3, key = `${full.toFixed(1)}|${this.ctx.clock.dayNumber % 11}|${ice}`; if (key === this.key) return; this.key = key; const D = this.ctx.clock.dayNumber % 11, L = [], C = [], S = this.ctx.city.stream; this.swim = []; void S;
    MEADOWS.forEach(([s, side, len, n], q) => { for (let i = 0; i < n; i++) { if (rnd(i, q, D) > full) continue; const p = along(s + (rnd(i, q + 1, D) - 0.5) * len * 2, side * (0.55 + rnd(i, q + 2, D) * 1.1)), a = rnd(i, q + 3, D) * TAU; L.push([p[0], 0.035, p[1], a, 1, 1, 1, ['#d9534a', '#3f7fa8', '#e8c24a', '#f1ece0', '#5f9a6b', '#a868a0'][(i * 5 + q) % 6]]); C.push([p[0], 0.03, p[1], a, i % 4 ? 'floor' : i % 8 ? 'phone' : 'stand', i * 5 + q * 11 + D]); } for (let i = 0; i < n * 0.45; i++) if (rnd(i, q + 7, D) < full) { const p = along(s + (rnd(i, q + 8, D) - 0.5) * len * 1.5, -(16 + rnd(i, q + 9, D) * 22)); this.swim.push(p); } });
    this.crowd.set(C); this.towels?.removeFromParent(); this.towels?.geometry.dispose(); this.towels = null; if (L.length) { this.towels = many(new Build().box('#ffffff', 0.85, 0.02, 1.8).mesh(M.plain()).geometry, M.plain(), L, false); this.root.add(this.towels); } this.heads ||= (() => { const k = new Skin(); k.ball('#d8a88a', 0.11, 0, 0.1, 0, 10).add(new THREE.SphereGeometry(0.115, 10, 6, 0, TAU, 0, PI * 0.5), '#4a3322', 0, 0.12, 0); const m = new THREE.InstancedMesh(k.mesh(M.plain(), false).geometry, M.plain(), 24); m.frustumCulled = false; m.count = 0; this.root.add(m); return m; })(); this.heads.count = Math.min(24, this.swim.length); this.swim.length = this.heads.count;
  }
  drop() { for (const o of this.on.values()) for (const w of o.w) w.drop(); this.on.clear(); this.crowd.dispose(); }
}
void NIGHT; void near;
