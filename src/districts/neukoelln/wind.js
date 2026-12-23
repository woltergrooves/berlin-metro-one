// Berlin Life — Neukölln/wind: which way the wind blows over the field, and how hard, at this moment. The strength is the real one (season.wind, km/h);
// the direction follows from the day: mostly from the west, as over the real field. Kites, windsocks, sails and skaters all ask here.
import { season } from '../../state/Season.js';
import { clock } from '../../state/Clock.js';
/** Everything the people of this district share with the live part: { ctx, save } while you are near. */
export const B = { ctx: null, get save() { return B.ctx?.save || {}; }, shop: null };
/** Direction the wind blows TO, as a yaw (0 = +z, south); from the west = towards the east. */
export const windYaw = () => { const d = (season.doy || 100) + clock.dayNumber * 0.37, a = Math.PI / 2 + Math.sin(d * 1.31) * 0.75 + Math.sin(d * 0.41 + 2) * 0.5; return a + Math.sin(clock.minute / 90) * 0.12; };
/** Wind now in m/s, with gusts: t in seconds. */
export const wind = t => Math.max(0.4, (season.wind || 10) / 3.6 * (1 + 0.22 * Math.sin(t * 0.37) + 0.14 * Math.sin(t * 1.13 + 1.7) + 0.08 * Math.sin(t * 2.9)));
export const FROM = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
/** “from the west” */
export const windName = () => FROM[((Math.round((Math.PI * 2 - windYaw()) / (Math.PI / 4)) + 4) % 8 + 8) % 8];
