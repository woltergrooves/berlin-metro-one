// Berlin Life — staaken/garten: the garden city of Paul Schmitthenner (1914 to 1917), built for people who worked in the arms factories of Spandau. By hand: the narrow brick gables round the
// church (five metres each, one beside the other), the small church with its slim front tower, the long house on the Heidebergplan with an arcade you can walk under. The rows of the other streets, the school and the bell tower are the survey's.
// At a garden fence a cupboard with what the garden has too much of (live.js). Positions and heights from the map and the survey, colours and window details drawn by us.
import { M, put, sign } from '../kit.js';
import { Skin, brick, frame, rnd, plate, PI } from './lib.js';

const RED = '#a4624b', WHITE = '#ece6d8', GREEN = '#3f5f46', TILE = '#8f4a39', at = (p, y) => [p[0], y, p[1]];
/** Rows of gables: corners of the front (outside on the right hand), depth, how many. */
const ROWS = [
  { n: 'Giebelhäuser am Kirchplatz', a: [-17750, -2835.3], b: [-17752.2, -2815.5], d: 9, k: 4 }, { n: 'Giebelhäuser am Kirchplatz, Nordseite', a: [-17745.1, -2883.2], b: [-17747.2, -2863.4], d: 9, k: 4 },
  { n: 'Giebelhäuser am Spielplatz', a: [-17718.8, -2884], b: [-17738.6, -2885], d: 9.6, k: 4 }, { n: 'Giebelhäuser am Heideberg', a: [-17663.2, -2800.5], b: [-17683, -2801.3], d: 9.8, k: 4 },
].map(r => ({ ...r, x: (r.a[0] + r.b[0]) / 2, z: (r.a[1] + r.b[1]) / 2 }));

