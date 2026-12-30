// Berlin Life — HomeBase: your flat at Rosa-Luxemburg-Platz. Only the rules live here: rent, sleeping, storage.
// The flat itself is a room you walk through (src/street/Interior.js, kind 'flat'); its front door stands in the city (CityPoints.js).
import { ping } from '../phone/ping.js';
import { Tick } from '../state/Tick.js';
import { clock, bindHomeDay } from '../state/Clock.js';
import { readSection, writeSection } from '../state/Store.js';
import { money } from '../state/Money.js';
import { week } from '../state/Week.js';
import { memory } from '../state/Memory.js';
import { HOMES, SPAETI } from '../data/economy.js';
import { self } from '../state/Self.js';
import { homes } from '../state/Homes.js';
import { sleep } from '../state/Sleep.js';
import { rosaRent } from '../state/House.js';
const KEY = 'metro-economy-v2', ROSA = 'Rosa-Luxemburg-Platz', euro = c => `€${((c || 0) / 100).toFixed(2)}`;

function install(game) {
  if (game.home) return;
  const read = () => { if (game.metroEconomy) return game.metroEconomy; try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const S = () => { const s = read(); if (!s) return null; s.surfaceItems ??= {}; s.home ??= { day: 1, nextRentDay: 8, rentDebt: 0, storagePfand: 0, storageItems: {}, startGrantGiven: false }; bindHomeDay(s.home); s.home.storageItems ??= {}; return s; };
  const say = t => game.ui?.notify?.(t);
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} if (game.economy) { game.economy.collectedPfand = s.pfand || 0; game.economy.hasTicket = !!s.ticket; } game.ui?.updateEconomy?.({ balanceCents: s.balanceCents || 0, hasTicket: !!s.ticket, collectedPfand: s.pfand || 0, ticketCents: 400 }); document.dispatchEvent(new CustomEvent('metro-economy-changed')); document.dispatchEvent(new CustomEvent('metro-home-changed')); };
  // ── The fixed costs (Week.js). What a district keeps in the save is read here, so that the rent also comes when you are at the other end of the city ──
  const D = id => readSection('districts')?.[id], keep = () => writeSection('districts', readSection('districts')), flat = () => { const p = D('prenzlauerberg'); return p?.flat && HOMES[p.flat] ? p : null; }, PLACE = { wg: 'Lychener Straße', klein: 'Rykestraße', gross: 'Husemannstraße' };
  week.bill('guenay', { label: 'Günay', where: 'The Späti, from the till', cents: () => Math.min(SPAETI.week, D('neukoelln')?.shop?.owe || 0), pay(due) { const s = D('neukoelln').shop, got = Math.min(due, s.till || 0); s.till -= got; s.owe -= got; s.paid = (s.paid || 0) + got; (s.news ||= []).push(!s.owe ? 'The last part went to Günay. The shop is yours, all of it, also the third stair.' : got < due ? `Günay came for his part and found ${euro(got)}. He wrote it down and slept well.` : `${euro(got)} went to Günay. ${euro(s.owe)} to go.`); keep(); return got; } });
  week.bill('rosa', { label: 'Rent', where: ROSA, cents: () => (flat()?.sub || homes.sub || story() ? 0 : rosaRent()), take(paid, due) { const s = S(), H = HOMES.rosa, h = s?.home; if (!h) return; const was = h.rentDebt || 0; h.rentDebt = due > paid ? Math.max(was, Math.min(H.cap, was + due - paid)) : was; save(s); } });   // a subtenant pays Sommer himself, and in the story of the first weeks it goes into a glove box (life/First.js), every seven days that you live here, never twice. Who has nothing left never owes more than `cap` here, and nobody is put out
  week.bill('flat', { label: 'Rent', where: () => PLACE[flat()?.flat] || '', src: 'prenzlauerberg', cents: () => { const p = flat(); return p ? HOMES[p.flat].rent + (p.flat === 'wg' && p.wg?.cleaner ? HOMES.wg.cleaner : 0) : 0; }, on: day => !(day < (flat()?.next || 0)), take(paid, due) { const p = flat(); p.next = clock.dayNumber + 7; if (due > paid) p.debt = (p.debt || 0) + due - paid; keep(); if (due > paid) memory.small(-2, 'Prenzlauer Berg'); } });   // the first weeks are paid until `next`
  document.addEventListener('berlin-three-jobs', () => setTimeout(() => say('🧰 Three kinds of work in one week · +€10. People begin to ask for you'), 2600));
  const story = () => !!readSection('story')?.on;
  const settle = s => { const r = week.check(); if (!r) { s.home.nextRentDay = week.next(); return; } if (r.n) { const all = r.bills.reduce((a, b) => a + b[1], 0), open = r.bills.reduce((a, b) => a + b[2] - b[1], 0); s.home.nextRentDay = week.next(); if (all || open) ping('money', `Week ${r.n} · ${euro(all)} rent and bills${open ? ` · ${euro(open)} still open` : ''}`); } if (r.wages) ping('money', `Your wages have come · +${euro(r.wages)}`); save(s); };
  const things = o => Object.entries(o).filter(([k, n]) => n > 0 && k !== 'delivery_package').reduce((a, [, n]) => a + n, 0);
  const move = (from, to) => { let n = 0; for (const [k, v] of Object.entries(from)) if (v && k !== 'delivery_package') { to[k] = (to[k] || 0) + v; from[k] = 0; n += v; } return n; };
  game.home = {
    info() { const s = S(); return s && { day: s.home.day, nextRentDay: s.home.nextRentDay, debt: s.home.rentDebt || 0, money: s.balanceCents || 0, pfand: s.pfand || 0, storedPfand: s.home.storagePfand || 0, items: things(s.surfaceItems), stored: things(s.home.storageItems), upgrades: s.home.upgrades || {} }; },
    /** quiet: not in your own bed (life/Jail.js; life/Nights.js says which kind, KIND in state/Sleep.js). part: how undisturbed */
    sleep(hour = 8, quiet = false, kind = '', part = 1) { const s = S(); if (!s) return; sleep.night(kind || (quiet ? 'jail' : s.home.betterBed ? 'bed' : 'home'), () => clock.nextMorning(hour), part); if (kind) return settle(s); if (quiet) { settle(s); say(`🌅 ${hour}:00 · day ${s.home.day}`); return; } if (s.home.betterBed) s.home.wellRestedDay = s.home.day; self.feel('health', s.home.betterBed ? 5 : 3); self.feel('mood', 3); settle(s); },
    /** Settles the week when it is time. */
    week() { const s = S(); if (s) settle(s); },
    storePfand() { const s = S(), n = s?.pfand || 0; if (!n) return; s.home.storagePfand = (s.home.storagePfand || 0) + n; s.pfand = 0; save(s); say(`♻ ${n} bottles in the crate`); },
    takePfand() { const s = S(), n = s?.home.storagePfand || 0; if (!n) return; s.pfand = (s.pfand || 0) + n; s.home.storagePfand = 0; save(s); say(`♻ ${n} bottles in your bag`); },
    storeItems() { const s = S(), n = s && move(s.surfaceItems, s.home.storageItems); if (n) { save(s); say(`🗄 ${n} things put away`); } },
    takeItems() { const s = S(), n = s && move(s.home.storageItems, s.surfaceItems); if (n) { save(s); say(`🎒 ${n} things in your bag`); } },
    /** Rent you still owed for another flat when you left it (prenzlauerberg/home.js). */
    /** Somebody else lives in the flat at Rosa-Luxemburg-Platz and pays for it. */
    sublet: () => !!flat()?.sub || homes.sub,
    owe(cents) { const s = S(); if (!s || !(cents > 0)) return false; s.home.rentDebt = (s.home.rentDebt || 0) + cents; save(s); return true; },
    payRent() { const s = S(); if (!s) return; const d = Math.min(s.home.rentDebt || 0, money.balance); if (!d) return say('Not enough money'); s.home.rentDebt -= d; money.pay(d, { label: 'Rent from before', where: 'Rosa-Luxemburg-Platz', src: 'home', kind: 'rent' }); save(s); say(`💶 ${euro(d)} rent paid`); },
  };
  money.expect('rent', () => { const h = S()?.home; return h ? [{ label: story() ? 'Rent, in the glove box' : 'Rent you owe', where: ROSA, cents: h.rentDebt || 0, day: 0, pay: story() ? null : () => game.home.payRent() }] : []; });
  const grant = s => { if (s.home.startGrantGiven || (s.balanceCents || 0) > 0) return; money.move(5000, { label: 'Starting budget', src: 'start' }); s.home.startGrantGiven = true; save(s); say('🏠 Starting budget received · €50'); };
  let n = 0, granted = false; Tick.frame('HomeBase', { after() { if (n++ % 60) return; const q = S(); if (!q) return; if (!granted) { granted = true; grant(q); week.start(q.home.nextRentDay); q.home.nextRentDay = week.next(); } settle(q); } });
}
(async () => { for (let i = 0; i < 700; i++) { const g = globalThis.__berlinMetroGame; if (g?.renderer && g?.player) { install(g); return; } await Tick.sleep(100, 'boot.HomeBase'); } })().catch(e => console.error('[Berlin Life] home', e));
