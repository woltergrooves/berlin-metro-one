// Berlin Life — kulturforum/a_lib: whole houses from the outlines in a_data.js. raise() stacks the levels, gives them a front (lib.js skin), a glazed ground floor with piers, a band of stone
// at every storey that really stands out from the wall, and a parapet. Flat faces only, so that a block of eight storeys stays between 500 and 3,000 triangles.
import { M, sign, put, THREE } from '../kit.js';
import { Shell, skin, cell, grow, PI } from './lib.js';

export const SANS = '700 {s}px "Helvetica Neue", Arial, sans-serif', SERIF = '600 {s}px Georgia, "Times New Roman", serif';
export const pts = v => { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i] / 10, v[i + 1] / 10]); return P; };
/** The walls of an outline. An outline round a yard is cut open by a slit: both sides of the slit are left out. n = outwards, yaw = where the wall looks. */
export function edges(P, min = 0.05) { const L = [], same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.02; P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < min || P.some((p, j) => same(p, b) && same(P[(j + 1) % P.length], a))) return; const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; L.push({ a, b, l, n, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], yaw: Math.atan2(n[0], n[1]) }); }); return L; }
/** Point on a wall: u metres along it, d in front of it. */
export const on = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** A band along a wall from y0 to y1, d in front of it: front, top and underside. */
export function band(s, e, y0, y1, d, col, u0 = -d, u1 = e.l + d) { const A = on(e, u0, d), B = on(e, u1, d), C = on(e, u1), D = on(e, u0), q = (p, y) => [p[0], y, p[1]]; s.quad(q(A, y0), q(B, y0), q(B, y1), q(A, y1), col); s.quad(q(A, y1), q(B, y1), q(C, y1), q(D, y1), col); return s.quad(q(D, y0), q(C, y0), q(B, y0), q(A, y0), col); }
/** A pier in front of a wall, w wide, d deep, its middle at u. */
export function pier(s, e, u, w, d, y0, y1, col) { const A = on(e, u - w / 2, d), B = on(e, u + w / 2, d), C = on(e, u + w / 2), D = on(e, u - w / 2), q = (p, y) => [p[0], y, p[1]], f = (p, r) => s.quad(q(p, y0), q(r, y0), q(r, y1), q(p, y1), col); f(A, B); f(B, C); return f(D, A); }
/** A house door: a frame that stands out, two leaves of dark glass with long handles, a step, a number plate, a flat roof over it. */
export function door(s, e, u, col, seed = 0) { const dark = ['#22282a', '#2c2622', '#1e2a2c'][Math.abs(seed) % 3], at = (a, b, y0, y1, d, c) => { const A = on(e, a, d), B = on(e, b, d); s.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], c); }; pier(s, e, u - 1.32, 0.26, 0.3, 0, 3.1, col); pier(s, e, u + 1.32, 0.26, 0.3, 0, 3.1, col); band(s, e, 3.0, 3.28, 0.95, col, u - 1.6, u + 1.6); band(s, e, 0, 0.13, 0.75, '#a5a198', u - 1.5, u + 1.5); at(u - 1.2, u + 1.2, 0.13, 3.0, 0.1, '#8f9696'); for (const q of [-1, 1]) { const m = u + q * 0.59; at(m - 0.52, m + 0.52, 0.22, 2.42, 0.13, dark); at(m - q * 0.44 - 0.025, m - q * 0.44 + 0.025, 0.85, 1.75, 0.18, '#d5d8d6'); } at(u - 1.12, u + 1.12, 2.52, 2.92, 0.13, dark); at(u + 1.62, u + 1.86, 1.95, 2.15, 0.14, '#e9e7df'); }
/** Every Shell becomes one mesh, 'plain' is the stone of the kit. */
export const show = (g, S) => { for (const [n, s] of S) g.add(s.mesh(n === 'plain' ? M.stone() : skin(n))); return g; };
export const shells = () => { const S = new Map(); return { S, of: n => { let s = S.get(n); if (!s) S.set(n, (s = new Shell())); return s; } }; };
/** The house. o: skin, col (or a function of the level) · roof · base { h, skin, col, pier: colour, gap, deep } · line: colour of the bands, step: every how many storeys, d: how far they stand out ·
 *  st, bay: instead of those of the skin · side(e, level) → { skin, col } for single walls, null = as the others · deep: how far the ground floor stands back (an arcade on round columns). */
