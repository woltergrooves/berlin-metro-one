// Berlin Life — life/CarFix: 377 real car workshops (data/repair.js) and the tow truck (25 Dec 2026). A board, tyres and somebody in overalls beside the road; paint and tuning as well (Workshop.elsewhere). Biggi's hall (Workshop.js) is where you walk round the car and fit second-hand parts yourself.
//   In your own car next to the board, or on foot with the car close by: repairs, at once while they are open. Shut: the key goes into the box and the car is ready an hour after they open (cars.book).
//   Tow truck: phone (My cars) or the front of a broken car. To the nearest workshop, with the repair in one go when you like, or to your door.
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
import { U } from '../city/CityMaterials.js';
import { far } from '../city/CityRoute.js';
import { cars } from '../state/Cars.js';
import { MOTOR } from '../data/economy.js';
import { OPEN, REPAIRS } from '../data/repair.js';
import { MECH } from '../data/garage.js';
import { look } from '../state/Damage.js';
import { atTime as said, opens, until } from '../state/Hours.js';
import { clock } from '../state/Clock.js';
import { Stand, euro, note } from './Talk.js';
import { ping } from '../phone/ping.js';

const SEE = 200, WHEEL = 15, CLOSE = 46, MIN = 20, now = () => clock.dayNumber * 1440 + clock.minute, one = (L, n) => L[Math.abs(Math.floor(n)) % L.length], money = () => globalThis.BerlinStreet?.balance() || 0;
const G = REPAIRS.map(([x, z, yaw, bx, bz, a, street, h], i) => ({ i, x, z, yaw, bx, bz, a, street, name: `Garage, ${street}`, w: OPEN[h] }));

