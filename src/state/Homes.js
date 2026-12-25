// Berlin Life — Homes: the flats you rent or own (roadmap 13e). Only this file writes the section `homes`; money goes through Money.js, what comes every week through the bill on Monday (Week.js).
//   homes.offers() → [{ id, how: 'rent' | 'sale', rent, price }] this week, the same for everybody in this city        homes.rent(id) · homes.price(id)
//   homes.can(id, how, o) → '' or why not: 'paper' 'poor' 'cash' 'black'        homes.sign(id) · homes.buy(id, { price, cash }) → true when it is yours
//   homes.quit(id) a rented one · homes.sell(id) → cents · homes.repay(id, cents) · homes.let(id, on) · homes.main = where you live
//   homes.near(x, z, r) a flat of yours in this neighbourhood (parking) · homes.room(e) · homes.garage(e) → the cars that stand inside
// A flat of yours is a small list, so that a friend can see it later: { id, how: 'rent' | 'own', day, rent, dep (deposit), price, loan, loan0, black, owe, miss, cond, let, since, box: { thing: n } }
// Sommer's flat (HomeBase.js) and the three in Prenzlauer Berg (districts/prenzlauerberg) stay as they are: nobody loses a deposit, a chair or a key.
import { AREAS, LET, LIVE, LOAN, PAPERS } from '../data/economy.js';
import { ADDR } from '../data/homes.js';
import { chance } from './Chance.js';
import { clock } from './Clock.js';
import { cityClock } from './City.js';
import { money } from './Money.js';
import { week } from './Week.js';
import { cars } from './Cars.js';
import { readSection, writeSection } from './Store.js';

let s = null; const fresh = () => ({ list: [], main: '', sub: 0, view: null, seen: {}, no: {} }), S = () => (s ||= { ...fresh(), ...(readSection('homes') || {}) }), store = () => writeSection('homes', S()), ten = c => Math.round(c / 100) * 100, spec = id => LIVE[ADDR[id].k], G = () => globalThis.__berlinMetroGame;
/** Higher up costs more, except in a house without a lift that everybody has to climb. */
const floor = a => (a.k === 'platte' ? 0.92 + a.fl * 0.012 : 1), listeners = new Set(), weekNo = () => Math.floor((cityClock.day - 1) / 7);
const tell = (what, e) => { for (const f of listeners) try { f(what, e); } catch (q) { console.error('[Homes]', q); } };
/** What is still lying in a flat that is no longer yours goes to Rosa-Luxemburg-Platz. */
const clear = e => { const h = G()?.metroEconomy?.home; if (h) { h.storageItems ??= {}; for (const [k, n] of Object.entries(e.box || {})) h.storageItems[k] = (h.storageItems[k] || 0) + n; globalThis.BerlinStreet?.earn(0); } for (const c of cars.list) if (c.in === e.id) { delete c.in; c.bay = 1; } cars.store(); };
const drop = e => { clear(e); S().list.splice(S().list.indexOf(e), 1); if (S().main === e.id) S().main = S().list.find(q => !q.let)?.id || ''; if (!S().list.some(q => !q.let)) S().sub = 0; store(); };
/** What a flat costs on Monday: the rent, or the bank and the house. */
const due = e => (e.how === 'rent' ? e.rent : (e.loan > 0 ? Math.min(ten(e.loan0 * LOAN.week), Math.ceil(e.loan * (1 + LOAN.interest))) : 0) + homes.upkeep(e.id));

