// Berlin Life — treptow/funkhaus: Funkhaus Nalepastraße (1951–1956, Franz Ehrlich), the radio house of the GDR. Block A: five storeys of dark clinker, 130 m long, with
// the tower at its south end. Block B: the studios, a house in a house, with the bent foyer to the river; a corridor on posts joins the two. Outlines and heights from
// the survey. Block B is where the door to the radio play studio is (studio.js).
import { M, sign, put } from '../kit.js';
import { Works, frame, PI } from './lib.js';

export const A = frame(6155.4, 4557.6, -0.0769), B0 = [6095, 4705], DOOR = { x: 6087.6, z: 4688.9, yaw: -0.76 };
export const FUNK_SKIP = [[6155.3, 4557.5, 36.9], [6128.9, 4559.7, 37.7], [6149.9, 4632.3, 8.3], [6127.2, 4628.6, 1.4], [6105.9, 4717.8, 11.6], [6077.5, 4700.6, 20], [6134.3, 4728, 20.7], [6142, 4700.8, 10.3], [6062.3, 4669.6, 12.9], [6146.8, 4671.7, 17.8, 1]];
const CL = '#66483f', CL2 = '#574038', LI = '#cdc4b0', WHF = '#e9e6dc', BR = '#7a5b4e', ROOF = '#6d6e6c';

export const BLOCK_A = { n: 'Funkhaus, Block A', x: A.x, z: A.z, yaw: A.yaw, far: 2600, near: 1, make(g) {
  const k = new Works(), gl = new Works(), m = new Works(), rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], fl = (n, y, sh, h, w, o = {}) => Array.from({ length: n }, (_, i) => ({ y: y + i * sh, h, w, bars: [3, 2], ...o }));
  k.ring(gl, rect(-9.55, 9.55, -65.2, 65.2), i => (i === 2 ? null : { h: 26.4, col: CL, trim: LI, frame: WHF, pitch: 4.34, margin: 1.2, deep: 0.26, base: 1.1, baseCol: '#8a8378', cornice: 0.5, rows: [{ y: 1.6, h: 2.7, w: 2.7, bars: [3, 2] }, ...fl(4, 6.7, 4.75, 2.6, 2.7)] })); k.lid(ROOF, rect(-9.8, 9.8, -65.4, 65.4), 26.3, 0.5).box(CL2, 6, 2.6, 34, 0, 26.6, 10).box(CL2, 6, 2.6, 16, 0, 26.6, -42);
  // piers of clinker between every third axis, the band over the ground floor
  for (let i = 0; i <= 10; i++) for (const s of [-1, 1]) k.box(CL2, 0.24, 21, 0.62, s * 9.62, 5.4, -64 + i * 12.8); for (const s of [-1, 1]) k.box(LI, 0.3, 0.32, 130.6, s * 9.62, 5.2, 0);
  // the tower: eight storeys and one with a wide glass band, flat roof, mast
  k.ring(gl, rect(-9.7, 10.1, 65.2, 84.7), { h: 38, col: CL, trim: LI, frame: WHF, pitch: 3.5, margin: 1.4, deep: 0.26, base: 1.1, baseCol: '#8a8378', cornice: 0.6, rows: [...fl(8, 1.6, 4.32, 2.5, 2.1, { bars: [2, 2] })] }); k.lid(ROOF, rect(-10, 10.4, 65, 85), 37.9, 0.5).box(LI, 14, 3, 13, 0.2, 38.4, 75).box('#27313a', 14.1, 1.4, 13.1, 0.2, 39.2, 75).box(ROOF, 14.8, 0.3, 13.8, 0.2, 41.4, 75); m.cyl('#b9bdbf', 0.16, 0.07, 13, 3, 41.6, 78, 8); for (let i = 0; i < 4; i++) m.bar('#b9bdbf', [1.8, 46 + i * 2, 78], [4.2, 46 + i * 2, 78], 0.07);
  // the low wing in front of it, to the west, and the entrance hall in the north
  const low = { h: 8, col: '#d6ccb6', trim: LI, frame: WHF, pitch: 3.6, margin: 0.6, base: 0.8, rows: [{ y: 1.3, h: 2, w: 2 }, { y: 4.8, h: 2, w: 2 }], cornice: 0.35 }; k.wall(gl, [-18.2, -46.5], [-18.2, 65.2], low).wall(gl, [-18.2, 65.2], [-9.55, 65.2], low).lid(ROOF, rect(-18.4, -9.5, -46.6, 65.4), 7.9, 0.35); k.ring(gl, rect(-43.6, -9.55, -57.1, -46.5), low).lid(ROOF, rect(-43.8, -9.5, -57.3, -46.3), 7.95, 0.35);
  // the main door on the street side, with three steps and a roof of concrete
  for (let i = 0; i < 3; i++) k.box('#a9a294', 2.4 - i * 0.5, 0.17 * (i + 1), 9, 10.6 - i * 0.2, 0, -10); k.box(LI, 0.5, 4.3, 8, 9.7, 0, -10).box(LI, 3.2, 0.3, 9.4, 11, 4.3, -10); for (const z of [-13.6, -6.4]) k.box(LI, 0.4, 4.2, 0.4, 12.2, 0.1, z); for (let i = 0; i < 4; i++) gl.box('#3a2a1e', 0.08, 3.1, 1.5, 9.98, 0.5, -12.6 + i * 1.75);
  g.add(k.mesh(M.stone()), gl.mesh(M.glass()), m.mesh(M.metal()), put(sign('FUNKHAUS', 7.4, 1.0, { color: '#efe6cf', day: 0.25, night: 1.2, font: '600 {s}px "Gill Sans", "Helvetica Neue", Arial, sans-serif' }), 9.9, 5.95, -10, PI / 2));
} };

