// Berlin Life — britz/taut: the Hufeisensiedlung (Bruno Taut and Martin Wagner, from 1925). The horseshoe itself: 22 stair wells in a curve, white, on the garden side loggias with
// blue walls, on the street side a blue strip over every coloured door, the attic with its small windows, both heads with rounded corners and shops, the way down to the pond.
// Around it the rows with the colours they really have (ROWS), and the Rote Front along Fritz-Reuter-Allee with its stair towers (RED).
import { M, sign, put } from '../kit.js';
import { Skin, grow, grid, house, mix, out, PI, rnd } from './lib.js';
import { RED, ROWS, TAUT_SKIP } from './data.js';

export { TAUT_SKIP };
const O = [2562, 7975], WHITE = '#efede4', BLUE = '#4d789f', BRICK = '#8f6152', GREY = '#73746f', DOORS = ['#a83a2c', '#d6a72c', '#2f5f96', '#3d7650'];
/** Outer and inner corner of every party wall, from the north head round to the south head. */
export const OUT = [[2622.2, 7907], [2605.6, 7901.3], [2589.2, 7897.3], [2571.7, 7894.6], [2554.7, 7893.4], [2536.5, 7893.9], [2518.6, 7898.1], [2499.3, 7908.3], [2483.9, 7922.9], [2473.1, 7938.9], [2466.5, 7956.9], [2464.4, 7976.9], [2466.9, 7996.4], [2474.5, 8014.2], [2485.8, 8029.8], [2502.2, 8044.3], [2521.1, 8052.8], [2540.8, 8056.6], [2558.4, 8056.4], [2575.6, 8054.7], [2592, 8051.7], [2608.1, 8047.1], [2624.7, 8041]];
export const INN = [[2618.5, 7917.6], [2602.7, 7912.4], [2587, 7908.5], [2570.6, 7905.9], [2554.6, 7905.2], [2538.2, 7905.4], [2523, 7909.1], [2506.1, 7917.6], [2492.7, 7930.1], [2483.5, 7943.9], [2477.6, 7959.5], [2475.9, 7976.6], [2478, 7993.4], [2484.6, 8008.7], [2494.3, 8022.3], [2508.5, 8034.4], [2524.4, 8041.9], [2541.3, 8045.4], [2557.4, 8045.1], [2573.5, 8043.6], [2589, 8040.5], [2604.3, 8036.4], [2620.2, 8030.6]];
/** Party walls with a way through on the ground floor. */
export const PASS = [7, 11, 15];
const N_HEAD = [[2626.2, 7951], [2637.9, 7951], [2637.9, 7915.9], [2637.3, 7914.3], [2636.2, 7913], [2634.8, 7912.1]], S_HEAD = [[2630, 8038.6], [2637.1, 8035.3], [2638.2, 8034.4], [2639, 8033.2], [2639.3, 8031.6], [2639.1, 7995.6], [2627.8, 7995.6], [2628, 8025.3], [2627.6, 8026.7], [2626.6, 8027.6]], N_IN = [[2624.4, 7920.4], [2625.7, 7921.5], [2626.1, 7923.2]];
const at = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), FLOOR = [1.15, 4.05, 6.95], TOP = 12.4;
/** Middle of the street side of stair well i, and which way out of the house is (yaw). */
export const door = i => { const a = OUT[i], b = OUT[i + 1], m = at(a, b, 0.5), l = len(a, b), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return { x: m[0] + n[0] * 1.9, z: m[1] + n[1] * 1.9, yaw: Math.atan2(-n[0], -n[1]), n, m }; };

