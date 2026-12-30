// Berlin Life — life/auctionroom: the room of Auktionshaus Zenk on a Thursday evening (roadmap 43): a desk with a hammer, a lamp on the thing that is being sold, four rows of chairs. How the bidding goes: Sale in state/Trade.js. What is bought and paid: life/Trade.js.
//   new Hall3({ fans, lots() → [{ g, own, key, n }], over() a lot is done, won(lot, cents), sold(lot, cents, who), money(), spots(room) })      begin() the evening starts      sale   the lot under the hammer, or null
import { THREE, TalkRoom, euro, note } from './Talk.js';
import { chair, lamp } from './rooms.js';
import { thing } from './things3d.js';
import { AUCTION } from '../data/collect.js';
import { chance } from '../state/Chance.js';
import { goods } from '../state/Goods.js';
import { Sale } from '../state/Trade.js';

const PI = Math.PI, KIND = ['f_old', 'm_suit', 'f_long', 'm_old', 'f_office', 'm_parka', 'f_sweater'], fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length];
export class Hall3 extends TalkRoom {
  constructor(o) {
    const W = 9.6, D = 12, H = 3.9; super({ name: 'Auktionshaus Zenk', W, D, H, wall: '#7a2a2c', floor: '#7a5636', ceiling: '#e4dac4', door: 3.4, where: 'Auktionshaus Zenk', src: 'trade', reach: 9 }); this.o2 = o; const S = -D / 2;
    this.build((k, g) => {
      const wood = k.c('#4a2c1a', 0.45), light = k.c('#8a5a30', 0.4), gold = k.c('#c9a24b', 0.3, 0.8), dark = k.c('#17181a', 0.7), cream = k.c('#e9dfc6', 0.8); for (const s of [-1, 1]) { k.box(wood, 0.05, 1.1, D, s * (W / 2 - 0.02), 0.55, 0, g); k.box(gold, 0.055, 0.03, D, s * (W / 2 - 0.03), 1.12, 0, g); } k.box(wood, W, 1.1, 0.05, 0, 0.55, S + 0.02, g); k.box(light, W, 0.2, 2.6, 0, 0.1, S + 1.3, g);
      k.box(wood, 1.3, 1.15, 0.6, -1.9, 0.78, S + 1.5, g); k.box(light, 1.45, 0.05, 0.75, -1.9, 1.38, S + 1.5, g); k.box(gold, 0.5, 0.5, 0.02, -1.9, 0.85, S + 1.81, g); k.box(k.c('#e8f0f2', 0.1), 0.06, 0.13, 0.06, -2.35, 1.47, S + 1.5, g); const h = k.mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 14), wood, -1.55, 1.45, S + 1.55, g); h.rotation.z = PI / 2; k.box(wood, 0.02, 0.02, 0.2, -1.55, 1.44, S + 1.66, g);
      k.box(k.c('#2a1a1c', 0.95), 0.62, 1.05, 0.62, 0.9, 0.72, S + 1.4, g); k.box(cream, 0.66, 0.03, 0.66, 0.9, 1.26, S + 1.4, g); k.mesh(new THREE.ConeGeometry(0.17, 0.2, 20, 1, true), gold, 0.9, 2.95, S + 1.4, g); k.mesh(new THREE.SphereGeometry(0.05, 12, 8), k.mat({ color: '#fff0cc' }, true), 0.9, 2.86, S + 1.4, g); k.box(dark, 0.012, 0.9, 0.012, 0.9, 3.45, S + 1.4, g);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) if (i !== 3 || r % 2) chair(k, g, -3.5 + i * 0.95 + (i > 2 ? 0.8 : 0), -1.3 + r * 1.25, PI, '#6a2a2c');
      const old = [['#3a4a3a', 0.9, 1.2], ['#5a4a32', 1.4, 1], ['#2f3f52', 0.8, 0.8], ['#6a5a42', 1.1, 1.4]]; old.forEach(([c, w, q], i) => { for (const s of [-1, 1]) { const Z = -3.4 + i * 2.3; k.box(gold, 0.05, q + 0.16, w + 0.16, s * (W / 2 - 0.03), 2.25, Z, g); k.box(k.c(c, 0.6), 0.055, q, w, s * (W / 2 - 0.035), 2.25, Z, g); k.box(k.c('#c9b48a', 0.7), 0.058, q * 0.22, w * (0.3 + i * 0.12), s * (W / 2 - 0.036), 2.2 + (i % 2) * 0.16, Z + 0.1, g); } });
      k.panel(4.4, 0.62, k.tex(1100, 155, (c, w, q) => { c.fillStyle = '#5a1c1f'; c.fillRect(0, 0, w, q); c.fillStyle = '#e9cf9a'; c.font = '700 84px Georgia, serif'; c.textAlign = 'center'; c.fillText('AUKTIONSHAUS ZENK', w / 2, 108, w - 40); }), 0, 3.15, S + 0.06, 0, g); for (const [x, z] of [[-2.4, -1], [2.4, -1], [0, 2.6]]) lamp(k, g, x, H - 0.1, z, 1.1, '#ffdfa6');
      k.box(light, 1.6, 0.76, 0.6, -3.7, 0.38, D / 2 - 0.9, g); for (let i = 0; i < 9; i++) k.box(k.c(['#c9b27a', '#7a2f2a', '#e9e2cf', '#2f4a63'][i % 4], 0.8), 0.16, 0.1 + (i % 3) * 0.05, 0.12, -4.3 + i * 0.15, 0.83, D / 2 - 0.9, g);
    }); this.block(-W / 2, W / 2, S, S + 2.55); for (let r = 0; r < 4; r++) { this.block(-3.8, -1.3, -1.55 + r * 1.25, -1.05 + r * 1.25); this.block(0.15, 3.3, -1.55 + r * 1.25, -1.05 + r * 1.25); } this.block(-4.6, -2.8, D / 2 - 1.25, D / 2 - 0.55);
    this.boss = this.person({ x: -1.9, y: 0.2, z: S + 0.9, yaw: 0, kind: 'f_office', seed: 9451, name: 'Rosalie Zenk', watch: false }); this.folk = o.fans.map((f, i) => { const w = this.person({ x: [-2.55, 0.15 + 1, 2.05][i], z: -1.3 + [0, 0, 1.25][i], yaw: PI, kind: f.k, seed: f.seed, name: f.n, sit: true, seat: 0.45, watch: false }); w.fan = f; return w; }); for (let i = 0; i < 7; i++) this.folk.push(this.person({ x: [-3.5, -1.6, 2.05, 3.0, -2.55, 1.1, -3.5][i], z: -1.3 + [1, 1, 2, 2, 2, 3, 3][i] * 1.25, yaw: PI, kind: KIND[i], seed: 9980 + i, sit: true, seat: 0.45, watch: false })); this.holder = new THREE.Group(); this.holder.position.set(0.9, 1.28, S + 1.4); this.group.add(this.holder); o.spots(this);
  }
  begin() { if (!this.sale) this.lot(); }
  show(g) { this.holder.clear(); if (g) thing(this.kit, this.holder, goods.type(g.t), 0, 0, 0, 0.2, 1.5); }
  lot() { const L = this.o2.lots(), q = L[0]; this.sale = null; this.show(null); if (!q) { if (!this.ended) { this.ended = 1; this.play(c => c.ask(...AUCTION.done, this.boss)); } return; } this.show(q.g); this.sale = new Sale(q.g, q.key, q.own); this.q = q; note(fill(of(AUCTION.lot, q.key, 'lot'), { n: q.n, thing: goods.short(q.g), how: `${goods.state(q.g)}.`, p: euro(this.sale.p) })); if (q.own) setTimeout(() => { if (this.q === q && this.sale) note(AUCTION.own); }, 2600); }
  /** While something is being sold the button is your hand, wherever you look. */
  focus(x, z, yaw) { const s = this.sale; if (s && !this.talker.on) { if (s.over || s.own) return { label: () => '…', fn: () => {} }; return { label: () => (s.at === 'you' ? `${euro(s.p)} · you have it` : `Bid ${euro(s.next)}`), fn: () => this.hand() }; } return super.focus(x, z, yaw); }
  hand() { const s = this.sale; if (!s || s.at === 'you') return; if (this.o2.money() < s.next * 1.2) return void note(AUCTION.poor); if (s.bid()) note(`✋ ${euro(s.p)}. Everybody looks at you, and away again`); }
  tick(dt) {
    this.holder.rotation.y += dt * 0.5; if (this.next !== undefined && (this.next -= dt) < 0) { this.next = undefined; this.lot(); } const s = this.sale; if (!s || s.over) return; const e = s.step(Math.min(dt, 0.2)); if (!e) return; if (e.k === 'bid') { note(fill(e.who ? AUCTION.bids[2] : of(AUCTION.bids.filter((_, i) => i !== 2), this.q.key, 'bid', s.p), { p: euro(s.p), who: e.who })); return; } if (e.k === 'call') return void note(`${AUCTION.call[e.n]}${s.at ? ` ${euro(s.p)}` : ''}`);
    const q = this.q; this.sale = null; if (!q.own) this.o2.over(); if (e.who === 'you') this.o2.won(q, s.p); else this.o2.sold(q, s.p, e.who ? e.who.n : null); this.next = 3.2;
  }
}
