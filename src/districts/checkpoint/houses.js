// Berlin Life — checkpoint/houses: the east side of Friedrichstraße from Zimmerstraße to Kochstraße. Outlines and heights from the survey, the look from the aerial view of 2025:
// no. 45 pale green with a roof like a boat over the corner · no. 44 the old house with the red roof, and no. 43 the tiled house of 1986 on the corner of Kochstraße: in these two the Mauermuseum.
import { Build, M, sign, put } from '../kit.js';
import { front, inset, sheet3 } from './lib.js';

export const MUSEUM = [-1231.5, 1340], OX = -1231, OZ = 1328;
const p = L => L.map(([x, z]) => [x - OX, z - OZ]), rep = (n, o) => Array.from({ length: n }, () => ({ ...o }));
const BOATW = p([[-1235.5, 1284.8], [-1235.3, 1286.2], [-1234.9, 1287.6], [-1234.5, 1289], [-1234, 1290.4], [-1233.5, 1291.8], [-1233, 1292.7], [-1232.5, 1293.6], [-1231.8, 1294.5], [-1231.2, 1295.3]]), BOATN = p([[-1215.8, 1301.8], [-1216.4, 1298.4], [-1217.5, 1295.5], [-1219, 1292.8], [-1221, 1290.5], [-1223.3, 1288.5], [-1225.5, 1287.1], [-1228.4, 1285.8], [-1232, 1285.1], [-1235.5, 1284.8]]), BOATS = p([[-1230.2, 1296.5], [-1227.8, 1298.4], [-1225.2, 1300], [-1222.3, 1301.1], [-1219.3, 1301.8]]);

