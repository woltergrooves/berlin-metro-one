// Berlin Life — graefekiez/town: single buildings that everybody here knows. Synagoge Fraenkelufer (what is left of it), the old brick pavilions of the hospital Am Urban
// (Hermann Blankenstein, 1887 to 1890), the former department stores on Oranienplatz: the one with the stone pillars on the corner and the tall frame of the
// Konsumgenossenschaft by Max Taut and Franz Hoffmann (1930 to 1932). Outlines and heights: OpenStreetMap and LoD2 Berlin 2026.
import { Kits, PI, plane, sheet, bump, reveal, spandrel, archring, railing, shade } from './lib.js';
import { plot, roof, casement } from './houses.js';
import { put, sign } from '../kit.js';

const PANE = '#27313a', WOOD = '#ece8dc';
/** All sides of an outline: f(W, i) builds one wall. */
const round = (K, P, f) => P.forEach((a, i) => f(plane(K.to(a), K.to(P[(i + 1) % P.length])), i));
/** A wall with one row (or more) of openings with flat or round heads. o: n, w, y, h, r (rise of the arch), rows [[y, h, r], …], q, deep, col, kit, trim, frame. */
function wall(K, k, W, H, o) {
  const { n, w, rows, deep = 0.22, col, trim = null, frame = WOOD, bars = true } = o, b = W.L / Math.max(1, n); if (!n || W.L < w + 0.3) { sheet(k, col, W, 0, W.L, 0, H); return; }
  for (let i = 0; i < n; i++) { const m = (i + 0.5) * b, a = m - w / 2, e = m + w / 2; sheet(k, col, W, i * b, a, 0, H); sheet(k, col, W, e, (i + 1) * b, 0, H); let last = 0; for (const [y, h, r = 0] of rows) { const s = y + h; sheet(k, col, W, a, e, last, y); reveal(k, shade(col, 0.85), W, a, e, y, s, 0, -deep, false); if (r) { spandrel(k, col, W, m, w / 2, s, s + r, 6, 0, r); archring(k, trim || col, W, m, w / 2, s, 0, -deep, trim ? 0.2 : 0, 0.04, 6, r); const g = 6, Y = z => s + r * Math.sqrt(Math.max(0, 1 - z * z)); for (let j = 0; j < g; j++) { const f = -1 + 2 * j / g, t = f + 2 / g; K.g.quad(PANE, W.P(m + f * w / 2, s, -deep), W.P(m + t * w / 2, s, -deep), W.P(m + t * w / 2, Y(t), -deep), W.P(m + f * w / 2, Y(f), -deep)); } } else if (trim) bump(k, trim, W, a - 0.12, e + 0.12, s, s + 0.2, 0.06, 0, false); if (bars) casement(K, W, a, e, y, s, -deep, frame); else sheet(K.g, PANE, W, a, e, y, s, -deep); bump(K.s, '#b3a78f', W, a - 0.08, e + 0.08, y - 0.12, y, 0.09, 0, false); last = s + r; } sheet(k, col, W, a, e, last, H); }
}

