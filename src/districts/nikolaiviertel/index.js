// Berlin Life — district Nikolaiviertel and Fischerinsel.
import { SKIP } from './skips.js';
import { CHURCH } from './church.js';
import { LANE_MARKS } from './lanes.js';
import { KLOSTER_MARKS } from './kloster.js';
import { WATER_MARKS, Lock } from './water.js';
import { NIGHT } from './lib.js';
const create = ctx => { const L = new Lock(ctx.city.root); return { update(dt, e, x, z, n) { NIGHT.value = n; L.update(ctx.clock.minute, true); }, at() { return null; }, sleep() { L.drop(); }, status: () => ({}) }; };
export default { id: 'nikolaiviertel', name: 'Nikolaiviertel and Fischerinsel', x: 150, z: 450, r: 750, skip: SKIP, marks: [CHURCH, ...LANE_MARKS, ...KLOSTER_MARKS, ...WATER_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [] };
