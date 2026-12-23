// Berlin Life — gesundbrunnen/ufer: the old workshops for trams and buses on Uferstraße. Uferhallen (three brick halls with saw-tooth roofs, studios today) · Uferstudios (145 m of
// clinker with a gate in every bay, stages and rehearsal rooms for dance) · the chimney of the boiler house, seventy metres, over both. Outlines from the map, heights from the survey.
import { M, sign } from '../kit.js';
import { Skin, Panes, brick, frame, rect, on, at, rnd, PI } from './lib.js';

/** A flat polygon in city metres [x, y, z], turned so that it looks towards n [x, y, z]. */
export function face(k, P, col, n) { const [a, b, c] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], q = m[0] * n[0] + m[1] * n[1] + m[2] * n[2] < 0 ? [...P].reverse() : P; for (let i = 1; i < q.length - 1; i++) k.tri(q[0], q[i], q[i + 1], col); return k; }
/** Saw-tooth roof on a frame: n teeth between u0 and u1, glass to the north (+u), closed sides. */
export function saw(k, w, F, u0, u1, v0, v1, y, h, n, { roof = '#6f7072', wall = '#96573f', panes = 5 } = {}) {
  const s = (u1 - u0) / n, P = (u, v, q) => { const [x, z] = F.to(u, v); return [x, q, z]; }, N = [F.c, 0, F.s], L = v1 - v0, m = Math.max(1, Math.round(L / 6));
  for (let i = 0; i < n; i++) { const a = u0 + i * s, b = a + s - 0.25; face(k, [P(a, v0 - 0.2, y + 0.15), P(a, v1 + 0.2, y + 0.15), P(b, v1 + 0.2, y + h), P(b, v0 - 0.2, y + h)], roof, [0, 1, 0]); face(k, [P(b, v0, y), P(b, v1, y), P(b, v1, y + h), P(b, v0, y + h)], '#4d5352', N); face(k, [P(b + 0.25, v0, y + 0.15), P(b + 0.25, v1, y + 0.15), P(b, v1, y + 0.15), P(b, v0, y + 0.15)], roof, [0, 1, 0]);
    for (const [v, d] of [[v0, -1], [v1, 1]]) face(k, [P(a, v, y), P(b, v, y), P(b, v, y + h)], wall, [F.s * d, 0, -F.c * d]);
    for (let j = 0; j < m; j++) { const c = P(b + 0.05, v0 + (j + 0.5) * L / m, y + h * 0.54); w.add(c[0], c[1], c[2], Math.atan2(N[0], N[2]), L / m - 0.35, h * 0.72, [panes, 2], 0, 0.8); } }
  return k;
}
const BR = '#9a5b43', BD = '#7c4635', LIGHT = '#c9b79a', STEEL = '#3f4b49';
/** A sliding gate of boards and steel in a wall, w × h. */
export function gate(k, [x, z, yaw], w, h, col = '#4b6a5c', n = 2) { const [X, Z] = k.l(x, z), c = Math.cos(yaw), s = Math.sin(yaw), P = (u, d) => [X + u * c + d * s, Z - u * s + d * c]; let p = P(0, 0.05); k.box(col, w, h, 0.12, p[0], 0, p[1], yaw); for (let i = 0; i <= n * 3; i++) { p = P(-w / 2 + i * w / (n * 3), 0.13); k.box('#2e3533', i % 3 ? 0.05 : 0.12, h, 0.06, p[0], 0, p[1], yaw); } for (const y of [0.1, h * 0.55, h - 0.12]) { p = P(0, 0.13); k.box('#2e3533', w, 0.1, 0.07, p[0], y, p[1], yaw); } p = P(0, 0.16); k.box('#2e3533', w + 0.9, 0.12, 0.16, p[0], h + 0.05, p[1], yaw); return k; }

