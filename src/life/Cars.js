// Berlin Life — life/Cars: your own car in the city (roadmap 13c). What you own is in state/Cars.js; how it looks in city/OwnCar.js; how it drives in CityDrive.js (`fleet` = this part).
//   standing     your cars stand where you left them, also tomorrow; boot at the back, slip on the windscreen, parking inside the Ring
//   Lots         two places where cars are sold (CarLots.js)          Ad     a private seller next to his car, from the site Kleinkram
//   Workshop     repairs, paint and everything else you can have done, in Biggi's hall (Workshop.js)     Meet   Friday and Saturday evening, beautiful cars in a row (CarMeet.js)
//   CarFix       377 real workshops beside the road, and the tow truck to the nearest one (CarFix.js)
//   CarBring     “Brudi brings”: your car comes to where you are (CarBring.js)
//   Shed         something under a sheet in a village                  Pumps  226 real filling stations (CarPumps.js)
// Phone: src/phone/CarsPage.js. Console: BerlinStory.cars.status()
import { cars } from '../state/Cars.js';
import { homes } from '../state/Homes.js';
import { hurt, worn } from '../state/Damage.js';
import { CARS, MOTOR } from '../data/economy.js';
import { CARHAGGLE, CLERK, LOTS, NOTES, PAINTS, PRIVATE, SAYS, SELLERS, SIZE } from '../data/cars.js';
import { nameOf, yearOf } from '../data/carNames.js';
import { OwnCar } from '../city/OwnCar.js';
import { Dips } from '../city/Dips.js';
import { deckName } from './Decks.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { limit } from '../state/Limit.js';
import { self } from '../state/Self.js';
import { inRing } from '../state/Rush.js';
import { LookSheet } from '../ui/LookSheet.js';
import { registered } from './story.js';
import { Stand, Talker, euro, note } from './Talk.js';
import { send } from './mail.js';
import { Lot } from './CarLots.js';
import { Pumps } from './CarPumps.js';
import { CarFix } from './CarFix.js';
import { near } from '../state/Near.js';
import { CarBring } from './CarBring.js';
import { atTime } from '../state/Hours.js';
import { Shed } from './CarShed.js';
import { Workshop } from './Workshop.js';
import { Meet } from './CarMeet.js';

const S = () => globalThis.BerlinStreet, G = () => globalThis.__berlinMetroGame, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), HOME = 900, ROSA = c => c.stations.places?.find(p => p.n === 'Rosa-Luxemburg-Platz');
/** The number of the week of this city: everything that is for sale changes with it. */
export const weekNo = () => Math.floor((clock.dayNumber - 1) / 7);
/** Corners of a car as walls for whoever walks. */
export function walls(stream, x, z, a, k) { const [L, W] = SIZE[k], h = L / 2, w = W / 2, c = Math.cos(a), s = Math.sin(a), P = [[h, w], [h, -w], [-h, -w], [-h, w]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); return P.map((p, i) => stream.block(...p, ...P[(i + 1) % 4])).filter(Boolean); }

