// Berlin Life — CityRiders (22 Dec 2026): people on bikes in the traffic. They use the same street network as the cars, ride on the right near the
// kerb, stop at red lights and behind whatever stands in their way; the cars see them as traffic. `Rider` = one figure on one bike, also used for
// yourself, for a view of your own bike from outside (not used now).
import { Props } from '../state/Props.js';
import { People } from '../people/People.js';
export const SEAT = 0.9;
/** The figure on a bike. x, z = middle of the bike, a = direction of travel (0 = +x, clockwise seen from above). */
export class Rider {
  constructor(parent, seed, kind = null) { this.parent = parent; this.seed = seed; this.kind = kind; this.crank = 0; this.fig = null; }
  update(dt, x, y, z, a, v, pedal, dist) {
    if (!this.fig) { this.fig = People.spawn({ seed: this.seed, kind: this.kind }); if (!this.fig) return; this.parent.add(this.fig.root); this.fig.shadow.visible = false; this.fig.k.sit = 1; }
    if (pedal) this.crank += v / 0.95 * dt; const r = this.fig.root; r.position.set(x - Math.cos(a) * 0.2, y, z - Math.sin(a) * 0.2); r.rotation.y = Math.PI / 2 - a; this.fig.update(dt, { sit: true, seat: SEAT, crank: this.crank, lod: dist, look: 0 });
  }
  drop() { this.fig?.release(); this.fig = null; }
}
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class CityRiders {
  constructor(group, life) { Object.assign(this, { group, life, list: [], wait: 1 }); this.max = People.mobile() ? 3 : 6; this.pools = {}; }
  update(dt, busy, fixed) {
    const L = this.life, e = L.eye, want = L.stream.low ? 0 : Math.round(this.max * Math.min(1, 0.2 + busy)); if ((this.wait -= dt) < 0) { this.wait = 0.7; if (this.list.length < want) { const c = L.spawnCar(L.t < 5, true); if (c) { c.vmax = this.pace(c); c.v = c.vmax; c.who = new Rider(this.group, c.seed); this.list.push(c); } } }
    for (let i = this.list.length - 1; i >= 0; i--) {
      const c = this.list[i], d = Math.hypot(c.x - e.x, c.z - e.z); if (d > 170 || c.dead || c.stuck > 25 && d > 40) { c.who.drop(); this.list.splice(i, 1); continue; }
      while (c.path.length - c.k < 5 && c.edge) { const n = c.path.length; L.route(c); if (c.path.length === n) break; } const look = 1.8 + c.v * 0.4; let g = c.path[c.k]; while (g && Math.hypot(g[0] - c.x, g[1] - c.z) < look) g = c.path[++c.k]; if (!g) { c.dead = true; continue; } if (c.k > 24) { c.path.splice(0, 16); c.k -= 16; }
      const da = wrap(Math.atan2(g[1] - c.z, g[0] - c.x) - c.a), fx = Math.cos(c.a), fz = Math.sin(c.a); let gap = 40; for (const o of [L.cars, this.list, fixed, L.onRoad || [], L.fallen || []]) for (const q of o) { if (q === c) continue; const dx = q.x - c.x, dz = q.z - c.z, f = dx * fx + dz * fz; if (f > 0 && f < 14 && Math.abs(-dx * fz + dz * fx) < 1.25) gap = Math.min(gap, f - (q.h?.len || 4) / 2 - 0.9); }
      { const dx = e.x - c.x, dz = e.z - c.z, f = dx * fx + dz * fz; if (f > 0 && f < 10 && Math.abs(-dx * fz + dz * fx) < 1 && !L.riding) gap = Math.min(gap, f - 1.7); } gap = Math.min(gap, L.signals.gap(c.x, c.z, fx, fz, c.v, 1.8));
      const goal = Math.min(this.pace(c) / (1 + Math.abs(da) * 1.6), Math.max(0, (gap - 0.8) * 0.9)); c.stuck = goal < 0.3 ? c.stuck + dt : 0; const more = goal > c.v - 0.05; c.v += Math.max(-4.5 * dt, Math.min(1.1 * dt, goal - c.v)); c.a += Math.max(-1.9 * dt, Math.min(1.9 * dt, da * Math.min(1, dt * 4))) * Math.min(1, c.v); c.x += Math.cos(c.a) * c.v * dt; c.z += Math.sin(c.a) * c.v * dt;
      if (d < 75) c.who.update(dt, c.x, 0, c.z, c.a, c.v, more && c.v > 0.4, d); else c.who.drop();
    }
    for (const n of ['bike', 'bike_old']) (this.pools[n] ||= Props.pool(this.group, n, 6, { cast: true })).set(this.list.filter(c => c.n === n).map(c => [c.x, 0, c.z, -c.a, 1, null])); return this.list.length ? [...fixed, ...this.list] : fixed;
  }
  pace(c) { return 3.9 + (c.seed % 6) * 0.35; }
  sleep() { for (const c of this.list) c.who.drop(); this.list = []; }
}
