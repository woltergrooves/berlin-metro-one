// Berlin Life — life/Bare: your flat as you find it: a mattress, a bulb, a window to the street, a table, and a rubber plant called Egon (roadmap 9).
// Same rules as the big flat (HomeBase.js); what it says comes from First.js. After the first improvements (HomeUpgrades.js) more stands in it.
import { TalkRoom, THREE } from './Talk.js';
import { egon, chair, lamp } from './rooms.js';
import { S, is } from './story.js';
import { clock } from '../state/Clock.js';
import { W as web } from './Call.js';
import { Glass } from '../people/Wardrobe.js';
import { kitchen } from './kitchen.js';
import { LookSheet } from '../ui/LookSheet.js';

/** The same things in the big flat (Interior.js, saves without the story): only what finds a place there. */
export function extras(k, g, W, D) {
  const has = id => web.have.includes(id); if (has('poster')) k.panel(0.7, 1, poster(k), W / 2 - 0.02, 1.7, 1.7, -Math.PI / 2, g).rotation.z = 0.04; if (has('radio')) { k.box(k.c('#5a3a22', 0.5), 0.3, 0.2, 0.15, 0.38, 0.86, -D / 2 + 0.2, g); k.box(k.c('#d9c79a', 0.9), 0.18, 0.14, 0.01, 0.34, 0.86, -D / 2 + 0.28, g); } if (has('lampb')) { k.box(k.c('#22252a', 0.4, 0.5), 0.3, 0.03, 0.3, -W / 2 + 0.3, 0.015, D / 2 - 1.5, g); k.box(k.c('#22252a', 0.4, 0.5), 0.035, 1.7, 0.035, -W / 2 + 0.3, 0.87, D / 2 - 1.5, g); k.box(k.c('#16181a'), 0.28, 0.24, 0.28, -W / 2 + 0.3, 1.78, D / 2 - 1.5, g); }
}
const poster = k => k.tex(350, 500, (x, w, h) => { x.fillStyle = '#e8432f'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6efdc'; x.beginPath(); x.arc(w / 2, 190, 110, 0, 7); x.fill(); x.fillStyle = '#17191c'; x.textAlign = 'center'; x.font = '900 46px Arial'; x.fillText('UNKNOWN', w / 2, 380); x.font = '700 24px Arial'; x.fillText('KELLER 44 · 23:59', w / 2, 430); });
export class Bare extends TalkRoom {
  constructor(o) {
    super({ name: 'Your flat', W: 5.6, D: 7.2, H: 3.1, wall: '#d9d1bf', floor: '#9a7248', ceiling: '#ebe6da', door: 1.2, where: 'Your flat' }); const W = 5.6, D = 7.2; this.block(-W / 2, -1.2, -D / 2, -1.2);
    this.build((k, g) => {
      k.box(k.c('#ebe6d8', 1), 1.4, 0.2, 2, -2, 0.1, -2.4, g); k.box(k.c(is('chair') ? '#7a4a5a' : '#5f7089', 1), 1.42, 0.07, 1.25, -2, 0.22, -2.05, g); k.box(k.c('#fbf9f2', 1), 0.8, 0.12, 0.4, -2, 0.26, -3.15, g);
      const night = clock.minute < 390 || clock.minute > 1230; k.box(k.mat({ color: night ? '#27304a' : '#d5e4ec' }, true), 1.5, 1.6, 0.04, 0.5, 1.75, -D / 2 + 0.02, g); for (const x of [-0.27, 0.5, 1.27]) k.box(k.c('#f2ede0', 0.6), 0.07, 1.7, 0.09, x, 1.75, -D / 2 + 0.05, g); for (const y of [0.92, 1.75, 2.58]) k.box(k.c('#f2ede0', 0.6), 1.62, 0.07, 0.09, 0.5, y, -D / 2 + 0.05, g); k.box(k.c('#e6dfcd'), 1.7, 0.04, 0.24, 0.5, 0.88, -D / 2 + 0.12, g);
      k.box(k.c('#8a6340', 0.7), 0.95, 0.04, 0.6, 2.2, 0.74, -0.8, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(k.c('#6b4a2c'), 0.05, 0.72, 0.05, 2.2 + a * 0.42, 0.36, -0.8 + b * 0.25, g); k.box(k.c('#2b2f33'), 0.012, 0.5, 0.012, 0, 2.85, -0.4, g); k.box(k.mat({ color: '#ffe2a6' }, true), 0.07, 0.1, 0.07, 0, 2.56, -0.4, g); k.box(k.c('#c5bca6', 0.95), 0.44, 0.4, 0.012, 1.2, 2.72, D / 2 - 0.05, g); S.post.filter(p => p[0].startsWith('receipt')).slice(-5).forEach((p, i) => { const q = k.box(k.c('#fbf8ee', 1), 0.13, 0.003, 0.19, 2 + i * 0.09, 0.765 + i * 0.002, -0.8 + (i % 2) * 0.06, g); q.rotation.y = 0.2 - i * 0.13; });
      if (is('lamp')) { k.box(k.c('#33373a', 0.4, 0.6), 0.16, 0.02, 0.16, 2.45, 0.77, -0.98, g); k.box(k.c('#33373a', 0.4, 0.6), 0.02, 0.32, 0.02, 2.45, 0.93, -0.98, g); k.box(k.mat({ color: '#ffd58a' }, true), 0.13, 0.12, 0.13, 2.45, 1.14, -0.98, g); lamp(k, g, 2.45, 1.21, -0.98, 0.02); }
    }); this.block(1.7, 2.8, -1.15, -0.45); if (is('chair')) { chair(this.kit, this.group, 1.35, -0.8, Math.PI / 2, '#7a3f33'); this.block(1.1, 1.6, -1.05, -0.55); }
    this.things(web.have); const dry = clock.dayNumber - (S.water ?? clock.dayNumber) > 7; this.plant = egon(this.kit, this.group, -0.75, -2.9, dry); if (is('pencil')) this.plant.rotation.y = Math.PI / 2; this.block(-1.0, -0.5, -3.2, -2.65); if (dry) { const l = this.kit.box(this.kit.c('#a08a3a'), 0.16, 0.01, 0.08, -0.35, 0.01, -2.4, this.group); l.rotation.y = 0.7; } this.kit.box(this.kit.c('#3f8f5a', 0.7), 0.4, 0.28, 0.3, 2.45, 0.14, 1.2, this.group); this.block(2.2, 2.8, 1, 1.4); this.stove(); this.glass = new Glass(this, { x: -0.55, z: 3.59, yaw: Math.PI, w: 0.72, wall: '#d9d1bf', floor: '#9a7248' }); this.spot(-0.55, 1.4, 3.5, () => (LookSheet.on ? '' : 'Look into the mirror'), () => { this.glass.aim(globalThis.__berlinMetroGame.player); LookSheet.open(); }, 2.5); this.o = o; o.spots(this);
  }
  /** One hot plate on a crate. It is the kitchen (life/kitchen.js). */
  stove() { const k = this.kit, g = this.group, m = k.c('#8a6340', 0.8); k.box(m, 0.44, 0.56, 0.4, 2.5, 0.28, 0.5, g); k.box(k.c('#e9e6dc', 0.4), 0.34, 0.07, 0.3, 2.5, 0.6, 0.5, g); k.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 24), k.c('#1b1d20', 0.6), 2.5, 0.641, 0.5, g); k.mesh(new THREE.CylinderGeometry(0.1, 0.095, 0.11, 24, 1, true), k.c('#aeb4b8', 0.3, 0.7), 2.5, 0.7, 0.5, g); k.box(k.c('#22252a', 0.6), 0.17, 0.018, 0.025, 2.32, 0.74, 0.5, g); this.block(2.28, 2.8, 0.3, 0.7); this.spot(2.45, 0.8, 0.5, () => kitchen.label(), () => kitchen.cook(this, () => { if (!globalThis.BerlinStreet?.charge(300, 'noodles, garlic, a lemon', { where: 'Your flat', src: 'home' })) return; clock.pass(30); globalThis.__berlinMetroGame?.ui?.notify?.('🍝 Noodles from one hot plate. It takes longer and tastes of more'); }), 1.5); }
  tick(dt, eye) { this.glass.update(dt, eye, globalThis.__berlinMetroGame?.player?.yaw || 0); if (LookSheet.on && !this.glass.open) LookSheet.close(); }
  dispose() { this.glass.drop(); LookSheet.close(); super.dispose(); }
  /** What you have bought on the internet (data/web.js). */
  things(L) {
    const k = this.kit, g = this.group, has = id => L.includes(id), M = {}; if (has('rug')) k.panel(2.6, 1.8, k.tex(512, 356, (x, w, h) => { x.fillStyle = '#7a2f2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b566'; x.lineWidth = 10; x.strokeRect(18, 18, w - 36, h - 36); x.fillStyle = '#2f4a5a'; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { x.save(); x.translate(76 + i * 60, 76 + j * 68); x.rotate(Math.PI / 4); x.fillRect(-15, -15, 30, 30); x.restore(); } }), 0.4, 0.012, 0.6, 0, g).rotation.x = -Math.PI / 2;
    if (has('bed')) { const m = k.c('#c89a5e', 0.7); k.box(m, 1.5, 0.1, 0.06, -2, 0.12, -1.36, g); k.box(m, 0.06, 0.14, 2.1, -1.27, 0.12, -2.4, g); k.box(m, 1.5, 0.8, 0.06, -2, 0.4, -3.46, g); } if (has('curtain')) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(k.c(i % 2 ? '#c99a2c' : '#b98a22', 1), 0.1, 2, 0.05 + (i % 2) * 0.03, 0.5 + s * (0.95 - i * 0.09), 1.75, -3.42, g); if (has('radio')) { k.box(k.c('#5a3a22', 0.5), 0.42, 0.24, 0.17, 0.9, 1.02, -3.44, g); k.box(k.c('#d9c79a', 0.9), 0.24, 0.17, 0.01, 0.82, 1.02, -3.35, g); k.box(k.mat({ color: '#ffcf7a' }, true), 0.1, 0.05, 0.01, 1.03, 1.06, -3.35, g); }
    if (has('poster')) k.panel(0.7, 1, poster(k), 2.78, 1.7, 1.6, -Math.PI / 2, g).rotation.z = 0.04; if (has('lampb')) { k.box(k.c('#22252a', 0.4, 0.5), 0.34, 0.03, 0.34, -2.5, 0.015, 2.6, g); k.box(k.c('#22252a', 0.4, 0.5), 0.035, 1.7, 0.035, -2.5, 0.87, 2.6, g); k.box(k.c('#16181a'), 0.3, 0.24, 0.3, -2.5, 1.78, 2.6, g); k.box(k.mat({ color: '#ffe0a0' }, true), 0.22, 0.17, 0.01, -2.5, 1.78, 2.44, g); this.block(-2.8, -2.3, 2.4, 2.8); }
    if (has('chair2')) { chair(k, g, 2.2, -0.15, Math.PI, '#4a6a5a'); this.block(1.95, 2.45, -0.45, 0.1); } if (has('shelf')) { const m = k.c('#8a6340', 0.8); k.box(m, 0.3, 2, 1.6, -2.63, 1, 0.9, g); for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) k.box((M[(i * 7 + r) % 6] ||= k.c(['#7a2f2a', '#2f4a6a', '#d8cfae', '#3f5a3a', '#1f2226', '#a5742c'][(i * 7 + r) % 6], 0.9)), 0.2, 0.24 + ((i * 5 + r) % 4) * 0.02, 0.045, -2.5, 0.28 + r * 0.38, 0.18 + i * 0.056, g); this.block(-2.8, -2.45, 0.1, 1.7); }
  }
  sleepSpot(fn) { this.spot(-1.5, 0.4, -2.2, 'Sleep until 08:00', fn, 2.3); }
  egonSpot(label, fn) { this.spot(-0.75, 0.9, -2.9, label, fn, 1.9); }
  tableSpot(label, fn) { this.spot(2.2, 0.8, -0.8, label, fn, 1.7); }
  doorSpot(label, fn) { this.spot(1.2, 1.2, 3.5, label, fn, 1.3); }
  crate(h) { this.spot(2.45, 0.3, 1.2, () => { const q = h().info() || {}; return q.pfand ? `♻ Put ${q.pfand} empties in the crate` : q.items ? `Put ${q.items} things away` : q.storedPfand ? `♻ Take ${q.storedPfand} empties along` : q.stored ? `Take your ${q.stored} things` : 'An empty crate'; }, () => { const q = h().info() || {}; if (q.pfand) h().storePfand(); else if (q.items) h().storeItems(); else if (q.storedPfand) h().takePfand(); else if (q.stored) h().takeItems(); }, 1.7); }
  /** Out of the door is the landing, not the street. */
  leaving(x, z) { if (super.leaving(x, z)) this.o.first.down(); return false; }
}