function green(S, G) {
  const C = '#c6d3c9', W = '#f6f7f3', R = '#86543a', box = (P, h, y = 0) => S.slab(C, inset(P, 0.24), h, y), rim = (P, y) => { S.slab(W, P, 0.45, y, [inset(P, 0.55)]); S.slab(R, inset(P, 0.5), 0.12, y); };
  // the long front with its big square windows, then two storeys that step back
  const a = p([[-1234.05, 1304.1], [-1232.6, 1322.5], [-1230.9, 1322.3], [-1232.3, 1304]]), b = p([[-1232.3, 1304], [-1230.9, 1322.3], [-1229.1, 1322.2], [-1230.5, 1303.8]]), c = p([[-1230.5, 1303.8], [-1229.1, 1322.2], [-1216.2, 1321.3], [-1217.5, 1302.9]]); box(a, 21.1); box(b, 24.8); box(c, 28.2); S.slab('#b9beb8', a, 0.12, 21.05).slab('#b9beb8', b, 0.12, 24.75); rim(c, 28.2);
  const T = { col: C, trim: W, pane: '#39454a' }, sq = { h: 3.34, n: 5, w: 3, wh: 2.55, sill: 0.4, bars: [2, 2], belt: 0.16 }; front(S, G, a[0], a[1], 0, [{ h: 4.4, n: 5, w: 3.1, wh: 3.4, sill: 0.25, bars: [2, 1], belt: 0.3 }, ...rep(5, sq)], T); front(S, G, b[0], b[1], 21.1, [{ h: 3.7, n: 5, w: 2.9, wh: 2.3, sill: 0.5, bars: [4, 1], belt: 0.3 }], T); front(S, G, c[0], c[1], 24.8, [{ h: 3.4, n: 5, w: 2.9, wh: 2.2, sill: 0.4, bars: [4, 1], belt: 0.3 }], T);
  front(S, G, a[1], b[1], 0, [{ h: 21.1 }], T); front(S, G, b[1], c[1], 0, [{ h: 24.8 }], T); front(S, G, c[1], c[2], 0, [{ h: 28.2 }], T); front(S, G, a[3], a[0], 0, [{ h: 21.1 }], T); for (const [A, B, y] of [[a[0], a[1], 21.1], [b[0], b[1], 24.8]]) for (const q of [0.5, 0.95]) S.bar(W, [A[0] + 0.15, y + q, A[1]], [B[0] + 0.15, y + q, B[1]], 0.06);
  // sun blinds, some of them let down
  for (const [A, B, y] of [[b[0], b[1], 23.3], [c[0], c[1], 26.9]]) for (const i of [0, 1, 3]) { const t = (i + 0.5) / 5, d = [B[0] - A[0], B[1] - A[1]]; S.box('#f4f3ee', 0.75, 0.05, 3, A[0] + d[0] * t - 0.35, y + 0.25, A[1] + d[1] * t, 0.077); }
  // the narrow part, then the boat
  const n = p([[-1234.7, 1295.6], [-1234.1, 1303.2], [-1230.6, 1302.9], [-1217.8, 1302.9], [-1217.8, 1301.9]]), full = [...n, ...BOATS.slice().reverse(), ...p([[-1231.2, 1295.3]])]; S.slab(C, inset(full, 0.24), 28.2); rim(full, 28.2); front(S, G, n[0], n[1], 0, [{ h: 4.4, n: 2, w: 3, wh: 3.5, sill: 0.15, bars: [2, 1], belt: 0.25 }, ...rep(7, { ...sq, h: 3.4, n: 2, w: 3.1 })], T); front(S, G, full.at(-1), n[0], 0, [{ h: 28.2 }], T); front(S, G, n[1], n[2], 0, [{ h: 28.2 }], T);
  const boat = [...BOATW, ...BOATS, ...BOATN.slice(0, -1)]; S.slab(C, inset(boat, 0.24), 31.8, 0); rim(boat, 31.8); const band = [{ h: 4.4, n: 1, w: 1.2, wh: 3.5, sill: 0.2 }, ...rep(5, { h: 3.9, n: 1, w: 1.36, wh: 3.05, sill: 0.5, pane: '#51686a', belt: 0.4 }), { h: 7.9 }];
  BOATW.slice(0, -1).forEach((A, i) => front(S, G, A, BOATW[i + 1], 0, i < 5 ? band : [{ h: 31.8 }], T)); BOATN.slice(0, -1).forEach((A, i) => { const B = BOATN[i + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), k = Math.max(1, Math.round(L / 1.6)); front(S, G, A, B, 0, i > 6 ? band.map(f => (f.n ? { ...f, n: k, w: L / k - 0.12 } : f)) : [{ h: 4.4 }, ...rep(7, { h: 3.4, belt: 0.1 }), { h: 3.6 }], T); });
  // pointed white balconies in the corner between the two
  for (let i = 0; i < 6; i++) S.slab(W, [BOATW[5], n[0], BOATW[9]], 0.28, 4.4 + i * 3.9); S.slab(W, [BOATW[5], n[0], BOATW[9]], 0.3, 4.1);
  S.box('#cfd6d8', 5.6, 1.9, 2.4, 4.4, 31.8, -38.2, -0.55); for (let i = 0; i < 3; i++) S.box('#dfe4e4', 1.3, 0.35, 1.3, 8.4 + i * 1.5, 31.9, -34.6 + i * 1.1, -0.55);
}

