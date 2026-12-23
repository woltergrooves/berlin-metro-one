// Berlin Life — mahlsdorf/kirchen: the two old village churches. Mahlsdorf: fieldstones, about 1250, with a slim square tower on its west end. Kaulsdorf: the Jesuskirche on the village green, a fieldstone
// nave behind a tower as wide as the church, with a steep roof across. Outlines: OpenStreetMap and survey, heights of the naves, the choir and the tower of Kaulsdorf: survey. The upper part of the
// Mahlsdorf tower and all windows are made after the type, they are ours. To be looked at and read about, nothing else happens here.
import { M } from '../kit.js';
import { Skin, frame, rect, boulders, plates, bench, on, PI } from './lib.js';

export const MAHL = [13823.7, 1764.4], KAUL = [11684, 1488.5];
/** Where one stands to read. */
export const MAHL_AT = [13838.5, 1757.5], KAUL_AT = [11690, 1501.5];
const STONE = '#8f8a80', BRICK = '#9a5a44', TILE = '#8a4636', SLATE = '#565b60', GLASS = '#25303a', PLASTER = '#d3c6ab', OAK = '#4a3524', WOOD = '#5f4a38';

/** A door of planks under a pointed or round arch, u along the front F, d in front of it. */
function door(p, F, u, w, h, ring) { on(p, F, u, -0.02).box(OAK, w, h, 0.08, 0, 0, 0.02); for (let i = 1; i < 5; i++) p.box('#33241a', 0.025, h, 0.02, -w / 2 + i * w / 5, 0, 0.07); for (const y of [0.5, h - 0.6]) p.box('#26231f', w * 0.85, 0.07, 0.02, 0, y, 0.08); p.ball('#26231f', 0.05, w * 0.32, 1.05, 0.12, 6); for (const s of [-1, 1]) p.box(ring, 0.26, h, 0.16, s * (w / 2 + 0.13), 0, 0.04); p.box(ring, w + 0.9, 0.24, 0.18, 0, h, 0.04).box(ring, w * 0.7, 0.2, 0.16, 0, h + 0.24, 0.03).box('#9a958a', w + 0.9, 0.16, 0.8, 0, -0.02, 0.45).at(); }
const cross = (p, x, y, z, yaw = 0, c = '#c9a53c') => p.at(x, 0, z, yaw).cyl('#33322f', 0.03, 0.03, 1.1, 0, y, 0, 6).ball(c, 0.17, 0, y + 0.25, 0, 9).box(c, 0.07, 0.95, 0.07, 0, y + 0.6, 0).box(c, 0.56, 0.07, 0.07, 0, y + 1.15, 0).at();
/** Round or pointed openings with shutters of slats, in a tower. */
const belfry = { ww: 0.95, wh: 1.9, rows: 1, head: 0.47, deep: 0.35, frame: null, pane: '#23211e' };

