// Berlin Life — life/CarLots: the two places where cars are sold (roadmap 13c): the yard by the Ringbahn at Südkreuz and the salon near Westend. Texts, places and what may stand there: data/cars.js (LOTS).
// Five cars, new ones every week of the city, the same for everybody. You walk up to one, the seller walks up to you. He also buys: 85% of what a car is worth, never more than 85% of what you paid.
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
import { Walker } from '../people/Crowd.js';
import { OwnCar } from '../city/OwnCar.js';
import { U } from '../city/CityMaterials.js';
import { cars } from '../state/Cars.js';
import { worn } from '../state/Damage.js';
import { CARS, MOTOR } from '../data/economy.js';
import { DRIVE, PAINTS, SAYS, SIZE } from '../data/cars.js';
import { nameOf, yearOf } from '../data/carNames.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { euro, note } from './Talk.js';
import { weekNo } from './Cars.js';

const GAP = 4.7, OUT = 2.4;   // metres between two cars, how far they stand in front of the middle
export class Lot {
  constructor(o, d) { this.o = o; this.d = d; this.c = Math.cos(d.a); this.s = Math.sin(d.a); this.t = 0; this.cars = new Map(); this.n = 0; }
  at2(u, v) { return [this.d.x + this.c * u - this.s * v, this.d.z + this.s * u + this.c * v]; }
  get open() { const h = clock.minute / 60; return h >= this.d.hours[0] && h < this.d.hours[1]; }
  /** What stands here this week: [{ key, i, k, col, dent, price }] */
  stock() {
    const w = weekNo(), used = {}, L = []; this.d.slots.forEach((K, i) => { const h = n => chance(`lot:${this.d.id}:${i}`, n, w), free = K.filter(k => !used[k]); const k = (free.length ? free : K)[Math.floor(h('kind') * (free.length || K.length))]; used[k] = 1; const dent = Math.floor(h('dent') * this.d.worn), key = `${this.d.id}:${w}:${i}`; if (cars.data.seen[key]) return; L.push({ key, i, k, col: PAINTS[k][Math.floor(h('col') * PAINTS[k].length)], dent, price: Math.round(CARS[k].price * (0.97 + 0.08 * h('price')) * (1 - dent * MOTOR.dent) / 1000) * 1000 }); }); return L;
  }
  update(dt, x, z) {
    const d = Math.hypot(x - this.d.x, z - this.d.z); if ((this.t -= dt) <= 0) { this.t = 0.6; this.tick(d); } if (!this.g) return; this.g.visible = d < 330; this.glow.opacity = U.night.value * 0.5; const near = d < 70, w = this.man; if (!w) return;
    const T = this.o._t, mine = T?.T?.who === w; if (d < 24 && this.want && !mine) { if (!w.target && Math.hypot(this.want[0] - w.pos.x, this.want[1] - w.pos.z) > 1.1) w.to(...this.want); } else if (!this.want && !w.target && !mine && Math.hypot(this.home[0] - w.pos.x, this.home[1] - w.pos.z) > 1.4) w.to(...this.home);
    if (near) { const e = this.o.eye(); if (d < 24 && !w.target) w.face = Math.atan2(x - w.pos.x, z - w.pos.z); w.talk = !!mine; w.update(dt, e, 60); }
  }
  tick(d) {
    const { stream } = this.o.city; if (d > 380) { if (this.g) this.clear(); return; } const t = stream.loaded(this.d.x, this.d.z, 30) ? stream.tileAt(this.d.x, this.d.z) : null; if (!t || !this.o.city.life.lists.has(t)) return; if (!this.g) this.build(); if (this.tile !== t) { this.tile = t; this.o.clear(this.d.x, this.d.z, 14); this.solid(stream); for (const q of this.cars.values()) q.q = null; }
    const L = this.stock(), have = new Set(L.map(q => q.key)); for (const [key, q] of [...this.cars]) if (!have.has(key)) this.remove(key, q);
    for (const s of L) { let q = this.cars.get(s.key); if (!q) { const v = (s.i - 2) * GAP, [x, z] = this.at2(OUT, v), a = this.d.a - 0.24; q = { ...s, x, z, a, body: new OwnCar(this.o.city.root, { k: s.k, col: s.col, holder: this.d.sign[0], dmg: s.dent ? worn(s.k, s.dent, s.key) : null }) }; q.body.at(x, 0.1, z, a); q.body.tag(euro(s.price), `${yearOf(s.k)} · ${CARS[s.k].burns}`); this.cars.set(s.key, q); } if (!q.q) q.q = this.o.show(s.k, q.x, q.z, q.a); q.body.see(d < 260); if (q.q) q.body.at(q.q[0], q.q[1], q.q[2], -q.q[3], q.q.rot || null); }
    if (this.open && !this.man) { const [x, z] = this.home; this.man = new Walker(this.o.city.root, { x, y: 0.1, z, yaw: Math.atan2(this.c, this.s), kind: this.d.who.k, seed: this.d.who.seed, speed: 1.7 }); this.man.name = this.d.who.name; } else if (!this.open && this.man && !this.o._t?.on) { this.man.drop(); this.man = null; }
  }
  remove(key, q) { if (q.q) this.o.lift(q.q); q.body.drop(); this.cars.delete(key); }
  clear() { for (const [k, q] of [...this.cars]) this.remove(k, q); this.g.removeFromParent(); this.kit.dispose(); this.g = null; this.tile = null; this.man?.drop(); this.man = null; }
  get home() { return this.at2(this.d.hut ? -2.6 : -2.2, this.d.hut ? 3.6 : 1.5); }
  solid(S) { const B = (u0, v0, u1, v1) => { const P = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(q => this.at2(...q)); P.forEach((p, i) => S.block(...p, ...P[(i + 1) % 4])); }; if (this.d.hut) B(-7.3, -2.7, -4.7, 2.7); else { B(-5.9, -12, -5.6, 12); B(-4.2, 3, -3.4, 5.4); for (const v of [-12, 12]) B(5.3, v - 0.2, 5.7, v + 0.2); } }

