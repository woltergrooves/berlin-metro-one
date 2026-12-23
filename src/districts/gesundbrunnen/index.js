// Berlin Life — district Gesundbrunnen and Schönholz.
import { UFER_MARKS } from './ufer.js';
import { TOWN_MARKS } from './town.js';
import { BAD_MARKS } from './bad.js';
import { SKIP } from './skips.js';
export default { id: 'gesundbrunnen', name: 'Gesundbrunnen and Schönholz', x: -1700, z: -4900, r: 1900, skip: SKIP, marks: [...UFER_MARKS, ...TOWN_MARKS, ...BAD_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