function mahlsdorf(g) {
  const [ox, oz] = MAHL, w = new Skin(ox, oz), r = new Skin(ox, oz), p = new Skin(ox, oz), gl = new Skin(ox, oz), F = frame([13831, 1759.6], [13811.7, 1759.3]), win = { ww: 0.95, wh: 2.5, sill: 2.5, rows: 1, head: 0.75, point: true, deep: 0.5, col: STONE, trim: null, frame: '#4a4640', bars: [1, 4], pane: GLASS };
  const N = rect(F, 0, 19.3, 0, 10.5), C = rect(F, -4.8, 0.2, 1.6, 9.4), T = rect(F, 14, 19.35, 2.35, 7.7), S = rect(F, 0.1, 4.5, 10.5, 12.5), V = rect(F, -3.4, 5.4, -2.4, 0);
  w.house(gl, N, 0, 6.5, { ...win, sides: (i, L) => (L > 11 ? { n: 5 } : null) }); r.roof(N, 6.5, 5, { over: 0.4, col: TILE, wall: STONE, ridge: '#5d3126' }); w.house(gl, C, 0, 6.3, { ...win, sides: (i, L, a, b) => (Math.min(a[0], b[0]) > 13834 ? { n: 3, ww: 0.75 } : L < 6 ? { n: 1 } : null) }); r.roof(C, 6.3, 4.6, { hip: 2.1, over: 0.35, col: TILE, ridge: '#5d3126' });
  // sacristy on the north side, porch on the south side
  w.house(gl, V, 0, 2.5, { ...win, ww: 0.6, wh: 1, sill: 1.1, head: 0.2, bars: [1, 1], sides: (i, L, a, b) => (L > 6 && Math.max(a[1], b[1]) < 1758 ? { n: 3 } : null) }); r.roof(V, 2.5, 1.9, { over: 0.25, col: TILE, wall: STONE, ridge: '#5d3126' }); w.house(gl, S, 0, 3.1, { col: STONE, n: 0 }); { const Q = frame(F.to(4.5, 12.5), F.to(0.1, 12.5)), P = (u, v, y) => { const [x, z] = Q.to(u, v); return [x, y, z]; }; r.quad(P(-0.25, 1.9, 2.95), P(-0.25, -0.3, 2.95), P(2.2, -0.3, 4.9), P(2.2, 1.9, 4.9), TILE).quad(P(4.65, -0.3, 2.95), P(4.65, 1.9, 2.95), P(2.2, 1.9, 4.9), P(2.2, -0.3, 4.9), TILE); w.tri(P(0, 0, 3.1), P(4.4, 0, 3.1), P(2.2, 0, 4.78), STONE); door(p, Q, 2.2, 1.4, 2.35, BRICK); }
  // the tower: fieldstone up to the ridge, above it boards and slats, a low tent of slate
  w.house(gl, T, 6.2, 11.9, { n: 0, col: STONE }); r.house(gl, T, 11.9, 15.4, { ...belfry, n: 2, sill: 0.8, col: WOOD, trim: '#4a3829' }); r.band(T, 11.8, 0.22, 0.16, '#4a3829').band(T, 15.2, 0.2, 0.26, '#4a3829'); T.forEach((a, i) => { const q = frame(a, T[(i + 1) % 4]); for (let k = 1; k < 13; k++) { const u = k * q.l / 13; if (Math.abs(u - q.l / 4) < 0.62 || Math.abs(u - q.l * 0.75) < 0.62) continue; on(p, q, u).box('#4d3b2c', 0.05, 3.3, 0.05, 0, 12, 0.02).at(); } for (const u of [q.l / 4, q.l * 0.75]) for (let k = 0; k < 5; k++) on(p, q, u).box('#6d5844', 0.9, 0.05, 0.16, 0, 12.85 + k * 0.32, -0.14).at(); });
  const [tx, tz] = r.l(...F.to(16.68, 5.02)); r.spire(SLATE, 4.05, 4.2, tx, 15.38, tz, 4, PI / 4 + F.yaw); cross(p, tx, 19.4, tz, 0.4);
  const [bx, bz] = p.l(13840.6, 1755.4); p.at(bx, 0, bz, 1.42).box('#4a3a2a', 0.09, 1.9, 0.09, -0.62, 0, -0.04).box('#4a3a2a', 0.09, 1.9, 0.09, 0.62, 0, -0.04).at();
  g.add(w.mesh(boulders()), r.mesh(M.stone()), p.mesh(M.plain()), gl.mesh(M.glass(), false), plates([{ t: 'Alte Pfarrkirche Mahlsdorf\n\nFeldsteinbau, um 1250\nGottesdienst sonntags 10.30 Uhr', w: 1.2, h: 0.72, x: bx + 0.02, y: 1.5, z: bz, yaw: 1.42, bg: '#efe8d4', col: '#2d2a24', face: 'Georgia, serif', res: 300, edge: '#7a6a4a' }], { night: 0.12 }));
}

