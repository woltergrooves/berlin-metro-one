// Berlin Life — life/rooms: the rooms of the first weeks (roadmap 9). Only walls, things and who stands where; what is said comes from First.js (`o` = its functions).
//   Hall      your house: ten bells, letter boxes, the glove box on the first landing, Lea's door and yours
//   Office    Bürgeramt Lichtenberg: waiting room with a number display, and Room 14 behind the door
//   Stage     the theatre on the square, empty, one lamp
//   Queue     a staircase in Prenzlauer Berg with forty people on it, and the flat at the top
//   Dinner    your flat on Friday evening
import { THREE, TalkRoom } from './Talk.js';
import { clock } from '../state/Clock.js';

const PI = Math.PI, wood = '#6a4428', board = (k, w, h, f, W = 512) => k.tex(W, Math.round(W * h / w), f), type = (x, t, px, y, s, w, font = 'Arial') => { x.font = `${w || 600} ${s}px ${font}`; x.fillText(t, px, y); };
export const chair = (k, g, x, z, yaw = 0, col = '#7a5232') => { const b = new THREE.Group(), m = k.c(col, 0.6); k.box(m, 0.42, 0.04, 0.42, 0, 0.45, 0, b); k.box(m, 0.42, 0.46, 0.035, 0, 0.7, -0.2, b); for (const a of [-1, 1]) for (const q of [-1, 1]) k.box(m, 0.035, 0.45, 0.035, a * 0.18, 0.225, q * 0.18, b); k.bake(b); b.position.set(x, 0, z); b.rotation.y = yaw; g.add(b); return b; };
export const lamp = (k, g, x, y, z, w = 1.2, col = '#fff4dc') => { k.box(k.c('#2a2d30'), w + 0.08, 0.05, 0.16, x, y + 0.03, z, g); k.box(k.mat({ color: col }, true), w, 0.02, 0.11, x, y, z, g); };
/** Egon: a rubber plant that leans to the left. */
export function egon(k, parent, x, z, dry = false) { const g = new THREE.Group(); k.mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 18), k.c('#b5653a'), 0, 0.16, 0, g); k.mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18), k.c('#3a2a1e', 1), 0, 0.31, 0, g); const s = k.mesh(new THREE.CylinderGeometry(0.014, 0.02, 1.25, 8), k.c('#5a4a30'), -0.13, 0.92, 0, g); s.rotation.z = 0.2; for (let i = 0; i < 13; i++) { const t = i / 12, o = k.mesh(new THREE.SphereGeometry(1, 10, 7), k.c(dry && i % 4 === 0 ? '#a08a3a' : ['#2f5a34', '#3b6b3a', '#284d2f'][i % 3], 0.35), -0.02 - t * 0.24 + Math.cos(i * 2.4) * 0.17, 0.45 + t * 1.1, Math.sin(i * 2.4) * 0.17, g); o.scale.set(0.075, 0.012, 0.16); o.rotation.set(0.35 + (dry ? 0.5 : 0), -i * 2.4 + PI / 2, 0); } k.panel(0.1, 0.06, k.tex(160, 96, (q, w, h) => { q.fillStyle = '#fbf8ee'; q.fillRect(0, 0, w, h); q.fillStyle = '#2b3a6a'; q.textAlign = 'center'; type(q, 'Thursdays.', w / 2, 58, 26, 500, 'Georgia'); }), 0.1, 0.36, 0.12, 0.3, g); k.bake(g); g.position.set(x, 0, z); parent.add(g); return g; }