export function raise(D, o) {
  const { S, of } = shells(), pl = of('plain'), B = { h: 4.8, skin: 'shop', col: '#8d857a', gap: 6, ...o.base }, c0 = cell(o.skin), tops = [];
  for (const [f, top, ...v] of D[2]) {
    const P = pts(v), E = edges(P), y0 = f || (o.base === null ? 0 : B.h), st = (top - y0) / Math.max(1, Math.round((top - y0) / (o.st || c0.st))), col = typeof o.col === 'function' ? o.col(f, top) : o.col;
    if (!f && o.base !== null) { const Q = B.deep ? grow(P, -B.deep) : P, F = edges(Q); for (const e of F) of(B.skin).wall(e.a, e.b, 0, B.h, B.col, { bay: 3.6, st: B.h }); if (B.deep) pl.cap(P, B.h, B.under || '#b9b4a8', true); if (B.pier) for (const e of E) { if (e.l < 3) continue; const n = Math.max(1, Math.round(e.l / B.gap)); for (let i = 0; i <= n; i++) { const u = Math.min(e.l - 0.3, Math.max(0.3, i * e.l / n)); if (B.deep) { const [x, z] = on(e, u, -0.32); pl.box(B.pier, 0.62, B.h, 0.62, x, 0, z, e.yaw); } else pier(pl, e, u, 0.6, 0.12, 0, B.h, B.pier); } } if (!B.deep) for (const e of E) if (e.l > 1) band(pl, e, 0, 0.32, 0.06, B.pier || B.col); if (o.doors !== 0 && B.h > 4) for (const e of F) if (e.l > 14) door(pl, e, B.pier ? (Math.round(e.l / B.gap / 2) + 0.5) * e.l / Math.max(1, Math.round(e.l / B.gap)) : e.l / 2, B.pier || B.col, (D[0] + e.l) | 0); }
    for (const e of E) { const s = o.side?.(e, f, top), k = s?.skin || o.skin, c = cell(k), h = s?.st || (s ? (top - y0) / Math.max(1, Math.round((top - y0) / c.st)) : st); of(k).wall(e.a, e.b, y0, top, s?.col || col, { bay: s?.bay || (s ? c.bay : o.bay || c.bay), st: h, from: y0 }); if (o.line && e.l > 1.2) { const d = o.d ?? 0.16; for (let y = y0, i = 0; y < top - 1; y += st, i++) if (i % (o.step || 1) === 0) band(pl, e, y - (i ? 0.14 : 0.3), y + 0.14, i ? d : d + 0.14, s?.line || o.line); } if (e.l > 0.6) band(pl, e, top - 0.3, top + 0.55, 0.22, o.edge || o.line || col); }
    pl.cap(P, top, o.roof || '#8f8c84'); tops.push({ P, top });
  }
  return { S, of, pl, tops };
}
/** A round tower of glass (lifts, stairs): n sides, dark ribs at every storey. */
export function drum(H, x, z, r, y0, y1, { skin: k = 'sheer', col = '#c9cfce', roof = '#a9adac', n = 16 } = {}) { const P = Array.from({ length: n }, (_, i) => { const a = -i / n * PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), c = cell(k); H.of(k).ring(P, y0, y1, col, { ...c, bay: 2 * PI * r / n, from: y0 }); for (const e of edges(P)) { band(H.pl, e, y1 - 0.3, y1 + 0.3, 0.12, col, 0, e.l); } H.pl.cap(P, y1, roof); }
/** Plain letters on a wall that looks to yaw, d in front of the point x, z. */
export const word = (g, t, w, h, x, y, z, yaw, o = {}) => g.add(put(sign(t, w, h, { color: '#f2efe6', font: SANS, night: 0.8, ...o }), x + Math.sin(yaw) * (o.d ?? 0.3), y, z + Math.cos(yaw) * (o.d ?? 0.3), yaw));
export { THREE };
