// Berlin Life — kulturforum/a_houses: the houses round Potsdamer Platz and south of it, street by street. Atrium Tower (Renzo Piano, 1997, 106 m), theatre and Spielbank (Piano), Grand Hyatt
// (Rafael Moneo), Volksbank (Arata Isozaki), three houses in Linkstraße (Richard Rogers), The Playce, the terracotta houses of Alte Potsdamer Straße, Park Kolonnaden, the two gates of Leipziger Platz,
// Meistersaal (1913). Outlines and heights: a_data.js. What nobody has noted down (exact window axes, colours of some houses) is kept plain.
import { Build, M } from '../kit.js';
import { Shell, skin, cell, parts, half, out, PI } from './lib.js';
import * as D from './a_data.js';
import { SERIF, pts, edges, on, band, pier, show, shells, raise, drum, word, close, fuse, near } from './a_lib.js';

const TERRA = '#c9a88c', TERRA2 = '#bf9d84', SAND = '#d6ccb8', ZINC = '#8f948f';
const mark = (n, d, far, close, make, x = d[0], z = d[1]) => ({ n, x, z, yaw: 0, far, near: close, make });
/** A flat glass canopy over a door: in the middle of wall e at u. */
const canopy = (k, c, e, u, w, y = 3.4, out = 2.2) => { const [x, z] = on(e, u, out / 2), a = on(e, u - w / 2 + 0.3, 0), b = on(e, u + w / 2 - 0.3, 0); c.box('#c6d5d8', w, 0.05, out, x, y, z, e.yaw); k.box('#6d7375', w + 0.1, 0.12, 0.1, ...((p) => [p[0], y - 0.04, p[1]])(on(e, u, out)), e.yaw); for (const p of [a, b]) k.bar('#6d7375', [p[0], y + 1.2, p[1]], [p[0] + e.n[0] * out, y + 0.05, p[1] + e.n[1] * out], 0.05); };
/** The wall of an outline that comes nearest to a point (local axes). */
const wallAt = (P, x, z) => { let b = null, m = 1e9; for (const e of edges(P, 1.5)) { const u = Math.max(0, Math.min(e.l, (x - e.a[0]) * e.t[0] + (z - e.a[1]) * e.t[1])), p = on(e, u), d = Math.hypot(p[0] - x, p[1] - z); if (d < m) { m = d; b = { e, u }; } } return b; };
const foot = d => pts(d[2][0].slice(2));
/** Lettering over the wall nearest to a place in city metres. */
const over = (g, d, t, w, h, X, Z, y, o) => { const { e, u } = wallAt(foot(d), X - d[0], Z - d[1]), [x, z] = on(e, Math.min(e.l - w / 2, Math.max(w / 2, u))); word(g, t, w, h, x, y, z, e.yaw, o); return { e, u }; };

