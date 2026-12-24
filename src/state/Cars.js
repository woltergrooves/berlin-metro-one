// Berlin Life — Cars: the cars you own (roadmap 13c). Only this file writes the section `cars`; money goes through Money.js, the fixed costs through the bill on Monday (Week.js).
//   cars.list · cars.get(id) · cars.buy(kind, price, o) → car or null · cars.sell(id, where) → cents · cars.worth(c) · cars.offer(c) = what a dealer gives
//   cars.drive(c, metres) burns fuel · cars.fill(c) one step at the pump → cents or 0 · cars.range(c) kilometres left · cars.empty(c)
//   cars.rest(c, zone) once in a while for a car that stands: maybe a fine · cars.ticket(c) · cars.put / take = boot
// A car is a small list of choices, so that a friend can see it later: { id, k (kind), col, plate, x, z, a, dent, fuel (0 … 1), km, paid, black (part of that without papers), weeks, day, owe, fines, note, paidTill, look, hits, held, dead, boot, in (stands in the garage of this flat, Homes.js) }
import { CARS, MOTOR } from '../data/economy.js';
import { NOPLATE } from '../data/cars.js';
import { nameOf } from '../data/carNames.js';
import { clock } from './Clock.js';
import { chance } from './Chance.js';
import { money } from './Money.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';

let s = null; const fresh = () => ({ n: 0, list: [], seen: {}, ad: null, shed: null, no: {} }), S = () => (s ||= { ...fresh(), ...(readSection('cars') || {}) }), r2 = v => Math.round(v * 100) / 100;
const spec = c => CARS[c.k], old = c => S().list.includes(c);
/** Kilometres that a full tank is good for. */
const reach = k => MOTOR.fill * MOTOR.tank / (MOTOR.litre[CARS[k].burns] * CARS[k].use / 100);
const due = () => S().list.reduce((a, c) => a + spec(c).week + MOTOR.permit + (c.fines || 0) + (c.owe || 0), 0);

