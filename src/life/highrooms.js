// Berlin Life — life/highrooms: the Lotsenstelle and the growers' club from inside (25 Dec 2026). Only walls, things and light; what happens is in Habits.js (`o.spots(room)`).
import { THREE, TalkRoom } from './Talk.js';
import { chair, lamp } from './rooms.js';

const PI = Math.PI, cyl = (k, m, r, h, x, y, z, g, n = 18) => k.mesh(new THREE.CylinderGeometry(r, r, h, n), m, x, y, z, g);
const paper = (k, g, w, h, x, y, z, yaw, lines, bg, ink, big = 1) => k.panel(w, h, k.tex(720, Math.round(720 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = ink; c.textAlign = 'center'; const s = H / (lines.length + 0.7); lines.forEach((t, i) => { let p = s * (i ? 0.5 : 0.66 * big); do { c.font = `${i ? 600 : 800} ${p}px Arial`; p -= 3; } while (c.measureText(t).width > W - 50 && p > 14); c.fillText(t, W / 2, s * (i + 1)); }); }), x, y, z, yaw, g);
/** A leaf plant in a pot. */
const plant = (k, g, x, z, h = 0.9, n = 14, col = '#3f7a3a') => { cyl(k, k.c('#2a2d2f', 0.8), 0.17, 0.3, x, 0.15, z, g, 16); cyl(k, k.c('#6a7a3a', 0.8), 0.012, h, x, 0.3 + h / 2, z, g, 6); for (let i = 0; i < n; i++) { const a = i * 2.4, y = 0.36 + h * (i + 1) / n, w = 0.3 * (1.15 - i / n); for (const t of [-0.5, 0, 0.5]) { const l = k.box(k.c(i % 2 ? col : '#33682f', 0.75), w, 0.006, 0.035, x + Math.cos(a + t) * w / 2, y, z - Math.sin(a + t) * w / 2, g); l.rotation.set(0, a + t, -0.25); } } };