// ── Reichpietschufer and Eichhornstraße: the Atrium Tower. A long wing round a hall of glass, at its south end the tower: terracotta, towards the canal a skin of glass, on top the green cube ──
const S0 = [-0.337, 0.9415], CUT = [-9.5, 50];
export const TOWER = { x: D.ATRIUM[0] - 17, z: D.ATRIUM[1] + 64 };
const atrium = { n: 'Atrium Tower', x: D.ATRIUM[0], z: D.ATRIUM[1], yaw: 0, far: 2600, near: 60, make(g) {
  const F = pts(D.ATRIUM[2][0]), H = shells(), pl = H.pl = H.of('plain'), fi = H.of('fine'), k = new Build(), T = half(F, CUT, S0), W = half(F, CUT, [-S0[0], -S0[1]]), N = half(W, [0, -30], [-S0[0], -S0[1]]), Mi = half(W, [0, -30], S0), R = cell('rod');
  // wing: glass at the foot, above it storeys of terracotta rods with a joint of glass every thirty metres
  for (const [P, top] of [[N, 35.2], [Mi, 42.5]]) { for (const e of edges(P)) { H.of('shop').wall(e.a, e.b, 0, 6.6, '#9d9484', { bay: 3.6, st: 6.6 }); const long = e.l > 20; H.of(long || e.l > 5 ? 'rod' : 'sheer').wall(e.a, e.b, 6.6, top, TERRA, { ...R, st: (top - 6.6) / Math.round((top - 6.6) / 3.65), from: 6.6 }); if (e.l < 3) continue; for (let y = 6.6; y < top; y += 3.65 * 2) band(fi, e, y - 0.16, y + 0.12, 0.14, '#b3937a', -0.14, e.l + 0.14, 2); band(pl, e, top - 0.3, top + 0.6, 0.24, '#b3937a'); for (let i = 0, n = Math.round(e.l / 8.1); i <= n; i++) pier(fi, e, Math.min(e.l - 0.35, Math.max(0.35, i * e.l / n)), 0.7, 0.2, 0, 6.6, '#b3937a'); } pl.cap(P, top, ZINC); }
  // the roof of the hall: a long ridge of glass
  const Q = pts(D.HALL[2][0]), a = [-8.3, 45], b = [12, -18], hw = 6.4, n = [0.952, 0.307], gl = new Shell(), q = (p, s, y) => [p[0] + n[0] * s, y, p[1] + n[1] * s]; void Q; for (const s of [-1, 1]) { const L = [q(a, s * hw, 42.6), q(b, s * hw, 42.6), q(b, 0, 45.4), q(a, 0, 45.4)]; if (s > 0) gl.quad(...[L[0], L[1], L[2], L[3]], '#7f9aa3'); else gl.quad(...[L[1], L[0], L[3], L[2]], '#7f9aa3'); for (let i = 0; i <= 12; i++) { const t = i / 12, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; k.bar('#c9cecd', q(c, s * hw, 42.7), q(c, 0, 45.5), 0.12); } } gl.tri(q(a, -hw, 42.6), q(a, hw, 42.6), q(a, 0, 45.4), '#7f9aa3').tri(q(b, hw, 42.6), q(b, -hw, 42.6), q(b, 0, 45.4), '#7f9aa3');
  // tower: the short walls are the two piers of terracotta that stand out to the south, the glass skin lies between them and to the west
  const top = 85.8, glass = e => e.l > 6 && (e.n[0] * S0[0] + e.n[1] * S0[1] > 0.6 || e.n[0] < -0.85), c = cell('sheer');
  for (const e of edges(T)) { const G = glass(e); H.of('shop').wall(e.a, e.b, 0, 7.2, '#9d9484', { bay: 3.6, st: 7.2 }); H.of(G ? 'sheer' : 'rod').wall(e.a, e.b, 7.2, top, G ? '#b9c2c2' : TERRA, { ...(G ? c : R), st: (top - 7.2) / 21, from: 7.2 }); if (e.l > 2) for (let i = 0; i < 22; i++) { const y = 7.2 + i * (top - 7.2) / 21; { const w = G ? 0.34 : 0.12; band(fi, e, y - 0.14, y + 0.1, w, G ? '#aeb6b5' : '#b3937a', -w, e.l + w, 2); }; } band(pl, e, top - 0.3, top + 0.8, 0.2, '#b3937a'); }
  pl.cap(T, top, ZINC);
  // the two flat shafts that rise over the roof, the cube of green glass, the mast
  const yaw = -Math.atan2(0.337, 0.9415) * -1, at = (u, v) => [CUT[0] + 0.9415 * u - 0.337 * v, CUT[1] + 0.337 * u + 0.9415 * v], [x1, z1] = at(-9.5, 9), [x2, z2] = at(12.5, 9), [x3, z3] = at(12.5, 13.5); void yaw;
  const o = { ...R, n: undefined }; H.of('rod').box(TERRA, 5, 4.6, 15, x1, top, z1, -0.344, { ...o, from: top, top: ZINC }).box(TERRA, 11, 4.6, 22, x2, top, z2, -0.344, { ...o, from: top, top: ZINC }); const C = new Build(), cb = 9; C.box('#1f8a5c', cb, cb, cb, x3, top + 4.6, z3, -0.344); k.at(x3, top + 4.6, z3, -0.344); for (const u of [-1, -1 / 3, 1 / 3, 1]) for (const s of [-1, 1]) { k.box('#d5dad6', 0.16, cb, 0.16, u * cb / 2, 0, s * cb / 2).box('#d5dad6', 0.16, cb, 0.16, s * cb / 2, 0, u * cb / 2).box('#d5dad6', cb, 0.16, 0.16, 0, (u + 1) * cb / 2 - 0.08, s * cb / 2).box('#d5dad6', 0.16, 0.16, cb, s * cb / 2, (u + 1) * cb / 2 - 0.08, 0); } k.at(); k.cyl('#c9cecd', 0.14, 0.05, 106 - top - 13.6, x3, top + 13.6, z3, 8);
  show(g, H.S); g.add(k.mesh(M.metal()), gl.mesh(M.glass()), C.mesh(M.glass())); const E = edges(F).filter(e => e.l > 90)[0], [x, z] = on(E, E.l * 0.72); word(g, 'ATRIUM TOWER', 7.4, 0.8, x, 5.1, z, E.yaw); const w = new Build(), cl = new Build(); canopy(w, cl, E, E.l * 0.72, 8, 3.9, 3); g.add(close(w.mesh(M.metal())), close(cl.mesh(M.clear(), false)));
} };

