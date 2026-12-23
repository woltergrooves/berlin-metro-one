// Berlin Life — Friedrichshain: the Oberbaumbrücke (1896, Otto Stahn; restored 1995). Local x runs along the bridge to Friedrichshain, z to the side of the towers.
// Measures: piers, deck and gallery from OpenStreetMap (seven spans, the middle one 22 m; gallery 9.1 m wide under the U1), towers 34 m.
// The city is drawn flat, with the river as high as the street. So that you still see the bridge as it is: from the water a front stands before it,
// with the seven arches in their real size, and it can only be seen from outside. On the bridge itself you walk at 0 and look through it over the river.
import { M, put, sign } from '../kit.js';
import { F, Works, lancet, segment, moved, city } from './mats.js';

const BR = '#8d5545', DK = '#59332a', LT = '#a06a56', PL = '#d8cdb8', ST = '#b9ae9a', GR = '#98a09c', PI = Math.PI, BAY = 13 / 3, W0 = 1.35, W1 = 10.55, T = 0.7, TOP = 13.5;
export const BRIDGE = { x: 2497.3, z: 2022.1, yaw: 50.6 * PI / 180 };
const LEFT = Array.from({ length: 16 }, (_, i) => -11.3 - i * BAY), RIGHT = Array.from({ length: 25 }, (_, i) => 10.4 + i * BAY);
// the steel posts of the viaduct (CityRail.js puts one every 13 m under each track): each gets a brick pillar around it
const POSTS = []; for (let x = -71.3; x < 114; x += 13) POSTS.push([x, 6.75 + (x + 75) * 0.0027]); for (let x = 121.7 - 13; x > -76; x -= 13) POSTS.push([x, 3.85 + (x + 75) * 0.0023]);
const SPANS = [[-75.6, -62.9, 3.1], [-60.6, -44.0, 3.6], [-38.8, -20.4, 4.0], [-10.8, 9.6, 4.5], [19.0, 37.2, 4.0], [42.2, 58.6, 3.6], [61.2, 75.6, 3.1]], PIERS = [[-61.7, 2.3, 0], [-41.4, 5, 0], [-15.6, 9.6, 1], [14.3, 9.4, 1], [39.7, 4.8, 0], [59.9, 2.6, 0]], topAt = x => 5.5 - Math.abs(x) / 76 * 1.1;

