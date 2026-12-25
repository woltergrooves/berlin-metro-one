// Berlin Life — Bank: your account at the Havelkrone (25 Dec 2026, in place of the app Money). The balance itself stays with Money.js; here is what a bank does with it. Screen: src/phone/BankPage.js. Words: src/data/bank.js. Rules: docs/ECONOMY.md
//   account    money.clean. What has no papers is cash: the bank does not know about it, and it cannot be sent (money.black)
//   pots       savings, with a name and a goal. bank.put / bank.take. They bring RATE a year, once a settled week. A bill on Monday that is bigger than your account is paid out of them
//   order      a standing order: so much into one pot, every settled week, after the bills
//   people     bank.send(id, cents, why): an answer on Schnack, once a week it does a friendship good. bank.borrow(id): once at a time, when they like you. Two weeks later it begins to hurt
//   asks       now and then a friend asks you for money: bank.answer(yes)
// Save section `bank`: pots [{ id, n (name), c (cents), goal }], order { pot, c }, got (interest so far), owe { id: { c, n (week) } }, sent { id: lived day }, ask { i, day }, last (lived day of the last ask), no
import { clock } from './Clock.js';
import { chance } from './Chance.js';
import { memory } from './Memory.js';
import { money } from './Money.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';
import { ASKS, LEND, THANKS } from '../data/bank.js';
import { NAMES } from '../data/chats.js';

const RATE = 0.02 / 52, POTS = 4, MOST = 10000, NOT = /^(unknown|house|shop|agent|jail|runner|hajo)$/, one = (L, n) => L[Math.abs(Math.floor(n)) % L.length], G = () => globalThis.__berlinMetroGame?.metroEconomy;
let s = null; const S = () => (s ||= { pots: [], order: null, got: 0, owe: {}, sent: {}, ask: null, last: 0, no: 0, ...(readSection('bank') || {}) }), store = () => writeSection('bank', S());
const pot = id => S().pots.find(p => p.id === id) || null, lost = () => !!readSection('lost')?.on;
let tell = () => {}, like = () => {};