// ── Marlene-Dietrich-Platz: theatre and Spielbank under big folded roofs of metal, between them the foyer of glass that opens to the square ──
const METAL = '#b8b09c', theater = mark('Theater am Potsdamer Platz', D.THEAT, 1500, 46, g => {
  const S = parts(D.THEAT[2].map(([t, d, q, ...v]) => [t === 24 ? 'v' : 'w', 0, t, d, q, ...v]), { v: { skin: 'sheer', col: '#c3c9c6', roof: METAL }, w: { skin: 'gold', col: '#bdb5a3', roof: METAL } }, { rim: '#d2ccbb' }), k = new Build(), P = pts(D.THEAT[2][1].slice(3)), e = edges(P).find(q => q.a[0] > 15 && q.b[0] > 15);
  // steel trees in front of the glass, the doors, the name
  if (e) { for (let i = 0; i <= 5; i++) { const u = 1 + i * (e.l - 2) / 5, [x, z] = on(e, u, 1.1), h = 13.8; k.cyl('#d5d8d7', 0.2, 0.16, h, x, 0, z, 10); } const [x, z] = on(e, e.l / 2); word(g, 'THEATER AM POTSDAMER PLATZ', 17, 1, x, 4.35, z, e.yaw, { night: 1, d: 2.5 }); k.box('#8b9295', e.l * 0.7, 0.18, 2.6, ...(p => [p[0], 3.6, p[1]])(on(e, e.l / 2, 1.3)), e.yaw); } show(g, S); g.add(k.mesh(M.metal()));
});
const spielbank = mark('Spielbank Berlin', D.SPIEL, 1200, 34, g => {
  const S = parts(D.SPIEL[2].map(([t, d, q, ...v]) => ['w', 0, t, d, q, ...v]), { w: { skin: 'gold', col: '#bd937e', roof: METAL } }, { rim: '#d2ccbb' }), gl = new Shell();
  // towards the street a long band of glass on the ground, the name in light
  for (const e of edges(out([[19.3, 58.5], [15.3, 41.1], [10.8, 42], [0.6, -11.6], [-2.6, -23.8], [-8.6, -60], [-18, -40], [-10, 58]]))) { if (e.l < 30 || e.n[0] < 0.6) continue; const c = cell('shop'); gl.wall(on(e, 0.6, 0.12), on(e, e.l - 0.6, 0.12), 0.5, 4.4, '#6f5a4c', { ...c, st: 3.9, from: 0.5 }); band(gl, e, 4.4, 4.75, 0.9, '#b8b09c', 0, e.l); const [x, z] = on(e, e.l * (e.l > 50 ? 0.3 : 0.5)); word(g, 'SPIELBANK BERLIN', 11, 1.1, x, 6.2, z, e.yaw, { color: '#ffd98a', night: 1 }); }
  show(g, S); g.add(gl.mesh(skin('shop')));
});
// Red sandstone, narrow windows in calm rows, the corner to the square cut round
const hyatt = mark('Grand Hyatt', D.HYATT, 1100, 46, g => {
  const H = raise(D.HYATT, { skin: 'red', col: '#b58f82', roof: '#8a857b', edge: '#c29f92', line: '#c29f92', step: 4, d: 0.12, base: { h: 5.4, col: '#a37f73', pier: '#b58f82', gap: 5.1 } }), k = new Build(), c = new Build(); show(g, H.S); const { e, u } = over(g, D.HYATT, 'GRAND HYATT', 7.2, 0.8, -2472, 1200, 6, { font: SERIF, color: '#f1dfb4' }); canopy(k, c, e, u, 9, 4.1, 3.6); over(g, D.HYATT, 'GRAND HYATT', 9, 1, -2440, 1222, 26.4, { font: SERIF, color: '#f1dfb4' }); g.add(close(k.mesh(M.metal())), close(c.mesh(M.clear(), false)));
});
// ── The houses along Alte Potsdamer Straße, Eichhornstraße and Voxstraße in their terracotta ──
const terra = (n, d, r, o = {}, more) => mark(n, d, o.far || 800, r, g => { const H = raise(d, { skin: 'rod', col: TERRA, roof: ZINC, line: '#b3937a', edge: '#b3937a', base: { h: 5.1, col: '#8f7a68', pier: '#b3937a', gap: 8.1 }, ...o }); more?.(g, H); show(g, H.S); });
// north: glass to Potsdamer Straße, the other sides in ochre stone (colours as noted in the map)
const vox = mark('House between Varian-Fry-Straße and Voxstraße', D.VOX, 800, 0.01, g => { const H = raise(D.VOX, { skin: 'lime', col: '#d2b496', roof: ZINC, line: '#c0a385', step: 1, d: 0.1, base: { h: 5, col: '#a88764', pier: '#c0a385', gap: 6.6 }, side: e => (e.n[1] < -0.7 && e.l > 5 ? { skin: 'sheer', col: '#a9bcc8', line: '#b7c4cb' } : null) }); show(g, H.S); });
const cine = mark('House of the CinemaxX', D.CINE, 800, 0.01, g => { const H = raise(D.CINE, { skin: 'rod', col: '#cdb08f', roof: ZINC, line: '#b89c7e', step: 2, base: { h: 2.3, col: '#8f7a68' }, edge: '#b89c7e' }); const P = pts(D.CINE[2][1].slice(2)); for (const e of edges(P)) if (e.l > 6) { band(H.fi, e, 5.2, 5.7, 0.5, '#b89c7e'); H.of('shop').wall(on(e, 0, 0.1), on(e, e.l, 0.1), 0, 5.2, '#7c6c5e', { bay: 3.6, st: 5.2 }); } show(g, H.S); });
const keil = terra('Alte Potsdamer Straße, wedge', D.KEIL, 0.01, { col: TERRA2 });
// The corner where the old street begins to run downhill: a round tower of rods and glass, the wing behind it like a slice of cake
const rund = terra('Alte Potsdamer Straße, round corner', D.TRI1, 0.01, {}, (g, H) => { drum(H, 24.4, -23, 5.9, 27.9, 35.4, { col: '#c9cfce', n: 20 }); });
const bohne = terra('Marlene-Dietrich-Platz, east side', D.BOHNE, 0.01, { step: 2 });
const imax = terra('Marlene-Dietrich-Platz, dome', D.IMAX, 0.01, { step: 2 }, g => { const k = new Build(); k.dome('#a9b0b1', 17.3, 9.4, 1.9, 33.4, -5.6, { n: 28, top: 2.4 }).cyl('#c9cfce', 2.6, 2.6, 0.7, 1.9, 42.6, -5.6, 20); g.add(k.mesh(M.metal())); });
const sued = terra('Linkstraße, corner of Eichhornstraße', D.SUED, 0.01, { col: '#d3bb94', line: '#bda581', edge: '#bda581' });

