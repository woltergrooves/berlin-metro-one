// Berlin Life — life/CarMeet: on Friday and Saturday evening beautiful cars stand in a row on the car park under the Funkturm (roadmap 13d). Who and what: MEET in data/garage.js. Which cars follows from the week of the city, so everybody sees the same.
// There is a gap in the row. Put your own car into it and Moni says what they think of it: once an evening, out of what it is, what you have done to it and what is broken. No money, only a name.
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
import { Walker } from '../people/Crowd.js';
import { OwnCar } from '../city/OwnCar.js';
import { U } from '../city/CityMaterials.js';
import { cars } from '../state/Cars.js';
import { CARS } from '../data/economy.js';
import { PAINTS, SIZE } from '../data/cars.js';
import { GLOWS, MEET } from '../data/garage.js';
import { nameOf, yearOf } from '../data/carNames.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { self } from '../state/Self.js';
import { note } from './Talk.js';

const GAP = 3.9, SLOTS = 8, MINE = 4, week = () => Math.floor((clock.dayNumber - 1) / 7), OLD = /^(stroke|cabrio|volt|banger|taxi|hot)$/;
/** What stands there in this week: [{ i, k, col, tune, who }] */
export function row(w) { const used = {}, K = Object.keys(CARS).filter(k => k !== 'city' && k !== 'van'); return Array.from({ length: SLOTS }, (_, i) => i).filter(i => i !== MINE).map((i, n) => { const h = q => chance(`meet:${n}`, q, w); let j = Math.floor(h('kind') * K.length); while (used[K[j]]) j = (j + 1) % K.length; const k = K[j]; used[k] = 1; const t = { rims: 1 + Math.floor(h('rims') * 4), paint: ['gloss', 'matt', 'metal', 'pearl'][Math.floor(h('paint') * 4)], stick: h('stick') < 0.4 ? 1 + Math.floor(h('stick') * 7.4) : 0 }; if (h('low') < 0.7) t.low = 1; if (h('tint') < 0.5) t.tint = 1; if (h('wing') < 0.35 && k !== 'sport') t.wing = 1; if (h('exhaust') < 0.6 && CARS[k].burns !== 'power') t.exhaust = 1; if (h('glow') < 0.55) t.glow = GLOWS[Math.floor(h('glow') * 7.2) % 4][1]; return { i, k, col: PAINTS[k][Math.floor(h('col') * PAINTS[k].length)], tune: t, who: MEET.who[(n + w) % MEET.who.length] }; }); }
/** 0 … 4: what the others think of your car. */
export function mark(c) { const t = c.tune || {}, d = cars.marks(c), n = Object.keys(t).length, p = CARS[c.k].price; return Math.max(0, Math.min(4, Math.floor(0.7 + (p > 1000000 ? 1.6 : p > 300000 ? 0.9 : 0) + (OLD.test(c.k) ? 0.9 : 0) + n * 0.42 + (t.paint === 'pearl' || t.paint === 'metal' ? 0.3 : 0) - d.h.length * 0.22 - Object.keys(d.p).length * 0.5))); }
export class Meet {
  constructor(o) { this.o = o; this.t = 0; this.c = Math.cos(MEET.a); this.s = Math.sin(MEET.a); this.L = []; this.men = []; }
  get on() { return MEET.days.includes(clock.weekday) && clock.minute >= MEET.hours[0] * 60 && clock.minute < MEET.hours[1] * 60; }
  w(u, v) { return [MEET.x + this.c * u - this.s * v, MEET.z + this.s * u + this.c * v]; }
  v(i) { return (i - (SLOTS - 1) / 2) * GAP; }
  /** Your car in the gap → c or null */
  mine() { const [x, z] = this.w(0, this.v(MINE)); return this.o.list.find(c => { const q = this.o.spot.get(c.id); return q && Math.hypot(q[0] - x, q[2] - z) < 2.6; }) || null; }
  update(dt, x, z) {
    const d = Math.hypot(x - MEET.x, z - MEET.z); if ((this.t -= dt) <= 0) { this.t = 0.8; const S = this.o.city.stream, on = this.on; if (this.g && (d > 330 || !on && d > 60 || this.week !== week())) this.clear(); else if (!this.g && on && d < 260 && S.loaded(MEET.x, MEET.z, 40)) this.build(); else if (this.g && this.tile !== S.tileAt(MEET.x, MEET.z)) this.stand(); }
    if (!this.g) return; const n = U.night.value, e = this.o.eye(); this.bulb.color.setScalar(0.35 + 0.65 * n); for (const q of this.L) { q.b.see(d < 230); q.b.move(dt, { on: true, night: n }); if (q.q) q.b.at(q.q[0], q.q[1], q.q[2], -q.q[3], q.q.rot || null); } if (d < 75) for (const w of this.men) { const r = Math.hypot(w.pos.x - x, w.pos.z - z); w.face = r < 3.4 ? Math.atan2(x - w.pos.x, z - w.pos.z) : w.home; w.talk = this.o._t?.T?.who === w; w.update(dt, e, 60); }
  }
  stand() { const S = this.o.city.stream; this.tile = S.tileAt(MEET.x, MEET.z); this.o.clear(MEET.x, MEET.z, 19); for (const q of this.L) q.q = this.o.show(q.k, ...this.w(0, this.v(q.i)), MEET.a); const [a, b] = [this.w(-4.6, -3), this.w(-4.6, -1)]; S.block(...a, ...b); }
  build() {
    this.week = week(); const R = this.o.city.root, g = (this.g = new THREE.Group()), k = (this.kit = new Kit(g)), b = new THREE.Group(); g.name = 'CarMeet'; g.position.set(MEET.x, 0.1, MEET.z); g.rotation.y = -MEET.a; R.add(g); this.L = row(this.week).map(q => ({ ...q, b: new OwnCar(R, { k: q.k, col: q.col, tune: q.tune, plate: `B-${'ACDEKLMRTX'[q.i]}${'NOPSTU'[q.i % 6]} ${1000 + Math.floor(chance('meetplate', String(q.i), this.week) * 8999)}`, holder: 'FUNKTURM' }) })); this.stand();
    const steel = k.c('#8d959a', 0.4, 0.6), dark = k.c('#24282b', 0.8), half = SLOTS / 2 * GAP + 1; this.bulb = k.mat({ color: '#fff0c8' }, true); for (const v of [-half, 0, half]) k.mesh(new THREE.CylinderGeometry(0.04, 0.05, 4, 8), steel, -3.4, 2, v, b); for (const [p, q] of [[-half, 0], [0, half]]) for (let i = 1; i < 22; i++) { const f = i / 22; k.box(this.bulb, 0.07, 0.1, 0.07, -3.4, 3.9 - Math.sin(Math.PI * f) * 0.7, p + (q - p) * f, b); if (i % 2) k.box(dark, 0.012, 0.012, (q - p) / 11, -3.4, 3.97 - Math.sin(Math.PI * f) * 0.7, p + (q - p) * f, b); }
    k.box(k.c('#e6e3d8', 0.8), 0.7, 0.04, 1.9, -4.6, 0.75, -2, b); for (const [u, v] of [[-0.3, -0.85], [0.3, -0.85], [-0.3, 0.85], [0.3, 0.85]]) k.box(steel, 0.03, 0.75, 0.03, -4.6 + u, 0.37, -2 + v, b); for (let i = 0; i < 5; i++) k.mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 10), k.c('#f4f2ea', 0.7), -4.45 + (i % 2) * 0.12, 0.82, -2.5 + i * 0.14, b); k.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 14), k.c('#b3261e', 0.35, 0.3), -4.65, 0.93, -1.5, b); k.box(dark, 0.22, 0.3, 0.55, -4.6, 0.92, -2.75, b);
    for (const s of [-1, 1]) for (const u of [1.9]) { k.mesh(new THREE.ConeGeometry(0.15, 0.48, 14), k.c('#e0531f', 0.7), u, 0.24, this.v(MINE) + s * 1.5, b); k.box(dark, 0.36, 0.03, 0.36, u, 0.015, this.v(MINE) + s * 1.5, b); } const t = k.tex(768, 128, (x, w, h) => { x.fillStyle = '#14171a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c419'; x.textAlign = 'center'; x.font = '900 52px Arial'; x.fillText('SCHÖNE AUTOS', w / 2, 62); x.fillStyle = '#fff'; x.font = '700 27px Arial'; x.fillText('Fr + Sa ab 19 Uhr · gucken ja, anlehnen nein', w / 2, 104); }); k.panel(3, 0.5, t, -3.36, 2.9, 0, Math.PI / 2, g, true); k.bake(b); g.add(b); for (const o of b.children) o.castShadow = o.receiveShadow = true;
    const man = (kind, seed, u, v, yaw, name) => { const [x, z] = this.w(u, v), w = new Walker(R, { x, y: 0.1, z, yaw, kind, seed, speed: 1.2 }); w.home = yaw; w.name = name; this.men.push(w); return w; }, look = Math.atan2(this.c, this.s); this.host = man(MEET.host[1], MEET.host[2], -3.9, -0.4, look, MEET.host[0]); for (const q of this.L) { const w = man(q.who[1], 8200 + q.i * 13 + this.week, 3.2 + (q.i % 3) * 0.3, this.v(q.i) + (q.i % 2 ? 0.6 : -0.6), look + Math.PI, q.who[0]); q.w = w; }
  }
  clear() { for (const q of this.L) { if (q.q) this.o.lift(q.q); q.b.drop(); } for (const w of this.men) w.drop(); this.L = []; this.men = []; this.g?.removeFromParent(); this.kit?.dispose(); this.g = null; this.tile = null; this.host = null; }
  sleep() { if (this.g) this.clear(); }

  // ── What you can do ──
  at(x, z) {
    if (!this.g || Math.hypot(x - MEET.x, z - MEET.z) > 24) return null; const h = this.host; if (h && Math.hypot(h.pos.x - x, h.pos.z - z) < 2.3) return { text: `Talk to ${h.name}`, fn: () => this.talk(h, c => this.moni(c)) };
    let b = null, bd = 1.7; for (const q of this.L) { const [px, pz] = this.w(0, this.v(q.i)), dx = x - px, dz = z - pz, [L, W] = SIZE[q.k], e = Math.hypot(Math.max(0, Math.abs(dx * this.c + dz * this.s) - L / 2), Math.max(0, Math.abs(-dx * this.s + dz * this.c) - W / 2)); if (e < bd) { bd = e; b = q; } } return b ? { text: `${nameOf(b.k)} · ${b.who[0]}`, fn: () => this.talk(b.w, c => this.show(c, b)) } : null;
  }
  talk(w, fn) { const T = this.o.talker; T.where = MEET.name; T.play(fn, w); }
  async show(c, q) { const t = q.tune, L = [t.paint === 'pearl' ? 'paint that changes colour while you walk past' : t.paint === 'matt' ? 'matt paint' : '', ['', 'rims with five spokes', 'dark rims', 'gold rims', 'white rims'][t.rims], t.low ? 'five centimetres lower' : '', t.wing ? 'a wing' : '', t.glow ? 'light underneath' : ''].filter(Boolean); if (await c.ask(`“${q.who[2]}”`, ['What has been done to it?', 'Beautiful'])) return; await c.ask(`${nameOf(q.k)}, ${yearOf(q.k)}: ${L.join(', ')}.`, ['Respect']); }
  async moni(c) {
    const m = this.mine(), D = cars.data.meet || {}, night = week() * 7 + clock.weekday; if (!m) return void await c.ask(this.o.list.length ? MEET.hello[D.n ? 1 : 0] : MEET.bare, ['All right']); if (D.night === night) return void await c.ask('“They have already said what they think. Now they are only talking about tyres.”', ['See you next time']);
    const n = mark(m), bent = m.dmg?.h?.some(h => h[2] > 0.3); await c.ask(`The bonnet goes up. Six people lean over it. Somebody says a word you do not know, and it is a good one.`, ['And?']); if (bent) await c.ask(MEET.bent, ['And then it was over']); cars.judged(night, n); await c.ask(MEET.marks[n], ['Thank you']); self.feel?.('mood', 1 + n); if (n > 1) globalThis.BerlinStreetLife?.rep(n, 'They talk about your car'); if (n === 4) { self.did?.('mechanic'); note(`🏆 ${MEET.cup}`); }
  }
  onMap() { return MEET.days.includes(clock.weekday) && clock.minute > 600 ? [{ k: 'fun', big: 1, name: MEET.name, x: MEET.x, z: MEET.z, icon: 'car', shut: clock.minute < MEET.hours[0] * 60, label: MEET.sign }] : []; }
}