/** One row: every house has its gable to the street and one to the garden, the ridges run through. */
function gables(g, r) {
  const k = new Skin(r.x, r.z), t = new Skin(r.x, r.z), w = new Skin(r.x, r.z), gl = new Skin(r.x, r.z), F = frame(r.a, r.b), B = frame(F.to(F.l, r.d), F.to(0, r.d)), W = F.l / r.k, E = 5.5, T = 11.2;
  for (const [S, back] of [[F, 0], [B, 1]]) for (let i = 0; i < r.k; i++) {
    const u = i * W, A = S.to(u, 0), D = S.to(u + W, 0), door = (i + back) % 2, m = S.to(u + W / 2, 0), p = S.to(u + W / 2, -0.02), L = [p[0] - r.x, p[1] - r.z]; k.wall(gl, A, D, 0, E, { n: 2, ww: 1.05, wh: 1.45, sill: 0.95, sh: 2.65, rows: 2, head: 0.12, deep: 0.16, col: RED, trim: WHITE, lintel: false, frame: WHITE, bars: [1, 2], skip: (q, j) => j === 0 && q === door }); k.tri(at(A, E), at(D, E), at(m, T), RED);
    k.band([A, D], 0, 0.45, 0.06, '#7d5344', true).band([A, D], 2.72, 0.12, 0.05, '#8a4f3c', true); const x = (door ? 1 : -1) * W / 4, s = -x; k.at(L[0], 0, L[1], S.yaw); w.at(L[0], 0, L[1], S.yaw); gl.at(L[0], 0, L[1], S.yaw);
    // door with a small roof and two steps, shutters, window in the gable, white edge of the gable, number
    w.box(GREEN, 0.95, 2.05, 0.07, x, 0.3, 0.03).box(WHITE, 1.15, 0.1, 0.1, x, 2.36, 0.04).box(WHITE, 0.1, 2.1, 0.1, x - 0.53, 0.28, 0.04).box(WHITE, 0.1, 2.1, 0.1, x + 0.53, 0.28, 0.04).box('#9c958a', 1.4, 0.15, 0.75, x, 0, 0.36).box('#a8a196', 1.15, 0.15, 0.42, x, 0.15, 0.2); gl.box('#2a333a', 0.34, 0.34, 0.02, x, 1.75, 0.075); w.bar(TILE, [x - 0.72, 2.62, 0.02], [x - 0.72, 2.5, 0.62], 0.05).bar(TILE, [x + 0.72, 2.62, 0.02], [x + 0.72, 2.5, 0.62], 0.05).box(TILE, 1.55, 0.07, 0.68, x, 2.55, 0.33); for (const q of [-1, 1]) { w.box(GREEN, 0.42, 1.5, 0.05, s + q * 0.78, 0.94, 0.05); w.bar(WHITE, [q * W / 2, E + 0.02, 0.05], [0, T + 0.06, 0.05], 0.1, 0.16); }
    gl.box('#2a333a', 0.86, 1.15, 0.03, 0, 6.35, 0.02); w.box(WHITE, 0.06, 1.15, 0.05, 0, 6.35, 0.04).box(WHITE, 0.98, 0.07, 0.06, 0, 6.3, 0.04).box(WHITE, 0.98, 0.07, 0.06, 0, 7.48, 0.04).box(WHITE, 0.06, 1.2, 0.06, -0.46, 6.32, 0.04).box(WHITE, 0.06, 1.2, 0.06, 0.46, 6.32, 0.04).box(WHITE, 0.9, 0.05, 0.05, 0, 6.95, 0.04); k.box('#7a4636', 0.42, 0.42, 0.02, 0, 8.9, 0.005); gl.box('#1c2328', 0.3, 0.3, 0.02, 0, 8.96, 0.015);
    // front garden: a low hedge with a gap for the path, something in flower
    if (!back) { for (const [a, b] of door ? [[-W / 2 + 0.1, x - 0.6]] : [[x + 0.6, W / 2 - 0.1]]) w.box('#47602f', b - a, 0.75, 0.4, (a + b) / 2, 0, 2.05); for (let q = 0; q < 6; q++) w.ball(['#c4576a', '#e0c04a', '#8a6ab0', '#e8e2da'][(q + i) % 4], 0.09 + rnd(q, i) * 0.06, s - 0.9 + q * 0.36, 0.3 + rnd(i, q) * 0.25, 0.5 + rnd(q, i, 2) * 0.6, 6); w.box('#4e6a34', 2.1, 0.26, 0.7, s, 0, 0.75); }
    k.at(); w.at(); gl.at();
  }
  for (const [P, Q] of [[F.to(F.l, 0), F.to(F.l, r.d)], [F.to(0, r.d), F.to(0, 0)]]) k.plain(P, Q, 0, E, RED); for (let i = 0; i < r.k; i++) { const o = 0.12, a = F.to(i * W, -o), b = F.to(i * W, r.d + o), c = F.to((i + 1) * W, -o), d = F.to((i + 1) * W, r.d + o), m = F.to((i + 0.5) * W, -o), n = F.to((i + 0.5) * W, r.d + o); t.quad(at(b, E), at(a, E), at(m, T), at(n, T), i % 2 ? TILE : '#94503d').quad(at(c, E), at(d, E), at(n, T), at(m, T), i % 2 ? '#94503d' : TILE); const c0 = F.to((i + 0.5) * W, r.d * 0.42); if (i % 2) k.at(c0[0] - r.x, 0, c0[1] - r.z, F.yaw).box('#8a5342', 0.8, 1.6, 0.55, 0, T - 0.7, 0).at(); }
  g.add(k.mesh(brick()), t.mesh(brick()), w.mesh(M.plain()), gl.mesh(M.glass()));
}

