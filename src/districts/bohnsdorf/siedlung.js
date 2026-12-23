// Berlin Life — bohnsdorf/siedlung: the Gartenstadt Falkenberg (Bruno Taut, 1913 to 1916), called the Tuschkastensiedlung. Two parts: the Akazienhof, a narrow court of small houses, and the
// Gartenstadtweg, that climbs the slope between terraced gardens. Every house stands level and steps against its neighbour. Places and sizes from the survey (data.js), the colours from the palette
// the estate is known for; which house has which of them is our own arrangement. Doors, trellises, painted bands, chimneys with stripes, hedges, garden walls and steps.
import { M, sign, put } from '../kit.js';
import { ROWS, ANNEX, ground } from './data.js';
import { Skin, grid, house, mix, rnd, PI } from './lib.js';

const BLUE = '#4a6d8f', RED = '#8f4a3c', CAPUT = '#74443f', YEL = '#cda454', OCK = '#bd9358', GREEN = '#5a7559', OLIVE = '#7e8355', WHITE = '#e6e0d1', BLACK = '#34322f', ORANGE = '#b0694a', TILE = ['#7f4c40', '#875346', '#79473b', '#8b5b4b'];
/** w wall (a list goes house by house), fr frames, d doors, sh shutters, pat painted band in the colours pc, tr trellis, base plinth. */
const LOOK = {
  gelb: { w: [YEL], fr: WHITE, d: [BLUE, GREEN, RED], tr: WHITE, pat: 'zack', pc: [WHITE, CAPUT] }, rot: { w: [CAPUT], fr: '#f0dfae', d: [YEL, '#e8e0cc', BLUE], tr: WHITE, sh: '#e8dfc8' }, blau: { w: [BLUE], fr: WHITE, d: [ORANGE, YEL, WHITE], tr: WHITE, pat: 'raute', pc: [WHITE, YEL] },
  oliv: { w: [OLIVE], fr: WHITE, d: [RED, BLACK], tr: WHITE, sh: RED }, kopf: { w: [WHITE], fr: BLUE, d: [BLUE], pat: 'karo', pc: [BLUE, YEL] }, wasch: { w: ['#ddd2b6'], fr: CAPUT, d: [GREEN], pat: 'karo', pc: [BLACK, WHITE] }, ocker: { w: [ORANGE], fr: WHITE, d: [BLUE, BLACK, GREEN], tr: WHITE },
  creme: { w: ['#d6c79c'], fr: GREEN, d: [GREEN, RED], sh: GREEN }, zinnober: { w: ['#9d5743'], fr: WHITE, d: [BLACK, YEL], pat: 'streif', pc: [WHITE, BLUE] }, gruen: { w: [GREEN], fr: WHITE, d: [YEL, ORANGE], pat: 'zack', pc: [WHITE, YEL] },
  bunt: { w: [YEL, RED, BLUE, WHITE, OLIVE, ORANGE, BLUE], fr: WHITE, d: [BLUE, YEL, ORANGE, BLACK, RED, GREEN, YEL], tr: WHITE }, indigo: { w: ['#41607f'], fr: WHITE, d: [YEL, RED, ORANGE], tr: WHITE, pat: 'karo', pc: [WHITE, BLACK] }, weiss: { w: [WHITE], fr: RED, d: [RED], sh: RED },
  tor: { w: [CAPUT], fr: WHITE, d: [YEL], pat: 'raute', pc: [YEL, WHITE] }, moos: { w: ['#6c7e5e'], fr: WHITE, d: [YEL, CAPUT, WHITE], tr: WHITE }, sand: { w: [OCK], fr: WHITE, d: [GREEN, BLUE], sh: GREEN }, karo: { w: [YEL, YEL, CAPUT, CAPUT], fr: WHITE, d: [BLACK, BLUE], tr: WHITE, pat: 'karo', pc: [BLACK, WHITE] },
  erde: { w: ['#9a705a'], fr: WHITE, d: [GREEN, BLUE], big: 1 }, sand3: { w: ['#cbb584'], fr: WHITE, d: [RED, BLUE], big: 1 }, haus: { w: ['#e2dccd'], fr: BLACK, d: [RED], sh: BLACK, big: 1, pat: 'raute', pc: [BLACK, RED] }, lehm: { w: ['#b48d66'], fr: WHITE, d: [BLUE], big: 1, loggia: BLUE },
  ziegel: { w: ['#834d42'], fr: '#f0e6c8', d: [YEL, BLUE], big: 1, loggia: '#d3b46c', pat: 'karo', pc: [WHITE, BLACK] }, streif: { w: ['#4d7294'], fr: WHITE, d: [YEL], big: 1, pat: 'streif', pc: [WHITE, BLACK] },
};
/** The door that lost its colour: row, house (data.js), and the primer on it. */
export const BARE = [1, 2], PRIMER = '#b7ae9a';