// ── The house, Rosa-Luxemburg-Platz ──
const BELLS = ['KOWALSKI', 'BRANDT · Hausmeister', 'R. SOMMER', 'L. (please knock)', 'Dr. Ahrens', 'WG Vogel/Said/Kim', 'NGUYEN', 'Familie Öz', '3. OG frei', 'Z.'];
export class Hall extends TalkRoom {
  /** o: { spots(room): adds what can be done, lea: is she on the landing, box: what lies in the glove box, dark } */
  constructor(o) {
    super({ name: 'Rosa-Luxemburg-Platz', W: 7, D: 9, H: 3.5, wall: '#c9c0a6', floor: '#6f665a', ceiling: '#e3dcc8', door: 2.2, where: 'The house' }); this.o = o; const W = 7, D = 9;
    this.build((k, g) => {
      k.box(k.c('#7d8a6a', 0.7), 0.03, 1.4, D, -W / 2 + 0.02, 0.7, 0, g); k.box(k.c('#7d8a6a', 0.7), 0.03, 1.4, D, W / 2 - 0.02, 0.7, 0, g); k.box(k.c('#7d8a6a', 0.7), W, 1.4, 0.03, 0, 0.7, -D / 2 + 0.02, g);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) k.box(k.c('#b9ad92', 0.5), 1, 0.012, 1, -3 + i, 0.006, -4 + j, g);
      for (let i = 0; i < 6; i++) k.box(k.c('#5d4630', 0.8), 2.0, 0.17, 0.32, -2.4, 0.085 + i * 0.17, 1.2 - i * 0.32, g); k.box(k.c('#5d4630', 0.8), 2.2, 0.17, 1.5, -2.4, 1.02, -1.6, g); this.block(-3.5, -1.3, -2.4, 1.45);   // the first steps up, with the landing
      for (let i = 0; i < 8; i++) k.box(k.c('#2c2a28'), 0.03, 0.9, 0.03, -1.36, 0.5 + Math.min(i, 5) * 0.17 + 0.3, 1.2 - i * 0.4, g); const rail = k.box(k.c(wood, 0.4), 0.06, 0.06, 3.1, -1.36, 1.55, -0.2, g); rail.rotation.x = 0.36;
      // letter boxes and the board with ten bells
      k.box(k.c('#8d9296', 0.4, 0.5), 0.14, 0.9, 1.7, W / 2 - 0.08, 1.35, 1.2, g); for (let i = 0; i < 10; i++) { k.box(k.c('#a4a9ac', 0.35, 0.5), 0.02, 0.14, 0.76, W / 2 - 0.16, 1.05 + (i % 5) * 0.16, 0.8 + (i > 4 ? 0.82 : 0), g); k.box(k.c('#33373a'), 0.02, 0.012, 0.3, W / 2 - 0.172, 1.08 + (i % 5) * 0.16, 0.8 + (i > 4 ? 0.82 : 0), g); }
      k.panel(0.62, 0.9, board(k, 0.62, 0.9, (x, w, h) => { x.fillStyle = '#c9a24b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a5f22'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); BELLS.forEach((n, i) => { const y = 52 + i * 68; x.fillStyle = i === 2 ? '#efe6c6' : '#fbf8ee'; x.fillRect(28, y - 24, 370, 46); x.fillStyle = '#1b1d20'; type(x, n, 40, y + 9, i === 2 ? 30 : 24, 600, i === 2 ? 'Georgia' : 'Arial'); x.beginPath(); x.arc(452, y, 18, 0, 7); x.fillStyle = '#3a3226'; x.fill(); }); }), 0.55, 1.55, D / 2 - 0.02, PI, g);
      // two doors on the landing side: SOMMER and Lea
      for (const [x, n, col] of [[0.6, 'SOMMER', '#7a4a2c'], [2.5, 'please knock\nbell is decoration', '#5f7a70']]) { k.box(k.c('#d8cfb8', 0.6), 1.2, 2.35, 0.1, x, 1.17, -D / 2 + 0.05, g); k.box(k.c(col, 0.45), 0.98, 2.15, 0.08, x, 1.08, -D / 2 + 0.1, g); for (const y of [0.6, 1.55]) k.box(k.c(col, 0.6), 0.7, 0.72, 0.03, x, y, -D / 2 + 0.15, g); k.box(k.c('#c9a24b', 0.3, 0.9), 0.05, 0.05, 0.08, x + 0.38, 1.05, -D / 2 + 0.18, g); k.panel(0.36, 0.13, board(k, 0.36, 0.13, (q, w, h) => { q.fillStyle = '#f4ecd2'; q.fillRect(0, 0, w, h); q.fillStyle = '#24221c'; q.textAlign = 'center'; const L = n.split('\n'); L.forEach((t, i) => type(q, t, w / 2, h / 2 + 16 + (i - (L.length - 1) / 2) * 58, L.length > 1 ? 50 : 84, 700, 'Georgia')); }), x, 1.86, -D / 2 + 0.17, 0, g); }
      // the window sill with the box for gloves
      k.box(k.mat({ color: '#cfdde4' }, true), 0.04, 1.4, 1.1, -W / 2 + 0.03, 2.2, -1.6, g); k.box(k.c('#e9e2cc'), 0.34, 0.05, 1.3, -W / 2 + 0.18, 1.45, -1.6, g); k.box(k.c('#e6dcc0', 0.9), 0.24, 0.06, 0.34, -W / 2 + 0.2, 1.51, -1.6, g); const p = k.panel(0.34, 0.24, board(k, 0.34, 0.24, (q, w, h) => { q.fillStyle = '#e9dfc2'; q.fillRect(0, 0, w, h); q.fillStyle = '#7b2f2a'; q.textAlign = 'center'; type(q, 'CENTRUM', w / 2, 110, 74, 800, 'Georgia'); type(q, 'Warenhaus am Alexanderplatz', w / 2, 170, 30, 500); type(q, 'Damenhandschuhe, Leder, 6½', w / 2, 260, 32, 500, 'Georgia'); }), -W / 2 + 0.2, 1.545, -1.6, 0, g); p.rotation.set(-PI / 2, 0, PI / 2);
      lamp(k, g, 0.4, 3.35, 1.5, 0.6, o.dark ? '#5a4c34' : '#ffe9b8');
    }); this.o.spots(this);
  }
  tick(dt) { this.o.tick?.(this, dt); }
}

