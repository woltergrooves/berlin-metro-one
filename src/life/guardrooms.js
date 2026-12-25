// Berlin Life — life/guardrooms: Waffen Wuttke and the office for weapon licences from inside (roadmap 24b). What is said there comes from Guard.js (`o.spots`).
import { THREE, TalkRoom } from './Talk.js';
import { lamp } from './rooms.js';
import { goods, GOODS } from '../street/RoomKit.js';

const PI = Math.PI;
/** A narrow old shop: a counter with a glass case, rods, umbrellas and a deer that has seen everything. */
export class ArmsShop extends TalkRoom {
  constructor(o) {
    super({ name: 'Waffen Wuttke', W: 7.4, D: 8.6, H: 3.3, wall: '#5f6a52', floor: '#6d5138', ceiling: '#ded6c2', door: -1.6, where: 'Waffen Wuttke', src: 'guard' }); this.goods = o.goods; const wood = '#5a3d26';
    this.build((k, g) => {
      const W = k.c(wood, 0.55), light = k.c('#8a6340', 0.6), brass = k.c('#b8923e', 0.35, 0.8), dark = k.c('#23211e', 0.7), glass = k.mat({ color: '#dfeeea', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false });
      for (const s of [-1, 1]) k.box(W, 0.05, 1.05, 8.6, s * 3.66, 0.52, 0, g); k.box(W, 7.4, 1.05, 0.05, 0, 0.52, -4.26, g); for (let i = 0; i < 12; i++) k.box(k.c('#54402c', 0.8), 7.4, 0.012, 0.02, 0, 0.007, -4 + i * 0.72, g);
      // the counter, half of it glass
      k.box(W, 4.6, 0.5, 0.75, 0.4, 0.25, -1.7, g); k.box(glass, 4.5, 0.42, 0.7, 0.4, 0.72, -1.7, g).userData.keep = true; k.box(light, 4.7, 0.045, 0.82, 0.4, 0.52, -1.7, g); k.box(glass, 4.6, 0.02, 0.78, 0.4, 0.94, -1.7, g).userData.keep = true; for (const x of [-1.9, 0.4, 2.7]) for (const z of [-2.06, -1.34]) k.box(brass, 0.025, 0.44, 0.025, x, 0.73, z, g);
      // shelves with boxes behind him, rods and umbrellas at the sides
      for (let y = 0; y < 4; y++) { k.box(W, 5.6, 0.04, 0.3, 0.4, 1.25 + y * 0.45, -4.12, g); for (let i = 0; i < 13; i++) if ((i * 7 + y * 3) % 5) k.box(k.c(['#7a2f28', '#c8a44a', '#3f5a48', '#d8cfb8', '#2f4460'][(i + y * 2) % 5], 0.8), 0.32, 0.17 + ((i + y) % 3) * 0.06, 0.22, -2.1 + i * 0.41, 1.36 + y * 0.45 + ((i + y) % 3) * 0.03, -4.12, g); }
      for (let i = 0; i < 9; i++) { const r = k.mesh(new THREE.CylinderGeometry(0.005, 0.013, 2.3, 6), k.c(['#2a2d30', '#7a4a24', '#3c5a48'][i % 3], 0.4), -3.55, 1.25, -2.4 + i * 0.22, g); r.rotation.z = -0.05; } for (let i = 0; i < 8; i++) { const u = k.mesh(new THREE.ConeGeometry(0.045, 0.7, 10), k.c(['#1f2328', '#7a2430', '#24405f', '#2f5238'][i % 4], 0.9), 3.35 + (i % 2) * 0.12, 0.62, 1.4 + i * 0.13, g); u.rotation.x = PI; k.mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12, PI), k.c('#8a5a34', 0.5), 3.35 + (i % 2) * 0.12, 1.1, 1.4 + i * 0.13, g); } k.mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.5, 18, 1, true), brass, 3.4, 0.26, 1.85, g);
      // the deer
      const fur = k.c('#7d5638', 0.95), head = k.mesh(new THREE.SphereGeometry(0.17, 16, 12), fur, 0.4, 2.98, -3.95, g); head.scale.set(0.85, 1, 1.2); const snout = k.mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.3, 14), fur, 0.4, 2.9, -3.7, g); snout.rotation.x = PI / 2 + 0.25; k.mesh(new THREE.SphereGeometry(0.045, 10, 8), dark, 0.4, 2.87, -3.54, g); for (const s of [-1, 1]) { k.mesh(new THREE.SphereGeometry(0.02, 8, 6), dark, 0.4 + s * 0.11, 3.0, -3.78, g); const ear = k.mesh(new THREE.ConeGeometry(0.05, 0.18, 8), fur, 0.4 + s * 0.2, 3.07, -3.98, g); ear.rotation.z = -s * 1.1; for (const [a, l, x, y] of [[0.5, 0.34, 0.13, 3.18], [-0.15, 0.2, 0.2, 3.24], [1.1, 0.18, 0.24, 3.18]]) { const q = k.mesh(new THREE.CylinderGeometry(0.008, 0.015, l, 6), k.c('#cdb892', 0.7), 0.4 + s * x, y, -3.98, g); q.rotation.z = -s * a; } } k.box(W, 0.5, 0.62, 0.05, 0.4, 2.92, -4.2, g);
      k.panel(1.5, 0.95, k.tex(900, 570, (x, w, h) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2118'; x.textAlign = 'center'; x.font = '800 62px Georgia'; x.fillText('Schläger verkauft: 406', w / 2, 150); x.fillText('Bälle verkauft: 3', w / 2, 250); x.font = 'italic 500 40px Georgia'; x.fillText('Stand: dieses Jahr', w / 2, 350); x.fillText('Bitte denken Sie darüber nach.', w / 2, 440); }), 3.64, 1.9, -0.6, -PI / 2, g); lamp(k, g, 0.4, 3.2, -1.6, 1.6, '#ffe2b0'); lamp(k, g, -0.6, 3.2, 1.8, 1.6, '#ffe2b0');
    });
    this.block(-2, 2.8, -2.15, -1.25); this.block(-3.7, -3.4, -2.6, -0.4); this.block(3.05, 3.7, 1.2, 2.6); this.keeper = this.person({ x: 0.6, z: -2.9, yaw: 0, kind: 'm_old', seed: 8801, name: 'Herr Wuttke' }); this.n = 0; o.spots(this);
  }
  entry() { return [-1.6, 3.2, -0.35]; }
  /** One of his things on the glass. */
  good(id, label, fn) { const x = -1.45 + this.n++ * 0.92, g = new THREE.Group(), flat = id === 'schlaeger' || id === 'stock' || id === 'knall'; if (GOODS[id]) { const m = goods(this.kit, id); if (flat) { m.rotation.z = PI / 2; m.position.set(id === 'schlaeger' ? 0.4 : id === 'stock' ? 0.26 : 0.05, 0.035, 0); if (id === 'knall') m.rotation.set(-PI / 2, 0, PI / 2); } g.add(m); } else for (let i = 0; i < 6; i++) this.kit.mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.045, 10), this.kit.c('#c9a24b', 0.3, 0.8), -0.06 + i * 0.024, 0.024, 0, g); g.position.set(x, 0.96, -1.6); this.group.add(g); this.spot(x, 1.02, -1.6, label, fn, 1.9, g); }
}
/** Two desks, a number machine that gives out only one number, ducks. */
export class Licences extends TalkRoom {
  constructor(o) {
    super({ name: 'Waffenbehörde', W: 6.6, D: 7.4, H: 3.1, wall: '#d5dadb', floor: '#7f8a8c', ceiling: '#eef0ee', door: 1.6, where: 'Waffenbehörde', src: 'guard' });
    this.build((k, g) => {
      const desk = k.c('#b9a98c', 0.6), steel = k.c('#9aa1a5', 0.35, 0.7), dark = k.c('#24282c', 0.6), file = ['#6a7f8f', '#8f6a5a', '#7a8a6a'];
      k.box(desk, 2.3, 0.05, 0.9, -0.6, 0.75, -1.2, g); for (const s of [-1, 1]) k.box(desk, 0.05, 0.74, 0.85, -0.6 + s * 1.1, 0.37, -1.2, g); k.box(desk, 2.2, 0.5, 0.03, -0.6, 0.48, -0.82, g); k.box(dark, 0.52, 0.33, 0.03, -1.2, 1.02, -1.35, g); k.box(dark, 0.06, 0.12, 0.06, -1.2, 0.83, -1.35, g); k.box(k.c('#fbfaf5'), 0.22, 0.012, 0.3, -0.5, 0.782, -1.1, g); k.box(k.c('#c8321f', 0.5), 0.07, 0.08, 0.07, 0.1, 0.82, -1.2, g);
      for (let i = 0; i < 3; i++) { k.box(steel, 0.9, 2.1, 0.45, -2.6 + i * 0.95, 1.05, -3.42, g); for (let y = 0; y < 4; y++) for (let j = 0; j < 8; j++) k.box(k.c(file[(i + y + j) % 3], 0.8), 0.085, 0.36, 0.05, -2.96 + i * 0.95 + j * 0.1, 0.38 + y * 0.5, -3.18, g); } for (let i = 0; i < 3; i++) { k.box(k.c('#4a6a7a', 0.8), 0.48, 0.05, 0.46, -2.75, 0.45, 0.6 + i * 0.62, g); k.box(k.c('#4a6a7a', 0.8), 0.05, 0.45, 0.46, -3.0, 0.72, 0.6 + i * 0.62, g); k.box(steel, 0.05, 0.44, 0.4, -2.75, 0.22, 0.6 + i * 0.62, g); }
      k.panel(1.05, 1.35, k.tex(700, 900, (x, w, h) => { x.fillStyle = '#f7f4e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#7fb0c8'; x.fillRect(30, 30, w - 60, 430); x.fillStyle = '#4f8a9a'; x.fillRect(30, 330, w - 60, 130); for (const [a, b, s] of [[190, 330, 1], [330, 352, 0.8], [470, 338, 0.9]]) { x.fillStyle = '#7a5236'; x.beginPath(); x.ellipse(a, b, 58 * s, 26 * s, 0, 0, 7); x.fill(); x.fillStyle = '#1f6b4a'; x.beginPath(); x.arc(a + 50 * s, b - 32 * s, 19 * s, 0, 7); x.fill(); x.fillStyle = '#e0b030'; x.fillRect(a + 66 * s, b - 34 * s, 22 * s, 8 * s); } x.fillStyle = '#17191c'; x.font = '700 52px Arial'; x.fillText('Enten 2026', 40, 530); x.font = '500 30px Arial'; for (let i = 0; i < 28; i++) x.fillText(String(i + 1), 52 + (i % 7) * 88, 600 + (i / 7 | 0) * 70); }), 3.26, 1.75, -1.2, -PI / 2, g); k.panel(1.3, 0.9, k.tex(910, 630, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8321f'; x.fillRect(0, 0, w, 120); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 62px Arial'; x.fillText('WAFFENVERBOTSZONEN', w / 2, 82, w - 40); x.fillStyle = '#17191c'; x.font = '700 44px Arial'; ['Görlitzer Park', 'Kottbusser Tor', 'Leopoldplatz', 'Bahnen, Busse, Bahnhöfe'].forEach((t, i) => x.fillText(t, w / 2, 220 + i * 95)); }), -3.26, 1.7, -0.9, PI / 2, g); lamp(k, g, -0.6, 3, -0.4, 1.6, '#f4f7ff'); lamp(k, g, 0.6, 3, 2, 1.6, '#f4f7ff');
    });
    this.block(-1.8, 0.6, -1.7, -0.72); this.block(-3.1, -2.5, 0.3, 2.2); this.block(-3.3, 0, -3.7, -3.1); this.sign = [-3.1, -0.9]; this.clerk = this.person({ x: -0.6, z: -2.0, yaw: 0, kind: 'f_office', seed: 8811, name: 'Frau Dressler' }); o.spots(this);
  }
}
