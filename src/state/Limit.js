// Berlin Life — Limit: the brake on everything that pays and can be done again (roadmap 8f, block A; tools/economy/check.mjs watches it).
// A day only counts as a new one when it is a new day on the clock AND eight minutes were really played since: sleeping a hundred nights in a row opens nothing.
// Who stays up does not have to go to bed for it: after 48 played minutes (STRETCH) it is open again, also on the same day.
//   limit.left('desk')       how often you may still do it today (0 = not now)          limit.left('snow', 3)   … when three times a day is the rule
//   limit.use('desk')        done once more
// Save section `limits`: key → [day, clock.played, how often].
import { clock, STRETCH } from './Clock.js';
import { readSection, writeSection } from './Store.js';

export const REST = 480;   // played seconds
const all = () => readSection('limits') || {}, fresh = e => !e || clock.dayNumber !== e[0] && clock.played - e[1] >= REST || clock.played - e[1] >= STRETCH;
export const limit = {
  left(key, n = 1) { const e = all()[key]; return fresh(e) ? n : Math.max(0, n - e[2]); },
  use(key) { const s = all(), e = s[key]; s[key] = fresh(e) ? [clock.dayNumber, Math.round(clock.played), 1] : [e[0], e[1], e[2] + 1]; writeSection('limits', s); },
};
