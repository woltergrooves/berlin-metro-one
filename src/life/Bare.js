// Berlin Life — life/Bare: your flat as you find it: a mattress, a bulb, a window to the street, a table, and a rubber plant called Egon (roadmap 9).
// Same rules as the big flat (HomeBase.js); what it says comes from First.js. After the first improvements (HomeUpgradesV1.js) more stands in it.
import { TalkRoom } from './Talk.js';
import { egon, chair, lamp } from './rooms.js';
import { S, is } from './story.js';
import { clock } from '../state/Clock.js';

export class Bare extends TalkRoom {
  constructor(o) {
    super({ name: 'Your flat', W: 5.6, D: 7.2, H: 3.1, wall: '#d9d1bf', floor: '#9a7248', ceiling: '#ebe6da', door: 1.2, where: 'Your flat' }); const W = 5.6, D = 7.2; this.block(-W / 2, -1.2, -D / 2, -1.2);
    this.build((k, g) => {
      k.box(k.c('#ebe6d8', 1), 1.4, 0.2, 2, -2, 0.1, -2.4, g); k.box(k.c(is('chair') ? '#7a4a5a' : '#5f7089', 1), 1.42, 0.07, 1.25, -2, 0.22, -2.05, g); k.box(k.c('#fbf9f2', 1), 0.8, 0.12, 0.4, -2, 0.26, -3.15, g);
      const night = clock.minute < 390 || clock.minute > 1230; k.box(k.mat({ color: night ? '#27304a' : '#d5e4ec' }, true), 1.5, 1.6, 0.04, 0.5, 1.75, -D / 2 + 0.02, g); for (const x of [-0.27, 0.5, 1.27]) k.box(k.c('#f2ede0', 0.6), 0.07, 1.7, 0.09, x, 1.75, -D / 2 + 0.05, g); for (const y of [0.92, 1.75, 2.58]) k.box(k.c('#f2ede0', 0.6), 1.62, 0.07, 0.09, 0.5, y, -D / 2 + 0.05, g); k.box(k.c('#e6dfcd'), 1.7, 0.04, 0.24, 0.5, 0.88, -D / 2 + 0.12, g);
      k.box(k.c('#8a6340', 0.7), 0.95, 0.04, 0.6, 2.2, 0.74, -0.8, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(k.c('#6b4a2c'), 0.05, 0.72, 0.05, 2.2 + a * 0.42, 0.36, -0.8 + b * 0.25, g); k.box(k.c('#2b2f33'), 0.012, 0.5, 0.012, 0, 2.85, -0.4, g); k.box(k.mat({ color: '#ffe2a6' }, true), 0.07, 0.1, 0.07, 0, 2.56, -0.4, g); k.box(k.c('#c5bca6', 0.95), 0.44, 0.4, 0.012, 1.2, 2.72, D / 2 - 0.05, g); S.post.filter(p => p[0].startsWith('receipt')).slice(-5).forEach((p, i) => { const q = k.box(k.c('#fbf8ee', 1), 0.13, 0.003, 0.19, 2 + i * 0.09, 0.765 + i * 0.002, -0.8 + (i % 2) * 0.06, g); q.rotation.y = 0.2 - i * 0.13; });
      if (is('lamp')) { k.box(k.c('#33373a', 0.4, 0.6), 0.16, 0.02, 0.16, 2.45, 0.77, -0.98, g); k.box(k.c('#33373a', 0.4, 0.6), 0.02, 0.32, 0.02, 2.45, 0.93, -0.98, g); k.box(k.mat({ color: '#ffd58a' }, true), 0.13, 0.12, 0.13, 2.45, 1.14, -0.98, g); lamp(k, g, 2.45, 1.21, -0.98, 0.02); }
    }); this.block(1.7, 2.8, -1.15, -0.45); if (is('chair')) { chair(this.kit, this.group, 1.35, -0.8, Math.PI / 2, '#7a3f33'); this.block(1.1, 1.6, -1.05, -0.55); }
    const dry = clock.dayNumber - (S.water ?? clock.dayNumber) > 7; this.plant = egon(this.kit, this.group, -0.75, -2.9, dry); if (is('pencil')) this.plant.rotation.y = Math.PI / 2; this.block(-1.0, -0.5, -3.2, -2.65); if (dry) { const l = this.kit.box(this.kit.c('#a08a3a'), 0.16, 0.01, 0.08, -0.35, 0.01, -2.4, this.group); l.rotation.y = 0.7; } this.kit.box(this.kit.c('#3f8f5a', 0.7), 0.4, 0.28, 0.3, 2.45, 0.14, 1.2, this.group); this.block(2.2, 2.8, 1, 1.4); this.o = o; o.spots(this);
  }
  sleepSpot(fn) { this.spot(-1.5, 0.4, -2.2, 'Sleep until 08:00', fn, 2.3); }
  egonSpot(label, fn) { this.spot(-0.75, 0.9, -2.9, label, fn, 1.9); }
  tableSpot(label, fn) { this.spot(2.2, 0.8, -0.8, label, fn, 1.7); }
  doorSpot(label, fn) { this.spot(1.2, 1.2, 3.5, label, fn, 1.3); }
  crate(h) { this.spot(2.45, 0.3, 1.2, () => { const q = h().info() || {}; return q.pfand ? `♻ Put ${q.pfand} empties in the crate` : q.items ? `Put ${q.items} things away` : q.storedPfand ? `♻ Take ${q.storedPfand} empties along` : q.stored ? `Take your ${q.stored} things` : 'An empty crate'; }, () => { const q = h().info() || {}; if (q.pfand) h().storePfand(); else if (q.items) h().storeItems(); else if (q.storedPfand) h().takePfand(); else if (q.stored) h().takeItems(); }, 1.7); }
  /** Out of the door is the landing, not the street. */
  leaving(x, z) { if (super.leaving(x, z)) this.o.first.down(); return false; }
}