export class Lotse extends TalkRoom {
  constructor(o) {
    const W = 10, D = 9, H = 3.3; super({ name: 'Lotsenstelle', W, D, H, wall: '#e9e2d0', floor: '#a9835a', ceiling: '#f6f3ea', door: 0.6, where: 'Lotsenstelle', src: 'help' });
    this.build((k, g) => {
      const wood = k.c('#b98a56', 0.6), teal = k.c('#2f6f73', 0.8), steel = k.c('#c9ccd0', 0.3, 0.7), white = k.c('#f6f4ec', 0.5); k.box(teal, W, 1.1, 0.03, 0, 0.55, -D / 2 + 0.02, g); for (const s of [-1, 1]) k.box(teal, 0.03, 1.1, D, s * (W / 2 - 0.02), 0.55, 0, g);
      // sofa, two armchairs that do not match, a low table with biscuits
      k.box(k.c('#a65a3a', 0.9), 0.85, 0.42, 2.3, -4.3, 0.23, 1.7, g); k.box(k.c('#a65a3a', 0.9), 0.24, 0.85, 2.3, -4.72, 0.5, 1.7, g); for (const s of [-1, 1]) k.box(k.c('#94502f', 0.9), 0.85, 0.6, 0.2, -4.3, 0.32, 1.7 + s * 1.2, g); k.box(wood, 0.7, 0.06, 1.2, -2.9, 0.42, 1.7, g); for (const [a, b] of [[-0.28, -0.5], [0.28, -0.5], [-0.28, 0.5], [0.28, 0.5]]) k.box(wood, 0.05, 0.4, 0.05, -2.9 + a, 0.2, 1.7 + b, g); cyl(k, white, 0.15, 0.02, -2.9, 0.46, 1.6, g, 24); for (let i = 0; i < 6; i++) cyl(k, k.c('#c98f4a', 0.9), 0.035, 0.012, -2.9 + Math.cos(i) * 0.08, 0.476 + (i % 2) * 0.012, 1.6 + Math.sin(i) * 0.08, g, 12);
      for (const [x, z, c] of [[-2.9, 1.98, '#2f6f73'], [-2.75, 1.3, '#d9a21b']]) { cyl(k, k.c(c, 0.5), 0.04, 0.09, x, 0.495, z, g); cyl(k, k.c('#7a4a22', 0.3), 0.035, 0.004, x, 0.538, z, g); } k.box(k.c('#7a3a34', 0.95), 3.2, 0.012, 3.0, -3.0, 0.007, 1.7, g); k.box(k.c('#c9a46a', 0.95), 2.8, 0.014, 2.6, -3.0, 0.008, 1.7, g);
      // Frau Nowak's desk without a computer between you and her
      k.box(wood, 1.6, 0.05, 0.75, -2.6, 0.75, -3.35, g); for (const s of [-0.75, 0.75]) k.box(wood, 0.05, 0.74, 0.7, -2.6 + s, 0.37, -3.35, g); chair(k, g, -1.0, -2.4, -PI / 2 - 0.4, '#4f7a8a'); k.box(k.c('#fbf8ee', 1), 0.22, 0.02, 0.3, -2.4, 0.79, -3.3, g); cyl(k, k.c('#b5653a'), 0.09, 0.14, -3.2, 0.85, -3.4, g); for (let i = 0; i < 9; i++) { const l = k.box(k.c('#4a7a42', 0.7), 0.03, 0.34, 0.01, -3.2 + Math.cos(i * 2.4) * 0.06, 1.07, -3.4 + Math.sin(i * 2.4) * 0.06, g); l.rotation.set(Math.sin(i * 2.4) * 0.5, i, -Math.cos(i * 2.4) * 0.5); }
      // drug checking: a counter with a pane, the machine, the yellow bucket
      k.box(white, 2.9, 1.02, 0.55, 2.9, 0.51, -1.7, g); k.box(steel, 3.0, 0.04, 0.65, 2.9, 1.04, -1.7, g); k.box(k.mat({ color: '#bcd4dc', transparent: true, opacity: 0.22, roughness: 0.05 }), 2.0, 0.75, 0.02, 3.3, 1.44, -1.6, g); k.box(k.c('#e4e7e8', 0.35, 0.2), 1.0, 1.7, 0.75, 4.35, 0.85, -3.9, g); k.box(k.c('#2a3236', 0.4), 0.7, 0.42, 0.02, 4.35, 1.3, -3.515, g); k.box(k.mat({ color: '#7fd8c8' }, true), 0.6, 0.02, 0.01, 4.35, 1.3, -3.5, g); for (let i = 0; i < 7; i++) k.box(k.mat({ color: '#7fd8c8' }, true), 0.02, [0.06, 0.2, 0.09, 0.3, 0.12, 0.05, 0.16][i], 0.01, 4.1 + i * 0.08, 1.31 + [0.03, 0.1, 0.045, 0.15, 0.06, 0.025, 0.08][i], -3.5, g);
      cyl(k, k.c('#e8b72e', 0.6), 0.16, 0.34, 1.85, 0.17, -1.15, g, 24); cyl(k, k.c('#b3261e', 0.6), 0.165, 0.04, 1.85, 0.36, -1.15, g, 24); for (let i = 0; i < 6; i++) cyl(k, k.c(['#d8ecf0', '#e9d9a4'][i % 2], 0.2), 0.012, 0.1, 2.2 + i * 0.06, 1.11, -1.75, g, 8); k.box(k.c('#8a8f92', 0.5, 0.4), 0.34, 0.1, 0.06, 2.35, 1.09, -1.75, g);
      paper(k, g, 1.7, 0.75, 2.9, 2.35, -D / 2 + 0.03, 0, ['DRUGCHECKING', 'anonym · kostenlos', 'Fast jede zweite Probe: Warnung'], '#f2efe4', '#1f4f53'); paper(k, g, 1.3, 0.95, -2.6, 2.05, -D / 2 + 0.03, 0, ['EIN TAG', 'nach dem anderen', '(das Plakat ist schlimm, wir wissen es)'], '#d9a21b', '#22201b'); paper(k, g, 1.4, 0.9, W / 2 - 0.03, 1.9, 1.6, -PI / 2, ['IM NOTFALL 112', 'Dableiben. Auf die Seite drehen.', 'Niemand kriegt Ärger, weil er anruft.'], '#b3261e', '#ffffff'); paper(k, g, 0.9, 0.62, -W / 2 + 0.03, 1.95, 1.7, PI / 2, ['Regen', 'Öl auf Pappe · Horst'], '#8fa3b3', '#22303a');
      for (let r = 0; r < 3; r++) { k.box(wood, 1.5, 0.04, 0.24, 4.0, 0.7 + r * 0.42, 4.2, g); for (let i = 0; i < 9; i++) k.box(k.c(['#2f6f73', '#a65a3a', '#d9a21b', '#5f7f8f', '#7a3a34'][(i + r) % 5], 0.8), 0.08 + (i % 3) * 0.02, 0.26 + (i % 4) * 0.03, 0.2, 3.38 + i * 0.145, 0.86 + r * 0.42, 4.2, g); } for (const [x, z] of [[-2.8, 1.6], [-2.6, -2.6], [2.8, -2.2], [2.6, 1.6]]) lamp(k, g, x, H - 0.1, z, 1.2, '#fff1d8');
    });
    this.block(-5, -3.8, 0.4, 3.0); this.block(-3.3, -2.5, 1.0, 2.4); this.block(-3.5, -1.7, -3.8, -2.9); this.block(1.4, 4.4, -2.05, -1.35); this.block(3.8, 4.9, -4.4, -3.4); this.block(1.65, 2.05, -1.35, -0.95); this.block(3.2, 4.8, 4.0, 4.5); o.spots(this);
  }
}

