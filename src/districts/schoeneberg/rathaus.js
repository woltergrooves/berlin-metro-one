// Berlin Life — schoeneberg/rathaus: the two town halls. Rathaus Schöneberg (Jürgensen & Bachmann, 1911–14): grey sandstone, a front of 94 metres, the tower with four
// clocks and the bell chamber, the balcony over three arches. Rathaus Tempelhof (1938): sober, light stone, a tower with a small second storey on top, the low
// council wing of the sixties beside it. Outlines from OpenStreetMap, heights from the survey. Clock hands: live.js.
import { M, sign, put } from '../kit.js';
import { Works, frame, hands, PI } from './lib.js';

export const RS = { x: -4478, z: 3736, yaw: 0, door: { x: -4415, z: 3736, yaw: PI / 2 }, plaque: [-4418.6, 3744.6], bell: 60 };
export const RT = { x: -1657, z: 6273, yaw: -PI / 18 };
export const TOWN_SKIP = [[-4472, 3738, 47.6], [-1656, 6290, 37]];
const TILE = '#7f6458', SAND = '#c3bfae', PALE = '#d3cfbf', DARKS = '#a5a193';

export const SCHOENEBERG = { n: 'Rathaus Schöneberg', x: RS.x, z: RS.z, yaw: 0, far: 3200, near: 62, make(g) {
  const k = new Works(), gl = new Works(), m = new Works(), up = [[1.3, 2.3, 1.9], [5.6, 2.7, 1.8], [9.7, 2.8, 1.8], [13.6, 2.2, 1.8], [18.1, 1.2, 1.5]], R = up.map(([y, h, w], i) => ({ y, h, w, bars: [2, i > 0 && i < 4 ? 3 : 2], head: i === 1 || i === 2 ? 0.18 : 0 })), O = { rows: R, col: SAND, trim: PALE, base: 1, baseCol: DARKS, cornice: 0.6 }, C = { rows: up.map(([y, h, w]) => ({ y, h, w })), col: '#cdc8b8', pitch: 4 }, ROOF = { up: 5, col: TILE };
  // ── Front on the square: two halves beside the tower, giant pilasters over three storeys ──
  for (const s of [-1, 1]) { const a = s < 0 ? [48.3, -8] : [48.3, 47], b = s < 0 ? [48.3, -47] : [48.3, 8]; k.wall(gl, a, b, { ...O, h: 20, n: 9, margin: 0.6, band: [4.7] }); for (let i = 0; i <= 9; i++) { const z = s * (8.6 + i * 4.2); k.box(PALE, 0.42, 12.3, 0.95, 48.4, 4.9, z).box(PALE, 0.6, 0.5, 1.25, 48.45, 16.7, z).box(DARKS, 0.55, 0.6, 1.2, 48.45, 4.9, z); } k.box(PALE, 0.9, 0.55, 39, 48.5, 17.2, s * 27.5); }
  k.house(gl, 35.9, 0, 0, 24.8, 94, 20, 'n', { ...O, n: 5 }).house(gl, 35.9, 0, 0, 24.8, 94, 20, 's', { ...O, n: 5 }).house(gl, 35.9, 0, 0, 24.8, 94, 20, 'W', C); k.frus(TILE, 35.9, 0, 0, 26, 95.2, 20, 14, 82, 31, null).frus('#74594e', 35.9, 0, 0, 14, 82, 31, 0.6, 69, 38.5);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = s * (13.5 + i * 6.6), x = 45.6; k.box(SAND, 4.4, 2.5, 2.3, x - 1.2, 21.4, z).box(PALE, 4.8, 0.25, 2.7, x - 1.1, 23.9, z); gl.box('#2b343a', 0.06, 1.7, 1.4, x + 1.02, 21.9, z); k.box(PALE, 0.08, 1.7, 0.07, x + 1.05, 21.9, z); }
  for (const [x, z] of [[36, -30], [36, 30], [30, 14], [30, -14]]) k.box('#8c7264', 1.6, 3.4, 2.4, x, 35.6 - Math.abs(x - 36) * 0.8, z);
  // ── The other wings round their yards ──
  const W = (x, z, w, d, sides, ry = 0) => { k.house(gl, x, z, ry, w, d, 20, sides.replace(/[A-Z]/g, ''), { ...O, pitch: 4 }).house(gl, x, z, ry, w, d, 20, sides.replace(/[a-z]/g, ''), C, ROOF); };
  W(6.4, -42.3, 35, 9.4, 'nS'); W(-32.7, -51.4, 43.6, 12.2, 'nweS'); W(-48.9, -32, 11.2, 26.4, 'wEs'); W(7.7, 40.3, 32.6, 13, 'sN'); W(-33.4, 48, 10, 29, 'wEN'); W(-13.7, 45, 10.3, 19, 'WeN'); W(-23.2, 65, 28.4, 12, 'sewN', 0.32); W(-33.3, 0.3, 9.6, 58, 'wENS'); W(-13, 0.3, 10, 58, 'EWNS'); W(-19.5, -23.4, 36.8, 10.4, 'NS'); W(-19.5, 23.3, 36.8, 12.2, 'NS');
  k.box('#8f8c85', 23, 8, 33, 12, 0, 0).box('#8f8c85', 10.2, 8, 34, -23.2, 0, -0.8);
  // ── Tower, 70 metres ──
  const T = { x: 44, z: -0.1, w: 15.7 }, tr = []; for (let y = 10; y < 45; y += 4.3) tr.push({ y, h: y > 40 ? 1.9 : 2.5, w: 1.15, bars: [2, 2] });
  k.house(gl, T.x, T.z, 0, T.w, T.w, 49, 'nesw', { rows: tr, n: 3, margin: 2.9, col: SAND, trim: PALE, base: 1.2, baseCol: DARKS, band: [8.6, 46.6] });
  for (const [dx, dz, ry] of [[0, 1, 0], [1, 0, PI / 2], [0, -1, PI], [-1, 0, -PI / 2]]) { const f = frame(T.x, T.z, ry), P = (u, q) => f.to(u, T.w / 2 + q); for (const u of [-7.1, -5.1, 5.1, 7.1]) { const [x, z] = P(u, 0.12); k.box(PALE, 0.8, 37.6, 0.35, x, 9, z, ry); } void dx; void dz;
    // clock stage, then the bell chamber with three tall openings on every side
    const [a, b] = f.to(-T.w / 2, T.w / 2), [c, d] = f.to(T.w / 2, T.w / 2); k.wall(gl, [a, b], [c, d], { y0: 49, h: 6, rows: [], col: SAND }); k.wall(gl, [a, b], [c, d], { y0: 55, h: 11, rows: [{ y: 1.5, h: 7.6, w: 2.3, arch: 1, deep: 1.1, blind: true, pane: '#24221f', bars: [1, 1], frame: '#24221f' }], n: 3, margin: 2.2, col: SAND, trim: PALE, cornice: 0.8 });
    for (let j = 0; j < 5; j++) for (const u of [-3.77, 0, 3.77]) { const [x, z] = P(u, -0.75); m.box('#4d4a44', 2.3, 0.1, 0.5, x, 57 + j * 1.15, z, ry); } const [x, z] = P(0, 0.05); k.face('#e9e4d4', '#8b8677', 2.35, x, 52.1, z, ry); const [bx, bz] = P(0, 0.5); k.box(PALE, 4.6, 0.3, 1.1, bx, 55, bz, ry); }
  hands(g, [[2.2, T.x + T.w / 2 + 0.05, 52.1, T.z, PI / 2], [2.2, T.x, 52.1, T.z + T.w / 2 + 0.05, 0], [2.2, T.x, 52.1, T.z - T.w / 2 - 0.05, PI], [2.2, T.x - T.w / 2 - 0.05, 52.1, T.z, -PI / 2]]);
  k.box(PALE, 16.6, 0.5, 16.6, T.x, 66, T.z).box(SAND, 12, 3.2, 12, T.x, 66.5, T.z).box(PALE, 12.8, 0.4, 12.8, T.x, 69.7, T.z).box(SAND, 7.6, 1.8, 7.6, T.x, 70.1, T.z).frus('#6f7d74', T.x, T.z, 0, 8.4, 8.4, 71.9, 0.6, 0.6, 73.6); m.cyl('#c9ccca', 0.13, 0.07, 9.5, T.x, 73.4, T.z, 8);
  for (const u of [-1, 1]) for (const v of [-1, 1]) k.box(PALE, 1.1, 1.8, 1.1, T.x + u * 7.4, 66.5, T.z + v * 7.4);
  // ── Three arches, the balcony over them, steps ──
  for (const z of [-6.2, 0, 6.2]) k.arch(SAND, 6.2, 7.5, 3.6, 3.6, 1.1, 55.9, 0, z, PI / 2); for (const s of [-1, 1]) { k.box(SAND, 5, 7.5, 0.9, 54.4, 0, s * 9.1); k.box(PALE, 0.9, 6.2, 1.2, 57.1, 1, s * 3.1).box(PALE, 0.9, 6.2, 1.2, 57.1, 1, s * 8.7); }
  k.box(PALE, 6, 0.5, 19.8, 54.6, 7.5, 0).box(PALE, 0.4, 0.2, 19.6, 57.2, 9, 0); for (let i = 0; i < 23; i++) k.cyl(PALE, 0.13, 0.13, 1, 57.2, 8, -9.5 + i * 0.864, 6); for (const s of [-1, 1]) { k.box(PALE, 5.2, 0.2, 0.4, 54.6, 9, s * 9.6); for (let i = 0; i < 6; i++) k.cyl(PALE, 0.13, 0.13, 1, 52.4 + i * 0.86, 8, s * 9.6, 6); }
  k.box('#4b4338', 0.2, 6.6, 18, 52.05, 1, 0); for (const z of [-6.2, 0, 6.2]) { m.box('#5b4a34', 0.2, 3.6, 2.4, 52.3, 1.2, z); gl.box('#30383c', 0.1, 1.5, 2.4, 52.3, 4.9, z); } for (let i = 0; i < 7; i++) k.box('#a9a59a', 3.2 - i * 0.45, 0.17, 25 - i * 0.9, 57 + (3.2 - i * 0.45) / 2, i * 0.17, 0); k.box('#a9a59a', 5.4, 1.2, 19, 54.4, 0, 0);
  m.box('#6a5a3c', 0.08, 0.9, 1.3, 58.02, 2.3, 9.1).box('#6a5a3c', 0.08, 0.7, 1, 58.02, 2.4, -9.1); for (const s of [-1, 1]) { m.cyl('#3a3d3c', 0.07, 0.05, 2.6, 58.6, 1.1, s * 10.9, 8); m.ball('#efe6cf', 0.28, 58.6, 3.9, s * 10.9, 10); }
  g.add(k.mesh(M.lit()), gl.mesh(M.glass(), false), m.mesh(M.metal())); const t = sign('RATHAUS SCHÖNEBERG', 8.4, 0.62, { color: '#4a463c', font: '600 {s}px Georgia, serif', day: 0, night: 0.1 }); g.add(put(t, 57.44, 7.76, 0, PI / 2));
  const fl = new Works(), y = 80.4; fl.quad('#c8202c', [T.x + 0.1, y, T.z], [T.x + 3.4, y - 0.25, T.z + 0.6], [T.x + 3.4, y + 1.75, T.z + 0.6], [T.x + 0.1, y + 2, T.z]).quad('#c8202c', [T.x + 3.4, y - 0.25, T.z + 0.61], [T.x + 0.1, y, T.z + 0.01], [T.x + 0.1, y + 2, T.z + 0.01], [T.x + 3.4, y + 1.75, T.z + 0.61]).quad('#f4f2ec', [T.x + 0.1, y + 0.4, T.z + 0.03], [T.x + 3.4, y + 0.15, T.z + 0.63], [T.x + 3.4, y + 1.35, T.z + 0.63], [T.x + 0.1, y + 1.6, T.z + 0.03]).quad('#f4f2ec', [T.x + 3.4, y + 0.15, T.z + 0.58], [T.x + 0.1, y + 0.4, T.z - 0.02], [T.x + 0.1, y + 1.6, T.z - 0.02], [T.x + 3.4, y + 1.35, T.z + 0.58]); g.add(fl.mesh(M.plain(), false));
} };