function old(S, G) {
  const C = '#eee3c4', W = '#fffaf0', R = '#9c4230', P = p([[-1232.6, 1323], [-1230.5, 1349.1], [-1223.5, 1348.5], [-1217.1, 1348.2], [-1217.9, 1340.5], [-1218.6, 1333], [-1218.9, 1329.8], [-1219, 1328.6], [-1219.6, 1322], [-1225.7, 1322.5]]); S.slab(C, inset(P, 0.24), 19.8);
  front(S, G, P[0], P[1], 0, [{ h: 4.3, n: 8, w: 2.5, wh: 3.2, sill: 0.2, bars: [2, 1], belt: 0.3, col: '#dacfb2' }, { h: 4, n: 10, w: 1.2, wh: 2.45, sill: 0.8, bars: [2, 2], edge: 1 }, { h: 4, n: 10, w: 1.2, wh: 2.4, sill: 0.8, bars: [2, 2], edge: 1, belt: 0.22 }, { h: 3.9, n: 10, w: 1.2, wh: 2.2, sill: 0.85, bars: [2, 2], edge: 1 }, { h: 3.9, n: 20, w: 0.7, wh: 1.15, sill: 1.35, belt: 0.55 }], { col: C, trim: W });
  for (let i = 1; i < P.length; i++) front(S, G, P[i], P[(i + 1) % P.length], 0, [{ h: 19.8 }], { col: '#d9d0b8' });
  // the bay near the north end, three storeys high
  const A = P[0], d = [(P[1][0] - A[0]) / 26.2, (P[1][1] - A[1]) / 26.2], at = (u, v) => [A[0] + d[0] * u - d[1] * v, A[1] + d[1] * u + d[0] * v]; { const q = [at(1.2, 0.05), at(1.8, 0.75), at(5, 0.75), at(5.6, 0.05)], f = n => [{ h: 4, n, w: 1.05, wh: 2.4, sill: 0.8, bars: [2, 2] }, { h: 4, n, w: 1.05, wh: 2.4, sill: 0.8, bars: [2, 2], belt: 0.2 }, { h: 3.9, n, w: 1.05, wh: 2.2, sill: 0.85, bars: [2, 2], belt: 0.35 }]; S.slab(C, [at(1.5, -0.1), at(2, 0.5), at(4.8, 0.5), at(5.3, -0.1)], 11.9, 4.3).slab(W, [...q.map((v, i) => at([1, 1.7, 5.1, 5.8][i], [0, 0.9, 0.9, 0][i]))], 0.3, 4.1).slab('#8c9a90', q, 0.25, 16.2); front(S, G, q[1], q[2], 4.3, f(2), { col: C, trim: W }); front(S, G, q[0], q[1], 4.3, [{ h: 11.9 }], { col: C }); front(S, G, q[2], q[3], 4.3, [{ h: 11.9 }], { col: C }); }
  // red saddle roof with a hip towards the yard
  const r0 = [5.3, 23.6, -5.5], r1 = [7.5, 23.6, 20.5], E = (q, y) => [q[0], y, q[1]], w0 = [P[0][0] - 0.4, 20, P[0][1]], w1 = [P[1][0] - 0.4, 20, P[1][1]]; sheet3(S, R, [w0, w1, r1, r0]); sheet3(S, R, [r0, r1, E(P[3], 19.8), E(P[4], 19.8), E(P[8], 19.8)]); sheet3(S, C, [w0, r0, E(P[8], 19.8)]); sheet3(S, C, [w1, E(P[3], 19.8), r1]);
  for (let i = 0; i < 6; i++) S.box('#3c4448', 1.1, 0.12, 0.7, P[0][0] + 3.1 + i * 0.3, 21.75, P[0][1] + 3 + i * 4, 0.08); for (const z of [2, 14]) S.box('#b0755e', 1.2, 1.7, 0.7, 5.6 + z * 0.09, 22.8, z);
  // the narrow white house beside it, its roof rises to the back
  const Q = p([[-1230.5, 1349.1], [-1231, 1351.4], [-1230, 1355.1], [-1218.8, 1354.7], [-1218, 1354], [-1218.5, 1348.3]]), N = { col: '#e9e7df', trim: '#ffffff' }; S.slab('#dcd9cf', inset(Q, 0.24), 20.4); const F = [{ h: 4.2, n: 1, w: 1.7, wh: 3, sill: 0.15, bars: [2, 1], belt: 0.2 }, ...rep(4, { h: 3.4, n: 1, w: 1.25, wh: 1.9, sill: 0.85, bars: [2, 2], edge: 1 }), { h: 2.6, n: 1, w: 1.2, wh: 1.2, sill: 0.7, belt: 0.3 }]; front(S, G, Q[0], Q[1], 0, F, N); front(S, G, Q[1], Q[2], 0, F, N); front(S, G, Q[2], Q[3], 0, [{ h: 20.4 }], N);
  sheet3(S, R, [E(Q[0], 20.6), E(Q[1], 20.6), E(Q[2], 20.6), E(Q[3], 26.1), E(Q[5], 26.3)]); sheet3(S, N.col, [E(Q[2], 20.4), E(Q[3], 20.4), E(Q[3], 26.1), E(Q[2], 20.6)]); sheet3(S, N.col, [E(Q[3], 0), E(Q[4], 0), E(Q[4], 26.3), E(Q[3], 26.1)]); sheet3(S, N.col, [E(Q[4], 19), E(Q[5], 19), E(Q[5], 26.3), E(Q[4], 26.3)]); sheet3(S, N.col, [E(Q[5], 19), E(Q[0], 19), E(Q[0], 20.6), E(Q[5], 26.3)]); S.box('#b0755e', 0.8, 1.6, 1.3, 7.5, 24.2, 23.5);
}

