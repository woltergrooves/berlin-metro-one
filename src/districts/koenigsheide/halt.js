// Berlin Life — koenigsheide/halt: the stops of the park railway and what stands beside the line. Wuhlheide (platform, ticket hut, timetable), Badesee (station house with the signal box),
// Parkbühne (a platform in a curve), Haus Natur und Umwelt (a wooden house), the engine shed with turntable and signal box, whistle boards and St Andrew's crosses, point lanterns.
import { M, sign, put, THREE, Build } from '../kit.js';
import { Skin, plate, frame, PI, TAU, board, path, nearest } from './lib.js';
import { on, hang, block4 } from './karlshorst.js';
import { ROUND, CROSSINGS, TIMES, RAILS } from './bahn.js';

const WOOD = '#8a6444', CREAM = '#efe6cc', GREEN = '#2f5d43', ROOF = '#6d4438', EDGE = '#c9c3b4';
/** White station board with black letters on two posts, readable from both sides. */
const nameBoard = (g, k, x, z, yaw, t, w = 2.6) => { k.at(x, 0, z, yaw).box('#5d6460', 0.08, 2.4, 0.08, -w / 2 + 0.2, 0, 0).box('#5d6460', 0.08, 2.4, 0.08, w / 2 - 0.2, 0, 0).at(); for (const s of [0, PI]) g.add(put(plate(w, 0.5, '#f6f3ea', [[t, 0.52, '#1b1b1b', 700]], { edge: '#1b1b1b' }), x + Math.sin(yaw + s) * 0.05, 2.12, z + Math.cos(yaw + s) * 0.05, yaw + s)); };
const table = (g, k, x, z, yaw, L) => { k.at(x, 0, z, yaw).box('#5d6460', 0.08, 2.3, 0.08, -0.72, 0, -0.03).box('#5d6460', 0.08, 2.3, 0.08, 0.72, 0, -0.03).box(GREEN, 1.6, 0.12, 0.3, 0, 2.3, 0).at(); g.add(put(plate(1.5, 1.25, '#f2e9b8', L), x + Math.sin(yaw) * 0.04, 1.6, z + Math.cos(yaw) * 0.04, yaw)); };
const bench = (k, x, z, yaw) => { k.at(x, 0, z, yaw); for (const u of [-0.7, 0.7]) k.box('#3f4643', 0.06, 0.42, 0.45, u, 0, 0); for (let i = 0; i < 4; i++) k.box(WOOD, 1.8, 0.04, 0.1, 0, 0.43, -0.16 + i * 0.12); for (let i = 0; i < 3; i++) k.box(WOOD, 1.8, 0.1, 0.03, 0, 0.56 + i * 0.13, -0.24); k.at(); };