export const homes = {
  get data() { return S(); }, get list() { return S().list; }, get(id) { return S().list.find(e => e.id === id) || null; }, store, reload() { s = null; }, on(f) { listeners.add(f); },
  spec, addr: id => ADDR[id], name: id => ADDR[id].street,
  rent: id => { const a = ADDR[id], q = LIVE[a.k]; return ten(q.rent * q.m2 * AREAS[a.area] * floor(a)); }, price: id => { const a = ADDR[id], q = LIVE[a.k]; return Math.round(q.price * q.m2 * AREAS[a.area] * floor(a) / 10000) * 10000; },
  upkeep: id => ten(homes.price(id) * spec(id).own), deposit: id => homes.rent(id) * spec(id).deposit, week: due,
  /** What brings somebody else's rent every week, after repairs and empty months. */
  brings: e => ten((homes.rent(e.id) || homes.price(e.id) * 0.0134) * LET.net * (e.cond ?? 1)),
  /** Half of the addresses of each kind, a new choice every week, in turn to let and for sale. */
  offers() {
    const w = weekNo(), out = []; for (const k of Object.keys(LIVE)) { const L = Object.keys(ADDR).filter(id => ADDR[id].k === k).map(id => [chance('home:' + id, 'offer', w), id]).sort((a, b) => a[0] - b[0]), n = Math.ceil(L.length / 2); L.slice(0, n).forEach(([, id], i) => { const q = LIVE[k], how = !q.price ? 'rent' : !q.rent ? 'sale' : (i + w) % 2 ? 'sale' : 'rent'; if (!homes.get(id)) out.push({ id, how, rent: homes.rent(id), price: homes.price(id) }); }); } return out;
  },
  offer: id => homes.offers().find(o => o.id === id) || null,
  /** Everything you pay for flats in a week, less what tenants bring. */
  load: () => S().list.reduce((a, e) => a + due(e) - (e.let ? homes.brings(e) : 0), 0),
  /** Own money that goes into a flat you buy, and what the bank gives. */
  terms(id, price = homes.price(id), cash = false) { const costs = ten(price * LOAN.costs), own = cash ? price + costs : ten(price * LOAN.down), loan = cash ? 0 : price + costs - own; return { price, costs, own, loan, week: ten(loan * LOAN.week) + homes.upkeep(id) }; },
  /** o: { registered, price, cash } → '' = yes */
  can(id, how, o = {}) {
    if (o.registered === false) return 'paper'; const income = money.steady();
    if (how === 'rent') { const r = homes.rent(id), d = homes.deposit(id); if (homes.load() + r > income * LOAN.share && money.balance < d + r * LOAN.weeks) return 'poor'; if (money.balance < d) return 'cash'; return d >= PAPERS && money.clean < d ? 'black' : ''; }
    const t = homes.terms(id, o.price, o.cash); if (!o.cash && homes.load() + t.week > income * LOAN.share) return 'poor'; if (money.balance < t.own) return 'cash'; return money.clean < t.own ? 'black' : '';
  },
  add(id, e) { const q = { id, day: clock.dayNumber, owe: 0, miss: 0, cond: 1, let: 0, box: {}, ...e }; S().list.push(q); delete S().no[id]; if (!S().main) S().main = id; store(); tell('new', q); return q; },
  sign(id) { const d = homes.deposit(id); if (homes.get(id) || d >= PAPERS && money.clean < d || !money.pay(d, { label: 'Deposit', where: homes.name(id), src: 'homes', kind: 'move', clean: d >= PAPERS })) return false; homes.add(id, { how: 'rent', rent: homes.rent(id), dep: d }); return true; },
  buy(id, { price = homes.price(id), cash = false } = {}) { const t = homes.terms(id, price, cash); if (homes.get(id) || money.clean < t.own || !money.pay(t.own, { label: cash ? 'A flat of your own' : 'Your part of a flat', where: homes.name(id), src: 'homes', kind: 'rent', clean: true })) return false; homes.add(id, { how: 'own', price, loan: t.loan, loan0: t.loan }); return true; },
  /** The deposit comes back, less what you owe. */
  quit(id) { const e = homes.get(id); if (e?.how !== 'rent') return null; const back = Math.max(0, e.dep - e.owe), rest = Math.max(0, e.owe - e.dep); drop(e); if (back) money.move(back, { label: 'Deposit back', where: homes.name(id), src: 'homes' }); if (rest) G()?.home?.owe?.(rest); tell('gone', e); return { back, rest }; },
  /** What you would have in your hand after selling. */
  worth: e => Math.max(0, ten(e.price * LOAN.sell * (0.9 + 0.1 * Math.min(1, e.cond ?? 1))) - Math.ceil(e.loan || 0) - (e.owe || 0)),
  sell(id) { const e = homes.get(id); if (e?.how !== 'own') return null; const c = homes.worth(e); drop(e); if (c) money.earn(c, { label: 'Sold a flat', where: homes.name(id), src: 'homes', kind: 'small' }); tell('gone', e); return c; },
  /** Paying back more than you have to: no costs. */
  repay(id, cents) { const e = homes.get(id), c = Math.min(Math.ceil(e?.loan || 0), cents); if (!c || !money.pay(c, { label: 'Paid off the loan', where: homes.name(id), src: 'homes', kind: 'rent' })) return 0; e.loan = Math.max(0, e.loan - c); store(); return c; },
  /** Somebody else moves in, or out. You cannot let what you only rent. */
  let(id, on) { const e = homes.get(id); if (!e || e.how !== 'own' || !!e.let === !!on || on && S().list.filter(q => q.let).length >= LET.most) return false; if (on) { clear(e); e.box = {}; } e.let = on ? 1 : 0; e.since = week.n; e.said = week.n; if (on && S().main === id) S().main = S().list.find(q => !q.let)?.id || ''; if (!on && !S().main) S().main = id; if (!S().list.some(q => !q.let)) S().sub = 0; store(); return true; },
  /** Where you live: the way home, the breakdown truck. '' = Rosa-Luxemburg-Platz */
  get main() { return S().list.find(e => e.id === S().main && !e.let) || null; }, live(id) { S().main = homes.get(id)?.let ? S().main : id; store(); },
  /** Somebody lives in the flat at Rosa-Luxemburg-Platz and pays for it. Only while you have a bed of your own somewhere else. */
  get sub() { return !!S().sub && S().list.some(e => !e.let); }, subtenant(on) { S().sub = on && S().list.some(e => !e.let) ? 1 : 0; store(); return !!S().sub; },
  near: (x, z, r) => S().list.find(e => !e.let && Math.hypot(ADDR[e.id].door[0] - x, ADDR[e.id].door[1] - z) < r) || null,
  garage: e => cars.list.filter(c => c.in === e.id), room: e => spec(e.id).bays - homes.garage(e).length,
  status: () => ({ ...S(), load: homes.load(), income: money.steady(), offers: homes.offers().length }),
};
/** Four weeks without paying: the lock is changed, or the bank sells. Nobody is left with a debt, and the bed at Rosa-Luxemburg-Platz stays. */
function lose(e) { const own = e.how === 'own', left = own ? Math.max(0, ten(e.price * LOAN.forced) - Math.ceil(e.loan || 0) - e.owe) : 0; drop(e); if (left) money.earn(left, { label: 'Left over from the sale by the bank', where: homes.name(e.id), src: 'homes', kind: 'small' }); tell(own ? 'lost' : 'out', e); }
for (const id of Object.keys(ADDR)) week.bill('home:' + id, {
  label: () => (homes.get(id)?.how === 'own' ? (homes.get(id).loan > 0 ? 'Loan and house' : 'Costs of the house') : 'Rent'), where: () => ADDR[id].street, src: 'homes', cents: () => { const e = homes.get(id); return e ? due(e) + e.owe : 0; },
  take(paid, all) { const e = homes.get(id); if (!e) return; const w = due(e); e.owe = all - paid; if (e.how === 'own' && e.loan > 0 && paid >= w) { e.loan = Math.max(0, Math.round(e.loan * (1 + LOAN.interest) - (w - homes.upkeep(id)))); } e.miss = e.owe ? e.miss + 1 : 0; store(); if (e.miss >= LOAN.miss) lose(e); },
});
/** Tenants pay on Monday as well, and only for weeks that were really played. A quarter of what is over goes to the tax office at once. */
week.onSettled(() => { let sum = 0, out = 0; for (const e of S().list) { if (e.how === 'own' && e.let) { out += due(e); if (e.since < week.n) { const c = homes.brings(e); sum += c; money.earn(c, { label: 'Rent from your tenant', where: homes.name(e.id), src: 'homes', kind: 'rent' }); } } } const tax = ten(Math.max(0, sum - out - LET.free) * LET.tax); if (tax) money.pay(tax, { label: 'Tax on rent', where: 'Finanzamt', src: 'homes', kind: 'rent' }); });
(globalThis.BerlinDev ??= {}).Homes = homes;