function kaulsdorf(g) {
  const [ox, oz] = KAUL, w = new Skin(ox, oz), r = new Skin(ox, oz), p = new Skin(ox, oz), gl = new Skin(ox, oz), win = { ww: 1.05, wh: 2.9, sill: 2.9, rows: 1, head: 0.52, deep: 0.5, col: STONE, frame: '#e4dcc8', bars: [1, 4], pane: GLASS };
  const N = [[11695.6, 1480.1], [11675.1, 1484.6], [11677.4, 1494.7], [11697.8, 1490.4]], T = [[11675, 1484.1], [11671, 1485], [11673.3, 1496.3], [11677.4, 1495.4]], S = [[11687.6, 1492.6], [11682.9, 1493.6], [11684.1, 1498.6], [11688.6, 1497.6]], V = [[11688.1, 1476.3], [11682, 1477.4], [11683.2, 1482.9], [11689.2, 1481.1]];
  w.house(gl, N, 0, 8.2, { ...win, sides: (i, L) => (L > 15 ? { n: 5 } : { n: 2 }) }); w.band(N, 7.9, 0.3, 0.16, '#a79d8a'); r.roof(N, 8.2, 5.1, { hip: 5.6, over: 0.4, col: TILE, ridge: '#5d3126' });
  // the tower: 11.5 m wide and only 4.2 m deep, stone below, plaster above, the roof lies across
  w.house(gl, T, 0, 10.4, { col: STONE, n: 0, sides: (i, L, a, b) => (L > 8 && Math.max(a[0], b[0]) < 11674 ? { n: 3, ww: 0.7, wh: 1.5, sill: 6.4, rows: 1, head: 0.35, deep: 0.5, frame: null, pane: '#23211e' } : null) }); r.house(gl, T, 10.4, 20, { ...belfry, sill: 5.6, sh: 9, wh: 2.2, col: PLASTER, trim: '#b9aa8c', sides: (i, L) => ({ n: L > 8 ? 4 : 1 }) }); r.band(T, 10.3, 0.3, 0.22, '#a79d8a').band(T, 14.9, 0.18, 0.1, '#b9aa8c').band(T, 19.6, 0.4, 0.3, '#b9aa8c');
  T.forEach((a, i) => { const q = frame(a, T[(i + 1) % 4]), n = q.l > 8 ? 4 : 1; for (let j = 0; j < n; j++) for (let k = 0; k < 6; k++) on(p, q, (j + 0.5) * q.l / n).box('#6a5a48', 0.92, 0.05, 0.18, 0, 16.15 + k * 0.31, -0.2).at(); }); r.roof(T, 20, 6.5, { hip: 1.9, over: 0.45, col: TILE, ridge: '#5d3126' });
  for (const [a, b] of [[11673.4, 1486.7], [11674.9, 1493.8]]) { const [x, z] = p.l(a, b); cross(p, x, 26.3, z, 1.4); }
  // west door in the tower, the porch on the south side, the vestry on the north side
  door(p, frame(T[1], T[2]), 5.75, 1.7, 2.9, '#a79d8a'); w.house(gl, S, 0, 3.2, { col: STONE, n: 0 }); r.roof(S, 3.2, 2, { over: 0.3, col: TILE, wall: STONE, ridge: '#5d3126' }); door(p, frame(S[2], S[3]), 2.3, 1.3, 2.2, BRICK); w.house(gl, V, 0, 3.9, { ...win, ww: 0.8, wh: 1.4, sill: 1.4, head: 0.3, bars: [1, 2], sides: (i, L, a, b) => (Math.max(a[1], b[1]) < 1478 ? { n: 2 } : null) }); r.roof(V, 3.9, 1.9, { hip: 1.5, over: 0.3, col: TILE });
  const [bx, bz] = p.l(11691.6, 1500.2); p.at(bx, 0, bz, 0.2).box('#4a3a2a', 0.09, 1.9, 0.09, -0.62, 0, -0.04).box('#4a3a2a', 0.09, 1.9, 0.09, 0.62, 0, -0.04).at(); for (const [x, z, y] of [[11699, 1516, 2.9], [11683, 1521, 2.9]]) bench(p, ...p.l(x, z), y);
  g.add(w.mesh(boulders()), r.mesh(M.stone()), p.mesh(M.plain()), gl.mesh(M.glass(), false), plates([{ t: 'Jesuskirche Kaulsdorf\n\nDie Kirche ist offen\nzum Gottesdienst am Sonntag', w: 1.2, h: 0.72, x: bx, y: 1.5, z: bz + 0.02, yaw: 0.2, bg: '#efe8d4', col: '#2d2a24', face: 'Georgia, serif', res: 300, edge: '#7a6a4a' }], { night: 0.12 }));
}

export const KIRCHEN_SKIP = [[13823.7, 1764.4, 8.3], [11673.8, 1490.3, 3.8], [11686.5, 1487.5, 6.9], [11685.6, 1479.3, 2.5]];
export const KIRCHEN_MARKS = [{ n: 'Alte Pfarrkirche Mahlsdorf', x: MAHL[0], z: MAHL[1], yaw: 0, far: 1300, near: 34, make: mahlsdorf }, { n: 'Jesuskirche Kaulsdorf', x: KAUL[0], z: KAUL[1], yaw: 0, far: 1800, near: 34, make: kaulsdorf }];
