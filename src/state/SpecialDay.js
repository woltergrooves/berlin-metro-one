// Berlin Life — SpecialDay (23 Dec 2026, roadmap 13): days on which the city works differently. They follow from the date, so they are the same for everybody.
//   strike     Warnstreik at the BVG: from 3:00 to 14:00 no U-Bahn, tram or bus (the S-Bahn runs, it belongs to somebody else), jobs pay half more
//   blackout   Stromausfall: one district without light, windows and lamps dark after sunset
//   snow       when so much snow lies in the real Berlin that the buses give up: no buses, snow to shovel
//   marathon   the last Sunday of September: the run through the Brandenburg Gate (src/data/fairs.js)
// To try one: BerlinDev.Special.test('strike'), or the button in the test menu.
import { season } from './Season.js';
import { clock } from './Clock.js';
const h = n => { const s = Math.sin(n * 91.17 + 4.7) * 43758.5453; return s - Math.floor(s); }, OLD = { Mitte: [-900, 400], Kreuzberg: [300, 2300], Neukölln: [2000, 4800], Friedrichshain: [3200, 700], 'Prenzlauer Berg': [1700, -2200], Wedding: [-2200, -3300], Moabit: [-4200, -900], Charlottenburg: [-6800, 900], Schöneberg: [-3300, 3600], Lichtenberg: [7200, 700], Treptow: [5200, 4500], Köpenick: [13500, 8500], Tempelhof: [-600, 5800], Pankow: [1000, -5500], Weißensee: [4600, -4200], Steglitz: [-5200, 8000], Spandau: [-13800, -1900] };
export function lastSundaySeptember() { const d = new Date(Date.UTC(season.year, 9, 0)); return 900 + d.getUTCDate() - d.getUTCDay(); }
function make() {
  const t = season.today, n = Math.floor(t / 864e5), wd = t.getUTCDay(), r = h(n), f = season.test.special, day = { id: null, n }; if (f ? f === 'marathon' : season.md === lastSundaySeptember()) day.id = 'marathon'; else if (f ? f === 'snow' : season.snow > 0.7 && (season.snowing > 0.15 || season.temp < -4)) day.id = 'snow'; else if (f ? f === 'strike' : wd > 0 && wd < 6 && r < 0.055 && !(season.month === 12 && season.day > 22)) day.id = 'strike'; else if (f ? f === 'blackout' : r > 0.965) { day.id = 'blackout'; day.district = Object.keys(OLD)[Math.floor(h(n + 0.5) * 11)]; if (f) day.district = 'Mitte'; } return day;
}
const TEXT = { strike: ['Warnstreik', 'No U-Bahn, no trams, no buses until 14:00. The S-Bahn runs. So do you.'], blackout: ['Stromausfall', d => `No light in ${d.district} tonight. The neighbours have candles.`], snow: ['Schneechaos', 'The buses have given up. The children have not.'], marathon: ['Marathon', 'Forty-two kilometres. The last ones go through the Brandenburg Gate.'] };
let now = null, rev = -1;
export const special = {
  get day() { if (rev !== season.rev) { rev = season.rev; now = make(); } return now; }, get id() { return special.day.id; }, get district() { return special.day.district || null; },
  /** Does this kind of line run? k as in CityRail: u, l (S-Bahn), t tram, b bus. */
  runs: k => !(special.id === 'strike' && special.on && k !== 'l' && k !== 'r' || special.id === 'snow' && k === 'b'),
  /** No light here? Which old district (x, z) belongs to follows from the nearest middle. */
  dark(x, z) { if (special.id !== 'blackout') return false; let b = '', bd = 1e9; for (const k in OLD) { const d = Math.hypot(OLD[k][0] - x, OLD[k][1] - z); if (d < bd) { bd = d; b = k; } } return b === special.district; },
  /** The strike ends at 14:00, so you never lose a whole day. */
  get on() { const h = clock.minute / 60; return special.id !== 'strike' || h >= 3 && h < 14; },
  /** What a job pays more today. */
  get pay() { return special.id === 'strike' && special.on ? 1.5 : special.id === 'snow' ? 1.3 : 1; },
  text() { const q = TEXT[special.id]; return q ? [q[0], typeof q[1] === 'function' ? q[1](special.day) : q[1]] : null; }, test(id) { season.set({ special: id || undefined }); return special.day; },
};
(globalThis.BerlinDev ??= {}).Special = special;