  // ── What it looks like: u to the street, v along it ──
  build() {
    const g = (this.g = new THREE.Group()), k = (this.kit = new Kit(g)), b = new THREE.Group(), d = this.d; g.name = 'CarLot_' + d.id; g.position.set(d.x, 0.1, d.z); g.rotation.y = -d.a; this.o.city.root.add(g); this.glow = k.mat({ color: '#ffd9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: k.tex(64, 64, (x, w) => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#666'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); }) }, true);
    const dark = k.c('#2b2f33', 0.7), steel = k.c('#8d959a', 0.4, 0.6), lamp = k.mat({ color: '#fff0cf' }, true), board = (w, h, ink, bg, y, u, big) => { const t = k.tex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink; x.font = `900 ${big}px Arial`; x.fillText(d.sign[0], W / 2, H * 0.42, W - 60); x.font = `700 ${big * 0.33}px Arial`; x.fillText(d.sign[1], W / 2, H * 0.8, W - 60); }); k.panel(w, h, t, u, y, 0, Math.PI / 2, g, true); };
    if (d.hut) {
      k.box(k.c('#d9dcd6', 0.8), 2.5, 2.5, 5.3, -6, 1.35, 0, b); k.box(dark, 2.6, 0.12, 5.4, -6, 2.64, 0, b); k.box(k.c('#1f2a33', 0.15, 0.3), 0.05, 1, 1.7, -4.74, 1.55, -1.3, b); k.box(k.c('#5a7a8a', 0.6), 0.06, 2, 0.9, -4.74, 1.1, 1.3, b); k.box(steel, 0.8, 0.14, 1.3, -4.4, 0.12, 1.3, b); k.box(dark, 0.16, 1, 0.16, -6, 3.1, -2, b); k.box(dark, 0.16, 1, 0.16, -6, 3.1, 2, b); k.box(k.c('#b3261e', 0.6), 0.1, 1.3, 5.6, -5.94, 3.75, 0, b); board(5.4, 1.15, '#fff6d8', '#b3261e', 3.75, -5.87, 150);
      const chair = k.c('#e9e6dc', 0.8); for (const v of [3.2, 4.1]) { k.box(chair, 0.45, 0.05, 0.45, -4.6, 0.42, v, b); k.box(chair, 0.05, 0.5, 0.45, -4.83, 0.68, v, b); for (const [q, r] of [[-0.2, -0.2], [-0.2, 0.2], [0.2, -0.2], [0.2, 0.2]]) k.box(chair, 0.04, 0.42, 0.04, -4.6 + q, 0.21, v + r, b); } const tyre = new THREE.TorusGeometry(0.24, 0.1, 8, 18).rotateX(Math.PI / 2); for (let i = 0; i < 9; i++) k.mesh(tyre, k.c('#17181a', 0.95), -6.4 + (i % 3 === 0 ? 0.1 : 0), 0.1 + (i % 4) * 0.2, -3.6 - (i / 4 | 0) * 0.65, b);
      const P = [[7.4, -12], [7.4, 0], [7.4, 12], [-3.6, -12], [-3.6, 12]], C = ['#d8352a', '#f0c419', '#2f7ac0', '#f4f2ea', '#3f9a4a'], F = C.map(c => []); for (const [u, v] of P) k.mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.6, 8), steel, u, 2.3, v, b); const line = ([u0, v0], [u1, v1]) => { const n = Math.round(Math.hypot(u1 - u0, v1 - v0) / 0.42); for (let i = 1; i < n; i++) { const f = i / n, y = 4.5 - Math.sin(Math.PI * f) * 0.75, u = u0 + (u1 - u0) * f, v = v0 + (v1 - v0) * f, l = Math.hypot(u1 - u0, v1 - v0), tu = (u1 - u0) / l * 0.13, tv = (v1 - v0) / l * 0.13, w = Math.sin(i * 1.9) * 0.05; F[i % 5].push(u - tu, y, v - tv, u + tu, y, v + tv, u - tv * w * 8, y - 0.3, v + tu * w * 8); if (i % 5 === 2) k.box(lamp, 0.07, 0.09, 0.07, u, y - 0.05, v, b); } }; line(P[3], P[0]); line(P[0], P[1]); line(P[1], P[2]); line(P[2], P[4]); line(P[3], P[1]); line(P[4], P[1]);
      F.forEach((q, i) => { const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); f.computeVertexNormals(); k.mesh(f, k.mat({ color: C[i], roughness: 0.9, side: THREE.DoubleSide }), 0, 0, 0, g); });
    } else {
      k.box(k.c('#4a4e52', 0.28, 0.1), 12.4, 0.03, 25, 0, 0.015, 0, b); k.box(k.c('#e9eae8', 0.5), 12.6, 0.34, 25.6, 0, 3.95, 0, b); k.box(dark, 0.22, 3.8, 24.6, -5.75, 1.9, 0, b); for (const v of [-12, 12]) k.box(k.c('#e9eae8', 0.5), 0.36, 3.8, 0.36, 5.5, 1.9, v, b); for (const v of [-9.4, -4.7, 0, 4.7, 9.4]) { k.box(lamp, 7.6, 0.04, 0.16, 1.2, 3.76, v, b); } const oak = k.c('#8a6a48', 0.6); k.box(oak, 0.1, 2.6, 7, -5.58, 1.7, -6.8, b); k.box(oak, 0.8, 1.02, 2.4, -3.8, 0.52, 4.2, b); k.box(k.c('#f4f3ee', 0.3), 0.9, 0.04, 2.5, -3.8, 1.05, 4.2, b); k.box(k.c('#1c2024', 0.5), 0.12, 0.3, 0.5, -3.8, 1.22, 4.5, b); for (const v of [8.2, 9.6]) { k.box(k.c('#7d2b2b', 0.8), 0.8, 0.36, 1.1, -4.4, 0.3, v, b); k.box(k.c('#7d2b2b', 0.8), 0.2, 0.5, 1.1, -4.8, 0.62, v, b); }
      k.box(dark, 0.06, 0.9, 11, 6.34, 4.5, 0, b); board(10.6, 0.84, '#f3efe2', '#14171a', 4.5, 6.39, 62); const gl = k.mat({ color: '#9fb6bd', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.4, depthWrite: false, side: THREE.DoubleSide }); for (const v of [-12.1, 12.1]) k.box(gl, 10.6, 3.6, 0.03, 0.1, 1.9, v, g);
    }
    k.bake(b); g.add(b); for (const o of b.children) o.castShadow = o.receiveShadow = true; for (const v of [-9.4, -4.7, 0, 4.7, 9.4]) { const o = k.mesh(new THREE.PlaneGeometry(9, 6), this.glow, 2.4, 0.05, v, g); o.rotation.x = -Math.PI / 2; o.renderOrder = 3; }
  }

  // ── What you can do ──
  at(x, z) {
    if (!this.g || Math.hypot(x - this.d.x, z - this.d.z) > 22) { this.want = null; return null; } let b = null, bd = 1.7; for (const q of this.cars.values()) { const c = Math.cos(q.a), s = Math.sin(q.a), dx = x - q.x, dz = z - q.z, [L, W] = SIZE[q.k], e = Math.hypot(Math.max(0, Math.abs(dx * c + dz * s) - L / 2), Math.max(0, Math.abs(-dx * s + dz * c) - W / 2)); if (e < bd) { bd = e; b = q; } }
    const w = this.man; if (w && Math.hypot(w.pos.x - x, w.pos.z - z) < 2.1 && (!b || this.o.list.length && bd > 1)) return { text: `Talk to ${this.d.who.name}`, fn: () => this.sell() };
    if (!b) { this.want = null; return null; } if (!this.open) return { text: `${nameOf(b.k)} · ${euro(b.price)} · open from ${this.d.hours[0]}`, fn: () => note(`${this.d.name}: ${this.d.hours[0]} to ${this.d.hours[1]}. The cars are asleep`) }; { const f = Math.hypot(x - b.x, z - b.z) || 1, px = x + (z - b.z) / f * 1.3, pz = z - (x - b.x) / f * 1.3; if (!this.want || Math.hypot(this.want[0] - px, this.want[1] - pz) > 2.2) this.want = this.o.city.stream.free(px, pz, 0.4) ? [px, pz] : [x + (x - b.x) / f, z + (z - b.z) / f]; } return { text: `${nameOf(b.k)} · ${euro(b.price)}`, fn: () => this.deal(b) };
  }
  hello() { const n = cars.data.seen['hi:' + this.d.id] || 0; cars.data.seen['hi:' + this.d.id] = n + 1; cars.store(); return this.d.hello[Math.min(n, 1 + n % (this.d.hello.length - 1))]; }
  greeted() { const d = clock.dayNumber; if (this.hi === d) return true; this.hi = d; return false; }
  deal(q) {
    const w = this.man, d = this.d, T = this.o.talker; T.where = d.name; T.play(async c => {
      if (!this.greeted()) await c.ask(this.hello(), ['Good day'], w); let price = q.price; await c.ask(SAYS[q.k][0], ['Go on'], w); const v = DRIVE[q.k], S = CARS[q.k], facts = `${nameOf(q.k)}, ${yearOf(q.k)}. ${v.top > 18 ? 'Fast' : v.top < 14.5 ? 'Slow, but sure of itself' : 'Quick enough'}. Boot: ${['none', 'small', 'fair', 'large', 'huge'][S.boot]}. ${S.use} ${S.burns === 'power' ? 'kWh' : 'litres'} for 100 km. ${euro(S.week)} a week for tax and insurance. ${S.kutsche > 1 ? `Kutsche pays ${Math.round((S.kutsche - 1) * 100)}% more in it.` : S.kutsche ? 'Kutsche takes it.' : 'Kutsche does not want it.'}`;
      for (;;) {
        const mine = this.trade(), A = [`I will take it · ${euro(price)}`, 'What is wrong with it?', 'And the price?', ...(mine ? [`Take my ${nameOf(mine.k)} for ${euro(cars.offer(mine))}`] : []), 'I am only looking'], a = A[await c.ask(facts, A, w)];
        if (a === A.at(-1)) return void await c.ask(d.bye, ['Goodbye'], w); if (/wrong/.test(a)) { await c.ask(`${SAYS[q.k][1]}${q.dent > 3 ? ' You also count ' + q.dent + ' dents.' : ''}`, ['Honest, at least'], w); continue; }
        if (/price/.test(a)) { const n = this.o.haggle(q.key, price); if (n && n < price) { price = n; await c.ask(`${d.down[q.i % 2]}${euro(price)}.”`, ['That sounds better'], w); } else await c.ask(d.stay, ['I see'], w); continue; }
        if (/^Take my/.test(a)) { await this.swap(c, mine, w); continue; }
        if (!this.o.papers()) return void await c.ask(d.no, ['Room 14'], w); if (c.money() < price) { await c.ask(d.poor, ['I know'], w); continue; }
        cars.data.seen[q.key] = 1; const got = await this.o.sign(c, { k: q.k, col: q.col, price, dent: q.dent, key: q.key, fuel: 0.05, x: q.x, z: q.z, a: q.a, where: d.name, holder: d.sign[0] }); if (!got) { delete cars.data.seen[q.key]; return; } cars.store(); const p = this.cars.get(q.key); if (p) this.remove(q.key, p); this.o.t = 0; this.want = null; return void await c.ask(d.paid, ['Thank you'], w);
      }
    }, w);
  }
  /** A car of yours that stands close enough to sell. */
  trade() { const D = this.d; return this.o.list.find(c => !c.dead && !c.gift && !(c.held >= clock.dayNumber) && Math.hypot(c.x - D.x, c.z - D.z) < 55) || null; }
  async swap(c, m, w) {
    const p = cars.offer(m); if (await c.ask(`He walks round it once. He knocks on the roof. “${euro(p)}. It was worth ${euro(cars.worth(m))}, but that was before I had it.”`.replace('He walks', this.d.hut ? 'He walks' : 'She walks').replace('He knocks', this.d.hut ? 'He knocks' : 'She knocks'), [`Sell it · ${euro(p)}`, 'No, I will keep it'], w)) return false; const r = cars.sell(m.id, this.d.name); this.o.forget(m.id); if (!r) return false; const s = globalThis.__berlinMetroGame?.metroEconomy, n = Object.keys(r.boot); if (s && n.length) { s.surfaceItems ??= {}; for (const id of n) s.surfaceItems[id] = (s.surfaceItems[id] || 0) + r.boot[id]; globalThis.BerlinStreet?.earn(0); }
    note(`🔑 Sold · +${euro(r.cents)}${n.length ? ' · what was in the boot is in your bag' : ''}`); await c.ask('You put the key on the table. It is lighter than you thought, and so are you.', ['Goodbye, car'], w); return true;
  }
  sell() { const w = this.man, d = this.d; this.o.talker.where = d.name; this.o.talker.play(async c => { if (!this.greeted()) await c.ask(this.hello(), ['Good day'], w); const m = this.trade(); if (!m && this.o.list.some(q => q.gift && Math.hypot(q.x - d.x, q.z - d.z) < 55)) return void await c.ask('“That one belonged to somebody,” you hear, after one look. “A car with a story I do not buy. The story always comes back and wants to drive it.”', ['I see'], w); if (!m) return void await c.ask(d.hut ? '“If you want to sell something, bring it. On its own wheels, if possible.”' : '“We also buy. It would have to stand here in front of the door. And not leak.”', ['I see'], w); await this.swap(c, m, w); }, w); }
}