function horseshoe(g) {
  const k = new Skin(...O), gl = new Skin(...O), win = { w: 1.5, h: 1.42, bars: [1, 0], sill: '#cfccc0' }, small = { w: 0.95, h: 0.5, bars: [0, 0], deep: 0.1 };
  for (let i = 0; i < 22; i++) {
    const a = OUT[i], b = OUT[i + 1], L = len(a, b), p = at(a, b, 0.5 - 1.45 / L), q = at(a, b, 0.5 + 1.45 / L), h = len(a, p), col = DOORS[(i * 3 + (i >> 2)) % 4], pa = PASS.includes(i), pb = PASS.includes(i + 1), way = u => ({ u, w: 1.3, v: 0, h: 2.6, deep: 0, open: 1 }), rows = [...grid(h, 3.9, FLOOR.map(y => y + 0.95), win), ...grid(h, 3.9, [10.75], small)], clear = (l, u) => l.filter(o => o.v > 3 || Math.abs(o.u - u) > 1.6);
    // street: two flats a floor, the stairs between them as a blue strip with brick edges
    k.face(gl, a, p, 0, TOP, WHITE, pa ? [...clear(rows, 0.65), way(0.65)] : rows).face(gl, q, b, 0, TOP, WHITE, pb ? [...clear(rows, h - 0.65), way(h - 0.65)] : rows);
    k.face(gl, p, q, 0, TOP, BLUE, [{ u: 1.45, w: 1.25, v: 0.5, h: 2.35, door: col, deep: 0.3, side: BRICK, fr: WHITE }, ...[3.7, 6.6, 9.3].map(v => ({ u: 1.45, w: 1.05, v, h: v > 9 ? 1.1 : 1.6, bars: [1, 1], deep: 0.12, fr: WHITE }))]);
    const D = door(i), [mx, mz] = k.l(...D.m), y = D.yaw + PI; k.at(mx, 0, mz, y); for (const s of [-1, 1]) k.box(BRICK, 0.24, TOP, 0.12, s * 1.5, 0, 0.04); k.box('#a9a69b', 2.1, 0.17, 1.15, 0, 0, 0.55).box('#b5b2a7', 1.8, 0.17, 0.8, 0, 0.17, 0.38).box('#b5b2a7', 1.6, 0.16, 0.45, 0, 0.34, 0.2).box('#d8d6cc', 1.9, 0.09, 0.75, 0, 3.02, 0.36); k.at();
    // garden: window, loggia, window for each of the two flats
    const c = INN[i + 1], d = INN[i], W = len(c, d), H = W / 2, list = []; for (let f = 0; f < 2; f++) for (let j = 0; j < 3; j++) { const m = H * (f + 0.5), lw = Math.min(3.1, H * 0.42), gap = pa && f === 1 || pb && f === 0; for (const s of [-1, 1]) { const u = m + s * (lw / 2 + (H - lw) / 4); if (!(j === 0 && gap && (f ? W - u < 2.2 : u < 2.2))) list.push({ ...win, w: 1.35, u, v: FLOOR[j] + 0.95 }); } list.push({ u: m, w: lw, v: FLOOR[j] - 0.1, h: 2.5, deep: 1.25, side: BLUE, top: '#dfe3e2', sill: '#b9b3a4', rail: 0.98, railCol: WHITE, back: BLUE, in: [{ u: lw * 0.3, w: 0.85, v: 0.1, h: 2.1, bars: [0, 1], deep: 0.06 }, { u: lw * 0.72, w: 1.2, v: 0.95, h: 1.25, bars: [1, 0], deep: 0.06 }] }); }
    for (let n = 0; n < 6; n++) list.push({ ...small, u: W * (n + 0.5) / 6, v: 10.75 }); if (pa) list.push(way(W - 0.65)); if (pb) list.push(way(0.65)); k.face(gl, c, d, 0, TOP, WHITE, list);
    for (let f = 0; f < 2; f++) { const lw = Math.min(3.1, H * 0.42), yaw = Math.atan2(-(d[1] - c[1]), d[0] - c[0]); for (const s of [-1, 1]) { const m = at(c, d, (H * (f + 0.5) + s * (lw / 2 + 0.13)) / W), [x, z] = k.l(...m); k.at(x, 0, z, yaw).box(BRICK, 0.26, 9.6, 0.14, 0, 0, 0.03).at(); } }
    // the way through: two walls and a ceiling
    if (pa) { const t = (P, Q, s) => { const l = len(P, Q); return at(P, Q, s / l); }, oa = OUT[i - 1], ia = INN[i - 1], o1 = t(a, b, 1.3), i1 = t(d, c, 1.3), o0 = t(a, oa, 1.3), i0 = t(d, ia, 1.3), V = (v, h) => [v[0], h, v[1]]; k.plain(o1, i1, 0, 2.6, BRICK).plain(i0, o0, 0, 2.6, BRICK).quad(V(o1, 2.6), V(o0, 2.6), V(i0, 2.6), V(i1, 2.6), '#d8d5ca').quad(V(o0, 2.6), V(o1, 2.6), V(i1, 2.6), V(i0, 2.6), '#d8d5ca').quad(V(o0, 0.03), V(i0, 0.03), V(i1, 0.03), V(o1, 0.03), '#a8a498').quad(V(o1, 0.03), V(i1, 0.03), V(i0, 0.03), V(o0, 0.03), '#a8a498'); }
  }
  // the two heads: shops below, flats above, round corners
  const ring = [...N_HEAD, ...OUT, ...S_HEAD, ...[...INN].reverse(), ...N_IN], n = ring.length, street = L => [...grid(L, 3.5, FLOOR.slice(1).map(y => y + 0.95), win), ...grid(L, 3.5, [10.75], small), ...grid(L, 4.4, [0.55], (i) => (i % 3 === 1 ? { w: 1.1, h: 2.4, door: DOORS[i % 4], v: 0.12, deep: 0.35, fr: WHITE } : { w: 3.2, h: 2.25, bars: [2, 0], fr: BLUE, deep: 0.25 }))];
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n], L = len(a, b); if (OUT.includes(a) && OUT.includes(b) || INN.includes(a) && INN.includes(b)) continue; const east = Math.abs(a[0] - b[0]) < 1.2 && a[0] > 2630 && L > 20, rest = L > 8 ? [...grid(L, 4, FLOOR.map(y => y + 0.95), win), ...grid(L, 4, [10.75], small)] : []; k.face(gl, a, b, 0, TOP, WHITE, east ? street(L) : a[0] < 2629 && b[0] < 2629 && L > 20 ? rest.filter(o => o.v > 4) : L < 12.5 && Math.abs(a[1] - b[1]) < 1 ? rest.filter(o => o.v > 5) : rest); }
  const R = out(ring); k.band(R, TOP - 0.05, 0.42, 0.42, '#e4e1d6').cap(grow(R, 0.42), TOP + 0.37, GREY).band(R, 0, 0.62, 0.05, BRICK); for (let i = 0; i < 22; i++) { const [x, z] = k.l(...at(at(OUT[i], OUT[i + 1], 0.5), at(INN[i], INN[i + 1], 0.5), 0.5)); k.box(BRICK, 1.7, 1.25, 0.6, x, TOP + 0.3, z, rnd(i) * 0.1 - door(i).yaw); }
  // single-storey shops on both sides of the opening
  const S1 = [[2620.4, 7951], [2620.5, 7964], [2633.4, 7963.9], [2633.3, 7951]], S2 = [[2621, 7995.6], [2633.8, 7995.6], [2633.8, 7983.7], [2621, 7983.8]]; for (const P of [S1, S2]) { const Q = house(k, gl, P, 0, 4.9, WHITE, (i, L, a, b) => (a[0] > 2633 && b[0] > 2633 ? [{ u: L * 0.24, w: 3.2, v: 0.55, h: 2.7, bars: [1, 0], fr: BLUE }, { u: L * 0.53, w: 1.2, v: 0.12, h: 2.5, door: BLUE, lite: 0.7 }, { u: L * 0.79, w: 3, v: 0.55, h: 2.7, bars: [1, 0], fr: BLUE }] : L > 10 ? grid(L, 4, [1.1], { w: 2.4, h: 1.9, bars: [1, 0], fr: BLUE }) : [])); k.band(Q, 4.75, 0.35, 0.35, '#e4e1d6').cap(grow(Q, 0.35), 5.1, GREY).band(Q, 0, 0.45, 0.05, BRICK); }
  // edges of the stairs that lead down to the pond, stone rim of the water, the stone for Bruno Taut
  for (let i = 0; i < 5; i++) k.box('#b9b6aa', 0.42, 0.14, 17, 2614.6 - i * 1.5 - O[0], -0.04, 7974.9 - O[1]); for (const s of [-1, 1]) k.box(WHITE, 8.4, 0.85, 0.32, 2611.8 - O[0], 0, 7974.9 + s * 9.2 - O[1]);
  const st = k.l(2611, 7959.4); k.at(...[st[0], 0, st[1]], 1.1).box('#8c8a84', 0.95, 1.35, 0.3).at();
  g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false));
  g.add(put(sign('INFOSTATION  HUFEISENSIEDLUNG', 7, 0.5, { color: '#2b4f7c' }), 2633.55 - O[0], 4.05, 7957.4 - O[1], PI / 2), put(sign('ZUM HUFEISEN', 5.4, 0.62, { color: '#2b4f7c' }), 2633.95 - O[0], 4.0, 7989.6 - O[1], PI / 2), put(sign('BRUNO TAUT\n1880 – 1938', 0.8, 0.5, { color: '#3a3936' }), st[0] + Math.sin(1.1) * 0.16, 0.85, st[1] + Math.cos(1.1) * 0.16, 1.1), put(sign('BACK-SHOP', 3, 0.42, { color: '#7a3226' }), 2639.32 - O[0], 3.55, 8003.8 - O[1], PI / 2), put(sign('CAFÉ', 1.7, 0.42, { color: '#7a3226' }), 2637.98 - O[0], 3.55, 7936.4 - O[1], PI / 2), put(sign('INFO-STATION', 2.9, 0.36, { color: '#2b4f7c' }), 2637.98 - O[0], 3.55, 7922.6 - O[1], PI / 2));
}