// ── The church (1922), as long as three garages ──
const CH = [-17765, -2851.2], CY = -6 * PI / 180;
function church(g) {
  const k = new Skin(...CH), t = new Skin(...CH), gl = new Skin(...CH), w = new Skin(...CH), c = Math.cos(CY), s = Math.sin(CY), P = (x, z) => [CH[0] + x * c + z * s, CH[1] - x * s + z * c], box = (x0, x1, z0, z1) => [P(x0, z1), P(x1, z1), P(x1, z0), P(x0, z0)], H = 5.2;
  const nave = box(-5.85, 5.85, -3.95, 3.95), choir = box(-11.8, -5.85, -3.05, 3.05), tower = box(5.85, 8.45, -1.9, 1.9); k.house(gl, nave, 0, H, { sides: (i, L) => (L > 9 ? { n: 3 } : null), ww: 1.05, wh: 2.9, sill: 1.5, rows: 1, head: 0.52, deep: 0.3, col: RED, trim: '#c9b48e', frame: '#d8d2c2', bars: [1, 3] }).house(gl, choir, 0, H, { sides: (i, L) => (L > 5.9 && L < 6 ? { n: 1 } : null), ww: 0.9, wh: 2.4, sill: 1.7, rows: 1, head: 0.45, deep: 0.3, col: RED, trim: '#c9b48e', frame: '#d8d2c2', bars: [1, 2] });
  t.roof(nave, H, 5.3, { over: 0.35, col: TILE, wall: RED }).roof(choir, H, 4.6, { over: 0.3, col: TILE, wall: RED }); k.house(gl, tower, 0, 12, { sides: () => null, col: RED }).band(tower, 11.7, 0.3, 0.12, '#c9b48e'); k.at(0, 0, 0, CY).spire('#5f6a68', 2.75, 3.1, 7.15, 12, 0, 4).box('#b8a06a', 0.07, 1.1, 0.07, 7.15, 15, 0).box('#b8a06a', 0.55, 0.07, 0.07, 7.15, 15.65, 0).at();
  w.at(0, 0, 0, CY); for (let i = 0; i < 4; i++) w.box('#5a3b28', 0.38, 2.5, 0.08, 8.49, 0.32, -0.6 + i * 0.4, PI / 2); w.box('#c9b48e', 0.16, 2.7, 0.14, 8.5, 0.3, -0.92).box('#c9b48e', 0.16, 2.7, 0.14, 8.5, 0.3, 0.92).box('#c9b48e', 0.16, 0.24, 2.2, 8.5, 2.95, 0).box('#a39c90', 1.5, 0.16, 2.8, 9.2, 0, 0).box('#aba498', 0.9, 0.16, 2.3, 8.9, 0.16, 0); for (const y of [5.4, 8.9]) w.box('#2a2622', 0.08, 1.7, 0.75, 8.47, y, 0); for (let i = 0; i < 7; i++) w.box('#6f675c', 0.1, 0.05, 0.75, 8.5, 8.95 + i * 0.24, 0); w.at();
  g.add(k.mesh(brick()), t.mesh(brick()), gl.mesh(M.glass()), w.mesh(M.plain()));
}