// ── Bürgeramt Lichtenberg ──
export class Office extends TalkRoom {
  /** o: { number(): shown on the wall, mine(), room14(room), wait(room) } */
  constructor(o) {
    super({ name: 'Bürgeramt Lichtenberg', W: 13, D: 13, H: 3.3, wall: '#d9dccf', floor: '#8f978f', ceiling: '#eceee6', door: 3.5, where: 'Bürgeramt' }); this.o = o; const W = 13, D = 13; this.block(-6.5, 6.5, -2.15, -1.85); this.gate = [-0.7, 0.7];
    this.blocks.length = 0; this.block(-6.5, -0.7, -2.1, -1.9); this.block(0.7, 6.5, -2.1, -1.9); this.block(-1.6, 1.6, -4.6, -3.8); this.lock = [-0.7, 0.7, -2.1, -1.9]; this.blocks.push(this.lock);
    this.build((k, g) => {
      const wall = k.c('#d9dccf', 0.9), grey = k.c('#6d7681', 0.6), blue = k.c('#3f5f86', 0.7); k.box(wall, 5.8, 3.3, 0.16, -3.6, 1.65, -2, g); k.box(wall, 5.8, 3.3, 0.16, 3.6, 1.65, -2, g); k.box(wall, 1.4, 1.1, 0.16, 0, 2.75, -2, g); this.door14 = k.box(k.c('#b98a55', 0.6), 1.3, 2.15, 0.06, 0, 1.08, -1.98, this.group); k.panel(0.5, 0.26, board(k, 0.5, 0.26, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#17191c'; x.textAlign = 'center'; type(x, 'ZIMMER 14', w / 2, 120, 72, 800); type(x, 'Hr. Wuttke', w / 2, 200, 50, 500); }), 1.15, 1.7, -1.9, 0, g);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = -5 + i * 0.75, z = 4.6 - r * 1.7; k.box(blue, 0.52, 0.06, 0.48, x, 0.45, z, g); k.box(blue, 0.52, 0.5, 0.05, x, 0.72, z + 0.24, g); if (i % 4 === 0) k.box(grey, 0.05, 0.45, 0.4, x, 0.22, z, g); } for (let r = 0; r < 3; r++) this.block(-5.4, -1.7, 4.25 - r * 1.7, 4.95 - r * 1.7);
      k.panel(1.7, 0.42, board(k, 1.7, 0.42, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#b3261e'; x.textAlign = 'center'; type(x, 'BITTE RUHE!', w / 2, 84, 76, 900); }, 700), -3.6, 2.5, -1.9, 0, g);
      k.box(grey, 0.5, 1.2, 0.4, 5.8, 0.6, 5.2, g); k.panel(0.36, 0.2, board(k, 0.36, 0.2, (x, w, h) => { x.fillStyle = '#e9e9e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#17191c'; x.textAlign = 'center'; type(x, 'NUMMER ZIEHEN', w / 2, 160, 58, 800); }), 5.8, 1.0, 4.98, PI, g); this.block(5.5, 6.1, 4.9, 5.4);
      // Room 14: desk, shelves with files, stamp, a plant that has given up
      k.box(k.c('#c7b79a', 0.6), 2.6, 0.06, 0.9, 0, 0.76, -4.2, g); k.box(k.c('#a8967a', 0.7), 2.5, 0.7, 0.06, 0, 0.4, -3.85, g); k.box(k.c('#2b2f33'), 0.5, 0.34, 0.05, 0.8, 1.0, -4.3, g); k.box(k.c('#7a2f2a'), 0.08, 0.13, 0.08, -0.5, 0.86, -4.1, g); for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) k.box(k.c(['#6b7f9a', '#8a5a4a', '#5f7a5a', '#9a8a5a', '#55575a'][(i * 3 + j) % 5], 0.8), 0.09, 0.34, 0.26, -5.6 + i * 0.17, 0.5 + j * 0.5, -6.3, g); k.box(k.c('#a8967a'), 4.6, 0.04, 0.32, -3.5, 0.3, -6.3, g); chair(k, g, 0, -3.1, PI); this.block(-0.25, 0.25, -3.35, -2.95);
      for (const z of [4, 1, -4.5]) lamp(k, g, -2, 3.2, z, 1.4, '#f4f8ff'); for (const z of [4, 1]) lamp(k, g, 3, 3.2, z, 1.4, '#f4f8ff');
    });
    const c = (this.cv = document.createElement('canvas')); c.width = 512; c.height = 256; this.tx = new THREE.CanvasTexture(c); this.tx.colorSpace = THREE.SRGBColorSpace; this.show(''); this.kit.panel(1.5, 0.75, this.tx, 3.4, 2.45, -1.9, 0, this.group, true); this.o.spots(this);
  }
  show(n) { if (this.shown === n) return; this.shown = n; const x = this.cv.getContext('2d'); x.fillStyle = '#0c0f0d'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ff7a2e'; x.textAlign = 'center'; type(x, String(n || '···'), 256, 160, 150, 800, '"Courier New", monospace'); x.fillStyle = '#7f8a80'; type(x, 'ZIMMER 14', 256, 226, 36, 700); this.tx.needsUpdate = true; }
  open(on) { const l = this.lock; if (on) l[0] = l[1] = 99; else { l[0] = -0.7; l[1] = 0.7; } this.door14.visible = !on; }
  tick(dt) { this.show(this.o.number()); this.open(this.o.mine()); this.o.tick?.(this, dt); }
}

// ── The theatre at night ──
export class Stage extends TalkRoom {
  constructor(o) {
    super({ name: 'The theatre', W: 22, D: 26, H: 9, wall: '#0c0b0d', floor: '#1a1512', ceiling: '#070708', door: 9, where: 'The theatre', reach: 0 }); this.o = o;
    this.build((k, g) => { k.box(k.c('#2a211a', 0.7), 14, 0.06, 9, 0, 0.03, -6, g); for (let r = 0; r < 9; r++) for (let i = 0; i < 15; i++) { const x = -7 + i, z = 1.5 + r * 1.05; if (Math.abs(x) < 0.6 || x > 6.6) continue; k.box(k.c('#4a1518', 0.9), 0.55, 0.5, 0.12, x, 0.62 + r * 0.05, z + 0.25, g); k.box(k.c('#3a1013', 0.9), 0.55, 0.1, 0.45, x, 0.42 + r * 0.05, z, g); } this.block(-7.6, -0.6, 1, 10.6); this.block(0.6, 6.6, 1, 10.6); k.box(k.c('#16161a'), 5, 2, 0.3, 0, 5.4, 12.4, g); k.box(k.mat({ color: '#3a3f5a' }, true), 3.6, 0.9, 0.05, 0, 5.5, 12.22, g); for (const x of [-6, 6]) k.box(k.c('#2a0d10', 1), 2.4, 8, 0.4, x * 1.35, 4, -1.6, g); });
    const k = this.kit, t = k.tex(256, 256, (x, w) => { const q = x.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(255,238,200,.95)'); q.addColorStop(0.72, 'rgba(255,226,170,.75)'); q.addColorStop(0.8, 'rgba(255,220,160,.12)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, w, w); }), m = (this.spotM = k.mat({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }, true)); this.pool = k.mesh(new THREE.PlaneGeometry(4.2, 4.2).rotateX(-PI / 2), m, 0, 0.075, -5, this.group);
    const cone = (this.coneM = k.mat({ color: '#ffe9bd', transparent: true, opacity: 0.045, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }, true)); this.cone = k.mesh(new THREE.CylinderGeometry(0.15, 1.6, 1, 28, 1, true), cone, 0, 0, 0, this.group); this.booth = { x: 0, y: 5.2, z: 12, name: 'Lea, from a loudspeaker' }; if (o.gone) k.panel(0.5, 0.16, board(k, 0.5, 0.16, (x, w, h) => { x.fillStyle = '#d8cfae'; x.fillRect(0, 0, w, h); x.fillStyle = '#17191c'; x.textAlign = 'center'; type(x, 'NEIGHBOUR', w / 2, 108, 74, 900); }), 0, 1.0, -4.9, 0, this.group); o.spots?.(this);
  }
  entry() { return [9, 11.8, 0.5]; }
  tick(dt, eye) { const e = eye, k = Math.min(1, dt * 2.2), p = this.pool.position, tx = Math.max(-6.5, Math.min(6.5, e.x)), tz = Math.max(-10, Math.min(-1.8, e.z)); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; const a = new THREE.Vector3(0, 5.9, 12), b = new THREE.Vector3(p.x, 0.08, p.z), d = a.distanceTo(b); this.cone.position.copy(a).lerp(b, 0.5); this.cone.scale.set(1, d, 1); this.cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.sub(a).normalize()); this.spotM.opacity = 0.5 * (this.o.level ?? 1); }
}

// ── A viewing in Prenzlauer Berg ──
export class Queue extends TalkRoom {
  /** o: { spots(room), steps: how many times you move up } */
  constructor(o) {
    super({ name: 'Viewing · 38 m²', W: 5, D: 22, H: 7.5, wall: '#cbb9a0', floor: '#6b5a48', ceiling: '#ded3bf', door: 1.4, where: 'Prenzlauer Berg' }); this.o = o; this.place = 0; const D = 22;
    this.build((k, g) => { for (let i = 0; i < 20; i++) k.box(k.c(i % 2 ? '#6e553c' : '#64503a', 0.8), 2.4, 0.16 * (i + 1), 0.5, -1.2, 0.08 * (i + 1), 5 - i * 0.5, g); k.box(k.c('#64503a', 0.8), 5, 3.2, 6, 0, 1.6, -8, g); k.box(k.c('#3a2a1c'), 0.05, 0.05, 11, 0.05, 2.6, 0, g).rotation.x = 0.31; k.box(k.c('#efe7d6', 0.7), 1.2, 2.3, 0.1, 0, 4.35, -10.9, g); lamp(k, g, -1.2, 7.2, 0, 0.6); });
    this.crowd([...Array(17)].map((_, i) => { const s = i / 17, z = 4.2 - s * 9.6; return [-1.75 + (i % 2) * 1.05, 0.16 * Math.max(0, Math.min(20, Math.ceil((5.25 - z) / 0.5))), z, PI + (i % 3 - 1) * 0.35, ['stand', 'phone', 'talk', 'stand'][i % 4], 40 + i * 7]; })); this.block(-2.5, 0.1, -12, 5.3); this.block(-2.5, 2.5, -12, -4.6); o.spots(this);
  }
  /** Moves your eyes up the stairs with the queue; 0 … 1 */
  lift(eye) { return this.o.up ? this.o.up(eye) : 0; }
}
export class Flat38 extends TalkRoom {
  constructor(o) {
    super({ name: '38 m² · €1,390', W: 6, D: 6.4, H: 3.1, wall: '#efe9dc', floor: '#b08a5c', ceiling: '#f4f0e6', door: 1.6, where: 'Prenzlauer Berg' }); this.build((k, g) => { k.box(k.c('#e9eef0', 0.25), 0.8, 0.55, 1.7, -2.5, 0.28, -1.6, g); const c = k.box(k.c('#2b2f33'), 0.012, 0.012, 0.7, -2.09, 0.4, -1.5, g); c.rotation.x = 0.5; k.box(k.mat({ color: '#d7e5ec' }, true), 1.6, 1.4, 0.04, 0.6, 1.7, -3.18, g); k.box(k.c('#d8d2c2'), 0.7, 0.9, 0.6, 2.6, 0.45, -1, g); lamp(k, g, 0, 3, 0, 0.3); this.block(-3, -2, -2.6, -0.7); }); this.agent = this.person({ x: 0.3, z: -1.4, yaw: 0, kind: 'f_office', seed: 611, name: 'The estate agent' }); o.spots(this);
  }
}

// ── Friday, eight o'clock ──
export class Dinner extends TalkRoom {
  /** o: { guests: [{ id, name, kind, seed, late }], spots(room) } */
  constructor(o) {
    super({ name: 'Friday, eight o’clock', W: 6.6, D: 7.4, H: 3, wall: '#ddd3bf', floor: '#a9794c', ceiling: '#ece7da', door: 1.2, where: 'Your flat', reach: 0 }); this.o = o; this.power = 1; const W = 6.6, D = 7.4;
    this.build((k, g) => {
      k.box(k.c('#c9b79a', 0.7), 1.9, 0.05, 0.95, 0, 0.72, -0.4, g); for (const x of [-0.75, 0.75]) for (const z of [-0.75, -0.05]) k.box(k.c('#6d5236'), 0.06, 0.7, 0.06, x, 0.35, z, g); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.cos(a) * 0.68, z = -0.4 + Math.sin(a) * 0.32; k.mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.02, 20), k.c(i % 2 ? '#f4f0e4' : '#cfd9dd', 0.3), x, 0.757, z, g); } k.mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.16, 20), k.c('#8d9296', 0.35, 0.6), 0, 0.83, -0.4, g); for (let i = 0; i < 9; i++) k.mesh(new THREE.SphereGeometry(0.045, 10, 8), k.c('#d9b566', 0.8), Math.cos(i * 2.4) * 0.05 * Math.sqrt(i), 0.91, -0.4 + Math.sin(i * 2.4) * 0.05 * Math.sqrt(i), g); this.block(-0.95, 0.95, -0.9, 0.1);
      k.box(k.c('#e6e0d2', 1), 1.35, 0.22, 2, -2.5, 0.11, -2.5, g); k.box(k.c('#6f7f9a', 1), 1.35, 0.06, 1.2, -2.5, 0.24, -2.1, g); this.block(-3.3, -1.8, -3.7, -1.5); k.box(k.c('#dcd2be'), 0.5, 0.45, 0.02, 1.2, 2.62, D / 2 - 0.08, g); k.box(k.c('#2b2f33', 0.4, 0.5), 0.04, 1.7, 0.04, 2.7, 0.85, 1.6, g); k.box(k.c('#16181a'), 0.3, 0.22, 0.26, 2.7, 1.75, 1.6, g);
    }); egon(this.kit, this.group, -2.7, 1.9, !!o.dry); this.glow = this.kit.mat({ color: '#ffb45e', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide }, true); this.kit.mesh(new THREE.BoxGeometry(W - 0.05, 2.95, D - 0.05), this.glow, 0, 1.49, 0, this.group); this.nightM = this.kit.mat({ color: '#05060a', transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.BackSide }, true); this.night = this.kit.mesh(new THREE.SphereGeometry(0.3, 12, 8), this.nightM, 0, 1.6, 0, this.group); this.night.renderOrder = 500;
    const AT = [[-1.45, -0.7, PI / 2], [1.5, -0.7, -PI / 2], [-0.5, -1.45, 0], [0.6, -1.45, 0], [1.45, 0.15, -PI / 2]]; this.guest = {}; o.guests.forEach((q, i) => { const [x, z, yaw] = AT[i % 5]; const w = this.person({ x, z, yaw, kind: q.kind, seed: q.seed, name: q.name, sit: true, seat: 0.45, watch: false }); chair(this.kit, this.group, x, z, yaw, ['#7a5232', '#3f5a63', '#8a3f2c', '#5f6a4a'][i % 4]); this.block(x - 0.25, x + 0.25, z - 0.25, z + 0.25); this.guest[q.id] = w; }); o.spots(this);
  }
  tick(dt, eye) { this.night.position.set(eye.x, eye.y, eye.z); this.nightM.opacity += ((this.power ? 0 : 0.86) - this.nightM.opacity) * Math.min(1, dt * 12); this.glow.opacity = this.power ? (this.o.sunset?.() ? 0.2 : 0.1) : 0; this.o.tick?.(this, dt); }
}
export const hhmm = () => clock.hhmm;
