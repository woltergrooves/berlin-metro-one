// Berlin Life — Lichtenberg/dx: the halls of the Dong Xuan Center (since 2005 on the ground of the old Elektrokohle works, Herzbergstraße 128–139): halls 1, 2, 3
// and 8, long low sheds with side aisles, turned 3 degrees, exactly on the survey. The way in is the south gable of hall 2.
import { Kits, Sheet, rnd, of } from './lib.js';
import { THREE } from '../kit.js';

const YAW = -3 * Math.PI / 180, S3 = Math.sin(YAW), C3 = Math.cos(YAW);
export const SKIP_DX = [[5558, -887, 64, 0], [5472, -892, 56, 0], [5636, -878, 58, 0]];
/** A point in the axes of a hall → city metres. */
const spot = (cx, cz, u, w) => [cx + u * C3 + w * S3, cz - u * S3 + w * C3];
const HALLS = [['HALLE 3', 5472.3, -891.9, 35.7, 185, 5.15], ['HALLE 2', 5527.2, -888.8, 35.7, 185, 5.15], ['HALLE 1', 5582.1, -885.8, 35.7, 185, 5.15], ['HALLE 8', 5635.6, -877.8, 32.7, 195, 0]];
export const DX_DOOR = (() => { const [x, z] = spot(5527.2, -888.8, 0, 94); return { x, z, yaw: YAW }; })();
/** Every shop has its own colour, so that the lettering fits on one sheet. */
const bgOf = t => BG[SHOPS.indexOf(t) % BG.length], inkOf = t => (bgOf(t) === '#f1ede2' ? '#a02018' : bgOf(t) === '#e2b21c' ? '#2a2420' : '#ffffff');
const SHOPS = ['NAGELBEDARF', 'TEXTIL EN GROS', 'BLUMEN · DEKO', 'SPIELWAREN', 'KOFFER & TASCHEN', 'HANDY REPARATUR', 'FRISEUR', 'REISEBÜRO', 'ASIA MARKT', 'GARDINEN', 'SCHUHE', 'HAUSHALT', 'LED · LICHT', 'UHREN', 'TEE', 'STEUERBERATUNG'], BG = ['#b3261f', '#e2b21c', '#1f6b43', '#1f4f8a', '#d8641c', '#f1ede2', '#7a1f4a', '#2f7f86'];

