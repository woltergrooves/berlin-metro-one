// Berlin Life — life/shelter: the hall of the Tierheim (roadmap 13g). Ten dogs on the left, ten cats on the right, a counter and the table of the vet. What is said comes from Pets.js (`o`), who lives here from data/pets.js.
//   new Shelter({ gone(k): lives with you or not, spots(room) })      room.pets: Map breed → Animal, made one after the other so that nothing stands still
import { THREE, TalkRoom } from './Talk.js';
import { lamp } from './rooms.js';
import { Animal } from '../people/Animals.js';
import { ANIMALS, BREEDS, CATS, DOGS } from '../data/pets.js';
import { chance } from '../state/Chance.js';

const W = 10.4, D = 27, H = 3.5, PEN = 2, Z0 = -13, PX = -2.35, CX = 3.1, UP = 0.72;
export const penOf = k => { const i = DOGS.indexOf(k), j = CATS.indexOf(k); return i >= 0 ? { x: PX, z: Z0 + (i + 0.5) * PEN, dog: 1 } : { x: CX, z: Z0 + (j + 0.5) * PEN, dog: 0 }; };
export class Shelter extends TalkRoom {
  constructor(o) {
    super({ name: 'Tierheim Berlin', W, D, H, wall: '#e6e6de', floor: '#a9aca6', ceiling: '#eef0ea', door: 0, where: 'Tierheim Berlin', src: 'pets' }); this.o = o; this.pets = new Map(); this.todo = [...DOGS.flatMap((k, i) => [k, CATS[i]])].reverse(); this.wait = 0.2; const z1 = Z0 + 20;
    this.build((k, g) => {
      const wall = k.c('#f2f1ea', 0.85), green = k.c('#5f8f6f', 0.75), steel = k.c('#9aa3a6', 0.35, 0.7), straw = k.c('#c9ad72', 1), floor = k.c('#8f9a94', 0.9);
      for (let i = 0; i <= 10; i++) { const z = Z0 + i * PEN; k.box(wall, 2.8, 1.25, 0.1, -3.8, 0.625, z, g); k.box(green, 2.84, 0.06, 0.13, -3.8, 1.28, z, g); k.box(wall, 2.1, 2.1, 0.08, 4.15, 1.05, z, g); }
      k.box(floor, 2.8, 0.012, 20, -3.8, 0.007, z1 - 10, g); k.box(k.c('#d8cdb4', 0.9), 2.1, UP, 20, 4.15, UP / 2, z1 - 10, g); k.box(green, 2.1, 0.05, 20.1, 4.15, 2.12, z1 - 10, g); k.box(k.c('#6f8f7a', 0.9), 0.02, 1.0, D, -W / 2 + 0.02, 0.5, 0, g);
      for (let i = 0; i < 10; i++) { const z = Z0 + i * PEN, m = z + 1; for (let q = 1; q < 14; q++) k.box(steel, 0.016, 1.1, 0.016, PX - 0.05, 0.6, z + q * PEN / 14, g); for (const y of [0.06, 1.15]) k.box(steel, 0.04, 0.04, PEN, PX - 0.05, y, m, g); k.box(k.c(['#7a4a2c', '#4f6a7a', '#8a5a6a'][i % 3], 0.9), 0.85, 0.12, 0.65, -4.65, 0.06, m - 0.45, g); k.box(k.c('#e9dcc0', 1), 0.7, 0.06, 0.5, -4.65, 0.13, m - 0.45, g); for (const s of [0, 1]) k.mesh((k.bowl ||= new THREE.CylinderGeometry(0.11, 0.13, 0.07, 18)), k.c(s ? '#b8c4ca' : '#c9ccd0', 0.3, 0.7), -2.75, 0.04, m + 0.5 + s * 0.3, g);
        k.box(k.c('#d9c9a4', 1), 0.55, 0.09, 0.5, 4.7, UP + 0.045, m - 0.5, g); k.box(k.c('#a9794c', 0.8), 0.32, 0.04, 0.9, 5.0, UP + 0.85, m + 0.3, g); k.box(straw, 0.09, 0.75, 0.09, 4.8, UP + 0.375, m + 0.7, g); k.box(k.c('#cfe0e4', 0.08, 0.1), 0.02, 0.03, PEN, CX, UP + 1.37, m, g); k.box(steel, 0.03, 0.03, PEN, CX, UP + 0.02, m, g); }
      const glass = k.mat({ color: '#dfeef2', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false }); k.box(glass, 0.012, 1.35, 20, CX, UP + 0.69, z1 - 10, g);
      // the names: one card for every animal
      for (const id of [...DOGS, ...CATS]) { const A = ANIMALS[id], p = penOf(id), t = k.tex(384, 160, (x, w, h) => { x.fillStyle = '#fdfbf3'; x.fillRect(0, 0, w, h); x.fillStyle = p.dog ? '#3f7a5a' : '#7a4a7a'; x.fillRect(0, 0, w, 14); x.fillStyle = '#17191c'; x.textAlign = 'center'; let s = 58; do { x.font = `800 ${s}px Arial`; s -= 4; } while (x.measureText(A.name).width > w - 24 && s > 26); x.fillText(A.name, w / 2, 78); x.font = '600 30px Arial'; x.fillText(BREEDS[id].n, w / 2, 126, w - 20); }); if (p.dog) k.panel(0.62, 0.26, t, PX + 0.0, 1.36, p.z, Math.PI / 2, g); else k.panel(0.62, 0.26, t, CX - 0.02, 0.5, p.z, -Math.PI / 2, g); }
      // the counter, the leads on the wall, the table of the vet
      k.box(k.c('#5f8f6f', 0.6), 0.7, 1.0, 2.6, 3.3, 0.5, 9.8, g); k.box(k.c('#d9c9a4', 0.5), 0.86, 0.05, 2.8, 3.3, 1.02, 9.8, g); k.box(k.c('#22262a'), 0.06, 0.32, 0.48, 3.25, 1.22, 10.4, g); k.box(k.c('#fbf8ee', 1), 0.22, 0.02, 0.3, 3.2, 1.06, 9.3, g); for (let i = 0; i < 9; i++) { k.box(k.c('#7a5236'), 0.05, 0.05, 0.06, W / 2 - 0.06, 1.9, 8.6 + i * 0.3, g); k.box(k.c(['#b03a2e', '#2f5f8f', '#c8952a', '#3f8f5a'][i % 4], 0.7), 0.02, 0.9, 0.03, W / 2 - 0.08, 1.45, 8.6 + i * 0.3, g); }
      k.box(steel, 1.5, 0.05, 0.75, -3.9, 0.92, 9.9, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(steel, 0.05, 0.9, 0.05, -3.9 + a * 0.68, 0.45, 9.9 + b * 0.3, g); k.box(k.c('#f4f4f0', 0.5), 0.9, 1.9, 0.4, -4.95, 0.95, 11.9, g); k.box(k.c('#c8321f'), 0.05, 0.3, 0.09, -4.48, 1.5, 11.9, g); k.box(k.c('#c8321f'), 0.05, 0.09, 0.3, -4.48, 1.5, 11.9, g);
      k.panel(2.6, 0.7, k.tex(1040, 280, (x, w, h) => { x.fillStyle = '#3f7a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 92px Arial'; x.fillText('Bitte nicht kaufen.', w / 2, 118); x.font = '600 60px Arial'; x.fillText('Bitte mitnehmen.', w / 2, 214); }), 0, 2.75, -D / 2 + 0.03, 0, g); for (let z = -11; z < 13; z += 4) lamp(k, g, 0, H - 0.1, z, 1.5, '#f6f8f2');
    });
    this.block(-W / 2, PX + 0.02, -D / 2, z1 + 0.1); this.block(CX - 0.06, W / 2, -D / 2, z1 + 0.1); this.block(2.85, 3.75, 8.4, 11.2); this.block(-4.75, -3.1, 9.45, 10.35); this.block(-5.2, -4.4, 11.6, 12.2); o.spots(this);
  }
  tick(dt, eye) {
    if (this.todo.length && (this.wait -= dt) <= 0) { this.wait = 0.09; const id = this.todo.pop(), p = penOf(id), A = new Animal(this.group, id, { collar: ANIMALS[id].col, fine: 0.6, shadow: false }); A.home = p; A.put(p.dog ? -4.2 + chance('shelter', id) : 4.1, p.z + (chance('shelter', id + 'z') - 0.5) * 0.9, p.dog ? 1.2 : -1.5, p.dog ? 0.012 : UP); A.pause = chance('shelter', id + 'p') * 5; A.act = chance('shelter', id + 'a') < 0.5 ? 'sit' : 'curl'; for (let i = 0; i < 40; i++) A.pose(0.05, { mode: A.act }); this.pets.set(id, A); }
    for (const [id, A] of this.pets) { if (this.o.gone(id)) { A.hide(); continue; } const p = A.home, d = Math.hypot(eye.x - A.x, eye.z - A.z); if (d > 11) { A.g.visible = d < 24; continue; } this.live(A, p, dt, eye, Math.abs(eye.z - p.z) < 1.5 && d < 4); }
  }
  /** Near: it comes to you. Else it does what it does all day. */
  live(A, p, dt, eye, near) {
    const { S, L } = A.q.p, dog = p.dog, to = Math.atan2(eye.x - A.x, eye.z - A.z); let mode = A.act; if (near) { const x = dog ? PX - 0.18 - L * 0.62 : CX + 0.2 + L * 0.5, left = A.to(dt, x, Math.max(p.z - 0.7, Math.min(p.z + 0.7, eye.z)), S * 3.4); if (left < 0.12) { A.v = 0; const q = Math.atan2(Math.sin(to - A.yaw), Math.cos(to - A.yaw)); A.yaw += q * Math.min(1, dt * 4); mode = A.met || dog && chance('shelter', A.id) < 0.6 ? 'stand' : 'sit'; } else mode = 'stand'; A.pause = 2; } else if ((A.pause -= dt) <= 0) { const n = (A.n = (A.n || 0) + 1), r = chance('shelter:' + A.id, 'act' + n); A.pause = 4 + chance('shelter:' + A.id, 'for' + n) * 9; if (r < 0.4) { A.goal = [(dog ? -3.9 : 4.2) + (chance('shelter:' + A.id, 'x' + n) - 0.5) * (dog ? 1.2 : 0.5), p.z + (chance('shelter:' + A.id, 'z' + n) - 0.5) * 1.1]; A.act = 'stand'; } else { A.goal = null; A.act = r < 0.6 ? 'sit' : r < 0.8 ? 'lie' : 'curl'; } }
    if (!near && A.goal) { if (A.to(dt, A.goal[0], A.goal[1], S * 1.8) < 0.12) { A.goal = null; A.v = 0; A.act = 'sit'; } mode = 'stand'; } else if (!near) A.v = 0; A.pose(dt, { mode, happy: near ? (A.met ? 1 : 0.65) : 0.2, look: near ? to : null });
  }
  dispose() { for (const A of this.pets.values()) A.drop(); this.pets.clear(); super.dispose(); }
}