// ── Uferhallen: u from the street end into the yard, v westwards ──
export const HF = frame([-2200.4, -3714.3], [-2244.9, -3789.3]), HO = [-2235, -3728], DOOR = HF.to(-2.2, 9.7), DOOR_YAW = Math.atan2(-HF.c, -HF.s);
export const YARD = u => HF.to(u, -4.2);
const NORTH = [[-2251, -3684.2], [-2274.9, -3723.3], [-2277.5, -3721.8], [-2278.1, -3717.8], [-2276.2, -3714.8], [-2282.9, -3709.6], [-2251.6, -3657.9], [-2227.2, -3639.1], [-2220.6, -3651.8], [-2241.1, -3668]];
function hallen(g) {
  const [ox, oz] = HO, k = new Skin(ox, oz), m = new Skin(ox, oz), w = new Panes(ox, oz), E = rect(HF, 0, 87, 0, 19.4), W = rect(HF, 0, 102, 19.4, 58.9), big = { y: 1.5, h: 4.1, w: 4.6, g: [8, 6], arch: 0.5, fr: 0 };
  const side = { col: BR, base: 0.9, baseCol: BD, bay: 6.2, deep: 0.3, rows: [big], pil: { w: 0.7, d: 0.18, col: BD, y1: 7.6 } };
  k.house(w, E, 0, 7.6, { ...side, sides: (i, L) => (L < 30 ? { ...side, n: 3, rows: [{ ...big, skip: q => q === 1 }] } : { ...side, rows: [{ ...big, skip: (q, n) => q % 5 === 2 }] }) }); k.band(E, 7.2, 0.45, 0.22, LIGHT); saw(k, w, HF, 0.4, 86.6, 0.2, 19.2, 7.6, 2.7, 10);
  k.house(w, W, 0, 8.6, { ...side, rows: [{ ...big, h: 4.6 }], pil: { w: 0.7, d: 0.18, col: BD, y1: 8.6 }, sides: (i, L, a, b) => (Math.abs((a[0] + b[0]) / 2 + 2222) < 6 && L > 90 ? null : { rows: [{ ...big, h: 4.6 }] }) }); k.band(W, 8.2, 0.45, 0.22, LIGHT); saw(k, w, HF, 0.4, 101.5, 19.7, 58.6, 8.6, 3, 12);
  k.house(w, NORTH, 0, 6.6, { ...side, bay: 5.6, rows: [{ ...big, h: 3.6, w: 4 }], pil: { w: 0.6, d: 0.16, col: BD } }); k.band(NORTH, 6.2, 0.45, 0.22, LIGHT); k.cap(NORTH, 6.6, '#5f6264');
  // the front to the yard: a stepped gable over the middle gate, a lamp, the letters · gates down the long side, numbers on them
  const A = HF.to(0, 19.4), B = HF.to(0, 0), mid = on(A, B, 9.7, 0.02); { const [x, z, yaw] = on(A, B, 9.7, -0.2), [X, Z] = k.l(x, z); k.box(BR, 11, 1.5, 0.5, X, 7.6, Z, yaw).box(BR, 7.4, 1.3, 0.5, X, 9.1, Z, yaw).box(BR, 3.6, 1.1, 0.5, X, 10.4, Z, yaw).box(LIGHT, 11.3, 0.16, 0.7, X, 9.05, Z, yaw).box(LIGHT, 7.7, 0.16, 0.7, X, 10.35, Z, yaw).box(LIGHT, 3.9, 0.18, 0.7, X, 11.45, Z, yaw); }
  gate(m, mid, 4.4, 4.4, '#b7492f', 2); const [mx, mz] = m.l(...on(A, B, 10.9, 0.12)); m.box('#23292a', 1, 2.15, 0.1, mx, 0, mz, mid[2]); const C = HF.to(87, 0);
  for (let i = 0; i < 3; i++) { const p = on(B, C, 6.214 * (i * 5 + 2.5), 0.02); gate(m, p, 4.2, 4.6, ['#4b6a5c', '#c08a2e', '#3d5a72'][i]); g.add(at(sign(String(4 + i), 1.1, 1.3, { color: '#f3ecd9', day: 0.1, night: 0.4 }), ox, oz, on(B, C, 6.214 * (i * 5 + 2.5), 0.24), 5.4)); }
  g.add(at(sign('UFERHALLEN', 7.2, 0.95, { color: '#f3ecd9', day: 0.12, night: 1, font: '800 {s}px "Helvetica Neue", Arial, sans-serif' }), ox, oz, on(A, B, 9.7, 0.1), 8.35));
  // an old tram bogie as a bench, tyres with herbs, pallets, a canvas too big for its owner: along the long side
  const Y = (u, v) => m.l(...HF.to(u, v)), ry = HF.yaw; for (const u of [25, 27.2]) { const [x, z] = Y(u, -2); m.box('#5d4638', 0.14, 0.7, 2, x, 0.1, z, ry).box('#39393a', 0.9, 0.9, 0.12, ...Y3(Y(u, -1.3)), ry).box('#39393a', 0.9, 0.9, 0.12, ...Y3(Y(u, -2.7)), ry); } { const [x, z] = Y(26.1, -2); m.box('#8d6a45', 3.2, 0.1, 1, x, 0.86, z, ry); }
  for (let i = 0; i < 7; i++) { const [x, z] = Y(38 + i * 1.25, -1.1); m.cyl('#2c2c2e', 0.52, 0.52, 0.42, x, 0, z, 16).ball(['#5f7c40', '#77914c', '#506f3a'][i % 3], 0.4, x, 0.62, z, 8); } for (let i = 0; i < 9; i++) { const [x, z] = Y(62 + (i % 3) * 1.4, -1.4); m.box('#a5834f', 1.2, 0.13, 0.9, x, (i / 3 | 0) * 0.16, z, ry + rnd(i) * 0.2); } for (const u of [3, 34, 64]) { const [x, z] = Y(u, -0.7); m.cyl(STEEL, 0.05, 0.05, 1.1, x, 5.6, z, 6); }
  g.add(k.mesh(brick())); g.add(m.mesh(M.plain())); g.add(w.mesh());
}
const Y3 = ([x, z]) => [x, 0.05, z];