// ── Wuhlheide ──
export const WUHL = [9778, 5884], DESK = [9774, 5877.2], WUHL_YAW = -Math.atan2(29.4, 40);
function wuhl(g) {
  const O = WUHL, k = new Skin(...O), w = new Skin(...O), A = [9757.7, 5870.3], B = [9797.7, 5899.7]; k.cap([[9757.7, 5870.3], [9797.7, 5899.7], [9799.3, 5897.4], [9759.4, 5868.1]], 0.3, '#aaa598'); k.plain(B, A, 0, 0.3, EDGE); k.plain([9759.4, 5868.1], [9799.3, 5897.4], 0, 0.3, EDGE); k.plain(A, [9759.4, 5868.1], 0, 0.3, EDGE); k.plain([9799.3, 5897.4], B, 0, 0.3, EDGE); const F = on(k, B, A, 24.8, 0.25); k.box('#efeee6', 49.6, 0.02, 0.22, 0, 0.3, 0).at();
  const y = F.yaw, at = (u, v) => { const p = frame(A, B).to(u, v); return w.l(...p); }; let [x, z] = at(17, 4.4); w.at(x, 0, z, y).box(WOOD, 5.2, 2.5, 2.2, 0, 0, 0).gable(ROOF, 6.2, 1.1, 3.4, 0, 2.5, 0).box('#2f2a24', 1.6, 0.95, 0.05, -0.9, 1.05, 1.11).box(CREAM, 1.9, 0.08, 0.5, -0.9, 0.98, 1.25).box(CREAM, 1, 2, 0.06, 1.5, 0.1, 1.11).at(); g.add(put(sign('FAHRKARTEN', 1.9, 0.3, { color: CREAM, night: 0.9 }), x - Math.cos(y) * 0.9 + Math.sin(y) * 1.13, 2.24, z + Math.sin(y) * 0.9 + Math.cos(y) * 1.13, y));
  [x, z] = at(8, 1.9); table(g, w, x, z, y, [['Parkeisenbahn Wuhlheide', 0.105, '#1b1b1b', 800], ['Abfahrt', 0.085], ['jede halbe Stunde  .00  .30', 0.1, '#1b1b1b', 700], ['Badesee · Parkbühne · Waldrunde', 0.062, '#333', 500], ['Rundfahrt 4,50 €', 0.075, '#8a2a20'], ['Sa, So 11 bis 18 Uhr, 20. März bis Oktober', 0.05, '#333', 500], ['Juni bis August auch Mi bis Fr 13 bis 17', 0.05, '#333', 500], ['Dezember: Nikolauszüge, Fr bis So', 0.05, '#333', 500]]); [x, z] = at(26, 1.7); nameBoard(g, w, x, z, y, 'Wuhlheide'); for (const u of [12, 30, 38]) bench(w, ...at(u, 1.9), y);
  for (const u of [3, 23, 43]) { const [a, b] = at(u, 2.2); w.cyl('#39433d', 0.06, 0.045, 3.4, a, 0, b, 8).box('#39433d', 0.05, 0.05, 0.7, a, 3.35, b + 0.3); }
  g.add(k.mesh(M.stone()), w.mesh(M.plain())); const l = new Skin(...O); for (const u of [3, 23, 43]) { const [a, b] = at(u, 2.2); l.ball('#ffe6b0', 0.14, a, 3.28, b + 0.62, 8); } g.add(l.mesh(M.glow(), false));
}
// ── Badesee: a flat house of 1956 with a glazed look-out for the train dispatcher ──
export const BADE = [9394.5, 6084];
function bade(g) {
  const O = BADE, k = new Skin(...O), gl = new Skin(...O), P = [[9391.9, 6073.5], [9403.2, 6076.6], [9398.3, 6094.1], [9387, 6090.9]], H = 3.5, up = block4(9394.6, 6089.2, 6.4, 5.4, 15); k.house(gl, P, 0, H, { col: '#e6dfca', trim: '#b9ab90', bay: 2.9, ww: 1.5, wh: 1.35, sill: 1.05, rows: 1, frame: GREEN }).band(P, 0, 0.45, 0.06, '#8a8272').band(P, H - 0.25, 0.35, 0.7, '#7a5a44').cap(P, H + 0.1, '#77736a'); k.house(gl, up, H, 6.6, { col: '#e6dfca', trim: null, bay: 1.35, ww: 1.2, wh: 1.45, sill: 1.05, rows: 1, frame: GREEN, bars: [0, 0], pane: '#5d747c' }).band(up, 6.3, 0.3, 0.7, '#7a5a44').cap(up, 6.6, '#77736a');
  const A = P[0], B = P[3]; for (const [a, b] of [[A, B], [P[2], P[1]]]) { on(k, a, b, 9); k.box('#7a5a44', 17, 0.16, 2.6, 0, H - 0.25, 1.4).box('#b3ad9f', 19, 0.18, 3, 0, 0, 1.5); for (const u of [-7.5, -2.5, 2.5, 7.5]) k.box(GREEN, 0.11, 3.2, 0.11, u, 0, 2.4); k.box(GREEN, 1.05, 2.15, 0.08, -2.95, 0.05, 0.04).box('#5d747c', 0.6, 0.7, 0.1, -2.95, 1.3, 0.04).at(); }
  g.add(k.mesh(M.stone()), gl.mesh(M.glass())); hang(g, O, sign('BADESEE', 3.4, 0.42, { color: '#1f3a2c' }), A, B, 9, 3.36, 2.72); hang(g, O, plate(1.3, 0.9, '#f2e9b8', [['Bf Badesee', 0.16, '#1b1b1b', 800], ['Züge nach Wuhlheide', 0.1, '#333', 600], ['und zur Parkbühne', 0.1, '#333', 600], ['Weichen werden von hier gestellt', 0.075, '#333', 500]]), A, B, 15.1, 1.75, 0.03);
  const w = new Skin(...O); nameBoard(g, w, ...w.l(9382.7, 6103), PI / 2 - 0.27, 'Badesee'); bench(w, ...w.l(9384.6, 6106.6), -PI / 2 - 0.27); g.add(w.mesh(M.plain()));
}
// ── Parkbühne: the platform bends with the track ──
export const PBH = [9268, 6320];
function pbh(g) {
  const O = PBH, k = new Skin(...O), w = new Skin(...O), P = [[9285.6, 6300.9], [9284.1, 6299.7], [9277.3, 6308.5], [9272.2, 6314.8], [9266.8, 6321.3], [9262.5, 6326.3], [9257.1, 6332.1], [9251.6, 6337.7], [9254.6, 6339.6], [9258, 6335.1], [9262.7, 6330.7], [9266.7, 6326.4], [9273.8, 6317.9], [9277.2, 6313.7], [9282.7, 6306.3]]; k.cap(P, 0.28, '#a39d8f'); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; k.plain(p, q, 0, 0.28, EDGE).plain(q, p, 0, 0.28, EDGE); });
  const c = w.l(9270.4, 6322.6), y = 0.88; w.at(c[0], 0, c[1], y + PI / 2); for (const u of [-1.9, 1.9]) for (const v of [-0.7, 0.7]) w.box(GREEN, 0.1, 2.4, 0.1, u, 0.2, v); w.box(CREAM, 3.9, 1.7, 0.05, 0, 0.6, -0.72).box(WOOD, 3.4, 0.05, 0.42, 0, 0.7, -0.45).gable(ROOF, 4.7, 0.6, 2.4, 0, 2.6, 0).at(); nameBoard(g, w, ...w.l(9260.6, 6331.4), y + PI / 2, 'Parkbühne'); g.add(k.mesh(M.stone()), w.mesh(M.plain()));
}
// ── Haus Natur und Umwelt: no train stops here on the round, but the house and the platform are there ──
export const HNU = [8889, 6271];
function hnu(g) {
  const O = HNU, k = new Skin(...O), w = new Skin(...O), P = [[8877.8, 6294.1], [8874, 6292.2], [8896.5, 6247.2], [8898.1, 6248], [8891.6, 6260.8], [8894.1, 6262], [8889, 6272.2], [8888.5, 6272]]; k.cap(P, 0.28, '#a39d8f'); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; k.plain(p, q, 0, 0.28, EDGE).plain(q, p, 0, 0.28, EDGE); });
  const R = block4(8891.6, 6272.9, 5.6, 16, 26), gl = new Skin(...O); w.house(gl, R, 0, 2.9, { col: '#7b5536', trim: CREAM, bay: 2.6, ww: 1.1, wh: 1.15, sill: 1, rows: 1, frame: CREAM }).roof(R, 2.9, 2.6, { over: 0.9, col: '#5d6a58', wall: '#7b5536' }); const F = frame(R[3], R[0]), [x, z] = F.to(8, -0.1); nameBoard(g, w, ...w.l(8879.6, 6284.4), 26 * PI / 180 * -1 + PI / 2, 'Haus Natur und Umwelt', 4); void x; void z; g.add(k.mesh(M.stone()), w.mesh(M.plain()), gl.mesh(M.glass()));
}
// ── The engine shed ──
export const BW = [8720, 6250], SHED = [8706.9, 6257.6];
function bw(g) {
  const O = BW, k = new Skin(...O), gl = new Skin(...O), d = new Skin(...O), P = [[8703, 6267.9], [8713.2, 6242.2], [8714.6, 6238.9], [8723, 6242.3], [8722.6, 6243.3], [8741, 6249.6], [8731.4, 6273.8], [8725, 6271.8], [8726.7, 6267.5], [8715.1, 6262.9], [8711.7, 6271.4]], C = '#cfc4a8', D = '#6f4e3a'; k.house(gl, P, 0, 4.9, { col: C, trim: '#a59a80', bay: 4.1, ww: 2, wh: 1.2, sill: 2.6, rows: 1, frame: '#5d6460', bars: [3, 1], sides: (i, l) => (Math.abs(l - 26) < 0.6 ? null : {}) }).band(P, 0, 0.5, 0.08, '#8a8272').band(P, 4.6, 0.4, 0.35, D).cap(P, 4.9, '#6f6b62');
  // gates of the shed towards the turntable and the yard
  for (const [a, b, u] of [[[8731.4, 6273.8], [8741, 6249.6], 7.2], [[8731.4, 6273.8], [8741, 6249.6], 13.4], [[8731.4, 6273.8], [8741, 6249.6], 19.6]]) { on(d, a, b, u); d.box(GREEN, 1.35, 3.1, 0.1, -0.72, 0, 0.08).box(GREEN, 1.35, 3.1, 0.1, 0.72, 0, 0.08).box(CREAM, 0.05, 3.1, 0.12, 0, 0, 0.09).box('#2f2a24', 0.8, 0.5, 0.12, -0.72, 2.2, 0.09).box('#2f2a24', 0.8, 0.5, 0.12, 0.72, 2.2, 0.09).at(); }
  // signal box of 1956: a brick foot, a room of glass
  const T = [[8700, 6246.4], [8697.5, 6253.1], [8689.6, 6250.2], [8692.1, 6243.5]]; k.house(gl, T, 0, 3.4, { col: '#94553e', trim: '#c9b795', n: 1, ww: 1, wh: 1.1, sill: 1.4, rows: 1 }).house(gl, T, 3.4, 6.2, { col: '#e6dfca', trim: null, bay: 1.3, ww: 1.15, wh: 1.5, sill: 0.9, rows: 1, frame: GREEN, bars: [0, 0], pane: '#5d747c' }).band(T, 3.3, 0.25, 0.12, '#c9b795').band(T, 5.95, 0.3, 0.8, D).cap(T, 6.25, '#6f6b62'); hang(g, O, sign('Bw', 0.9, 0.5, { color: '#1b1b1b' }), T[0], T[1], 3.6, 3.62, 0.3);
  // turntable: a round pit with a bridge
  const [tx, tz] = k.l(8743.2, 6267.5); d.cyl('#7b776d', 3.9, 3.9, 0.06, tx, 0.03, tz, 32).cyl('#4b4640', 3.4, 3.4, 0.05, tx, 0.07, tz, 32); d.at(tx, 0, tz, 1.2).box('#5a5f5c', 1.3, 0.16, 7, 0, 0.1, 0).box('#a9a6a0', 0.05, 0.06, 7, -0.3, 0.26, 0).box('#a9a6a0', 0.05, 0.06, 7, 0.3, 0.26, 0).bar('#d8b23a', [0.62, 0.3, 3.2], [1.5, 0.95, 4.6], 0.07).at(); hang(g, O, plate(2.6, 0.7, GREEN, [['Betriebswerk Wuhlheide', 0.26, CREAM, 800], ['Betreten nur mit uns', 0.17, CREAM, 500]]), [8731.4, 6273.8], [8741, 6249.6], 13.4, 4, 0.36);
  g.add(k.mesh(M.stone()), gl.mesh(M.glass()), d.mesh(M.plain()));
}

