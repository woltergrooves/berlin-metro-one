// Berlin Life — britz/towers: Gropiusstadt. The Ideal-Hochhaus (Fritz-Erler-Allee 120, 1969, the highest house of the district) from its surveyed walls, with the deck on its roof;
// the Gropiushaus, a half circle of eighteen storeys open to the south; the Gropius Passagen from outside. Lettering is plain.
import { M, sign, put } from '../kit.js';
import { Skin, grow, grid, house, out, PI } from './lib.js';
import { IDEAL } from './data.js';

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), LIGHT = '#dad7cc', PANEL = '#c4c4bd', GREY = '#74756f', FR = '#f0ede4';
/** The roof you may walk on: middle, half sizes, height · the door in the street · where the key hangs. */
export const DECK = { x: 3938.1, z: 10538.4, a: 2.7, b: 8.9, y: 88 }, IDEAL_DOOR = [3950.6, 10504.6];

function ideal(g) {
  const o = IDEAL.o, k = new Skin(...o), gl = new Skin(...o), S = 2.8;
  k.raw(IDEAL, (A, B, y0, y1, L) => {
    const base = y0 < 5 && y1 > 60 && y0 > 1 ? y0 : y0, low = y1 < 8; if (low) { k.face(gl, A, B, y0, y1, '#b9b6ab', L > 3 ? grid(L, 3.4, [0.45], { w: 2.7, h: 2.9, bars: [1, 0], fr: '#4b5054' }) : []); return; } if (y1 < 60 || y1 - y0 < 12 || L < 2.4) { k.plain(A, B, y0, y1, LIGHT); return; }
    const n = Math.floor((y1 - Math.max(base, 4.2)) / S), y = j => 4.4 + j * S - base, big = L > 9, bay = big ? L / Math.round(L / 3.4) : 0, N = big ? Math.round(L / 3.4) : 0, cut = [], stick = [];
    for (let j = 0; j < n; j++) if (big) for (let i = 0; i < N; i++) { const u = (i + 0.5) * bay; if (i % 3 === 1) cut.push({ u, w: 2.7, v: y(j) + 0.1, h: 2.35, deep: 1.1, side: '#b4b8b6', sill: '#9a9b95', rail: 0.95, railCol: j % 2 ? '#cfd3d2' : '#c5cac9', back: '#cfccc1', in: [{ u: 1.35, w: 2, v: 0.12, h: 2.05, fr: FR, p: 1 }] }); else stick.push({ u, w: 1.75, v: y(j) + 0.9, h: 1.35 }); } else stick.push(...grid(L, 3.2, [y(j) + 0.9], { w: Math.min(1.6, L * 0.45), h: 1.35 }));
    k.face(gl, A, B, y0, y1, LIGHT, [...cut, ...(y0 < 1 && L > 4 ? grid(L, 3.4, [0.6], { w: 1.8, h: 2.4, fr: '#4b5054', bars: [1, 0] }) : [])]).panes(gl, A, B, y0, stick, FR);
    const nx = -(B[1] - A[1]) / L * 0.05, nz = (B[0] - A[0]) / L * 0.05, a = [A[0] + nx, A[1] + nz], b = [B[0] + nx, B[1] + nz]; if (!big) for (let j = 0; j <= n; j++) k.plain(a, b, y0 + y(j) - 0.06, y0 + y(j) + 0.08, PANEL);
  }, GREY);
  // the deck: parapet, railing, vents, the lift head with its door, two masts
  const D = DECK, [cx, cz] = k.l(D.x, D.z); for (const s of [-1, 1]) { for (const [q, h] of [[0.55, 0.06], [1.12, 0.07]]) k.box('#6f7678', 0.06, h, D.b * 2 + 1.4, cx + s * (D.a + 0.65), D.y + q, cz); for (let i = 0; i <= 12; i++) k.box('#6f7678', 0.05, 1.15, 0.05, cx + s * (D.a + 0.65), D.y, cz - D.b - 0.6 + i * (D.b * 2 + 1.2) / 12); } for (const [q, h] of [[0.55, 0.06], [1.12, 0.07]]) k.box('#6f7678', D.a * 2 + 1.3, h, 0.06, cx, D.y + q, cz + D.b + 0.65);
  k.box('#a9a79d', 1.1, 0.7, 1.1, cx - 1.6, D.y, cz + 5.5).box('#a9a79d', 0.8, 0.5, 0.8, cx + 1.8, D.y, cz - 4).cyl('#8d8f8c', 0.28, 0.28, 0.9, cx - 1.8, D.y, cz - 2.5, 12).box('#8d8a7e', 0.45, 0.45, 1.6, cx + 2.1, D.y, cz + 2.6); const [lx, lz] = k.l(3947, 10530); k.cyl('#c9c9c4', 0.09, 0.05, 6.5, lx, 90, lz, 8).cyl('#c9c9c4', 0.06, 0.04, 4.2, lx + 2, 90, lz + 2.5, 8);
  const [dx, dz] = k.l(IDEAL_DOOR[0], 10507); k.box('#5a5f61', 6.4, 0.22, 2.6, dx, 3.2, dz - 1.1).box('#5a5f61', 0.14, 3.2, 0.14, dx - 2.9, 0, dz - 2.1).box('#5a5f61', 0.14, 3.2, 0.14, dx + 2.9, 0, dz - 2.1); gl.box('#39474f', 3.2, 2.5, 0.08, dx, 0.1, dz - 0.05); for (const s of [-1.6, 0, 1.6]) k.box('#e9e6dc', 0.09, 2.6, 0.12, dx + s, 0.05, dz - 0.06);
  g.add(k.mesh(M.plain()), gl.mesh(M.glass(), false), put(sign('120', 1.1, 0.55, { color: '#f2efe4' }), dx - 2.2, 2.45, dz - 0.12, PI), put(sign('FRITZ-ERLER-ALLEE', 4, 0.34, { color: '#f2efe4', bg: '#3b4043' }), dx, 3.3, dz - 2.43, PI));
}

