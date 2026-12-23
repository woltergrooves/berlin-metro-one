// Berlin Life — koenigsheide/karlshorst: the house of the Museum Berlin-Karlshorst, the theatre beside the S-Bahn, the church Zur frohen Botschaft with its broad tower, and the stone that
// remembers the villa colony of 1895. Outlines from OpenStreetMap, heights from the survey. City metres in the raw faces, local metres in the boxes.
import { M, sign, put } from '../kit.js';
import { Skin, frame, rect, plate, PI } from './lib.js';

/** Puts the boxes of k at a point u along the wall A → B: x along it, +z out of the house. */
export const on = (k, A, B, u = 0, v = 0) => { const F = frame(A, B), [x, z] = k.l(...F.to(u, v)); k.at(x, 0, z, F.yaw); return F; };
/** Hangs a flat thing on the wall A → B: u along, d in front of it. */
export const hang = (g, o, m, A, B, u, y, d = 0.08) => { const F = frame(A, B), [x, z] = F.to(u, -d); g.add(put(m, x - o[0], y, z - o[1], F.yaw)); return m; };
/** Four corners of a surveyed block: centre, size, angle in degrees. */
export const block4 = (cx, cz, w, d, deg) => { const a = deg * PI / 180, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [cx + u * c - v * s, cz + u * s + v * c]; return [p(-w / 2, -d / 2), p(w / 2, -d / 2), p(w / 2, d / 2), p(-w / 2, d / 2)]; };

// ── Museum: the mess hall of an army engineers’ school, 1930s. Grey plaster, a tall porch, a hipped roof. ──
export const MUSEUM = [8836, 3872], MUS_DOOR = [8810.4, 3879.6];
function museum(g) {
  const O = MUSEUM, k = new Skin(...O), gl = new Skin(...O), r = new Skin(...O), W = '#c9c4b4', T = '#dcd8cb', S = '#a39d8e', R = '#7d4a3a', H = 9.6, win = { bay: 3.5, ww: 1.35, wh: 2.35, sill: 1.35, sh: 4.35, rows: 2, col: W, trim: T, frame: '#eceae2', bars: [1, 2] };
  const A = [8813.8, 3868.6], B = [8820.8, 3885.9], hall = [A, [8836.4, 3859.6], [8843.6, 3877.1], B], cross = [[8834.3, 3854.4], [8848, 3848.9], [8859.1, 3876.6], [8845.7, 3881.9]], low = [[8842.2, 3883.6], [8862.1, 3875.5], [8864.8, 3881.7], [8844.7, 3889.5]];
  k.house(gl, hall, 0, H, { ...win, sides: (i, L, a) => (Math.hypot(a[0] - A[0], a[1] - A[1]) < 0.3 ? { n: 7, ww: 1.3, skip: (c, j) => c > 1 && c < 5 && !j } : L < 19 ? null : {}) }).house(gl, cross, 0, H, win).house(gl, low, 0, 5.6, { ...win, rows: 1, wh: 2.8, sill: 1, bay: 2.9 });
  for (const P of [hall, cross]) { k.band(P, 0, 0.75, 0.12, S).band(P, H - 0.55, 0.55, 0.32, T); r.roof(P, H, 7.4, { hip: 8.6, over: 0.75, col: R }); } k.cap(low, 5.6, S).band(low, 5.2, 0.55, 0.25, T);
  const F = on(k, A, B, 9.33); k.box(S, 11.6, 0.18, 5.4, 0, 0, 2.7).box(S, 11, 0.36, 4.9, 0, 0, 2.45).box(S, 10.4, 0.54, 4.4, 0, 0, 2.2); for (const u of [-4.35, -1.45, 1.45, 4.35]) k.box(T, 0.8, 4.5, 0.8, u, 0.54, 3.4).box(S, 1, 0.25, 1, u, 0.54, 3.4); k.box(T, 9.7, 0.85, 4.1, 0, 5.04, 2.05).box(S, 10.2, 0.2, 4.5, 0, 5.89, 2.15).box(T, 9.7, 0.45, 0.2, 0, 6.09, 3.95).box(T, 0.2, 0.45, 4, -4.75, 6.09, 2).box(T, 0.2, 0.45, 4, 4.75, 6.09, 2); for (const u of [-2.65, 0, 2.65]) k.box('#5a4632', 1.7, 3.3, 0.16, u, 0.54, 0.1).box(T, 2.1, 0.24, 0.4, u, 3.84, 0.12).box('#3a2f24', 0.05, 3.2, 0.05, u, 0.56, 0.2); k.at(); void F;
  g.add(k.mesh(M.stone()), gl.mesh(M.glass()), r.mesh(M.stone())); hang(g, O, sign('MUSEUM BERLIN-KARLSHORST', 5.2, 0.42, { color: '#4a463c', night: 0.5 }), A, B, 9.33, 5.46, 4.13);
  const q = new Skin(...O); q.at(...[8807.2 - O[0], 0, 3886.4 - O[1]], -1.95).box('#4b4d4c', 0.08, 2.1, 0.08, -0.85, 0, 0).box('#4b4d4c', 0.08, 2.1, 0.08, 0.85, 0, 0); g.add(q.mesh(M.metal())); g.add(put(plate(1.7, 1.2, '#f1efe8', [['Museum Berlin-Karlshorst', 0.12], ['In diesem Haus wurde in der Nacht', 0.075, '#333', 500], ['vom 8. zum 9. Mai 1945 die Kapitulation', 0.075, '#333', 500], ['der deutschen Wehrmacht unterzeichnet.', 0.075, '#333', 500], ['Di bis So 10 bis 18 Uhr · Eintritt frei', 0.075, '#333', 700]]), 8807.2 - O[0] - 0.05, 1.45, 3886.4 - O[1] + 0.03, -1.95));
}