// ── Linkstraße: three houses round a yard (Rogers). Steel, glass, tiles of a warm yellow, round towers of glass at the lanes ──
const YEL = '#d9c083', rogers = (n, d, towers, blind) => mark(n, d, 800, 0.01, g => {
  const H = raise(d, { skin: 'steel', col: YEL, roof: '#a6aaa6', line: '#d3d8d6', d: 0.42, edge: '#c4cac8', base: { h: 5.2, col: '#9aa1a1', pier: '#c4cac8', gap: 6 } }), k = new Build(), top = d[2][0][1]; for (const [X, Z, r, y = top + 3] of towers) drum(H, X - d[0], Z - d[1], r, 0, y, { col: '#dfe3e1', n: 18 });
  // steel ties up the front, coloured blinds here and there (which ones: our own choice)
  const e = edges(foot(d)).filter(q => q.n[0] > 0.8).sort((a, b) => b.l - a.l)[0]; for (let u = 6, i = 0; u < e.l - 3; u += 6, i++) { const p = on(e, u, 0.75), q = on(e, u, 0.45); k.box('#c9cfcd', 0.14, top - 5.6, 0.3, p[0], 5.2, p[1], e.yaw); for (let j = 1; j < 7; j++) if ((i * 5 + j * 3) % 7 < 2) k.box(blind[(i + j) % blind.length], 2.5, 1.5, 0.08, q[0] + e.t[0] * 1.6, 5.2 + j * 3.6 + 1.2, q[1] + e.t[1] * 1.6, e.yaw); } show(g, H.S); g.add(close(k.mesh(M.metal())));
});
const link = [rogers('Linkstraße, first house', D.ROG1, [[-2314.5, 1248, 3]], ['#d9b95e', '#b8664a']), rogers('Linkstraße, second house', D.ROG2, [[-2325, 1262.5, 3], [-2341.5, 1312, 3]], ['#b8664a', '#d9b95e', '#6b8aa0']), rogers('Linkstraße, third house', D.ROG3, [[-2347, 1325.6, 2.4], [-2310, 1340.6, 3], [-2310.6, 1347.2, 2.4], [-2328.5, 1381, 3], [-2363.4, 1375.6, 2.4]], ['#d9b95e', '#6b8aa0'])];
// The Playce: the old arcade between the houses, three storeys under one long roof of glass, open at both ends
const playce = mark('The Playce', D.MALL, 900, 30, g => {
  const H = raise(D.MALL, { skin: 'steel', col: '#b9b4a6', roof: '#9aa09e', base: { h: 4.8, col: '#6d6f6c' }, edge: '#c4cac8' }), k = new Build(), gl = new Shell(), A = [29.6, -81.5], B = [-29, 82.1], n = [0.941, 0.337], q = (t, s, y) => [A[0] + (B[0] - A[0]) * t + n[0] * s, y, A[1] + (B[1] - A[1]) * t + n[1] * s];
  for (const s of [-1, 1]) { const L = [q(0, s * 5.4, 16.2), q(1, s * 5.4, 16.2), q(1, 0, 20.2), q(0, 0, 20.2)]; if (s < 0) gl.quad(...L, '#86a0a8'); else gl.quad(L[1], L[0], L[3], L[2], '#86a0a8'); for (let i = 0; i <= 16; i++) k.bar('#dfe3e1', q(i / 16, s * 5.4, 16.25), q(i / 16, 0, 20.25), 0.16); } gl.tri(q(0, 5.4, 16.2), q(0, -5.4, 16.2), q(0, 0, 20.2), '#86a0a8').tri(q(1, -5.4, 16.2), q(1, 5.4, 16.2), q(1, 0, 20.2), '#86a0a8');
  // the two ends: a wall of glass between white frames, the name over the doors
  for (const [t, y] of [[0, 1], [1, -1]]) { const c = q(t, 0, 0), yaw = Math.atan2(-(B[0] - A[0]), -(B[1] - A[1])) + (y < 0 ? PI : 0), f = [Math.sin(yaw), Math.cos(yaw)], r = [Math.cos(yaw), -Math.sin(yaw)], p = (u, d) => [c[0] + r[0] * u + f[0] * (2.15 + d), c[2] + r[1] * u + f[1] * (2.15 + d)]; for (const u of [-6, -3, 0, 3, 6]) { const [x, z] = p(u, 0.25); k.box('#eceeec', 0.3, 16.4, 0.4, x, 0, z, yaw); } for (const h of [3.7, 9.4, 15.9]) { const [x, z] = p(0, 0.25); k.box('#eceeec', 12.6, 0.36, 0.44, x, h, z, yaw); } const [x, z] = p(0, 0.5); word(g, 'THE PLAYCE', 9.4, 1.5, x, 11.6, z, yaw, { night: 1 }); }
  show(g, H.S); g.add(k.mesh(M.metal()), gl.mesh(M.glass()));
});

