// Berlin Life — Amsterdam (30 Dec 2026, roadmap 32): what is different there. The city itself is made like Berlin (tools/city/, tiles of the official
// 3D model) and lies in the same city metres, 60 km to the west: x = X_rd − 182000, z = 488000 − Y_rd.
export const AMS = i => i < -80;                    // number of a tile
export const inAms = x => x < -40000;               // metres
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** House colours per façade class (tools/city/build_tiles.py, style_ams): brick, and paint on some of the oldest. */
export const PALA = [
  ['#6b4436', '#7a4f3e', '#5e3d32', '#8a5a45', '#4e3c36', '#74523f', '#d6cdb8', '#3d3f3e', '#7d4a3a', '#8f6a52', '#5a4038', '#c4b89e', '#6f4a3c', '#83503f'],
  ['#8a5038', '#7b4632', '#94603f', '#6f3f30', '#a06a48', '#84503c', '#75492f'], ['#b5906c', '#a67c5c', '#c2a684', '#94654c', '#b8a78f', '#a5714f'], ['#b9b3a6', '#a8927a', '#c6c0b2', '#9c7458'],
  ['#8c5c48', '#b89f84', '#6d4a3e', '#c8c0b0', '#5a5450', '#a2745a', '#94705a'], ['#c9cac8', '#b6bbbe', '#a9aca8', '#8f7a6a', '#b8a898'], ['#9a8474', '#b0a698', '#a89c92', '#8a7466'], ['#a5714f', '#b58a68', '#8e5a44', '#b8966f', '#9a6448', '#a87c60'],
  ['#8d5a45', '#7f4b3a', '#9a6a50', '#a0725a', '#6e4a3c', '#ae8a6a', '#c6b89c', '#87533f', '#94604a', '#76503f'], ['#7c6a5c', '#6a5a50', '#8a8078'], ['#8a6450', '#7d5a48'], ['#8f5e48', '#a67a5c', '#b9a88c', '#86604e'], [], [], [], [],
].map(l => l.map(rgb));
/** Buildings everybody knows, by a point inside: [x, z, how far their middle may lie from it, façade class, colour]. The shape is the surveyed one. */
const NAMED = [[-60140, -10, 150, 8, '#8e4a34'], [-60775, 590, 45, 8, '#b9b09c'], [-61120, 2040, 70, 8, '#8f4d36'], [-61232, 462, 22, 10, '#7d4a38'], [-60322, 480, 35, 10, '#8a6a54'], [-60747, 545, 30, 10, '#a89a84'], [-60168, 616, 16, 10, '#7a4a38'], [-60640, 1312, 10, 10, '#a3785a'], [-60480, 480, 80, 8, '#94573a'], [-59790, 762, 10, 10, '#a06a4c'], [-60215, 250, 40, 10, '#8a5038']].map(([x, z, r, k, c]) => [x, z, r, k, rgb(c)]);
export function named(X0, Z0, wn, wb, wv, st2, tone) {
  const N = NAMED.filter(q => Math.abs(q[0] - X0) < 420 && Math.abs(q[1] - Z0) < 420); if (!N.length) return; const M = new Map(); for (let c = 0, o = 0; c < wn.length; o += wn[c++] + 1) { const m = M.get(wb[c]) || M.set(wb[c], [0, 0, 0, 0]).get(wb[c]); for (let i = 0; i < wn[c]; i++) { const L = Math.hypot(wv[(o + i) * 2 + 2] - wv[(o + i) * 2], wv[(o + i) * 2 + 3] - wv[(o + i) * 2 + 1]); m[0] += (wv[(o + i) * 2] + wv[(o + i) * 2 + 2]) / 2 * L; m[1] += (wv[(o + i) * 2 + 1] + wv[(o + i) * 2 + 3]) / 2 * L; m[2] += L; } }
  for (const [b, m] of M) { if (m[2] < 90) continue; const x = m[0] / m[2] + X0, z = m[1] / m[2] + Z0, q = N.find(q => Math.hypot(q[0] - x, q[1] - z) < q[2]); if (q) { st2[b] = q[3]; tone[b] = q[4]; } }
}
const CREAM = [228, 223, 206], TILE = [92, 60, 50];
// Outlines of a gable: [half the width, height], both 0…1, from the wall upwards
const STEP = [[1, 0], [1, .16], [.8, .16], [.8, .34], [.6, .34], [.6, .52], [.4, .52], [.4, .7], [.22, .7], [.22, 1]], NECK = [[1, 0], [1, .06], [.86, .1], [.66, .2], [.54, .34], [.5, .46], [.5, .84], [.5, .86], [.34, .94], [0, 1]], BELL = [[1, 0], [1, .08], [.92, .14], [.76, .3], [.62, .46], [.5, .6], [.43, .74], [.4, .86], [.3, .95], [0, 1]], SPOUT = [[1, 0], [.18, .82], [.18, 1]];
/** The gable on a narrow old house: a brick front above the gutter with a stone edge, a window and the hoisting beam. */
export function gableFront(B, [x0, z0, x1, z1, L, nx, nz], y, h, seed, C, st) {
  const k = (seed * 37 >> 2) % 10; if (st === 8 && k > 2) return beam(B, x0, z0, x1, z1, nx, nz, y - 1.1, seed); const P = st === 8 ? SPOUT : k < 3 ? NECK : k < 6 ? BELL : k < 7 ? STEP : k < 9 ? SPOUT : null; if (!P) return beam(B, x0, z0, x1, z1, nx, nz, y - 1.1, seed);
  const tx = (x1 - x0) / L, tz = (z1 - z0) / L, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = L / 2, D = .32, at = (s, yy, d) => [cx + tx * s + nx * d, y + yy * h, cz + tz * s + nz * d];
  const quad = (a, b, c, d, n, lay, col, uv) => { const o = [a, b, c, d].map((p, i) => B.v(p[0], p[1], p[2], ...n, ...(uv ? uv[i] : [[0, 0], [.06, 0], [.06, .06], [0, .06]][i]), lay, seed, 2, 230, ...col)), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], s = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2]; if (s > 0) B.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); else B.i.push(o[0], o[2], o[1], o[0], o[3], o[2]); };
  const N = [nx, 0, nz], wall = (a, b) => { const uv = [[-a[0], a[1]], [a[0], a[1]], [b[0], b[1]], [-b[0], b[1]]]; for (const [d, n] of [[.02, N], [-D, [-nx, 0, -nz]]]) quad(at(-a[0] * W, a[1], d), at(a[0] * W, a[1], d), at(b[0] * W, b[1], d), at(-b[0] * W, b[1], d), n, 13, C, uv.map(([s, v]) => [s * W / 3 + 4, v * h / 3.4 + 3])); };
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b[1] > a[1]) wall(a, b); for (const s of [-1, 1]) { const da = (b[0] - a[0]) * W, dh = (b[1] - a[1]) * h, l = Math.hypot(da, dh) || 1, n = [tx * s * dh / l, -da / l, tz * s * dh / l], e = .1, A = at(s * a[0] * W, a[1], e), E = at(s * b[0] * W, b[1], e); quad(A, E, at(s * b[0] * W, b[1], -D), at(s * a[0] * W, a[1], -D), n, 16, CREAM); const w = Math.min(.17, a[0] * W, Math.max(.02, b[0] * W)), f = (p, d) => at(s * Math.max(0, p[0] * W - d), p[1] - (dh < .02 ? .15 / h : 0), e); quad(A, E, f(b, dh < .02 ? 0 : w), f(a, dh < .02 ? 0 : w), N, 16, CREAM); } }
  // the attic window with its shutter-green doors, and the beam above it
  const w = Math.min(.55, W * .3), v0 = .1, v1 = Math.min(.5, v0 + 1.5 / h), box = (s0, s1, a, b, d, c, uv) => quad(at(s0, a, d), at(s1, a, d), at(s1, b, d), at(s0, b, d), N, uv ? 8 : 16, c, uv); if (h > 2.2) { box(-w - .1, w + .1, v0 - .1 / h, v1 + .1 / h, .05, CREAM); box(-w, w, v0, v1, .07, [120, 110, 100], [[.27, 3.24], [.73, 3.24], [.73, 3.8], [.27, 3.8]]); }
  beam(B, x0, z0, x1, z1, nx, nz, y + Math.min(.64, v1 + .32 / h) * h, seed);
}
/** The beam with its hook, for the furniture that does not go up the stairs. */
function beam(B, x0, z0, x1, z1, nx, nz, y, seed) {
  const L = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = .09, h = .22, d = .95, p = (s, yy, q) => [cx + tx * s + nx * q, y + yy, cz + tz * s + nz * q], F = (a, b, c, e, n) => { const o = [a, b, c, e].map((v, i) => B.v(...v, ...n, [0, .06, .06, 0][i], [0, 0, .06, .06][i], 16, seed, 2, 200, ...TILE)), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] > 0) B.i.push(o[0], o[1], o[2], o[0], o[2], o[3]); else B.i.push(o[0], o[2], o[1], o[0], o[3], o[2]); };
  F(p(-w, 0, d), p(w, 0, d), p(w, h, d), p(-w, h, d), [nx, 0, nz]); F(p(-w, h, 0), p(w, h, 0), p(w, h, d), p(-w, h, d), [0, 1, 0]); F(p(-w, 0, 0), p(w, 0, 0), p(w, 0, d), p(-w, 0, d), [0, -1, 0]); F(p(-w, 0, 0), p(-w, 0, d), p(-w, h, d), p(-w, h, 0), [-tx, 0, -tz]); F(p(w, 0, 0), p(w, 0, d), p(w, h, d), p(w, h, 0), [tx, 0, tz]);
}
