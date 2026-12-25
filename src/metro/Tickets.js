// Berlin Life — Tickets: the ticket machine, your ticket, the BVG-Abo, the fine for riding without one, and the empties you hand in.
// game.metroEconomy is the purse of the save ('metro-economy-v2'), shared with the city: every cent goes through the cash book (state/Money.js), other modules read and write it as well.
//   ticket   { type: 'AB', remainingMinutes } or { type: 'SHORT', remainingStops }
//   abo      the day you bought it. aboN = the week. Whoever bought it before 24 Dec 2026 keeps it for nothing (aboFree). As a ticket it is an AB ticket that does not run out
//   debtCents  an open fine: paid at once when you have the money, otherwise in the BVG app (PhoneNetz.js). ebe = this save has seen fines
import { clock, MINUTES_PER_SECOND } from '../state/Clock.js';
import { week } from '../state/Week.js';
import { money } from '../state/Money.js';
import { BVG } from '../data/economy.js';

const KEY = 'metro-economy-v2', PFAND = 25, SHOP = { where: 'BVG', src: 'bvg' }, ABO_TICKET = { type: 'AB', remainingMinutes: 1e9, abo: true };
export const ABO = BVG.abo;
const euro = c => `€${(c / 100).toFixed(2)}`, changed = () => document.dispatchEvent(new CustomEvent('metro-economy-changed'));
export const ticketValid = s => !!s?.ticket && (s.ticket.type === 'AB' && (s.ticket.remainingMinutes ?? 0) > 0 || s.ticket.type === 'SHORT' && (s.ticket.remainingStops ?? 0) > 0);
export const newTicket = type => (type === 'AB' ? { type, remainingMinutes: 120, boughtAt: clock.minute } : { type: 'SHORT', remainingStops: 3, lastStopKey: null });