/** One house of a row in city metres: corners, level, doors. */
function plan(r, i) {
  const [, cx, cz, L, D, a, e0, e1, top, rv, , f, n, look] = ROWS[r], t = a * PI / 180, c = Math.cos(t), s = Math.sin(t), to = (u, v) => [cx + u * c - v * s, cz + u * s + v * c], w = L / n, u0 = -L / 2 + i * w, u1 = u0 + w, um = (u0 + u1) / 2, gf = ground(...to(um, f * (D / 2 + 1))), gb = ground(...to(um, -f * D / 2)), base = Math.max(gf + 0.14, mix(gf, gb, 0.55)) + 0.02;
  const front = f > 0 ? [to(u0, D / 2), to(u1, D / 2)] : [to(u1, -D / 2), to(u0, -D / 2)], back = f > 0 ? [to(u1, -D / 2), to(u0, -D / 2)] : [to(u0, D / 2), to(u1, D / 2)], S = LOOK[look], left = i % 2 === 0, big = S.big || w > 6.6, du = big ? w / 2 : left ? 1 : w - 1, off = base - gf, yaw = Math.atan2(-s * f, c * f);
  return { to, w, D, u0, u1, um, base, gf, front, back, S, left, big, du, off, yaw, f, eF: f > 0 ? e1 : e0, eB: f > 0 ? e0 : e1, top, rv, wall: S.w[i % S.w.length], at: u => [mix(front[0][0], front[1][0], u / w), mix(front[0][1], front[1][1], u / w)] };
}
/** Where you stand at the door of house i in row r: x, z, yaw looking out, y = how high its floor lies above the ground there. */
export const doorOf = (r, i, d = 0) => { const p = plan(r, i), [x, z] = p.at(p.du), X = x + Math.sin(p.yaw) * d, Z = z + Math.cos(p.yaw) * d; return { x: X, z: Z, yaw: p.yaw, y: p.base - ground(X, Z) }; };

