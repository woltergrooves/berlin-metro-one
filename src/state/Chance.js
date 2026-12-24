// Berlin Life — Chance: luck that is the same for everybody in the same city (docs/FOUNDATION.md).
//   chance('kotti:bench', 'bottles')      0 … 1, from place, name, the day of the city and its seed: a friend sees the same, and loading again changes nothing
//   chance(place, name, 0)                … the same every day
//   look()                                0 … 1, new every time: only for what may differ on two screens (a bird, a sound, a leaf)
// New code never calls Math.random() itself: tools/owner/check.mjs counts the old places, and that number only goes down.
import { city, cityClock } from './City.js';

export function chance(place, name = '', day = cityClock.day) {
  const t = `${city.seed}|${day}|${place}|${name}`; let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const look = () => Math.random();