function tiled(S, G) {
  // corner of Kochstraße: a light grid over the lower storeys of the corner, blue-grey tiles over and beside it
  const B = '#b3c4c5', L = '#e8e2d9', K = '#c4a79c', P = p([[-1227.7, 1359.9], [-1228.5, 1361.9], [-1228.2, 1363.8], [-1229.3, 1364], [-1228.8, 1371.9], [-1223.2, 1371.4], [-1223.2, 1370.1], [-1214.7, 1369.8], [-1214.4, 1363.2], [-1214.3, 1360.3]]); S.slab(B, inset(P, 0.24), 24.4); S.slab('#c9cfcc', P, 0.5, 24.2, [inset(P, 0.5)]).slab('#8d8576', inset(P, 0.45), 0.1, 24.4);
  const w = { h: 3.4, w: 1.3, wh: 1.75, sill: 0.95, bars: [3, 2] }, g0 = { h: 4, w: 2.2, wh: 3.1, sill: 0.15, bars: [2, 1], belt: 0.3, col: '#8f9a9a', beltCol: K }, T = { col: B, trim: '#f1efe8' }, lower = n => [{ ...g0, n: Math.ceil(n / 2) }, ...rep(4, { ...w, n, col: L, belt: 0.14, beltCol: K }), ...rep(2, { ...w, n, belt: 0.08, beltCol: '#b9c9c8' })], upper = n => [{ ...g0, n: Math.ceil(n / 2) }, ...rep(6, { ...w, n, belt: 0.08, beltCol: '#b9c9c8' })];
  front(S, G, P[3], P[4], 0, lower(4), T); front(S, G, P[4], P[5], 0, lower(3), T); front(S, G, P[6], P[7], 0, upper(4), T); front(S, G, P[1], P[2], 0, [{ h: 24.4 }], T); front(S, G, P[0], P[1], 0, [{ h: 24.4 }], T); front(S, G, P[2], P[3], 0, [{ h: 24.4 }], T); front(S, G, P[5], P[6], 0, [{ h: 24.4 }], T); front(S, G, P[7], P[8], 0, [{ h: 24.4 }], T); front(S, G, P[8], P[9], 0, [{ h: 24.4 }], T); front(S, G, P[9], P[0], 0, [{ h: 24.4 }], T);
  // the ribs of the light grid
  for (let i = 0; i <= 4; i++) { const t = i / 4; S.box(L, 0.2, 13.6, 0.24, P[3][0] + (P[4][0] - P[3][0]) * t - 0.06, 4, P[3][1] + (P[4][1] - P[3][1]) * t); } for (let i = 0; i <= 3; i++) { const t = i / 3; S.box(L, 0.24, 13.6, 0.2, P[4][0] + (P[5][0] - P[4][0]) * t, 4, P[4][1] + (P[5][1] - P[4][1]) * t + 0.06); }
}

export const HOUSES = { n: 'Mauermuseum', x: OX, z: OZ, yaw: 0, far: 800, near: 1, make(g) {
  const S = new Build(), G = new Build(); green(S, G); old(S, G); tiled(S, G); g.add(S.mesh(M.stone()), G.mesh(M.glass()));
  const ry = -PIH + 0.08; g.add(put(sign('MAUERMUSEUM', 9.5, 0.72, { color: '#20262b', night: 0.5 }), -1.02, 4.05, 9.2, ry), put(sign('HAUS AM CHECKPOINT CHARLIE', 11, 0.5, { color: '#8c2f26', night: 0.5 }), -0.72, 8.62, 9.2, ry)); } };
const PIH = Math.PI / 2;
/** Small circles on the walls of these houses only (rule of tools/district/lost.mjs). */
export const HOUSE_SKIP = [[-1232.5, 1313.2, 5.8, 0], [-1222.7, 1288.95, 1, 0], [-1223.3, 1348.55, 1, 0], [-1217.15, 1360.1, 0.6, 0], [-1228, 1362.5, 0.95, 0], [-1223.2, 1370.7, 0.6, 0]];