const flat = (k, A, B, u0, u1, v0, v1, col, d = 0.016) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, P = (u, y) => [A[0] + dx * u - dz * d, y, A[1] + dz * u + dx * d]; k.quad(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), col); };
/** One leaf, a square on its point. */
const leaf = (k, [A, B], u, v, s, col) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, P = (a, y, d) => [A[0] + dx * a - dz * d, y, A[1] + dz * a + dx * d]; k.quad(P(u - s, v, 0.07), P(u, v - s * 1.1, 0.13), P(u + s, v, 0.07), P(u, v + s, 0.1), col); };
/** A band of paint 0.7 m high between two storeys, or under the eaves. */
function band(k, A, B, w, y, S) {
  const [p, q] = S.pc, h = 0.68, L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, P = (u, v) => [A[0] + dx * u - dz * 0.018, v, A[1] + dz * u + dx * 0.018];
  if (S.pat === 'karo') { const n = Math.round(w / 0.34), b = w / n; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) flat(k, A, B, i * b, (i + 1) * b, y + j * h / 2, y + (j + 1) * h / 2, (i + j) % 2 ? p : q); }
  if (S.pat === 'streif') for (let j = 0; j < 3; j++) flat(k, A, B, 0, w, y + 0.05 + j * 0.22, y + 0.17 + j * 0.22, j === 1 ? q : p);
  if (S.pat === 'zack') { const n = Math.round(w / 0.62), b = w / n; for (let i = 0; i < n; i++) k.tri(P(i * b, y + 0.06), P((i + 1) * b, y + 0.06), P((i + 0.5) * b, y + h - 0.06), i % 2 ? q : p); flat(k, A, B, 0, w, y - 0.04, y + 0.04, p); }
  if (S.pat === 'raute') { const n = Math.max(1, Math.round(w / 1.7)), b = w / n; for (let i = 0; i < n; i++) for (const [s, c, d] of [[1, p, 0], [0.5, q, 0.006]]) { const u = (i + 0.5) * b, m = y + h / 2, R = v => [v[0] - dz * d, v[1], v[2] + dx * d]; k.quad(R(P(u - 0.62 * s, m)), R(P(u, m - 0.34 * s)), R(P(u + 0.62 * s, m)), R(P(u, m + 0.34 * s)), c); } }
}
/** Openings of one long side: h = height of the eaves over the floor. */
function openings(H, h, isFront, r, i) {
  const { S, w, big, du } = H, l = [], fr = S.fr, up = Math.min(3.62, h - 1.62), W = (u, v, ww, wh, o = {}) => l.push({ u, w: ww, v, h: wh, fr, deep: 0.12, bars: [1, 1], sill: '#d9d2c2', ...o });
  if (isFront) {
    const bare = r === BARE[0] && i === BARE[1]; l.push({ u: du, w: 1.02, v: 0, h: 2.16, door: bare ? PRIMER : S.d[i % S.d.length], lite: bare ? 0 : 0.36, fr, deep: 0.2, side: fr });
    if (big) { const n = Math.max(2, Math.round((w - 2) / 2.2 / 2) * 2), half = (w - 1.9) / 2, b = half / (n / 2), ys = h > 7.9 ? [0.92, 3.72, 6.4] : h > 4.7 ? [0.92, up] : [0.92]; for (const y of ys) for (let j = 0; j < n; j++) { const u = j < n / 2 ? (j + 0.5) * b : w - (n - j - 0.5) * b, log = S.loggia && y > 1 && (j === 0 || j === n - 1) && b > 1.7; log ? l.push({ u, w: 1.7, v: y - 0.85, h: 2.2, deep: 0.95, side: S.loggia, top: WHITE, back: S.loggia, rail: 0.9, railCol: S.loggia, sill: '#b9b1a0', in: [{ u: 0.85, w: 1.15, v: 0.12, h: 1.95, fr, bars: [1, 1] }] }) : W(u, y, 1.12, Math.min(1.36, h - y - 0.3)); } for (const y of ys.slice(1)) W(w / 2, y - 0.9, 0.86, 1.25, { bars: [1, 2] }); }
    else { const u2 = du < w / 2 ? w * 0.66 : w * 0.34; W(u2, 0.92, 1.5, 1.32, { bars: [2, 1] }); if (h > 4.6) for (const q of [0.27, 0.73]) W(w * q, up, 1.02, Math.min(1.26, h - up - 0.22)); if (h > 6.9) W(w / 2, 5.55, 0.8, 0.62, { bars: [1, 0], deep: 0.08 }); }
  } else { const n = Math.max(2, Math.round(w / 2.6)), ys = h > 7.9 ? [0.92, 3.72, 6.4] : h > 4.6 ? [0.92, up] : [0.92]; for (const y of ys) for (let j = 0; j < n; j++) l.push({ u: (j + 0.5) * w / n, w: 1.1, v: y, h: Math.min(1.3, h - y - 0.25), fr, p: 1 }); }
  return l;
}

