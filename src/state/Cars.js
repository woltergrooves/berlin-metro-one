// Berlin Life — Cars: the cars you own (roadmap 13c). Only this file writes the section `cars`; money goes through Money.js, the fixed costs through the bill on Monday (Week.js).
//   cars.list · cars.get(id) · cars.buy(kind, price, o) → car or null · cars.sell(id, where) → cents · cars.worth(c) · cars.offer(c) = what a dealer gives
//   cars.drive(c, metres) burns fuel · cars.fill(c) one step at the pump → cents or 0 · cars.range(c) kilometres left · cars.empty(c)
//   cars.marks(c) what is broken (state/Damage.js) · cars.repair(c) what it costs → { jobs, all, own, drive } · cars.mend(c, ids, o) · cars.price(…) · cars.fit(c, what, value) a change (TUNE) · cars.gear(c) how it drives now · cars.klass(c) (roadmap 13d)
//   cars.rest(c, zone) once in a while for a car that stands: maybe a fine · cars.ticket(c) · cars.put / take = boot
// A car is a small list of choices, so that a friend can see it later: { id, k (kind), col, plate, x, z, a, dent, fuel (0 … 1), km, paid, black (part of that without papers), weeks, day, owe, fines, note, paidTill, look, hits, held, dead, boot, dmg, tune: { what: value }, tp: { what: paid }, tw (weeks when the tyres went on), kit: [jobs whose parts you have], in (stands in the garage of this flat, Homes.js), known (a fact of Memory.js: the police look for this car), fix: { t (day × 1440 + minute when it is ready), ids (null = everything), w (where) } }
import { CARS, MOTOR, REPAIR, TUNE } from '../data/economy.js';
import { DRIVE, NOPLATE } from '../data/cars.js';
import { fresh as unhurt, jobs, mended, worn } from './Damage.js';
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
const KLASS = ['E', 'D', 'C', 'B', 'A', 'S', 'S+'], r100 = v => Math.round(v / 100) * 100, thirst = c => ((c.tune?.engine || 0) > 1 ? 1.15 : 1);
const due = () => S().list.reduce((a, c) => a + spec(c).week + MOTOR.permit + (c.fines || 0) + (c.owe || 0), 0);