// ── Theater Karlshorst, 1948 to 1949, built for the Soviet troops as their Haus der Offiziere. ──
export const THEATER = [7921, 4362], THEATER_DOOR = [7943, 4350];
function theater(g) {
  const O = THEATER, k = new Skin(...O), gl = new Skin(...O), W = '#e6d3a8', T = '#f3eddf', S = '#b4a78e', A = [7952.8, 4368.4], B = [7907.4, 4334.6], main = [A, B, [7893.9, 4355.9], [7904.8, 4364], [7901.3, 4368.6], [7934.3, 4393.1]], H = 13.4;
  const F0 = frame(A, B); k.house(gl, main, 0, H, { col: W, trim: T, n: 0, sides: (i, L, a) => (Math.abs(L - F0.l) < 0.1 ? { n: 15, ww: 1.55, wh: 5.2, sill: 6.1, rows: 1, bars: [1, 4], head: 0.78 } : L > 28 && L < 34 ? { n: 6, ww: 1.4, wh: 2.2, sill: 1.6, sh: 5, rows: 2 } : null) }); k.cap(main, H, '#77736a').band(main, 0, 1, 0.14, S).band(main, H - 1.1, 0.5, 0.3, T).band(main, H - 0.35, 0.7, 0.55, T).band(main, 5.55, 0.35, 0.2, T);
  const back = [[7926.6, 4387.3], [7922.3, 4393.1], [7897.1, 4374.3], [7901.3, 4368.6]], side = [[7911.3, 4329.2], [7922.8, 4337.7], [7918.8, 4343], [7907.4, 4334.6]], fly = block4(7912, 4366.5, 17, 24, 37); k.house(gl, back, 0, 6.6, { col: W, trim: T, bay: 4, ww: 1.2, wh: 1.7, rows: 1, sill: 2 }).cap(back, 6.6, '#77736a').band(back, 6.2, 0.5, 0.25, T).house(gl, side, 0, 6.6, { col: W, trim: T, bay: 3.4, ww: 1.4, wh: 2.8, rows: 1, sill: 1.4 }).cap(side, 6.6, '#77736a').band(side, 6.2, 0.5, 0.3, T); k.house(gl, fly, H, 18, { col: W, n: 0 }).cap(fly, 18, '#77736a').band(fly, 17.6, 0.5, 0.25, T);
  const F = frame(A, B), M0 = 22.4; for (let i = 0; i <= 15; i++) { on(k, A, B, F.l * i / 15); const w = i % 15 ? 0.62 : 1.1; k.box(T, w, 6.6, 0.32, 0, 5.8, 0.16).box(T, w + 0.24, 0.42, 0.5, 0, 12, 0.2).box(T, w + 0.2, 0.3, 0.46, 0, 5.75, 0.2); }
  on(k, A, B, M0); k.box(S, 40.6, 0.2, 6.2, 0, 0, 3.1).box(S, 39.8, 0.4, 5.3, 0, 0, 2.65).box(T, 38.7, 0.9, 3.6, 0, 4.45, 1.8).box(T, 39.2, 0.25, 4.1, 0, 5.35, 1.9); for (let i = 0; i < 10; i++) k.box(T, 0.8, 4.05, 0.8, -18.95 + i * 4.21, 0.4, 3.1).box(S, 1, 0.35, 1, -18.95 + i * 4.21, 0.4, 3.1); for (let i = 0; i < 40; i++) k.box(T, 0.16, 0.62, 0.16, -19.2 + i * 0.985, 5.6, 3.7); k.box(T, 38.7, 0.14, 0.26, 0, 6.2, 3.7); for (let i = 0; i < 5; i++) { k.box('#6a4a2c', 2.2, 3.2, 0.14, -8.42 + i * 4.21, 0.4, 0.08); on(gl, A, B, M0 - 8.42 + i * 4.21); gl.box('#2a333a', 0.78, 1.5, 0.05, -0.5, 1.6, 0.18).box('#2a333a', 0.78, 1.5, 0.05, 0.5, 1.6, 0.18); } for (const u of [-14.8, 14.8]) k.box('#40474a', 1.3, 1.8, 0.1, u, 1.5, 0.06); k.box(T, 16, 1.5, 0.7, 0, H + 0.3, -0.3).box(T, 17, 0.25, 1, 0, H + 1.8, -0.3); k.at(); gl.at();
  g.add(k.mesh(M.stone()), gl.mesh(M.glass())); hang(g, O, sign('THEATER KARLSHORST', 11, 0.72, { color: '#6a4a2c', night: 0.2 }), A, B, M0, H + 1.05, -0.06); for (const u of [-14.8, 14.8]) hang(g, O, plate(1.1, 1.6, '#efe7d2', [['THEATER', 0.09], ['zurzeit geschlossen', 0.055, '#6a4a2c', 500], ['1949 eröffnet als', 0.05, '#333', 500], ['Haus der Offiziere', 0.06]]), A, B, M0 + u, 2.4, 0.18);
}

