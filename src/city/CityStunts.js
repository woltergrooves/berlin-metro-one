// Berlin Life — CityStunts (24 Dec 2026, roadmap 8e): twelve heaps of earth with boards on them, on building land and empty yards, and a score for whoever drives over one fast enough.
//   shape    height(u) is a curve that gets steeper towards the lip, so that a car is thrown up and not stopped. CityPhysics asks `at(x, z)` for the ground under every wheel;
//            the sides and the back are walls (`cols`). On foot, by bike and with easy driving a heap is simply in the way.
//   jump     from the lip until the wheels are down again: metres, seconds in the air, how far the car has turned. Landing on the roof counts for nothing.
// No slow motion: there is one clock for everybody. Where the heaps are: data/underworld.js. Save section `stunts` { best: { id: points } }.
// Console: BerlinWalk3D.night().stunts.status()
import * as THREE from 'three';
import { RAMPS } from '../data/underworld.js';
import { Kit } from '../street/RoomKit.js';
import { limit } from '../state/Limit.js';
import { readSection, writeSection } from '../state/Store.js';

export const LONG = 9, HIGH = 1.25, HALF = 2.2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), up = u => HIGH * ((u + LONG) / LONG) ** 2;
export class CityStunts {
  /** o: { city, drive(), say(text), earn(cents) } */
  constructor(o) {
    Object.assign(this, o); this.save = { best: {}, all: 0, ...(readSection('stunts') || {}) }; this.L = RAMPS.map(r => ({ ...r, c: Math.cos(r.a), s: Math.sin(r.a), segs: null, tile: null, g: null })); this.near = null; this.jump = null; this.t = 0; o.city.ramps = this;
    this.root = new THREE.Group(); this.root.name = 'CityStunts'; o.city.root.add(this.root); this.kit = new Kit(this.root);
  }
  local(r, x, z) { const dx = x - r.x, dz = z - r.z; return [dx * r.c + dz * r.s, -dx * r.s + dz * r.c]; }
  /** The heap under this point: [height, slope to the east, slope to the south], or null. */
  at(x, z) { const r = this.near; if (!r) return null; const [u, v] = this.local(r, x, z); if (u < -LONG || u > 0 || Math.abs(v) > HALF) return null; const k = 2 * HIGH * (u + LONG) / (LONG * LONG); return [up(u), k * r.c, k * r.s]; }
  /** Sides and back for the physics: [middle x, middle z, direction, half length, half width, half height]. */
  walls() { const r = this.near; if (!r) return []; const P = (u, v, a, hl, h) => [r.x + r.c * u - r.s * v, r.z + r.s * u + r.c * v, a, hl, 0.06, h / 2], out = [P(-0.08, 0, r.a + Math.PI / 2, HALF, HIGH - 0.2)]; for (const s of [-1, 1]) for (let i = 1; i < 3; i++) out.push(P(-LONG + LONG / 3 * (i + 0.5), s * (HALF + 0.12), r.a, LONG / 6, up(-LONG + LONG / 3 * i))); return out; }
  // ── Every frame outside ──
  update(dt, x, z) {
    if ((this.t -= dt) <= 0) {
      this.t = 0.5; this.near = null; let bd = 45; for (const r of this.L) {
        const d = Math.hypot(r.x - x, r.z - z); if (d < bd) { bd = d; this.near = r; } const S = this.city.stream, t = d < 380 && S.loaded(r.x, r.z, 12) ? S.tileAt(r.x, r.z) : null; if (t && r.tile !== t) this.stand(r, t); if (d > 420 && r.g) { r.g.removeFromParent(); r.g = null; }
        if (d < 60 && !(r.id in this.save.best)) { this.save.best[r.id] = 0; this.store(); this.say(`🛞 A jump · ${r.name} · it needs a run-up and a car that is not yours`); }
      }
    }
    this.watch();
  }
  store() { writeSection('stunts', this.save); }
  /** The heap in this tile: four lines you cannot walk through, and the picture. */
  stand(r, t) {
    const S = this.city.stream, W = HALF + 0.15, C = [[-LONG, -W], [0.1, -W], [0.1, W], [-LONG, W]].map(([u, v]) => [r.x + r.c * u - r.s * v, r.z + r.s * u + r.c * v]); r.tile = t; r.segs = C.map((p, i) => S.block(...p, ...C[(i + 1) % 4])).filter(Boolean); for (const s of r.segs) s.own = true;   // own: the physics has its own walls for it, open at the front
    if (r.g) return; const g = (r.g = new THREE.Group()), k = this.kit; g.position.set(r.x, 0.1, r.z); g.rotation.y = -r.a; const N = 10, sh = new THREE.Shape(); sh.moveTo(-LONG, -0.1); for (let i = 1; i <= N; i++) { const u = -LONG + LONG * i / N; sh.lineTo(u, up(u) - 0.05); } sh.lineTo(0.25, HIGH * 0.45); sh.lineTo(0.7, -0.1);
    const earth = (this.earth ||= new THREE.ExtrudeGeometry(sh, { depth: HALF * 2 - 0.1, bevelEnabled: false }).translate(0, 0, -HALF + 0.05)), b = new THREE.Group(); k.mesh(earth, k.c('#7b6750', 1), 0, 0, 0, b);
    for (let i = 0; i < N; i++) { const u0 = -LONG + LONG * i / N, u1 = u0 + LONG / N, h0 = up(u0), h1 = up(u1), l = Math.hypot(u1 - u0, h1 - h0), o = k.box(k.c(i === N - 1 ? '#d8d5cc' : ['#a98a5e', '#b39468', '#9c7f56'][i % 3], 0.9), l - 0.03, 0.05, HALF * 2, (u0 + u1) / 2, (h0 + h1) / 2 - 0.02, 0, b); o.rotation.z = Math.atan2(h1 - h0, u1 - u0); }
    const tape = (this.tape ||= k.mat({ map: k.tex(256, 32, (q, w, h) => { q.fillStyle = '#f3f1ea'; q.fillRect(0, 0, w, h); q.fillStyle = '#c4231c'; for (let i = -1; i < 6; i++) { q.beginPath(); q.moveTo(i * 52, h); q.lineTo(i * 52 + 26, h); q.lineTo(i * 52 + 58, 0); q.lineTo(i * 52 + 32, 0); q.fill(); } }), roughness: 0.6 }));   // red and white, like every building site
    for (const s of [-1, 1]) for (const [u, w] of [[-0.9, 1.6], [-LONG - 0.6, 1.2]]) { const h = u > -5 ? up(u) : 0, z0 = s * (HALF + 0.35); k.box(k.c('#3a3f42', 0.5, 0.4), 0.05, h + 1, 0.05, u, (h + 1) / 2, z0, b); const o = k.mesh(new THREE.BoxGeometry(w, 0.22, 0.03), tape, u, h + 0.88, z0, b); o.rotation.y = 0; }
    k.bake(b); g.add(b); for (const o of b.children) { o.castShadow = o.receiveShadow = true; } this.root.add(g);
  }
  // ── The jump ──
  watch() {
    const D = this.drive(), me = D.kind === 'car' ? D.phys?.me : null, now = performance.now(); if (!me) { this.jump = this.last = null; return; } const r = this.near; if (r && me.v > 5) { const [u, v] = this.local(r, D.x, D.z); if (u > -4 && u < 2.5 && Math.abs(v) < HALF + 0.6 && Math.cos(D.a - r.a) > 0.7) this.last = { r, t: now }; }
    const J = this.jump; if (!J) { if (this.last && me.air > 0.12 && now - this.last.t < 500) this.jump = { r: this.last.r, x: D.x, z: D.z, t: now - me.air * 1000, a: D.a, turn: 0, down: 0, top: D.y }; return; }
    J.turn += Math.abs(wrap(D.a - J.a)); J.a = D.a; J.top = Math.max(J.top, D.y); if (me.air > 0) { J.down = 0; J.end = null; return; } if (!J.end) { J.end = [D.x, D.z, now]; } J.down = now - J.end[2]; if (J.down < 450) return; this.jump = this.last = null; const m = Math.hypot(J.end[0] - J.x, J.end[1] - J.z), sec = (J.end[2] - J.t) / 1000; if (m > 4) this.landed(J, m, sec, me.up > 0.7);
  }
  landed(J, m, sec, ok) {
    if (!ok) return this.say('🛞 On the roof · that does not count'); const { best } = this.save, id = J.r.id, p = Math.round(m * 10 + sec * 60 + Math.min(360, J.turn * 57) * 0.5), old = best[id] || 0, text = `🛞 ${m.toFixed(1)} m · ${sec.toFixed(1)} s in the air · ${p} points`; if (p <= old) return this.say(text); best[id] = p; const n = this.L.filter(r => best[r.id] > 0).length, pay = !old ? 1500 : limit.left('stunt') ? 500 : 0; if (old && pay) limit.use('stunt'); if (pay) this.earn(pay, 'A jump', { where: 'Twelve jumps', src: 'stunt' }); this.say(`${text} · ${old ? 'your best' : `jump ${n} of ${this.L.length}`}${pay ? ` · +€${pay / 100}` : ''}`);
    if (n === this.L.length && !this.save.all) { this.save.all = 1; this.earn(20000, 'All twelve jumps', { where: 'Twelve jumps', src: 'stunt' }); setTimeout(() => this.say('🛞 All twelve jumps of Berlin · +€200'), 3000); } this.store();
  }
  onMap() { return this.L.filter(r => r.id in this.save.best).map(r => ({ k: 'finds', name: `Jump · ${r.name}`, x: r.x, z: r.z, emoji: '🛞', colour: '#c4231c', label: this.save.best[r.id] ? `Your best: ${this.save.best[r.id]} points` : 'Not jumped yet' })); }
  sleep() { this.jump = this.last = null; }
  status() { return { near: this.near?.id || null, best: this.save.best, jump: !!this.jump }; }
}
