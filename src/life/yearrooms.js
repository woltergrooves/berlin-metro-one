// Berlin Life — life/yearrooms: the practice, the gym and the classrooms (roadmap 13g). Only walls, things and people; what happens is in Years.js (`o.spots(room)`).
//   Practice   Dr. Behm, Torstraße      Gym   Kraftraum Kalle, Raabestraße      Class({ uni })   the evening school in Gipsstraße, or a lecture hall on Unter den Linden
import { THREE, TalkRoom } from './Talk.js';
import { chair, lamp } from './rooms.js';

const PI = Math.PI, text = (x, t, px, y, s, max, w = 700, f = 'Arial') => { x.font = `${w} ${s}px ${f}`; x.fillText(t, px, y, max); };
const cyl = (k, m, r, h, x, y, z, g, n = 18) => k.mesh(new THREE.CylinderGeometry(r, r, h, n), m, x, y, z, g);

export class Practice extends TalkRoom {
  constructor(o) {
    const W = 9, D = 11, H = 3.2; super({ name: 'Dr. Behm', W, D, H, wall: '#e4e9e6', floor: '#b9b4a6', ceiling: '#f4f4ee', door: 2.4, where: 'Dr. Behm’s practice', src: 'health' });
    this.build((k, g) => {
      const w = k.c('#e4e9e6', 0.9), wood = k.c('#c49a66', 0.6), teal = k.c('#5f9a94', 0.8); k.box(w, 4.6, H, 0.12, -2.2, H / 2, -1.6, g); k.box(w, 3.1, H, 0.12, 2.95, H / 2, -1.6, g); k.box(w, 1.3, H - 2.15, 0.12, 0.75, 2.15 + (H - 2.15) / 2, -1.6, g); for (const s of [0.1, 1.4]) k.box(wood, 0.08, 2.15, 0.18, s, 1.07, -1.6, g); k.box(teal, W, 0.35, 0.02, 0, 1.15, D / 2 - 0.02, g); k.box(teal, 0.02, 0.35, D, -W / 2 + 0.02, 1.15, 0, g);
      k.box(wood, 2.4, 1.05, 0.5, 2.9, 0.52, 0.6, g); k.box(k.c('#f2efe6', 0.4), 2.6, 0.05, 0.66, 2.9, 1.07, 0.6, g); k.box(k.c('#22262a'), 0.5, 0.34, 0.05, 3.5, 1.3, 0.5, g); k.box(k.c('#fbf8ee', 1), 0.24, 0.03, 0.32, 2.3, 1.11, 0.66, g); for (let i = 0; i < 24; i++) k.box(k.c(['#c9b48a', '#a9b8a6', '#b98a7a', '#8fa3b3'][i % 4], 0.9), 0.06, 0.3, 0.22, 4.36, 1.3 + (i % 3) * 0.42, -1.1 + Math.floor(i / 3) * 0.12, g); for (let i = 0; i < 4; i++) k.box(wood, 0.3, 0.03, 1.15, 4.34, 1.135 + i * 0.42, -0.65, g);
      for (let i = 0; i < 4; i++) { chair(k, g, -4.05, 0.2 + i * 0.95, PI / 2, i === 1 ? '#a65a3a' : '#5f7f8f'); } k.box(wood, 0.7, 0.42, 0.7, -2.4, 0.21, 1.7, g); for (let i = 0; i < 3; i++) k.box(k.c(['#c8321f', '#2f5f8f', '#e8b72e'][i], 0.6), 0.22, 0.012, 0.3, -2.5 + i * 0.1, 0.43 + i * 0.013, 1.65 + i * 0.05, g);
      // the fish
      k.box(wood, 1.1, 0.75, 0.45, -3.8, 0.375, 4.7, g); k.box(k.mat({ color: '#6fb4c8', transparent: true, opacity: 0.45, roughness: 0.1 }), 1.0, 0.55, 0.38, -3.8, 1.03, 4.7, g); k.box(k.c('#2a2e31'), 1.04, 0.05, 0.42, -3.8, 1.33, 4.7, g); k.box(k.c('#c9b48a', 1), 0.98, 0.05, 0.36, -3.8, 0.79, 4.7, g);
      // the doctor's room: couch, desk, eye chart, a skeleton that nobody has dared to name
      k.box(k.c('#3f6f6a', 0.7), 0.8, 0.14, 1.95, -3.7, 0.72, -3.9, g); k.box(k.c('#f6f4ec', 1), 0.74, 0.02, 1.9, -3.7, 0.8, -3.9, g); for (const a of [-0.3, 0.3]) for (const b of [-0.8, 0.8]) k.box(k.c('#c9ccd0', 0.3, 0.8), 0.05, 0.66, 0.05, -3.7 + a, 0.33, -3.9 + b, g); k.box(wood, 1.7, 0.05, 0.8, 1.9, 0.75, -4.2, g); for (const s of [-0.75, 0.75]) k.box(wood, 0.05, 0.75, 0.7, 1.9 + s, 0.37, -4.2, g); chair(k, g, 1.4, -3.2, PI, '#5f7f8f'); k.box(k.c('#22262a'), 0.46, 0.3, 0.04, 2.4, 0.98, -4.3, g);
      k.panel(0.6, 0.9, k.tex(300, 450, (x, w1, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w1, h); x.fillStyle = '#17191c'; x.textAlign = 'center'; [['B', 110], ['E R', 74], ['L I N', 52], ['D U B I S T', 34], ['H I E R R I C H T I G', 20], ['O D E R A U C H N I C H T', 13]].forEach(([t, s], i) => text(x, t, w1 / 2, [110, 195, 260, 312, 352, 384][i], s, w1 - 20, 800)); }), -1.4, 1.75, -D / 2 + 0.02, 0, g);
      for (const [x, z] of [[-2, 3], [2, 3], [0, -3.6]]) lamp(k, g, x, H - 0.08, z, 1.3, '#f6fbff'); k.box(k.c('#3f7a4a', 0.9), 0.3, 0.02, 0.3, 4.1, 0.01, 4.9, g); cyl(k, k.c('#b5653a'), 0.17, 0.34, 4.0, 0.17, 4.8, g); for (let i = 0; i < 11; i++) { const l = k.box(k.c(i % 2 ? '#3b6b3a' : '#2f5a34', 0.6), 0.05, 0.9, 0.012, 4.0 + Math.cos(i * 2.4) * 0.09, 0.75, 4.8 + Math.sin(i * 2.4) * 0.09, g); l.rotation.set(Math.sin(i * 2.4) * 0.35, i, -Math.cos(i * 2.4) * 0.35); }
    });
    this.block(-4.5, 0.12, -1.66, -1.54); this.block(1.38, 4.5, -1.66, -1.54); this.block(1.6, 4.2, 0.3, 0.92); this.block(-4.4, -3.7, 0, 3.4); this.block(-2.8, -2.0, 1.3, 2.1); this.block(-4.4, -3.2, 4.4, 5); this.block(-4.2, -3.2, -5, -2.9); this.block(1, 2.8, -4.7, -3.75); this.block(3.8, 4.2, 4.6, 5);
    const f = (this.fish = new THREE.Group()), k = this.kit, b = k.mesh(new THREE.SphereGeometry(0.05, 14, 10), k.c('#e8742e', 0.4), 0, 0, 0, f), t = k.mesh(new THREE.ConeGeometry(0.035, 0.06, 4), k.c('#e8742e', 0.4), -0.07, 0, 0, f); b.scale.set(1.3, 0.8, 0.5); t.rotation.z = -PI / 2; t.scale.z = 0.3; this.group.add(f); o.spots(this);
  }
  tick(dt) { const a = this.t * 0.35, x = Math.sin(a); this.fish.position.set(-3.8 + x * 0.38, 1.03 + Math.sin(a * 2.7) * 0.09, 4.7 + Math.cos(a * 1.6) * 0.08); this.fish.rotation.y = Math.cos(a) > 0 ? 0 : PI; void dt; }
}

