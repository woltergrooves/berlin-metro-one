// Berlin Life — Chance: luck that is the same for everybody in the same city (docs/FOUNDATION.md).
//   chance('kotti:bench', 'bottles')      0 … 1, from place, name, the day of the city and its seed: a friend sees the same, and loading again changes nothing
//   chance(place, name, 0)                … the same every day
//   span(60)                              which stretch of sixty minutes of the city it is. As the day: chance(place, name, span(60)) holds for an hour on the clock
//   moment(120)                           which stretch of 120 real seconds, however long a day takes: who walks by, what somebody says
//   dice(place, name, day)                a whole row of luck from one throw: r(), r.from(2, 5), r.of(list). A person, a car: everything they do follows from their own dice
//   pick(list)                            one of a list of lines, the same for everybody for two minutes of play
//   look()                                0 … 1, new every time: only for what may differ on two screens (a bird, a sound, a leaf, how a child runs about)
// New code never calls Math.random() itself: tools/owner/check.mjs counts the old places, and that number only goes down.
import { city, cityClock } from './City.js';
import { MINUTES_PER_SECOND } from './Clock.js';

export function chance(place, name = '', day = cityClock.day) {
  const t = `${city.seed}|${day}|${place}|${name}`; let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Which stretch of so many minutes of the city it is now. */
export const span = min => Math.floor((cityClock.day * 1440 + cityClock.minute) / min);
export const moment = sec => span(sec * MINUTES_PER_SECOND);
export function dice(place, name = '', day = cityClock.day) {
  let a = Math.floor(chance(place, name, day) * 4294967296);
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.from = (lo, hi) => lo + r() * (hi - lo); r.of = list => list[(r() * list.length) | 0]; return r;
}
export const pick = (list, name = '') => list[(chance(String(list[0]), `pick:${name}`, moment(120)) * list.length) | 0];
export const look = () => Math.random();
