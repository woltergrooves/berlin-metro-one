// Berlin Life — tools/life/facade: where on a real house a front door fits. Used by offices.mjs and hotels.mjs (needs the city tiles).
//   door(x, z, R, lowest house) → { d (metres from the real entrance), at: [x, z, yaw], h (height of the house) } or null       sign(x, z) → the same for a sign on the pavement       taken = doors that are already there
import { S, repo } from '../street/tiles.mjs';
const { near, reach, wrong } = await import('./addresses.mjs'), { META } = await import(repo + '/src/districts/manifest.js'), skip = META.flatMap(d => d.skip || []);
const OUT = [2, 6, 0, 5], r2 = v => Math.round(v * 100) / 100, made = P => skip.some(q => P.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < q[2] * 1.9 + 8)), taken = [];
export { taken };
/** The nearest place on a façade where a door fits and from where you can walk to the road. */
export function door(x, z, R = 75, low = 3.6) {
  const C = []; for (const h of near(x, z, R)) { if (h.h < low || h.P.some(made)) continue; for (const c of h.P) for (let i = 0; i + 1 < c.length; i++) { const [ax, az] = c[i], [bx, bz] = c[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 3.4) continue; for (let t = 1.7; t <= l - 1.7; t += 1) { const mx = ax + (bx - ax) * t / l, mz = az + (bz - az) * t / l, d = Math.hypot(mx - x, mz - z); if (d > R) continue; for (const s of [1, -1]) C.push([d, mx, mz, s * (bz - az) / l, -s * (bx - ax) / l, h.h]); } } }
  C.sort((a, b) => a[0] - b[0]); for (const [d, mx, mz, nx, nz, h] of C) { const nav = q => S.nav(mx + nx * q, mz + nz * q); if (nav(-1.6) !== 3 || !OUT.includes(nav(1.5)) || !OUT.includes(nav(2.6)) || taken.some(q => Math.hypot(q[0] - mx, q[1] - mz) < 6)) continue; const yaw = Math.atan2(nx, nz); if (wrong(mx, mz, yaw)) continue; return { d, h, at: [r2(mx), r2(mz), r2(yaw)] }; } return null;
}
/** Else a sign on the pavement, its back to the house. */
export function sign(x, z) { let b = null; for (let r = 0; r < 90 && !b; r += 1.5) for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!(r > 45 ? [2, 6, 0, 5] : [2, 6]).includes(S.nav(px, pz)) || !S.free(px, pz, 1.1)) continue; const w = reach(px, pz, r > 45 ? 80 : 45); if (!w || w > 90) continue; let yaw = 0, bd = 99; for (let k = 0; k < 32; k++) { const t = k / 32 * 6.2832; for (let q = 1; q < 40; q++) { const v = S.nav(px + Math.sin(t) * q, pz + Math.cos(t) * q); if (v === 3) { if (q < bd) { bd = q; yaw = t + Math.PI; } break; } } } yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); b = { d: r, at: [r2(px), r2(pz), r2(yaw)] }; break; } return b; }