function read(game) {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {} s ||= { balanceCents: game.economy.balanceCents || 0, ticket: null }; s.collectedU8 ??= []; s.pfand ??= 0; s.debtCents ??= 0; return s;
}
export class Tickets {
  constructor(game) {
    this.game = game; const s = (this.s = game.metroEconomy = read(game)); this.gone = new Set(); this.stop = null; if (s.abo && s.aboN === undefined && !s.aboFree) s.aboFree = 1; if (!s.ebe) { s.ebe = 1; s.debtCents = 0; }
    week.bill('abo', { label: 'BVG-Abo', ...SHOP, kind: 'small', whole: true, cents: () => (s.abo && !s.aboFree ? ABO : 0), on: (day, n) => (n - (s.aboN || 0)) % BVG.weeks === 0, take: (paid, due) => { if (paid >= due) return; s.abo = 0; s.ticket = null; delete s.aboN; this.save(); setTimeout(() => this.say(`🎫 Not enough for the Abo (${euro(due)}) · it has stopped, buy a ticket`), 5200); } });
    money.expect('ebe', () => [{ label: 'Fine: no ticket', where: 'BVG app', cents: s.debtCents || 0, day: 0, pay: () => this.payFine() }]); game.buyAbo = () => this.buyAbo(); game.payEbe = () => this.payFine(); this.save();
  }
  say(text) { this.game.ui?.notify?.(text); }
  /** Keep it, and show it on the screen. */
  save() {
    const { s, game } = this, has = ticketValid(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} game.economy.hasTicket = has; game.economy.collectedPfand = s.pfand; game.ui?.updateEconomy?.({ balanceCents: s.balanceCents, hasTicket: has, collectedPfand: s.pfand, ticketCents: BVG.ab });
  }
  payFine() {
    const { s } = this, c = s.debtCents || 0; if (!c) return true; if (s.balanceCents < c) { this.say(`The fine is ${euro(c)} · still need ${euro(c - s.balanceCents)}`); return false; }
    money.pay(c, { label: 'Fine: no ticket', ...SHOP }); s.debtCents = 0; this.save(); changed(); this.say(`🎫 Fine paid · ${euro(c)}`); return true;
  }
  buyAbo() {
    const { s } = this; if (s.abo) return true; if (s.balanceCents < ABO) { this.say(`The Abo costs ${euro(ABO)} · still need ${euro(ABO - s.balanceCents)}`); return false; }
    money.pay(ABO, { label: 'BVG-Abo', ...SHOP }); s.abo = clock.dayNumber; s.aboN = week.n; s.ticket = { ...ABO_TICKET }; this.save(); changed(); this.say('🎫 BVG-Abo · from now on you just get on · next payment in four weeks'); return true;
  }
  buy(type) {
    const { s } = this, price = type === 'AB' ? BVG.ab : BVG.short; if (s.abo) { this.say('You have the Abo · keep your money'); return false; } if (s.balanceCents < price) { this.say(`Still need ${euro(price - s.balanceCents)}.`); return false; }
    money.pay(price, { label: type === 'AB' ? 'Ticket Berlin AB' : 'Ticket Kurzstrecke', ...SHOP }); s.ticket = newTicket(type); this.save(); this.say(type === 'AB' ? 'Berlin AB ticket active · 120 min' : 'Kurzstrecke active · 3 stops'); return true;
  }
  /** The ticket machine. */
  menu() {
    const { s } = this; let b = document.querySelector('#econModal'); if (!b) { b = document.createElement('div'); b.id = 'econModal'; b.style.cssText = 'display:none;position:fixed;inset:0;z-index:9500;background:#0008;align-items:center;justify-content:center;padding:18px;font-family:Arial'; b.innerHTML = '<div id="econCard" style="width:min(430px,94vw);max-height:82vh;overflow:auto;background:#17191d;color:#fff;border:1px solid #ffffff22;border-radius:18px;padding:16px;box-shadow:0 18px 50px #000b"></div>'; b.onclick = e => { if (e.target === b) b.style.display = 'none'; }; document.body.appendChild(b); }
    const row = (key, name, price, small) => `<button data-t="${key}" style="width:100%;padding:14px;margin:6px 0;text-align:left"><b>${name} — ${price}</b><br><small>${small}</small></button>`, card = b.querySelector('#econCard'), close = () => { b.style.display = 'none'; };
    card.innerHTML = `<div style="display:flex;justify-content:space-between"><b style="font-size:20px">BVG Ticketautomat</b><button id="ecClose">✕</button></div><p style="opacity:.7">Berlin · U-Bahn</p>${row('AB', 'Einzelfahrschein Berlin AB', euro(BVG.ab), '120 minutes · one direction · transfers allowed')}${row('SHORT', 'Kurzstrecke', euro(BVG.short), '3 U-/S-Bahn-stations')}${s.abo ? '<p>🎫 You have the BVG-Abo. You do not need a ticket.</p>' : row('ABO', 'BVG-Abo', `${euro(ABO)} for four weeks`, 'every train, tram and bus, goes on by itself')}<p>Wallet: <b>${euro(s.balanceCents)}</b></p>`;
    card.querySelector('#ecClose').onclick = close; for (const q of card.querySelectorAll('[data-t]')) q.onclick = () => { if (q.dataset.t === 'ABO' ? this.buyAbo() : this.buy(q.dataset.t)) close(); }; b.style.display = 'flex';
  }

  // ── Empties ──
  taken(id) { return this.gone.has(id) || this.s.collectedU8.includes(id); }
  take(id) { const { s } = this; s.pfand++; if (id.startsWith('u8:')) s.collectedU8.push(id); else this.gone.add(id); this.save(); this.say(`Pfand in inventory · ♻ ${s.pfand}`); }
  giveBack() { const { s } = this, n = s.pfand; if (!n) { this.say('No Pfand in inventory.'); return; } s.pfand = 0; money.earn(n * PFAND, { label: `Pfand for ${n} bottle${n > 1 ? 's' : ''}`, where: 'Station', src: 'pfand' }); this.save(); this.say(`${n} items returned · +${euro(n * PFAND)}`); }

  /** The ticket runs out: by the minute, or by the stop. */
  update(delta) {
    const { s, game } = this; if (s.abo && !s.ticket?.abo) s.ticket = { ...ABO_TICKET }; if (!s.ticket || s.ticket.abo) return; if (s.ticket.type === 'AB') { s.ticket.remainingMinutes = Math.max(0, (s.ticket.remainingMinutes ?? 0) - delta * MINUTES_PER_SECOND * clock.speed); if (s.ticket.remainingMinutes <= 0) s.ticket = null; return; }
    const p = game.player, t = p.activeTrain || game.metro.trainU8, at = t ? `${t.line}:${t.currentStationIndex}` : null; if (!at || at === this.stop) return; const first = this.stop === null; this.stop = at; if (first) return; s.ticket.remainingStops = Math.max(0, s.ticket.remainingStops - 1); if (!s.ticket.remainingStops) s.ticket = null; this.save();
  }
}