const G0 = [3836, 10457.5], RO = 76, RI = 61.4, ring = (a, r) => [G0[0] + Math.sin(a) * r, G0[1] - Math.cos(a) * r], DEG = PI / 180, NOTCH = [[-37.7, 2.6], [-25.7, 3.6], [-7.5, 2.4], [4.6, 3.6], [23.4, 2.3], [35.6, 2.9]];
function halfRound(g) {
  const k = new Skin(...G0), gl = new Skin(...G0), W = '#dedbd1', H = 48.4, S = 2.72, y = j => 4.3 + j * S, step = 3.05 * DEG, N = 60;
  const strip = (a0, a1, h) => { const A = ring(a0, RO), B = ring(a1, RO), L = len(A, B); k.plain(A, B, h, H, W); if (L > 2) for (let j = h > 3 ? 1 : 0; j < 16; j++) k.panes(gl, A, B, 0, [{ u: L * 0.5, w: 1.7, v: y(j) + 0.85, h: 1.35 }], FR); };
  // north side: windows, six deep notches with the galleries of the lifts, a base with doors
  let edges = []; for (let i = 0; i <= N; i++) edges.push(-91.5 * DEG + i * 183 * DEG / N); edges = edges.filter(a => !NOTCH.some(([m, w]) => Math.abs(a / DEG - m) < w + 0.4)); for (const [m, w] of NOTCH) edges.push((m - w) * DEG, (m + w) * DEG); edges.sort((p, q) => p - q);
  for (let i = 0; i + 1 < edges.length; i++) { const a = edges[i], b = edges[i + 1], mid = (a + b) / 2 / DEG, n = NOTCH.find(([m, w]) => Math.abs(mid - m) < w); const A = ring(a, RO), B = ring(b, RO), L = len(A, B); k.face(gl, A, B, 0, 4.2, '#a9a79d', n ? [{ u: L / 2, w: 2, v: 0.12, h: 2.5, door: '#3d5a72', lite: 0.75, fr: FR }] : [{ u: L / 2, w: Math.min(2.4, L - 0.6), v: 1, h: 1.7, bars: [1, 0], fr: FR }]);
    if (!n) { strip(a, b, 4.2); continue; } const C = ring(a, 68.4), E = ring(b, 68.4), c = '#b9a88c'; k.plain(A, C, 6, H, c).plain(E, B, 6, H, c).quad([A[0], 6, A[1]], [C[0], 6, C[1]], [E[0], 6, E[1]], [B[0], 6, B[1]], GREY).quad([B[0], 6, B[1]], [E[0], 6, E[1]], [C[0], 6, C[1]], [A[0], 6, A[1]], GREY).plain(A, B, 4.2, 6, W); k.face(gl, C, E, 6, H, c); const l = len(C, E); k.panes(gl, C, E, 0, Array.from({ length: 15 }, (_, j) => ({ u: l / 2, w: l * 0.62, v: y(j + 1) + 0.5, h: 1.7 })), FR); const q = (p, r) => ring(p, r); for (let j = 1; j < 16; j++) { const f = q(a, 70), e = q(b, 70); k.plain(f, e, y(j) - 0.1, y(j) + 0.95, '#d5d2c6'); k.plain(e, f, y(j) - 0.1, y(j) + 0.95, '#d5d2c6'); } }
  // south side: loggia beside loggia, sixteen floors of them
  const M2 = 40; for (let i = 0; i < M2; i++) { const a = (-91 + i * 182 / M2) * DEG, b = (-91 + (i + 1) * 182 / M2) * DEG, A = ring(b, RI), B = ring(a, RI), L = len(A, B); k.face(gl, A, B, 0, 4.2, '#a9a79d', [{ u: L / 2, w: 3.2, v: 0.9, h: 1.8, bars: [2, 0], fr: FR }]); k.face(gl, A, B, 4.2, H, W, Array.from({ length: 16 }, (_, j) => ({ u: L * 0.36, w: 2.75, v: j * S + 0.12, h: 2.3, deep: 1.15, side: '#c9c5b8', sill: '#a5a398', rail: 0.92, railCol: '#cbced0', back: '#d9d2bf', in: [{ u: 1.35, w: 2, v: 0.12, h: 2, fr: FR, p: 1 }] }))); k.panes(gl, A, B, 0, Array.from({ length: 16 }, (_, j) => ({ u: L * 0.83, w: 1.05, v: y(j) + 0.85, h: 1.35, bar: 0 })), FR); }
  // both ends stand straight
  for (const s of [-1, 1]) { const X = (r) => G0[0] + s * r, P = [[X(76.2), 10455.5], [X(76.2), 10470.2], [X(62.6), 10470.2], [X(62.6), 10455.5]]; house(k, gl, P, 0, H, W, () => []); const Q = out(P); Q.forEach((a, i) => { const b = Q[(i + 1) % 4], L = len(a, b); if (Math.abs(a[1] - b[1]) < 1 && a[1] < 10460) return; k.panes(gl, a, b, 0, grid(L, 4.4, Array.from({ length: 16 }, (_, j) => y(j) + 0.85), { w: 1.8, h: 1.35 }), FR); }); k.cap(P, H, GREY).band(P, H - 0.1, 0.5, 0.2, '#cfccc2'); }
  const arc = []; for (let i = 0; i <= N; i++) arc.push(-91.5 * DEG + i * 183 * DEG / N); for (let i = 0; i < N; i++) { const V = (a, r, h) => { const p = ring(a, r); return [p[0], h, p[1]]; }, a = arc[i], b = arc[i + 1], cut = NOTCH.some(([m, w]) => Math.abs((a + b) / 2 / DEG - m) < w), r = cut ? 68.4 : RO; k.quad(V(a, r, H), V(a, RI, H), V(b, RI, H), V(b, r, H), GREY); k.plain(ring(a, r + 0.2), ring(b, r + 0.2), H - 0.35, H + 0.45, '#cfccc2').plain(ring(b, r + 0.2), ring(a, r + 0.2), H - 0.35, H + 0.45, '#cfccc2').plain(ring(b, RI - 0.2), ring(a, RI - 0.2), H - 0.35, H + 0.45, '#cfccc2').plain(ring(a, RI - 0.2), ring(b, RI - 0.2), H - 0.35, H + 0.45, '#cfccc2'); }
  for (const m of [-55, -31, 0, 29, 56, 80]) { const p = ring(m * DEG, 69), [x, z] = k.l(...p); k.box('#bdbab0', 7.5, 2.9, 6, x, H, z, -m * DEG); } void step;
  g.add(k.mesh(M.plain()), gl.mesh(M.glass(), false));
}

