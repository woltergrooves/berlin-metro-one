// Berlin Life — Offices: the 43 real Bürgerämter (data/offices.js), their hours and the number on their display (25 Dec 2026). The only source for the door, the waiting room, the map and everybody who tells you where to go.
//   OFFICES   [{ id, name ('Bürgeramt Rathaus Mitte'), short, street, x, z, yaw, kind, w (windows for state/Hours.js), days }]
//   nearest(x, z, open)   the closest one; open = one that is open now, when there is any      number(o)   what the display says      left(o)   numbers still to come today
import { clock } from './Clock.js';
import { opens } from './Hours.js';
import { Timetable } from './Timetable.js';
import { HOURS, LIST } from '../data/offices.js';

export const OFFICES = LIST.map(([id, short, street, h, x, z, yaw, kind]) => { const days = HOURS[h].split(' ').map(q => q.split('-').map(Number)); return { id, short, name: `Bürgeramt ${short}`, street, x, z, yaw, kind, days, w: days.map(([a, b], d) => [1, 12, 1 << d, a, b]) }; });
export const office = id => OFFICES.find(o => o.id === id) || OFFICES.find(o => o.id === 'lichtenberg');
export const isOpen = o => opens(o.w).open;
export function nearest(x, z, open = false) { let b = null, bd = 1e12; for (const o of OFFICES) { if (open && !isOpen(o)) continue; const d = (o.x - x) ** 2 + (o.z - z) ** 2; if (d < bd) { bd = d; b = o; } } return b || nearest(x, z); }
/** The closest one to where you are now, also below ground. */
export function closest() { const W = globalThis.BerlinWalk3D, a = W?.at?.(); if (a) return nearest(...a); const n = globalThis.BerlinPhoneNetz?.here?.(), q = Timetable.places?.find(p => p.n === n); return q ? nearest(q.x, q.z) : office('mitte'); }
const NOON = 720, BACK = 765, served = (a, b, m) => { const lunch = a <= 600 && b >= 870, t = Math.max(a, Math.min(b, m)); return !lunch || t <= NOON ? t - a : NOON - a + Math.max(0, t - BACK); }, span = o => (o.days[clock.weekday] || [16, 16]).map(h => h * 30);
/** Starts with 101 when they open, one every four minutes, stands still over lunch. */
export const number = (o, m = clock.minute) => { const [a, b] = span(o); return 101 + Math.floor(served(a, b, m) / 4); };
export const lunch = o => { const [a, b] = span(o); return a <= 600 && b >= 870 && clock.minute >= NOON && clock.minute < BACK; };
export const left = o => number(o, 1440) - number(o);
