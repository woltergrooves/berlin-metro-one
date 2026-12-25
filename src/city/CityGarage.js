// Berlin Life — CityGarage (24 Dec 2026, roadmap 8e): Biggi's hall in Lichtenberg, and the three cars she wants every week.
//   list     follows from the week of the real date, and from how many weeks of the game you have played in it (`round`), so it is the same for everybody: kind of car, colour, and a station near which one is parked (`order`, `plant`).
//            Any car of that kind and colour will do, wherever you find it.
//   price    dents (CityDrive.dent) and witnesses (CityDrive.seen) come off it. Complete weeks make every next one a little better.
//   door     shut while the police are after you (CityPolice.case)
// Texts and places: data/underworld.js. Save section `garage` { in, week, from: [day, minutes played], done: [0, 2], weeks, cars, hint }. Your own car is repaired and changed here too: life/Workshop.js (roadmap 13d).
// Console: BerlinWalk3D.night().garage.status()
import * as THREE from 'three';
import { BIGGI, HALL, HINT, MODEL, NEAR, PAINTS, PAY, paintOf } from '../data/underworld.js';
import { Kit } from '../street/RoomKit.js';
import { Props } from '../state/Props.js';
import { U } from './CityMaterials.js';
import { clock } from '../state/Clock.js';
import { special } from '../state/SpecialDay.js';
import { readSection, writeSection } from '../state/Store.js';

const h = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }, euro = c => `€${(c / 100).toFixed(2).replace('.00', '')}`, W = 4.5, DEEP = 10.5, TALL = 4.5, DOOR = 2.1, one = (L, n) => L[Math.floor(h(n) * L.length)];
/** The list of a week: three different cars in three different colours. */
export function order(week) {
  const pick = (L, n, k) => L.map((v, i) => [h(week * 13.7 + n * 91 + i * 7.3), v]).sort((a, b) => a[0] - b[0]).slice(0, k).map(q => q[1]), M = pick(['car_hatch', 'car_wagon', 'car_old', 'car_suv', 'car_sedan'], 1, 3), C = pick(['red', 'blue', 'green', 'beige', 'black', 'silver'], 2, 3), S = pick(NEAR, 3, 3);
  return M.map((m, i) => ({ model: m, colour: C[i], station: S[i], name: `${C[i]} ${MODEL[m]}` }));
}
export class CityGarage {
  /** o: { city, play, drive(), law(), life2(), say(text), earn(cents), go(x, z, name), stop(), give(x, z) = you get out and the car stays with her } */
  constructor(o) { Object.assign(this, o); this.save = { in: 0, week: 0, from: null, done: [], weeks: 0, cars: 0, hint: 0, ...(readSection('garage') || {}) }; this.c = Math.cos(HALL.a); this.s = Math.sin(HALL.a); this.t = 0; this.open = 0; this.placed = new Map(); this.root = new THREE.Group(); this.root.name = 'CityGarage'; o.city.root.add(this.root); this.kit = new Kit(this.root); }
  /** Weeks begin on Monday (1 January 1970 was a Thursday). */
  get date() { return Math.floor((special.day.n + 3) / 7) * 50; }
  /** The number of the list: a new one when the real week is over, or after seven days of the game with an hour of really playing. Sleeping alone brings nothing. */
  get week() { const S = this.save, d = this.date, now = [clock.dayNumber, Math.round(clock.played || 0)]; if (!S.from || S.week < d || S.week >= d + 50) { S.week = d; S.from = now; S.done = []; this.store(); } else if (now[0] - S.from[0] >= 7 && now[1] - S.from[1] >= 3360 && S.week < d + 49) { S.week++; S.from = now; S.done = []; this.store(); } return S.week; }
  get list() { const w = this.week; if (this.L?.w !== w) { this.L = Object.assign(order(w), { w }); this.placed.clear(); } return this.L; }
  left() { return this.list.map((q, i) => ({ ...q, i })).filter(q => !this.save.done.includes(q.i)); }
  store() { writeSection('garage', this.save); }
  at(u, v) { return [HALL.x + this.c * u - this.s * v, HALL.z + this.s * u + this.c * v]; }
  local(x, z) { const dx = x - HALL.x, dz = z - HALL.z; return [dx * this.c + dz * this.s, -dx * this.s + dz * this.c]; }
  /** Which of her cars is this? → the order or null */
  match(model, col) { const p = paintOf(col); return this.left().find(q => q.model === model && q.colour === p) || null; }
  get hunted() { const K = this.law().case; return !!K && K.bill.length > 0 && K.phase !== 'back'; }