// ── The old hospital ──
const YELLOW = '#bd9a68', RED = '#9a5641', PAV = { 7612: 3, 7613: 3, 7167: 3, 7168: 3, 7335: 1, 7634: 3, 7635: 3, 7166: 3, 7165: 3, 8205: 3, 7205: 3, 7206: 4, 7628: 3, 7198: 2, 7197: 1, 7199: 2 };
export const HOSPITAL = { n: 'Am Urban · altes Krankenhaus', x: 150, z: 2950, yaw: 0, far: 900, near: 70, make(g) {
  const K = new Kits(150, 2950), S = { roof: '#6b4438', wall: YELLOW };
  for (const id in PAV) { const { H, R } = plot(id), fl = PAV[id], sh = (H - 1.4) / fl; round(K, R, (W, i) => { const n = Math.floor(W.L / 2.7); if (R[i][2] === 2) { sheet(K.b, YELLOW, W, 0, W.L, 0, H); return; } wall(K, K.b, W, H, { n, w: 1.15, rows: Array.from({ length: fl }, (_, j) => [1.2 + j * sh, Math.min(2.3, sh - 1.5)]), col: YELLOW, trim: RED, deep: 0.24 }); for (let j = 0; j <= fl; j++) sheet(K.b, RED, W, 0, W.L, 0.55 + j * sh, 0.85 + j * sh, 0.012); bump(K.b, RED, W, 0, W.L, H - 0.55, H - 0.3, 0.16, 0, false); bump(K.b, YELLOW, W, -0.15, W.L + 0.15, H - 0.3, H + 0.02, 0.32, 0, false); if (W.L > 6) for (const u of [0.02, W.L - 0.62]) bump(K.b, shade(YELLOW, 0.93), W, u, u + 0.6, 0, H - 0.5, 0.12); }); roof(K, R.map(p => [p[0], p[1], p[2] === 1 ? 0 : p[2]]), H, S, +id); }
  // the lane between the pavilions: lamps, a sign, the old iron gate standing open
  for (const [x, z, a] of [[143, 2905, 0.4], [170, 2947, 0.4], [118, 2952, 0.4]]) { K.at(x, z, a); K.m.cyl('#2b3230', 0.09, 0.05, 3.4, 0, 0, 0, 8); K.l.box('#ffdca0', 0.24, 0.34, 0.24, 0, 3.4, 0); K.m.spire('#2b3230', 0.26, 0.2, 0, 3.74, 0); K.at(); }
  K.into(g); const o = { color: '#efe8d6', bg: '#5a3a2c', font: '700 {s}px Georgia, serif', night: 0.15 }; K.at(207, 2998, 0); K.p.box('#5a3a2c', 2.5, 0.8, 0.06, 0, 1.2, 0); K.m.box('#2b3230', 0.07, 1.9, 0.07, -1.1, 0, -0.05).box('#2b3230', 0.07, 1.9, 0.07, 1.1, 0, -0.05); K.at(); K.into(g); g.add(put(sign('Krankenhaus Am Urban\n1887 bis 1890 · Hermann Blankenstein', 2.4, 0.7, o), 57, 1.6, 48.05, 0));
} };

