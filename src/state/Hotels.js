// Berlin Life — Hotels: sixty places to sleep all over Berlin (roadmap 13h). The only source for where they are, what kind they are and what a night costs. The room you have paid for is in Sleep.js, what happens inside in life/Nights.js.
//   HOTELS = [{ id, kind: 'hostel' | 'pension' | 'grand', name, street, x, z, yaw (the door), fl (floor of the room), price, label }]       nearest([x, z], n)
import { HOTEL } from '../data/economy.js';
import { LIST } from '../data/hotels.js';

export const LABEL = { hostel: 'Hostel', pension: 'Pension', grand: 'Grand hotel' };
export const HOTELS = LIST.map(([id, kind, name, street, x, z, yaw, fl]) => ({ id, kind, name, street, x, z, yaw, fl, price: HOTEL[kind], label: LABEL[kind] }));
export const hotel = id => HOTELS.find(q => q.id === id) || null;
/** The nearest ones first; without a place the first in the list. */
export const nearest = (at, n = 3) => (at ? [...HOTELS].sort((a, b) => Math.hypot(a.x - at[0], a.z - at[1]) - Math.hypot(b.x - at[0], b.z - at[1])) : HOTELS).slice(0, n);