// ── Volksbank, two houses with a front of brown and rose ceramic in stripes, the top storeys of glass moving in a slow wave ──
const wave = (H, d, y0, y1) => { const s = H.of('sheer'), c = cell('sheer'); for (const e of edges(foot(d))) { if (e.l < 26) continue; const n = Math.round(e.l / 3), f = i => { const u = i / n * e.l, env = Math.min(1, u / 5, (e.l - u) / 5); return on(e, u, 0.12 + env * (0.75 + 0.75 * Math.sin(u / 15 * 2 * PI))); }; for (let i = 0; i < n; i++) { const A = f(i), B = f(i + 1), P = [A, B, on(e, (i + 1) / n * e.l), on(e, i / n * e.l)], q = (p, y) => [p[0], y, p[1]]; s.wall(A, B, y0, y1, '#b3a9a2', { ...c, st: 3.6, from: y0, n: 2 }); H.pl.quad(q(A, y1), q(B, y1), q(P[2], y1), q(P[3], y1), '#8a7468').quad(q(P[3], y0), q(P[2], y0), q(B, y0), q(A, y0), '#8a7468'); } } };
const bank = (n, d, r, name) => mark(n, d, 900, r, g => { const H = raise(d, { skin: 'stripes', col: '#c6aca0', roof: '#8f8a80', edge: '#6a4c43', base: { h: 5.4, col: '#6a4c43', pier: '#6a4c43', gap: 7.2 } }), top = d[2][0][1]; wave(H, d, top - 7.6, top + 0.2); show(g, H.S); if (name) over(g, d, 'Berliner Volksbank', 8, 0.9, ...name, 6.2); });
const banks = [bank('Berliner Volksbank', D.BANK1, 40, [-2404, 1522]), bank('Schellingstraße, south side', D.BANK2, 0.01)];