// ── Synagoge Fraenkelufer ── white, quiet, with a low hall of columns towards the court
const SY = [[511.9, 2629.5], [512.6, 2632.4], [515.4, 2634.4], [518.2, 2632.9], [520.6, 2633.2], [528.4, 2618], [526.1, 2616.9], [519.4, 2613.8]], WING = [[526.1, 2616.9], [539.7, 2590.1], [533.1, 2586.7], [519.4, 2613.8]];
export const SKIP_SY = [[520.95, 2610.75, 2.13, 0], [512, 2628.75, 0.24, 0], [515.8, 2621.25, 5.04, 0], [520.05, 2632.95, 0.48, 0], [518.8, 2633, 0.57, 0], [512.65, 2631.65, 0.27, 0]];
export const SYNAGOGE = { n: 'Synagoge Fraenkelufer', x: 523, z: 2612, yaw: 0, far: 900, near: 24, make(g) {
  const K = new Kits(523, 2612), W0 = '#ece8dd', T = '#f7f4ec', B = '#a7a294', S = { roof: '#6f5148', wall: W0, rise: 2.4, run: 3.1 };
  for (const [P, H, w, rows] of [[SY, 9.2, 1.5, [[2.6, 3.9, 0.75]]], [WING, 8.65, 1.5, [[2.4, 3.6, 0.75]]]]) { round(K, P, (W, i) => { wall(K, K.s, W, H, { n: P === WING && i === 3 || P === SY && i === 7 ? Math.round(W.L / 4.2) : W.L > 2.3 ? Math.max(1, Math.round(W.L / 3.6)) : 0, w: Math.min(w, W.L * 0.5), rows, col: W0, trim: T, deep: 0.3 }); bump(K.s, B, W, -0.06, W.L + 0.06, 0, 0.9, 0.08, 0, false); bump(K.s, T, W, -0.2, W.L + 0.2, H - 0.75, H - 0.5, 0.14, 0, false); bump(K.s, T, W, -0.35, W.L + 0.35, H - 0.3, H, 0.4, -0.1, false); }); roof(K, P.map(p => [p[0], p[1], 0]), H, S, 3); }
  // the columns: a low portico along the court side, five steps of light and shade
  { const A = [511.8 - 2.0, 2628.7 - 1.05], C = [519.4 - 2.0, 2613.8 - 1.05], W = plane(K.to(C), K.to(A)), yaw = W.yaw, n = 6; for (let i = 0; i < n; i++) { const p = W.P(0.5 + i * (W.L - 1) / (n - 1), 0, 0); K.s.at(p[0], 0, p[2], yaw).box(T, 0.62, 0.16, 0.62, 0, 0.2, 0).cyl(T, 0.24, 0.2, 2.5, 0, 0.36, 0, 14).box(T, 0.6, 0.18, 0.6, 0, 2.86, 0).at(); } const m = W.P(W.L / 2, 0, -1.0); K.s.at(m[0], 0, m[2], yaw).box(B, W.L + 0.4, 0.2, 2.9, 0, 0, 0).box(T, W.L + 0.4, 0.45, 2.9, 0, 3.04, 0).box(W0, W.L + 0.2, 0.2, 2.6, 0, 3.49, 0).at(); }
  // a plain fence and the board
  const F = plane(K.to([503.5, 2636.4]), K.to([530.5, 2627.5])); K.m.quad('#3a4244', F.P(0, 0, 0), F.P(0.01, 0, 0), F.P(0.01, 0.01, 0), F.P(0, 0.01, 0)); K.into(g); g.add(put(sign('SYNAGOGE\nFRAENKELUFER', 1.9, 0.47, { color: '#4a4a44', font: '600 {s}px "Helvetica Neue", Arial, sans-serif', day: 0.02, night: 0.12 }), -6.17, 1.72, 21.7, 0.492));
} };

