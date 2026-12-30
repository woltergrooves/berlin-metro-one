// Berlin Life — Work: what a job pays, how often it is there today, and when the money comes (roadmap 8f, block C). Amounts: src/data/economy.js. Rules: docs/ECONOMY.md
//   work.left('food')                     how often you may still do it today (0 = come back tomorrow)
//   work.offer('food')                    what it pays now: { pay, tip, n (times done), step }. `part` = 0.8 … 1.2 for a short or a long way
//   work.done('food', { q, tip, … })      you did it: counts it, pays it or writes it down for Friday → { cents, tip, when, up }. q = how well, 0 … 1 (1 = without a mistake)
//   work.owed()                           what somebody still has to pay you: [{ day, cents, label, where }]
// The pay hangs on the work, never on how far the clock jumped. Which job you did yesterday counts for a tenth; repeating is not punished.
// Save section `work`: jobs { id: [times, last day, new today, monday, times this week] }, week [monday, ids], owed [[day, cents, label, where, src]]
import { WORK, FRESH, THREE, QUALITY } from '../data/economy.js';
import { ROLE } from '../data/self.js';
import { clock } from './Clock.js';
import { high } from './High.js';
import { limit } from './Limit.js';
import { money } from './Money.js';
import { readSection, writeSection } from './Store.js';

const caps = {}, S = () => { const s = readSection('work') || {}; s.jobs ||= {}; s.week ||= [0, []]; s.owed ||= []; return s; }, store = s => writeSection('work', s), monday = () => clock.dayNumber - clock.weekday, ten = c => Math.round(c / 10) * 10, key = id => `work:${id}`;
const job = (s, id) => { const j = (s.jobs[id] ||= [0, -9, 0, 0, 0]); if (j[3] !== monday()) { j[3] = monday(); j[4] = 0; } return j; }, stepOf = (id, n) => { const L = WORK[id].steps; let k = 0; while (k + 1 < L.length && n >= L[k + 1][0]) k++; return Math.min(k, caps[id]?.() ?? 9); };
/** The next Friday, never today. */
export const friday = (from = clock.dayNumber) => { const d = from + ((4 - ((clock.weekday + from - clock.dayNumber) % 7 + 7) % 7) + 7) % 7; return d > from ? d : d + 7; };

export const work = {
  /** A career decides itself how far you are (state/Career.js): id → () => step. */
  caps,
  /** Times done. was = what an older save counted itself: it never becomes less. */
  times(id, was = 0) { const s = S(), j = job(s, id); if (was > j[0]) { j[0] = was; store(s); } return j[0]; },
  offer(id, part = 1) { const n = work.times(id), step = stepOf(id, n), [, pay, tip] = WORK[id].steps[step]; return { pay: ten(pay * part), tip: ten(tip * part), n, step }; },
  left(id) { const j = job(S(), id), [, , , , day, week] = WORK[id].steps[stepOf(id, j[0])]; return Math.max(0, Math.min(limit.left(key(id), day), week - j[4])); },
  /** o: q (0 … 1), part, tip (cents; else the average times q), pay (cents: agreed before), label, where, src, more (cents on top: a strike, a busy night) */
  done(id, o = {}) {
    const W = WORK[id], s = S(), j = job(s, id), a = work.offer(id, o.part), off = high.unfit(), q = Math.max(0, Math.min(1, o.q ?? 0.73)) * (off ? 0.4 : 1), today = clock.dayNumber; if (j[1] !== today) j[2] = j[1] === today - 1 ? 0 : 1; j[1] = today; j[0]++; j[4]++; limit.use(key(id));
    const base = o.pay ?? a.pay * (QUALITY[0] + (QUALITY[1] - QUALITY[0]) * q), cents = ten(base * (j[2] ? 1 + FRESH : 1) + (o.more || 0)), tip = ten(o.tip ?? a.tip * q * 1.35), line = { label: o.label || W.name, where: o.where || '', src: o.src || `work:${id}`, kind: 'pay' }, up = stepOf(id, j[0]) > a.step;
    if (s.week[0] !== monday()) s.week = [monday(), []]; const three = !s.week[1].includes(id) && s.week[1].push(id) === 3; if (W.when !== 'now') s.owed.push([W.when === 'friday' ? friday() : today + 2, cents, line.label, line.where, line.src]); store(s);
    document.dispatchEvent(new CustomEvent('berlin-did', { detail: { role: ROLE[id] } }));   // what a district knows you for (Self.js)
    if (W.when === 'now') money.earn(cents + tip, line); else if (tip) money.earn(tip, { ...line, label: `Tip · ${line.label}` });
    if (three) { money.earn(THREE, { label: 'Three kinds of work in one week', where: 'Word gets around', src: 'work', kind: 'pay' }); document.dispatchEvent(new CustomEvent('berlin-three-jobs')); }
    if (off) document.dispatchEvent(new CustomEvent('berlin-unfit', { detail: { id, off } })); return { cents, tip, when: W.when, up, fresh: !!j[2], three };
  },
  owed: () => S().owed.map(([day, cents, label, where]) => ({ day, cents, label, where })).sort((a, b) => a.day - b.day),
  /** Whoever owes you money pays. Friday's money also waits for the week that was really played (Week.js says when: ok). → cents */
  payday(ok) { const s = S(), now = [], rest = []; for (const e of s.owed) (e[0] <= clock.dayNumber && (ok || !WORK[e[4].slice(5)] || WORK[e[4].slice(5)].when !== 'friday') ? now : rest).push(e); if (!now.length) return 0; s.owed = rest; store(s); let sum = 0; for (const [, c, label, where, src] of now) { sum += c; money.earn(c, { label, where, src, kind: 'pay' }); } return sum; },
};
/** For the small line on the screen: "€26.40 · paid on Friday". */
export const paid = r => `€${((r.when === 'now' ? r.cents + r.tip : r.cents) / 100).toFixed(2)}${r.when === 'friday' ? ' · paid on Friday' : r.when === 'later' ? ' · in two days' : ''}${r.fresh ? ' · a tenth more for a change' : ''}`;
(globalThis.BerlinDev ??= {}).Work = work;
