// Berlin Life — life/Decks: the car parks (city/ParkDeck.js, data/decks.js; roadmap 44). You drive in at the gate and up as far as you like; what you leave there is yours to come back to: dry, without fines, and safe from the tow truck.
//   your cars   stand where you put them (`c.in` = 'p:' + id, `c.at` = [x, z, direction, height] in the section `cars`), with their plate on the wall. At the yellow machine by the gate they fetch another one for you
//   hands       from 10 to 22 somebody on the ground floor paints and tunes (Workshop.elsewhere)          roof   many evenings people stand up there beside their cars and look at the city
// Nobody calls you here and nothing is announced: it is a place, not a task. Runs in every frame of the street, also when you stand on a floor (then the rest of life/ rests).
import { DECKS, HANDS, ROOF } from '../data/decks.js';
import { SIZE } from '../data/cars.js';
import { MOTOR } from '../data/economy.js';
import { ParkDeck, BASE, BAYS, FLOOR, GATE, GW, L, TOP } from '../city/ParkDeck.js';
import { OwnCar } from '../city/OwnCar.js';
import { U } from '../city/CityMaterials.js';
import { Walker } from '../people/Crowd.js';
import { cars } from '../state/Cars.js';
import { nameOf, yearOf } from '../data/carNames.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { row } from './CarMeet.js';
import { Talker, euro, note } from './Talk.js';

