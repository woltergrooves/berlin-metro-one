// Berlin Life — Hours: when a place is open. One list of windows for the door, the person behind it and the icon on the map, so that they can never say different things (25 Dec 2026).
//   windows   0 = always, or [[first month, last month, days (1 = Monday, 2 = Tuesday, 4 …), from, to in half hours] …]; to > 48 = goes on after midnight. The same shape as data/things.js
//   opens(w)  → { open, text }: 'Open until 17:00', 'Opens tomorrow at 9:00', 'Open again in April'
//   dark()    the sun is really down: 16:30 in December, 22:00 in June
import { clock } from './Clock.js';
import { season } from './Season.js';

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Half hours → 18:30 */
export const hhmm = h => `${Math.floor(h / 2) % 24}:${h % 2 ? '30' : '00'}`;
/** When a thing is open: w = 0 (always) or the windows of data/things.js → { open, text } */
export function hours(w, month, wd, h) {
  if (!w) return { open: true, text: '' }; const on = (m, d) => w.filter(q => m >= q[0] && m <= q[1] && q[2] >> d & 1), now = on(month, wd).find(q => h >= q[3] && h < q[4]) || on(month, (wd + 6) % 7).find(q => h + 48 < q[4]); if (now) return { open: true, text: now[4] - now[3] >= 48 ? 'Open all day' : `Open until ${hhmm(now[4])}` };
  for (let k = 0; k < 8; k++) { const L = on(month, (wd + k) % 7).filter(q => k || q[3] > h).sort((a, b) => a[3] - b[3]); if (L.length) return { open: false, text: `Opens ${k ? (k === 1 ? 'tomorrow' : DAY[(wd + k) % 7]) + ' ' : ''}at ${hhmm(L[0][3])}` }; }
  for (let k = 1; k < 12; k++) { const m = (month + k - 1) % 12 + 1; if (w.some(q => m >= q[0] && m <= q[1])) return { open: false, text: `Open again in ${MONTH[m]}` }; } return { open: false, text: 'Closed' };
}
/** Now, on the clock of the game and the real date. */
export const opens = w => hours(w, season.month, clock.weekday, Math.floor(clock.minute / 30));
/** For a door: 'opens Monday at 9:00'. */
export const later = w => { const t = opens(w).text; return t.charAt(0).toLowerCase() + t.slice(1); };
/** Minutes until it opens, 0 = open now. */
export function until(w) { const h = clock.minute / 30; for (let k = 0; k < 48 * 8; k++) { const t = Math.floor(h) + k; if (hours(w, season.month, (clock.weekday + Math.floor(t / 48)) % 7, t % 48).open) return k ? Math.round((t - h) * 30) : 0; } return 0; }
/** A moment to come, t = day × 1440 + minute: 'today at 9:30', 'tomorrow at 8:00', 'Monday at 8:00' */
export function atTime(t) { const d = Math.floor(t / 1440) - clock.dayNumber, m = Math.min(1435, Math.round(t % 1440 / 5) * 5), h = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; return `${d <= 0 ? 'today' : d === 1 ? 'tomorrow' : DAY[(clock.weekday + d) % 7]} at ${h}`; }
export const dark = (h = clock.minute / 60) => h > season.down + 0.5 || h < season.rise - 0.5;