export const DONGXUAN = { n: 'Dong Xuan Center', x: 5540, z: -800, yaw: 0, far: 1600, near: 60, make(g) {
  const K = new Kits(5540, -800), S = new Sheet(1024); S.K = K;
  HALLS.forEach(([name, cx, cz, W, D, A], h) => K.here(cx, cz, YAW, () => {
    const E = A ? 5.4 : 5.8, R = A ? 7.9 : 7.4, wall = ['#d3d5d0', '#dcdad2', '#cfd3d2', '#d8d4c8'][h], T = W / 2 + A, z1 = D / 2;
    // middle nave with a low gable, side aisles with a pent roof
    K.stone.box(wall, W, E, D, 0, 0, 0); K.metal.gable('#8f979a', D, R - E, W + 0.8, 0, E, 0, Math.PI / 2); K.plain.gable(wall, D + 0.1, R - E - 0.12, W, 0, E, 0, Math.PI / 2); if (A) for (const s of [-1, 1]) { K.stone.box(wall, A, 3.3, D, s * (W / 2 + A / 2), 0, 0); K.metal.bar('#8f979a', [s * (W / 2 - 0.1), 4.25, 0], [s * (T + 0.3), 3.35, 0], 0.12, D + 0.4); }
    // ridge light, vents and sheet ribs on the roof, gutters
    K.clear.box('#dfe8ea', 2.4, 0.3, D - 12, 0, R - 0.1, 0); for (let i = 0; i < 12; i++) K.metal.box('#7d8588', 1.1, 0.8, 1.1, (i % 2 ? 1 : -1) * W * 0.24, R - 1.5, -z1 + 9 + i * (D - 18) / 11); for (let i = 1; i < 24; i++) for (const s of [-1, 1]) K.metal.bar('#838b8e', [0, R + 0.03, -z1 + i * D / 24], [s * (W / 2 + 0.4), E + 0.03, -z1 + i * D / 24], 0.06);
    // long sides: ribs, a door and a coloured board every nine metres, roller shutters, a band of small windows under the roof
    for (const s of [-1, 1]) { const f = s * (T + 0.02), n = Math.floor(D / 9.2); for (let i = 0; i < n; i++) { const z = -z1 + 4.6 + i * 9.2, r = rnd(h, i, s), yaw = s * Math.PI / 2; K.metal.box('#a9aeac', 0.08, 3.2, 0.1, f, 0, z - 4.6); if (r > 0.22) { K.plain.box(of(['#7f8a8c', '#6a7274', '#9aa19f'], r * 7 % 1), 0.08, 2.5, 3.1, f, 0.05, z - 1.6); for (let q = 0; q < 6; q++) K.metal.box('#8a9294', 0.1, 0.03, 3.1, f, 0.4 + q * 0.4, z - 1.6); } K.plain.box('#5a4a3c', 0.1, 2.2, 1.05, f, 0.05, z + 1.5); K.glass.box('#39444a', 0.06, 1.1, 1.6, f, 1.1, z + 3.1); if (r > 0.35) { const t = of(SHOPS, rnd(i, h, s * 3)); S.put(t, 3.4, 0.55, f + s * 0.1, 2.62, z + 0.4, yaw, { bg: bgOf(t), color: inkOf(t), px: 40 }); } K.glass.box('#4a565c', 0.05, 0.6, 3.4, s * (W / 2 + 0.02), A ? 4.55 : 4.9, z); } }
    // the gable to the south: glass porch, name of the hall, shop boards, posters in the windows
    K.plain.box('#3f474b', W * 0.94, 0.7, 0.12, 0, 3.05, z1 + 0.06); K.metal.box('#c9cdcc', W, 0.12, 0.2, 0, E - 0.1, z1 + 0.1); S.put(name, 8.4, 1.5, 0, 5 + (R - E) * 0.2, z1 + 0.14, 0, { bg: '#c22a20', color: '#fff6dc', px: 110 }); for (let i = 0; i < 6; i++) { const x = (i < 3 ? -1 : 1) * (5.4 + (i % 3) * 4.6); { const t = of(SHOPS, rnd(h, i, 21)); S.put(t, 4.2, 0.62, x, 3.4, z1 + 0.14, 0, { bg: bgOf(t), color: inkOf(t), px: 50 }); } K.pane('glass', '#3a464c', 4, 2.3, x, 0.35, z1 + 0.08); K.plain.box('#e9e6dc', 0.12, 2.6, 0.14, x - 2.2, 0.2, z1 + 0.08); for (let q = 0; q < 6; q++) if (rnd(q, i, h) > 0.35) K.pane('plain', of(['#f4f0e4', '#e9c23a', '#d8325a', '#3f8f6a', '#e87a2a', '#4a7fb5'], rnd(q, h, i)), 0.45, 0.62, x - 1.6 + q * 0.64, 0.5 + (q % 2) * 0.8, z1 + 0.1); }
    K.metal.box('#c9cdcc', 6.4, 0.24, 3.4, 0, 3, z1 + 1.7).box('#c9cdcc', 0.14, 3, 0.14, -3.05, 0, z1 + 3.2).box('#c9cdcc', 0.14, 3, 0.14, 3.05, 0, z1 + 3.2); for (const x of [-2.2, -0.75, 0.75, 2.2]) K.pane('glass', '#48555b', 1.35, 2.6, x, 0.05, z1 + 0.1); for (const x of [-2.95, -1.48, 0, 1.48, 2.95]) K.metal.box('#e4e6e4', 0.1, 2.75, 0.12, x, 0, z1 + 0.12); K.metal.box('#e4e6e4', 6, 0.1, 0.12, 0, 2.7, z1 + 0.12); S.put('EINGANG · LỐI VÀO', 5, 0.4, 0, 3.12, z1 + 3.42, 0, { bg: '#20303a', px: 54 }); K.glow.box('#fff2d0', 1.8, 0.05, 0.3, 0, 2.95, z1 + 1.7);
    for (const s of [-1, 1]) K.glow.box('#dfeaff', 0.6, 0.2, 0.12, s * W * 0.42, E - 0.5, z1 + 0.2);
  }));
  // the two small annexes next to hall 3 and the ones by the yard of hall 8 (as in the survey, plain)
  for (const [x, z, w, d, h] of [[5419.3, -897, 17.2, 13.2, 8.3], [5409.2, -941.2, 3.1, 14.6, 5.8], [5671, -837.6, 8.7, 11.4, 6.9], [5676.8, -850, 18.9, 14.6, 7.8]]) K.here(x, z, YAW, () => { K.stone.box('#b7afa0', w, h, d, 0, 0, 0).box('#7d776b', w + 0.3, 0.2, d + 0.3, 0, h, 0); for (let i = 0; i < w / 3 - 1; i++) K.pane('glass', '#39444a', 1.3, 1.5, -w / 2 + 2 + i * 3, h * 0.5, d / 2 + 0.03); });
  // in front of the halls: pallets, trolleys, vans being loaded, crates
  const at = (u, w, a, f) => { const [x, z] = spot(5527.2, -888.8, u, w); K.here(x, z, YAW + a, f); };
  const pallet = (n, i) => { for (let q = 0; q < n; q++) { K.plain.box('#b08a5a', 1.2, 0.05, 0.8, 0, q * 0.15 + 0.1, 0); for (const u of [-0.5, 0, 0.5]) K.plain.box('#9a7648', 0.1, 0.1, 0.8, u, q * 0.15, 0); } const y = n * 0.15; if (i) for (let q = 0; q < 12; q++) K.plain.box(of(['#c9a878', '#bf9c6a', '#d2b48a'], rnd(q, i)), 0.37, 0.33, 0.37, -0.39 + (q % 3) * 0.39, y + Math.floor(q / 6) * 0.34, -0.19 + (Math.floor(q / 3) % 2) * 0.39); };
  [[-13, 96.5, 0.1, 1, 3], [-15, 96.3, 0, 5, 0], [14, 96.8, 0.2, 1, 7], [15.8, 96.4, -0.1, 1, 9], [44, 97.5, 0, 1, 4], [-43, 97.2, 0.3, 4, 0], [-68, 97.6, 0, 1, 5]].forEach(([u, w, a, n, i]) => at(u, w, a, () => pallet(n, i)));
  for (const [u, w, a, c] of [[-24, 106, 0.02, '#e9ebe8'], [24.5, 105, Math.PI + 0.03, '#dfe2e0'], [31, 105.4, Math.PI, '#3f5f82']]) at(u, w, a, () => { K.plain.box(c, 2, 1.75, 4.1, 0, 0.45, -0.5).box(c, 1.96, 0.85, 1.1, 0, 0.45, 2.05); K.glass.add(new THREE.BoxGeometry(1.8, 0.95, 0.06).rotateX(-0.5), '#2a343a', 0, 1.65, 1.85); K.plain.box('#26292b', 2.04, 0.2, 5.2, 0, 0.32, 0); for (const x of [-0.92, 0.92]) for (const z of [-1.7, 1.75]) K.plain.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateZ(Math.PI / 2), '#1c1e1f', x, 0.34, z); K.plain.box('#e9d23a', 0.5, 0.11, 0.02, 0, 0.55, 2.62); });
  for (let i = 0; i < 6; i++) at(6.4 + i * 0.3, 95.6, 0, () => { K.metal.box('#a9b0b2', 0.55, 0.04, 0.9, 0, 0.25, 0).box('#a9b0b2', 0.55, 0.5, 0.03, 0, 0.45, -0.45).box('#a9b0b2', 0.55, 0.5, 0.03, 0, 0.45, 0.45).box('#c22a20', 0.5, 0.04, 0.04, 0, 1, -0.5); });
  // by the street: a post with the names of the halls, where the drive comes in
  K.here(5505, -694, YAW, () => { K.metal.box('#c9cdcc', 0.2, 6.2, 0.2, -1.5, 0, 0).box('#c9cdcc', 0.2, 6.2, 0.2, 1.5, 0, 0); for (const a of [0, Math.PI]) { const f = a ? -0.13 : 0.13; S.put('ĐỒNG XUÂN\nCENTER', 3.2, 1.7, 0, 5.3, f, a, { bg: '#c22a20', color: '#fff6dc', px: 150 }); ['HALLE 1 · 2 · 3', 'HALLE 8 · 18', 'RESTAURANTS', 'PARKEN  P'].forEach((t, i) => S.put(t, 3, 0.55, 0, 4.05 - i * 0.62, f, a, { bg: '#f1ede2', color: '#20262a', px: 52 })); } K.plain.box('#8f979a', 3.2, 4.5, 0.2, 0, 1.8, 0); });
  K.into(g); g.add(S.mesh({ day: 0.14, night: 0.95 }));
} };
