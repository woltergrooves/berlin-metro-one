// Berlin Life — district Friedrichstadt-Palast and Tränenpalast: two famous houses of the northern Friedrichstraße, inside Mitte. What belongs in here: docs/DISTRICTS.md.
import { PALAST } from './palast.js';
import { TRAENEN } from './traenen.js';
import { create } from './live.js';

const LINES = [
  ['We are at the Palast tonight. Row twelve. I will look at the legs professionally, I am a physiotherapist.', { only: ['Mitte'], when: [16, 20] }],
  ['The front of the Palast was violet yesterday. Today it is orange. My living room joins in, I live opposite.', { only: ['Mitte'], when: [19, 24] }],
  ['They count to eight. All evening. Thirty-two people, and all of them count to eight.', { only: ['Mitte'], when: [21, 24] }],
  ['My mother was at the opening in 1984. She remembers the coat check. It went so fast.', { only: ['Mitte'], when: [10, 19] }],
];
const SIGHT = { 'Friedrichstadt-Palast': 'Concrete by day, colour by night.', Tränenpalast: 'Departure hall of 1962. People said goodbye here.' };

export default { id: 'friedrichstadt', name: 'Friedrichstadt-Palast and Tränenpalast', x: -1350, z: -410, r: 340, skip: [[-1264.99, -538.09, 3.69, 0], [-1344.59, -503.59, 1.19, 0], [-1299.61, -568.16, 2.81, 0], [-1364.11, -536.06, 2.15, 0], [-1290.22, -511.33, 15.85, 0], [-1346.15, -567.61, 1.36, 0], [-1312.65, -570.34, 7.33, 0], [-1443.99, -181.03, 5.04, 0], [-1424.07, -209.31, 2.35, 0]], marks: [PALAST, TRAENEN], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: SIGHT, lines: LINES, items: [] };
