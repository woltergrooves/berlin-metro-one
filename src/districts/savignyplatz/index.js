// Berlin Life — district Savignyplatz and Kantstraße.
import { HOUSE_MARKS, HOUSE_SKIP } from './houses.js';
import { GARAGE, INNARDS } from './garage.js';
import { PLATZ } from './platz.js';
import { MONUMENTS, MONUMENT_SKIP } from './monuments.js';
export default { id: 'savignyplatz', name: 'Savignyplatz and Kurfürstendamm', x: -6200, z: 1400, r: 900, skip: [...HOUSE_SKIP, ...MONUMENT_SKIP], marks: [...HOUSE_MARKS, GARAGE, INNARDS, ...MONUMENTS, ...PLATZ], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