export class Cars {
  constructor(o) {
    cars.reload(); this.o = o; this.t = 0; this.body = new Map(); this.spot = new Map(); this.lidK = 0; const D = o.drive(); if (D) D.fleet = this; this.lots = LOTS.map(d => new Lot(this, d)); this.pumps = new Pumps(this); this.fix = new CarFix(this); this.bring = new CarBring(this); this.shed = new Shed(this); this.shop = new Workshop(this); this.meet = new Meet(this);
    this.stands = [new Stand(o.life2, { id: 'carseller', name: 'The seller', k: 'm_shirt', seed: 3300, label: () => `The ${this.ad ? nameOf(this.ad.k) : 'car'}`, call: 'You are here for the car?', talk: c => this.private(c) }, () => this.adSpot && [this.adSpot.sx, this.adSpot.sz, this.adSpot.yaw, 1], () => !!this.adSpot), this.shed.stand, this.fix.stand];
  }
  get city() { return this.o.city; } get list() { return cars.list; } get data() { return cars.data; }
  /** One conversation at a time, for everybody who sells cars. */
  get talker() { return (this._t ||= new Talker({ parent: this.city.root, reach: 9, where: 'Car', src: 'car' })); }
  eye() { const p = this.o.game.camera.position, R = this.city.root.position; return { x: p.x - R.x, y: p.y - R.y, z: p.z - R.z }; }
  // ── fleet: what CityDrive asks ──
  /** You get in. */
  take(q) { const c = cars.get(q.own); if (!c) return null; this.spot.delete(c.id); const body = this.bodyOf(c); if (body.blob) body.blob.visible = false; this.m0 = 0; this.warned = cars.range(c) < 15; if (c.bald) { delete c.bald; note('🛞 Your sports tyres are finished. Ordinary ones are on now'); } if (cars.empty(c)) note('⛽ The tank is empty. Walking pace is all it has left'); return { c, body }; }
  left(q) { if (!q.low) q[1] = this.city.stream.nav(q[0], q[2]) === 1 ? 0 : 0.1; this.spot.set(q.own, q); }
  /** You got out, or the car was taken from you: it stays here. */
  done({ c, body }, D) { this.burn(c, D); if (body.blob) body.blob.visible = true; this.keep(c, D); cars.store(); body.move(0.1, { on: false }); this.t = 0; }
  keep(c, D) { c.x = Math.round(D.x * 100) / 100; c.z = Math.round(D.z * 100) / 100; c.a = Math.round(D.a * 1000) / 1000; c.dent = Math.round(Math.min(40, D.dent || 0) * 10) / 10; c.y = 0; if (D.low) c.low = 1; else delete c.low; }
  burn(c, D) { const m = D.metres - this.m0; if (m > 0) { cars.drive(c, m); this.m0 = D.metres; } }
  bodyOf(c) { let b = this.body.get(c.id); if (!b) this.body.set(c.id, b = new OwnCar(this.city.root, { k: c.k, col: c.col, plate: c.plate, holder: c.holder || 'BERLIN', dmg: cars.marks(c), tune: c.tune })); return b; }
  /** Somebody (you, in another car) has run into it. */
  dented(id, u, w, d) { const c = cars.get(id); if (!c) return; const [L, W] = SIZE[c.k]; hurt(cars.marks(c), { k: 'my_' + c.k, hl: L / 2, hw: W / 2 }, u, w, d); c.dent = Math.round(Math.min(40, (c.dent || 0) + Math.min(6, Math.max(0, d - 1))) * 10) / 10; const q = this.spot.get(id); if (q) q.dent = c.dent; cars.store(); this.body.get(id)?.harm(c.dmg); }