const WALL = ['#8a5044', '#ebe7da', '#dcc184', '#c79764', '#4f7aa3'], FRAME = ['#ecd9a0', '#9d3f30', '#efece2', '#f1ede0', '#efece2'], LEAF = ['#e4c04c', '#35618f', '#3f7550', '#8f2f26', '#d9d4c4'];
/** One street of terraced houses: 5 m wide, a door and a kitchen window in front, two windows above, a small one under the eaves, garden behind. */
function rows(g, key, f = () => true) {
  const { o, h } = ROWS[key], k = new Skin(...o), gl = new Skin(...o);
  h.filter(f).forEach(([ax, az, bx, bz, d10, f10, b10, r10, c], i) => {
    const A = [o[0] + ax / 10, o[1] + az / 10], B = [o[0] + bx / 10, o[1] + bz / 10], L = len(A, B), n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], D = d10 / 10, C = [B[0] - n[0] * D, B[1] - n[1] * D], E = [A[0] - n[0] * D, A[1] - n[1] * D], eF = Math.min(8.4, f10 / 10), eB = Math.min(8.2, b10 / 10), T = Math.max(r10 / 10, eF + 1.6), w = WALL[c], fr = FRAME[c], left = i % 2 === 0, U = u => (left ? u : L - u), wide = L > 5.6, V = (p, y) => [p[0], y, p[1]], m = 0.47;
    k.face(gl, A, B, 0, eF, w, [{ u: U(0.95), w: 0.98, v: 0.36, h: 2.12, door: LEAF[(c + (i >> 1)) % 5], fr, deep: 0.2, side: BRICK }, { u: U(L * 0.64), w: wide ? 2 : 1.6, v: 1.3, h: 1.35, fr, bars: [wide ? 2 : 1, 0] }, { u: U(L * 0.27), w: 1.1, v: 4.05, h: 1.35, fr }, { u: U(L * 0.73), w: 1.1, v: 4.05, h: 1.35, fr }, ...(eF > 7.2 ? [{ u: L / 2, w: 0.72, v: 6.45, h: 0.55, fr, bars: [0, 0], deep: 0.1 }] : [])]);
    k.face(gl, C, E, 0, eB, w, [{ u: L * 0.3, w: 1.5, v: 0.4, h: 2.15, fr, bars: [1, 1] }, { u: L * 0.74, w: 1.1, v: 1.3, h: 1.3, fr }, { u: L * 0.27, w: 1.15, v: 4.05, h: 1.35, fr }, { u: L * 0.73, w: 1.15, v: 4.05, h: 1.35, fr }]);
    const R0 = at(A, E, m), R1 = at(B, C, m), v = 0.4, fa = [A[0] + n[0] * v, A[1] + n[1] * v], fb = [B[0] + n[0] * v, B[1] + n[1] * v], ec = [C[0] - n[0] * v, C[1] - n[1] * v], ee = [E[0] - n[0] * v, E[1] - n[1] * v], yf = eF - v * (T - eF) / (D * m), yb = eB - v * (T - eB) / (D * (1 - m)), tile = ['#a06450', '#a96d57', '#9a604e'][i % 3];
    k.quad(V(fa, yf), V(fb, yf), V(R1, T), V(R0, T), tile).quad(V(ec, yb), V(ee, yb), V(R0, T), V(R1, T), tile).quad(V(fb, yf), V(fa, yf), V(A, yf + 0.02), V(B, yf + 0.02), '#ded9cb').quad(V(ee, yb), V(ec, yb), V(C, yb + 0.02), V(E, yb + 0.02), '#ded9cb').plain(fa, fb, yf - 0.12, yf, '#e4dfd0').plain(ec, ee, yb - 0.12, yb, '#e4dfd0');
    k.plain(B, C, 0, Math.min(eF, eB), w).tri(V(B, Math.min(eF, eB)), V(C, eB), V(R1, T), w).tri(V(B, Math.min(eF, eB)), V(R1, T), V(B, eF), w).plain(E, A, 0, Math.min(eF, eB), w).tri(V(E, eB), V(A, Math.min(eF, eB)), V(R0, T), w).tri(V(A, Math.min(eF, eB)), V(A, eF), V(R0, T), w); if (left) { const [x, z] = k.l(...R1); k.box(BRICK, 0.62, 1.15, 0.9, x, T - 0.35, z, Math.atan2(-(B[1] - A[1]), B[0] - A[0])); }
    const yaw = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), [x, z] = k.l(...at(A, B, U(0.95) / L)); k.at(x, 0, z, yaw).box('#b3afa3', 1.35, 0.18, 0.95, 0, 0, 0.45).box('#b3afa3', 1.35, 0.17, 0.5, 0, 0.18, 0.22).box(fr, 1.3, 0.07, 0.6, 0, 2.62, 0.3).at();
  }); g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false));
}

