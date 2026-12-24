// Berlin Life — MapThings: what there is to do, on the map (24 Dec 2026). The districts' own things and their hours: data/things.js (made by tools/district/things.mjs). Markets of the day: data/fairs.js.
//   mapThings.list() → [{ k: 'fun', name, x, z, icon, label, shut, big }]        shut = not now: grey on the big map, not on the small one
// The Kugelhaus, the betting offices, the grounds and the race track come from life/Casino.js and life/Bets.js with the same shape.
import { THINGS } from '../data/things.js';
import { FAIRS } from '../data/fairs.js';
import { clock } from '../state/Clock.js';
import { season } from '../state/Season.js';

const DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Half hours → 18:30 */
export const hhmm = h => `${Math.floor(h / 2) % 24}:${h % 2 ? '30' : '00'}`;
/** When a thing is open: w = 0 (always) or the windows of data/things.js → { open, text } */
export function hours(w, month, wd, h) {
  if (!w) return { open: true, text: '' }; const on = (m, d) => w.filter(q => m >= q[0] && m <= q[1] && q[2] >> d & 1), now = on(month, wd).find(q => h >= q[3] && h < q[4]) || on(month, (wd + 6) % 7).find(q => h + 48 < q[4]); if (now) return { open: true, text: now[4] - now[3] >= 48 ? 'Open all day' : `Open until ${hhmm(now[4])}` };
  for (let k = 0; k < 8; k++) { const L = on(month, (wd + k) % 7).filter(q => k || q[3] > h).sort((a, b) => a[3] - b[3]); if (L.length) return { open: false, text: `Opens ${k ? (k === 1 ? 'tomorrow' : DAY[(wd + k) % 7]) + ' ' : ''}at ${hhmm(L[0][3])}` }; }
  for (let k = 1; k < 12; k++) { const m = (month + k - 1) % 12 + 1; if (w.some(q => m >= q[0] && m <= q[1])) return { open: false, text: `Open again in ${MONTH[m]}` }; } return { open: false, text: 'Closed' };
}
let key = '', L = [];
export const mapThings = {
  list() {
    const h = Math.floor(clock.minute / 30), wd = clock.weekday, m = season.month, k = `${h}|${wd}|${season.md}`; if (k === key) return L; key = k;
    L = THINGS.map(([name, icon, x, z, what, w, big]) => { const o = hours(w, m, wd, h); return { k: 'fun', name, x, z, icon, label: o.text ? `${what} · ${o.text}` : what, shut: !o.open, big }; });
    for (const f of FAIRS) { let on = false; try { on = !!f.on(season, wd); } catch { on = false; } if (!on) continue; const [a, b] = f.hours.map(q => Math.round(q * 2)), o = hours([[1, 12, 127, a, b]], m, wd, h), late = h >= b; L.push({ k: 'fun', name: f.name, x: f.line ? (f.line[0] + f.line[2]) / 2 : f.x, z: f.line ? (f.line[1] + f.line[3]) / 2 : f.z, icon: 'stall', label: late ? 'Over for today' : o.open ? `Open today until ${hhmm(b)}` : `Opens today at ${hhmm(a)}`, shut: !o.open, big: 1 }); }
    return L;
  },
};