// ── Along the line: whistle boards, crosses, lanterns ──
export function lineside() {
  const g = new THREE.Group(), k = new Build(), l = new Build(), P = [], X = []; for (const [, s] of CROSSINGS) { const p = ROUND.at(s - 60), q = ROUND.at(s); P.push([p.x - p.dz * 1.7, p.z + p.dx * 1.7, Math.atan2(-p.dx, -p.dz)]); for (const e of [-1, 1]) X.push([q.x + q.dz * 2.6 * e + q.dx * 2.4 * e, q.z - q.dx * 2.6 * e + q.dz * 2.4 * e, Math.atan2(q.dz * e, -q.dx * e), q]); }
  for (const [x, z, y] of P) { k.at(x, 0, z, y).box('#e9e6da', 0.08, 1.9, 0.08, 0, 0, 0).at(); g.add(put(plate(0.5, 0.62, '#1b1b1b', [['P', 0.74, '#f4f1e8', 800]]), x + Math.sin(y) * 0.06, 1.75, z + Math.cos(y) * 0.06, y)); }
  for (const [x, z, y, q] of X) { k.at(x, 0, z, y).box('#e9e6da', 0.08, 2.5, 0.08, 0, 0, -0.05); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.55 + i * 0.367, b = a + 0.367; k.bar(i === 1 ? '#f4f1e8' : '#c0332a', [a, 2.1 + s * a * 0.62, 0.02 + s * 0.01], [b, 2.1 + s * b * 0.62, 0.02 + s * 0.01], 0.13, 0.03); } k.at(q.x, 0, q.z, Math.atan2(q.dx, q.dz)).box('#7a6b58', 0.42, 0.14, 3.4, 0, 0.06, 0).box('#7a6b58', 0.7, 0.14, 3.4, 0.72, 0.06, 0).box('#7a6b58', 0.7, 0.14, 3.4, -0.72, 0.06, 0).at(); }
  g.add(k.mesh(M.plain())); void l; return g;
}
/** The lantern of a set of points: turns when they are thrown. */
export class Lantern { constructor(root, x, z, yaw) { const k = new Build(); k.box('#24272a', 0.5, 0.12, 0.3, 0, 0, 0).box('#24272a', 0.06, 0.5, 0.06, 0, 0.1, 0).box('#24272a', 0.34, 0.36, 0.34, 0, 0.6, 0); const l = new Build(); l.box('#fff4d6', 0.26, 0.1, 0.36, 0, 0.73, 0).box('#fff4d6', 0.1, 0.26, 0.36, 0, 0.65, 0).box('#fff4d6', 0.36, 0.24, 0.1, 0, 0.66, 0); this.g = new THREE.Group(); this.g.add(k.mesh(M.plain()), l.mesh(M.glow(), false)); const h = new Build(); h.box('#24272a', 0.08, 0.9, 0.08, 0, 0, 0).ball('#d8d4c8', 0.13, 0, 0.9, 0, 10); this.lever = new THREE.Group(); this.lever.add(h.mesh(M.plain())); this.lever.position.set(x + Math.cos(yaw) * 0.6, 0.1, z - Math.sin(yaw) * 0.6); this.lever.rotation.set(0, yaw, 0); this.g.position.set(x, 0, z); this.g.rotation.y = yaw; this.yaw = yaw; this.on = 0; this.k = 0; root.add(this.g, this.lever); this.root = root; } update(dt) { this.k += Math.sign(this.on - this.k) * Math.min(Math.abs(this.on - this.k), dt * 2.2); this.g.rotation.y = this.yaw + this.k * PI / 2; this.lever.rotation.z = 0.6 - this.k * 1.2; } drop() { for (const o of [this.g, this.lever]) { o.removeFromParent(); o.traverse(q => q.geometry?.dispose()); } } }

