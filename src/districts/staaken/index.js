// Berlin Life — district Staaken and Heerstraße.
import { FORT_MARKS, FORT_SKIP, noTree } from './fort.js';
import { Casemates } from './tour.js';
import { GARTEN_MARKS, GARTEN_SKIP } from './garten.js';
import { clearTrees } from './lib.js';
export default { id: 'staaken', name: 'Staaken and Heerstraße', x: -17000, z: -900, r: 2600, skip: [...FORT_SKIP, ...GARTEN_SKIP], marks: [...FORT_MARKS, ...GARTEN_MARKS], create: ctx => ({ update() { clearTrees(ctx.city.stream, -18300, -720, 180, noTree); }, at: () => ({ text: 'in', fn: () => ctx.enterRoom(() => new Casemates(ctx, { ferns: new Set() }, () => {}), 'x', {}) }) }), scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
