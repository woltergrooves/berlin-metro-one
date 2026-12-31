// Berlin Life — muellerstrasse/extras: what makes single houses themselves: the towers of St. Joseph, the brick shafts of the old Karstadt, Bornemann's hall on stilts, the seat of Bayer, the glass corner of the Alhambra, a round hall of glass. c: docs/STREETS.md.
//   Outlines of what the survey does not have (Ostender Straße 1, the hall of the town hall, the parts of Bayer): OpenStreetMap. block() takes them in city metres.
import { Build, M } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** The w metres of the wall near (x, z) that end at its corner near (cx, cz): [wall, from, to]. */
const end = (c, x, z, cx, cz, w) => { const a = c.wall(x, z), [X, Z] = c.at(cx, cz), p = (X - a.e.a[0]) * a.e.t[0] + (Z - a.e.a[1]) * a.e.t[1]; return p < a.e.l / 2 ? [a, 0.15, w] : [a, a.e.l - w, a.e.l - 0.15]; };
/** A building by its outline in city metres: walls all round, a flat roof, and a ceiling when it does not stand on the ground. */
function block(c, pts, y0, y1, col, style, { roof = '#8b8d8b', skin = 'gravel', rim = 0, ...o } = {}) {
  let p = pts.map(q => c.at(...q)); if (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0) p = p.reverse();
  p.forEach((a, i) => c.f.wall(a, p[(i + 1) % p.length], y0, y1 + rim, col, style, o)); c.f.flat([p], y1, roof, skin); if (y0 > 1) c.f.face(p.map(a => [a[0], y0, a[1]]), '#8f908c', 'wall', (x, y) => y > 0);
}
const far = (c, k, m = M.stone()) => c.far.add(k.mesh(m));

/** A straight front before walls that the survey broke into pieces: s0, s1 along the road, o how far out, both in metres of the lines 0.72x + 0.69z and 0.69x - 0.72z. */
const before = (c, s0, s1, o, y1, col, style, base, st) => { const q = (s, d) => [(0.72 * s + 0.69 * d) / 0.9945, (0.69 * s - 0.72 * d) / 0.9945], Q = [q(s0, o), q(s1, o), q(s1, o - 1.6), q(s0, o - 1.6)]; block(c, Q, 0, 3.6, base, 'shop', { st: 3.6 }); block(c, Q, 3.6, y1, col, style, { st, roof: '#a9a194' }); };

