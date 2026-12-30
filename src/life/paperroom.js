// Berlin Life — life/paperroom: the office of the Seitenflügel in the side wing of a yard (roadmap 45): two desks, a machine that prints red and nearly red, a line with wet pages, and your own front pages on the wall. What is said and written: life/Paper.js.
//   new PaperRoom({ team, pages: [{ head, open, pic }], spots(room) })      print() the machine runs for a while      frames [[x, z]] where your pages hang
import { THREE, TalkRoom } from './Talk.js';
import { chair, lamp } from './rooms.js';

const PI = Math.PI;
/** One page of the paper, on a canvas. pic = a small picture you took (data URL), or nothing: then Can has drawn one. */
export function sheet(x, w, h, { head = 'Der Lift', open = '', pic = null }, done = null) {
  const wrap = (t, px, y, W, size, lh, n, font) => { x.font = `${size}px ${font}`; let l = '', k = 0; for (const q of t.split(' ')) { if (x.measureText(`${l} ${q}`).width > W && l) { x.fillText(l, px, y + k++ * lh); l = q; if (k >= n) return k; } else l = l ? `${l} ${q}` : q; } x.fillText(l, px, y + k * lh); return k + 1; };
  x.fillStyle = '#efe8d6'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#8a2a22'; x.font = `700 ${w * 0.098}px Georgia, serif`; x.fillText('Der Seitenflügel', w / 2, h * 0.085); x.fillStyle = '#4a443a'; x.font = `italic ${w * 0.034}px Georgia, serif`; x.fillText('Zeitung für den Hinterhof', w / 2, h * 0.12); x.fillRect(w * 0.06, h * 0.135, w * 0.88, 2);
  x.textAlign = 'left'; x.fillStyle = '#1d1b17'; const k = wrap(head, w * 0.06, h * 0.2, w * 0.88, w * 0.082, w * 0.09, 3, '"Helvetica Neue", Arial'), y = h * 0.2 + k * w * 0.09 - w * 0.05, H = w * 0.5; x.fillStyle = '#d8cdb4'; x.fillRect(w * 0.06, y, w * 0.88, H);
  if (typeof pic === 'string') { const i = new Image(); i.onload = () => { x.save(); x.filter = 'grayscale(1) sepia(.35) contrast(1.1)'; x.drawImage(i, 0, 14, 240, 136, w * 0.06, y, w * 0.88, H); x.restore(); done?.(); }; i.src = pic; }
  else { x.strokeStyle = '#8a2a22'; x.lineWidth = w * 0.007; for (let i = 0; i < 4; i++) { const a = w * (0.17 + i * 0.22), b = y + H * 0.42; x.beginPath(); x.arc(a, b, w * 0.062, 0, 7); x.moveTo(a, b - w * 0.012); x.lineTo(a + w * 0.03, b + w * 0.014); x.lineTo(a, b + w * 0.016); x.moveTo(a - w * 0.08, y + H); x.quadraticCurveTo(a, y + H * 0.58, a + w * 0.08, y + H); x.stroke(); } }
  x.fillStyle = '#2b2822'; wrap(open, w * 0.06, y + H + w * 0.075, w * 0.88, w * 0.043, w * 0.056, 5, 'Georgia, serif'); x.fillStyle = '#6a6252'; for (let c = 0; c < 2; c++) for (let i = 0; y + H + w * 0.37 + i * w * 0.03 < h * 0.96; i++) x.fillRect(w * (0.06 + c * 0.46), y + H + w * 0.37 + i * w * 0.03, w * (i % 6 === 5 ? 0.2 : 0.42 - (i * 7 % 5) * 0.006), w * 0.008);
}
export class PaperRoom extends TalkRoom {
  constructor(o) {
    const W = 7.6, D = 8.6, H = 3.3; super({ name: 'Der Seitenflügel', W, D, H, wall: '#d6cdb6', floor: '#7d5b3c', ceiling: '#e9e3d3', door: 2.4, where: 'Der Seitenflügel', src: 'paper', reach: 6 }); this.run = 0; const S = -D / 2;
    const page = (p, w, x, y, z, ry, g, W2 = 420) => { const q = this.kit.tex(W2, Math.round(W2 * 1.41), (c, a, b) => sheet(c, a, b, p, () => { q.needsUpdate = true; })); return this.kit.panel(w, w * 1.41, q, x, y, z, ry, g); };
    this.build((k, g) => {
      const wood = k.c('#8a6238', 0.6), dark = k.c('#2b2d30', 0.6, 0.3), green = k.c('#3f5a48', 0.5, 0.3), paper = k.c('#efe8d6', 0.95), red = k.c('#a5352a', 0.7);
      k.box(k.c('#7d8a6a', 0.8), 0.03, 1.15, D, -W / 2 + 0.02, 0.575, 0, g); k.box(k.c('#7d8a6a', 0.8), 0.03, 1.15, D, W / 2 - 0.02, 0.575, 0, g); k.box(k.c('#7d8a6a', 0.8), W, 1.15, 0.03, 0, 0.575, S + 0.02, g);
      // the window to the yard
      for (const x of [-1.9, 1.5]) { k.box(k.c('#ece6d6', 0.6), 1.7, 1.75, 0.07, x, 1.95, S + 0.03, g); for (const s of [-1, 1]) k.box(k.mat({ color: '#c9d6d6' }, true), 0.72, 1.55, 0.02, x + s * 0.4, 1.95, S + 0.075, g); k.box(k.c('#ece6d6', 0.6), 1.8, 0.05, 0.28, x, 1.06, S + 0.14, g); } k.mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.15, 14), k.c('#b5653a'), 1.1, 1.16, S + 0.15, g); for (let i = 0; i < 6; i++) k.mesh(new THREE.SphereGeometry(0.06, 8, 6), k.c('#4a6a3a', 0.8), 1.1 + Math.sin(i * 1.1) * 0.07, 1.3 + i * 0.03, S + 0.15 + Math.cos(i * 1.1) * 0.06, g);
      // Henrike's desk, with everything on it
      k.box(wood, 2.0, 0.05, 0.85, -1.7, 0.76, -2.1, g); for (const s of [-1, 1]) k.box(wood, 0.42, 0.74, 0.75, -1.7 + s * 0.75, 0.37, -2.1, g); k.box(dark, 0.42, 0.16, 0.36, -1.5, 0.87, -2.12, g); k.box(paper, 0.24, 0.2, 0.008, -1.5, 1.03, -2.2, g); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) k.box(k.c('#d9d2c0'), 0.026, 0.012, 0.026, -1.63 + j * 0.032, 0.952 - i * 0.012, -2.05 + i * 0.034, g);
      for (let i = 0; i < 7; i++) k.box(i % 3 ? paper : red, 0.23, 0.02, 0.31, -2.35 + (i % 2) * 0.012, 0.8 + i * 0.021, -2.05, g).rotation.y = (i * 7 % 5 - 2) * 0.06; for (const [x, z, c] of [[-1.05, -1.85, '#c9d2d6'], [-0.92, -2.02, '#a5352a'], [-2.02, -1.82, '#3a5a7a']]) k.mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 14), k.c(c, 0.4), x, 0.83, z, g); chair(k, g, -1.7, -1.25, PI, '#5a4030'); this.block(-2.75, -0.65, -2.55, -1.65);
      // Gisela: an old offset machine, green, with rollers
      k.box(green, 1.5, 0.75, 0.95, 2.35, 0.42, -0.6, g); k.box(green, 1.1, 0.55, 0.8, 2.35, 1.05, -0.6, g); k.box(dark, 1.6, 0.05, 1.0, 2.35, 0.03, -0.6, g); k.box(k.c('#c9ccd0', 0.3, 0.8), 0.55, 0.03, 0.6, 1.45, 0.72, -0.6, g); k.box(paper, 0.4, 0.09, 0.5, 1.45, 0.78, -0.6, g); k.box(paper, 0.4, 0.16, 0.5, 3.25, 0.8, -0.6, g); k.panel(0.5, 0.16, k.tex(320, 100, (c, w, h) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a2a22'; c.font = 'italic 700 68px Georgia'; c.textAlign = 'center'; c.fillText('Gisela', w / 2, 72); }), 2.35, 1.12, -0.19, 0, g); k.box(k.c('#d8402f', 0.4), 0.07, 0.07, 0.03, 2.95, 0.62, -0.115, g); this.block(1.1, 3.6, -1.15, -0.05);
      // shelves full of old numbers, a sofa with a spring
      for (let i = 0; i < 4; i++) { k.box(wood, 0.34, 0.03, 2.3, -W / 2 + 0.2, 0.45 + i * 0.5, 1.4, g); for (let j = 0; j < 9; j++) k.box(k.c(['#e6dcc2', '#cfc3a4', '#a5352a', '#efe8d6', '#5a6a72'][(i * 3 + j) % 5], 0.9), 0.26, 0.2 + ((i + j) % 4) * 0.06, 0.2, -W / 2 + 0.2, 0.57 + i * 0.5 + ((i + j) % 4) * 0.03, 0.42 + j * 0.245, g); } this.block(-W / 2, -W / 2 + 0.45, 0.2, 2.6);
      k.box(k.c('#7a4a3a', 0.95), 0.8, 0.4, 1.9, W / 2 - 0.5, 0.25, 2.1, g); k.box(k.c('#7a4a3a', 0.95), 0.2, 0.5, 1.9, W / 2 - 0.14, 0.65, 2.1, g); this.block(W / 2 - 0.95, W / 2, 1.1, 3.1);
      // the line with wet pages
      k.box(dark, 5.2, 0.012, 0.012, 0.3, 2.62, 0.75, g); for (let i = 0; i < 6; i++) { const X = -1.9 + i * 0.86; page(o.pages[i % Math.max(1, o.pages.length)] || {}, 0.36, X, 2.36, 0.75 + (i % 2) * 0.012, 0.05 * (i % 3 - 1), g, 256); k.box(red, 0.02, 0.06, 0.02, X, 2.62, 0.76, g); }
      for (const [x, z] of [[-1.6, -1.6], [2, 1.2]]) { k.mesh(new THREE.ConeGeometry(0.24, 0.2, 22, 1, true), green, x, 2.55, z, g); k.mesh(new THREE.SphereGeometry(0.06, 12, 8), k.mat({ color: '#fff0cc' }, true), x, 2.49, z, g); k.box(dark, 0.012, 0.7, 0.012, x, 2.98, z, g); } lamp(k, g, 0.2, 3.2, 2.6, 0.9, '#ffefc9');
    });
    // your own pages, framed, on the left
    this.frames = o.pages.map((p, i) => { const z = -2.9 + i * 0.78, x = -W / 2 + 0.03; this.kit.box(this.kit.c('#3a2a1c', 0.5), 0.04, 0.86, 0.62, x, 1.72, z, this.group); page(p, 0.54, x + 0.025, 1.72, z, PI / 2, this.group); return [x + 0.1, z]; });
    this.roll = this.kit.mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.78, 20).rotateX(PI / 2), this.kit.tex && this.kit.mat({ map: this.kit.tex(64, 64, c => { c.fillStyle = '#7d2a22'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#d9c9b0'; c.fillRect(0, 0, 14, 64); }), roughness: 0.4 }), 1.72, 1.06, -0.6, this.group);
    this.henrike = this.person({ x: -1.7, z: -2.95, yaw: 0, kind: o.team.henrike.k, seed: o.team.henrike.seed, name: o.team.henrike.n }); this.can = this.person({ x: 1.9, z: 0.55, yaw: 2.6, kind: o.team.can.k, seed: o.team.can.seed, name: o.team.can.n }); o.spots(this);
  }
  print() { this.run = 9; }
  tick(dt) { if (this.run > 0) { this.run -= dt; this.roll.rotation.z -= dt * 7; } }
}