  // ── Every frame outside ──
  update(dt, x, z) {
    const D = this.drive(), d = Math.hypot(x - HALL.x, z - HALL.z); if ((this.t -= dt) <= 0) { this.t = 0.7; this.plant(x, z); this.stand(d); }
    // in one of her cars: she tells you the way
    const q = D.kind === 'car' && D.hot ? this.match(D.name, D.col) : null; if (this.save.in && q && this.mine !== D.since) { this.mine = D.since; this.told = false; this.say(`🔧 The ${q.name} for Biggi · bring it to ${HALL.street} in one piece`); if (!this.play.job) { this.go(HALL.x, HALL.z, HALL.name); this.guiding = true; } } if (!q) { this.mine = null; if (this.guiding) { this.guiding = false; this.stop(); } }
    if (!this.g) return; this.shine.opacity = 0.1 + U.night.value * 0.42; const hunted = this.hunted, near = d < 26, [pu, pv] = this.local(x, z), want = near && !hunted || pu < 0.8 && pu > -DEEP && Math.abs(pv) < W ? 1 : 0; this.open += Math.max(-dt * 0.9, Math.min(dt * 0.9, want - this.open)); this.gate();
    if (D.kind !== 'car') { this.told = false; return; } const [u, v] = this.local(D.x, D.z); if (near && hunted && u < 9 && !this.told) { this.told = true; this.shout(BIGGI.hot); }
    if (u > -8.6 && u < -2.6 && Math.abs(v) < 3.4 && D.speed < 0.7 && !D.out) { this.inside = (this.inside || 0) + dt; if (this.inside > 0.7) this.arrive(D, q); } else { this.inside = 0; if (u > 3) this.no = false; }
  }
  arrive(D, q) {
    if (this.no) return; this.no = true; if (this.hunted) return this.shout(BIGGI.hot); if (D.mine) return this.shop?.welcome(); if (!q || !this.save.in) { this.shout(this.save.in ? one(BIGGI.wrong, D.metres) : BIGGI.first); return; }
    const S = this.save, bent = Math.max(0.4, 1 - D.dent * 0.05), pay = Math.round(PAY[q.i] * bent * (D.seen ? 0.8 : 1.15) * (1 + 0.03 * Math.min(5, S.weeks)) / 100) * 100, how = bent < 0.85 ? 'bent' : D.seen ? 'seen' : 'clean', [px, pz] = this.at(3.5, 3.4); S.done.push(q.i); S.cars++; const all = S.done.length === 3; if (all) S.weeks++; this.store(); this.guiding = false; this.mine = null; this.stop();
    this.give(px, pz); setTimeout(() => { this.earn(pay, `Brought: ${q.name}`, { where: 'Kfz Nowack', src: 'garage', kind: 'black' }); this.say(`🔧 ${q.name[0].toUpperCase()}${q.name.slice(1)} · +${euro(pay)} · ${bent > 0.98 ? 'no dents' : `dents −${Math.round((1 - bent) * 100)}%`} · ${D.seen ? 'somebody saw you' : 'nobody saw you'}`); this.shout(all ? BIGGI.done : one(BIGGI.paid[how], S.cars)); if (all) setTimeout(() => this.say('🔧 The whole list · from now on she pays a little more'), 3200); }, 500);
  }
  /** Repairs, paint and the rest for your own car: life/Workshop.js. */
  get shop() { return globalThis.BerlinStory?.cars?.shop || null; }
  shout(t) { const w = this.o?.cast[0], E = this.life2(); if (w && E && !E.talk) E.shout(w, t); else this.say(t); }
  /** You got away with it for the first time: somebody has heard of you. */
  hint() { if (this.save.hint || this.save.in) return; this.save.hint = 1; this.store(); setTimeout(() => this.say(HINT), 6000); }