function oneHouse(k, gl, r, i) {
  const H = plan(r, i), { to, D, u0, u1, S, wall, f, front, back, eF, eB, top, rv, w, du, off, big } = H, [, , , , , , , , , , hip, , n] = ROWS[r], m = k.mark(), mg = gl.mark(), V = (p, y) => [p[0], y, p[1]], tile = TILE[(r * 3 + (n > 1 ? 0 : i)) % 4], low = -1.5, first = i === 0, last = i === n - 1, lf = openings(H, eF, true, r, i);
  k.face(gl, ...front, 0, eF, wall, lf).face(gl, ...back, 0, eB, wall, openings(H, eB, false, r, i)); k.plain(...front, low, 0, '#8d8577').plain(...back, low, 0, '#8d8577'); flat(k, ...front, 0, Math.max(0, du - 0.56), 0, 0.34, '#7d766a', 0.03); flat(k, ...front, du + 0.56, w, 0, 0.34, '#7d766a', 0.03);
  if (S.pat) band(k, ...front, w, eF > 4.7 ? 2.66 : eF - 0.72, S);
  if (S.sh) for (const o of lf) if (!o.door && !o.in && o.v > 0.5 && o.w < 1.3 && o.h > 0.9) for (const q of [-1, 1]) flat(k, ...front, o.u + q * (o.w / 2 + 0.25) - 0.22, o.u + q * (o.w / 2 + 0.25) + 0.22, o.v - 0.03, o.v + o.h + 0.03, S.sh, 0.045);
  // party walls and gables, seen where the houses step
  const eP = f > 0 ? eF : eB, eN = f > 0 ? eB : eF, hp = first ? hip : 0, hq = last ? hip : 0; for (const [u, s, hh] of [[u0, -1, hp], [u1, 1, hq]]) { const a = to(u, -D / 2), b = to(u, D / 2), g = to(u, rv), lo = Math.min(eP, eN); if (s < 0) k.plain(a, b, low, lo, wall); else k.plain(b, a, low, lo, wall); if (hh) continue; const T = top - 0.06, tri = (A, B, C) => (s < 0 ? k.tri(A, B, C, wall) : k.tri(B, A, C, wall)); tri(V(a, lo), V(b, lo), V(g, T)); if (eP > lo) tri(V(b, lo), V(b, eP), V(g, T)); if (eN > lo) tri(V(a, eN), V(a, lo), V(g, T)); }
  // small windows in the free gables
  for (const [on, u, s] of [[first, u0, -1], [last, u1, 1]]) if (on && !hip) { const A = to(u, rv + s * 2.2), B = to(u, rv - s * 2.2), y = Math.min(eP, eN) + 0.35; if (top - y > 2.2) k.panes(gl, A, B, y, [{ u: 1.45, w: 0.85, v: 0, h: 1.1 }, { u: 2.95, w: 0.85, v: 0, h: 1.1 }], S.fr); k.panes(gl, A, B, 0, [{ u: 1, w: 0.95, v: 3.6 > y - 1.5 ? 0.95 : 3.6, h: 1.2 }, { u: 3.4, w: 0.95, v: 3.6 > y - 1.5 ? 0.95 : 3.6, h: 1.2 }], S.fr); }
  // roof
  const o = 0.42, x0 = u0 - (first ? 0.22 : 0), x1 = u1 + (last ? 0.22 : 0), sP = (top - eP) / (D / 2 - rv), sN = (top - eN) / (D / 2 + rv), yP = eP - o * sP, yN = eN - o * sN, a = to(x0, D / 2 + o), b = to(x1, D / 2 + o), c = to(x1, -D / 2 - o), d = to(x0, -D / 2 - o), R0 = to(x0 + hp, rv), R1 = to(x1 - hq, rv);
  k.quad(V(a, yP), V(b, yP), V(R1, top), V(R0, top), tile).quad(V(c, yN), V(d, yN), V(R0, top), V(R1, top), tile); if (hp) k.tri(V(d, yN), V(a, yP), V(R0, top), tile); if (hq) k.tri(V(b, yP), V(c, yN), V(R1, top), tile);
  k.plain(a, b, yP - 0.2, yP, WHITE).plain(c, d, yN - 0.2, yN, WHITE).quad(V(to(x0, D / 2), yP - 0.2), V(to(x1, D / 2), yP - 0.2), V(b, yP - 0.2), V(a, yP - 0.2), '#d8d1bf').quad(V(to(x1, -D / 2), yN - 0.2), V(to(x0, -D / 2), yN - 0.2), V(d, yN - 0.2), V(c, yN - 0.2), '#d8d1bf');
  for (const [on, u, s] of [[first && !hip, x0, -1], [last && !hip, x1, 1]]) if (on) { const A = to(u, -D / 2 - o), B = to(u, D / 2 + o), C = to(u, rv), q = 0.2, E = (p, y0, z, y1) => (s < 0 ? k.quad(V(p, y0 - q), V(z, y1 - q), V(z, y1), V(p, y0), WHITE) : k.quad(V(z, y1 - q), V(p, y0 - q), V(p, y0), V(z, y1), WHITE)); E(A, yN, C, top); E(C, top, B, yP); }
  // chimney in white with stripes, one for two houses
  if (i % 2 === 0) { const [x, z] = k.l(...to(n > 1 ? u1 - 0.1 : H.um + 1.2, rv + 0.25)), ry = -ROWS[r][5] * PI / 180; k.box(WHITE, 0.95, 1.75, 0.6, x, top - 0.7, z, ry).box(S.pc?.[0] || S.d[0], 0.99, 0.16, 0.64, x, top + 0.42, z, ry).box(S.pc?.[1] || S.d[0], 0.99, 0.16, 0.64, x, top + 0.72, z, ry).box('#6d655a', 1.05, 0.08, 0.7, x, top + 1.05, z, ry); }
  // the entrance: roof over the door, steps, trellis
  const [dx, dz] = k.l(...H.at(du)); k.at(dx, 0, dz, H.yaw); k.box(S.fr, 1.5, 0.07, 0.72, 0, 2.42, 0.36).box(tile, 1.56, 0.05, 0.78, 0, 2.49, 0.38); for (const q of [-0.62, 0.62]) k.bar(S.fr, [q, 2.0, 0.02], [q, 2.42, 0.6], 0.05); const st = Math.min(7, Math.max(1, Math.ceil(off / 0.18))); for (let j = 0; j < st; j++) k.box(j % 2 ? '#a9a294' : '#b3ac9e', 1.35, off / st * (j + 1) + 0.6, 0.31, 0, -off - 0.6, (st - j) * 0.31 - 0.155); k.at();
  if (S.tr && !big) { const q = du < w / 2 ? w - 0.62 : 0.62, x0 = q - 0.4, x1 = q + 0.4, T = Math.min(eF - 0.3, 5); for (let j = 0; j < 4; j++) flat(k, ...front, x0 + j * 0.26, x0 + j * 0.26 + 0.035, 0.4, 3.3, S.tr, 0.05); for (let j = 0; j < 7; j++) flat(k, ...front, x0 - 0.03, x1 + 0.05, 0.55 + j * 0.42, 0.585 + j * 0.42, S.tr, 0.055); if (rnd(r, i, 3) > 0.35) for (let j = 0; j < 34; j++) { const q = rnd(r, i, j), v = 0.3 + q * q * (T - 1), u = x0 - 0.12 + rnd(i, r, j) * 1.04, z = 0.06 + rnd(i, j) * 0.06; leaf(k, front, u, v, z, ['#5b6b48', '#6a7a54', '#50603f'][j % 3]); } }
  k.settle(m, H.base); gl.settle(mg, H.base); return H;
}