// ── Zur frohen Botschaft, 1910: a broad tower standing across, a high tiled roof behind it. ──
export const KIRCHE = [8072, 3961], KIRCHE_DOOR = [8054.6, 3957.4], KIRCHE_YAW = -PI / 2 - 12 * PI / 180;
function kirche(g) {
  const O = KIRCHE, k = new Skin(...O), gl = new Skin(...O), r = new Skin(...O), W = '#d8d0bc', T = '#b9ab90', R = '#8c4836', nave = block4(8076.8, 3962.2, 25.6, 17.7, 12), tw = block4(8061.5, 3958.6, 6.4, 12.4, 12), porch = block4(8063.1, 3951, 6, 3.4, 12), sac = block4(8089, 3954.2, 5.3, 3.1, 11);
  k.house(gl, nave, 0, 9.2, { col: W, trim: T, n: 0, sides: (i, L) => (L > 20 ? { n: 5, ww: 2, wh: 5.6, sill: 2.4, rows: 1, head: 1, bars: [2, 5], frame: '#7a6a50' } : null) }).band(nave, 0, 0.9, 0.15, T).band(nave, 8.8, 0.4, 0.3, T); r.roof(nave, 9.2, 11.6, { hip: 3.2, over: 0.7, col: R, wall: W });
  k.house(gl, tw, 0, 24.5, { col: W, trim: T, n: 0, sides: (i, L) => (L > 9 ? { n: 3, ww: 1.3, wh: 3, sill: 19, rows: 1, head: 0.65, frame: '#5a5348', bars: [0, 7], pane: '#3b372f' } : { n: 1, ww: 1.3, wh: 3, sill: 19, rows: 1, head: 0.65, frame: '#5a5348', bars: [0, 7], pane: '#3b372f' }) }).band(tw, 0, 0.9, 0.15, T).band(tw, 17.6, 0.4, 0.25, T).band(tw, 24.1, 0.5, 0.4, T); r.roof(tw, 24.5, 8.4, { hip: 3.1, over: 0.6, col: R });
  const [rx, rz] = r.l(8061.5, 3958.6); r.at(rx, 0, rz, -12 * PI / 180).box('#5d6f5f', 1.5, 2.6, 1.5, 0, 31.6, 0).spire('#5d6f5f', 1.5, 2.8, 0, 34.1, 0).box('#c9a64a', 0.07, 1.4, 0.07, 0, 36.8, 0).box('#c9a64a', 0.6, 0.07, 0.07, 0, 37.6, 0).at();
  for (const P of [porch, sac]) { k.house(gl, P, 0, 5.6, { col: W, trim: T, n: 1, ww: 0.9, wh: 1.8, sill: 1.8, rows: 1, head: 0.45 }); r.roof(P, 5.6, 2.6, { hip: 1.2, over: 0.4, col: R }); }
  const A = tw[0], B = tw[3]; on(k, A, B, 6.2); k.box(T, 5, 0.17, 2.4, 0, 0, 1.2).box(T, 4.4, 0.34, 1.6, 0, 0, 0.8).box(T, 0.6, 4.4, 0.5, -1.6, 0.34, 0.2).box(T, 0.6, 4.4, 0.5, 1.6, 0.34, 0.2).box(T, 4.2, 0.6, 0.7, 0, 4.74, 0.25).box('#4a3524', 2.6, 3.5, 0.14, 0, 0.34, 0.08).box(W, 2.6, 0.9, 0.2, 0, 3.84, 0.08).box('#c9a64a', 0.05, 0.3, 0.08, 0.14, 1.4, 0.17); k.at();
  // a round window over the door, a clock on the tower
  const F = frame(A, B); for (const [y, s] of [[8.4, 1.5]]) { const [x, z] = gl.l(...F.to(6.2, -0.03)); gl.at(x, 0, z, F.yaw); const c = 14; for (let i = 0; i < c; i++) { const a = i / c * PI * 2; k.at(x, 0, z, F.yaw).box(T, 0.62, 0.3, 0.2, Math.cos(a) * s, y + Math.sin(a) * s - 0.15, 0.05); } gl.box('#33404a', s * 1.5, s * 1.5, 0.05, 0, y - s * 0.75, 0.02).box('#33404a', s * 0.9, s * 1.9, 0.05, 0, y - s * 0.95, 0.02).box('#33404a', s * 1.9, s * 0.9, 0.05, 0, y - s * 0.45, 0.02); } k.at(); gl.at();
  g.add(k.mesh(M.lit()), gl.mesh(M.glass()), r.mesh(M.stone())); hang(g, O, plate(1.5, 1, '#f3efe4', [['Kirche Zur frohen Botschaft', 0.12], ['Hier steht die Amalien-Orgel von 1755', 0.085, '#6b4326', 600], ['Offene Kirche', 0.08, '#333', 500], ['Do bis So 11 bis 17 Uhr', 0.08, '#333', 700]]), A, B, 10.3, 1.9, 0.12);
}