  // ── The cars she has heard about ──
  /** Near the station of an order the nearest parked car becomes that car: the same one for everybody, for as long as the tile is loaded. */
  plant(x, z) {
    const { stations, life } = this.city; for (const q of this.left()) {
      const p = stations.places?.find(k => k.n === q.station); if (!p || Math.hypot(p.x - x, p.z - z) > 400) continue; const key = `${this.week}:${q.i}`, a = h(this.week + q.i * 5.1) * 6.283, tx = p.x + Math.cos(a) * 110, tz = p.z + Math.sin(a) * 110, t0 = this.city.stream.tileAt(tx, tz); if (!t0 || this.placed.get(key) === t0 || !this.city.stream.loaded(tx, tz, 90)) continue;
      let b = null, bd = 1e9; for (const [t] of life.lists) for (const c of t.parked || []) { if (c.want === key) { b = null; bd = -1; break; } if (c.mine || c.own || c.tip || c.rot) continue; const d = Math.hypot(c[0] - tx, c[2] - tz); if (d < bd && d < 200) { bd = d; b = c; } } if (bd > 0 && !b || b && Math.hypot(b[0] - x, b[2] - z) < 35 && this.placed.has(key)) continue; this.placed.set(key, t0); if (!b) continue; b[5] = PAINTS[q.colour][0]; b[6] = q.model; b.want = key; life.pk = null;
    }
  }

