// Berlin Life — Adlershof/campus: the two spherical laboratories, the entrance of the Erwin Schrödinger-Zentrum, the two curved glass houses of the photonics centre
// with their coloured blinds, and the ring of the electron storage ring BESSY II. Outlines from OpenStreetMap, heights from the survey.
import { THREE } from '../kit.js';
import { Kits, Sheet, TAU, infoBoard, rnd, win } from './lib.js';

const PI = Math.PI, face = (dx, dz) => Math.atan2(dx, dz);

export const KUGELN = { n: 'Isothermische Kugellabore', x: 8503.2, z: 9861.5, yaw: 0, far: 900, near: 30, make(g) {
  const cx = 8503.2, cz = 9861.5, K = new Kits(cx, cz), S = new Sheet(512), s = K.stone, W = '#dedbd0', L0 = '#c6c2b6';
  for (const [x, z, r] of [[8497.7, 9866.2, 4.5], [8508.6, 9856.7, 4.35]]) { const X = x - cx, Z = z - cz, y = 9.5 - r; s.add(new THREE.SphereGeometry(r, 44, 30), W, X, y, Z).cyl('#a9a59a', 2.9, 2.55, 1.15, X, 0, Z, 28);
    // the plates of the shell: rings and meridians, very fine
    for (const e of [-0.9, -0.45, 0, 0.45, 0.9]) { const q = Math.cos(e) * r, h = y + Math.sin(e) * r; s.add(new THREE.TorusGeometry(q + 0.005, 0.022, 4, 48).rotateX(PI / 2), L0, X, h, Z); } for (let i = 0; i < 7; i++) s.add(new THREE.TorusGeometry(r + 0.005, 0.02, 4, 40, PI * 0.72).rotateZ(PI * 0.14).rotateY(i / 7 * PI), L0, X, y, Z).add(new THREE.TorusGeometry(r + 0.005, 0.02, 4, 40, PI * 0.72).rotateZ(PI * 1.14).rotateY(i / 7 * PI), L0, X, y, Z); }
  // flat corridor between them and out to the south-east, with a band of small windows
  const LINK = [[8500.2, 9862.3], [8504.5, 9858.2], [8506.7, 9860.6], [8505.4, 9861.8], [8512.2, 9867.7], [8509.9, 9870], [8503.6, 9864.1], [8502.3, 9865.2]]; K.block('stone', '#cfcabd', LINK, 0, 3.1); K.block('stone', '#8f8b80', LINK, 3.1, 3.28); K.block('stone', '#8f8b80', LINK, 0, 0.35);
  K.ring(LINK, L => { if (L < 6) return; for (let i = 0; i < 4; i++) win(K, 1.1, 0.8, -L / 2 + (i + 0.7) * L / 4.4, 1.75, { frame: '#e6e3d8', bars: [0, 0], edge: 0.06 }); });
  K.here(8511.05, 9868.85, face(0.75, 0.66), k => { k.metal.box('#4a5a66', 1.1, 2.15, 0.08, 0, 0.1, 0.06).box('#7f8a90', 1.3, 0.1, 0.9, 0, 2.4, 0.45); k.stone.box('#a9a59a', 1.8, 0.12, 1, 0, 0, 0.5); }); K.metal.cyl('#9aa0a2', 0.16, 0.16, 1.1, 1, 3.2, 0.5, 10).cyl('#9aa0a2', 0.22, 0.22, 0.14, 1, 4.3, 0.5, 10);
  K.here(8515.7, 9844.7, 2.5, k => infoBoard(k, S, 'ISOTHERMISCHE\nKUGELLABORE')); K.into(g); g.add(S.mesh());
} };

