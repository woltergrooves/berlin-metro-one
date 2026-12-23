// Berlin Life — linden/live: what is awake when you are here: the plates you can read, and walls to bump into where the survey has no house yet (Unter den Linden 70 and the building site next door).
import { edge, middle, unpack, xz } from './lib.js';
import { PLATES } from './stories.js';
/** The place of a plate: on the street wall of its house that comes nearest to (u, v): [x, z on the wall, yaw, x, z of the reader]. */
export function plateAt([id, u, v]) { const [ox, oz] = middle(id), [X, Z] = xz(u, v), x = X - ox, z = Z - oz; let b = null, m = 1e9; for (const [y0, , yard, L] of unpack(id).W) { if (yard || y0 > 2) continue; for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]); if (!(e.l > 1.5)) continue; const s = Math.max(0.6, Math.min(e.l - 0.6, (x - e.a[0]) * e.t[0] + (z - e.a[1]) * e.t[1])), p = [e.a[0] + e.t[0] * s, e.a[1] + e.t[1] * s], d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; b = [p[0] + ox, p[1] + oz, e.yaw, p[0] + ox + e.n[0] * 2.8, p[1] + oz + e.n[1] * 2.8]; } } } return b; }
const SOLID = [[-1819.4, 101.9, -1750.4, 101.9], [-1819.4, 58, -1819.4, 101.9], [-1750.4, 100.4, -1680, 100.4]].map(([a, b, c, d]) => [...xz(a, b), ...xz(c, d)]);
export function create(ctx) {
  const P = PLATES.map(p => ({ at: plateAt(p), title: p[3], text: p[4] })); let set = false, t = 0;
  return {
    update(dt) { if ((t -= dt) > 0) return; t = 1; const [x, z] = SOLID[0], here = ctx.city.stream.loaded(x, z, 80); if (here && !set) { for (const [a, b, c, d] of SOLID) { const n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 6)); for (let i = 0; i < n; i++) ctx.city.stream.block(a + (c - a) * i / n, b + (d - b) * i / n, a + (c - a) * (i + 1) / n, b + (d - b) * (i + 1) / n); } } set = here; },
    at(x, z) { for (const p of P) if (Math.hypot(p.at[3] - x, p.at[4] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; },
    sleep() {}, status: () => `${P.length} plates`,
  };
}