export const bank = {
  RATE, POTS, reload() { s = null; }, get data() { return S(); },
  /** How messages leave, (id, text, me), and how a friendship grows, (id, n): BankPage.js knows Schnack and the street, this file does not. */
  wire(mail, bond) { tell = mail; like = bond; },
  /** Lost in Berlin: your card is at home. */
  get shut() { return lost(); },
  get number() { const h = String(Math.floor(chance('bank', 'number', 0) * 1e8)).padStart(8, '0'); return `DE00 HAVL 0000 ${h.slice(0, 4)} ${h.slice(4)}`; },
  // ── Savings ──
  get saved() { return S().pots.reduce((a, p) => a + p.c, 0); }, pot,
  open(n, goal = 0) { if (S().pots.length >= POTS) return null; const p = { id: 1 + Math.max(0, ...S().pots.map(q => q.id)), n, c: 0, goal }; S().pots.push(p); store(); return p; },
  /** Everything goes back to the account first. */
  close(id) { const p = pot(id); if (!p || lost()) return false; if (p.c) bank.take(id, p.c); S().pots.splice(S().pots.indexOf(p), 1); if (S().order?.pot === id) S().order = null; store(); return true; },
  put(id, cents) { const p = pot(id), c = Math.round(Math.min(cents, money.clean)); if (!p || !(c > 0) || lost()) return 0; p.c += c; store(); money.move(-c, { label: `Saved: ${p.n}`, where: 'Havelkrone', src: 'bank', clean: true }); return c; },
  take(id, cents) { const p = pot(id), c = Math.round(Math.min(cents, p?.c || 0)); if (!(c > 0) || lost()) return 0; p.c -= c; store(); money.move(c, { label: `From savings: ${p.n}`, where: 'Havelkrone', src: 'bank' }); return c; },
  order(id, cents) { S().order = cents > 0 && pot(id) ? { pot: id, c: Math.round(cents) } : null; store(); },
  // ── People ──
  /** Whose number you have: [{ id, name, colour, bond, owe }] */
  people() { const g = G(), L = new Set(Object.entries(g?.contacts || {}).filter(([, c]) => c?.met).map(([id]) => id)); for (const m of g?.messages || []) if ((m.app || 'schnack') === 'schnack') L.add(m.from); return [...L].filter(id => NAMES[id] && !NOT.test(id)).map(id => ({ id, name: NAMES[id][0], colour: NAMES[id][1], bond: memory.bond(id), owe: S().owe[id]?.c || 0 })); },
  /** → '' when it is on its way, otherwise why not */
  send(id, cents, why = '') {
    const c = Math.round(cents), n = NAMES[id]?.[0], q = S(); if (!n || lost()) return 'The bank does not know this person.'; if (!(c > 0)) return 'Choose an amount first.'; if (money.clean < c) return money.balance >= c ? 'Part of your money is cash without papers. It cannot be sent.' : 'Not enough on your account.';
    const o = q.owe[id]; if (o) { const p = Math.min(o.c, c); money.move(-p, { label: `Back to ${n}`, where: 'Transfer', src: 'bank', clean: true }); o.c -= p; const even = o.c <= 0; if (even) delete q.owe[id]; store(); tell(id, `€${(p / 100).toFixed(2)} · what I owed you`, true); tell(id, one(even ? THANKS.debt : THANKS.part, clock.livedDay)); if (even) like(id, 1); return ''; }
    const back = c > MOST; if (back) { money.move(-c, { label: `To ${n}`, where: 'Transfer', src: 'bank', clean: true }); money.move(c, { label: `Sent back by ${n}`, where: 'Transfer', src: 'bank' }); } else money.pay(c, { label: `To ${n}`, where: 'Transfer', src: 'people', clean: true });
    tell(id, `€${(c / 100).toFixed(2)}${why ? ` · ${why.toLowerCase()}` : ''}`, true); tell(id, one(back ? THANKS.back : c < 100 ? THANKS.penny : c < 3000 ? THANKS.some : THANKS.lot, clock.livedDay + c)); if (!back && c >= 500 && clock.livedDay - (q.sent[id] ?? -99) >= 7) { q.sent[id] = clock.livedDay; like(id, 1); } store(); return '';
  },
  /** What this person would lend you: 0 = nothing. */
  lends(id) { const b = memory.bond(id); return b >= 7 ? 5000 : b >= 3 ? 2000 : 0; },
  borrow(id) { const q = S(), n = NAMES[id]?.[0], c = bank.lends(id); if (!n || lost()) return ''; tell(id, 'Can you lend me something until next week?', true); if (q.owe[id]) { tell(id, one(LEND.open, 0)); return `First give ${n} the old one back.`; } if (!c) { tell(id, one(LEND.no, clock.livedDay)); return `${n} would rather not.`; } q.owe[id] = { c, n: week.n }; store(); money.move(c, { label: `Lent by ${n}`, where: 'Transfer', src: 'bank' }); tell(id, one(LEND.yes, clock.livedDay)); return `${n} has sent you €${c / 100}.`; },
  // ── They ask you ──
  get ask() { const a = S().ask, r = a && ASKS[a.i]; return r ? { from: r[0], name: NAMES[r[0]][0], colour: NAMES[r[0]][1], cents: r[1], text: r[2] } : null; },
  answer(yes) { const q = S(), r = q.ask && ASKS[q.ask.i]; if (!r) return ''; if (yes) { if (money.clean < r[1]) return 'Not enough on your account.'; money.pay(r[1], { label: `${NAMES[r[0]][0]}: ${r[2].split(/[,.]/)[0]}`, where: 'Transfer', src: 'people', clean: true }); like(r[0], 1); } q.ask = null; store(); tell(r[0], yes ? `€${(r[1] / 100).toFixed(2)} · ${r[2].split(/[,.]/)[0].toLowerCase()}` : 'Not this time, sorry', true); tell(r[0], r[yes ? 3 : 4]); return ''; },
  /** Now and then (BankPage.js): has a new day brought a request? One open at a time, at least three lived days apart. */
  tick() { const q = S(), d = clock.livedDay; if (lost() || q.ask || d < 3 || d - q.last < 3) return; const know = new Set(bank.people().filter(p => p.bond >= 1).map(p => p.id)), L = ASKS.map((r, i) => i).filter(i => know.has(ASKS[i][0]) && i !== q.no - 1); if (!L.length) return; q.last = d; if (chance('bank', 'ask', d) < 0.55) { const i = L[Math.floor(chance('bank', 'who', d) * L.length)]; q.ask = { i, day: d }; q.no = i + 1; } store(); },
  /** What waits for you in the app. */
  count: () => (S().ask ? 1 : 0),
  status: () => ({ ...S(), saved: bank.saved }),
};
week.before(due => { let gap = due - money.balance; for (const p of [...S().pots].sort((a, b) => b.c - a.c)) { if (gap <= 0) break; gap -= bank.take(p.id, gap); } });
week.onSettled(() => {
  const q = S(); for (const p of q.pots) { const i = Math.floor(p.c * RATE); p.c += i; q.got += i; } if (q.order && pot(q.order.pot)) bank.put(q.order.pot, q.order.c);
  for (const [id, o] of Object.entries(q.owe)) if (week.n - o.n > 2) like(id, -1); store();
});
money.expect('bank', () => Object.entries(S().owe).map(([id, o]) => ({ label: `${NAMES[id]?.[0] || id}, who lent you`, where: 'By transfer', cents: o.c, day: null, to: id })));
(globalThis.BerlinDev ??= {}).Bank = bank;
