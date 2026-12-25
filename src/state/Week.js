// Berlin Life — Week: the bill on Monday and the money on Friday (roadmap 8f, block C). Rules: docs/ECONOMY.md
// Every fixed cost of the game stands in ONE list, with week.bill(); nothing else takes rent or an Abo by itself.
//   week.bill('rosa', { label, where, src, cents: () => 10000, on: (day, n) => true, take(paid, due) { … }, pay })
//       cents   what it costs now, 0 = nothing (you do not live there)            on      does it fall on this Monday, week number n (the Abo: one out of four)
//       take    what was paid and what was due: write down a debt, stop the Abo   pay     how it is paid when not from your pocket: (due) → paid  (Günay takes it from the till)
//   week.check()      called once a second and after sleeping (HomeBase.js): settles when it is time → what happened, or null
//   week.n            settled weeks: what the envelope, a loan, a birthday and the criminal record count by. Also when you pay no rent
// A week is settled on a Monday, when six own days and 48 played hours have gone by. Sleeping a hundred nights in a row costs one week at most, and brings nothing either.
// Save section `week`: n, day and played (minutes) of the last one, pay (played minutes at the last wages), last [[label, paid, due]]
import { WEEK } from '../data/economy.js';
import { clock } from './Clock.js';
import { money } from './Money.js';
import { work } from './Work.js';
import { readSection, writeSection } from './Store.js';

const bills = new Map(), fns = new Set(), befores = new Set(), nameOf = b => (typeof b.label === 'function' ? b.label() : b.label); let s = null;
/** first = the day on which an older save would pay its rent next: that week has been paid. */
function open(first) {
  const q = readSection('week'); if (q && Number.isFinite(q.n)) return q; const fresh = clock.dayNumber === 1 && clock.played < 60;
  return { n: 0, day: fresh ? 1 : Math.min(clock.dayNumber, first ? first - 7 : clock.dayNumber - clock.weekday), played: fresh ? 0 : clock.played - WEEK.played, pay: fresh ? 0 : clock.played - WEEK.played, last: [] };
}
const S = () => (s ||= open()), store = () => writeSection('week', s), lost = () => !!readSection('lost')?.on;

export const week = {
  get n() { return S().n; },
  /** Called when the save is known, before the first check. */
  start(first) { s = open(first); store(); },
  bill(id, b) { bills.set(id, { on: () => true, ...b }); },
  /** The Monday on which the next week is settled, as far as one can know. */
  next() { const q = S(); let d = Math.max(q.day + WEEK.days, clock.dayNumber); d += (7 - ((clock.weekday + d - clock.dayNumber) % 7 + 7) % 7) % 7; return d; },
  /** Everything that comes back every week, with its day: also for the app Money. */
  due() { const d = week.next(), n = S().n + 1; return [...bills].map(([id, b]) => { let k = 0; while (k < 8 && !b.on(d + 7 * k, n + k)) k++; return { id, label: nameOf(b), where: typeof b.where === 'function' ? b.where() : b.where || '', cents: b.cents() || 0, day: d + 7 * k }; }).filter(b => b.cents > 0); },
  onSettled(fn) { fns.add(fn); },
  /** fn(due) just before the bills are paid: the bank takes what is missing from your savings (Bank.js). */
  before(fn) { befores.add(fn); },
  check() {
    if (lost()) return null; const q = S(), ok = clock.played - q.pay >= WEEK.played, wages = work.payday(ok); if (wages && ok) { q.pay = clock.played; store(); }
    if (clock.weekday !== 0 || clock.dayNumber - q.day < WEEK.days || clock.played - q.played < WEEK.played) return wages ? { wages } : null;
    q.n++; q.day = clock.dayNumber; q.played = clock.played; const was = money.last(), out = []; store();   // first the week, then the money: closing the game in between never costs you twice
    if (befores.size) { const all = [...bills.values()].reduce((a, b) => { try { return a + (!b.pay && b.on(q.day, q.n) ? b.cents() || 0 : 0); } catch { return a; } }, 0); for (const fn of befores) try { fn(all); } catch (e) { console.error('[Berlin Life] week', e); } }
    for (const [id, b] of bills) try { const due = b.on(q.day, q.n) ? b.cents() || 0 : 0; if (!due) continue; const where = typeof b.where === 'function' ? b.where() : b.where || '', label = nameOf(b); let got; if (b.pay) got = b.pay(due); else { got = Math.min(due, money.balance); if (b.whole && got < due) got = 0; if (got) money.pay(got, { label, where, src: b.src || 'home', kind: b.kind || 'rent' }); } b.take?.(got, due); out.push([label, got, due]); } catch (e) { console.error('[Berlin Life] bill', id, e); }
    q.last = out; store(); const r = { n: q.n, wages, bills: out, in: was.in, out: was.out }; for (const fn of fns) try { fn(r); } catch (e) { console.error('[Berlin Life] week', e); } return r;
  },
  status: () => ({ ...S(), next: week.next(), due: week.due() }),
};
money.expect('week', () => week.due());
(globalThis.BerlinDev ??= {}).Week = week;