// ── Uferstudios: u from north-west to south-east, the yard and the Panke on the right hand ──
export const SF = frame([-2141.7, -3711.3], [-2035.6, -3809.7]), SO = SF.to(72, 8.6), BAY = 145.3 / 18, STUDIO = SF.to(BAY * 8.5 - 0.4, -2.6), STUDIO_YAW = Math.atan2(-SF.s, SF.c);
function studios(g) {
  const [ox, oz] = SO, k = new Skin(ox, oz), m = new Skin(ox, oz), w = new Panes(ox, oz), P = rect(SF, -0.45, 145.3, -0.4, 17.7), CL = '#8b4a3b', DK = '#5d332b', H = 7.9;
  const door = i => i % 3 === 2, o = { col: CL, base: 0.5, baseCol: DK, n: 18, deep: 0.35, pil: { w: 0.9, d: 0.22, col: CL, y1: 7 } };
  k.house(w, P, 0, H, { ...o, sides: (i, L) => (L < 30 ? { ...o, n: 2, rows: [{ y: 1, h: 4.6, w: 5.4, g: [7, 6] }] } : { ...o, rows: [{ y: 1.1, h: 4.4, w: 6.1, g: [9, 6], skip: door }, { y: 5.95, h: 0.75, w: 6.1, g: [9, 1], skip: q => !door(q) }] }) });
  for (const [y, h, d, c] of [[6.9, 0.18, 0.3, '#b9a583'], [7.3, 0.6, 0.12, DK], [7.86, 0.16, 0.34, '#b9a583']]) k.band(P, y, h, d, c); k.cap(P, H + 0.02, '#5d6062'); for (let i = 0; i < 36; i++) { const y = 0.6 + (i % 4) * 0.12; if (i < 4) k.band(P, 6.35 + i * 0.12, 0.06, 0.05, i % 2 ? DK : '#a35a45'); }
  for (let i = 0; i < 9; i++) { const c = SF.to(8 + i * 16, 8.7), [x, z] = k.l(...c); m.box('#8f9694', 9, 0.9, 3.4, x, H, z, SF.yaw).gable('#a9c0c6', 9.2, 1.3, 3.6, x, H + 0.9, z, SF.yaw); }
  const [a, b, c, d] = [SF.to(0, 0), SF.to(145.3, 0), SF.to(145.3, 17.3), SF.to(0, 17.3)]; for (let i = 0; i < 18; i++) if (door(i)) { const u = (i + 0.5) * BAY - 0.2; gate(m, on(a, b, u, 0.45), 4.8, 4.9, i === 8 ? '#d0a13a' : '#39505c', 2); gate(m, on(c, d, 145.3 - u, 0.45), 4.8, 4.9, '#39505c', 2); g.add(at(sign(String((i / 3 | 0) + 1), 1, 1.2, { color: '#f4eddb', day: 0.12, night: 0.5 }), ox, oz, on(a, b, u + 3.1, 0.66), 3.6)); }
  const [dx, dz, dy] = on(a, b, BAY * 8.5 - 0.4, 0.6), [X, Z] = m.l(dx, dz); m.box('#23292a', 1.1, 2.2, 0.1, X, 0, Z, dy).box('#d7d2c3', 2.2, 0.12, 1.5, X, 3.1, Z, dy);
  g.add(at(sign('UFERSTUDIOS', 8.5, 0.85, { color: '#f4eddb', day: 0.12, night: 1 }), ox, oz, on(a, b, BAY * 6 - 0.2, 0.75), 7.05)); g.add(at(sign('UFERSTUDIOS', 8.5, 0.85, { color: '#f4eddb', day: 0.12, night: 1 }), ox, oz, on(c, d, 40, 0.75), 7.05));
  { const [x, z] = m.l(-2162.6, -3713.4), y = Math.atan2(-0.88, -0.47); m.box('#2e3533', 0.08, 2.5, 0.08, x - 0.45, 0, z + 0.84, y).box('#2e3533', 0.08, 2.5, 0.08, x + 0.45, 0, z - 0.84, y); const b = sign('UFERSTUDIOS\nTanz · Eingang', 1.8, 0.7, { color: '#f4eddb', bg: '#8b4a3b', day: 0.15, night: 0.6 }); b.position.set(x + Math.sin(y) * 0.06, 2.05, z + Math.cos(y) * 0.06); b.rotation.y = y; g.add(b); }
  // benches of dance floor boards and a row of chairs in the yard
  for (const u of [50, 58, 80, 88]) { const [x, z] = m.l(...SF.to(u, -2.4)); m.box('#a9834f', 2.6, 0.09, 0.5, x, 0.42, z, SF.yaw).box('#39423f', 0.1, 0.42, 0.44, ...low(m.l(...SF.to(u - 1.1, -2.4))), SF.yaw).box('#39423f', 0.1, 0.42, 0.44, ...low(m.l(...SF.to(u + 1.1, -2.4))), SF.yaw); }
  g.add(k.mesh(brick())); g.add(m.mesh(M.plain())); g.add(w.mesh());
}
const low = ([x, z]) => [x, 0, z];

