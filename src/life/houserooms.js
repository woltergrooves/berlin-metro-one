// Berlin Life — life/houserooms: the rooms of roadmap 24, second half. Only walls, things and who stands where; what is said: data/house.js, data/reinhold.js, data/living.js, and House.js, Funeral.js, Living.js.
//   Cellar     the wash house under your house, with Herr Brandt's shelf       Kitchen   Ilse's kitchen table          Hut    Paule's hut, with the measurements of your room
//   Roof       New Year's Eve over Mitte                                       Chapel    Kapelle Vier (invented)       Platform   the U8 at Alexanderplatz in the hour that comes twice
// Every room takes o.spots(room). `at` = places where people of a scene can stand [x, z, yaw].
import { THREE, TalkRoom } from './Talk.js';
import { chair, egon, lamp } from './rooms.js';

const PI = Math.PI, cyl = (k, m, r0, r1, h, x, y, z, g, n = 18) => k.mesh(new THREE.CylinderGeometry(r1, r0, h, n), m, x, y, z, g), text = (k, W, H, f) => k.tex(W, H, f);
/** People of a scene on their places. → the walkers, in the order of the cast */
export const stand = (r, cast) => cast.map((q, i) => { const [x, z, yaw = 0, sit] = r.at[i % r.at.length]; const w = r.person({ x, z, yaw, kind: q.k, seed: q.seed, name: q.name, ...(sit ? { sit: true, seat: sit, watch: false } : {}) }); return w; });

// ── The cellar ──
export class Cellar extends TalkRoom {
  /** o: { pegs: [wood, plastic], krone, box: is the shoebox still there, spots } */
  constructor(o) {
    const W = 8, D = 9, H = 2.6; super({ name: 'The cellar', W, D, H, wall: '#a9a294', floor: '#6d6a64', ceiling: '#8f897c', door: 2.6, where: 'The cellar', src: 'house', reach: 0, light: '#ffe6bc' }); this.o = o; this.spin = 0;
    this.at = [[-1.5, -1.2, 0.4], [-0.5, -1.9, 0.1], [0.5, -1.3, -0.1], [1.4, -2.1, -0.3], [2.1, -0.9, -0.7], [-2.5, -0.1, 0.9], [-2.6, 1.3, 1.3], [2.7, 0.5, -1.2]];
    this.build((k, g) => {
      const pipe = k.c('#8a8f92', 0.4, 0.5), wood = k.c('#7a5a38', 0.8), white = k.c('#e9ecec', 0.35), dark = k.c('#26292c', 0.4, 0.3); for (const z of [-3.2, 0.4, 3.1]) cyl(k, pipe, 0.05, 0.05, W, 0, 2.42, z, g).rotation.z = PI / 2; for (let i = 0; i < 4; i++) cyl(k, pipe, 0.035, 0.035, H, -3.88, H / 2, -3.6 + i * 0.3, g); for (let i = 0; i < 26; i++) k.box(k.c('#8c8474', 0.95), 0.01, 0.09, 0.4, -3.995, 0.4 + (i % 13) * 0.17, -1 + (i * 7 % 11) * 0.42, g);
      // two machines, one of them out of order since 2009
      for (const x of [-0.9, 0.1]) { k.box(white, 0.72, 0.95, 0.68, x, 0.475, -4.05, g); cyl(k, dark, 0.235, 0.235, 0.04, x, 0.5, -3.7, g, 28).rotation.x = PI / 2; k.box(k.c('#c4cacc', 0.4), 0.7, 0.12, 0.02, x, 0.86, -3.7, g); } k.panel(0.4, 0.24, text(k, 400, 240, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#23262a'; x.textAlign = 'center'; x.font = '700 40px Arial'; x.fillText('DEFEKT', w / 2, 90); x.font = '500 28px Georgia'; x.fillText('seit 2009. Brandt', w / 2, 160); }), 0.1, 0.62, -3.68, 0, g); this.block(-1.4, 0.6, -4.5, -3.65);
      // the lines with the washing and the pegs
      for (const z of [0.9, 1.7]) { k.box(k.c('#e8e4d8', 0.8), 6.4, 0.01, 0.01, 0, 2.06, z, g); } const C = ['#7a9aa8', '#d8cfb8', '#a55a4a', '#eef0ee', '#5a6a4a', '#c9a24b']; for (let i = 0; i < 6; i++) if (i < 2 || i > 3) k.box(k.c(C[i], 0.95), 0.58, 0.85 - (i % 3) * 0.14, 0.02, -2.6 + i * 1.02, 1.62 + (i % 3) * 0.07, 1.7, g); const [a, b] = o.pegs || [0, 0]; for (let i = 0; i < a + b; i++) k.box(i < a ? k.c('#c99a5a', 0.8) : k.c('#3f9ad0', 0.4), 0.02, 0.09, 0.03, -1 + i * 0.16, 2.04, 0.9, g); k.box(k.c('#d9d4c6', 1), 0.1, 0.24, 0.02, 1.5, 1.94, 0.9, g);
      // the loudspeaker
      if (o.krone) { k.box(k.c('#f4f6f7', 0.3), 0.16, 0.16, 0.06, 0.9, 2.2, -4.45, g); k.box(k.mat({ color: '#3ac46a' }, true), 0.02, 0.02, 0.01, 0.95, 2.25, -4.415, g); }
      // Herr Brandt's shelf: fuses, jars, the shoebox
      for (const y of [0.4, 0.95, 1.5, 2.0]) k.box(wood, 0.4, 0.04, 2.6, 3.75, y, -2.9, g); for (const z of [-4.18, -1.62]) k.box(wood, 0.4, 2.1, 0.05, 3.75, 1.05, z, g); for (let i = 0; i < 18; i++) cyl(k, k.c(['#b9c4b4', '#c9a86a', '#8f6a4a', '#d9d4c6'][i % 4], 0.25), 0.06, 0.06, 0.16 + (i % 3) * 0.03, 3.72, [0.52, 1.07, 1.62][i % 3], -4 + Math.floor(i / 3) * 0.42, g); this.block(3.45, 4, -4.3, -1.5);
      if (o.box) { k.box(k.c('#c7b48c', 0.95), 0.22, 0.12, 0.34, 3.7, 1.58, -1.95, g); for (let i = 0; i < 8; i++) cyl(k, k.c('#f4f1ea', 0.2), 0.018, 0.018, 0.05, 3.66 + (i % 2) * 0.07, 1.65, -2.07 + Math.floor(i / 2) * 0.08, g, 10); }
      // the bench with meters, a ladder, coal nobody has needed since 1996
      k.box(dark, 0.12, 0.7, 1.7, -3.9, 1.5, 2.9, g); for (let i = 0; i < 5; i++) { k.box(k.c('#3a3f44', 0.4), 0.1, 0.24, 0.2, -3.82, 1.55, 2.25 + i * 0.32, g); k.box(k.mat({ color: '#d9e2c8' }, true), 0.01, 0.07, 0.13, -3.765, 1.6, 2.25 + i * 0.32, g); } for (let i = 0; i < 22; i++) k.mesh(new THREE.DodecahedronGeometry(0.1 + (i % 3) * 0.03), k.c('#1c1b1a', 0.9), 3.5 - (i % 5) * 0.16, 0.08 + Math.floor(i / 8) * 0.12, 3.9 - (i % 7) * 0.15, g); this.block(2.7, 4, 2.9, 4.5); this.door = 0.9;
      lamp(k, g, 0, 2.5, -2, 1.1, '#ffe9bf'); lamp(k, g, 0, 2.5, 2.6, 0.8, '#ffe9bf');
    });
    this.drum = this.kit.mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 5), this.kit.c('#7a9aa8', 0.6), -0.9, 0.5, -3.67, this.group); o.spots(this);
  }
  tick(dt) { this.drum.rotation.z -= dt * (this.talker.on ? (Math.floor(this.t / 6) % 2 ? 22 : 1.6) : 1.2); }
}