  // ── Every frame ──
  update(dt, x, z) {
    this.x = x; this.z = z; const D = this.o.drive(), M = D?.mine; if (M) this.driving(dt, D, M);
    if ((this.t -= dt) <= 0) { this.t = 0.5; for (const c of this.list) if (c !== M?.c) this.stand(c, x, z); for (const id of [...this.body.keys()]) if (!cars.get(id)) this.forget(id); this.adTick(x, z); }
    for (const c of this.list) { if (c === M?.c || c.at) continue; const b = this.body.get(c.id), q = this.spot.get(c.id); if (!b || !q) { b?.see(false); continue; } b.see((q[0] - x) ** 2 + (q[2] - z) ** 2 < 62500); b.at(q[0], q[1], q[2], -q[3], q.rot || null); b.slips(c.note || 0); if (b === this.lidOf) b.lid(this.lidK = Math.max(0, Math.min(1, this.lidK + (LookSheet.on ? dt * 2.2 : -dt * 2.2)))); else if (b.t) b.lid(0); }
    if (this.adBody) { const s = this.adSpot, n = !!s && Math.hypot(s.x - x, s.z - z) < 250; this.adBody.see(n); const q = this.adQ; if (n && q) this.adBody.at(q[0], q[1], q[2], -q[3], q.rot || null); }
    for (const l of this.lots) l.update(dt, x, z); this.pumps.update(dt, x, z); this.fix.update(dt, x, z); this.shed.update(dt, x, z); this.shop.update(dt, x, z); this.meet.update(dt, x, z); OwnCar.litter(dt); for (const s of this.stands) s.update(dt, x, z);
    const T = this._t; if (T) { if (T.on !== this.was) { this.was = T.on; document.documentElement.classList.toggle('bl-talk', T.on); } T.update(dt, this.eye()); }
  }
  driving(dt, D, { c }) {
    this.burn(c, D); if ((this.st = (this.st || 0) - dt) <= 0) { this.st = 9; this.keep(c, D); cars.store(); } const r = cars.range(c); if (!this.warned && r < 15) { this.warned = true; note(`⛽ ${CARS[c.k].burns === 'power' ? 'Battery' : 'Fuel'} for ${Math.max(1, Math.round(r))} km more · the pumps are on your map`); } if (r > 20) this.warned = false; if (cars.empty(c) && !this.dry) { this.dry = true; note('⛽ Empty. It rolls on at walking pace, out of politeness'); } if (r > 1) this.dry = false;
  }
  /** Puts a car back in its place when the street around it is there. */
  stand(c, x, z, fits = false) {
    const { stream, life } = this.city, t = stream.tileAt(c.x, c.z); let q = this.spot.get(c.id) || null; if (c.in) { if (q) { this.lift(q); this.spot.delete(c.id); } return; } if (!t || !life.lists.has(t) || !t.parked) { if (q) this.spot.delete(c.id); return; }
    if (q && !t.parked.includes(q)) { const u = stream.tileAt(q[0], q[2]); if (!u?.parked?.includes(q) && ![...life.lists.keys()].some(k => k.parked?.includes(q))) { this.spot.delete(c.id); q = null; } }
    if (!q && c.bay) { let b = null, bd = 90; for (const [k] of life.lists) for (const p of k.parked || []) { const d = Math.hypot(p[0] - c.x, p[2] - c.z); if (!p.own && !p.mine && !p.want && d < bd) { bd = d; b = p; } } delete c.bay; if (b) { c.x = b[0]; c.z = b[2]; c.a = -b[3]; } cars.store(); if (!stream.tileAt(c.x, c.z)?.parked) return; }   // brought by the tow truck: the nearest bay
    if (!q) { const n = stream.nav(c.x, c.z); if (n === 3 || n === 4) [c.x, c.z] = stream.freeNear(c.x, c.z, false); if (!fits) this.clear(c.x, c.z, SIZE[c.k][0] / 2 + 1.2); q = [c.x, stream.nav(c.x, c.z) === 1 ? 0 : 0.1, c.z, -c.a, 1, c.col, 'my_' + c.k]; Object.assign(q, { own: c.id, mine: true, dent: c.dent, seg: walls(stream, c.x, c.z, c.a, c.k) }); if (c.low && Dips.inside(c.x, c.z)) { q.low = true; q[1] = Dips.y(true, c.x, c.z); for (const s of q.seg) s[5] = 1; } t.parked.push(q); this.spot.set(c.id, q); life.pk = null; this.bodyOf(c); }
    else if (Math.abs(q[0] - c.x) + Math.abs(q[2] - c.z) > 0.08) { c.x = Math.round(q[0] * 100) / 100; c.z = Math.round(q[2] * 100) / 100; c.a = -q[3]; cars.store(); }   // somebody pushed it
    if (q.locked && !q.clamp) { c.held = clock.dayNumber; cars.store(); } q.locked = q.clamp = c.held >= clock.dayNumber || !!c.dead || !!c.fix; if (cars.rest(c, this.zone(c)) && Math.hypot(c.x - x, c.z - z) < 60) note('🧾 Somebody has put something under your wiper');
  }
  /** Out of the way with the parked cars of the street that stand in the same place. */
  clear(x, z, r) { const { life } = this.city; for (const [t] of life.lists) { if (t.d > 700) continue; for (let i = (t.parked?.length || 0) - 1; i >= 0; i--) { const q = t.parked[i]; if (q.own || q.mine || Math.hypot(q[0] - x, q[2] - z) > r + 1.6) continue; for (const s of q.seg || []) s[0] = s[2] = 1e9; t.parked.splice(i, 1); } } life.pk = null; }
  forget(id) { const b = this.body.get(id), q = this.spot.get(id); b?.drop(); this.body.delete(id); this.spot.delete(id); if (q) this.lift(q); }
  /** Takes a standing car out of the street. */
  lift(q) { for (const s of q.seg || []) s[0] = s[2] = 1e9; for (const [t] of this.city.life.lists) { const i = t.parked?.indexOf(q) ?? -1; if (i >= 0) t.parked.splice(i, 1); } this.city.life.pk = null; }
  /** A car that is for sale: solid, not to be taken. */
  show(k, x, z, a) { const { stream, life } = this.city, t = stream.tileAt(x, z); if (!t?.parked) return null; this.clear(x, z, SIZE[k][0] / 2 + 0.4); const q = [x, stream.nav(x, z) === 1 ? 0 : 0.1, z, -a, 1, '#888', 'my_' + k]; Object.assign(q, { own: 'sale', locked: true, seg: walls(stream, x, z, a, k) }); t.parked.push(q); life.pk = null; return q; }