export const cars = {
  get list() { return S().list; }, get data() { return S(); }, get(id) { return S().list.find(c => c.id === id) || null; },
  store() { writeSection('cars', S()); }, reload() { s = null; },
  spec, name: c => c.name || nameOf(c.k),
  /** What it is worth today: less every week, less for every dent. */
  worth(c) { const q = spec(c); return Math.round(q.price * (1 - q.loss / 100) ** (c.weeks || 0) * (1 - Math.min(MOTOR.dents, (c.dent || 0) * MOTOR.dent)) / 100) * 100; },
  /** What a dealer gives: a part of its worth, and never more than that part of what you paid. Buying and selling again always costs money. */
  offer(c) { return Math.max(0, Math.floor(Math.min(cars.worth(c), c.paid) * MOTOR.sell / 100) * 100 + Math.floor(Object.values(c.tp || {}).reduce((a, v) => a + v, 0) * TUNE.back / 100) * 100 - (c.owe || 0) - (c.fines || 0)); },
  /** o: { col, plate, x, z, a, dent, fuel, dead, label, where } */
  buy(k, price, o = {}) {
    const b = money.black; if (!money.pay(price, { label: `${nameOf(k)}`, where: o.where || 'Car', src: 'car', kind: 'small' })) return null; const c = { id: ++S().n, k, col: o.col, plate: o.plate || '', x: r2(o.x), z: r2(o.z), a: r2(o.a), dent: Math.round((o.dent || 0) * 10) / 10, fuel: o.fuel ?? 0.18, km: 0, paid: price, black: b - money.black, weeks: 0, day: clock.dayNumber, owe: 0, fines: 0, boot: {} }; if (o.dmg) c.dmg = o.dmg; else if (c.dent) c.dmg = worn(k, c.dent, o.key || 'c' + c.id); if (o.dead) c.dead = 1; S().list.push(c); cars.store(); return c;
  },
  /** Gone, with the money for it. Whatever was in the boot comes back with `boot`. */
  sell(id, where) { const c = cars.get(id); if (!c) return null; const cents = cars.offer(c), boot = c.boot || {}; S().list.splice(S().list.indexOf(c), 1); cars.store(); if (cents) money.earn(cents, { label: `Sold: ${cars.name(c)}`, where, src: 'car', kind: 'small', black: Math.round(cents * Math.min(1, (c.black || 0) / Math.max(1, c.paid + Object.values(c.tp || {}).reduce((a, v) => a + v, 0)))) }); return { cents, boot }; },
  // ── Fuel ──
  full: reach, range: c => (c.fuel || 0) * reach(c.k) / thirst(c), empty: c => !(c.fuel > 0),
  drive(c, metres) { const km = metres / 1000; c.km = Math.round((c.km + km) * 1000) / 1000; c.fuel = Math.max(0, c.fuel - km * thirst(c) / reach(c.k)); },
  /** What the next step at the pump costs: less when the tank is nearly full. */
  price(c) { return Math.min(MOTOR.fill, Math.round((1 - c.fuel) * MOTOR.fill * MOTOR.tank / 10) * 10); },
  fill(c, where) { const p = cars.price(c); if (p < 100 || !old(c) || !money.pay(p, { label: spec(c).burns === 'power' ? 'Charging' : spec(c).burns === 'diesel' ? 'Diesel' : 'Petrol', where, src: 'car' })) return 0; c.fuel = Math.min(1, c.fuel + p / (MOTOR.fill * MOTOR.tank)); cars.store(); return p; },
  /** Five litres, brought to you. */
  can(c) { if (!money.pay(MOTOR.can, { label: 'Five litres, brought to you', where: 'Breakdown service', src: 'car' })) return false; c.fuel = Math.min(1, Math.max(c.fuel, 0) + 5 * MOTOR.litre.petrol / (MOTOR.fill * MOTOR.tank)); cars.store(); return true; },
  // ── Damage and repairs (roadmap 13d) ──
  marks(c) { return (c.dmg ||= c.dent ? worn(c.k, c.dent, 'c' + c.id) : unhurt()); },
  /** jobs: [{ id, kind, name, at, drive, cents, own }] · all, own = everything, in the garage or with your own hands · drive = only what you notice when you drive */
  repair(c) { const q = spec(c), most = q.price * REPAIR.most, L = jobs(cars.marks(c)).map(j => ({ ...j, cents: REPAIR[j.kind][0] * q.cost, own: REPAIR[j.kind][1] * q.cost })), sum = (f, n) => L.filter(f).reduce((a, j) => a + j[n], 0), cap = v => r100(Math.min(most, v)), k = Math.min(1, most / Math.max(1, sum(() => true, 'cents'))), k2 = Math.min(1, most * 0.55 / Math.max(1, sum(() => true, 'own'))); for (const j of L) { j.cents = Math.max(100, r100(j.cents * k)); j.own = Math.max(100, r100(j.own * k2)); } return { jobs: L, all: cap(sum(() => true, 'cents')), own: Math.min(r100(most * 0.55), cap(sum(() => true, 'own'))), drive: cap(sum(j => j.drive, 'cents')) }; },
  /** ids = null: everything. cents = 0: the parts were paid already. → true when it is done */
  mend(c, ids, cents, where) { const R = cars.repair(c), L = ids ? R.jobs.filter(j => ids.includes(j.id)) : R.jobs; if (!L.length || cents && !money.pay(cents, { label: `Repair: ${cars.name(c)}`, where, src: 'car' })) return false; const sum = A => A.reduce((a, j) => a + REPAIR[j.kind][0], 0), rest = 1 - sum(L) / Math.max(1, sum(R.jobs)); if (c.kit) c.kit = c.kit.filter(k => !L.some(j => k === (j.at ? j.id : `${j.u},${j.w}`))); if (!c.kit?.length) delete c.kit; mended(c.dmg, ids ? L.map(j => j.id) : null); c.dent = ids && rest > 0.01 ? Math.round(c.dent * rest * 10) / 10 : 0; cars.store(); return true; },
  /** Paid now, ready at t (life/CarFix.js). Until then nobody drives it. */
  book(c, ids, cents, where, t) { if (c.fix || !cars.repair(c).jobs.length || !money.pay(cents, { label: `Repair: ${cars.name(c)}`, where, src: 'car' })) return false; c.fix = { t, ids, w: where }; cars.store(); return true; },
  /** → where it was repaired, the moment it is ready */
  ready(c, t) { const f = c.fix; if (!f || t < f.t) return ''; delete c.fix; cars.mend(c, f.ids, 0, f.w); cars.store(); return f.w; },
  /** Second-hand parts for what is broken now; you fit them yourself, one by one. The marks are numbered by place, so they stay right when one is gone. */
  kit(c, cents, where) { if (!money.pay(cents, { label: 'Second-hand parts', where, src: 'car' })) return false; c.kit = cars.repair(c).jobs.map(j => (j.at ? j.id : `${j.u},${j.w}`)); cars.store(); return true; },
  /** What is still to be done with the parts you have. */
  todo(c) { if (!c.kit?.length) return []; const L = cars.repair(c).jobs.filter(j => c.kit.includes(j.at ? j.id : `${j.u},${j.w}`)); if (!L.length) { delete c.kit; cars.store(); } return L; },
  // ── Changes ──
  /** What something costs on this car. */
  tuning(c, what, v) { const T = TUNE[what], b = typeof T === 'number' ? T : T[v]; return r100(b * spec(c).cost); },
  fit(c, what, v, where, label, col = null) { const p = cars.tuning(c, what, v), b = money.black; if (!money.pay(p, { label, where, src: 'car' })) return false; (c.tune ||= {})[what] = v; (c.tp ||= {})[what] = p + (what === 'engine' && v > 1 ? c.tp.engine || 0 : 0); c.black = (c.black || 0) + b - money.black; if (what === 'paint') { c.col = col; delete c.known; } if (what === 'tyres') c.tw = c.weeks || 0; cars.store(); return true; },
  strip(c, what) { if (c.tune?.[what] === undefined) return; delete c.tune[what]; if (c.tp) delete c.tp[what]; cars.store(); },
  /** Its class in races: from the kind, one better when a lot has been done to it. */
  klass(c) { const t = c.tune || {}, n = (t.engine || 0) + (t.tyres === 'sport' ? 1 : 0) + (t.brakes ? 0.5 : 0) + (t.exhaust ? 0.5 : 0) + (t.low ? 0.5 : 0); return KLASS[Math.min(KLASS.length - 1, KLASS.indexOf(spec(c).klass) + (n >= 3 ? 1 : 0))]; },
  /** How it drives today: its own numbers, what was changed and what is broken. */
  gear(c) { const q = DRIVE[c.k], t = c.tune || {}, p = c.dmg?.p || {}, e = p.eng || 0, n = t.engine || 0; return { ...q, top: Math.max(4.5, q.top * (1 + 0.035 * n) * (e > 1 ? 0.35 : e ? 0.85 : 1)), pull: q.pull * (1 + (n ? 0.08 : 0) + (n > 1 ? 0.1 : 0) + (t.exhaust ? 0.02 : 0)) * (e > 1 ? 0.45 : e ? 0.8 : 1), drag: p.pull || 0, loud: t.exhaust ? 1 : 0, brake: t.brakes ? 1.18 : 1, grip: 1 + (t.tyres === 'sport' ? 0.08 : t.tyres === 'winter' ? -0.02 : 0) + (t.low ? 0.05 : 0), sett: t.low ? -0.09 : 0, wing: t.wing ? 0.02 : 0, snow: t.tyres === 'winter' ? 0.25 : t.tyres === 'sport' ? -0.08 : 0 }; },
  /** You got away in it, but they have written down what it looks like. A new colour helps. */
  known(c, i) { c.known = i; cars.store(); }, unknown(c) { if (c.known) { delete c.known; cars.store(); } },
  /** An evening with the others (life/CarMeet.js): the mark, and a cup for the best one. */
  judged(night, n) { const m = (S().meet ||= { n: 0, cups: 0 }); m.night = night; m.n++; if (n === 4) m.cups++; cars.store(); },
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
  take(paid, all) { let gap = all - paid; for (const c of S().list) { c.weeks = (c.weeks || 0) + 1; c.fines = 0; c.owe = 0; if (c.tune?.tyres === 'sport' && c.weeks - (c.tw || 0) >= TUNE.weeks) { delete c.tune.tyres; delete c.tp?.tyres; c.bald = 1; } } for (const c of S().list) { const most = spec(c).week * MOTOR.owe, o = Math.min(gap, most); c.owe = o; gap -= o; } cars.store(); },   // what you cannot pay stays open, up to four weeks of it; nobody takes your car away
});
(globalThis.BerlinDev ??= {}).Cars = cars;