// ── Park Kolonnaden along the lawn: at the crossing a head house with a round front of glass, behind it four houses of brick whose ground floor stands back behind columns ──
const kopf = mark('Park Kolonnaden', D.KOLO1, 1400, 30, g => { const H = raise(D.KOLO1, { skin: 'sheer', col: '#b6bfc0', roof: '#a09c92', line: '#c9cfcd', d: 0.3, edge: '#c9cfcd', base: { h: 7.4, deep: 2.4, skin: 'pane', col: '#a9afae', pier: '#d5d8d5', gap: 6 }, side: e => (e.l > 30 ? { skin: 'clinker', col: '#a27d6b', line: '#8a6757' } : null) }); show(g, H.S); });
const kolo = (n, d) => mark(n, d, 800, 0.01, g => { const H = raise(d, { skin: 'clinker', col: '#a27d6b', roof: '#8d8a82', line: '#c9bda6', step: 7, d: 0.1, edge: '#c9bda6', base: { h: 5, deep: 2.2, col: '#7d6a5c', pier: '#a27d6b', gap: 5.4 } }); show(g, H.S); });
const kolos = [kolo('Park Kolonnaden, first house', D.KOLO2), kolo('Park Kolonnaden, second house', D.KOLO3), kolo('Park Kolonnaden, third house', D.KOLO4), kolo('Park Kolonnaden, fourth house', D.KOLO5)];