const PLAIN = ['car_hatch', 'car_wagon', 'car_old', 'car_suv', 'car_sedan'], LEN = { car_hatch: 4.1, car_sedan: 4.7, car_wagon: 4.8, car_van: 5.1, car_old: 4.4, car_suv: 4.7 }, INK = ['#c9ccce', '#17191d', '#5b6167', '#eeeeea', '#1f3050', '#7a1f22', '#27443a'], long = n => (n.startsWith('my_') ? SIZE[n.slice(3)][0] : LEN[n]);
export const deckName = v => DECKS.find(d => 'p:' + d.id === v)?.name || '';
export class Decks {
  /** o: { city, game, drive(), cars() → life/Cars.js, mount(o), park(), perch(obj or null), foot() → is he walking in the street, setPos(x, z) } */
  constructor(o) { this.o = o; this.t = 0; this.D = null; this.men = []; this.show = []; this.y = 0; }
  get talker() { return (this._t ||= new Talker({ parent: this.o.city.root, reach: 7, where: 'Car park', src: 'car' })); }
  mine(D = this.D) { return D ? cars.list.filter(c => c.in === 'p:' + D.d.id && c.at) : []; }
  get open() { const h = clock.minute / 60 % 24; return h >= 10 && h < 22; }
  /** People on the roof? Decided for the whole evening, 19:00 to 1:00. */
  up(d) { const h = clock.minute / 60 % 24, day = clock.dayNumber - (h < 1 ? 1 : 0); return (h >= 19 || h < 1) && chance('deck:' + d.id, 'roof', day) < (clock.weekday > 3 ? 0.85 : 0.5); }
  // ── Every frame ──
  update(dt, x, z, eye) {
    if ((this.t -= dt) <= 0) { this.t = 0.6; this.near(x, z); } const D = this.D; if (!D) return; const V = this.o.drive(), n = U.night.value;
    // through the gate
    if (V?.kind === 'car' && !V.hired) { const [u, v] = D.local(V.x, V.z); if (!V.deck && !V.low && u > -L / 2 - 0.6 && u < -L / 2 + 5 && Math.abs(v - GATE) < GW) V.enter(D, 0); else if (V.deck === D && u < -L / 2 - 1.2) V.enter(null); }
    else if (!V?.kind && !this.on && this.o.foot() && D.inside(x, z, -0.25)) this.stand(0);
    if (this.on && (V?.kind || !D.inside(x, z, 3))) this.leave();
    for (const c of this.mine()) { if (V?.mine?.c === c) continue; const b = this.o.cars().bodyOf(c); b.see(true); b.at(c.at[0], BASE + c.at[3], c.at[1], c.at[2]); b.slips(0); }
    for (const q of this.show) q.b.move(dt, { on: true, night: n }); if (D.g) for (const w of this.men) { const r = Math.hypot(w.pos.x - x, w.pos.z - z); w.face = r < 3.4 ? Math.atan2(x - w.pos.x, z - w.pos.z) : w.home; w.talk = this._t?.T?.who === w; w.update(dt, eye, 70); } this._t?.update(dt, eye);
  }
  near(x, z) {
    let b = null, bd = 330; for (const d of DECKS) { const r = Math.hypot(d.x - x, d.z - z); if (r < bd) { bd = r; b = d; } } if (this.D && (this.D.d !== b || !b)) this.drop(); const S = this.o.city.stream; if (!b || !S.loaded(b.x, b.z, 45)) return;
    if (!this.D) { this.D = new ParkDeck(b); this.D.build(this.o.city.root); this.tile = null; } const D = this.D, t = S.tileAt(b.x, b.z); if (this.tile !== t) { this.tile = t; this.clear(); D.block(S); this.fill = ''; }
    const up = this.up(b), key = `${clock.dayNumber}${Math.floor(clock.minute / 360)}${up}${this.open}`; if (key !== this.fill) { if (this.on || this.o.drive()?.deck) { if (this.fill) return; } this.fill = key; this.settle(up); } this.solid();
  }
  /** Nothing of the street stands where the house and its driveway are. */
  clear() { const { life } = this.o.city, D = this.D; for (const [t, l] of life.lists) { if (t.d > 700) continue; for (const n in l) l[n] = l[n].filter(q => { if (!D.inside(q[0], q[2], 1) && !D.drive(q[0], q[2])) return true; for (const s of q.seg || []) s[0] = s[2] = 1e9; return false; }); if (t.parked) t.parked = t.parked.filter(q => { if (q.own || !D.inside(q[0], q[2], 1.5) && !D.drive(q[0], q[2])) return true; for (const s of q.seg || []) s[0] = s[2] = 1e9; return false; }); } life.at = life.pk = null; }
  /** Who and what is here in this part of the day. */
  settle(up) {
    const D = this.D, R = this.o.city.root, id = D.d.id, part = Math.floor(clock.minute / 360) % 4, full = [0.15, 0.45, 0.6, 0.35][part], day = clock.dayNumber; this.empty(); this.strangers = []; const taken = (i, f) => this.mine().some(c => { const [bx, bz] = D.bay(i); return Math.abs(c.at[3] - f * FLOOR) < 1 && Math.hypot(c.at[0] - bx, c.at[1] - bz) < 2.6; });
    for (let f = 0; f < TOP; f++) for (let i = 0; i < BAYS * 2; i++) { const h = n => chance(`deck:${id}:${f}:${i}`, n, day * 4 + part); if (h('there') > full * (1 - f * 0.25) || i === BAYS - 1 && !f || i === BAYS - 2 && !f || taken(i, f)) continue; const [x, z, a] = D.bay(i), n = PLAIN[Math.floor(h('kind') * PLAIN.length)], q = [x, BASE + f * FLOOR, z, -(a + (h('way') < 0.25 ? Math.PI : 0)), 1, INK[Math.floor(h('col') * INK.length)], n]; Object.assign(q, { deck: id, locked: true, want: true }); this.strangers.push(q); } this.tile.parked?.push(...this.strangers); this.o.city.life.pk = null;
    const man = (u, v, y, yaw, [name, kind], seed) => { const [x, z] = D.w(u, v), w = new Walker(R, { x, y: BASE + y, z, yaw, kind, seed, speed: 1.2 }); w.home = yaw; w.name = name; this.men.push(w); return w; };
    if (this.open) { const q = HANDS[DECKS.indexOf(D.d) % HANDS.length]; this.hand = man(L / 2 - 3, 11, 0, -D.d.a + Math.PI, q, q[2]); }
    if (up) { const w = Math.floor((day - 1) / 7) + DECKS.indexOf(D.d) * 3, K = row(w).slice(0, 3), y = TOP * FLOOR; K.forEach((q, i) => { const [x, z, a] = D.bay(2 + i * 3); if (taken(2 + i * 3, TOP)) return; const b = new OwnCar(R, { k: q.k, col: q.col, tune: q.tune, plate: `B-${'KLM'[i]}${'PST'[i]} ${1000 + Math.floor(chance('deckplate', String(i), w) * 8999)}`, holder: 'BERLIN' }); b.at(x, BASE + y, z, a + Math.PI); b.see(true); this.show.push({ ...q, b, x, z, a, y }); });
      const n = 4 + Math.floor(chance('deck:' + id, 'many', day) * 3); for (let i = 0; i < n; i++) { const q = ROOF[(i + day + DECKS.indexOf(D.d)) % ROOF.length], u = -13 + i * 4.6; man(u, i % 2 ? 7.2 : 13.1, y, -D.d.a + (i % 2 ? Math.PI : 0), q, 6200 + i * 7 + day % 50); } }
  }
  empty() { const P = this.tile?.parked; if (P && this.strangers) for (const q of this.strangers) { const i = P.indexOf(q); if (i >= 0) P.splice(i, 1); } this.strangers = []; for (const w of this.men) w.drop(); this.men = []; this.hand = null; for (const q of this.show) q.b.drop(); this.show = []; this.o.city.life.pk = null; }
  /** Everything that stands in the way in here. */
  solid() { const D = this.D; if (!D) return; const L0 = (this.strangers || []).map(q => ({ x: q[0], z: q[2], a: -q[3], y: q[1] - BASE, l: long(q[6]) })); for (const q of this.show) L0.push({ x: q.x, z: q.z, a: q.a, y: q.y, l: SIZE[q.k][0], show: q }); for (const c of this.mine()) if (this.o.drive()?.mine?.c !== c) L0.push({ x: c.at[0], z: c.at[1], a: c.at[2], y: c.at[3], l: SIZE[c.k][0], c }); D.cars = L0; }
  drop() { this.leave(); if (this.o.drive()?.deck === this.D) this.o.drive().enter(null); this.empty(); for (const c of this.mine()) this.o.cars().body.get(c.id)?.see(false); this._t?.abort(); this.D.drop(); this.D = this.tile = null; }
  // ── On foot ──
  stand(y) { const D = this.D, me = this; this.y = y; this.on = { deck: D, get y() { return BASE + me.y; }, resolve: (x0, z0, x, z) => { const [u, v] = D.local(x, z); if (me.y < 0.5 && u < -L / 2 + 0.15 && Math.abs(v - GATE) < GW - 0.2) { me.leave(); return [x, z]; } const q = D.walk(x0, z0, x, z, me.y); me.y = q[2]; return [q[0], q[1]]; }, at: (x, z) => this.at(x, z) }; this.o.perch(this.on); }
  leave() { if (!this.on) return; this.on = null; this.o.perch(null); }
  /** Your car stays where it is now. */
  keep(V) { const c = V.mine.c; c.in = 'p:' + V.deck.d.id; c.at = [V.x, V.z, V.a, V.deckY].map(v => Math.round(v * 100) / 100); delete c.low; cars.store(); }
  /** You get out on a floor (CityDrive.stop) → where you stand. c = your own car, or null: a borrowed one is taken away when you are gone. */
  parked(V) {
    const D = V.deck, y = V.deckY, c = V.mine?.c || null; if (!c) { const q = [V.x, BASE + y, V.z, -V.a, 1, V.col, V.name]; Object.assign(q, { deck: D.d.id, want: true, locked: true }); this.strangers.push(q); this.tile?.parked?.push(q); this.o.city.life.pk = null; }
    const k = Math.cos(V.a), s = Math.sin(V.a); let at = null; D.cars = D.cars.filter(q => q.c !== c || !c); for (const m of [-1.5, 1.5, -2.2, 2.2, -3, 3]) { const X = V.x - s * m, Z = V.z + k * m, [u, v] = D.local(X, Z), h = D.step(u, v, y); if (h !== null && !D.hit(X, Z, h, 0.25)) { at = [X, Z]; break; } } if (!at) { const [u] = D.local(V.x, V.z); at = D.w(Math.max(-20, Math.min(20, u)), 6); }
    this.stand(y); setTimeout(() => this.D && this.solid(), 0); return at;
  }
  ride(c) { const q = [c.at[0], BASE + c.at[3], c.at[1], -c.at[2], 1, c.col, 'my_' + c.k]; Object.assign(q, { own: c.id, mine: true, dent: c.dent }); const y = c.at[3], D = this.D; this._t?.abort(); this.leave(); delete c.in; delete c.at; this.o.mount({ kind: 'car', q, deck: D, deckY: y }); if (this.o.drive().kind) { cars.store(); this.solid(); } else { c.in = 'p:' + D.d.id; c.at = [q[0], q[2], -q[3], y]; this.stand(y); } }
  /** The yellow button while you stand on a floor. */
  at(x, z) {
    const T = this._t?.at(); if (T) return T; const D = this.D, [u, v] = D.local(x, z), y = this.y; if (y < 1 && Math.hypot(u + L / 2 - 1.2, v - GATE + GW + 0.6) < 1.7) return { text: 'Fetch a car', fn: () => this.fetch() };
    for (const w of this.men) if (Math.abs(w.pos.y - BASE - y) < 1 && Math.hypot(w.pos.x - x, w.pos.z - z) < 2.1) return w === this.hand ? { text: `Talk to ${w.name}`, fn: () => this.talker.play(c => this.work(c), w) } : { text: `Talk to ${w.name}`, fn: () => this.talker.play(c => c.ask(ROOF.find(q => q[0] === w.name)?.[2] || '“Nice up here.”', ['It is']), w) };
    const q = D.hit(x, z, y, 1.1); if (q?.c) return q.c.fix || q.c.dead ? null : { text: `Drive the ${cars.name(q.c)}`, fn: () => this.ride(q.c) }; if (q?.show) return { text: `${nameOf(q.show.k)} · ${yearOf(q.show.k)}`, fn: () => note(`“${q.show.who[2]}”`) }; return y > 1 ? { text: 'Down to the street', fn: () => { const [a, b] = D.w(-L / 2 + 2, GATE); this.y = 0; this.o.setPos(a, b); } } : null;
  }
  /** Another car of yours, from wherever it stands. */
  fetch() {
    const A = cars.list.filter(c => c.in !== 'p:' + this.D.d.id && !c.dead && !c.fix && !(c.held >= clock.dayNumber)), D = this.D; if (!A.length) return void note(cars.list.length ? 'Everything you own is already in here' : 'It asks for a number plate. You have none yet');
    this.talker.play(async c => {
      for (let p = 0; ; p += 3) { const L3 = A.slice(p, p + 3), more = A.length > p + 3, i = await c.ask(`“Which one shall we bring you?” · ${euro(MOTOR.bring)}`, [...L3.map(q => `${cars.name(q)} · ${q.plate}`), more ? 'Others' : 'None']); if (i === L3.length) { if (more) continue; return; } const q = L3[i]; let b = -1; for (let j = 0; j < BAYS * 2 && b < 0; j++) { const [x, z] = D.bay(j); if (!D.hit(x, z, 0, 0.4)) b = j; } if (b < 0) return void await c.ask('“Full down here. Try again in an hour.”', ['All right']);
        if (!globalThis.BerlinStreet?.charge(MOTOR.bring, 'Car fetched', { where: D.d.name, src: 'car' })) return void await c.ask('“That was not enough money.”', ['I know']); const C = this.o.cars(), s = C.spot.get(q.id), [x, z, a] = D.bay(b); if (s) C.lift(s); C.spot.delete(q.id); delete q.bay; delete q.low; q.in = 'p:' + D.d.id; q.at = [x, z, a, 0].map(v => Math.round(v * 100) / 100); q.look = null; cars.store(); this.solid(); return void await c.ask(`“Ground floor, bay ${b + 1}. It has been on the road for a while and says hello.”`, ['Thank you']); }
    }, { x: D.w(-L / 2 + 1.2, GATE - GW - 0.6)[0], y: 1.7, z: D.w(-L / 2 + 1.2, GATE - GW - 0.6)[1] });
  }
  /** Paint and tuning, for a car of yours that stands in here. */
  async work(c) {
    const A = this.mine().filter(q => !q.dead && !q.fix); if (!A.length) return void await c.ask('“Put something of yours in here first. I do not work on what is not there. I tried it once, it was very quiet.”', ['Makes sense']);
    let q = A[0]; if (A.length > 1) { const i = await c.ask('“Which one?”', [...A.slice(0, 3).map(k => cars.name(k)), 'None']); if (i >= Math.min(3, A.length)) return; q = A[i]; } const C = this.o.cars(); await C.shop.elsewhere(c, { c: q, q: null, b: C.bodyOf(q) }, this.D.d.name);
  }
  onMap() { return DECKS.map(d => { const n = cars.list.filter(c => c.in === 'p:' + d.id).length, g = [d.x - Math.cos(d.a) * (L / 2 + 3) - Math.sin(d.a) * GATE, d.z - Math.sin(d.a) * (L / 2 + 3) + Math.cos(d.a) * GATE]; return { k: 'homes', name: d.name, x: g[0], z: g[1], icon: 'car', label: n ? `${n === 1 ? 'One car' : `${n} cars`} of yours in here` : 'Four floors and a roof · always open' }; }); }
  sleep() { if (this.D) this.drop(); }
  status() { return { deck: this.D?.d.id || null, y: this.y, on: !!this.on, cars: this.D?.cars.length || 0, men: this.men.length, show: this.show.length }; }
}