  // ── Parking ──
  home() { return this.o.life?.homes?.home() || this.o.points()?.homeDoor?.() || this.city.stations.places?.find(p => p.n === 'Rosa-Luxemburg-Platz') || { x: 0, z: 0 }; }
  /** Does it cost something here? Inside the Ring, but not near your own door: there you have a permit. */
  zone(c) { const h = this.o.points()?.homeDoor?.() || ROSA(this.city) || this.home(); return inRing(c.x, c.z) && Math.hypot(c.x - h.x, c.z - h.z) > HOME && !homes.near(c.x, c.z, HOME); }
  parked(c) { if (c.in) return deckName(c.in) ? `In ${deckName(c.in)}` : `In the garage, ${homes.name(c.in)}`; const z = this.zone(c); return !z ? '' : cars.covered(c) ? 'Paid for today' : `Costs ${euro(MOTOR.ticket)} a day here, or ${euro(MOTOR.fine)} if you are unlucky`; }

  // ── The yellow button ──
  at(x, z, hold) {
    const T = this._t?.at(); if (T) return T; if (hold || this.o.drive()?.kind) return null; const D2 = this.shop.at(x, z) || this.meet.at(x, z) || this.near(x, z) || this.fix.near(x, z); if (D2) return D2; for (const l of this.lots) { const a = l.at(x, z); if (a) return a; } return null;
  }
  /** Something about a car of yours that you are standing next to. Nothing here = you get in (CityDrive.find). */
  near(x, z) {
    for (const c of this.list) {
      const q = this.spot.get(c.id); if (!q || q.low || Math.abs(q[0] - x) > 6 || Math.abs(q[2] - z) > 6) continue; const a = -q[3], k = Math.cos(a), s = Math.sin(a), dx = x - q[0], dz = z - q[2], u = dx * k + dz * s, v = Math.abs(-dx * s + dz * k), [L, W] = SIZE[c.k], out = Math.hypot(Math.max(0, Math.abs(u) - L / 2), Math.max(0, v - W / 2)); if (out > 1.6) continue;
      if (c.note) return { text: `Read what is under the wiper${c.note > 1 ? ` (${c.note})` : ''}`, fn: () => { const n = c.note; c.note = 0; cars.store(); note(`🧾 “${NOTES[c.id % NOTES.length]}” · ${euro(MOTOR.fine * n)}, with the bill on Monday`); } };
      if (c.dead) return { text: `It does not start · battery and tyres ${euro(this.shed.cost)}`, fn: () => this.shed.revive(c) };
      if (c.fix) return { text: `In repair · ready ${atTime(c.fix.t)}`, fn: () => note(`🔧 They are still at it. Ready ${atTime(c.fix.t)}`) };
      if (u > L / 2 - 0.25 && v < W / 2 + 0.4 && cars.repair(c).drive) return { text: 'Call the tow truck', fn: () => this.fix.call(c) };
      if (u < -L / 2 + 0.25 && v < W / 2 + 0.5) return { text: cars.room(c) ? 'Open the boot' : 'The boot is a rumour', fn: () => (cars.room(c) ? this.boot(c) : note('There is room in there for a telephone, if the telephone is optimistic')) };
      if (c.held >= clock.dayNumber) return { text: 'Clamped until tomorrow', fn: () => note('🔒 A yellow clamp on the wheel. It comes off tomorrow') };
      if (u > L / 2 - 0.25 && v < W / 2 + 0.4 && this.zone(c) && !cars.covered(c)) return { text: `Parking ticket · ${euro(MOTOR.ticket)} for today`, fn: () => this.ticket(c) };
    } return null;
  }
  ticket(c) { if (cars.ticket(c)) { note('🅿️ Paid for today. The slip lies behind the windscreen, the wrong way up, as it should'); return true; } note('Not enough money for the ticket machine'); return false; }
  wheel(x, z) { const T = this._t?.at(); if (T) return T; const D = this.o.drive(); return D?.mine ? this.pumps.at(D, D.mine.c) || this.fix.wheel(D, D.mine.c) : null; }