// ── The two stores on Oranienplatz ──
const CORNER = [[381.4, 1928.6], [394.6, 1898.4], [392.1, 1892.8], [366.4, 1880.7], [360.3, 1892.8], [379.2, 1901.3], [369.5, 1923], [379.4, 1927.6]], TAUT = [[390, 1987], [396.3, 1972.9], [377.5, 1963.5], [371.9, 1978.7]];
export const SKIP_OP = [[380.4, 1928.1, 0.78, 0], [384.45, 1889.6, 0.32, 0], [360.5, 1892.4, 0.38, 0], [390.25, 1980.6, 1.51, 0]];
export const STORES = { n: 'Kaufhäuser am Oranienplatz', x: 384, z: 1930, yaw: 0, far: 1300, near: 1, make(g) {
  const K = new Kits(384, 1930), ST = '#bdb19a', LI = '#d8cfba', BR = '#3b322a';
  // the corner store: stone pillars from the pavement to the eaves, between them four storeys of glass, on top a steep roof with a row of dormers
  round(K, CORNER, (W, i) => {
    const H = 21.6; if (i > 2) { sheet(K.s, '#a79c88', W, 0, W.L, 0, H); return; } const n = Math.max(1, Math.round(W.L / 5)), b = W.L / n; sheet(K.s, shade(ST, 0.7), W, 0, W.L, 0, H, -0.55);
    for (let j = 0; j <= n; j++) { const u = j * b; bump(K.s, ST, W, Math.max(-0.1, u - 0.48), Math.min(W.L + 0.1, u + 0.48), 0, H - 0.9, 0.2, -0.55, true, false, false); bump(K.s, LI, W, u - 0.2, u + 0.2, 4.9, H - 1.2, 0.32, 0.2, true, false, false); bump(K.s, LI, W, u - 0.55, u + 0.55, H - 1.5, H - 0.9, 0.42, 0.1); }
    for (let j = 0; j < n; j++) { const a = j * b + 0.48, e = a + b - 0.96; K.show((j * 3 + i) % 2 ? 2 : 6, W, a, e, 0.5, 3.6, -0.4); bump(K.s, BR, W, a, e, 0, 0.5, -0.3, -0.5, false); bump(K.s, ST, W, a, e, 3.95, 4.85, 0, -0.5, false); for (let f = 0; f < 4; f++) { const y = 4.85 + f * 3.95; for (let q = 0; q < 3; q++) { const u = a + (e - a) * q / 3; sheet(K.g, PANE, W, u + 0.07, u + (e - a) / 3 - 0.07, y + 0.12, y + 3.0, -0.42); } sheet(K.m, BR, W, a, e, y, y + 3.1, -0.44); bump(K.s, f === 3 ? LI : ST, W, a, e, y + 3.1, y + 3.95, -0.12, -0.5, false); if (f < 3) for (let q = 0; q < 3; q++) bump(K.s, LI, W, a + (e - a) * (q + 0.5) / 3 - 0.5, a + (e - a) * (q + 0.5) / 3 + 0.5, y + 3.3, y + 3.75, -0.05, -0.12, true); } }
    bump(K.s, LI, W, -0.4, W.L + 0.4, H - 0.9, H - 0.2, 0.55, -0.4, false); bump(K.s, LI, W, -0.7, W.L + 0.7, H - 0.2, H + 0.12, 0.95, -0.4, false);
  }); roof(K, CORNER.map((p, i) => [p[0], p[1], i < 3 ? 1 : 0]), 21.7, { roof: '#5a4640', wall: ST }, 8);
  // the tall frame of the Konsum: nine storeys, a grid of pale stone, nothing else, and an open hall below
  round(K, TAUT, (W, i) => { const H = 35.4, c = '#cfc8b6', n = Math.round(W.L / 3.7), b = W.L / n, y0 = i === 0 ? 5.6 : 0.4; sheet(K.g, PANE, W, 0, W.L, y0, H - 0.6, -0.5); for (let j = 0; j <= n; j++) bump(K.s, c, W, Math.max(0, j * b - 0.28), Math.min(W.L, j * b + 0.28), 0, H, 0, -0.55, true, false, false); for (let f = 0; f <= 9; f++) { const y = f === 0 ? (i ? 0 : 5) : 5 + (f - 1) * 3.72; bump(K.s, c, W, 0, W.L, y, y + 0.6, 0.0, -0.5, false); if (f && f < 9) for (let j = 0; j < n; j++) for (const q of [1, 2, 3]) sheet(K.m, '#4a4f50', W, j * b + 0.28 + (b - 0.56) * q / 4 - 0.03, j * b + 0.28 + (b - 0.56) * q / 4 + 0.03, y + 0.6, y + 3.72, -0.46); } bump(K.s, shade(c, 1.05), W, -0.12, W.L + 0.12, H - 0.5, H + 0.35, 0.12, -0.6); if (i === 0) for (let j = 1; j < n; j++) { const p = W.P(j * b, 0, -4.4); K.s.box(c, 0.6, 5, 0.6, p[0], 0, p[2], W.yaw); } if (i === 0) for (let j = 0; j < n; j++) K.show([2, 3, 1, 6][j % 4], W, j * b + 0.3, (j + 1) * b - 0.3, 0.4, 4.2, -4.7); });
  K.s.flat('#8d8a82', TAUT.map(p => K.to(p)), 35.4).flat('#8f8a7c', TAUT.map(p => K.to(p)), 5, false); railing(K.m, '#4a4f50', plane(K.to(TAUT[0]), K.to(TAUT[1])), 0.4, 15, 35.7, -1.2, { gap: 0.9 }); K.into(g); g.add(put(sign('MAX-TAUT-HAUS', 3.6, 0.34, { color: '#3a3a36', font: '700 {s}px "Helvetica Neue", Arial, sans-serif', day: 0.02, night: 0.3 }), ...(w => { const p = w.P(4, 5.3, 0.03); return [p[0], p[1], p[2], w.yaw]; })(plane(K.to(TAUT[0]), K.to(TAUT[1])))));
} };
export const HALF = PI / 2;
