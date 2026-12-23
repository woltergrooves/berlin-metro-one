// Berlin Life — checkpoint/centre: a quiet room in the documentation centre. The outline of the site as a model on a table, four boards with plain text. You can look and read. No sound.
import { M, Build } from '../kit.js';
import { Room } from '../Room.js';
import { Boards, PI, rnd } from './lib.js';
import { ROOM_TEXT } from './texts.js';
import { wall } from './topo.js';

const K = 1 / 45, TOP = 0.86, at = (x, z) => [(x + 1684) * K, (z - 1374) * K];   // city metres to the table
export class Centre extends Room {
  constructor(ctx) {
    super({ name: 'Topographie des Terrors', W: 19, D: 14, H: 4.2, wall: '#dcdbd6', floor: '#8f8d88', ceiling: '#e6e5e1', light: '#f4f3ee' }); this.ctx = ctx; const show = b => () => ctx.title().show(b.t, b.l, Math.min(26000, 5000 + b.l.length * 62));
    this.build((k, g) => {
      const grey = k.c('#6d7072', 0.6), dark = k.c('#3f4345', 0.55), pale = k.c('#c9c7c0', 0.8); for (let i = 0; i < 9; i++) k.box(pale, 0.03, 0.012, 14, -8.4 + i * 2.1, 0.003, 0, g);
      // the long window to the field, with the slats outside
      k.box(k.mat({ color: '#d5dde0' }, true), 11, 2.5, 0.04, 0, 1.75, -6.98, g); for (let i = 0; i <= 5; i++) k.box(dark, 0.07, 2.5, 0.08, -5.5 + i * 2.2, 1.75, -6.93, g); for (let i = 0; i < 12; i++) k.box(k.c('#a9b1b4', 0.5, 0.3), 11, 0.07, 0.02, 0, 0.62 + i * 0.205, -6.95, g); k.box(grey, 11.2, 0.08, 0.2, 0, 0.47, -6.9, g);
      k.box(grey, 4.6, 0.08, 3.2, 0, TOP - 0.06, 0, g); for (const x of [-1.9, 1.9]) k.box(dark, 0.12, 0.8, 2.6, x, 0.4, 0, g); for (const z of [-0.9, 0.9]) k.box(dark, 3.8, 0.1, 0.08, 0, 0.62, z, g); for (const [x, z] of [[-6.4, 3.4], [6.4, 3.4]]) { k.box(k.c('#a58f6f', 0.6), 2.2, 0.07, 0.46, x, 0.45, z, g); for (const s of [-0.9, 0.9]) k.box(dark, 0.06, 0.42, 0.4, x + s, 0.21, z, g); }
      for (let i = 0; i < 4; i++) k.box(k.mat({ color: '#fbfaf4' }, true), 0.12, 0.03, 11, -6.9 + i * 4.6, 4.17, 0, g);
    });
    // the model: light is today, dark outlines are what stood here
    const S = new Build(), T = '#c4c0b6', W = '#f1efe9', O = '#4b4643', y = TOP - 0.02, box = (c, x0, z0, x1, z1, h) => { const [a, b] = at(x0, z0), [d, e] = at(x1, z1); S.box(c, Math.abs(d - a), h, Math.abs(e - b), (a + d) / 2, y + 0.02, (b + e) / 2, 0.079); }, ring = (x0, z0, x1, z1) => { const [a, b] = at(x0, z0), [d, e] = at(x1, z1), cx = (a + d) / 2, cz = (b + e) / 2; S.at(cx, y + 0.02, cz, 0.079); for (const s of [-1, 1]) S.box(O, d - a, 0.05, 0.022, 0, 0, s * (e - b) / 2).box(O, 0.022, 0.05, e - b, s * (d - a) / 2, 0, 0); S.at(); };
    S.box(T, 4.44, 0.04, 3.04, 0, y - 0.02, 0); box('#a9a59b', -1752, 1332, -1592, 1412, 0.008); { const [a, b] = at(-1684, 1306); S.box('#8c8983', 4.3, 0.006, 0.18, a, y + 0.02, b, 0.077); }
    box(W, -1726, 1351, -1671.5, 1378 - 8.5, 0.2); box(W, -1726, 1387.5, -1671.5, 1406, 0.2); box(W, -1726, 1369, -1708, 1388, 0.2); box(W, -1690, 1369, -1671.5, 1388, 0.2); for (let i = 0; i < 24; i++) { const [a, b] = at(...wall(4 + i * 8.16, 0)); S.box(W, 0.17, 0.09, 0.012, a, y + 0.02, b, 0.077); } { const [a, b] = at(...wall(101, 7.3)); S.box('#b9cdc9', 4, 0.06, 0.14, a, y + 0.02, b, 0.077); }
    for (let i = 0; i < 90; i++) { const x = -1764 + rnd(i, 1) * 168, z = 1412 + rnd(i, 2) * 26 + Math.max(0, (-1660 - x) * 0.14); if (z > 1439) continue; const [a, b] = at(x, z); S.cyl('#8f978a', 0.005, 0.005, 0.1, a, y + 0.02, b, 5).ball('#98a08f', 0.045 + rnd(i, 3) * 0.03, a, y + 0.16, b, 7); }
    ring(-1752, 1327, -1708, 1346); ring(-1752, 1346, -1738, 1392); ring(-1722, 1346, -1708, 1378); ring(-1705, 1324, -1674, 1349); ring(-1626, 1384, -1602, 1424);
    const n = new Boards({ bg: '#e9e7df', band: '#4b4643' }), num = (t, x, z) => { const [a, b] = at(x, z); n.add({ t }, 0.21, 0.14, a, TOP + 0.36, b, 0); S.box('#4b4643', 0.012, 0.32, 0.012, a, y, b - 0.008); }; num('1', -1730, 1346); num('2', -1690, 1338); num('3', -1614, 1408); num('4', -1610, 1316); num('5', -1699, 1398); this.group.add(S.mesh(M.plain()), n.mesh());
    // boards on the walls
    const b = new Boards(), P = [[ROOM_TEXT.who, -9.42, -2.6, PI / 2], [ROOM_TEXT.street, -9.42, 2, PI / 2], [ROOM_TEXT.house, 9.42, 2, -PI / 2], [ROOM_TEXT.model, 9.42, -2.6, -PI / 2]]; for (const [t, x, z, w] of P) { b.add(t, 2.7, 1.8, x, 1.75, z, w); this.spot(x * 0.985, 1.7, z, 'Read: ' + t.t, show(t), 2.6); } this.group.add(b.mesh());
    this.spot(0, 0.95, 0, 'Look at the model', show(ROOM_TEXT.model), 3); this.block(-2.35, 2.35, -1.65, 1.65).block(-7.5, -5.3, 3.15, 3.65).block(5.3, 7.5, 3.15, 3.65);
    this.person({ x: -7.7, z: -2.2, yaw: -PI / 2, kind: 'f_sweater', seed: 31 }); this.person({ x: 1.2, z: -2.4, yaw: 0, kind: 'm_suit', seed: 57 });
  }
}