  // ── Boot ──
  boot(c) {
    this.lidOf = this.body.get(c.id); const bag = () => G()?.metroEconomy?.surfaceItems || {}, name = id => { const q = S()?.thing?.(id); return q ? `${q[1] || ''} ${q[0]}`.trim() : id; }, row = (k, id, n, w) => `<button class="it" data-k="${k}" data-v="${esc(id)}"><span>${esc(name(id))}${n > 1 ? ` × ${n}` : ''}</span><i>${w}</i></button>`;
    LookSheet.board({ title: `Boot · ${cars.name(c)}`, done: () => S()?.earn(0), html: () => { const B = Object.entries(c.boot || {}).filter(q => q[1] > 0), A = Object.entries(bag()).filter(([id, n]) => n > 0 && id !== 'delivery_package'); return `<h4>In the boot · ${cars.load(c)} of ${cars.room(c)}</h4>${B.map(([id, n]) => row('out', id, n, 'Take out')).join('') || '<p>A warning triangle, a blanket and room for more.</p>'}<h4>In your bag</h4>${A.map(([id, n]) => row('in', id, n, 'Put in')).join('') || '<p>Nothing that needs driving around.</p>'}`; },
      on: (k, id) => { const b = bag(); if (k === 'in' && b[id] > 0) { const n = cars.put(c, id); if (n) b[id] -= n; else note('The boot is full. It says so itself, by not shutting'); if (!b[id]) delete b[id]; } if (k === 'out') { const n = cars.take(c, id); if (n) b[id] = (b[id] || 0) + n; } S()?.earn(0); } });
  }
  /** A car of yours with a boot of at least `size`, close enough to carry something to. */
  close(r, size = 1) { return this.list.find(c => !c.dead && CARS[c.k].boot >= size && Math.hypot(c.x - this.x, c.z - this.z) < r) || null; }