// ── The long house on the square: 55 m, ground floor open in fourteen arches ──
const PLAN = { a: [-17634.1, -2871.8], b: [-17636.9, -2816.6], d: 10.2, n: 14, deep: 3.1 }, PF = frame(PLAN.a, PLAN.b), PX = [-17630.4, -2844.2];
const SHOPS = ['Backwaren', 'Schreibwaren', '', 'Blumen', '', 'Friseur', 'Fahrrad & Schlüssel'];
function plan(g) {
  const k = new Skin(...PX), t = new Skin(...PX), gl = new Skin(...PX), w = new Skin(...PX), F = PF, W = F.l / PLAN.n, CR = '#d8c9a4', D = PLAN.deep, G = 4.15, H = 10.1, T = 15.3, f = (u, v) => { const p = F.to(u, v); return [p[0] - PX[0], p[1] - PX[1]]; };
  for (let i = 0; i < PLAN.n; i++) { const p = f((i + 0.5) * W, 0.32); w.at(p[0], 0, p[1], F.yaw).arch(CR, W, G, W - 0.95, 1.95, 0.64, 0, 0, -0.32).box('#a99a7c', 0.95, 0.5, 0.72, -W / 2, 0, 0); const q = f((i + 0.5) * W, D), odd = i % 2; w.at(q[0], 0, q[1], F.yaw).box(CR, W, G, 0.2, 0, 0, -0.1).box('#6b5a42', W - 1, 0.5, 0.1, 0, 0, 0.03); gl.at(q[0], 0, q[1], F.yaw).box('#2c363b', odd ? 0.95 : W - 1.2, odd ? 2.1 : 1.9, 0.05, odd ? -0.9 : 0, odd ? 0.1 : 0.6, 0.06).at(); for (let b = 0; b < (odd ? 2 : 4); b++) w.box('#54442f', 0.07, 2.1, 0.09, odd ? -1.4 + b : -(W - 1.2) / 2 + b * (W - 1.2) / 3, 0.5, 0.07); }
  w.at(); const c0 = F.to(0, 0), c1 = F.to(F.l, 0), mid = f(F.l / 2, D / 2); w.at(mid[0], 0, mid[1], F.yaw).box('#cfc4a8', F.l, 0.12, D, 0, G - 0.12, 0).box('#8d857a', F.l, 0.05, D + 0.4, 0, 0, 0.2).at();
  // upper floors, garden side, ends
  const R = [c0, c1, F.to(F.l, PLAN.d), F.to(0, PLAN.d)]; w.wall(gl, c0, c1, G, H, { n: PLAN.n, ww: 1.15, wh: 1.65, sill: 0.8, sh: 2.95, rows: 2, deep: 0.16, col: CR, trim: '#efe7d2', frame: '#f2ede0', bars: [1, 2] }).wall(gl, R[2], R[3], 0, H, { n: 16, ww: 1.1, wh: 1.6, sill: 1, sh: 3.1, rows: 3, deep: 0.16, col: CR, trim: '#efe7d2', frame: '#f2ede0', bars: [1, 2] }).plain(F.to(F.l, D), R[2], 0, H, CR).plain(R[3], F.to(0, D), 0, H, CR).plain(c1, F.to(F.l, D), G, H, CR).plain(F.to(0, D), c0, G, H, CR); w.band(R, G, 0.18, 0.09, '#efe7d2').band(R, H - 0.35, 0.35, 0.3, '#efe7d2');
  t.roof(R, H, T - H, { over: 0.45, col: TILE, wall: '#d8c9a4' }); for (let i = 0; i < 7; i++) { const p = f((i * 2 + 1) * W, 1.9); w.at(p[0], 0, p[1], F.yaw).box(CR, 1.7, 1.65, 2, 0, H + 0.85, -0.55).box('#6e4034', 2, 0.1, 2.3, 0, H + 2.5, -0.5); gl.at(p[0], 0, p[1], F.yaw).box('#2a333a', 1.1, 1.05, 0.03, 0, H + 1.2, 0.47).at(); w.box('#f2ede0', 0.05, 1.05, 0.05, 0, H + 1.2, 0.48).box('#f2ede0', 1.2, 0.06, 0.05, 0, H + 1.7, 0.48).at(); }
  for (const u of [9, 27.5, 46]) { const p = f(u, 5.1); t.at(p[0], 0, p[1], F.yaw).box('#8a5342', 1.5, 1.5, 0.7, 0, T - 0.6, 0).at(); }
  g.add(t.mesh(brick()), gl.mesh(M.glass()), w.mesh(M.stone())); SHOPS.forEach((n, i) => { if (!n) return; const p = f((i * 2 + 0.5) * W, D), s = sign(n, 2.5, 0.42, { color: '#3b2f22', font: '700 {s}px Georgia, serif', day: 0.05, night: 0.35 }); g.add(put(s, p[0] + Math.sin(F.yaw) * 0.12, 3.05, p[1] + Math.cos(F.yaw) * 0.12, F.yaw)); });
}
/** Where the cupboard stands at the fence (looking to the street), the church door, the middle of the arcade. */
export const STALL = [-17754.9, -2712.2], CHURCH_AT = [-17752.6, -2849.6], ARCADE = PF.to(PF.l / 2 + 2, 1.5);
export const CROPS = [[4, 5, 'st-rhabarber', 'Bunch of rhubarb from the fence', 150, '🌿'], [6, 7, 'st-beeren', 'Currants in a jam jar', 200, '🍒'], [8, 9, 'st-tomaten', 'Tomatoes, one of them enormous', 200, '🍅'], [10, 11, 'st-quitten', 'Three quinces', 150, '🍐'], [12, 3, 'st-gelee', 'Quince jelly, handwriting on the lid', 300, '🍯']];
export const crop = m => CROPS.find(c => (c[0] <= c[1] ? m >= c[0] && m <= c[1] : m >= c[0] || m <= c[1]));
function stall(g) { const k = new Skin(0, 0); k.at(0, 0, 0, PI / 2).box('#6f8a72', 1.2, 1.5, 0.5, 0, 0.35, 0).box('#2f2a22', 1.04, 0.62, 0.02, 0, 1.12, 0.255).box('#8a6d4e', 1.04, 0.04, 0.44, 0, 1.1, 0.04).box('#4a5a4c', 1.4, 0.06, 0.75, 0, 1.87, 0.05).box('#5b4632', 0.07, 0.4, 0.07, -0.5, 0, 0.2).box('#5b4632', 0.07, 0.4, 0.07, 0.5, 0, 0.2).box('#a8a296', 0.16, 0.22, 0.12, 0.42, 1.14, 0.18); for (let i = 0; i < 7; i++) k.ball(['#b8432f', '#d8a63a', '#7f9a44'][i % 3], 0.07, -0.4 + (i % 4) * 0.17, 1.2 + (i > 3 ? 0.08 : 0), 0.12 + (i % 2) * 0.09, 8); for (let i = -9; i < 10; i++) if (Math.abs(i) > 3) k.box('#e6e0d2', 0.09, 0.95, 0.03, i * 0.2, 0.08, -0.12); for (const y of [0.3, 0.8]) for (const q of [-1.3, 1.3]) k.box('#d8d2c4', 1.2, 0.07, 0.04, q, y, -0.15); k.at(); g.add(k.mesh(M.plain())); g.add(put(plate(1.02, 0.4, '#f1ead8', [['Zu viel im Garten', 0.3, '#3a4a30', 800], ['Bitte mitnehmen · Kasse des Vertrauens', 0.16]]), 0.27, 0.86, 0, PI / 2)); }

