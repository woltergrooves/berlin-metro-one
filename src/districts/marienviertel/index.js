// Berlin Life — district Marienviertel: the quarter between the Rotes Rathaus and the television tower that is gone, and the three things that are left of it or came later. What belongs in here: docs/DISTRICTS.md.
//   square.js  Neptunbrunnen, paving, beds · church.js  St. Marienkirche · nave.js  inside it · live.js  what you can do · sounds.js · lib.js
import { CHURCH, CHURCH_SKIP } from './church.js';
import { NEPTUN } from './square.js';
import { create } from './live.js';

export default { id: 'marienviertel', name: 'Marienviertel', x: -80, z: -80, r: 230, skip: CHURCH_SKIP, marks: [CHURCH, NEPTUN], create, scenes: [], queued: {}, regulars: [], kiez: { Marienviertel: 'A quarter you have to imagine. The church was in the middle of it.' }, sight: { 'St. Marienkirche': 'Everything around it has been moved or torn down at least once.', Neptunbrunnen: 'Four rivers, one crocodile, and somebody who always gets the best seat.' }, lines: [
  ['Neptune has the best view here and looks the other way.', { only: ['Mitte'], when: [9, 21] }], ['Meet you at the turtle. No, the other side, that is the seal.', { only: ['Mitte'], when: [10, 21] }],
  ['My grandmother was christened in there. She said it was cold.', { only: ['Mitte'], when: [10, 18] }], ['Between the church and the tower you always get the photo wrong.', { only: ['Mitte'], when: [9, 20] }],
], items: [] };
