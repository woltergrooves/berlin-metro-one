// Berlin Life — Regie: nothing comes at you while something else is going on (roadmap 8g, block 2b). The rules: src/state/RegieRules.js. How to use it: docs/FOUNDATION.md
//   regie.may('scene', { story, who, ride, own, date })      may somebody speak to you now?        regie.took('scene', { … })      they do        regie.over('scene')      that was it: rest
//   regie.watch('chase', () => true)      what you are busy with: talk, chase, drive, work, match, ride, quiet
//   regie.ask({ id, channel, group, who, days, data })      wait for a moment: a message (channel 'mail', two a day). Kept in the save; regie.on('mail', r => …) gets it when it is time
// It never looks at whether you win, lose or are rich, and makes nothing easier in secret.
// Save section `regie`: the state of RegieRules, wait [at most 40]
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { readSection, writeSection } from '../state/Store.js';
import { awayAtStart, onReturn } from '../state/City.js';
import * as R from '../state/RegieRules.js';

const MOST = 40, watch = new Map(), on = new Map(); let s = null;
const S = () => { if (s) return s; const t = clock.played, away = awayAtStart(); s = { ...R.fresh(t), wait: [], ...readSection('regie') }; R.reopen(s, t, away); if (s.till > t + 300) s.till = 0; return s; }, store = () => writeSection('regie', S(), true);
const now = o => ({ ...o, t: clock.played, day: clock.livedDay, busy: regie.busy() });
export const regie = {
  watch(kind, fn) { watch.set(kind, fn); },
  /** Without a kind: everything you are busy with. */
  busy(kind) { const f = k => { try { return !!watch.get(k)?.(); } catch { return false; } }; return kind ? f(kind) : [...watch.keys()].filter(f); },
  may: (size, o = {}) => !R.why(S(), size, now(o)), why: (size, o = {}) => R.why(S(), size, now(o)),
  took(size, o = {}) { R.took(S(), size, now(o)); store(); },
  over(kind) { R.over(S(), kind, clock.played); store(); },
  on(channel, fn) { on.set(channel, fn); },
  ask(r) { const q = S(); if (q.wait.some(w => w.id === r.id)) return; q.wait.push({ size: 'small', group: 'people', ...r, since: clock.played, last: clock.livedDay + (r.days ?? 2) }); if (q.wait.length > MOST) q.wait.splice(0, q.wait.length - MOST); store(); },
  /** Once a second: the first one in line that may. */
  tick() {
    const q = S(), day = clock.livedDay; if (!q.wait.length) return; const left = q.wait.filter(w => w.last >= day); if (left.length !== q.wait.length) { q.wait = left; store(); }
    for (const w of R.order(q, q.wait.map(r => ({ until: 1e12, ...r })), clock.played)) { const o = { ...w, mail: w.channel === 'mail' }, f = on.get(w.channel); if (!f || R.why(q, w.size, now(o))) continue; q.wait = q.wait.filter(r => r.id !== w.id); R.took(q, w.size, now(o)); store(); try { f(w); } catch (e) { console.error('[Regie]', w.id, e); } return; }
  },
  status: () => ({ ...S(), t: Math.round(clock.played), busy: regie.busy(), scene: R.why(S(), 'scene', now({})) || 'yes' }),
};
Tick.every('regie', 1000, () => regie.tick());
onReturn(away => { if (away > 60) R.reopen(S(), clock.played, away); });
(globalThis.BerlinDev ??= {}).Regie = regie;
