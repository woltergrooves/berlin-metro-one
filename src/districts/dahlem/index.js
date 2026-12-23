import { SKIPS } from './skips.js';
import { TROPENHAUS, MITTELMEER } from './glass.js';
import { TOWN_MARKS } from './town.js';
import { DORF_MARKS } from './dorf.js';
export default { id: 'dahlem', name: 'Steglitz and Dahlem', x: -7300, z: 6900, r: 2700, skip: SKIPS, marks: [TROPENHAUS, MITTELMEER, ...TOWN_MARKS, ...DORF_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