  // ── Buying: the same for the dealer, the private seller and the shed ──
  /** o: { k, col, price, dent, fuel, x, z, a, where, holder, dead } · c = the talk → the car or null */
  async sign(c, o) {
    let hint = '', plate = ''; const own = `${(self.name || 'BE').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'BE'} ${100 + Math.floor(chance('plate', o.k) * 899)}`; for (let i = 0; i < 6 && !plate; i++) { const t = await LookSheet.ask({ title: 'Your number plate', text: hint || 'B is given. One or two letters and up to four figures are yours. Choose well, you will have to remember it.', value: plate || own, ok: 'Stamp it', max: 10 }), r = cars.plate(t || own, o.k); plate = r.plate; hint = CLERK[r.why] || ''; } plate ||= cars.plate('BE ' + (1000 + cars.data.n), o.k).plate;
    const q = cars.buy(o.k, o.price, { ...o, plate }); if (!q) return null; q.holder = o.holder || 'BERLIN'; cars.store(); this.stand(q, this.x, this.z); this.t = 0; globalThis.BerlinToday?.count?.('car'); note(`🔑 ${nameOf(o.k)} · ${plate} · ${o.dead ? 'yours, as soon as it starts' : 'it is yours'}`); return q;
  }
  /** May you have a car at all? It needs a plate, and a plate needs an address. */
  papers() { return registered(); }
  /** Talking about the price: once a car and day. → the new price or 0 */
  haggle(key, price, floor = 1 - MOTOR.haggle) { const k = 'carprice:' + key; if (!limit.left(k)) return 0; limit.use(k); self.train?.('talk', 3); const odds = 0.4 + 0.07 * (self.skill?.('talk') || 0); if (chance('car:' + key, 'haggle') > odds) return 0; return Math.max(Math.round(price * floor / 100) * 100, Math.round(price * (0.96 - 0.05 * chance('car:' + key, 'off')) / 1000) * 1000); }