export const GARTEN_MARKS = [...ROWS.map(r => ({ n: r.n, x: r.x, z: r.z, yaw: 0, far: 900, near: 26, make: g => gables(g, r) })), { n: 'Kirche Staaken-Gartenstadt', x: CH[0], z: CH[1], yaw: 0, far: 1100, near: 30, make: church }, { n: 'Heidebergplan', x: PX[0], z: PX[1], yaw: 0, far: 1200, near: 42, make: plan }, { n: 'Gartenzaun', x: STALL[0], z: STALL[1], yaw: 0, far: 220, near: 0, make: stall }];
export const GARTEN_SKIP = [[-17754.6, -2830.7, 4.6], [-17755.6, -2820.8, 4.6], [-17750.7, -2868.6, 4.6], [-17749.7, -2878.8, 4.6], [-17733.6, -2889.7, 4.6], [-17723.5, -2889.2, 4.6], [-17678.1, -2806, 4.6], [-17668.1, -2805.6, 4.6], [-17765, -2851.2, 4.6], [-17773.7, -2852.1, 3], [-17758, -2850.1, 1.8],
  [-17631.6, -2820.5, 4.2, 1], [-17631.1, -2830, 5, 1], [-17630.4, -2844.3, 6, 1], [-17629.7, -2858.7, 5, 1], [-17629.2, -2868.1, 4, 1]];
/** The shops behind the arcade, the piers, the garden side. */
export const GARTEN_WALLS = [[...PF.to(0, PLAN.deep), ...PF.to(PF.l, PLAN.deep)], ...Array.from({ length: PLAN.n + 1 }, (_, i) => { const u = i * PF.l / PLAN.n; return [...PF.to(u - 0.2, 0.35), ...PF.to(u + 0.2, 0.35)]; }), [...PF.to(0, PLAN.deep), ...PF.to(0, PLAN.d)], [...PF.to(PF.l, PLAN.deep), ...PF.to(PF.l, PLAN.d)], [...PF.to(0, PLAN.d), ...PF.to(PF.l, PLAN.d)], [STALL[0], STALL[1] - 0.7, STALL[0], STALL[1] + 0.7]];