/** How deep the front garden is and what holds the slope: r → [metres, walls]. */
const GARDEN = { 1: [3.2, 0], 2: [3.2, 0], 10: [6, 2], 11: [6, 2], 12: [6, 2], 13: [5, 1], 14: [5, 1], 15: [5, 1], 16: [5, 1], 17: [5, 1], 25: [4, 0], 26: [4, 0], 27: [3.4, 0], 28: [3.4, 0], 29: [3.4, 0], 30: [3.4, 0], 31: [3.4, 0], 32: [4, 0] };
function garden(k, r, i, H) {
  const g = GARDEN[r]; if (!g) return; const { w, at, yaw, du } = H, nx = Math.sin(yaw), nz = Math.cos(yaw), P = (u, d) => { const p = at(u); return [p[0] + nx * d, p[1] + nz * d]; }, col = ['#56643f', '#5f6e48', '#505f3c'][(r + i) % 3];
  const rowOf = (d, c, hh, t, top) => { for (const [a, b] of [[0, du - 0.75], [du + 0.75, w]]) for (let u = a; u < b - 0.05;) { const e = Math.min(b, u + (top ? 1.7 : 0.72)), [x, z] = k.l(...P((u + e) / 2, d)), q = top ? 0 : rnd(x, z); k.box(q > 0.6 ? '#5a6845' : c, e - u + 0.01 + q * 0.05, hh + 0.3 + q * 0.09, t + q * 0.07, x, -0.3, z, yaw + (q - 0.3) * 0.05); if (top) k.box(top, e - u + 0.01, 0.07, t + 0.08, x, hh, z, yaw); u = e; } };
  rowOf(g[0], col, 0.82, 0.42); for (let j = 1; j <= g[1]; j++) rowOf(g[0] * j / (g[1] + 1), '#a08a72', 0.46, 0.24, '#c3b59c');
  for (let d = 1.4; d < g[0] + 0.6; d += 0.62) { const [x, z] = k.l(...P(du, d + Math.max(0, Math.ceil(H.off / 0.18) - 3) * 0.31)); k.box('#b0a898', 1.05, 0.34, 0.56, x, -0.3, z, yaw); }
  for (const q of [-0.62, 0.62]) { const [x, z] = k.l(...P(du + q, g[0])); k.box(H.S.fr, 0.11, 1.25, 0.11, x, -0.2, z, yaw).box(H.S.d[0], 0.16, 0.08, 0.16, x, 1.05, z, yaw); }
}
/** Beds for the flowers of the season (live.js): [x, z, number]. */
export function beds(part) { const l = []; ROWS.forEach((R, r) => { if (R[0] !== part || !GARDEN[r]) return; for (let i = 0; i < R[12]; i++) { const H = plan(r, i), nx = Math.sin(H.yaw), nz = Math.cos(H.yaw), d = GARDEN[r][0]; for (let j = 0; j < 9; j++) { const u = rnd(r, i, j) * H.w; if (Math.abs(u - H.du) < 0.9) continue; const p = H.at(u), q = 0.5 + rnd(j, i, r) * (d - 1.1); l.push([p[0] + nx * q, p[1] + nz * q, j + i + r]); } } }); return l; }