export const EXTRA = {
  // 128 and 128 A: concrete flats in steps, loggias on the left, plain windows on the right
  m128: c => { before(c, -5488.8, -5480, -46, 26.9, '#e3e2dd', 'balcony', '#b9b7b0', 2.91); before(c, -5480, -5467.2, -47.5, 24.2, '#dcdbd5', 'beton', '#a9a7a0', 2.94); }, m128a: c => before(c, -5467.2, -5450.9, -47.5, 22.9, '#c6c5c0', 'beton', '#8f8e8a', 3.2),
  // St. Joseph: two square towers with tents of green copper, bells behind double arches, a gallery under the gable, three tall windows, one portal
  m161: c => {
    const S = '#a79f91', L = '#c0b8a8', k = new Build(), T = [[-3022, -2815], [-3006, -2800]].map(p => c.wall(...p)), mid = c.wall(-3013, -2808), yaw = mid.yaw;
    for (const w of T) {
      const [X, Z] = P(w.e, w.e.l / 2, -2.9), h = 3.2, q = [[-h, h], [h, h], [h, -h], [-h, -h]].map(([a, b]) => [X + Math.cos(yaw) * a + Math.sin(yaw) * b, Z - Math.sin(yaw) * a + Math.cos(yaw) * b]);
      for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; c.f.wall(a, b, 21.5, 26, S, 'kalk'); c.f.wall(a, b, 26, 31.6, S, 'schall', { st: 5.6, bay: 3.05 }); c.f.wall(a, b, 31.6, 32.4, L, 'kalk'); }
      k.at(X, 0, Z, yaw); for (const y of [21.4, 25.7, 32.2]) k.box(L, 6.6, 0.34, 6.6, 0, y, 0); k.spire('#83ad98', 4.75, 4.2, 0, 32.5, 0, 4); k.cyl('#8a8f86', 0.05, 0.03, 1.5, 0, 36.6, 0, 6).box('#8a8f86', 0.6, 0.07, 0.07, 0, 37.5, 0); k.at();
      patch(c, w.e, w.e.l / 2 - 1.2, w.e.l / 2 + 1.2, 6, 12.6, S, 'rund3', { st: 6.6, bay: 2.4 }, 0.06); patch(c, w.e, w.e.l / 2 - 2, w.e.l / 2 + 2, 15.6, 18.4, S, 'galerie', { st: 2.8 }, 0.06);
    }
    const A = P(T[0].e, T[0].e.l / 2), B = P(T[1].e, T[1].e.l / 2), X = (A[0] + B[0]) / 2, Z = (A[1] + B[1]) / 2, D = Math.max(0, (mid.x - c.m[0] - X) * Math.sin(yaw) + (mid.z - c.m[1] - Z) * Math.cos(yaw)), w = Math.hypot(A[0] - B[0], A[1] - B[1]) - 6, F = (x, z) => [X + Math.cos(yaw) * x + Math.sin(yaw) * (z + D), Z - Math.sin(yaw) * x + Math.cos(yaw) * (z + D)], wall = (y0, y1, s, o) => c.f.wall(F(-w / 2, 0.1), F(w / 2, 0.1), y0, y1, S, s, o);
    wall(0, 7.6, 'kalk'); wall(7.6, 16.6, 'rund3', { st: 9 }); wall(16.6, 19.6, 'galerie', { st: 3 }); wall(19.6, 22, 'kalk'); k.at(...((p => [p[0], 0, p[1], yaw])(F(0, 0)))); k.prism(S, [[-w / 2, 22], [w / 2, 22], [w / 2, 22.6], [0, 31.8], [-w / 2, 22.6]], 0.8, 0, 0, -0.7);
    for (const s of [-1, 1]) k.bar(L, [s * w / 2, 22.6, 0], [0, 32, 0], 0.4, 1.1); k.box(L, 0.24, 2, 0.24, 0, 31.8, -0.3).box(L, 1.1, 0.24, 0.24, 0, 32.9, -0.3).box(L, w, 0.3, 0.4, 0, 22, 0.15).box(L, w, 0.3, 0.4, 0, 19.5, 0.15).box(L, w, 0.3, 0.4, 0, 7.3, 0.15);
    k.arch(L, 6, 6.6, 3.4, 3.2, 0.5, 0, 0, 0.1).arch(S, 4.4, 5.6, 2.6, 3, 0.2, 0, 0, 0.12).box('#4d3626', 2.6, 3, 0.1, 0, 0.3, 0.16).box('#2e2018', 0.06, 3, 0.14, 0, 0.3, 0.18); for (let i = 0; i < 3; i++) k.box('#9b958a', 6.4 - i * 0.7, 0.15, 1.7 - i * 0.45, 0, i * 0.15, 0.95 - i * 0.2);
    for (const s of [-1, 1]) for (const x of [1.95, 2.45]) k.cyl('#8c8375', 0.17, 0.17, 2.7, s * x, 0.5, 0.75, 10).box(L, 0.46, 0.4, 0.46, s * x, 3.2, 0.75); k.at(); far(c, k);
  },
  // the former Karstadt: shafts of dark red brick with tin boxes on top, a black attic over the corner, the old name in plain letters
  m25: c => {
    const e = c.wall(-3176, -3018).e, k = new Build(), yaw = c.wall(-3176, -3018).yaw, u = s => (e.t[0] > 0 ? s : 1 - s) * e.l, brick = '#7d4438';
    for (const [s, w, box] of [[0.1, 4.6, 0], [0.36, 6, 1], [0.66, 6, 1], [0.9, 4.6, 0]]) { const a = u(s) - w / 2, b = u(s) + w / 2, q = [P(e, a, 0.7), P(e, b, 0.7), P(e, b, -5), P(e, a, -5)]; q.forEach((p, i) => c.f.wall(p, q[(i + 1) % 4], i ? 4.8 : 0, 18.6, brick, 'ziegel')); c.f.flat([q], 18.6, '#8f8a80'); if (box) { const [X, Z] = P(e, u(s), -3); k.at(X, 0, Z, yaw).box('#a3abad', w + 1, 2.3, 7, 0, 18.7, 0).box('#c3cacb', w + 1.4, 0.2, 7.4, 0, 21, 0).at(); } }
    const [X, Z] = P(e, e.l / 2, -0.1); k.at(X, 0, Z, yaw).box('#d9dbd8', e.l, 1, 0.3, 0, 17.3, 0).at(); far(c, k);
    block(c, [[-3239.4, -3078], [-3217, -3056.8], [-3203, -3071.3], [-3225.4, -3092.7]], 17.2, 20.6, '#3b393b', 'blind', { roof: '#6b5f5a' });
    const o = { font: SANS, color: '#e4e2dc', night: 0.05, far: 1, d: 0.5 }; c.word('KARSTADT', 10.5, 1.5, -3187, -3029, 14.6, o); c.word('KARSTADT', 10.5, 1.5, -3230, -3069, 14.6, o); c.word('KARSTADT', 10.5, 1.5, -3231, -3087, 14.6, o);
  },
  // town hall of 1964 to 1966: the council sits in a box of glass and concrete on stilts, so that everybody can look in from the square; a gangway leads to the tower
  turm: c => {
    const Q = [[-3418.2, -3133.1], [-3401, -3116], [-3390.2, -3126.8], [-3407.4, -3143.9]], G = '#b4b2aa', k = new Build(), at = (a, b) => { const x = Q[0][0] + (Q[1][0] - Q[0][0]) * a + (Q[3][0] - Q[0][0]) * b, z = Q[0][1] + (Q[1][1] - Q[0][1]) * a + (Q[3][1] - Q[0][1]) * b; return c.at(x, z); }, base = [[-3440.9, -3142.6], [-3436, -3137.8], [-3435.3, -3138.5], [-3431, -3134.2], [-3431.8, -3133.5], [-3418, -3119.8], [-3449.7, -3087.9], [-3472.7, -3110.7]], inner = [[0.02, 0.03], [0.98, 0.03], [0.98, 0.97], [0.02, 0.97]].map(([a, b]) => { const [x, z] = at(a, b); return [x + c.m[0], z + c.m[1]]; });
    block(c, base, 0, 5.4, '#c4c3bc', 'pavillon', { st: 5.4 }); block(c, base, 5.4, 6.6, G, 'blind', { roof: '#7f7f79', rim: 0.2 });
    block(c, Q, 3.7, 4.8, G, 'blind', { roof: G }); block(c, inner, 4.8, 8.2, '#c9ccc8', 'pavillon', { st: 3.4 }); block(c, Q, 8.2, 9.7, G, 'blind', { roof: '#8b8a82' }); block(c, [[-3418.4, -3126.8], [-3421.7, -3123.5], [-3419.3, -3121.1], [-3409, -3131]], 4.6, 7.6, '#c9ccc8', 'pavillon', { st: 3 });
    for (const a of [0.12, 0.5, 0.88]) for (const b of [0.16, 0.84]) { const [x, z] = at(a, b); k.at(x, 0, z, PI / 4).box('#a5a39b', 0.7, 3.8, 0.7).at(); } far(c, k);
  },
  // Ostender Straße 1: seven storeys of dark brown bands, pale towards the yard. The survey still has an empty plot here
  m143: c => {
    const Q = [[-3553.9, -3314.5], [-3557.3, -3311.6], [-3551.3, -3306], [-3572.6, -3281.7], [-3569.4, -3278.9], [-3556.4, -3267.8], [-3522.9, -3306.4], [-3530.9, -3311.5], [-3536.9, -3317.7], [-3538.2, -3316.7], [-3545.2, -3323.5]]; block(c, Q, 0, 4.4, '#453b38', 'lobby', { st: 4.4 }); block(c, Q, 4.4, 26, '#51443f', 'ribbon', { st: 3.6, roof: '#a38d79', rim: 0.5 });
    const [a, b] = [[-3551.3, -3306], [-3572.6, -3281.7]].map(p => c.at(...p)), n = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...n), off = p => [p[0] - n[0] / l * 0.08, p[1] - n[1] / l * 0.08]; c.f.wall(off(b), off(a), 4.4, 26, '#dedbd1', 'schlitz', { st: 3.6 }); c.f.wall(off(a), off(b), 4.4, 26, '#dedbd1', 'schlitz', { st: 3.6 });
  },
  // the department store without windows: the way in is a gate of dark brick with four slots
  m35: c => { const s = (u, d) => [-3548.6 + 0.72 * u - 0.695 * d, -3376 + 0.695 * u + 0.72 * d], Q = [s(10, 0.9), s(22, 0.9), s(22, -2), s(10, -2)]; block(c, Q, 0, 4.8, '#5d4038', 'lobby', { st: 4.8 }); block(c, Q, 4.8, 15.6, '#6d473c', 'rippen', { st: 10.8, bay: 3, roof: '#6d473c' }); },
  // Alhambra: the corner is one sheet of dark glass, with a second pane further down the Müllerstraße
  mx_5: c => {
    for (const [x, z, w] of [[-3787, -3545, 9], [-3783, -3556, 7.6]]) { const [a, u0, u1] = end(c, x, z, -3778.4, -3551.9, w); patch(c, a.e, u0, u1, 4.8, 17.4, '#3d4346', 'night', { st: 4.2, bay: 1.5 }, 0.12); } c.word('ALHAMBRA', 7, 1.05, -3783, -3547.6, 18.6, { font: SANS, color: '#f3efe2', night: 1, far: 1 }); c.word('ALHAMBRA', 6, 0.9, -3781, -3554, 18.6, { font: SANS, color: '#f3efe2', night: 1, far: 1 });
  },
  // Sellerstraße 31: a round hall of glass seven storeys high, with a flat dome
  mx_14: c => {
    const [X, Z] = c.at(-2517.7, -2278.2), r = 12.4, n = 28, k = new Build(), g = new Build(), q = i => [X + Math.sin(i * 2 * PI / n) * r, Z + Math.cos(i * 2 * PI / n) * r]; for (let i = 0; i < n; i++) c.f.wall(q(i), q(i + 1), 0, 29.6, '#c9d2d4', 'rundglas', { st: 3.7 });
    k.at(X, 0, Z).lathe('#d3d9da', [[r - 0.2, 0], [r + 0.5, 0], [r + 0.5, 0.7], [r - 0.2, 0.7]], 0, 29.4, 0, 36); for (let i = 0; i < 16; i++) { const a = i * PI / 8; for (const [R0, y0, R1, y1] of [[r, 30, 7, 32.3], [7, 32.3, 1, 33.4]]) k.bar('#e3e7e6', [Math.sin(a) * R0, y0, Math.cos(a) * R0], [Math.sin(a) * R1, y1, Math.cos(a) * R1], 0.18); } k.at(); g.at(X, 0, Z).lathe('#4d6a73', [[r, 0], [7, 2.3], [0.01, 3.4]], 0, 29.95, 0, 32).at(); far(c, k); far(c, g, M.glass());
  },
  // Bayer, once Schering (178): the tower with its two stair shafts of bare concrete, the wing on pillars, terraces with plants, the low house on the corner
  m174: c => {
    const W = '#bcc3c6', B = '#aaa69c', st = 3.5, k = new Build(), T = [[-2658.8, -2414.9], [-2671.8, -2401.7], [-2635.4, -2366.1], [-2633, -2360.8], [-2617.1, -2348.1], [-2606, -2360], [-2604.6, -2361.5], [-2617.4, -2374.1]];
    block(c, T, 7.4, 53, W, 'schiene', { st, roof: '#8f8c86', rim: 0.6 }); block(c, T, 0, 7.4, '#9b9d99', 'lobby', { st: 7.4 }); for (const Q of [[[-2654.3, -2402.6], [-2658.9, -2398], [-2642.6, -2381.6], [-2637.9, -2386.3]], [[-2621.5, -2374.5], [-2630.6, -2365.2], [-2622.3, -2357], [-2613.2, -2366.3]]]) block(c, Q, 53, 56.6, '#a9adac', 'blind');
    block(c, [[-2615.9, -2375.6], [-2611, -2378.3], [-2611, -2379.8], [-2616.6, -2385.4], [-2618.4, -2385.2], [-2621.5, -2381.1]], 0, 60.5, B, 'blind'); block(c, [[-2630.8, -2359.6], [-2636.2, -2353.8], [-2641.6, -2359], [-2636.4, -2364.6]], 0, 60.5, B, 'blind'); block(c, [[-2688.9, -2415.9], [-2691.7, -2418.9], [-2694, -2421.2], [-2698.2, -2416.6], [-2691.3, -2409.6], [-2686.7, -2413.9]], 0, 31, B, 'blind');
    const V = [[-2709.7, -2456.8], [-2718.4, -2448.1], [-2690.5, -2420.1], [-2688, -2422.6], [-2677.5, -2433.2], [-2681.8, -2437.5]]; block(c, V, 7.4, 24, W, 'schiene', { st: 3.32, roof: '#77736c', rim: 0.5 }); block(c, [[-2687.5, -2417.2], [-2671.8, -2401.7], [-2658.8, -2414.9], [-2674.7, -2430.5]], 7.4, 24, W, 'schiene', { st: 3.32, roof: '#7f8450' }); block(c, [[-2701, -2445], [-2707, -2439], [-2690, -2422], [-2684, -2428]], 0, 7.4, '#6f7674', 'lobby', { st: 7.4 });
    for (let i = 0; i < 5; i++) for (const [x, z] of [[-2707.8, -2455], [-2716.4, -2446.6]]) { const [X, Z] = c.at(x + i * 6, z + i * 6 * 0.97); k.at(X, 0, Z, PI / 4).box('#a19f97', 0.9, 7.4, 0.9).at(); }
    block(c, [[-2670.5, -2434.9], [-2653.5, -2418.1], [-2638.4, -2403.3], [-2619, -2384.3], [-2612.4, -2394.1], [-2665.2, -2446.4], [-2677, -2434.6]], 0, 6.6, '#b8b5ab', 'dose', { st: 6.6, roof: '#8a8f68' });
    block(c, [[-2615.4, -2350], [-2582.6, -2317.5], [-2573.4, -2326.5], [-2570, -2324.3], [-2552.3, -2342.1], [-2552.2, -2347.4], [-2596.6, -2391.2], [-2610.3, -2375.8], [-2599.2, -2364.5]], 0, 4.4, '#8f8a82', 'lobby', { st: 4.4 }); block(c, [[-2615.4, -2350], [-2582.6, -2317.5], [-2573.4, -2326.5], [-2570, -2324.3], [-2550.4, -2341.2], [-2550.4, -2348.4], [-2597, -2393.6], [-2610.3, -2375.8], [-2599.2, -2364.5]], 4.4, 11.6, '#a19a90', 'ribbon', { st: 3.6, roof: '#7d4a3c' });
    // the ribs of concrete between the windows, on the street side of tower and wing
    for (const [a, b, y1] of [[[-2604.6, -2361.5], [-2658.8, -2414.9], 53.4], [[-2671.8, -2401.7], [-2635.4, -2366.1], 53.4], [[-2677.5, -2433.2], [-2709.7, -2456.8], 24.4]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 6); for (let i = 0; i <= n; i++) { const [X, Z] = c.at(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); k.at(X, 0, Z, PI / 4).box('#c9cecf', 0.8, y1 - 7.4, 0.8, 0, 7.4, 0).at(); } } far(c, k);
  },
};