  // ── Kleinkram ──
  /** Two private cars a week: [{ key, k, col, dent, price, who, at, flaw }] */
  ads() { const w = weekNo(), used = {}; return [0, 1].map(i => { const h = n => chance(`carad:${i}`, n, w); let k = PRIVATE.kinds[Math.floor(h('kind') * PRIVATE.kinds.length)]; if (used[k]) k = k === 'city' ? 'hatch' : 'city'; used[k] = 1; const dent = Math.floor(h('dent') * 9), who = (Math.floor(h('who') * SELLERS.length) + i) % SELLERS.length; return { key: `ad:${w}:${i}`, k, col: PAINTS[k][Math.floor(h('col') * PAINTS[k].length)], dent, price: Math.max(12000, Math.round(CARS[k].price * (0.84 + 0.16 * h('price')) * (1 - dent * MOTOR.dent) / 1000) * 1000), who, at: near.station(`car:${w}:${i}`, { from: 700, to: 3600, days: 9 }) || PRIVATE.at[Math.floor(h('at') * PRIVATE.at.length)], flaw: Math.floor(h('flaw') * PRIVATE.flaw.length) }; }).filter(a => !cars.data.seen[a.key]); }
  /** You have agreed on the site: he waits next to it, today and tomorrow. */
  agree(key, i) { const a = this.ads().find(q => q.key === key), [, part, odds, yes, no] = CARHAGGLE[i]; if (!a) return 'It has just gone.'; if (cars.data.ad) return 'First look at the other one.'; if (chance('caradsay:' + key, String(i)) > odds) { cars.data.no[key] = clock.dayNumber; cars.store(); return no; } cars.data.ad = { ...a, price: Math.round(a.price * part / 1000) * 1000, day: clock.dayNumber }; cars.store(); return yes; }
  get ad() { return cars.data.ad; }
  adTick(x, z) {
    const a = this.ad, gone = () => { if (this.adQ) this.lift(this.adQ); this.adQ = null; this.adBody?.drop(); this.adBody = null; this.adSpot = null; }; if (!a) { if (this.adBody) gone(); return; } if (clock.dayNumber > a.day + 1) { cars.data.ad = null; cars.data.seen[a.key] = 1; cars.store(); gone(); return void send('shop', 'Car is gone. Somebody else came, and on time.', { name: SELLERS[a.who][0] }); }
    const p = this.city.stations.places?.find(q => q.n === a.at), S0 = this.city.stream; if (!p || Math.hypot(p.x - x, p.z - z) > 420) { if (this.adBody) gone(); return; } if (this.adSpot) { if (!S0.tileAt(this.adSpot.x, this.adSpot.z)?.parked?.includes(this.adQ)) gone(); return; } if (!S0.loaded(p.x, p.z, 160)) return;
    let b = null, bd = 1e9; for (const [t] of this.city.life.lists) for (const q of t.parked || []) { if (q.own || q.mine || q.tip || q.rot || q.want) continue; const d = Math.abs(Math.hypot(q[0] - p.x, q[2] - p.z) - 60); if (d < bd && d < 120) { bd = d; b = q; } } if (!b) return; const [bx, , bz, by] = b, ang = -by; this.adQ = this.show(a.k, bx, bz, ang); if (!this.adQ) return; this.adBody = new OwnCar(this.city.root, { k: a.k, col: a.col, plate: 'B-YE ' + (100 + a.who * 37), holder: 'BERLIN', dmg: a.dent ? worn(a.k, a.dent, a.key) : null }); this.adBody.at(bx, this.adQ[1], bz, ang); this.adBody.tag(euro(a.price));
    let sx = bx, sz = bz; for (const m of [1.7, -1.7, 2.4, -2.4, 3.4, -3.4]) { sx = bx - Math.sin(ang) * m; sz = bz + Math.cos(ang) * m; if (S0.nav(sx, sz) !== 1 && S0.free(sx, sz, 0.4)) break; } this.adSpot = { x: bx, z: bz, a: ang, sx, sz, yaw: Math.atan2(bx - sx, bz - sz) + 1.2 }; const w = SELLERS[a.who]; Object.assign(this.stands[0].def, { name: w[0], k: w[1], seed: w[2] });
  }
  async private(c) {
    const a = this.ad; if (!a) return; const w = SELLERS[a.who]; let price = a.price, told = false; await c.ask(w[4], ['Can I have a look?']);
    for (;;) {
      const k = await c.ask(`${nameOf(a.k)}, ${yearOf(a.k)}. ${euro(price)}. ${a.dent > 4 ? 'It has been in close contact with other cars.' : a.dent ? 'A few marks, as we all have.' : 'Hardly a scratch.'}`, [`I will take it · ${euro(price)}`, 'Look underneath', told ? 'And with that in mind, the price?' : 'What about the price?', 'No, thank you']);
      if (k === 3) { this.over(a); return void await c.ask('“No problem. It was not you, it was the car.” The car looks at the ground.', ['Goodbye']); }
      if (k === 1) { told = true; await c.ask(`You lie down on the road. Berlin from below. ${PRIVATE.flaw[a.flaw]}`, ['Up again']); continue; }
      if (k === 2) { const n = this.haggle(a.key, price, told && a.flaw < 3 ? 0.84 : undefined); if (n && n < price) { price = n; await c.ask(`“All right, all right. ${euro(price)}. And you never saw that.”`, ['Hm']); } else await c.ask('“That is what it costs. I have two children and a third idea.”', ['I see']); continue; }
      if (!this.papers()) return void await c.ask('“And on whose name do we write it?” You have no address yet, so there is no plate. “Come back when you live somewhere.”', ['Room 14, I know']); if ((c.money?.() ?? 0) < price) { await c.ask('“That is not enough.” He counts it a second time, out of politeness.', ['I know']); continue; }
      const s = this.adSpot; if (!s) return; this.lift(this.adQ); this.adQ = null; const q = await this.sign(c, { k: a.k, col: a.col, price, dent: a.dent, key: a.key, fuel: 0.04, x: s.x, z: s.z, a: s.a, where: 'Kleinkram' }); if (!q) { this.over(a); return; } this.over(a); return void await c.ask('He gives you the key and holds on to it for one second longer than he has to. “She likes to be greeted in the morning.”', ['I will do that']);
    }
  }
  over(a) { cars.data.seen[a.key] = 1; cars.data.ad = null; cars.store(); this.t = 0; }

