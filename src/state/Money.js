// Berlin Life — Money: the cash book (roadmap 8f, block B). Every cent that comes or goes is a line with a name and a source. Rules: docs/ECONOMY.md
//   money.earn(1500, { label: 'Night in the bakery', where: 'Prenzlauer Berg', src: 'prenzlauerberg' })
//   money.pay(400, { label: 'the ticket', src: 'bvg' })      false when there is not enough: nothing happens then
//   money.move(-8000, { label: 'Left at home', src: 'lost' })      your own money going somewhere else: a line, but not income and not spending
//   money.expect('rent', () => [{ label, where, cents, day }])      what is coming; day = null: no date
// kind  small (default) · pay (a job) · biz (your own shop) · rent · invest (Market.js) · move · test (GOD menu). move and test stay out of the week.
//       black: money without papers (garage, races). It is part of the balance and goes first when you pay; `black` counts how much is left. Nobody in a shop asks. The depot does.
// Only this file changes the balance. Old code that still writes balanceCents gets a line too (Wallet.js), with the name "Something else" and a warning in the console.
// Save section `money`: open = the sum of the lines that have gone, lines (newest first), weeks [monday, in, out, earned by working], black. open + lines is always exactly the balance: both are written in one go.
import { wallet } from './Wallet.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';
import { capture, safeParse } from './SaveFormat.js';