// ── Leipziger Platz: the two corners of the octagon at the crossing. Eaves at one height, two storeys set back, an open walk along the square ──
const gate = (n, d) => mark(n, d, 900, 0.01, g => { const H = raise(d, { skin: 'lime', col: SAND, roof: '#87857d', line: '#c6b998', step: 2, d: 0.14, edge: '#c6b998', base: { h: d[2][0][1] < 5 ? 4.5 : 5.2, col: '#b9ad92', pier: '#cdbf9f', gap: 5.4 } }); show(g, H.S); });
const gates = [gate('Leipziger Platz, Nordwest', D.LPN), gate('Leipziger Platz, Südwest', D.LPS)];

// ── Köthener Straße 38: the Meistersaal house of 1913, light stone, tall pilasters over a strong ground floor ──
const meister = mark('Meistersaal', D.MEIST, 700, 24, g => {
  const H = raise(D.MEIST, { skin: 'hall1913', col: '#cfc3a8', roof: '#77736b', edge: '#ddd2b8', base: { h: 5.6, col: '#b7ab8f' }, doors: 0 }), e = wallAt(foot(D.MEIST), -16, -8).e, k = new Build(), n = Math.max(1, Math.round(e.l / 3.1)); for (let i = 0; i <= n; i++) { const u = Math.min(e.l - 0.45, Math.max(0.45, i * e.l / n)); pier(H.fi, e, u, 0.72, 0.4, 6.4, 19.6, '#ddd2b8'); const [x, z] = on(e, u, 0.2); k.box('#e6dcc4', 1, 0.6, 0.75, x, 19.4, z, e.yaw); } band(H.pl, e, 5.5, 6.4, 0.5, '#ddd2b8'); band(H.pl, e, 20, 21.2, 0.7, '#ddd2b8'); show(g, H.S);
  const u = e.l * 0.42, [x, z] = on(e, u, 0.1); k.box('#ddd2b8', 4.6, 4.9, 0.5, x, 0, z, e.yaw).box('#4a3426', 2.4, 3.6, 0.6, x, 0.1, z, e.yaw); g.add(close(k.mesh(M.stone()))); word(g, 'MEISTERSAAL', 4, 0.5, x, 4.1, z, e.yaw, { color: '#3b3226', font: SERIF, day: 0, night: 0.5, d: 0.3 });
});
const DAIMLER = [theater, spielbank, hyatt, vox, cine, keil, rund, bohne, imax, sued, ...link, playce, ...banks], PARK = [kopf, ...kolos, meister];
export const A_HOUSES = [fuse('Atrium Tower, walls', atrium.x, atrium.z, 2600, [atrium]), fuse('Marlene-Dietrich-Platz and Linkstraße', -2400, 1290, 1500, DAIMLER), fuse('Park Kolonnaden, all houses', -2175, 1310, 1200, PARK), fuse('Leipziger Platz, west corners', -2105, 1045, 1200, gates), ...[atrium, ...DAIMLER, ...PARK, ...gates].map(near)];
/** Lines shown at a house: only what is certain. */
export const A_SIGHT = { 'Atrium Tower': 'Renzo Piano, 1997. Terracotta, 106 metres, and a green cube on top.', 'Theater am Potsdamer Platz': 'Folded roofs of metal, a front of glass. Every February the Berlinale moves in.', 'Spielbank Berlin': 'The roof is folded, the hands inside are not.', 'Grand Hyatt': 'Rafael Moneo built it in red sandstone.', 'Berliner Volksbank': 'Arata Isozaki, brown and rose ceramic. The top storeys make waves.', 'The Playce': 'The old Arkaden, three storeys under one long roof.', 'Park Kolonnaden': 'A round front of glass, and behind it four houses in a row along the lawn.', Meistersaal: '1913. Concerts upstairs, and later a famous recording studio beside the Wall.' };