  // ── Services from the phone ──
  can(c) { return cars.can(c) ? 'Somebody on a yellow moped stood there before you had hung up. Five litres are in.' : 'Not enough money. They do not come for a smile, we have asked.'; }
  tow(c) { if (this.o.drive()?.mine?.c === c) return 'You are sitting in it.'; if (c.in) return 'It stands in your garage. The driver would have to bring his own door.'; if (c.fix) return `It is being repaired. Ready ${atTime(c.fix.t)}.`; if (!S()?.charge(MOTOR.tow, 'Towed to your door', { where: 'Breakdown service', src: 'car' })) return 'Not enough money for the tow truck.'; const h = this.home(), q = this.spot.get(c.id); if (q) this.lift(q); this.spot.delete(c.id); delete c.low; delete c.at; c.x = h.x; c.z = h.z; c.held = 0; c.bay = 1; cars.store(); this.t = 0; return 'It stands near your door. The driver has adjusted your seat. Nobody knows why.'; }

  // ── Map ──
  marks() { const M = this.o.drive()?.mine?.c; return this.list.filter(c => c !== M).map(c => ({ name: cars.name(c), x: c.x, z: c.z, icon: 'car', label: `${c.plate}${c.fix ? ` · in repair, ready ${atTime(c.fix.t)}` : c.held >= clock.dayNumber ? ' · clamped until tomorrow' : ''}${c.note ? ' · something is under the wiper' : ''}`, far: 1e9 })); }
  onMap() { const L = this.lots.map(l => ({ k: 'homes', name: l.d.name, x: l.d.x, z: l.d.z, icon: 'car', shut: !l.open, label: `${l.d.label} · ${l.open ? `Open until ${l.d.hours[1]}:00` : `Opens at ${l.d.hours[0]}:00`}` })), a = this.ad, p = a && (this.adSpot || this.city.stations.places?.find(q => q.n === a.at)); if (p) L.push({ k: 'homes', name: `${nameOf(a.k)} · ${euro(a.price)}`, x: p.x, z: p.z, icon: 'car', label: `${SELLERS[a.who][0]} waits near ${a.at}, until tomorrow evening` }); return [...L, ...this.shed.onMap(), ...this.meet.onMap(), ...(this.list.length ? [...this.pumps.onMap(this.x ?? 0, this.z ?? 0), ...this.fix.onMap(this.x ?? 0, this.z ?? 0)] : [])]; }
  /** Another save: other cars. */
  fresh() { for (const id of [...this.body.keys()]) this.forget(id); cars.reload(); this.t = 0; }
  sleep() { this._t?.abort(); this.meet.sleep(); this.t = 0; for (const s of this.stands) s.drop(); }
  status() { return { ...cars.status(), standing: this.spot.size, bodies: this.body.size, ad: this.ad, ads: this.ads(), lots: this.lots.map(l => l.stock()) }; }
  async poke(rnd, tell) {
    const w = this.lots[rnd(2)], L = w.stock(), i = rnd(L.length); for (const q of L) { tell(nameOf(q.k), 'answer'); tell(SAYS[q.k][0], 'text'); } if (L[i]) w.deal(L[i]); if (rnd(3) === 0) w.sell(); const A = this.ads(); if (A.length && !this.ad) tell(this.agree(A[rnd(A.length)].key, rnd(3)), 'text'); if (this.ad && rnd(3) === 0) { this.adSpot = { x: 0, z: 0, a: 0, sx: 1, sz: 1, yaw: 0 }; this.adQ = []; }
    for (const c of this.list) { cars.drive(c, rnd(40000)); cars.rest(c, true); tell(this.parked(c) || 'free', 'answer'); if (rnd(5) === 0) tell(this.can(c), 'text'); if (rnd(9) === 0) tell(this.tow(c), 'text'); if (rnd(6) === 0) tell(this.fix.tow(c, rnd(2) === 1), 'text'); if (rnd(4) === 0) cars.fill(c, 'x'); }
  }
}