/** Entrance of the computer and media centre in the court that opens to Rudower Chaussee. */
const EA = [8160, 10021.4], EB = [8177, 10005], ED = [0.694, 0.72];
export const ESZ = { n: 'Erwin Schrödinger-Zentrum', x: 8172, z: 10016, yaw: 0, far: 700, near: 40, make(g) {
  const K = new Kits(8172, 10016), S = new Sheet(1024); S.K = K;
  K.here((EA[0] + EB[0]) / 2 + ED[0] * 0.3, (EA[1] + EB[1]) / 2 + ED[1] * 0.3, face(...ED), k => {
    // glass porch over two floors, canopy, letters
    const W = 15; k.glass.box('#3d5058', W, 7.4, 0.12, 0, 0.1, 2.9).box('#3d5058', 0.12, 7.4, 2.9, -W / 2, 0.1, 1.45).box('#3d5058', 0.12, 7.4, 2.9, W / 2, 0.1, 1.45); for (let i = 0; i <= 10; i++) k.metal.box('#c9cdcc', 0.09, 7.5, 0.16, -W / 2 + i * W / 10, 0.05, 2.98); for (const y of [0.05, 2.55, 5, 7.45]) k.metal.box('#c9cdcc', W + 0.1, 0.12, 0.18, 0, y, 2.98);
    k.stone.box('#a9a69c', W + 1.6, 0.35, 6, 0, 7.55, 2.2).box('#8f8c83', W + 4, 0.14, 7, 0, 0, 3.6); for (const x of [-6.4, 6.4]) k.metal.cyl('#b9bdbc', 0.14, 0.14, 7.5, x, 0.05, 4.8, 14); for (const x of [-0.85, 0.85]) k.metal.box('#6f7a7c', 1.55, 2.35, 0.1, x, 0.14, 3.04); k.glass.box('#28343a', 3, 2.1, 0.05, 0, 0.3, 3.1);
    S.put('ERWIN SCHRÖDINGER-ZENTRUM', 13.6, 0.85, 0, 7.95, 5.22, 0, { bg: '#a9a69c', color: '#1f2a30', px: 60 }); S.put('BIBLIOTHEK  ·  COMPUTER  ·  HÖRSÄLE', 7, 0.36, 0, 5.32, 3.1, 0, { bg: '#22343d', color: '#eef0ea', px: 46 });
  });
  // rows of stands with the bicycles of four faculties: one drawing, many of them
  const bike = (k, x, z, a, c) => { const m = k.metal; k.at(x - 8172, 0.1, z - 10016, a); for (const s of [-0.52, 0.52]) m.add(new THREE.TorusGeometry(0.33, 0.022, 5, 16), '#26282a', s, 0.34, 0); m.bar(c, [-0.52, 0.34, 0], [-0.12, 0.78, 0], 0.03).bar(c, [-0.12, 0.78, 0], [0.36, 0.76, 0], 0.03).bar(c, [-0.52, 0.34, 0], [0.02, 0.3, 0], 0.03).bar(c, [0.02, 0.3, 0], [0.38, 0.72, 0], 0.03).bar(c, [0.02, 0.3, 0], [-0.16, 0.86, 0], 0.03).bar(c, [0.52, 0.34, 0], [0.34, 0.92, 0], 0.03).box('#1f2022', 0.24, 0.05, 0.12, -0.17, 0.87, 0).box('#1f2022', 0.05, 0.03, 0.5, 0.33, 0.94, 0); k.at(); };
  for (const [ox, oz, n] of [[8188, 10027, 11], [8166, 10033.5, 9]]) for (let i = 0; i < n; i++) { const x = ox + i * 0.52, z = oz - i * 0.49; K.metal.bar('#9aa0a2', [x - 8172 - 0.25, 0.1, z - 10016 - 0.27], [x - 8172 - 0.25, 0.85, z - 10016 - 0.27], 0.05); if (rnd(i, n, 4) > 0.28) bike(K, x, z, -0.78, ['#a33b2c', '#2f6b8c', '#3d3f42', '#d9b13a', '#4f7f56', '#c9ccc8'][Math.floor(rnd(i, n) * 6)]); }
  K.here(8150.5, 10057.2, 0.75, k => { S.K = k; k.metal.box('#6b7376', 0.09, 3.1, 0.09, -0.95, 0, 0).box('#6b7376', 0.09, 3.1, 0.09, 0.95, 0, 0); S.put('CAMPUS ADLERSHOF', 1.8, 0.42, 0, 2.75, 0.04, 0, { bg: '#17466b', color: '#ffffff' }); S.put('Aerodynamischer Park  ←\nErwin Schrödinger-Zentrum  ↑\nWISTA · Photonik  →', 1.8, 0.95, 0, 2.02, 0.04, 0, { bg: '#f1efe8', color: '#1f2a30', align: 'left', font: '600 {s}px Arial, sans-serif' }); });
  K.into(g); g.add(S.mesh());
} };

