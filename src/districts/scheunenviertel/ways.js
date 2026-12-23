// Berlin Life — scheunenviertel/ways: real ways through the houses. The survey knows the courtyards but closes the gateways. Here every gateway of data.js is opened while you are near:
//   · what is drawn: the walls of this one piece of the city get a copy of their material that leaves an arch out (same uniforms, same picture; the old material comes back in drop())
//   · what stops you: the walls across the way are cut in two, the sides of the passage become walls, the ground under the house becomes a path
//   · the painted gates that belonged to the closed yards (Finds.js) step aside. The yards are still found, now by walking in
import * as THREE from 'three';
import { WAYS, GAPS } from './data.js';
import { SPRING, RISE } from './lib.js';

const ALL = [...WAYS, ...GAPS], N = ALL.length, GATES = ['hof1', 'hof2', 'hof4', 'schwarzenberg', 'rosen'];
/** Tiles whose walls are cut already. */
const opened = new WeakSet();
export class Ways {
  constructor(ctx) { this.ctx = ctx; this.S = ctx.city.stream; this.swap = new Map(); this.mats = new Map(); this.o = { value: new THREE.Vector2() }; this.p = { value: ALL.map(([, a, b]) => new THREE.Vector4(...a, ...b)) }; this.w = { value: ALL.map(w => w[3]) }; this.hidden = new Set(); this.t = 0; }
  /** A copy of a wall material with arches in it. */
  copy(m) {
    if (this.mats.has(m)) return this.mats.get(m); const c = m.clone(), own = m.onBeforeCompile, key = m.customProgramCacheKey; c.name = m.name; c.userData = { ...m.userData, shared: true };
    c.onBeforeCompile = (s, r) => { own.call(m, s, r); Object.assign(s.uniforms, { svO: this.o, svP: this.p, svW: this.w }); s.vertexShader = 'varying float svY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsvY = (modelMatrix * vec4(position.x, position.y == 0. ? -24. : position.y, position.z, 1.)).y;');   // the height above the street, before the hills are added (a foot at 0 is sunk by 24 units there, as in CityMaterials.js)
      s.fragmentShader = `varying float svY; uniform vec2 svO; uniform vec4 svP[${N}]; uniform float svW[${N}];\n` + s.fragmentShader.replace('void main() {', `void main() {
      if (svY < ${(SPRING + RISE).toFixed(2)}) for (int i = 0; i < ${N}; i++) { vec2 a = svP[i].xy, d = svP[i].zw - a, q = vWp.xz - svO - a; float L = length(d); d /= L; float s = dot(q, d), u = (q.x * d.y - q.y * d.x) / svW[i]; if (s > -1.1 && s < L + 1.1 && abs(u) < 1. && svY < ${SPRING.toFixed(2)} + ${RISE.toFixed(2)} * sqrt(1. - u * u)) discard; }`); };
    c.customProgramCacheKey = () => key.call(m) + 'sv-ways'; this.mats.set(m, c); return c;
  }
  dress(mesh) { if (!mesh || this.swap.has(mesh)) return; this.swap.set(mesh, mesh.material); mesh.material = this.copy(mesh.material); }
  update(dt, x, z) {
    const R = this.ctx.city.root.position; this.o.value.set(R.x, R.z); if ((this.t -= dt) > 0) return; this.t = 0.5; const S = this.S;
    const close = Math.hypot(x + 425, z + 588) < 210; if (!close) { this.shut(); return; }
    const t = S.tileAt(-425, -588); if (!t?.done) return; for (const o of t.chunks || []) if (o.x < -250 && o.z > -750) { this.dress(o.walls); this.dress(o.detail); this.dress(o.fence); }
    this.dress(S.houses?.children.find(m => m.name === 'City_House_HackescheHoefe')); for (const q of [t, S.tileAt(-560, -688)]) if (q?.done && !opened.has(q) && S.gridOf(q)) { opened.add(q); this.open(q); }
    const F = this.ctx.finds?.()?.live; if (F) for (const id of GATES) for (const k of [`gate:${id}:s`, `gate:${id}:y`, `yard:${id}`]) { const o = F.get(k); if (!o || this.hidden.has(o)) continue; this.hidden.add(o); if (o.g) o.g.visible = false; if (k[0] === 'g') o.none = true; }
  }
  open(t) {
    const S = this.S; for (const [id, a, b, w] of ALL) {
      if (S.tileAt(...a) !== t && S.tileAt(...b) !== t) continue;
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, loc = (x, z) => [(x - a[0]) * dx + (z - a[1]) * dz, (x - a[0]) * dz - (z - a[1]) * dx], W = w + 0.12, E = 1.2;
      for (let i = -3; i < L + 3; i += 0.4) for (let u = -W - 0.3; u <= W + 0.3; u += 0.4) { const x = a[0] + dx * i + dz * u, z = a[1] + dz * i - dx * u, k = Math.floor(z - t.cz + 250) * 500 + Math.floor(x - t.cx + 250); if (i > -E && i < L + E && S.tileAt(x, z) === t && t.nav[k] === 3) t.nav[k] = 6; }
      // what crosses the way is cut: the part inside the rectangle −E … L+E by −W … W goes
      const cut = s => { const [s0, u0] = loc(s[0], s[1]), [s1, u1] = loc(s[2], s[3]); let q0 = 0, q1 = 1; for (const [p, d, lo, hi] of [[s0, s1 - s0, -E, L + E], [u0, u1 - u0, -W, W]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return null; continue; } let a0 = (lo - p) / d, a1 = (hi - p) / d; if (a0 > a1) [a0, a1] = [a1, a0]; q0 = Math.max(q0, a0); q1 = Math.min(q1, a1); if (q0 >= q1) return null; } const P = q => [s[0] + (s[2] - s[0]) * q, s[1] + (s[3] - s[1]) * q], out = [], l = Math.hypot(s[2] - s[0], s[3] - s[1]); if (q0 * l > 0.1) out.push([...P(0), ...P(q0), s[4]]); if ((1 - q1) * l > 0.1) out.push([...P(q1), ...P(1), s[4]]); return out; };
      for (const [k, l] of t.grid) { if (!l.some(s => cut(s))) continue; t.grid.set(k, l.flatMap(s => cut(s) || [s])); }
      if (GAPS.some(q => q[0] === id)) continue; for (const q of [-1, 1]) { const o = q * (W + 0.02); S.block(a[0] + dz * o, a[1] - dx * o, b[0] + dz * o, b[1] - dx * o); }
    }
  }
  shut() { for (const [m, old] of this.swap) m.material = old; this.swap.clear(); const F = this.ctx.finds?.()?.live; for (const o of this.hidden) { if (o.g) o.g.visible = true; } if (F) for (const [k, o] of [...F]) if (this.hidden.has(o)) { o.g?.removeFromParent(); F.delete(k); } this.hidden.clear(); }
  drop() { this.shut(); for (const m of this.mats.values()) m.dispose(); this.mats.clear(); }
}