export class CarFix {
  constructor(o) {
    this.o = o; this.t = 0; this.live = new Map(); this.g = null; this.n = 0;
    this.stand = new Stand(o.o.life2, { id: 'mechanic', name: 'The mechanic', k: 'm_hoodie', seed: 4177, label: 'Talk to the mechanic', call: 'If it still rolls, it is not that bad.', talk: c => this.counter(c, this.g, this.beside(this.g)) }, () => this.g && [this.g.x + Math.cos(this.g.a) * 1.5, this.g.z + Math.sin(this.g.a) * 1.5, this.g.yaw], () => !!this.g && opens(this.g.w).open);
  }
  nearest(x, z) { let b = G[0], bd = 1e9; for (const g of G) { const d = (g.x - x) ** 2 + (g.z - z) ** 2; if (d < bd) { bd = d; b = g; } } return b; }
  at(i) { return G[i]; }
  update(dt, x, z) {
    if (this.lamp) this.lamp.opacity = U.night.value * 0.45; if ((this.t -= dt) > 0) return; this.t = 1; const S = this.o.city.stream;
    for (const [i, q] of [...this.live]) if (Math.hypot(G[i].x - x, G[i].z - z) > SEE + 40 || S.tileAt(G[i].x, G[i].z) !== q.tile) { q.g.removeFromParent(); this.live.delete(i); }
    let b = null, bd = 75; for (const g of G) { if (Math.abs(g.x - x) > SEE || Math.abs(g.z - z) > SEE) continue; const d = Math.hypot(g.x - x, g.z - z); if (d < bd) { bd = d; b = g; } if (this.live.has(g.i) || !S.loaded(g.x, g.z, 12)) continue; const m = this.make(); m.position.set(g.x, S.nav(g.x, g.z) === 1 ? 0 : 0.1, g.z); m.rotation.y = g.yaw; this.o.city.root.add(m); const c = Math.cos(g.yaw), s = Math.sin(g.yaw), P = [[-1.1, -0.3], [1.1, -0.3], [1.1, 0.3], [-1.1, 0.3]].map(([u, v]) => [g.x + u * c + v * s, g.z - u * s + v * c]); P.forEach((p, k) => S.block(...p, ...P[(k + 1) % 4])); this.live.set(g.i, { g: m, tile: S.tileAt(g.x, g.z) }); }
    if (b !== this.g) { this.stand.drop(); this.g = b; }
    for (const c of this.o.list) { const w = cars.ready(c, now()); if (!w) continue; this.shown(c); ping('cars', `${cars.name(c)} is ready. ${w}`); }
  }
  /** Board on two posts, a stack of tyres, a tool trolley. */
  make() {
    if (!this.model) {
      const g = (this.model = new THREE.Group()), b = new THREE.Group(), k = new Kit(g), steel = k.c('#8d959a', 0.4, 0.6), rub = k.c('#17191b', 0.95), red = k.c('#b3261e', 0.45), t = k.tex(512, 256, (x, w, h) => { x.fillStyle = '#12406b'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c419'; x.fillRect(0, h - 30, w, 30); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 82px Arial'; x.fillText('WERKSTATT', w / 2, 104, w - 40); x.font = '700 40px Arial'; x.fillText('Karosserie · Motor · Glas', w / 2, 172, w - 40); });
      for (const s of [-1, 1]) k.mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.05, 10), steel, s * 0.75, 1.52, 0, b); k.box(k.c('#12406b', 0.5), 1.74, 0.87, 0.07, 0, 2.62, 0, b); for (const s of [-1, 1]) k.panel(1.7, 0.84, t, 0, 2.62, s * 0.04, s > 0 ? 0 : Math.PI, g, true);
      for (let i = 0; i < 4; i++) { const o = k.mesh(new THREE.TorusGeometry(0.24, 0.1, 8, 18), rub, -0.62 + (i % 2) * 0.03, 0.1 + i * 0.19, -0.05, b); o.rotation.x = Math.PI / 2; } k.box(red, 0.62, 0.72, 0.42, 0.5, 0.48, -0.02, b); for (let i = 0; i < 3; i++) k.box(steel, 0.5, 0.025, 0.02, 0.5, 0.3 + i * 0.2, 0.2, b); k.box(k.c('#f0c419', 0.5), 0.2, 0.28, 0.1, 0.75, 1.25, 0.08, b);   // the yellow box is for keys
      k.bake(b); g.add(b); for (const o of b.children) o.castShadow = o.receiveShadow = true;
      this.lamp = k.mat({ color: '#fff0d0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: k.tex(64, 64, (x, w) => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#555'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); }) }, true); const l = k.mesh(new THREE.PlaneGeometry(6, 5), this.lamp, 0, 0.03, 1, g); l.rotation.x = -Math.PI / 2; l.renderOrder = 3;
    } return this.model.clone();
  }

  // ── The yellow button ──
  /** Your car that stands close to this workshop, a broken one first. */
  beside(g) { if (!g) return null; const L = this.o.list.filter(c => !c.in && !c.dead && Math.min(Math.hypot(c.x - g.x, c.z - g.z), Math.hypot(c.x - g.bx, c.z - g.bz)) < CLOSE); return L.find(c => !c.fix && cars.repair(c).jobs.length) || L[0] || null; }
  /** Sitting in it, next to the board. */
  wheel(D, c) { const g = this.nearest(D.x, D.z); if (Math.min(Math.hypot(D.x - g.x, D.z - g.z), Math.hypot(D.x - g.bx, D.z - g.bz)) > WHEEL) return null; const R = cars.repair(c); return { text: R.jobs.length ? `Garage · repairs ${euro(R.drive || R.all)}, tuning` : 'Garage · paint and tuning', fn: () => this.talk(g, c) }; }
  /** On foot at the board. */
  near(x, z) { const g = this.g; if (!g || Math.hypot(g.x - x, g.z - z) > 2.4) return null; const c = this.beside(g); return c ? { text: c.fix ? 'Ask about your car' : opens(g.w).open ? 'Garage · about your car' : 'Garage · key in the box', fn: () => this.talk(g, c) } : { text: `Garage · ${opens(g.w).text}`, fn: () => note(`🔧 ${MECH.none}`) }; }
  talk(g, c) { const T = this.o.talker; T.where = g.name; T.play(q => this.counter(q, g, c)); }

  // ── The talk ──
  async counter(q, g, c) {
    if (!g) return; const n = this.n++, D = this.o.o.drive(), ask = (t, A) => q.ask(t, A); if (!c) return void await ask(MECH.none, ['I will bring it']); if (c.fix) return void await ask(`“${cars.name(c)}? Ready ${said(c.fix.t)}.”`, ['Then I will wait']);
    const R = cars.repair(c), L = look(cars.marks(c)), o = opens(g.w); const I = { c, q: this.o.spot.get(c.id), b: this.o.body.get(c.id) || this.o.bodyOf(c) }, tune = () => this.o.shop.elsewhere(q, I, g.name);
    if (!R.jobs.length) { if (!o.open) return void await ask(`Nobody here. ${o.text}.`, ['Another time']); if (await ask(one(MECH.whole, n), ['Paint and tuning', 'Good to know']) === 0) await tune(); return; }
    const words = L.length > 5 ? `${L.slice(0, 5).join(', ')} and more` : L.join(', '), late = o.open ? 0 : this.ready(g, MIN), A = [[`Repair all of it · ${euro(R.all)}`, null, R.all]]; if (R.drive && R.drive < R.all) A.push([`Only what one drives with · ${euro(R.drive)}`, R.jobs.filter(j => j.drive).map(j => j.id), R.drive]);
    const k = await ask(o.open ? `${one(MECH.see, n)} “${words[0].toUpperCase()}${words.slice(1)}.”` : `Nobody here. ${o.text}. On the yellow box it says: key in, car done. It would be ready ${said(late)}.`, [...A.map(a => a[0]), ...(o.open ? ['Paint and tuning'] : []), 'Not today']), a = A[k]; if (o.open && k === A.length) return void await tune(); if (!a) return; if (money() < a[2]) return void await ask(MECH.poor, ['I see']);
    if (!o.open) { if (D?.mine?.c === c) return void await ask('The key is still in the ignition, and you are sitting in front of it. Get out first.', ['Of course']); if (cars.book(c, a[1], a[2], g.name, late)) note(`🔑 In the box. ${cars.name(c)} is ready ${said(late)}`); return; }
    if (!cars.mend(c, a[1], a[2], g.name)) return; this.noise(12); await new Promise(ok => setTimeout(ok, 2200)); this.shown(c); note(`🔧 ${a[1] ? 'It drives as it should again' : 'As if nothing had happened'} · −${euro(a[2])}`); await ask(one(MECH.paid, n), ['Thank you']);
  }
  noise(n) { const D = this.o.o.drive(); if (!D?.ac) return; D.ac.resume?.(); for (let i = 0; i < n; i++) setTimeout(() => D.tick(0.09, 1500 + (i % 3) * 700, 0.16), i * 190); }
  /** The repaired car as it looks now, also when you are sitting in it. */
  shown(c) { const q = this.o.spot.get(c.id), b = this.o.body.get(c.id), D = this.o.o.drive(); if (q) q.dent = c.dent; b?.harm(c.dmg, true); if (D?.mine?.c === c) { D.dent = c.dent || 0; D.look = true; D.shift?.(); } }
  /** When something that takes `min` minutes is finished here: at once while they are open, otherwise after they open. */
  ready(g, min) { const o = until(g.w); return Math.ceil(now() + o + min); }

  // ── The tow truck ──
  /** What it would be: { g, m (metres), tow, all, ready } */
  offer(c) { const g = this.nearest(c.x, c.z), R = cars.repair(c); return { g, m: Math.hypot(g.x - c.x, g.z - c.z), tow: MOTOR.tow, all: R.jobs.length ? R.all : 0, ready: this.ready(g, MIN + 10) }; }
  /** → what is said. repair: have it done there straight away */
  tow(c, repair = false) {
    if (this.o.o.drive()?.mine?.c === c) return 'You are sitting in it.'; if (c.in) return 'It stands in your garage. The driver would have to bring his own door.'; if (c.fix) return `It is being repaired. Ready ${said(c.fix.t)}.`; const f = this.offer(c); if (f.m < CLOSE && !repair) return `It already stands in front of one: ${f.g.name}.`; const cost = f.m < CLOSE ? 0 : f.tow; if (money() < cost + (repair ? f.all : 0)) return `You have ${euro(money())}. That is not enough${repair ? ', but maybe for the tow truck alone' : ' for the tow truck'}.`;
    if (cost && !globalThis.BerlinStreet?.charge(cost, 'Towed to a garage', { where: f.g.name, src: 'car' })) return 'Not enough money for the tow truck.';
    if (cost) { const q = this.o.spot.get(c.id), taken = this.o.list.filter(k => k !== c && !k.in && Math.hypot(k.x - f.g.bx, k.z - f.g.bz) < 7).length; if (q) this.o.lift(q); this.o.spot.delete(c.id); c.x = Math.round((f.g.bx + Math.cos(f.g.a) * 7 * taken) * 100) / 100; c.z = Math.round((f.g.bz + Math.sin(f.g.a) * 7 * taken) * 100) / 100; c.a = f.g.a; c.held = 0; delete c.bay; c.paidTill = clock.dayNumber; cars.store(); this.o.t = 0; }
    if (!repair || !f.all) return `It stands in front of ${f.g.name}. ${opens(f.g.w).text || 'They are open'}.`; return cars.book(c, null, f.all, f.g.name, f.ready) ? `${cost ? 'On its way to' : 'It is in'} ${f.g.name}. Ready ${said(f.ready)}, you get a message.` : 'Not enough money for both.';
  }
  /** Standing in front of your broken car. */
  call(c) {
    const T = this.o.talker; T.where = 'Breakdown service'; T.play(async q => { const f = this.offer(c); const A = f.m < CLOSE ? [] : [[`To the garage · ${euro(f.tow)}`, () => this.tow(c)]]; if (f.all) A.unshift([`${f.m < CLOSE ? 'Repair it here' : 'Garage and repair'} · ${euro((f.m < CLOSE ? 0 : f.tow) + f.all)}`, () => this.tow(c, true)]); A.push([`To my door · ${euro(MOTOR.tow)}`, () => this.o.tow(c)], ['Leave it', null]);
      const k = await q.think(`“Breakdown service. The nearest garage is in ${f.g.street}, ${far(f.m)} from you. Shall I come?”`, A.map(a => a[0])); if (A[k][1]) note(`🛻 ${A[k][1]()}`); });
  }
  /** All of them, for the map. The words change with the hours, so they are made anew every quarter of an hour. */
  onMap() { const k = `${clock.dayNumber}|${Math.floor(clock.minute / 15)}`; if (this.mk === k) return this.mL; this.mk = k; return (this.mL = G.map(g => { const o = opens(g.w); return { k: 'car', name: g.name, x: g.x, z: g.z, icon: 'wrench', label: `Repairs, paint and tuning · ${o.text}`, shut: !o.open }; })); }
  status() { return { live: this.live.size, here: this.g?.name || null }; }
}
export const garages = G;
