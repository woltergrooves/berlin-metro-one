// Berlin Life — City: what belongs to the city itself (docs/FOUNDATION.md). Section `city`: { seed, date, day }
//   city.seed   a number of its own for every city, so what happens in yours cannot be looked up in a friend's
//   city.date   the real date in Berlin, in days since 1970, that this city lives in. It does not change at midnight in the middle of an evening, but at 4:00 on the clock of the game;
//               when you open the game it only changes at once if you were away for more than an hour. Season.js turns it into months, sun and weather
//   cityClock   hour, day of the week and day number of the city. Alone it is your own clock. Together (step 14) it is the host's, and only your own day number goes on
import { clock } from './Clock.js';
import { readSection, writeSection, lastWrite } from './Store.js';

const HOUR = 36e5, DAY = 864e5, SWITCH = 240;   // the date changes at 4:00
/** The seed of every city from before there were seeds. */
export const FIRST_SEED = 129;
const lastSunday = (y, m) => { const d = new Date(Date.UTC(y, m, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; };
/** Hours between Berlin and UTC. */
export function berlinOffset(t = Date.now()) { const y = new Date(t).getUTCFullYear(), a = +lastSunday(y, 3) + HOUR, b = +lastSunday(y, 10) + HOUR; return t >= a && t < b ? 2 : 1; }
const real = () => Math.floor((Date.now() + berlinOffset() * HOUR) / DAY), night = () => Math.floor((clock.dayNumber * 1440 + clock.minute - SWITCH) / 1440), num = v => (Number.isFinite(v) ? v : null);

/** Seconds between the last time this save was written and the moment it was opened; and fn(seconds) every time the game comes back to the screen. */
export const awayAtStart = () => (lastWrite() ? Math.max(0, (OPENED - lastWrite()) / 1000) : 0), back = new Set(), onReturn = fn => back.add(fn);
const OPENED = Date.now();
let s = { seed: FIRST_SEED, date: real(), day: clock.dayNumber }, last = night(), hidden = 0; const fns = new Set();
const store = () => writeSection('city', s);
function turn() { const d = real(); if (d === s.date) return; s.date = d; store(); for (const fn of fns) { try { fn(); } catch (e) { console.error('[Berlin Life] date', e); } } }

export const city = {
  get seed() { return s.seed; }, get date() { return s.date; },
  /** fn when the date changes. */
  onDate(fn) { fns.add(fn); return () => fns.delete(fn); },
  /** Read the city of the save that was just chosen (after clock.reload). A new game gets a seed of its own, an old save the one everybody had. */
  reload() {
    const q = readSection('city'), away = Date.now() - lastWrite(), fresh = clock.dayNumber === 1 && clock.totalMinutes < 1, d0 = s.date;
    s = { seed: num(q?.seed) ?? (fresh ? 1000 + Math.floor(Math.random() * 2e9) : FIRST_SEED), date: num(q?.date) !== null && away >= 0 && away < HOUR ? q.date : real(), day: clock.dayNumber };
    last = night(); store(); if (s.date !== d0) for (const fn of fns) fn();
  },
};
export const cityClock = { get day() { return clock.cityDay; }, get minute() { return clock.minute; }, get weekday() { return clock.weekday; }, get weekdayName() { return clock.weekdayName; }, get date() { return s.date; } };

clock.subscribe(() => { if (s.day !== clock.dayNumber) { s.day = clock.dayNumber; store(); } const n = night(); if (n !== last) { last = n; turn(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) hidden = Date.now(); else if (hidden) { const away = Date.now() - hidden; hidden = 0; if (away > HOUR) turn(); for (const fn of back) fn(away / 1000); } });
(globalThis.BerlinDev ??= {}).City = { status: () => ({ ...s, real: real() }) };
