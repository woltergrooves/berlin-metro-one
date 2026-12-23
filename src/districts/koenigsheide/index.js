// Berlin Life — district Karlshorst and Biesdorf.
import { KARL_MARKS, KARL_SKIP } from './karlshorst.js';
import { HEIDE_MARKS, HEIDE_SKIP } from './heide.js';
import { HALT_MARKS, HALT_SKIP } from './halt.js';
import { create, ITEMS } from './live.js';
export default { id: 'koenigsheide', name: 'Karlshorst and Biesdorf', x: 9500, z: 3900, r: 3000, skip: [...KARL_SKIP, ...HEIDE_SKIP, ...HALT_SKIP], marks: [...KARL_MARKS, ...HEIDE_MARKS, ...HALT_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
