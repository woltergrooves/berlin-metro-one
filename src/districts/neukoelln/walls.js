// Berlin Life — Neukölln/walls: house fronts along any outline, light enough for a building of 1.2 km. Only the faces you can see are made:
//   per window a pane, four reveals and the wall around it (about 14 triangles). Outlines are flat lists [x, z, x, z, …] in city metres.
import { Build, THREE } from '../kit.js';

export const pts = (a, X = 0, Z = 0) => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i] - X, a[i + 1] - Z]); return p; };
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const area = p => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const cols = new Map(), col = c => { if (!cols.has(c)) { const q = new THREE.Color(c); cols.set(c, [q.r, q.g, q.b]); } return cols.get(c); };

/** Loose faces → one geometry that fits into a Build (kit.js). */
export class Faces {
  constructor() { this.p = []; this.n = []; this.c = []; }
  /** Corners against the clock, seen from the front. */
  quad(c, a, b, d, e) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, k = col(c);
    for (const q of [a, b, d, a, d, e]) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(k[0], k[1], k[2]); } return this;
  }
  into(build) { if (!this.p.length) return build; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); build.g.push(g); this.p = []; this.n = []; this.c = []; return build; }
}
/** One stretch of wall from a to b (outside is on the left hand when you walk from b to a, as in the survey) between y0 and y1.
 *  o: { col, trim, pane, bay, deep, rows: [[sill, height, width, bars across, bars up]], pil: [width, depth], pilTop, sills } */