export const TEMPELHOF = { n: 'Rathaus Tempelhof', x: RT.x, z: RT.z, yaw: RT.yaw, far: 1900, near: 46, make(g) {
  const k = new Works(), gl = new Works(), m = new Works(), C = '#d2c8b2', TR = '#e6dfcd', BASE = '#a89f8c', rows = [1.4, 5.2, 8.9, 12.6, 16.1].map((y, i) => ({ y, h: i === 4 ? 1.7 : 2.1, w: 1.25, bars: [2, 3] })), O = { rows, pitch: 3.1, col: C, trim: TR, base: 1, baseCol: BASE, cornice: 0.55 }, F = { rows: rows.map(({ y, h, w }) => ({ y, h, w })), pitch: 3.1, col: C };
  k.house(gl, 6.9, 33, 0, 15.6, 52.8, 19.4, 'wse', O, null); k.saddle('#866a5c', 6.9, 33, PI / 2, 52.8, 15.6, 19.4, 9, C, 0.6); for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { k.box(TR, 1.6, 1.7, 1.5, 6.9 + s * 5.9, 21, 10.5 + i * 4.5); gl.box('#2c343a', 0.05, 1.1, 1, 6.9 + s * 6.72, 21.3, 10.5 + i * 4.5); }
  k.house(gl, 23.5, 1.8, 0, 33.6, 10, 18, 'ns', O).saddle('#866a5c', 23.5, 1.8, 0, 33.6, 10, 18, 5.4, C, 0.5); k.house(gl, 41.4, 3.8, 0, 12, 13.5, 18.4, 'nesw', O, { up: 6, col: '#866a5c' });
  // tower on the corner of the Tempelhofer Damm: seven storeys, a second, smaller one with the clocks, a pyramid
  k.house(gl, 0.2, 0.1, 0, 13.2, 13, 32, 'nesw', { rows: [8.4, 12.1, 15.8, 19.5, 23.2, 26.9].map(y => ({ y, h: 2.2, w: 1.25, bars: [2, 3] })), n: 3, margin: 1.4, col: C, trim: TR, base: 1, baseCol: BASE, cornice: 0.6 }); k.box(TR, 14, 0.3, 13.8, 0.2, 32, 0.1); k.rail('#8d8674', [[-6.4, -6.4], [6.8, -6.4], [6.8, 6.6], [-6.4, 6.6], [-6.4, -6.4]], { h: 1, gap: 2.2, y: 32.3, t: 0.12 });
  k.house(gl, 0, 0, 0, 8.3, 8.3, 7, 'nesw', { y0: 32, rows: [], col: C, cornice: 0.4 }).frus('#6b7f74', 0, 0, 0, 9.2, 9.2, 39, 0.3, 0.3, 43.4); for (const [x, z, a] of [[4.2, 0, PI / 2], [-4.2, 0, -PI / 2], [0, 4.2, 0], [0, -4.2, PI]]) k.face('#efe9da', '#5d6660', 1.6, x, 35.9, z, a); hands(g, [[1.5, 4.25, 35.9, 0, PI / 2], [1.5, -4.25, 35.9, 0, -PI / 2], [1.5, 0, 35.9, 4.25, 0], [1.5, 0, 35.9, -4.25, PI]]);
  // entrance: three tall openings in the foot of the tower
  for (const z of [-3.9, 0.1, 4.1]) { k.box(TR, 0.5, 6.4, 0.5, -6.5, 0.6, z - 1.5).box(TR, 0.5, 6.4, 0.5, -6.5, 0.6, z + 1.5).box(TR, 0.6, 0.5, 3.5, -6.5, 6.6, z); gl.box('#2f3a40', 0.1, 2.9, 2.5, -6.46, 3.6, z); m.box('#6a5334', 0.12, 2.9, 2.5, -6.48, 0.6, z).box('#4a3a24', 0.05, 2.9, 0.06, -6.56, 0.6, z); } for (let i = 0; i < 3; i++) k.box('#b0a897', 2.2 - i * 0.5, 0.2, 13 - i * 0.6, -7.5 + i * 0.25, i * 0.2, 0.1);
  // the council wing of the sixties
  k.box('#8c887d', 21.4, 0.6, 36.6, 2.3, 0, -21.9).house(gl, 2.3, -21.9, 0, 21.4, 36.6, 11.4, 'nesw', { rows: [{ y: 1, h: 2.6, w: 3 }, { y: 5.2, h: 4.4, w: 2.2, bars: [1, 3] }], pitch: 3.4, col: '#c6bda9', trim: '#8c887d', cornice: 0.5 }).box('#8f8d86', 22, 0.4, 37.2, 2.3, 11.4, -21.9);
  g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), m.mesh(M.metal())); g.add(put(sign('RATHAUS TEMPELHOF', 9, 0.62, { color: '#5a4b32', font: '600 {s}px Georgia, serif', day: 0, night: 0.25 }), -6.78, 7.55, 0.1, -PI / 2));
} };