const LINES = 60, WEEKS = 8, QUIET = { move: 1, test: 1 };
const getItem = k => { try { return localStorage.getItem(k); } catch { return null; } }, setItem = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, drop = k => { try { localStorage.removeItem(k); } catch { /* private mode */ } };
const slot = () => globalThis.BerlinSaveSlots?.active || 'main', fresh = () => ({ v: 1, n: 0, open: 0, lines: [], weeks: [] }), sum = b => b.lines.reduce((a, l) => a + l[3], b.open);
/** "the ticket" → "Ticket", "🎬 Your fee" → "Your fee". */
export const tidy = t => { const s = String(t ?? '').replace(/^[^\p{L}\p{N}“‘"]+/u, '').replace(/^(?:the|an?)\s+(?=\S)/i, '').trim().slice(0, 80); return s && s[0].toUpperCase() + s.slice(1); };

let book = null;
const expected = new Map();
/** Called by the wallet at every change, before it saves. */
function line(before, after, e) {
  book ||= fresh(); const cents = after - before, kind = e.kind || 'small', day = clock.dayNumber, src = e.src || 'other';
  if (src === 'other') console.warn('[Berlin Life] Money without a source', cents, e.label || '');
  book.lines.unshift([++book.n, day, Math.floor(clock.minute), cents, tidy(e.label) || tidy(e.where) || 'Something else', e.where || '', src, kind]);
  const b = book.black || 0; book.black = Math.max(0, Math.min(after, cents > 0 ? b + (kind === 'black' ? cents : e.black || 0) : e.clean ? b : b + cents));   // e.black: so much of what comes back had no papers; e.clean: paid with the rest
  while (book.lines.length > LINES) book.open += book.lines.pop()[3];
  if (!QUIET[kind]) { const monday = day - clock.weekday; let w = book.weeks.find(q => q[0] === monday); if (!w) { book.weeks.unshift(w = [monday, 0, 0, 0]); book.weeks.length = Math.min(book.weeks.length, WEEKS); } if (cents > 0) { w[1] += cents; if (kind === 'pay' || kind === 'biz') w[3] = (w[3] || 0) + cents; } else w[2] -= cents; }
  writeSection('money', book, true);
}
/** One copy of the whole save from before the cash book, unless the device is nearly full. */
function backup() {
  const key = `berlin-save-before-money@${slot()}`; if (getItem(key) !== null) return true;
  if (!setItem(key, JSON.stringify({ at: Date.now(), slot: slot(), data: capture(slot(), getItem) }))) { drop(key); return false; }
  const room = setItem('berlin-room', 'x'.repeat(3e5)); drop('berlin-room'); if (!room) drop(key); return room;
}
function open() {
  const b = readSection('money'), cents = wallet.cents; if (cents === null) return;   // a new game: the first line is the money you start with
  if (b?.v === 1 && Array.isArray(b.lines) && Array.isArray(b.weeks) && Number.isFinite(sum(b))) { book = b; const gap = cents - sum(b); if (gap) line(cents - gap, cents, { label: 'Counted again', src: 'count', kind: 'move' }); else return; }   // played in an older version in between
  else {
    const safe = backup(); if (cents) line(0, cents, { label: 'Carried over', src: 'start', kind: 'move' }); else { book = fresh(); writeSection('money', book, true); }
    const key = `berlin-economy-v4@${slot()}`, old = safeParse(getItem(key)); if (safe && old?.tx?.length) { old.tx = []; setItem(key, JSON.stringify(old)); }   // the list of the old Money screen
  }
  writeSection('money', book);
}
const whole = (cents, e) => { const c = Math.round(Number(cents)); if (Number.isFinite(c)) return c; console.error('[Berlin Life] Money without an amount', cents, e?.label); return 0; };

export const money = {
  get balance() { return wallet.cents ?? 0; },
  /** Money without papers, and what is left when you take that off. */
  get black() { return book?.black || 0; },
  get clean() { return money.balance - money.black; },
  /** → what you got */
  earn(cents, e = {}) { const c = whole(cents, e); if (c <= 0) return 0; wallet.change(c, e); return c; },
  /** → false when there is not enough */
  pay(cents, e = {}) { const c = whole(cents, e); if (c <= 0) return true; if (money.balance < c) return false; wallet.change(-c, e); return true; },
  /** → what really moved: never more than you have */
  move(cents, e = {}) { const c = Math.max(-money.balance, whole(cents, e)); if (c) wallet.change(c, { ...e, kind: 'move' }); return c; },
  /** The newest lines: { n, day, minute, cents, label, where, src, kind } */
  lines: (n = LINES) => (book?.lines || []).slice(0, n).map(([no, day, minute, cents, label, where, src, kind]) => ({ n: no, day, minute, cents, label, where, src, kind })),
  /** This week, since Monday: { from, in, out } */
  week() { const from = clock.dayNumber - clock.weekday, w = book?.weeks.find(q => q[0] === from); return { from, in: w?.[1] || 0, out: w?.[2] || 0 }; },
  /** The week before this one, for the bill on Monday. */
  last() { const from = clock.dayNumber - clock.weekday - 7, w = book?.weeks.find(q => q[0] === from); return { in: w?.[1] || 0, out: w?.[2] || 0 }; },
  /** What you earn in a week by working, on average over the last four that are over. An older save does not know what was work: there everything that came in counts. This is what a bank and a landlord look at. */
  steady() { const from = clock.dayNumber - clock.weekday, L = (book?.weeks || []).filter(q => q[0] < from && q[0] >= from - 28); return L.length ? Math.round(L.reduce((a, q) => a + (q[3] ?? Math.min(q[1], 40000)), 0) / L.length) : 0; },
  expect(id, fn) { expected.set(id, fn); },
  /** What is coming, soonest first; without a date last. */
  due() { const L = []; for (const [id, fn] of expected) try { L.push(...(fn() || []).filter(q => q.cents > 0)); } catch (e) { console.error('[Berlin Life] Money expected', id, e); } return L.sort((a, b) => (a.day ?? 1e9) - (b.day ?? 1e9)); },
  /** For the check: open + lines, and the balance. */
  status: () => ({ balance: wallet.cents, booked: book ? sum(book) : null, black: money.black, lines: book?.lines.length || 0, n: book?.n || 0, week: money.week(), due: money.due() }),
};
wallet.keep(line);
open();
(globalThis.BerlinDev ??= {}).Money = money;
