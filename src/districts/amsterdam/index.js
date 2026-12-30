// Berlin Life — district Amsterdam (30 Dec 2026, roadmap 32): the old centre from the IJ to the Albert Cuyp. The city itself: docs/OPEN-WORLD.md, Amsterdam. Trains and metro: src/walk/Ams.js.
//   live.js  the boat, the ferry, bicycles out of the canal, herring, what stands there · route.js  the round of the boat
import { MARKS, create, ITEMS } from './live.js';
export default { id: 'amsterdam', name: 'Amsterdam', x: -60700, z: 1000, r: 2700, skip: [], marks: MARKS, create, scenes: [], queued: {}, regulars: [], lines: [], items: ITEMS,
  kiez: {}, sight: {} };