const PO = [2985, 10055];
function mall(g) {
  const k = new Skin(...PO), gl = new Skin(...PO), ST = '#e2dac8', S2 = '#d3cab7', D = '#8b8d8a', shop = (L, h = 3.1) => grid(L, 5.2, [0.35], { w: 4.3, h, bars: [1, 0], fr: '#4c5154', deep: 0.2 }), slab = (P, h, col, f, y0 = 0) => { const Q = house(k, gl, P, y0, h, col, f); k.cap(Q, h, GREY).band(Q, h - 0.15, 0.55, 0.18, '#e2dccd'); return Q; };
  const ribbon = (L, ys) => (L > 9 ? grid(L, 7.4, ys, { w: 6.6, h: 1.5, fr: '#5b6063', p: 1 }) : []);
  // the long wedge along the Chaussee: shops and doctors below, parking behind louvres above
  slab([[2991, 9999], [3111, 9932.5], [3121, 9932], [3129, 9941], [3135, 9955], [3138.4, 9972], [3138.4, 10005], [3095, 10006], [3088, 10018.5], [2995, 10018], [2995, 10007]], 31, ST, (i, L) => [...shop(L), ...ribbon(L, [6.2, 9.8, 13.4]), ...(L > 9 ? grid(L, 7.4, [17.6, 20.8, 24, 27.2], { w: 6.8, h: 1.7, fr: D, pane: '#3a3f42', p: 1, bar: 0 }) : [])]);
  // the old middle with the glass drum, the block on the square with its round front, the street front between them
  slab([[2921, 10064], [2926, 10055], [2935, 10044], [2947, 10032], [2960, 10023], [2976, 10016.5], [2994, 10014], [2994, 10031], [3019, 10031], [3019, 10067]], 26.5, S2, (i, L) => ribbon(L, [18.6, 22.4]));
  slab([[2906, 10053], [2981, 10007.5], [2985, 10015], [2960, 10024], [2935, 10045], [2921, 10064], [2915, 10064]], 16.8, ST, (i, L) => [...shop(L), ...ribbon(L, [6.4, 10, 13.2])]);
  slab([[2868, 10076], [2906, 10053], [2915, 10064], [2946, 10064], [2946, 10083], [2968, 10083], [2968, 10131], [2889, 10131], [2869, 10104]], 25.1, ST, (i, L) => [...shop(L), ...ribbon(L, [6.4, 10, 13.6, 17.2, 20.8])]);
  slab([[2839, 10094], [2862, 10080], [2875, 10088], [2875, 10108], [2884, 10122], [2876, 10123], [2861, 10127]], 7.6, S2, (i, L) => shop(L, 4.4)); const drum = Array.from({ length: 20 }, (_, i) => [2869 + Math.cos(i / 20 * 2 * PI) * 12.2, 10090 + Math.sin(i / 20 * 2 * PI) * 15.5]); house(k, gl, drum, 7.6, 20.8, ST, (i, L) => [0.6, 4.2, 7.8].map(v => ({ u: L / 2, w: L - 0.5, h: 2.9, v, bars: [1, 0], fr: '#d9dcdc', deep: 0.12 }))); k.cap(out(drum), 20.8, GREY).band(out(drum), 20.5, 0.6, 0.4, '#e2dccd');
  slab([[2889, 10131], [2968, 10131], [2968, 10083], [2968, 10092], [3019, 10092], [3019, 10138.5], [2890, 10137]], 17.5, S2, (i, L) => (L > 60 ? [...shop(L), ...ribbon(L, [6.4, 10, 13.6])] : []));
  slab([[2946, 10067], [3019, 10067], [3019, 10092], [2968, 10092], [2968, 10083], [2946, 10083]], 17.2, S2);
  // the low hall to the east and the two blocks along Imbuschweg
  slab([[2995, 10018], [3088, 10018.5], [3095, 10006], [3138, 10005], [3138, 10016], [3110, 10016], [3103, 10024], [3105, 10068], [3122, 10069], [3122, 10074], [3100, 10074], [3100, 10122], [3029, 10122], [3029, 10139], [3019, 10138], [3019, 10031], [2995, 10031]], 8.3, ST, (i, L) => shop(L)); slab([[3100, 10073], [3124.5, 10073], [3123, 10123], [3100, 10122]], 17.4, ST, (i, L) => [...shop(L), ...ribbon(L, [6.4, 10, 13.6])]); slab([[3029, 10122], [3123.5, 10123], [3123, 10147], [3028, 10145]], 16.7, ST, (i, L) => [...shop(L), ...ribbon(L, [6.4, 10, 13.2])]);
  slab([[3030, 10079], [3090, 10080], [3089, 10110], [3029, 10109]], 12.5, S2, () => [], 8.3);
  const cy = Array.from({ length: 24 }, (_, i) => [2964.5 + Math.cos(i / 24 * 2 * PI) * 12.2, 10061 + Math.sin(i / 24 * 2 * PI) * 12.2]); house(k, gl, cy, 16, 26.6, '#d9dcdc', (i, L) => [{ u: L / 2, w: L - 0.24, v: 0.3, h: 9.9, bars: [0, 3], fr: '#c9cdcd', deep: 0.05 }]); const [x, z] = k.l(2964.5, 10061); gl.at(x, 0, z).lathe('#51636c', [[12.2, 0], [9.5, 1.7], [5, 3], [0.1, 3.6]], 0, 26.6, 0, 24).at();
  // the glass bridge over the Chaussee
  const A = [3026, 9927], B = [3051, 9964.5], q = len(A, B), n = [-(B[1] - A[1]) / q * 1.9, (B[0] - A[0]) / q * 1.9], P = [[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]]; house(k, gl, P, 6.2, 10.4, '#c9cdcd', (i, L) => (L > 9 ? grid(L, 2.6, [0.5], { w: 2.4, h: 3.2, bars: [0, 1], fr: '#c9cdcd', deep: 0.05 }) : [])); k.cap(out(P), 10.4, GREY).cap(out(P), 6.2, '#9a9b96', [], true);
  // the doors and the name
  const front = (p, r, w, y, s, t) => { const f = Math.atan2(r[0], r[1]), [a, b] = k.l(p[0] + r[0] * 0.3, p[1] + r[1] * 0.3); g.add(put(sign(t, w, s, { color: '#33383b', night: 0.2 }), a, y, b, f)); }, nn = [-0.518, -0.855]; front([2887, 10064.5], nn, 21, 23.9, 1.5, 'GROPIUS PASSAGEN'); front([3051, 9965.7], nn, 30, 15.9, 1.7, 'GROPIUS PASSAGEN'); front([2856.7, 10092.4], [-0.98, 0.1], 0.1, 5, 0.1, ' ');
  for (const [u, r] of [[[2943, 10030.6], nn], [[2849, 10109], [-0.83, 0.56]]]) { const [a, b] = k.l(...u); k.at(a, 0, b, Math.atan2(r[0], r[1])).box('#5b6063', 11, 0.3, 3.4, 0, 4.1, 1.4).box('#dfe2e2', 0.2, 4.1, 0.2, -5.2, 0, 2.9).box('#dfe2e2', 0.2, 4.1, 0.2, 5.2, 0, 2.9).at(); g.add(put(sign('EINGANG', 3, 0.5, { color: '#f4f1e6' }), a + r[0] * 3.15, 4.25, b + r[1] * 3.15, Math.atan2(r[0], r[1]))); }
  g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false)); void grow;
}

export const TOWER_SKIP = [[3955.1, 10520.8, 20], [3795.7, 10407.8, 45], [3892.6, 10418.2, 45], [2963.9, 10077.5, 45], [2862.6, 10102.5, 20], [3059.3, 10094.3, 34], [2904.2, 10133.9, 20], [3111.7, 10097.5, 16.3]];
export const TOWER_MARKS = [
  { n: 'Ideal-Hochhaus', x: IDEAL.o[0], z: IDEAL.o[1], yaw: 0, far: 3500, near: 34, make: ideal },
  { n: 'Gropiushaus', x: G0[0], z: G0[1], yaw: 0, far: 2600, near: 60, make: halfRound },
  { n: 'Gropius Passagen', x: PO[0], z: PO[1], yaw: 0, far: 1800, near: 110, make: mall },
];
