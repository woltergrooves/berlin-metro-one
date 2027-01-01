// Berlin Life — Career: work with a roster, colleagues and a boss (roadmap 40). No picture: the shift is life/Career.js, the people and tasks are data/careers.js, the money is WORK in economy.js.
//   career.of(id)            what you are there: { n (shifts), step 0 … 4, met, warn, out (sacked until this lived day), end } or null when you have never worked there
//   career.roster(id, day)   that day: { day, from, to, on (you are on the roster), mates: [two of the three] } or null when the house is shut. It follows from the day, and from what you have swapped
//   career.next(id)          your next shift · career.clash(a, b) do two of them lie on top of each other · career.when(r) 'Thursday, 22:00'
//   career.can(id)           '' you may begin now · 'shut' | 'early' | 'late' | 'done' | 'out'        a day without your name on it is open as well: somebody is always ill
//   career.swap(id, day, how) 'off' somebody takes it · 'on' you take one · [mates] others are there with you
//   career.finish(id, q, trial)   → { up, warn, out, ready }        three bad shifts in a row: a warning; three more: out for five lived days, and then back one step lower
// Staying away never counts for anything. Bonds with colleagues are ordinary bonds (`job:` + id in Encounters), so they can become friends and turn up elsewhere (life/Town.js).
// Save section `careers`: c { id: { n, step, q: [last six], bad, warn, out, day, met, end, swaps: { day: … }, talk: { mate: n } } }, coat (your own clothes while you work), s { small job: told }, d (last message)
import { CAREERS } from '../data/careers.js';
import { chance } from './Chance.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';
import { work } from './Work.js';

let s = null; const S = () => (s ||= { c: {}, s: {}, ...(readSection('careers') || {}) }), DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const NEED = [0, 3, 8, 15, 25], END = 35, GOOD = 0.6, BAD = 0.45, REST = 5;
export const career = {
  get data() { return S(); }, store: () => writeSection('careers', S()), reload() { s = null; }, ids: Object.keys(CAREERS), of: id => S().c[id] || null, hired: () => career.ids.filter(id => S().c[id]?.met),
  /** Your first shift. Whoever has stood at the red door already does not begin at the cloakroom, and whoever has played there does not begin with carrying crates. */
  hire(id) { const c = S().c, was = id === 'club' && work.times('door') >= 3 || id === 'music' && work.times('dj') >= 3; c[id] ||= { n: was ? 3 : 0, step: was ? 1 : 0, q: [], bad: 0, warn: 0, out: 0, day: -1, met: 1, end: 0, swaps: {}, talk: {} }; if (was) work.times(id, 3); career.store(); return c[id]; },
  roster(id, day = clock.dayNumber) {
    const C = CAREERS[id], wd = ((clock.weekday + day - clock.dayNumber) % 7 + 7) % 7; if (!C.days.includes(wd)) return null; const w = S().c[id]?.swaps?.[day], L = C.mates.map(m => [chance(`${id} ${m.id}`, 'roster', day), m.id]).sort((a, b) => b[0] - a[0]).map(q => q[1]).slice(0, 2);
    return { id, day, wd, from: C.hours[0], to: C.hours[1], on: w === 'off' ? false : w === 'on' || Array.isArray(w) || chance(id, 'on', day) < 0.62, mates: Array.isArray(w) ? w : L };
  },
  week(id, n = 7) { return Array.from({ length: n }, (_, i) => career.roster(id, clock.dayNumber + i)).filter(Boolean); },
  next(id) { const c = S().c[id]; if (!c?.met || career.out(id)) return null; const h = clock.minute / 60; return career.week(id, 10).find(r => r.on && !(r.day === clock.dayNumber && (c.day === r.day || h > r.to - 1.5))) || null; },
  when: r => (r ? `${r.day === clock.dayNumber ? 'Today' : r.day === clock.dayNumber + 1 ? 'Tomorrow' : DAY[r.wd]}, ${String(r.from).padStart(2, '0')}:00` : ''),
  clash: (a, b) => !!a && !!b && a.id !== b.id && a.day === b.day && a.from < b.to && b.from < a.to,
  out: id => (S().c[id]?.out || 0) > clock.livedDay,
  /** The shift of today, or the one that began yesterday evening and still goes on. */
  now(id) { const h = clock.minute / 60, y = career.roster(id, clock.dayNumber - 1); return y && y.to > 24 && h + 24 < y.to ? { ...y, h: h + 24 } : (r => (r ? { ...r, h } : null))(career.roster(id)); },
  can(id) { const r = career.now(id), c = S().c[id]; if (career.out(id)) return 'out'; if (!r || r.h > r.to) return 'shut'; if (r.h < r.from - 0.5) return 'early'; if (c?.day === r.day || work.left(id) < 1) return 'done'; if (r.h > r.to - 1.5) return 'late'; return ''; },
  swap(id, day, how) { const c = S().c[id]; if (!c) return; for (const d in c.swaps) if (+d < clock.dayNumber - 1) delete c.swaps[d]; c.swaps[day] = how; career.store(); },
  /** Ready for the next step: enough shifts, and the last three were good. */
  ready(id) { const c = S().c[id]; return !!c && c.step < 4 && c.n >= NEED[c.step + 1] && c.q.length > 2 && c.q.slice(-3).reduce((a, b) => a + b, 0) / 3 >= GOOD; },
  /** The paper that the next step asks for and that you have not got: 'food', 'door' or ''. */
  lacks(id) { const p = CAREERS[id].paper, c = S().c[id]; return p && c && c.step + 1 === p[0] && !readSection('permits')?.[p[1]] ? p[1] : ''; },
  finish(id, q, trial = false, day = career.now(id)?.day ?? clock.dayNumber) {
    const c = S().c[id], was = c.step; c.n++; c.day = day; c.q.push(Math.round(q * 100) / 100); if (c.q.length > 6) c.q.shift(); c.bad = q < BAD ? c.bad + 1 : 0; let up = false, warn = false, out = false; if (trial && q >= 0.65) { c.step++; up = true; c.bad = c.warn = 0; }
    if (c.bad >= 3) { c.bad = 0; if (c.warn) { c.warn = 0; c.out = clock.livedDay + REST; c.step = Math.max(0, c.step - 1); out = true; } else { c.warn = 1; warn = true; } } else if (q >= GOOD && c.q.slice(-3).every(v => v >= GOOD)) c.warn = 0; career.store(); return { up, warn, out, was };
  },
  /** Somebody from work, by the id of their bond: `job:radu` → { k, seed, name }. */
  face(key) { const id = String(key).slice(4); for (const C of Object.values(CAREERS)) for (const m of [C.boss, ...C.mates]) if (m.id === id) return { k: m.k, seed: m.seed, name: m.n }; return null; },
  mate: (id, m) => (CAREERS[id].boss.id === m ? CAREERS[id].boss : CAREERS[id].mates.find(q => q.id === m)),
};
for (const id of career.ids) work.caps[id] = () => S().c[id]?.step ?? 0;   // the pay follows the step that you have really been given
(globalThis.BerlinDev ??= {}).Career = career;
