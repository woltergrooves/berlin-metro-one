// Berlin Life — MapThings: what there is to do, on the map (24 Dec 2026). The districts' own things and their hours: data/things.js (made by tools/district/things.mjs). Markets of the day: data/fairs.js.
//   mapThings.list() → [{ k: 'fun', name, x, z, icon, label, shut, big }]        shut = not now: grey on the big map, not on the small one
// The Kugelhaus, the betting offices, the grounds and the race track come from life/Casino.js and life/Bets.js with the same shape.
import { THINGS } from '../data/things.js';
import { FAIRS } from '../data/fairs.js';
import { clock } from '../state/Clock.js';
import { hours, hhmm } from '../state/Hours.js';
import { season } from '../state/Season.js';

export { hours, hhmm };
let key = '', L = [];
export const mapThings = {
  list() {
    const h = Math.floor(clock.minute / 30), wd = clock.weekday, m = season.month, k = `${h}|${wd}|${season.md}`; if (k === key) return L; key = k;
    L = THINGS.map(([name, icon, x, z, what, w, big]) => { const o = hours(w, m, wd, h); return { k: 'fun', name, x, z, icon, label: o.text ? `${what} · ${o.text}` : what, shut: !o.open, big }; });
    for (const f of FAIRS) { let on = false; try { on = !!f.on(season, wd); } catch { on = false; } if (!on) continue; const [a, b] = f.hours.map(q => Math.round(q * 2)), o = hours([[1, 12, 127, a, b]], m, wd, h), late = h >= b; L.push({ k: 'fun', name: f.name, x: f.line ? (f.line[0] + f.line[2]) / 2 : f.x, z: f.line ? (f.line[1] + f.line[3]) / 2 : f.z, icon: 'stall', label: late ? 'Over for today' : o.open ? `Open today until ${hhmm(b)}` : `Opens today at ${hhmm(a)}`, shut: !o.open, big: 1 }); }
    return L;
  },
};