// ── The stone of the colony, on the bend of the Lehndorffstraße ──
export const STEIN = [7562, 4328];
function stein(g) {
  const k = new Skin(), w = new Skin(); k.box('#8f8a80', 1.5, 0.2, 0.9, 0, 0, 0).ball('#9b958a', 0.62, 0, 0.62, 0, 9).box('#9b958a', 1.1, 0.8, 0.5, 0, 0.1, 0); for (const u of [-2.6, 2.6]) { w.box('#4a4d4a', 0.06, 0.42, 0.5, u - 0.7, 0, 0.3).box('#4a4d4a', 0.06, 0.42, 0.5, u + 0.7, 0, 0.3); for (let i = 0; i < 4; i++) w.box('#7c5836', 1.8, 0.04, 0.1, u, 0.43, 0.1 + i * 0.13).box('#7c5836', 1.8, 0.1, 0.03, u, 0.55 + i * 0.12, 0.04); }
  // an old street lamp with four panes
  w.cyl('#2f3a34', 0.09, 0.06, 3.1, 4, 0, 0, 10).cyl('#2f3a34', 0.2, 0.12, 0.5, 4, 0, 0, 10).cyl('#2f3a34', 0.16, 0.24, 0.1, 4, 3.1, 0, 6).spire('#2f3a34', 0.36, 0.26, 4, 3.72, 0, 6); const l = new Skin(); l.cyl('#ffd9a0', 0.15, 0.24, 0.5, 4, 3.2, 0, 6); g.add(k.mesh(M.stone()), w.mesh(M.plain()), l.mesh(M.glow(), false)); g.add(put(plate(0.86, 0.5, '#5a5348', [['25. Mai 1895', 0.2, '#f0e8d4'], ['Kolonie Karlshorst', 0.17, '#f0e8d4', 600]]), 0, 0.72, 0.6, 0));
}

export const KARL_SKIP = [[8835.6, 3870.1, 13.9], [8852.4, 3879.9, 7.1], [8815.6, 3878, 3.3], [7920.9, 4363.8, 19.2], [7935.3, 4353.3, 11.7], [7910.4, 4384, 10], [7915.1, 4336.1, 4.6], [8076.8, 3962.2, 9.4], [8061.5, 3958.6, 4.3], [8063.1, 3951, 2.2], [8058.7, 3965.3, 3.2], [8057.8, 3958, 1.7], [8089, 3954.2, 2.1]];
export const KARL_MARKS = [
  { n: 'Museum Berlin-Karlshorst', x: MUSEUM[0], z: MUSEUM[1], yaw: 0, far: 900, near: 44, make: museum }, { n: 'Theater Karlshorst', x: THEATER[0], z: THEATER[1], yaw: 0, far: 1100, near: 46, make: theater },
  { n: 'Kirche Zur frohen Botschaft', x: KIRCHE[0], z: KIRCHE[1], yaw: 0, far: 1500, near: 34, make: kirche }, { n: 'Kolonie Karlshorst', x: STEIN[0], z: STEIN[1], yaw: 0.6, far: 300, near: 22, make: stein },
];
void rect;