/** Outer and inner bend of the foyer, from the survey. */
const OUT = [[6098.5, 4726.9], [6092.9, 4726.1], [6087.4, 4724.8], [6082.1, 4722.9], [6076.9, 4720.5], [6072.1, 4717.6], [6067.6, 4714.2], [6063.4, 4710.3], [6059.7, 4706], [6056.4, 4701.4], [6053.6, 4696.5], [6051.4, 4691.3], [6049.6, 4685.9], [6049, 4683.1]], IN = [[6076.5, 4677.6], [6077.6, 4681.1], [6079.2, 4684.4], [6081.2, 4687.5], [6083.5, 4690.3], [6086.1, 4692.9], [6088.6, 4695], [6091.4, 4696.6], [6094.4, 4697.8], [6097.6, 4698.5], [6100.8, 4698.7]];
export const BLOCK_B = { n: 'Funkhaus Nalepastraße', x: B0[0], z: B0[1], yaw: 0, far: 2600, near: 60, make(g) {
  const k = new Works(), gl = new Works(), m = new Works(), L = p => [p[0] - B0[0], p[1] - B0[1]], T = P => P.map(L), brick = { col: BR, trim: LI, frame: WHF, deep: 0.28, baseCol: '#8f887b' };
  // the studios: a high block of brick with narrow upright windows between piers, blind where the big halls are
  const main = T([[6113.9, 4699.6], [6159, 4702.6], [6154.9, 4756.6], [6109.7, 4753.3]]), hall = (e, L0) => ({ ...brick, h: 23.8, pitch: 3.9, margin: 1.3, base: 1.2, cornice: 0.6, rows: [{ y: 1.8, h: 2.2, w: 1.5 }, { y: 6.4, h: 9.6, w: 1.25, bars: [2, 6], jamb: 0.18 }, { y: 18.4, h: 2.4, w: 1.25, jamb: 0.18 }].map((r, i) => (i === 1 && e === 2 ? { ...r, blind: 1, pane: '#6d5145', bars: [1, 1] } : r)) });
  k.ring(gl, main, hall).lid(ROOF, main, 23.7, 0.5).ring(gl, T([[6122, 4710], [6147, 4711.8], [6144.6, 4744], [6119.5, 4742.2]]), { ...brick, h: 3, y0: 23.9, col: '#8b8a86', rows: [] }).lid(ROOF, T([[6122, 4710], [6147, 4711.8], [6144.6, 4744], [6119.5, 4742.2]]), 26.8, 0.3);
  const mid = T([[6100.8, 4698.7], [6113.9, 4699.6], [6110.9, 4737.7], [6097.8, 4736.6]]); k.ring(gl, mid, (i) => (i === 1 ? null : { ...brick, h: 21, pitch: 3.3, margin: 0.8, base: 1.2, cornice: 0.5, rows: [{ y: 1.8, h: 2.3, w: 1.5 }, { y: 6.2, h: 2.3, w: 1.5 }, { y: 10.6, h: 2.3, w: 1.5 }, { y: 15, h: 2.3, w: 1.5 }] })).lid(ROOF, mid, 20.9, 0.4);
  // the bent foyer: tall windows from the floor nearly to the roof between slim piers of pale stone
  const tall = { col: LI, trim: LI, frame: '#4a3a2c', deep: 0.35, h: 11, margin: 0.18, pitch: 2.6, cornice: 0.45, base: 0.5, rows: [{ y: 0.7, h: 3.3, w: 2.15, bars: [2, 2], sill: 0 }, { y: 4.5, h: 4.9, w: 2.15, bars: [2, 3], sill: 0 }] }; const O = T(OUT), I = T(IN); for (let i = 0; i + 1 < O.length; i++) k.wall(gl, O[i + 1], O[i], tall); for (let i = 0; i + 1 < I.length; i++) k.wall(gl, I[i], I[i + 1], { ...tall, n: 1, rows: i === 4 ? [{ y: 4.5, h: 4.9, w: 2.3, bars: [2, 3], sill: 0 }] : tall.rows.map(r => ({ ...r, w: 2.3 })) }); k.lid(ROOF, [...O, ...I], 10.95, 0.35);
  // the head building at the river
  const head = T([[6076.5, 4677.6], [6049, 4683.1], [6043.4, 4682.6], [6045.9, 4654], [6081.1, 4656.4], [6079.9, 4676.9]]); k.ring(gl, head, (i, L0) => ({ ...brick, h: 13, pitch: 3.6, margin: 0.7, base: 1, cornice: 0.5, rows: L0 > 6 ? [{ y: 1.4, h: 3.1, w: 1.7, bars: [2, 3], jamb: 0.16 }, { y: 6, h: 2.2, w: 1.7, jamb: 0.16 }, { y: 9.7, h: 2, w: 1.7, jamb: 0.16 }] : [] })).lid(ROOF, head, 12.9, 0.4);
  // corridor on posts from the tower of Block A
  const c = frame(6146.9 - B0[0], 4671.8 - B0[1], -0.0769), cor = [[-2.6, -29.8], [2.6, -29.8], [2.6, 29.8], [-2.6, 29.8]].map(p => c.to(...p)); k.ring(gl, cor, i => (i % 2 ? { ...brick, y0: 4, h: 4, margin: 0.4, pitch: 2.9, rows: [{ y: 1.1, h: 1.9, w: 2.2, bars: [2, 1] }], col: '#d6ccb6' } : { ...brick, y0: 4, h: 4, col: '#d6ccb6' })).lid(ROOF, cor, 7.95, 0.3).lid('#9b968b', cor, 3.75, 0.27); for (let i = 0; i < 8; i++) for (const s of [-1.9, 1.9]) { const [x, z] = c.to(s, -26 + i * 7.6); k.box('#bdb5a4', 0.42, 3.8, 0.42, x, 0, z, c.yaw); }
  // the door in the inner bend: walnut, brass handles, a thin roof with lamps, three steps
  { const [x, z] = [6084.8 - B0[0], 4691.6 - B0[1]], y = PI + DOOR.yaw; k.at(x, 0, z, y); m.at(x, 0, z, y); gl.at(x, 0, z, y); k.box(LI, 4.8, 4.4, 0.35, 0, 0, 0.1).box('#a9a294', 5, 0.14, 2.2, 0, 0.02, 1.1).box('#a9a294', 4.6, 0.14, 1.6, 0, 0.16, 0.8).box('#d9d2c1', 5.8, 0.22, 2.8, 0, 3.75, 1.5); for (const q of [-1.6, 0, 1.6]) { k.box('#5a3822', 1.35, 3, 0.1, q, 0.3, 0.3); gl.box('#3b2f24', 0.8, 1.7, 0.04, q, 1.35, 0.37); m.box('#c9a34a', 0.05, 0.7, 0.08, q + 0.5, 1.2, 0.42); } for (const q of [-2.3, 2.3]) m.cyl('#c9a34a', 0.06, 0.06, 3.6, q, 0.15, 2.6, 8); k.at(); m.at(); gl.at(); g.add(put(sign('BLOCK B', 2.6, 0.42, { color: '#4a3a2c', day: 0.05, night: 0.5 }), x + Math.sin(y) * 0.34, 4.12, z + Math.cos(y) * 0.34, y), put(sign('HÖRSPIEL · STUDIO H', 2.9, 0.24, { color: '#ffe2a8', bg: '#2a2622', day: 0.3, night: 1.2 }), x + Math.sin(y) * 2.93, 3.86, z + Math.cos(y) * 2.93, y)); }
  g.add(k.mesh(M.stone()), gl.mesh(M.glass()), m.mesh(M.gold()));
} };
export const FUNK_MARKS = [BLOCK_A, BLOCK_B];
