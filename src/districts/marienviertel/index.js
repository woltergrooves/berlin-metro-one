// Berlin Life — district Marienviertel: the quarter between the Rotes Rathaus and the television tower that is gone, and the three things that are left of it or came later. What belongs in here: docs/DISTRICTS.md.
//   church.js  St. Marienkirche · nave.js  inside it · live.js  what you can do · sounds.js · lib.js
import { CHURCH, CHURCH_SKIP } from './church.js';
import { create } from './live.js';

export default { id: 'marienviertel', name: 'Marienviertel', x: -80, z: -80, r: 230, skip: CHURCH_SKIP, marks: [CHURCH], create, scenes: [], queued: {}, regulars: [], kiez: { Marienviertel: 'A quarter you have to imagine. The church was in the middle of it.' }, sight: { 'St. Marienkirche': 'Everything around it has been moved or torn down at least once.' }, lines: [], items: [] };