function part(g, o, F) {
  const k = new Skin(...o), gl = new Skin(...o); ROWS.forEach((R, r) => { if (!F(R, r)) return; for (let i = 0; i < R[12]; i++) garden(k, r, i, oneHouse(k, gl, r, i)); });
  // bays and porches on the garden side
  for (const [r, h, ...c] of ANNEX) { if (!F(ROWS[r], r)) continue; const P = [[c[0], c[1]], [c[2], c[3]], [c[4], c[5]], [c[6], c[7]]], S = LOOK[ROWS[r][13]], m = k.mark(), mg = gl.mark(), mid = [(c[0] + c[4]) / 2, (c[1] + c[5]) / 2], y = Math.min(h, 6.4), col = S.w[0], Q = house(k, gl, P, 0, y, col, (_, L) => (L > 1.7 && y > 2.4 ? [{ u: L / 2, w: Math.min(1.1, L - 0.7), v: 0.9, h: 1.25, fr: S.fr, p: 1 }, ...(y > 5 ? [{ u: L / 2, w: Math.min(1.1, L - 0.7), v: 3.6, h: 1.2, fr: S.fr, p: 1 }] : [])] : [])); k.band(Q, y - 0.04, 0.14, 0.16, WHITE).cap(Q.map(q => [mid[0] + (q[0] - mid[0]) * 1.12, mid[1] + (q[1] - mid[1]) * 1.12]), y + 0.1, TILE[r % 4]); Q.forEach((a, i) => k.plain(a, Q[(i + 1) % Q.length], -1.2, 0, '#8d8577')); const b = ground(...mid) + 0.05; k.settle(m, b); gl.settle(mg, b); }
  g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false));
}
const HOF = [10596, 12268], N = [10447, 12215], S = [10376, 12330];
/** Street signs and the board at the entrance of the court. */
function boards(g) { const p = [10622.4, 12218.6], k = new Skin(...HOF), [x, z] = k.l(...p), yaw = PI * 0.82; k.at(x, 0, z, yaw); for (const s of [-0.95, 0.95]) k.box('#3c4247', 0.08, 2.15, 0.08, s, 0, 0); k.box('#e9e3d2', 2.02, 1.25, 0.06, 0, 0.85, 0).box(YEL, 2.02, 0.1, 0.09, 0, 2.1, 0).box(BLUE, 0.67, 0.1, 0.1, -0.67, 2.1, 0).box(RED, 0.67, 0.1, 0.1, 0.67, 2.1, 0); k.at(); const m = sign('GARTENSTADT FALKENBERG\nBruno Taut  ·  1913 – 1916\nWelterbe der UNESCO seit 2008', 1.86, 1.05, { color: '#2b2a28', bg: '#e9e3d2' }); g.add(k.mesh(M.plain()), put(m, x + Math.sin(yaw) * 0.05, 1.47, z + Math.cos(yaw) * 0.05, yaw)); }
export const BOARD = [10621.5, 12216];
export const FALK_MARKS = [
  { n: 'Akazienhof', x: HOF[0], z: HOF[1], yaw: 0, far: 1500, near: 60, make: g => { part(g, HOF, R => R[0] === 0); boards(g); } },
  { n: 'Gartenstadtweg', x: N[0], z: N[1], yaw: 0, far: 1500, near: 60, make: g => part(g, N, (R, r) => R[0] === 1 && (r < 13 || r > 17 && r < 27)) },
  { n: 'Gartenstadtweg, up the hill', x: S[0], z: S[1], yaw: 0, far: 1500, near: 1, make: g => part(g, S, (R, r) => R[0] === 1 && (r >= 13 && r <= 17 || r >= 27)) },
];
export { ROWS };