export class Daumen extends TalkRoom {
  constructor(o) {
    const W = 8.4, D = 8.6, H = 3.1; super({ name: 'Grüner Daumen e. V.', W, D, H, wall: '#dfe0c9', floor: '#8a8f86', ceiling: '#efeee2', door: 1.4, where: 'Grüner Daumen e. V.', src: 'club' });
    this.build((k, g) => {
      const wood = k.c('#8a6340', 0.7), green = k.c('#3a5a34', 0.8), glass = k.mat({ color: '#cfe0d8', transparent: true, opacity: 0.18, roughness: 0.05 }); k.box(green, W, 0.9, 0.03, 0, 0.45, -D / 2 + 0.02, g); for (const s of [-1, 1]) k.box(green, 0.03, 0.9, D, s * (W / 2 - 0.02), 0.45, 0, g);
      // the plants behind glass, under their own sun
      k.box(glass, 0.03, 2.5, 4.6, -1.5, 1.25, -1.9, g); k.box(glass, 2.7, 2.5, 0.03, -2.85, 1.25, 0.4, g); for (const z of [-4.2, -1.9, 0.4]) k.box(k.c('#d8dad2', 0.4, 0.3), 0.06, 2.55, 0.06, -1.5, 1.27, z, g); k.box(k.c('#d8dad2', 0.4, 0.3), 0.06, 0.06, 4.6, -1.5, 2.52, -1.9, g); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (i !== 1 || j) plant(k, g, -3.7 + j * 1.35, -3.7 + i * 1.1, 0.75 + ((i * 3 + j) % 4) * 0.12); for (const z of [-3.2, -1.0]) { k.box(k.c('#2a2d2f'), 2.0, 0.07, 0.3, -3.0, 2.42, z, g); k.box(k.mat({ color: '#ffe3f2' }, true), 1.9, 0.02, 0.22, -3.0, 2.375, z, g); }
      // the counter of the treasurer: cash box, stamp, folder, scales that are only for letters
      k.box(wood, 2.6, 1.02, 0.6, 1.3, 0.51, -0.8, g); k.box(k.c('#d9c9a4', 0.5), 2.75, 0.05, 0.72, 1.3, 1.045, -0.8, g); k.box(k.c('#3a5a34', 0.4, 0.4), 0.34, 0.14, 0.24, 2.1, 1.14, -0.85, g); k.box(steelish(k), 0.12, 0.02, 0.03, 2.1, 1.22, -0.85, g); for (let i = 0; i < 5; i++) k.box(k.c(['#b3261e', '#2f5f8f', '#3a5a34', '#d9a21b', '#6a6f72'][i], 0.7), 0.07, 0.32, 0.27, 0.35 + i * 0.08, 1.23, -0.85, g); k.box(k.c('#fbf8ee', 1), 0.21, 0.015, 0.3, 1.3, 1.078, -0.75, g); cyl(k, k.c('#22262a'), 0.022, 0.09, 1.55, 1.115, -0.7, g);
      paper(k, g, 1.5, 2.0, 1.3, 1.75, -D / 2 + 0.03, 0, ['SATZUNG', '§ 1 Der Verein ist ernst.', '§ 4 Die Pflanzen schlafen ab 21 Uhr.', '§ 9 Drei. Nicht vier.', '§ 17 Kuchen', '§ 41 § 9 gilt auch für Horst.'], '#f6f2e2', '#274a2a', 0.8); paper(k, g, 1.3, 0.8, W / 2 - 0.03, 1.8, -1.2, -PI / 2, ['KEIN RAUCHEN', 'auch nicht davor'], '#b3261e', '#ffffff'); paper(k, g, 1.2, 0.8, W / 2 - 0.03, 1.8, 1.4, -PI / 2, ['Mitglied des Monats', 'Pflanze Nr. 7'], '#d9a21b', '#22201b');
      for (let i = 0; i < 3; i++) chair(k, g, 3.7, 1.2 + i * 0.75, -PI / 2, '#3a5a34'); k.box(wood, 1.0, 0.75, 0.5, -3.4, 0.38, 2.6, g); cyl(k, k.c('#5f8f9a', 0.4, 0.3), 0.13, 0.24, -3.5, 0.88, 2.6, g); k.box(k.c('#5f8f9a', 0.4, 0.3), 0.3, 0.03, 0.03, -3.25, 0.95, 2.6, g); for (const [x, z] of [[1.4, -1.6], [1.4, 1.8], [-2.6, 2.4]]) lamp(k, g, x, H - 0.1, z, 1.2, '#fbfbea');
    });
    this.block(-4.2, -1.4, -4.3, 0.5); this.block(-0.05, 2.65, -1.15, -0.45); this.block(3.4, 4.2, 0.8, 3.1); this.block(-3.95, -2.85, 2.3, 2.9); o.spots(this);
  }
}
const steelish = k => k.c('#c9ccd0', 0.3, 0.7);
