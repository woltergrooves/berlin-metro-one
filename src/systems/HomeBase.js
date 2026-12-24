// Berlin Life — HomeBase: your flat at Rosa-Luxemburg-Platz (was Phase162HomeV1, a menu). Only the rules live here: rent, sleeping, storage.
// The flat itself is a room you walk through (src/street/Interior.js, kind 'flat'); its front door stands in the city (CityPoints.js).
import { Tick } from '../state/Tick.js';
import { clock, bindHomeDay } from '../state/Clock.js';
import { readSection } from '../state/Store.js';
import { money } from '../state/Money.js';
const KEY = 'metro-economy-v2', RENT = 10000, euro = c => `€${((c || 0) / 100).toFixed(2)}`;

function install(game) {
  if (game.home) return;
  const read = () => { if (game.metroEconomy) return game.metroEconomy; try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const S = () => { const s = read(); if (!s) return null; s.surfaceItems ??= {}; s.home ??= { day: 1, nextRentDay: 8, rentDebt: 0, storagePfand: 0, storageItems: {}, startGrantGiven: false }; bindHomeDay(s.home); s.home.storageItems ??= {}; return s; };
  const say = t => game.ui?.notify?.(t);
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} if (game.economy) { game.economy.collectedPfand = s.pfand || 0; game.economy.hasTicket = !!s.ticket; } game.ui?.updateEconomy?.({ balanceCents: s.balanceCents || 0, hasTicket: !!s.ticket, collectedPfand: s.pfand || 0, ticketCents: 400 }); document.dispatchEvent(new CustomEvent('metro-economy-changed')); document.dispatchEvent(new CustomEvent('metro-home-changed')); };
  const rent = s => { if (readSection('story')?.on) return save(s); const h = s.home; let n = 0; while (h.day >= h.nextRentDay) { const paid = Math.min(RENT, money.balance); money.pay(paid, { label: 'Rent', where: 'Rosa-Luxemburg-Platz', src: 'home', kind: 'rent' }); h.rentDebt = (h.rentDebt || 0) + RENT - paid; h.nextRentDay += 7; n++; } if (n) say(`🏠 Rent week processed · ${euro(RENT * n)}`); save(s); };
  const things = o => Object.entries(o).filter(([k, n]) => n > 0 && k !== 'delivery_package').reduce((a, [, n]) => a + n, 0);
  const move = (from, to) => { let n = 0; for (const [k, v] of Object.entries(from)) if (v && k !== 'delivery_package') { to[k] = (to[k] || 0) + v; from[k] = 0; n += v; } return n; };
  game.home = {
    info() { const s = S(); return s && { day: s.home.day, nextRentDay: s.home.nextRentDay, debt: s.home.rentDebt || 0, money: s.balanceCents || 0, pfand: s.pfand || 0, storedPfand: s.home.storagePfand || 0, items: things(s.surfaceItems), stored: things(s.home.storageItems), upgrades: s.home.upgrades || {} }; },
    sleep() { const s = S(); if (!s) return; clock.nextMorning(8); if (s.home.betterBed) s.home.wellRestedDay = s.home.day; rent(s); say(`🌅 Good morning · 8:00 · day ${s.home.day}${s.home.betterBed ? ' · ✨ well rested' : ''}`); },
    storePfand() { const s = S(), n = s?.pfand || 0; if (!n) return; s.home.storagePfand = (s.home.storagePfand || 0) + n; s.pfand = 0; save(s); say(`♻ ${n} bottles in the crate`); },
    takePfand() { const s = S(), n = s?.home.storagePfand || 0; if (!n) return; s.pfand = (s.pfand || 0) + n; s.home.storagePfand = 0; save(s); say(`♻ ${n} bottles in your bag`); },
    storeItems() { const s = S(), n = s && move(s.surfaceItems, s.home.storageItems); if (n) { save(s); say(`🗄 ${n} things put away`); } },
    takeItems() { const s = S(), n = s && move(s.home.storageItems, s.surfaceItems); if (n) { save(s); say(`🎒 ${n} things in your bag`); } },
    /** Rent you still owed for another flat when you left it (prenzlauerberg/home.js). */
    owe(cents) { const s = S(); if (!s || !(cents > 0)) return false; s.home.rentDebt = (s.home.rentDebt || 0) + cents; save(s); return true; },
    payRent() { const s = S(); if (!s) return; const d = Math.min(s.home.rentDebt || 0, money.balance); if (!d) return say('Not enough money'); s.home.rentDebt -= d; money.pay(d, { label: 'Rent from before', where: 'Rosa-Luxemburg-Platz', src: 'home', kind: 'rent' }); save(s); say(`💶 ${euro(d)} rent paid`); },
  };
  money.expect('rent', () => { const h = S()?.home; return h && readSection('story')?.on ? [{ label: 'Rent, in the glove box', where: 'Rosa-Luxemburg-Platz', cents: h.rentDebt || 0, day: 0 }] : h ? [{ label: 'Rent you owe', where: 'Rosa-Luxemburg-Platz', cents: h.rentDebt || 0, day: 0 }, { label: 'Rent', where: 'Rosa-Luxemburg-Platz', cents: RENT, day: h.nextRentDay }] : []; });
  const grant = s => { if (s.home.startGrantGiven || (s.balanceCents || 0) > 0) return; money.move(5000, { label: 'Starting budget', src: 'start' }); s.home.startGrantGiven = true; save(s); say('🏠 Starting budget received · €50'); };
  let day = clock.dayNumber, n = 0, granted = false; Tick.frame('HomeBase', { after() { if (n++ % 60) return; const q = S(); if (!q) return; if (!granted) { granted = true; grant(q); } if (clock.dayNumber !== day && !readSection('lost')?.on) { day = clock.dayNumber; rent(q); } } });
}
(async () => { for (let i = 0; i < 700; i++) { const g = globalThis.__berlinMetroGame; if (g?.renderer && g?.player) { install(g); return; } await Tick.sleep(100, 'boot.HomeBase'); } })().catch(e => console.error('[Berlin Life] home', e));