const BIG = [[7706.4, 10083.7], [7705, 10076.8], [7703.2, 10072.1], [7700.7, 10068.7], [7696.5, 10065.1], [7690.8, 10063.1], [7687.4, 10063], [7683.4, 10063.7], [7679.2, 10064.9], [7674.7, 10066.1], [7668.9, 10066.9], [7663.4, 10066.8], [7658, 10067], [7653.6, 10068.6], [7650.3, 10071.4], [7648.2, 10075.2], [7647, 10079.6], [7647.1, 10084], [7648.4, 10088.2], [7649.7, 10091.1], [7652, 10094], [7654, 10096], [7657.8, 10098.7], [7660.5, 10099.8], [7664.1, 10100.6], [7667.5, 10101.5], [7670.7, 10103.5], [7674.7, 10106.6], [7677.8, 10110.2], [7680.4, 10112.6], [7682.2, 10113.9], [7685.5, 10114.8], [7689.2, 10115], [7691.2, 10115.2], [7694.3, 10117], [7699.5, 10122.3], [7702.6, 10124.3], [7706.4, 10125], [7710.8, 10123.6], [7714.8, 10121], [7717.8, 10117.2], [7719.6, 10112.4], [7719.9, 10107.6], [7717.1, 10102.8], [7711.6, 10097.2], [7708.9, 10093.3], [7707.4, 10089.3]];
const SMALL = [[7649.8, 10136.8], [7649.3, 10141.5], [7649, 10145.4], [7649.9, 10148.6], [7652.7, 10152.3], [7655.1, 10153.8], [7657.8, 10154.5], [7661.1, 10154.4], [7663.1, 10153.9], [7665.9, 10152.2], [7669, 10149.1], [7671.6, 10147.1], [7674.9, 10145.2], [7677.9, 10143.8], [7681, 10142.9], [7685, 10141.8], [7688.3, 10139.2], [7690.4, 10135.6], [7691.1, 10131.8], [7689.5, 10126.9], [7686.5, 10123.9], [7682.7, 10122.2], [7677.8, 10119.6], [7674.3, 10116.4], [7671.5, 10112.8], [7667.6, 10108.8], [7663.5, 10106.7], [7658.5, 10106.2], [7654, 10107.5], [7650.5, 10109.8], [7647.6, 10113.6], [7646.1, 10118.1], [7646.2, 10122.6], [7647.7, 10126.6], [7649.2, 10131.1]];
/** Colours of the blinds, in the order of a rainbow that has been left in the sun; they run round the house. */
const BLIND = ['#c23a2e', '#d2542c', '#e07a2c', '#eba23a', '#f0c552', '#e6d777', '#b9c65a', '#84b155', '#4f9b62', '#3c9285', '#3a8aa6', '#3f73ab', '#54609f', '#75528f', '#97477c', '#b43f5a'];
function amoeba(K, P, H, storeys, turn) {
  const Q = [], L = P.map((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), all = L.reduce((a, b) => a + b, 0), n = Math.round(all / 1.55); for (let i = 0; i < n; i++) { let d = (i + 0.5) / n * all, k = 0; while (d > L[k]) d -= L[k++]; const a = P[k], b = P[(k + 1) % P.length], f = d / L[k]; Q.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  const sh = (H - 0.9) / storeys; let j = 0; K.block('plain', '#d5d6d0', P, H - 0.25, H - 0.05); K.block('stone', '#777b7b', P, -0.6, 0.12);
  K.ring(Q, (W, k) => {
    const i = j++, u = i / n, c = BLIND[Math.floor(((u + turn) % 1) * 2 * BLIND.length) % BLIND.length], c2 = BLIND[Math.floor(((u + turn) % 1) * 2 * BLIND.length + 1) % BLIND.length];
    for (let s = 0; s < storeys; s++) { const y = 0.45 + s * sh, h = sh - 0.4, r = rnd(i, s, turn), down = r < 0.62 ? h : h * (0.25 + 0.6 * rnd(i, s, 8)); k.pane('glass', '#33434b', W, h, 0, y, 0.0); if (r < 0.86) k.pane('plain', r < 0.3 ? c2 : c, W * 0.86, down, 0, y + h - down, 0.012); k.pane('clear', '#b9d3da', W, h, 0, y, 0.2); }
    for (let s = 0; s <= storeys; s++) k.metal.box('#dfe1dc', W + 0.04, 0.3, 0.42, 0, 0.12 + s * sh, 0.06); k.metal.box('#e4e6e1', W + 0.04, 0.55, 0.46, 0, H - 0.55, 0.06); k.metal.box('#cfd3d0', 0.06, H - 0.6, 0.12, -W / 2, 0.12, 0.2);
  });
}
export const PHOTONIK = { n: 'Zentrum für Photonik und Optik', x: 7678, z: 10105, yaw: 0, far: 1800, near: 60, make(g) {
  const K = new Kits(7678, 10105), S = new Sheet(512); amoeba(K, BIG, 17.4, 3, 0.05); amoeba(K, SMALL, 8.4, 1, 0.6);
  // roofs: gravel, a line of machines, skylights
  const at = (x, z) => [x - 7678, z - 10105]; for (const [x, z, w, d, h, a] of [[7672, 10082, 13, 5, 2.1, 0.3], [7692, 10096, 15, 5.5, 2.1, -0.9], [7684, 10074, 5, 4, 1.4, 0]]) { const p = at(x, z); K.metal.box('#a9afae', w, h, d, p[0], 17.3, p[1], a); for (let i = 0; i < 5; i++) K.metal.box('#7f8786', w - 0.6, 0.08, d + 0.1, p[0], 17.6 + i * 0.35, p[1], a); } for (const [x, z] of [[7662, 10118], [7668, 10130], [7660, 10144], [7680, 10132]]) { const p = at(x, z); K.metal.box('#c9cdca', 3.4, 0.5, 3.4, p[0], 8.3, p[1], 0.5); K.glass.box('#4c5d64', 3, 0.1, 3, p[0], 8.8, p[1], 0.5); }
  // doors under small canopies, one towards the other
  for (const [x, z, a, t] of [[7682.3, 10114.3, 0.32, 'ZENTRUM FÜR PHOTONIK UND OPTIK'], [7679.6, 10120.4, 0.32 + PI, 'HAUS 2']]) K.here(x, z, a, k => { S.K = k; k.metal.box('#59666a', 2.4, 2.4, 0.3, 0, 0.1, 0.28).box('#dfe1dc', 3.4, 0.16, 1.7, 0, 2.75, 0.9); k.glass.box('#26323a', 2, 2.1, 0.06, 0, 0.2, 0.44); S.put(t, 3.3, 0.3, 0, 3.08, 1.7, 0, { bg: '#e8e9e4', color: '#26323a' }); });
  K.into(g); g.add(S.mesh());
} };

/** Foot of the way round the ring, by the glass entrance, and the reading spot. */
export const RINGWAY = { x: 8231.1, z: 10390.7, r: 60.6 };
export const BESSY = { n: 'BESSY II', x: 8231.1, z: 10390.7, yaw: 0, far: 2200, near: 85, make(g) {
  const K = new Kits(8231.1, 10390.7), S = new Sheet(1024), R = 60.6, m = K.metal, N = 96; S.K = K;
  // the wall: plinth, corrugated aluminium in three bands, one ribbon of glass; 96 straight pieces make a circle
  const w = TAU * R / N + 0.02; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU; K.at(Math.sin(a) * R, 0, Math.cos(a) * R, a); K.stone.box('#8d8c86', w, 0.9, 0.5, 0, 0, -0.1); m.box(i % 2 ? '#c5c9c9' : '#bfc4c4', w, 3.1, 0.4, 0, 0.9, -0.2).box(i % 2 ? '#c8cccc' : '#c1c6c6', w, 5.6, 0.4, 0, 6, -0.2); for (const y of [1.6, 2.4, 3.2, 6.9, 7.8, 8.7, 9.6, 10.5]) m.box('#aab0b0', w, 0.07, 0.1, 0, y, 0.02); K.glass.box('#33434b', w, 2, 0.2, 0, 4, -0.2); m.box('#dcdfdd', 0.12, 2, 0.16, -w / 2, 4, -0.06).box('#e3e6e4', w + 0.06, 0.4, 0.9, 0, 11.5, 0.05); if (i % 8 === 3) m.box('#5a666a', 1.2, 2.3, 0.1, 0, 0.1, 0.18); }
  K.at();
  // the roof: a wide ring that rises to the middle, a clerestory, the lower core with its round lantern
  m.lathe('#d2d5d2', [[R + 0.3, 11.75], [44, 13.1]], 0, 0, 0, N).lathe('#c3c8c6', [[44, 13.1], [44, 14.5]], 0, 0, 0, N).lathe('#d8dbd8', [[44, 14.5], [25, 15.2]], 0, 0, 0, N).lathe('#b3b9b8', [[24, 7], [24, 15.2], [25, 15.2]].reverse(), 0, 0, 0, 64); K.plain.cyl('#8b9090', 24.2, 24.2, 0.2, 0, 8.2, 0, 64); m.cyl('#b9bfbe', 9, 9, 2.4, 0, 8.3, 0, 40).dome('#cdd2d1', 9, 2.2, 0, 10.7, 0, { n: 40 }); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, p = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; m.bar('#b2b8b6', p(R, 11.85), p(44, 13.17), 0.12); if (i % 2 === 0) { m.bar('#bcc2c0', p(44, 14.58), p(25, 15.28), 0.12); const b = a + 0.065, q = 34; m.add(new THREE.BoxGeometry(2.4, 0.5, 5), '#e8ebe9', Math.sin(b) * q, 14.85, Math.cos(b) * q, b); K.glass.add(new THREE.BoxGeometry(2, 0.12, 4.6), '#5a6d75', Math.sin(b) * q, 15.13, Math.cos(b) * q, b); } } for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU; K.glass.add(new THREE.BoxGeometry(2.4, 0.9, 0.1), '#42545c', Math.sin(a) * 44.05, 13.35, Math.cos(a) * 44.05, a); }
  // links to the long house in the north-west and the workshop in the east
  for (const [x, z, a, W, D, H] of [[8279, 10340, 2.4, 13, 12, 8.3], [8291, 10346, 2.4, 9, 14, 8.3], [8278, 10436, 0.8, 9, 9, 6.2], [8272, 10447, 0.8, 8, 7, 5.8], [8186, 10341, -2.45, 11, 8, 8.6]]) K.here(x, z, a, k => { k.metal.box('#b9bebe', W, H, D, 0, 0, 0).box('#e0e3e1', W + 0.4, 0.35, D + 0.4, 0, H, 0); for (const s of [-1, 1]) k.glass.box('#36464e', W * 0.8, 1.6, 0.1, 0, 1.4, s * (D / 2 + 0.02)); });
  // entrance towards the footpath in the north with the name in letters of a metre
  { const a = 2.73; K.at(Math.sin(a) * (R + 0.4), 0, Math.cos(a) * (R + 0.4), a); K.glass.box('#31424a', 9, 4.4, 2.6, 0, 0.1, 1.1); for (let i = 0; i <= 6; i++) m.box('#dfe2e0', 0.1, 4.5, 0.12, -4.5 + i * 1.5, 0.05, 2.45); m.box('#e3e6e4', 10.4, 0.35, 4.4, 0, 4.5, 1.6); for (const x of [-0.8, 0.8]) m.box('#7c888b', 1.4, 2.2, 0.08, x, 0.12, 2.46); K.stone.box('#9a9890', 11, 0.12, 5, 0, 0, 2.6); S.put('BESSY II', 9, 2, 0, 9, 0.2, 0, { bg: '#c4c9c9', color: '#1d3b57', px: 110 }); S.put('ELEKTRONENSPEICHERRING', 8.4, 0.5, 0, 4.7, 3.84, 0, { bg: '#e3e6e4', color: '#1d3b57', px: 50 }); K.at(); }
  { const a = 2.73, r = R + 9; K.at(Math.sin(a - 0.12) * r, 0, Math.cos(a - 0.12) * r, a); infoBoard(K, S, 'EIN RING FÜR\nLICHT', { bg: '#1d3b57' }); K.at(); } K.into(g); g.add(S.mesh());
} };
export const BESSY_READ = { x: 8231.1 + Math.sin(2.61) * 72, z: 10390.7 + Math.cos(2.61) * 72 };
export const CAMPUS_MARKS = [KUGELN, ESZ, PHOTONIK, BESSY];
export const CAMPUS_SKIP = [[8502.7, 9860.6, 8], [7664.1, 10127.7, 17], [8238, 10386.3, 45]];