export function wall(F, G, a, b, y0, y1, o = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.06 || y1 - y0 < 0.05) return; const ux = (a[0] - b[0]) / L, uz = (a[1] - b[1]) / L, nx = -uz, nz = ux, P = (u, y, q = 0) => [b[0] + ux * u + nx * q, y, b[1] + uz * u + nz * q], C = o.col || '#d3c9b4', T = o.trim || C;
  const rect = (S, c, u0, u1, v0, v1, q = 0) => S.quad(c, P(u0, v0, q), P(u1, v0, q), P(u1, v1, q), P(u0, v1, q)), rows = (o.rows || []).filter(r => r[0] >= y0 && r[0] + r[1] <= y1 + 0.01), n = rows.length ? Math.round(L / (o.bay || 4)) : 0;
  if (!n || L / n < 1.4) { rect(F, C, 0, L, y0, y1); return; } const B = L / n, D = o.deep ?? 0.3;
  let v = y0; for (const [s, h, w0, ba = 0, bu = 0] of rows) {
    const w = Math.min(w0, B - 0.35), e = (B - w) / 2; if (s > v) rect(F, C, 0, L, v, s); rect(F, C, 0, e, s, s + h); for (let i = 1; i < n; i++) rect(F, C, i * B - e, i * B + e, s, s + h); rect(F, C, L - e, L, s, s + h);
    for (let i = 0; i < n; i++) { const u0 = i * B + e, u1 = u0 + w, t = s + h; rect(G, o.pane || '#26313a', u0, u1, s, t, -D); F.quad(T, P(u0, s, 0), P(u0, s, -D), P(u0, t, -D), P(u0, t, 0)).quad(T, P(u1, s, -D), P(u1, s, 0), P(u1, t, 0), P(u1, t, -D)).quad(T, P(u0, s, 0), P(u1, s, 0), P(u1, s, -D), P(u0, s, -D)).quad(T, P(u0, t, -D), P(u1, t, -D), P(u1, t, 0), P(u0, t, 0));
      const f = o.frame || '#8b8d88'; for (let k = 1; k <= ba; k++) { const c = u0 + w * k / (ba + 1); rect(F, f, c - 0.035, c + 0.035, s, t, -D + 0.05); } for (let k = 1; k <= bu; k++) { const c = s + h * k / (bu + 1); rect(F, f, u0, u1, c - 0.035, c + 0.035, -D + 0.05); }
      if (o.sills) { const q = o.sills; F.quad(T, P(u0 - 0.1, s - 0.16, q), P(u1 + 0.1, s - 0.16, q), P(u1 + 0.1, s, q), P(u0 - 0.1, s, q)).quad(T, P(u0 - 0.1, s, q), P(u1 + 0.1, s, q), P(u1 + 0.1, s, 0), P(u0 - 0.1, s, 0)).quad(T, P(u0 - 0.1, s - 0.16, 0), P(u1 + 0.1, s - 0.16, 0), P(u1 + 0.1, s - 0.16, q), P(u0 - 0.1, s - 0.16, q)); } }
    v = s + h; } if (v < y1) rect(F, C, 0, L, v, y1);
  if (o.pil) { const [w, d] = o.pil, t = o.pilTop ?? y1; for (let i = 0; i <= n; i++) { const c = i * B, u0 = Math.max(0, c - w / 2), u1 = Math.min(L, c + w / 2); rect(F, T, u0, u1, y0, t, d); F.quad(T, P(u0, y0, 0), P(u0, y0, d), P(u0, t, d), P(u0, t, 0)).quad(T, P(u1, y0, d), P(u1, y0, 0), P(u1, t, 0), P(u1, t, d)).quad(T, P(u0, t, d), P(u1, t, d), P(u1, t, 0), P(u0, t, 0)); } }
}
/** A band that sticks out along a wall: plinth, cornice, edge of a roof. */
export function band(F, c, a, b, y, h, d) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.06) return; const ux = (a[0] - b[0]) / L, uz = (a[1] - b[1]) / L, nx = -uz, nz = ux, P = (u, v, q) => [b[0] + ux * u + nx * q, v, b[1] + uz * u + nz * q], e = Math.min(d, 0.5); F.quad(c, P(-e, y, d), P(L + e, y, d), P(L + e, y + h, d), P(-e, y + h, d)).quad(c, P(-e, y + h, d), P(L + e, y + h, d), P(L + e, y + h, 0), P(-e, y + h, 0)).quad(c, P(-e, y, 0), P(L + e, y, 0), P(L + e, y, d), P(-e, y, d)); }
/** An outline made smaller by d (for hipped roofs and set-back storeys). */
export function inset(p, d) { const s = Math.sign(area(p)); return p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], l1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, l2 = Math.hypot(b[0] - q[0], b[1] - q[1]) || 1, n1 = [-(q[1] - a[1]) / l1 * s, (q[0] - a[0]) / l1 * s], n2 = [-(b[1] - q[1]) / l2 * s, (b[0] - q[0]) / l2 * s], m = [n1[0] + n2[0], n1[1] + n2[1]], k = Math.max(0.5, (m[0] * n1[0] + m[1] * n1[1])); return [q[0] + m[0] / k * d, q[1] + m[1] / k * d]; }); }
/** A sloping roof round an outline: d in, h up, flat on top. */
export function hip(F, k, c, p, y, d, h) { const q = inset(p, d), s = area(p) > 0; for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length, A = [p[i][0], y, p[i][1]], B = [p[j][0], y, p[j][1]], D = [q[j][0], y + h, q[j][1]], E = [q[i][0], y + h, q[i][1]]; if (s) F.quad(c, B, A, E, D); else F.quad(c, A, B, D, E); } k.slab(c, q, 0.05, y + h); }
/** A whole house: walls all round (not where `skip(mx, mz, nx, nz)` says how high a neighbour stands), roof, cornice. */
export function house(F, G, k, p, y1, o = {}) {
  const s = area(p) > 0, n = p.length; for (let i = 0; i < n; i++) { const a = s ? p[i] : p[(i + 1) % n], b = s ? p[(i + 1) % n] : p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.06) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, q = o.next ? o.next(mx + nx * 0.7, mz + nz * 0.7) : 0; if (q >= y1 - 0.05) continue; const r = o.edge?.(mx, mz, nx, nz, L) ?? o; if (r) wall(F, G, a, b, q, y1, { ...o, ...r }); if (r && o.cornice) band(F, o.trim || o.col, a, b, y1 - o.cornice[0], o.cornice[0] + 0.05, o.cornice[1]); if (r && o.plinth && q < 0.1) { band(F, o.plinthCol || '#8f897b', a, b, -0.4, o.plinth + 0.4, 0.12); } }
  if (o.roof !== null) k.slab(o.roof || '#6b6d6b', p, 0.12, y1);
}
export { Build };