/** Rote Front: three storeys, oxblood, a stair tower for every house number. */
function rote(g, f) {
  const o = [2620, 7975], k = new Skin(...o), gl = new Skin(...o), RR = '#7e463b', fr = '#eee9da';
  for (const [no, P, h] of RED.filter(f)) {
    const Q = out(P.map(p => [o[0] + p[0] / 10, o[1] + p[1] / 10])), n = Q.length, T = Math.min(13.4, h), S = i => len(Q[(i + n) % n], Q[(i + 1) % n]), mx = Q.reduce((s, p) => s + p[0], 0) / n;
    Q.forEach((a, i) => { const b = Q[(i + 1) % n], L = S(i), east = b[1] < a[1] - 1 && a[0] > mx, west = b[1] > a[1] + 1 && a[0] < mx, tower = east && L < 4.4 && S(i - 1) < 2.6 && S(i + 1) < 2.6, bay = west && L > 4.4 && L < 7 && S(i - 1) < 2.6;
      const l = tower ? [{ u: L / 2, w: 1.15, v: 0.35, h: 2.2, door: DOORS[no / 2 % 4 | 0], deep: 0.25, fr }, ...[3.4, 6.2, 9].map(v => ({ u: L / 2, w: 1.1, v, h: 1.7, bars: [1, 2], fr }))] : bay ? [0, 1, 2].flatMap(j => [{ u: L * 0.27, w: 2.1, v: 1 + j * 2.9, h: 2.35, deep: 1, side: '#e9e4d4', back: '#e9e4d4', rail: 0.95, railCol: RR, in: [{ u: 1.05, w: 1.3, v: 0.12, h: 2.05, fr, p: 1 }] }, { u: L * 0.73, w: 2.1, v: 1 + j * 2.9, h: 2.35, deep: 1, side: '#e9e4d4', back: '#e9e4d4', rail: 0.95, railCol: RR, in: [{ u: 1.05, w: 1.3, v: 0.12, h: 2.05, fr, p: 1 }] }]) : L > 2.6 ? [...grid(L, 2.9, [1.95, 4.85, 7.75], { w: 1.35, h: 1.42, fr, p: east ? 0 : 1 }), ...grid(L, 2.9, [10.9], { w: 0.7, h: 0.45, fr, p: 1, bar: 0 })] : [];
      k.face(gl, a, b, 0, T, RR, l.filter(q => q.v + q.h < T - 0.3)); }); k.band(Q, T - 0.05, 0.3, 0.3, '#ded8c8').cap(grow(Q, 0.3), T + 0.25, GREY).band(Q, 0, 0.7, 0.04, '#6a5048');
  } g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false));
}

const row = (n, key, far, f) => ({ n, x: ROWS[key].o[0], z: ROWS[key].o[1], yaw: 0, far, near: 40, make: g => rows(g, key, f) });
export const TAUT_MARKS = [
  { n: 'Das Hufeisen', x: O[0], z: O[1], yaw: 0, far: 2200, near: 62, make: horseshoe },
  row('Hüsung', 'hues', 800), row('Dörchläuchtingstraße', 'sued', 800, q => q[0] > 0), row('Paster-Behrens-Straße', 'sued', 800, q => q[0] <= 0), row('Miningstraße', 'nord', 800),
  { n: 'Rote Front', x: 2620, z: 7975, yaw: 0, far: 1100, near: 24, make: g => rote(g, q => q[0] < 50) }, { n: 'Rote Front, south', x: 2620, z: 7975, yaw: 0, far: 1100, near: 1, make: g => rote(g, q => q[0] > 50) },
];