export const cars = {
  get list() { return S().list; }, get data() { return S(); }, get(id) { return S().list.find(c => c.id === id) || null; },
  store() { writeSection('cars', S()); }, reload() { s = null; },
  spec, name: c => c.name || nameOf(c.k),
  /** What it is worth today: less every week, less for every dent. */
  worth(c) { const q = spec(c); return Math.round(q.price * (1 - q.loss / 100) ** (c.weeks || 0) * (1 - Math.min(MOTOR.dents, (c.dent || 0) * MOTOR.dent)) / 100) * 100; },
  /** What a dealer gives: a part of its worth, and never more than that part of what you paid. Buying and selling again always costs money. */
  offer(c) { return Math.max(0, Math.floor(Math.min(cars.worth(c), c.paid) * MOTOR.sell / 100) * 100 - (c.owe || 0) - (c.fines || 0)); },
  /** o: { col, plate, x, z, a, dent, fuel, dead, label, where } */
  buy(k, price, o = {}) {
    const b = money.black; if (!money.pay(price, { label: `${nameOf(k)}`, where: o.where || 'Car', src: 'car', kind: 'small' })) return null; const c = { id: ++S().n, k, col: o.col, plate: o.plate || '', x: r2(o.x), z: r2(o.z), a: r2(o.a), dent: Math.round((o.dent || 0) * 10) / 10, fuel: o.fuel ?? 0.18, km: 0, paid: price, black: b - money.black, weeks: 0, day: clock.dayNumber, owe: 0, fines: 0, boot: {} }; if (o.dead) c.dead = 1; S().list.push(c); cars.store(); return c;
  },
  /** Gone, with the money for it. Whatever was in the boot comes back with `boot`. */
  sell(id, where) { const c = cars.get(id); if (!c) return null; const cents = cars.offer(c), boot = c.boot || {}; S().list.splice(S().list.indexOf(c), 1); cars.store(); if (cents) money.earn(cents, { label: `Sold: ${cars.name(c)}`, where, src: 'car', kind: 'small', black: Math.round(cents * Math.min(1, (c.black || 0) / Math.max(1, c.paid))) }); return { cents, boot }; },
  // ── Fuel ──
  full: reach, range: c => (c.fuel || 0) * reach(c.k), empty: c => !(c.fuel > 0),
  drive(c, metres) { const km = metres / 1000; c.km = Math.round((c.km + km) * 1000) / 1000; c.fuel = Math.max(0, c.fuel - km / reach(c.k)); },
  /** What the next step at the pump costs: less when the tank is nearly full. */
  price(c) { return Math.min(MOTOR.fill, Math.round((1 - c.fuel) * MOTOR.fill * MOTOR.tank / 10) * 10); },
  fill(c, where) { const p = cars.price(c); if (p < 100 || !old(c) || !money.pay(p, { label: spec(c).burns === 'power' ? 'Charging' : spec(c).burns === 'diesel' ? 'Diesel' : 'Petrol', where, src: 'car' })) return 0; c.fuel = Math.min(1, c.fuel + p / (MOTOR.fill * MOTOR.tank)); cars.store(); return p; },
  /** Five litres, brought to you. */
  can(c) { if (!money.pay(MOTOR.can, { label: 'Five litres, brought to you', where: 'Breakdown service', src: 'car' })) return false; c.fuel = Math.min(1, Math.max(c.fuel, 0) + 5 * MOTOR.litre.petrol / (MOTOR.fill * MOTOR.tank)); cars.store(); return true; },
  // ── Parking ──
  ticket(c) { if (!money.pay(MOTOR.ticket, { label: 'Parking', where: 'Parkschein', src: 'car' })) return false; c.paidTill = clock.dayNumber; cars.store(); return true; },
  covered: c => (c.paidTill || 0) >= clock.dayNumber,
  /** A car that stands where it costs something. Once a day (a new day and eight played hours) somebody comes by. → a new fine? Same luck when you load again. */
  rest(c, zone) {
    if (!c.look) { c.look = [clock.dayNumber, Math.round(clock.played)]; cars.store(); return false; } if (clock.dayNumber === c.look[0] || clock.played - c.look[1] < 480) return false; const day = c.look[0]; c.look = [clock.dayNumber, Math.round(clock.played)];
    const w = week.n, H = c.hits?.[0] === w ? c.hits : [w, 0], bad = zone && (c.paidTill || 0) < day && H[1] < MOTOR.most && chance(`parking:${c.id}`, 'fine', day) < MOTOR.odds; if (bad) { H[1]++; c.hits = H; c.fines = (c.fines || 0) + MOTOR.fine; c.note = (c.note || 0) + 1; } cars.store(); return bad;
  },
  // ── Boot ──
  room: c => spec(c).boot * 10, load: c => Object.values(c.boot || {}).reduce((a, n) => a + n, 0),
  put(c, id, n = 1) { const m = Math.min(n, cars.room(c) - cars.load(c)); if (m <= 0) return 0; (c.boot ||= {})[id] = (c.boot[id] || 0) + m; cars.store(); return m; },
  take(c, id, n = 1) { const m = Math.min(n, c.boot?.[id] || 0); if (!m) return 0; if (!(c.boot[id] -= m)) delete c.boot[id]; cars.store(); return m; },
  // ── Plates ──
  /** "sam 1987" → "B-SA 1987", or '' when it cannot be; `why` 'bad' = the office does not give that one out. */
  plate(t, k = '') { const q = String(t || '').toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U').replace(/[^A-Z0-9]/g, ''), m = /^(?:B(?=[A-Z]{1,2}\d))?([A-Z]{1,2})([1-9]\d{0,3})$/.exec(q); if (!m) return { plate: '', why: 'form' }; if (NOPLATE.includes(m[1])) return { plate: '', why: 'bad' }; const e = CARS[k]?.burns === 'power' ? 'E' : ['stroke', 'cabrio', 'volt'].includes(k) ? 'H' : ''; return { plate: `B-${m[1]} ${e ? m[2].slice(0, 4) + e : m[2]}`, why: '' }; },
  bill: due, months: () => MOTOR,
  status: () => ({ ...S(), bill: due(), worth: S().list.map(cars.worth) }),
};
week.bill('cars', {
  label: 'Your car', where: () => `Tax, insurance, permit${S().list.some(c => c.fines) ? ', fines' : ''}`, src: 'car', cents: due,
  take(paid, all) { let gap = all - paid; for (const c of S().list) { c.weeks = (c.weeks || 0) + 1; c.fines = 0; c.owe = 0; } for (const c of S().list) { const most = spec(c).week * MOTOR.owe, o = Math.min(gap, most); c.owe = o; gap -= o; } cars.store(); },   // what you cannot pay stays open, up to four weeks of it; nobody takes your car away
});
globalThis.BerlinCars = cars;