// ── The chimney ──
export const CHIM = [-2173.7, -3663.2];
function schornstein(g) { const k = new Skin(), m = new Skin(), H = 70, r = y => 2.15 - 0.85 * y / H; k.box('#7c4635', 5, 3.2, 5, 0, -0.5, 0); const P = []; for (let i = 0; i <= 14; i++) P.push([r(i * H / 14), 2.7 + i * (H - 2.7) / 14]); k.lathe('#a96a55', P, 0, 0, 0, 24); for (const y of [12, 26, 40, 54]) k.cyl('#8a5040', r(y) + 0.07, r(y) + 0.07, 0.5, 0, y, 0, 24); k.cyl('#8a5040', r(66) + 0.1, r(66) + 0.45, 1.6, 0, 66, 0, 24).cyl('#a96a55', r(68) + 0.4, r(70) + 0.3, 2.2, 0, 67.6, 0, 24).cyl('#2a2422', 1.2, 1.2, 0.1, 0, 69.8, 0, 20); for (let i = 0; i < 9; i++) m.cyl('#4a4644', r(8 + i * 7) + 0.09, r(8 + i * 7) + 0.09, 0.09, 0, 8 + i * 7, 0, 24); for (let i = 0; i < 150; i++) m.box('#4a4644', 0.4, 0.04, 0.05, 0, 3 + i * 0.43, r(3 + i * 0.43) + 0.14); g.add(k.mesh(brick())); g.add(m.mesh(M.metal())); }

export const UFER_MARKS = [
  { n: 'Uferhallen', x: HO[0], z: HO[1], yaw: 0, far: 900, near: 62, make: hallen },
  { n: 'Uferstudios', x: SO[0], z: SO[1], yaw: 0, far: 900, near: 60, make: studios },
  { n: 'Schornstein Uferstraße', x: CHIM[0], z: CHIM[1], yaw: 0, far: 3200, near: 14, make: schornstein },
];
void PI;