export const HALT_SKIP = [[9394.6, 6089.9, 3.8], [9394.8, 6079.2, 3.7], [9389.7, 6087.5, 3.4], [9399.9, 6081.7, 3.3], [9394.6, 6084.5, 2], [8891.9, 6272.8, 5.2], [8896.7, 6272.4, 2.6], [8694.7, 6248.1, 2.7], [8713.2, 6255, 9.1], [8727.8, 6255.9, 8.3], [8729.4, 6270.4, 2.4]];
export const HALT_MARKS = [
  { n: 'Parkeisenbahn Wuhlheide', x: WUHL[0], z: WUHL[1], yaw: 0, far: 400, near: 26, make: wuhl }, { n: 'Bahnhof Badesee', x: BADE[0], z: BADE[1], yaw: 0, far: 400, near: 26, make: bade }, { n: 'Haltepunkt Parkbühne', x: PBH[0], z: PBH[1], yaw: 0, far: 300, near: 22, make: pbh },
  { n: 'Haus Natur und Umwelt', x: HNU[0], z: HNU[1], yaw: 0, far: 350, near: 24, make: hnu }, { n: 'Betriebswerk der Parkeisenbahn', x: BW[0], z: BW[1], yaw: 0, far: 400, near: 32, make: bw },
];
void TIMES; void RAILS; void TAU; void board; void path; void nearest;