  // ── The hall ──
  stand(d) {
    const S = this.city.stream, t = d < 380 && S.loaded(HALL.x, HALL.z, 20) ? S.tileAt(HALL.x, HALL.z) : null; if (d > 430 && this.g) { this.g.removeFromParent(); this.g = null; this.life2()?.drop('x:biggi'); this.o = null; return; } if (!t) return; if (!this.g) this.build();
    if (this.tile !== t) { this.tile = t; const L = [[[-DEEP, -W], [-0.5, -W]], [[-DEEP, W], [-0.5, W]], [[-DEEP, -W], [-DEEP, W]], [[-0.5, -W], [-0.5, -DOOR]], [[-0.5, DOOR], [-0.5, W]]]; for (const [a, b] of L) S.block(...this.at(...a), ...this.at(...b)); const a = this.at(-0.5, -DOOR), b = this.at(-0.5, DOOR); this.shut = [...a, ...b]; this.seg = S.block(...a, ...b); this.gate(true); }
    const E = this.life2(); if (d < 100 && E && !E.live.has('x:biggi')) { const [px, pz] = this.at(1.2, -3.2); this.o = E.add('x:biggi', { talk: c => this.talk(c), call: BIGGI.call, label: () => (this.save.in ? 'Talk to Biggi' : 'A woman with a spanner'), cast: [{ k: 'f_old', seed: 58, at: [0, 0], name: 'Biggi' }], props: [['toolbox', 0.7, -0.2, 0.4]] }, { x: px, z: pz, yaw: Math.atan2(this.c, this.s) }, { fixed: true }); }
  }
  /** The door is a wall as long as it is not nearly up. */
  gate(now = false) { const up = this.open > 0.7; if (this.roll) { this.roll.scale.y = Math.max(0.03, 1 - this.open); } if (!this.seg || !now && up === this.up) return; this.up = up; const s = this.seg; if (up) s[0] = s[2] = 1e9; else [s[0], s[1], s[2], s[3]] = this.shut; }
  build() {
    const g = (this.g = new THREE.Group()), k = this.kit, b = new THREE.Group(), wall = (this.sheet ||= k.mat({ map: k.tex(64, 64, (x, w, hh) => { x.fillStyle = '#8d958f'; x.fillRect(0, 0, w, hh); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(i * 16, 0, 5, hh); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(i * 16 + 8, 0, 4, hh); } }), roughness: 0.6, metalness: 0.2 })), dark = k.c('#2c3133', 0.7), lamp = k.mat({ color: '#fff0c8' }, true); g.position.set(HALL.x, 0.1, HALL.z); g.rotation.y = -HALL.a;
    const side = (w, hh, x, y, z, ry) => { const q = new THREE.BoxGeometry(w, hh, 0.14), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * hh / 2); const o = k.mesh(q, wall, x, y, z, b); o.rotation.y = ry; }, L = DEEP - 0.5, mid = -(DEEP + 0.5) / 2;
    k.box(k.c('#5d5f5e', 0.95), L, 0.06, W * 2, mid, 0.01, 0, b); for (const s of [-1, 1]) { side(L, TALL, mid, TALL / 2, s * W, 0); side(W - DOOR, TALL, -0.5, TALL / 2, s * (W + DOOR) / 2, Math.PI / 2); } side(W * 2, TALL, -DEEP, TALL / 2, 0, Math.PI / 2); side(DOOR * 2, TALL - 3.3, -0.5, (TALL + 3.3) / 2, 0, Math.PI / 2);
    k.box(dark, L + 0.5, 0.16, W * 2 + 0.5, mid, TALL + 0.08, 0, b); for (const s of [-1, 1]) k.box(k.c('#e0b21c', 0.6), 0.2, 3.3, 0.14, -0.5, 1.65, s * (DOOR + 0.05), b); for (const u of [-3, -7.6]) { k.box(dark, 0.3, 0.1, 4.6, u, TALL - 0.2, 0, b); k.box(lamp, 0.16, 0.05, 4.4, u, TALL - 0.27, 0, b); } for (const s of [-1, 1]) k.box(lamp, 0.24, 0.1, 0.7, -0.36, 3.1, s * 3.2, b);
    // work bench, shelves, tyres
    k.box(k.c('#7a5a3a', 0.9), 5.4, 0.08, 0.75, -5.6, 0.95, W - 0.55, b); for (const u of [-8, -3.2]) k.box(dark, 0.1, 0.95, 0.65, u, 0.47, W - 0.55, b); for (let i = 0; i < 7; i++) k.box(k.c(['#c9311f', '#2f58a6', '#d8a72a', '#3f8f4a'][i % 4], 0.6), 0.34, 0.16 + (i % 3) * 0.07, 0.28, -7.7 + i * 0.7, 1.09 + (i % 3) * 0.035, W - 0.5, b); const tyre = new THREE.TorusGeometry(0.24, 0.1, 8, 18).rotateX(Math.PI / 2); for (const [u, v, n] of [[-9.7, -3.7, 4], [-9.6, -2.9, 3], [1.0, 3.9, 3]]) for (let i = 0; i < n; i++) k.mesh(tyre, k.c('#17181a', 0.95), u, 0.1 + i * 0.2, v, b);
    k.bake(b); g.add(b); for (const o of b.children) { o.castShadow = o.receiveShadow = true; }
    const f = (this.roll = new THREE.Group()); k.box(k.c('#b9beba', 0.5, 0.35), 0.08, 3.3, DOOR * 2, 0, -1.65, 0, f); f.position.set(-0.52, 3.3, 0); g.add(f);   // rolls up under the lintel
    const t = (this.sign ||= k.tex(1024, 160, (x, w, hh) => { x.fillStyle = '#f0ead8'; x.fillRect(0, 0, w, hh); x.fillStyle = '#b3261e'; x.fillRect(0, 0, w, 14); x.fillRect(0, hh - 14, w, 14); x.textAlign = 'center'; x.fillStyle = '#1b1d1f'; x.font = '900 84px Arial'; x.fillText('KFZ NOWACK', w / 2, 98); x.font = '700 26px Arial'; x.fillText('Meisterbetrieb seit 1991 · alle Marken · keine Fragen', w / 2, 134); })); k.panel(6.6, 1.03, t, -0.4, 3.95, 0, Math.PI / 2, g, true);
    // the light that is always on: on the walls and the floor inside, and a warm patch in the yard
    this.shine = k.mat({ color: '#ffd9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, map: k.tex(128, 128, (x, w) => { const q = x.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.55, '#777'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); }) }, true); const lit = (w, hh, x, y, z, rx, ry) => { const o = k.mesh(new THREE.PlaneGeometry(w, hh), this.shine, x, y, z, g); o.rotation.set(rx, ry, 0); o.renderOrder = 3; };
    lit(W * 2.6, TALL * 1.7, -DEEP + 0.12, 2.2, 0, 0, Math.PI / 2); lit(L * 1.5, W * 2.6, mid, 0.06, 0, -Math.PI / 2, 0); for (const s of [-1, 1]) lit(L * 1.4, TALL * 1.7, mid, 2.2, s * (W - 0.1), 0, 0); lit(9, 9, 2.6, 0.03, 0, -Math.PI / 2, 0);
    Props.scatter(g, 'car_old', [[3.6, -0.1, 6.4, 0.25, 1, '#8a8f86']], { cast: true }); Props.scatter(g, 'trashbag', [[-0.1, 0, 3.4, 0.4]]); this.root.add(g);
  }

  // ── Biggi ──
  async talk(c) {
    if (this.shop?.car()) { await this.shop.counter(c); return this.again(); } const S = this.save; if (!S.in) { await c.ask(BIGGI.first, ['Neither. I drive']); await c.ask(BIGGI.offer, ['And what do you pay?']); if (await c.ask(BIGGI.rules, ['I am in', 'I do not do that'])) { await c.ask(BIGGI.no, ['Goodbye']); return this.again(); } S.in = 1; this.store(); }
    const L = this.list, open = this.left(); if (!open.length) { await c.ask(BIGGI.done, ['See you in a week']); return this.again(); } for (const [n, q] of open.entries()) await c.ask(BIGGI.list[open.length === 3 ? n : q.i === 2 ? 2 : n ? 1 : 0].replace('%', `a ${q.name}. One is parked near ${q.station}, ${euro(PAY[q.i])}`), ['Go on']); await c.ask(BIGGI.again, ['I will look around']); void L; this.say('🔧 The three places are on your map'); this.again();
  }
  /** She stays where she is and can be asked again. */
  again() { setTimeout(() => { const o = this.o; if (o) { o.done = false; o.used = false; } }, 1500); }
  onMap() { const L = [{ k: 'work', name: HALL.name, x: HALL.x, z: HALL.z, icon: 'wrench', label: `Paint, tuning and repairs for your own car · ${HALL.street} · never shut` }]; if (this.save.in) for (const q of this.left()) { const p = this.city.stations.places?.find(k => k.n === q.station); if (p) L.push({ k: 'work', name: q.name[0].toUpperCase() + q.name.slice(1), x: p.x, z: p.z + 24, icon: 'car', label: `Biggi pays ${euro(PAY[q.i])} · one is parked around here` }); } return L; }
  sleep() { this.o = null; this.guiding = false; this.inside = 0; }
  status() { return { week: this.week, list: this.list.map((q, i) => ({ ...q, done: this.save.done.includes(i) })), ...this.save, open: +this.open.toFixed(2), hunted: this.hunted }; }
}