/** One bay of the gallery wall: opening, bands, blind windows. s = 1 looks to +z, -1 to -z. */
function bay(k, x, z, s, sill) {
  const w = BAY + 0.02, O = lancet(3.3, sill, 5.5, 3.1), ry = s > 0 ? 0 : PI, Z = s > 0 ? z : z + T, f = s > 0 ? z + T : z, u = s > 0 ? 1 : -1;
  k.wall(BR, sill > 0 ? [[-w / 2, 0], [w / 2, 0], [w / 2, TOP - 0.9], [-w / 2, TOP - 0.9]] : [[-w / 2, 0], O[0], ...O.slice(1, -1), O.at(-1), [w / 2, 0], [w / 2, TOP - 0.9], [-w / 2, TOP - 0.9]], sill > 0 ? [O] : [], T, x, 0, Z, ry);
  k.band(DK, lancet(3.3, 5.5, 5.5, 3.1).slice(1), 0.26, 0.09, x, 0, f, ry); k.band(LT, lancet(3.95, 5.5, 5.5, 3.6).slice(1), 0.13, 0.14, x, 0, f, ry);
  for (const q of [-1, 0, 1]) { const P = lancet(0.72, 9.75, 11.15, 0.62, 4); k.face(PL, P, [], x + q * 1.12, 0, f + u * 0.02, ry); k.band(DK, P, 0.12, 0.08, x + q * 1.12, 0, f, ry); }
  k.box(LT, w, 0.2, 0.16, x, 9.28, f + u * 0.06).box(DK, w, 0.14, 0.24, x, 12.3, f + u * 0.1); for (let i = 0; i < 7; i++) k.box(LT, 0.3, 0.26, 0.18, x + (i - 3) * 0.62, 12.04, f + u * 0.08);
  if (sill > 0) k.box(ST, 3.3, 0.14, T + 0.16, x, sill, z + T / 2);
}
const pier = (k, x, z, s) => { const f = s > 0 ? z + T : z, u = s > 0 ? 1 : -1; k.box(BR, 0.62, 12.1, 0.3, x, 0, f + u * 0.14).box(ST, 0.78, 0.5, 0.42, x, 0, f + u * 0.18).box(LT, 0.72, 0.18, 0.38, x, 5.3, f + u * 0.16).box(DK, 0.78, 0.2, 0.44, x, 12.1, f + u * 0.18).spire(DK, 0.44, 1.3, x, 13.0, f + u * 0.12).box(BR, 0.62, 0.8, 0.4, x, 12.3, f + u * 0.12); };
/** Cross vault: where the vault from arch to arch is higher than the one along the walk it wins, so the edges between them are clean lines. */
function vault(k, x) {
  const w = BAY, d = W1 - W0 - 2 * T, zm = W0 + T + d / 2, R = (h, r) => (h * h + r * r) / (2 * h), arc = (q, h, r) => Math.sqrt(Math.max(0, R(h, r) ** 2 - (R(h, r) - h + Math.abs(q) * h) ** 2)), n = 12, m = 8, Q = [], q4 = (a, b, c, e) => Q.push(a, b, c, a, c, e);
  const U = a => arc(a, w / 2, 3.15), V = b => arc(b, d / 2, 3.35), B = a => { const h = d / 2, r = R(h, 3.35); return Math.min(1, Math.max(0, (Math.sqrt(Math.max(0, r * r - U(a) ** 2)) - (r - h)) / h)); }, P = (a, b, y) => [x + a * w / 2, 5.6 + y, zm + b * d / 2];
  for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, c = (i + 1) / n * 2 - 1, u = U(a), v = U(c), b0 = B(a), b1 = B(c); q4(P(a, -1, u), P(c, -1, v), P(c, -b1, v), P(a, -b0, u)); q4(P(a, b0, u), P(c, b1, v), P(c, 1, v), P(a, 1, u)); for (let j = 0; j < m; j++) { const f = j / m * 2 - 1, g = (j + 1) / m * 2 - 1; q4(P(a, f * b0, V(f * b0)), P(c, f * b1, V(f * b1)), P(c, g * b1, V(g * b1)), P(a, g * b0, V(g * b0))); } }
  k.tris('#cfc5ae', Q);
}
function ribs(k, x) { const d = W1 - W0 - 2 * T; const P = lancet(d, 4.6, 5.6, 3.35, 9); k.at(x, 0, W0 + T + d / 2, PI / 2).band(DK, P.slice(1, -1), 0.24, 0.36, 0, 0, -0.18).at(); }
function tower(k, m, x, z, round, r = 3.35) {
  // foot on the pier, square shaft with blind windows, gallery with battlements and four small turrets, drum, spire
  k.cyl(ST, 5.5, 5.3, 0.8, x, 0, z, 8).cyl(BR, 5.1, 4.9, 3.6, x, 0.8, z, 8).cyl(ST, 5.15, 4.7, 0.35, x, 4.4, z, 8); k.box(BR, r * 2, 15.3, r * 2, x, 3.5, z);
  for (let q = 0; q < 4; q++) { const a = q * PI / 2, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; for (const [w, y0, sp, ri] of [[1.15, 6.2, 9.9, 1.1], [1.15, 12.6, 16.2, 1.1]]) for (const u of [-1.55, 0, 1.55]) { const [X, Z] = at(u, r + 0.02), P = lancet(w, y0, sp, ri, 5); k.face(u === 0 && y0 > 10 ? '#2b2522' : PL, P, [], X, 0, Z, a); k.band(DK, P, 0.16, 0.12, X, 0, Z, a); } for (const y of [5.5, 11.7]) { const [X, Z] = at(0, r); k.box(LT, r * 2 + 0.2, 0.26, 0.24, X, y, Z, a); }
    for (let i = 0; i < 9; i++) { const [X, Z] = at((i - 4) * 0.8, r + 0.16); k.box(DK, 0.3, 0.9, 0.34, X, 17.9, Z, a); } for (let i = 0; i < 6; i++) { const [X, Z] = at((i - 2.5) * 1.35, r + 0.34); k.box(BR, 0.8, 0.95, 0.34, X, 20.4, Z, a).box(ST, 0.9, 0.12, 0.44, X, 21.35, Z, a); } const [X, Z] = at(r + 0.1, r + 0.1); k.cyl(BR, 0.3, 0.72, 1.3, X, 17.5, Z, 8).cyl(BR, 0.72, 0.72, 3.3, X, 18.8, Z, 8).spire(DK, 0.84, 2.5, X, 22.1, Z, 8); for (let i = 0; i < 4; i++) k.box(PL, 0.3, 1.2, 0.05, X + Math.sin(i * PI / 2) * 0.69, 19.6, Z + Math.cos(i * PI / 2) * 0.69, i * PI / 2); }
  k.box(DK, r * 2 + 0.8, 0.3, r * 2 + 0.8, x, 18.8, z).box(BR, r * 2 + 0.95, 1.4, r * 2 + 0.95, x, 19.1, z);
  const n = round ? 24 : 8, R = 2.75; k.cyl(BR, R, R, 5.7, x, 20.4, z, n).cyl(LT, R + 0.15, R + 0.15, 0.25, x, 21.9, z, n).cyl(DK, R + 0.05, R + 0.4, 0.5, x, 25.6, z, n).cyl(BR, R + 0.4, R + 0.4, 0.5, x, 26.1, z, n); const N = round ? 12 : 8; for (let i = 0; i < N; i++) { const a = (i + (round ? 0 : 0.5)) / N * PI * 2, d = round ? R + 0.02 : R * Math.cos(PI / 8) + 0.02, P = lancet(0.72, 22.5, 24.3, 0.7, 4); k.face(i % 2 ? '#2b2522' : PL, P, [], x + Math.sin(a) * d, 0, z + Math.cos(a) * d, a); k.band(DK, P, 0.12, 0.1, x + Math.sin(a) * d, 0, z + Math.cos(a) * d, a); const e = R + 0.24; k.box(BR, 0.7, 0.7, 0.32, x + Math.sin(a) * e, 26.6, z + Math.cos(a) * e, a); }
  k.spire(round ? '#7c4436' : '#844a3a', 2.55, 7.0, x, 26.6, z, round ? 24 : 8); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2; for (let j = 0; j < 6; j++) { const f = 1 - j / 7; k.box(DK, 0.16, 0.24, 0.2, x + Math.sin(a) * 2.5 * f, 26.8 + j * 1.0, z + Math.cos(a) * 2.5 * f, a); } }
  m.cyl('#caa64a', 0.05, 0.04, 2.2, x, 33.2, z, 6).ball('#caa64a', 0.24, x, 33.7, z, 10); if (round) m.box('#caa64a', 1.0, 0.5, 0.05, x + 0.2, 34.6, z).box('#caa64a', 0.34, 0.34, 0.05, x + 0.75, 34.9, z); else m.box('#caa64a', 0.9, 0.18, 0.05, x, 34.75, z).box('#caa64a', 0.2, 0.7, 0.05, x, 34.5, z);
}
/** What you see from the water: the seven arches. s = 1 the side of the towers, -1 the side of the city. */
function front(k, s) {
  const z = s > 0 ? 11.35 : -19.75, ry = s > 0 ? 0 : PI, b = z - s * 0.75, S = s > 0 ? SPANS : SPANS.map(([a, e, c]) => [-e, -a, c]).reverse(), top = [], n = 24; for (let i = 0; i <= n; i++) { const x = 76.2 - i * 152.4 / n; top.push([x, topAt(x)]); }
  const H = S.map(([a, e, c]) => [[a, 0.001], ...moved(segment(e - a, 0.9, c), (a + e) / 2), [e, 0.001]]), out = [[-76.2, 0]]; for (const h of H) out.push(...h); k.face(BR, [...out, [76.2, 0], ...top], [], 0, 0, z, ry);
  for (const [i, h] of H.entries()) { const steel = i === 3, [a, e, c] = S[i], P = moved(segment(e - a, 0.9, c), (a + e) / 2), Q = moved(segment(e - a + 1.3, 0.8, c + 0.55), (a + e) / 2); k.face(steel ? GR : LT, [...P, ...Q.reverse()], [], 0, 0, z + s * 0.03, ry); k.face('#241815', h, [], 0, 0, b, ry); const f = 0.84, m = (a + e) / 2; k.face('#7f8b8b', h.map(([x, y]) => [m + (x - m) * f, y * 0.74]), [], 0, 0, b + s * 0.02, ry); k.face('#45504e', [[m - (e - a) * 0.42, 0], [m + (e - a) * 0.42, 0], [m + (e - a) * 0.42, 0.5], [m - (e - a) * 0.42, 0.5]], [], 0, 0, b + s * 0.04, ry); }
  for (const [x0, w] of PIERS) { const x = x0 * s, h = topAt(x); k.face('#83493a', [[x - w / 2 + 0.2, 0], [x + w / 2 - 0.2, 0], [x + w / 2 - 0.2, h], [x - w / 2 + 0.2, h]], [], 0, 0, z + s * 0.05, ry); k.face(ST, [[x - w / 2, 0], [x + w / 2, 0], [x + w / 2, 0.7], [x - w / 2, 0.7]], [], 0, 0, z + s * 0.08, ry); }
  const C = [...top].reverse(); k.face(ST, [...C, ...[...C].reverse().map(([x, y]) => [x, y + 0.24])], [], 0, 0, z + s * 0.1, ry); k.face(DK, [...C.map(([x, y]) => [x, y - 0.42]), ...[...C].reverse().map(([x, y]) => [x, y - 0.24])], [], 0, 0, z + s * 0.07, ry);
}
function make(g) {
  const k = new Works(), m = new Works(), v = new Works(), sk = new Works(), l = new Works(), c = new Works();
  for (const E of [LEFT, RIGHT]) for (let i = 0; i < E.length; i++) { const x = E[i]; pier(k, x, W0, -1); pier(k, x, W1 - T, 1); if (i % 2 === 0) ribs(k, x); if (i === E.length - 1) continue; const q = (E[i] + E[i + 1]) / 2; bay(k, q, W0, -1, 0); bay(k, q, W1 - T, 1, 1.05); vault(v, q); if (i % 2) { m.cyl('#2b2f2e', 0.02, 0.02, 2.2, q, 6.5, 5.95, 5).cyl('#2b2f2e', 0.22, 0.05, 0.16, q, 6.48, 5.95, 10); l.ball('#ffe2b0', 0.17, q, 6.36, 5.95, 10); } }
  // parapet over the gallery, and the ends of the brick part
  for (const [a, b] of [[LEFT.at(-1), LEFT[0]], [RIGHT[0], RIGHT.at(-1)]]) { const w = b - a, x = (a + b) / 2; for (const z of [W0 + 0.2, W1 - 0.2]) { k.box(BR, w, 0.9, 0.4, x, TOP - 0.9, z).box(ST, w, 0.14, 0.56, x, TOP, z); } }
  for (const [x, s] of [[LEFT.at(-1), -1], [RIGHT.at(-1), 1]]) { k.at(x, 0, (W0 + W1) / 2, s * PI / 2); const O = lancet(5.4, 0, 5.2, 3.6), w = W1 - W0 + 0.5; k.wall(BR, [[-w / 2, 0], O[0], ...O.slice(1, -1), O.at(-1), [w / 2, 0], [w / 2, 11.2], [-w / 2, 11.2]], [], 0.6); k.band(DK, O, 0.35, 0.72, 0, 0, 0); for (const q of [-1, 1]) k.box(BR, 1.1, 14.3, 1.1, q * w / 2, 0, 0.2).box(ST, 1.3, 0.2, 1.3, q * w / 2, 14.3, 0.2).spire(DK, 0.8, 1.9, q * w / 2, 14.5, 0.2).box(BR, 1.1, 1.4, 0.5, q * 3.4, 11.2, 0.35); k.at(); }
  // pillars round the posts of the viaduct
  for (const [x, z] of POSTS) { if (x > LEFT[0] && x < RIGHT[0]) { m.box(GR, 0.72, 11.2, 0.72, x, 0, z).box(ST, 1.15, 0.7, 1.15, x, 0, z); continue; } k.cyl(ST, 0.86, 0.82, 0.62, x, 0, z, 12).cyl(BR, 0.56, 0.54, 5.2, x, 0.6, z, 14).cyl(DK, 0.56, 0.95, 0.7, x, 5.7, z, 14).box(ST, 1.7, 0.18, 1.7, x, 6.4, z).cyl(BR, 0.7, 0.7, 3, x, 6.5, z, 10); }
  // middle span: grey steel (Santiago Calatrava, 1995): frames that lean outwards, a deck of ribs
  const A = LEFT[0], B = RIGHT[0], n = 6, w = (B - A) / n; for (const [z, s] of [[W0 + 0.35, -1], [W1 - 0.35, 1]]) { m.box(GR, B - A, 1.5, 0.3, (A + B) / 2, 11.2, z).box('#b6bdb9', B - A, 0.12, 0.6, (A + B) / 2, 11.2, z).box('#b6bdb9', B - A, 0.12, 0.6, (A + B) / 2, 12.7, z).box(GR, B - A, 0.08, 0.08, (A + B) / 2, 13.5, z); for (let i = 0; i <= n; i++) { const x = A + i * w; m.bar('#aab2ae', [x, 0, z], [x, 11.3, z - s * 0.9], 0.26, 0.5); if (i < n) m.bar('#aab2ae', [x + w / 2, 11.3, z], [x, 6.4, z - s * 0.5], 0.14).bar('#aab2ae', [x + w / 2, 11.3, z], [x + w, 6.4, z - s * 0.5], 0.14); m.box(GR, 0.05, 0.8, 0.05, x, 12.75, z); } for (let i = 0; i < 44; i++) m.box(GR, 0.03, 0.7, 0.03, A + (i + 0.5) * (B - A) / 44, 12.8, z); }
  for (let i = 0; i <= 14; i++) m.box('#aab2ae', 0.16, 0.34, W1 - W0, A + i * (B - A) / 14, 10.85, (W0 + W1) / 2); m.box('#7f8784', B - A, 0.08, W1 - W0, (A + B) / 2, 11.2, (W0 + W1) / 2); for (let i = 0; i < 40; i++) m.box(GR, 0.04, 0.95, 0.04, A + (i + 0.5) * (B - A) / 40, 0.05, W1 - 0.35); m.box(GR, B - A, 0.08, 0.14, (A + B) / 2, 1.05, W1 - 0.35); for (let i = 0; i < 3; i++) l.box('#fff0d2', 1.4, 0.05, 0.16, A + (i + 0.5) * (B - A) / 3, 10.78, 5.95);
  tower(k, m, 14.7, 15.6, true); tower(k, m, -15.5, 15.6, false);
  // pier heads that stand out of the water, and the parapet on the side of the city (the river railing stays)
  for (const [x, w0, big] of PIERS) for (const s of [-1, 1]) { if (big && s > 0) continue; const z = s > 0 ? 10.6 : -19.4, L = big ? 3.6 : s > 0 ? 3.7 : 2.1, h = 1.0; c.slab(ST, [[x - w0 / 2, z], [x + w0 / 2, z], [x + w0 / 2, z + s * L * 0.45], [x, z + s * L], [x - w0 / 2, z + s * L * 0.45]], h); c.slab(BR, [[x - w0 / 2 + 0.2, z], [x + w0 / 2 - 0.2, z], [x, z + s * L * 0.8]], 0.25, h); }
  front(sk, 1); front(sk, -1); g.add(k.mesh(F.litBrick()), m.mesh(F.steel()), v.mesh(M.stone(), false), sk.mesh(F.skin(), false), l.mesh(M.glow(), false), c.mesh(M.stone())); v.g.length = 0;
  g.add(put(sign('OBERBAUMBRÜCKE', 4.4, 0.5, { color: '#e9dfc8', bg: '#3a2a22', font: '700 {s}px Georgia, serif' }), LEFT.at(-1) - 0.72, 9.9, (W0 + W1) / 2, -PI / 2), put(sign('OBERBAUMBRÜCKE', 4.4, 0.5, { color: '#e9dfc8', bg: '#3a2a22', font: '700 {s}px Georgia, serif' }), RIGHT.at(-1) + 0.72, 9.9, (W0 + W1) / 2, PI / 2));
}
export const mark = { n: 'Oberbaumbrücke', ...BRIDGE, far: 1700, near: 78, make };
/** Walls you bump into: [x0, z0, x1, z1] in city metres. */
export function blocks() { const L = [], add = (a, b, c, d) => L.push([...city(BRIDGE, a, b), ...city(BRIDGE, c, d)]); for (const E of [LEFT, RIGHT]) for (const x of E) { add(x - 0.5, W0, x + 0.5, W0); add(x - 0.5, W0, x - 0.5, W0 + T); add(x + 0.5, W0, x + 0.5, W0 + T); add(x - 0.5, W0 + T, x + 0.5, W0 + T); } for (let x = LEFT.at(-1); x < RIGHT.at(-1); x += 8) add(x, W1 - T, Math.min(x + 8, RIGHT.at(-1)), W1 - T); for (const [x, z] of POSTS) add(x - 0.7, z, x + 0.7, z); return L; }