// ── Ilse's kitchen ──
export class Kitchen extends TalkRoom {
  constructor(o) {
    const W = 4.6, D = 5.4, H = 2.9; super({ name: 'Kowalski, first floor', W, D, H, wall: '#e2d6b4', floor: '#8a6a4a', ceiling: '#efe9da', door: 1.3, where: 'Frau Kowalski', src: 'house', reach: 0 }); this.at = [[-0.5, -1.35, 0.15, 0.46]];
    this.build((k, g) => {
      const wax = k.tex(256, 256, (x, w) => { x.fillStyle = '#f3eee0'; x.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { x.fillStyle = '#b8483a'; x.fillRect(i * 32, j * 32, 32, 32); } }), green = k.c('#8fa98a', 0.6), cream = k.c('#efe8d2', 0.5), dark = k.c('#2a2d30', 0.4, 0.4); k.box(k.mat({ map: wax, roughness: 0.35 }), 1.35, 0.03, 0.85, -0.3, 0.74, -0.75, g); for (const x of [-0.6, 0.6]) for (const z of [-0.35, 0.35]) k.box(k.c('#7a5a3a'), 0.05, 0.72, 0.05, -0.3 + x, 0.36, -0.75 + z, g); this.block(-1.05, 0.45, -1.25, -0.25); chair(k, g, -0.5, -1.4, 0, '#7a4a3a'); chair(k, g, 0.1, 0.1, PI, '#7a4a3a');
      // cups for two, the thermos flask, a pen, paper, a box for gloves
      for (const x of [-0.75, 0.1]) { cyl(k, k.c('#f7f4ee', 0.2), 0.035, 0.045, 0.06, x, 0.79, -0.62, g); } cyl(k, k.c('#a5352a', 0.35), 0.05, 0.05, 0.26, -0.8, 0.885, -0.92, g); k.box(k.c('#fbf8ee', 1), 0.21, 0.003, 0.3, -0.25, 0.758, -0.62, g); k.box(k.c('#e6dcc0', 0.9), 0.32, 0.06, 0.24, 0.16, 0.785, -0.98, g);
      k.box(cream, 2.1, 0.88, 0.6, -1.2, 0.44, -2.38, g); k.box(k.c('#c9c2ae', 0.4), 2.16, 0.04, 0.64, -1.2, 0.9, -2.38, g); k.box(cream, 2.1, 0.7, 0.34, -1.2, 1.95, -2.5, g); for (let i = 0; i < 4; i++) { k.box(green, 0.48, 0.62, 0.02, -1.98 + i * 0.52, 1.95, -2.32, g); k.box(green, 0.48, 0.74, 0.02, -1.98 + i * 0.52, 0.46, -2.07, g); } k.box(k.c('#f2f0ea', 0.3), 0.6, 0.9, 0.6, 0.5, 0.45, -2.38, g); for (const [x, z] of [[0.36, -2.5], [0.64, -2.5], [0.36, -2.25], [0.64, -2.25]]) cyl(k, dark, 0.09, 0.09, 0.015, x, 0.91, z, g); cyl(k, k.c('#3a5a7a', 0.3), 0.13, 0.13, 0.17, 0.64, 1.0, -2.5, g); this.block(-2.3, 0.85, -2.7, -2.05);
      k.box(k.mat({ color: '#d5e4ec' }, true), 0.04, 1.2, 1.1, W / 2 - 0.03, 1.65, -0.6, g); for (const z of [-1.18, -0.6, -0.02]) k.box(k.c('#f2ede0', 0.6), 0.09, 1.3, 0.06, W / 2 - 0.05, 1.65, z, g); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(k.c(i % 2 ? '#f4efe0' : '#e6dcc4', 1), 0.05, 1.35, 0.09, W / 2 - 0.12, 1.66, -0.6 + s * (0.66 - i * 0.08), g); for (let i = 0; i < 3; i++) { cyl(k, k.c('#b5653a'), 0.07, 0.09, 0.15, W / 2 - 0.2, 1.08, -0.95 + i * 0.35, g); for (let j = 0; j < 5; j++) k.mesh(new THREE.SphereGeometry(0.045, 8, 6), k.c(j % 2 ? '#c4455a' : '#4a7a3a', 0.8), W / 2 - 0.2 + Math.cos(j * 1.3) * 0.05, 1.21 + (j % 2) * 0.06, -0.95 + i * 0.35 + Math.sin(j * 1.3) * 0.05, g); } k.box(k.c('#e6dfcd'), 0.28, 0.04, 1.3, W / 2 - 0.16, 0.99, -0.6, g);
      // an old coloured print, a calendar
      k.panel(0.5, 0.36, text(k, 500, 360, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d9c9a0'); q.addColorStop(1, '#a8906a'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = '#6a563a'; for (let i = 0; i < 9; i++) x.fillRect(12 + i * 54, 120 + (i * 53 % 60), 46, 180); x.fillRect(232, 40, 30, 260); x.fillStyle = '#3a2e20'; x.fillRect(0, 296, w, 64); }), -W / 2 + 0.03, 1.7, -0.4, PI / 2, g); lamp(k, g, -0.3, 2.78, -0.7, 0.4, '#ffe9b8');
    }); o.spots(this);
  }
}

// ── Paule's hut ──
export class Hut extends TalkRoom {
  constructor(o) {
    const W = 5.6, D = 7.2, H = 3; super({ name: 'Pankow, allotments', W, D, H, wall: '#8a6a46', floor: '#6d4f33', ceiling: '#7a5c3c', door: 1.2, where: 'An allotment in Pankow', src: 'house', reach: 0, light: '#ffd79a' }); this.at = [[-0.2, -0.3, 0.3], [0.9, 0.4, -0.4]];
    this.build((k, g) => {
      const w = [k.c('#80603e', 0.9), k.c('#94734c', 0.9)], dark = k.c('#2b2f33'); for (let i = 0; i < 20; i++) for (const s of [-1, 1]) k.box(w[i % 2], 0.03, 2.96, 0.34, s * (W / 2 - 0.015), 1.5, -3.42 + i * 0.36, g); for (let i = 0; i < 16; i++) k.box(w[i % 2], 0.34, 2.96, 0.03, -2.62 + i * 0.35, 1.5, -D / 2 + 0.015, g);
      const roof = k.box(k.c('#6a4e32', 0.9), 2.2, 0.06, 2.6, -1.9, 2.42, -2.4, g); roof.rotation.z = -0.5;   // a sloping piece of roof that need not have been there
      k.box(k.c('#c9b79a', 0.9), 1.4, 0.2, 2, -2, 0.1, -2.4, g); k.box(k.c('#5f7089', 1), 1.42, 0.07, 1.25, -2, 0.22, -2.05, g); k.box(k.c('#fbf9f2', 1), 0.8, 0.12, 0.4, -2, 0.26, -3.15, g); this.block(-2.8, -1.2, -3.6, -1.2);
      k.box(k.mat({ color: '#1e2740' }, true), 1.5, 1.6, 0.04, 0.5, 1.75, -D / 2 + 0.05, g); for (const x of [-0.27, 0.5, 1.27]) k.box(k.c('#e6dfcd', 0.6), 0.07, 1.7, 0.09, x, 1.75, -D / 2 + 0.08, g); for (const y of [0.92, 1.75, 2.58]) k.box(k.c('#e6dfcd', 0.6), 1.62, 0.07, 0.09, 0.5, y, -D / 2 + 0.08, g); k.box(k.c('#8a6340', 0.8), 0.5, 0.04, 0.5, 0.5, 0.36, -3.1, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(k.c('#6b4a2c'), 0.04, 0.35, 0.04, 0.5 + a * 0.2, 0.18, -3.1 + b * 0.2, g);
      k.box(k.c('#8a6340', 0.8), 0.3, 0.04, 1.0, -W / 2 + 0.18, 1.98, 0.2, g); for (let i = 0; i < 6; i++) cyl(k, k.c(['#a5352a', '#c9a24b', '#5a6a4a'][i % 3], 0.4), 0.045, 0.045, 0.12, -W / 2 + 0.18, 2.06, -0.2 + i * 0.15, g); k.box(dark, 0.55, 0.75, 0.5, 2.4, 0.37, -2.6, g); cyl(k, dark, 0.06, 0.06, 2.2, 2.45, 1.85, -2.7, g); k.box(k.mat({ color: '#ff8a3a' }, true), 0.02, 0.14, 0.24, 2.12, 0.3, -2.6, g); this.block(2.1, 2.8, -2.9, -2.3); k.box(k.c('#8a6340', 0.7), 0.95, 0.04, 0.6, 2.2, 0.74, -0.8, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(k.c('#6b4a2c'), 0.05, 0.72, 0.05, 2.2 + a * 0.42, 0.36, -0.8 + b * 0.25, g); this.block(1.7, 2.8, -1.15, -0.45);
      // a blue coat on a hook, the switch behind the door, crates, a naked bulb
      k.box(dark, 0.05, 0.05, 0.1, -W / 2 + 0.07, 1.85, 1.9, g); k.box(k.c('#2f4f8a', 0.95), 0.12, 1.05, 0.5, -W / 2 + 0.12, 1.3, 1.9, g); k.box(k.c('#efe8d6', 0.4), 0.09, 0.09, 0.03, 2.25, 1.35, D / 2 - 0.02, g); for (const [x, z, c] of [[1.75, 0.9, '#b8322a'], [2.3, 1.2, '#2f5c9a'], [1.7, 1.55, '#3f6d3a']]) { k.box(k.c(c, 0.6), 0.42, 0.3, 0.32, x, 0.15, z, g); for (let i = 0; i < 8; i++) cyl(k, k.c('#5a3a1c', 0.15), 0.028, 0.014, 0.24, x - 0.14 + (i % 4) * 0.09, 0.36, z - 0.07 + Math.floor(i / 4) * 0.14, g, 8); } this.block(1.4, 2.8, 0.65, 1.8); k.box(dark, 0.012, 0.4, 0.012, 0, 2.8, -0.4, g); k.box(k.mat({ color: '#ffd68a' }, true), 0.07, 0.1, 0.07, 0, 2.56, -0.4, g);
    }); o.spots(this);
  }
}

// ── The roof ──
export class Roof extends TalkRoom {
  /** o: { cast, midnight(): seconds since twelve or −1, spots } */
  constructor(o) {
    const W = 13, D = 10; super({ name: 'The roof', W, D, H: 30, wall: null, ceiling: null, floor: '#3a3a3c', door: 5, where: 'On the roof', src: 'house', reach: 0, light: '#ffdca8' }); this.o = o; this.at = [[-2.2, -2.6, 0.3], [-0.9, -3.3, 0.1], [0.4, -3.1, -0.1], [1.7, -2.7, -0.3], [-3.3, -1.3, 0.8], [2.8, -1.4, -0.8], [-3.6, 0.4, 1.3], [3.4, 0.2, -1.2], [-2.6, 1.8, 2], [2.4, 1.9, -2], [4.6, -3.1, -0.7], [-4.8, -3, 0.7]];
    const sky = this.kit.tex(2048, 1024, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h * 0.56); q.addColorStop(0, '#05070f'); q.addColorStop(0.75, '#141a2c'); q.addColorStop(1, '#3a3240'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 180; i++) { x.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.12})`; x.fillRect((i * 211) % w, (i * 97) % (h * 0.42), 2, 2); } for (let L = 0; L < 3; L++) for (let X = 0, i = 0; X < w; i++) { const b = 26 + (i * 37 % 5) * 13, t = 40 - L * 6 + (i * 53 % 7) * 9 - L * 10, y = h * (0.5 + L * 0.018) - t * 0.6; x.fillStyle = ['#1c2030', '#141724', '#0c0e16'][L]; x.fillRect(X, y, b, h); for (let k = 0; k < b / 9; k++) for (let j = 0; j < 7; j++) if ((i * 7 + k * 5 + j * 11 + L) % 6 === 0) { x.fillStyle = (k + j) % 3 ? '#e9b86a' : '#f6dca0'; x.fillRect(X + 3 + k * 9, y + 5 + j * 9, 4, 5); } X += b + (i % 3); }
      const fx = w * 0.27; x.fillStyle = '#8f98a6'; x.fillRect(fx - 4, h * 0.27, 8, h * 0.24); x.fillStyle = '#b9c0ca'; x.beginPath(); x.arc(fx, h * 0.305, 17, 0, 7); x.fill(); x.fillStyle = '#ff4a3a'; x.fillRect(fx - 2, h * 0.2, 4, h * 0.075); for (let i = 0; i < 6; i++) { x.fillStyle = '#ffe9b0'; x.fillRect(fx - 14 + i * 5, h * 0.305, 3, 3); } });
    const dome = this.kit.mesh(new THREE.SphereGeometry(44, 40, 24), this.kit.mat({ map: sky, side: THREE.BackSide, fog: false, depthWrite: false }, true), 0, 1.6, 0, this.group); dome.renderOrder = -5; dome.frustumCulled = false;
    this.build((k, g) => {
      const par = k.c('#6a5a4c', 0.95), tin = k.c('#4a4f54', 0.5, 0.5); for (const [w, d, x, z] of [[W, 0.35, 0, -D / 2], [0.35, D, -W / 2, 0], [0.35, D, W / 2, 0]]) { k.box(par, w, 1.0, d, x, 0.5, z, g); k.box(tin, w + 0.08, 0.05, d + 0.12, x, 1.02, z, g); } k.box(par, 9.8, 1.0, 0.35, -1.6, 0.5, D / 2, g); for (const [x, z, h] of [[-5.2, -3.9, 2.1], [4.6, -4.2, 1.8], [5.4, 2.4, 2.4]]) { k.box(k.c('#7a4a3a', 0.95), 0.8, h, 0.8, x, h / 2, z, g); for (const s of [-0.2, 0.2]) cyl(k, k.c('#b5653a'), 0.11, 0.09, 0.35, x + s, h + 0.17, z, g); this.block(x - 0.5, x + 0.5, z - 0.5, z + 0.5); } k.box(tin, 1.1, 0.08, 0.9, 5, 0.5, 4.2, g);
      // the bucket, the candle, crates to sit on, a chain of lamps
      cyl(k, tin, 0.16, 0.2, 0.34, 0, 0.17, -0.5, g); cyl(k, k.mat({ color: '#2c4a5a' }, true), 0.185, 0.185, 0.01, 0, 0.3, -0.5, g); k.box(k.c('#8a6340'), 0.5, 0.4, 0.4, 0.75, 0.2, -0.5, g); cyl(k, k.c('#f4ecd2', 0.6), 0.035, 0.035, 0.12, 0.75, 0.46, -0.5, g); k.mesh(new THREE.ConeGeometry(0.018, 0.06, 8), k.mat({ color: '#ffd77a' }, true), 0.75, 0.55, -0.5, g); this.block(-0.25, 1.05, -0.8, -0.2); for (let i = 0; i < 26; i++) { const t = i / 25, x = -5.6 + t * 11.2; k.mesh(new THREE.SphereGeometry(0.045, 8, 6), k.mat({ color: ['#ffd27a', '#ff9a5a', '#ffe9b0'][i % 3] }, true), x, 2.5 - Math.sin(t * PI * 3) ** 2 * 0.35, -4.2 + Math.sin(t * PI) * 0.5, g); }
    });
    this.bursts = Array.from({ length: 9 }, (_, i) => { const n = 70, p = new Float32Array(n * 3), v = []; for (let j = 0; j < n; j++) { const a = j * 2.39996, y = 1 - 2 * (j + 0.5) / n, r = Math.sqrt(1 - y * y); v.push([Math.cos(a) * r, y, Math.sin(a) * r]); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.kit.geos.push(q); const m = new THREE.PointsMaterial({ color: ['#ff6a5a', '#ffd25a', '#7ad0ff', '#c98aff', '#8affa0', '#ffffff'][i % 6], size: 0.34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); m.userData.outdoor = true; this.kit.mats.push(m); const o2 = new THREE.Points(q, m); o2.frustumCulled = false; this.group.add(o2); return { q, m, v, t: -i * 0.8, i, n: 0 }; }); o.spots(this);
  }
  tick(dt) { const on = this.o.midnight() >= 0; for (const b of this.bursts) { b.t += dt * (on ? 1 : 0.22); if (b.t > 2.3) { b.t = 0; b.n++; } const s = Math.max(0, b.t), a = (b.i * 2.1 + b.n * 1.3) % (PI * 2), R = 27, X = Math.sin(a) * R, Z = -Math.cos(a) * R, Y = 11 + ((b.i * 5 + b.n * 3) % 7) * 1.5, r = 6 * (1 - Math.exp(-s * 1.7)), P = b.q.attributes.position.array; b.v.forEach((v, j) => { P[j * 3] = X + v[0] * r; P[j * 3 + 1] = Y + v[1] * r - s * s * 0.7; P[j * 3 + 2] = Z + v[2] * r; }); b.q.attributes.position.needsUpdate = true; b.m.opacity = b.t < 0 || !on && b.i > 2 ? 0 : Math.max(0, 1 - s / 2.2); } }
}

// ── Kapelle Vier ──
export class Chapel extends TalkRoom {
  /** o: { crowd: how many, spots } */
  constructor(o) {
    const W = 10, D = 17, H = 5.6; super({ name: 'Kapelle Vier', W, D, H, wall: '#a86a4c', floor: '#7f7a70', ceiling: '#6a4e36', door: 0, where: 'Kapelle Vier', src: 'house', reach: 0, light: '#ffe6c0' }); this.o = o; this.fog = 0; this.open = false;
    this.build((k, g) => {
      const mortar = k.c('#c9a88a', 0.95), wood = k.c('#4a3524', 0.7), seat = k.c('#7a5638', 0.7); for (let i = 0; i < 15; i++) for (const s of [-1, 1]) k.box(mortar, 0.012, 0.015, D, s * (W / 2 - 0.004), 0.36 * (i + 1), 0, g); for (let i = 0; i < 5; i++) { const z = -6.4 + i * 3.2; k.box(wood, W, 0.24, 0.2, 0, 4.9, z, g); for (const s of [-1, 1]) { const b = k.box(wood, 0.16, 1.5, 0.16, s * 4.3, 4.35, z, g); b.rotation.z = s * -0.75; } }
      // tall windows on the left, a radiator on the right, a round one at the front
      for (let i = 0; i < 3; i++) { const z = -4.6 + i * 3.6; k.box(k.mat({ color: '#dfe6e2' }, true), 0.03, 2.6, 1.1, -W / 2 + 0.03, 2.6, z, g); for (const q of [-0.55, 0, 0.55]) k.box(k.c('#3a3f42'), 0.07, 2.7, 0.05, -W / 2 + 0.05, 2.6, z + q, g); for (let j = 0; j < 5; j++) k.box(k.c('#3a3f42'), 0.07, 0.04, 1.15, -W / 2 + 0.05, 1.3 + j * 0.65, z, g); k.box(k.c('#8f877a'), 0.36, 0.06, 1.3, -W / 2 + 0.18, 1.22, z, g); } for (let i = 0; i < 11; i++) k.box(k.c('#d8d2c2', 0.4), 0.1, 0.62, 0.07, W / 2 - 0.12, 0.45, -5.2 + i * 0.1, g); cyl(k, k.mat({ color: '#e9dcb4' }, true), 0.75, 0.75, 0.04, 0, 3.9, -D / 2 + 0.05, g, 32).rotation.x = PI / 2;
      // sixty chairs
      for (let r = 0; r < 7; r++) for (let i = 0; i < 8; i++) { const x = (i < 4 ? -4.1 + i * 0.8 : 1.7 + (i - 4) * 0.8), z = -2.3 + r * 1.05; k.box(seat, 0.44, 0.04, 0.42, x, 0.45, z, g); k.box(seat, 0.44, 0.46, 0.03, x, 0.72, z + 0.21, g); k.box(wood, 0.4, 0.44, 0.03, x, 0.22, z + 0.18, g); k.box(wood, 0.4, 0.44, 0.03, x, 0.22, z - 0.18, g); } this.block(-4.4, -1.35, -2.6, 4.3); this.block(1.35, 4.4, -2.6, 4.3);
      // the table with the cake, at the back
      k.box(k.c('#f4f1ea', 0.9), 3.2, 0.06, 0.85, -3, 0.75, 6.6, g); k.box(k.c('#e6e0d2', 0.95), 3.2, 0.5, 0.86, -3, 0.5, 6.6, g); for (let i = 0; i < 20; i++) cyl(k, k.c('#ffffff', 0.25), 0.03, 0.04, 0.06, -4.4 + (i % 10) * 0.15, 0.81, 6.4 + Math.floor(i / 10) * 0.14, g, 10); for (const x of [-2.6, -2.0]) k.box(k.c('#d9a25a', 0.9), 0.42, 0.09, 0.3, x, 0.83, 6.6, g); cyl(k, k.c('#8d9296', 0.3, 0.6), 0.12, 0.12, 0.36, -1.65, 0.96, 6.6, g); this.block(-4.7, -1.35, 6.1, 7.1);
      // wreaths
      for (const [x, z, c] of [[-1.9, -7.6, '#2f5a34'], [2, -7.6, '#3b6b3a']]) { k.mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 28), k.c(c, 0.9), x, 0.85, z, g).rotation.x = -0.25; for (let i = 0; i < 9; i++) k.mesh(new THREE.SphereGeometry(0.05, 8, 6), k.c(i % 2 ? '#f4ecdf' : '#c4455a', 0.8), x + Math.cos(i * 0.7) * 0.42, 0.85 + Math.sin(i * 0.7) * 0.42, z + 0.13, g); } k.panel(0.9, 0.16, text(k, 900, 160, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#23262a'; x.textAlign = 'center'; x.font = '700 92px Georgia'; x.fillText('R. SOMER', w / 2, 112); x.strokeStyle = '#b3261e'; x.lineWidth = 7; x.beginPath(); x.moveTo(w / 2 + 38, 40); x.lineTo(w / 2 + 38, 128); x.stroke(); x.fillStyle = '#b3261e'; x.font = '700 44px Georgia'; x.fillText('M', w / 2 + 38, 38); }), -1.9, 0.42, -7.4, 0, g);
      for (const x of [-2.4, 2.4]) lamp(k, g, x, 4.7, -1, 0.5, '#ffe9bf'); lamp(k, g, 0, 4.7, -5.4, 0.8, '#ffe9bf'); for (const z of [-0.5, 0.5]) for (const x of [-0.7, 0.7]) k.box(wood, 0.07, 0.62, 0.07, x, 0.31, -5.8 + z * 0.6, g); this.block(-1.15, 1.15, -6.4, -5.2);
    });
    // the coffin: its lid is off until it begins, its bottom has a lever
    const k = this.kit, c = (this.box = new THREE.Group()), m = k.c('#5a3a22', 0.4), br = k.c('#c9a24b', 0.3, 0.9); for (const s of [-1, 1]) { k.box(m, 2.0, 0.5, 0.05, 0, 0.25, s * 0.33, c); k.box(m, 0.05, 0.5, 0.66, s * 1.0, 0.25, 0, c); for (const x of [-0.55, 0.55]) k.box(br, 0.26, 0.04, 0.05, x, 0.28, s * 0.38, c); } k.box(m, 2.0, 0.04, 0.66, 0, 0.02, 0, c); for (let i = 0; i < 10; i++) k.box(k.c(['#6b7f9a', '#8a5a4a', '#5f7a5a', '#9a8a5a', '#55575a'][i % 5], 0.8), 0.09, 0.32, 0.26, -0.6 + i * 0.13, 0.2, 0, c); k.box(br, 0.05, 0.05, 0.16, 1.03, 0.1, 0.2, c); k.bake(c); c.position.set(0, 0.63, -5.8); this.group.add(c); this.lid = k.box(m, 2.08, 0.07, 0.78, 0, 0.72, -7.1, this.group); this.lid.rotation.x = 1.25;
    this.egon = egon(this.kit, this.group, 4.2, -4.0); this.mist = Array.from({ length: 5 }, (_, i) => { const t = this.kit.tex(256, 256, x => { for (let j = 0; j < 46; j++) { const X = (j * 71) % 256, Y = (j * 113) % 256, r = 24 + (j % 5) * 11, q = x.createRadialGradient(X, Y, 2, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); } }); t.repeat.set(2, 3); const q = this.kit.mat({ map: t, transparent: true, opacity: 0, depthWrite: false }, true), o2 = this.kit.mesh(new THREE.PlaneGeometry(W - 0.1, D - 0.1), q, 0, 0.12 + i * 0.12, 0, this.group); o2.rotation.x = -PI / 2; o2.visible = false; return { o: o2, q, t }; });
    const S = []; for (let i = 0; i < o.crowd; i++) { const r = 2 + Math.floor(i / 8), s = (i * 5) % 8; S.push([s < 4 ? -4.1 + s * 0.8 : 1.7 + (s - 4) * 0.8, 0, -2.3 + r * 1.05, PI, 'sit', 300 + i * 13]); } this.crowd(S); o.spots(this);
  }
  /** A seat in the first two rows: n = 0 … 15 */
  seat(n) { const i = n % 8, r = Math.floor(n / 8); return { x: i < 4 ? -4.1 + i * 0.8 : 1.7 + (i - 4) * 0.8, z: -2.3 + r * 1.05, yaw: PI, sit: true, seat: 0.45, watch: false }; }
  window() { this.egon.position.set(-4.2, 0, -4.6); this.egon.rotation.y = PI / 2; }
  lidOn() { this.lid.position.set(0, 1.17, -5.8); this.lid.rotation.x = 0; }
  fallOpen() { this.fall = 0; }
  /** While everybody waits for somebody to carry Egon, the yellow button is yours again. */
  focus(x, z, yaw) { return this.stage === 'move' ? Object.getPrototypeOf(TalkRoom.prototype).focus.call(this, x, z, yaw) : super.focus(x, z, yaw); }
  tick(dt) { for (const [i, m] of this.mist.entries()) { m.o.visible = this.fog > 0.01; if (m.o.visible) { m.q.opacity = this.fog * (0.5 - i * 0.07); m.t.offset.set(Math.sin(this.t * 0.06 + i) * 0.4, this.t * 0.012 * (i % 2 ? 1 : -1)); } } if (this.smoke) this.fog = Math.min(1, this.fog + dt * 0.25); if (this.fall !== undefined && this.fall < 1) { this.fall = Math.min(1, this.fall + dt * 0.5); this.box.position.y = 0.63 + Math.sin(this.fall * PI) * 0.7; } }
}

// ── The platform ──
export class Platform extends TalkRoom {
  /** o: { cast, minute(): what the clocks show, spots } */
  constructor(o) {
    const W = 9, D = 26, H = 4; super({ name: 'Alexanderplatz, U8', W, D, H, wall: '#5f8f96', floor: '#8a8780', ceiling: '#c9c6bc', door: 2.6, where: 'Alexanderplatz, U8', src: 'house', reach: 4.5, light: '#f4f2e6' }); this.o = o; this.at = [[2.6, 7.2, -1.9], [0.4, 5.4, 1.2], [3.1, 3.2, -1.7], [0.2, 0.6, 1.4], [3.2, -1.6, -1.6], [2.0, -4.2, 0.3], [0.1, -6.6, 1.3], [3, -9.4, -1.2]];
    this.build((k, g) => {
      const tile = k.c('#4f8088', 0.25), line = k.c('#3a656c', 0.3), steel = k.c('#6f7f86', 0.4, 0.4), yel = k.c('#f0c419', 0.4), dark = k.c('#1c2024', 0.6), glass = k.mat({ color: '#fff3cf' }, true); for (let i = 0; i < 22; i++) k.box(i % 2 ? tile : line, 0.02, 3.6, 0.04, W / 2 - 0.01, 1.8, -12.6 + i * 1.2, g); for (let i = 0; i < 6; i++) { cyl(k, steel, 0.17, 0.17, H, 2.1, H / 2, -11 + i * 4.4, g); this.block(1.9, 2.3, -11.2 + i * 4.4, -10.8 + i * 4.4); } k.box(k.c('#e9e5d8', 0.8), 0.14, 0.012, D, -0.75, 0.007, 0, g);
      // the train, with its doors open, and nobody in it but the light
      k.box(yel, 2.6, 0.95, D - 0.4, -2.5, 0.42, 0, g); k.box(yel, 2.6, 0.5, D - 0.4, -2.5, 2.9, 0, g); k.box(dark, 2.62, 0.16, D - 0.4, -2.5, 0.92, 0, g); for (let i = 0; i < 8; i++) { const z = -11.6 + i * 3.3; k.box(glass, 0.03, 1.4, 1.65, -1.22, 1.85, z, g); k.box(yel, 0.05, 2.5, 0.12, -1.21, 1.75, z - 0.9, g); k.box(yel, 0.05, 2.5, 0.12, -1.21, 1.75, z + 0.9, g); k.box(k.mat({ color: '#f7ecd0' }, true), 0.02, 1.95, 1.25, -1.26, 1.95, z + 1.62, g); k.box(k.c('#c9ccd0', 0.3, 0.6), 0.07, 1.95, 0.05, -1.2, 1.95, z + 1.02, g); } this.block(-4.5, -1.15, -D / 2, D / 2);
      const sign = k.tex(1024, 200, (x, w, h) => { x.fillStyle = '#1b4b9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 104px "Helvetica Neue", Arial'; x.fillText('Alexanderplatz', w / 2, 136); }); for (const z of [-8, 0, 8]) k.panel(3, 0.58, sign, W / 2 - 0.04, 2.3, z, -PI / 2, g); for (let i = 0; i < 7; i++) lamp(k, g, 1.6, 3.85, -11 + i * 3.7, 1.2, '#f7f8ee'); k.box(k.c('#7a5a36', 0.8), 0.42, 0.06, 2.0, 3.9, 0.45, -5.5, g); this.block(3.6, 4.4, -6.6, -4.4); k.box(k.c('#8a6340'), 0.5, 0.34, 0.4, 0.4, 0.17, 6.2, g);
    });
    const c = (this.cv = document.createElement('canvas')); c.width = c.height = 256; this.tx = new THREE.CanvasTexture(c); this.tx.colorSpace = THREE.SRGBColorSpace; this.face(-1); for (const [z, yaw] of [[-2, 0], [-2.12, PI], [6, 0], [5.88, PI]]) this.kit.panel(0.62, 0.62, this.tx, 1, 3.05, z, yaw, this.group, true); o.spots(this);
  }
  face(m) { if (this.m === m) return; this.m = m; const x = this.cv.getContext('2d'), v = Math.max(0, m); x.fillStyle = '#f7f6ee'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#16181a'; for (let i = 0; i < 12; i++) { x.lineWidth = i % 3 ? 6 : 12; const a = i * PI / 6; x.beginPath(); x.moveTo(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); x.lineTo(128 + Math.sin(a) * 118, 128 - Math.cos(a) * 118); x.stroke(); } for (const [a, r, w] of [[(v / 60) % 12 * PI / 6, 62, 14], [v % 60 * PI / 30, 96, 9]]) { x.lineWidth = w; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * r, 128 - Math.cos(a) * r); x.stroke(); } this.tx.needsUpdate = true; }
  tick(dt) { this.face(Math.floor(this.o.minute())); this.o.tick?.(dt); }
}