export class Gym extends TalkRoom {
  constructor(o) {
    const W = 11, D = 13, H = 3.7; super({ name: 'Kraftraum Kalle', W, D, H, wall: '#8f8a80', floor: '#33363a', ceiling: '#5a5a58', door: -3.4, where: 'Kraftraum Kalle', src: 'gym' });
    const bar = (k, g, x, y, z, n, yaw = 0) => { const q = new THREE.Group(), s = k.c('#c9ccd0', 0.25, 0.9); cyl(k, s, 0.014, 2.1, 0, 0, 0, q).rotation.z = PI / 2; for (const a of [-1, 1]) for (let i = 0; i < n; i++) cyl(k, k.c(['#b3261e', '#1f4f8f', '#d9a21b'][i % 3], 0.6), 0.22 - i * 0.03, 0.045, a * (0.78 + i * 0.055), 0, 0, q, 28).rotation.z = PI / 2; k.bake(q); q.position.set(x, y, z); q.rotation.y = yaw; g.add(q); return q; };
    this.build((k, g) => {
      const iron = k.c('#24282c', 0.45, 0.6), red = k.c('#a3261e', 0.7), black = k.c('#17191b', 0.7), brick = k.c('#7a4a3a', 0.95); k.box(brick, W, 1.2, 0.04, 0, 0.6, -D / 2 + 0.03, g); k.box(k.mat({ color: '#aebcc2', roughness: 0.18, metalness: 0.25 }), 0.03, 1.9, 7, W / 2 - 0.03, 1.4, -1.4, g); for (let i = 0; i <= 5; i++) k.box(iron, 0.04, 1.95, 0.03, W / 2 - 0.05, 1.4, -4.9 + i * 1.4, g);
      // bench, squat rack, treadmill, dumbbells, a boxing bag
      k.box(red, 0.34, 0.1, 1.25, 2.4, 0.46, -1.8, g); k.box(iron, 0.1, 0.42, 1.1, 2.4, 0.21, -1.8, g); for (const s of [-0.55, 0.55]) { k.box(iron, 0.07, 1.15, 0.07, 2.4 + s, 0.57, -2.35, g); k.box(iron, 0.5, 0.05, 0.07, 2.4 + s * 0.6, 0.03, -2.35, g); }
      for (const s of [-0.62, 0.62]) for (const z of [-5.4, -4.3]) k.box(iron, 0.08, 2.3, 0.08, -0.4 + s, 1.15, z, g); k.box(iron, 1.32, 0.08, 0.08, -0.4, 2.28, -4.3, g); k.box(iron, 1.32, 0.08, 0.08, -0.4, 2.28, -5.4, g); for (const s of [-0.62, 0.62]) k.box(iron, 0.08, 0.08, 1.1, -0.4 + s, 2.28, -4.85, g);
      for (let i = 0; i < 2; i++) { const x = -4.4 + i * 1.3; k.box(black, 0.85, 0.16, 1.9, x, 0.1, -3.2, g); k.box(k.c('#3a3f44', 0.9), 0.56, 0.012, 1.7, x, 0.19, -3.15, g); for (const s of [-0.38, 0.38]) k.box(iron, 0.05, 1.15, 0.05, x + s, 0.72, -4.0, g); k.box(black, 0.8, 0.3, 0.06, x, 1.35, -4.02, g).rotation.x = -0.3; k.box(k.mat({ color: '#7fd08a' }, true), 0.3, 0.1, 0.01, x, 1.37, -3.98, g).rotation.x = -0.3; }
      for (let r = 0; r < 2; r++) { k.box(iron, 2.6, 0.05, 0.4, 3.9, 0.45 + r * 0.42, 3.9, g); for (let i = 0; i < 7; i++) { const x = 2.85 + i * 0.35, q = 0.05 + i * 0.006; for (const s of [-1, 1]) cyl(k, black, q, 0.08, x, 0.53 + r * 0.42, 3.9 + s * 0.09, g, 8).rotation.x = PI / 2; cyl(k, k.c('#c9ccd0', 0.25, 0.9), 0.014, 0.14, x, 0.53 + r * 0.42, 3.9, g, 8).rotation.x = PI / 2; } } for (const s of [2.65, 5.15]) k.box(iron, 0.06, 1.0, 0.4, s, 0.5, 3.9, g);
      cyl(k, k.c('#6a2a20', 0.8), 0.19, 1.1, -4.2, 1.45, 1.2, g, 24); cyl(k, iron, 0.012, 1.7, -4.2, 2.85, 1.2, g, 6); k.box(k.c('#6a4a2c', 0.8), 1.8, 1.0, 0.55, 0.7, 0.5, 5.2, g); k.box(k.c('#d9c9a4', 0.5), 1.95, 0.05, 0.7, 0.7, 1.02, 5.2, g); for (let i = 0; i < 6; i++) k.box(k.c('#f4f4ee', 1), 0.28, 0.05, 0.2, 1.1 + (i % 2) * 0.3, 1.07 + Math.floor(i / 2) * 0.05, 5.2, g);
      k.panel(3.4, 0.9, k.tex(1020, 270, (x, w, h) => { x.fillStyle = '#17191b'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8b72e'; x.textAlign = 'center'; text(x, 'KRAFTRAUM KALLE', w / 2, 118, 98, w - 40, 900); x.fillStyle = '#f4f2ea'; text(x, 'Seit 1987. Wer lacht, macht zehn mehr.', w / 2, 206, 48, w - 40, 600); }), -1.2, 2.95, -D / 2 + 0.05, 0, g); for (const [x, z] of [[-3, -3], [2, -3], [-3, 2.6], [2, 2.6]]) lamp(k, g, x, H - 0.3, z, 1.4, '#fff3da');
    });
    this.bar = bar(this.kit, this.group, 2.4, 1.16, -2.35, 2); this.bar2 = bar(this.kit, this.group, -0.4, 1.42, -4.24, 3); this.block(1.9, 2.9, -2.6, -1.1); this.block(-1.2, 0.4, -5.6, -4.1); this.block(-4.95, -2.6, -4.2, -2.2); this.block(2.5, 5.4, 3.6, 4.2); this.block(-4.45, -3.95, 0.95, 1.45); this.block(-0.3, 1.7, 4.8, 5.6); o.spots(this);
  }
  /** The bar goes down and up while you press. */
  lift(which, y) { const b = which ? this.bar2 : this.bar; b.position.y = (which ? 1.42 : 1.16) - y; }
}

export class Class extends TalkRoom {
  /** o: { uni, title, lines: what stands on the board, crowd: how many others, spots } */
  constructor(o) {
    const u = !!o.uni, W = u ? 12 : 9.4, D = u ? 14 : 10.5, H = u ? 5.2 : 3.5; super({ name: o.name || (u ? 'Lecture hall' : 'Room 12'), W, D, H, wall: u ? '#d8cbb0' : '#dfe3d6', floor: u ? '#7a5538' : '#a9764a', ceiling: '#efece2', door: u ? 4.6 : 3.4, where: o.where || (u ? 'Humboldt-Universität' : 'Volkshochschule'), src: 'learn' }); const F = -D / 2, seats = [];
    this.build((k, g) => {
      const wood = k.c(u ? '#6a4024' : '#c49a66', 0.55), leg = k.c('#4a5054', 0.4, 0.5), bw = u ? 6 : 3.8, bh = u ? 1.9 : 1.35; k.box(wood, bw + 0.16, bh + 0.16, 0.06, 0, 1.9, F + 0.05, g); k.box(wood, bw, 0.05, 0.14, 0, 1.9 - bh / 2 - 0.08, F + 0.12, g); for (const x of [-0.8, 0.1, 0.5]) k.box(k.c('#f6f4ea', 1), 0.08, 0.018, 0.018, x, 1.9 - bh / 2 - 0.045, F + 0.13, g); k.box(wood, 1.5, 0.05, 0.65, -1.9, 0.78, F + 1.5, g); k.box(wood, 1.4, 0.74, 0.05, -1.9, 0.4, F + 1.78, g);
      for (let i = 0; i < (u ? 4 : 3); i++) { const z = F + 3 + i * (D - 5) / (u ? 4 : 3); k.box(k.mat({ color: '#d9e6ee' }, true), 0.04, u ? 2.6 : 1.6, 1.3, -W / 2 + 0.03, u ? 2.5 : 1.85, z, g); for (const s of [-0.65, 0, 0.65]) k.box(k.c('#f4f0e4', 0.6), 0.09, u ? 2.7 : 1.7, 0.07, -W / 2 + 0.05, u ? 2.5 : 1.85, z + s, g); }
      if (u) for (let r = 0; r < 5; r++) { const z = F + 4 + r * 1.7, y = r * 0.2; if (r) k.box(k.c('#7a5538', 0.8), 8.2, 0.2 * r, 1.7, -1.4, 0.1 * r, z + 0.2, g); k.box(wood, 7.6, 0.05, 0.42, -1.4, y + 0.78, z - 0.3, g); k.box(wood, 7.6, 0.74, 0.04, -1.4, y + 0.39, z - 0.48, g); k.box(wood, 7.6, 0.05, 0.36, -1.4, y + 0.45, z + 0.32, g); k.box(wood, 7.6, 0.45, 0.04, -1.4, y + 0.7, z + 0.5, g); for (let i = 0; i < 6; i++) seats.push([-4.6 + i * 1.28, y, z + 0.3]); }
      else for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = -3 + i * 2.1, z = F + 3.6 + r * 1.85; k.box(wood, 1.25, 0.04, 0.55, x, 0.74, z, g); for (const a of [-0.56, 0.56]) for (const b of [-0.22, 0.22]) k.box(leg, 0.03, 0.73, 0.03, x + a, 0.36, z + b, g); chair(k, g, x, z + 0.58, PI, ['#a65a3a', '#4f7a8a', '#8a8a3a'][(i + r) % 3]); seats.push([x, 0, z + 0.55]); }
      for (let i = 0; i < (u ? 3 : 2); i++) for (const x of [-W / 4, W / 4]) lamp(k, g, x, H - 0.4, F + 2.6 + i * (D - 4) / (u ? 3 : 2), 1.3, '#fff6e2');
    });
    const c = (this.cv = document.createElement('canvas')); c.width = 1024; c.height = u ? 324 : 364; this.tx = new THREE.CanvasTexture(c); this.tx.colorSpace = THREE.SRGBColorSpace; this.kit.panel(u ? 6 : 3.8, u ? 1.9 : 1.35, this.tx, 0, 1.9, F + 0.09, 0, this.group); this.write(o.title, o.lines);
    this.seats = seats; const mine = (this.mine = seats[u ? 8 : 4]); if (u) { this.block(-5.4, 2.6, F + 3.4, D / 2 - 1.0); } else for (const [x, , z] of seats) this.block(x - 0.62, x + 0.62, z - 0.85, z + 0.24); this.block(-2.7, -1.1, F + 1.1, F + 1.9);
    this.crowd(seats.filter(s => s !== mine).filter((_, i) => (i * 7 + 3) % 10 < (o.crowd ?? 5)).map(([x, y, z], i) => [x, y, z, PI, 'sit', 90 + i * 11])); o.spots(this);
  }
  write(title, lines = []) { const x = this.cv.getContext('2d'), w = this.cv.width, h = this.cv.height; x.fillStyle = '#23463a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(240,245,235,.05)'; for (let i = 0; i < 26; i++) x.fillRect((i * 131) % w, (i * 67) % h, 190, 26); x.fillStyle = '#f2f4ea'; x.textAlign = 'left'; text(x, title, 44, 74, 54, w - 88, 700, '"Comic Sans MS", "Chalkboard SE", cursive'); x.fillRect(44, 90, Math.min(w - 88, title.length * 27), 3); lines.slice(0, 4).forEach((t, i) => text(x, t, 44, 150 + i * 54, 36, w - 88, 500, '"Comic Sans MS", "Chalkboard SE", cursive')); this.tx.needsUpdate = true; }
}
