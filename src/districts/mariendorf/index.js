// Berlin Life — district Mariendorf and Lichtenrade. What belongs in here: docs/DISTRICTS.md.
//   trab.js  the trotting course: grandstand, track, paddock · race.js  who runs when, every race worked out from the day · horse.js  horses, sulkies, their gaits · derby.js  the evening, the slip, the double sulky
//   villages.js  the churches of Mariendorf, Marienfelde, Lichtenrade, the Martin-Luther-Gedächtniskirche · works.js  gasworks, malt house, memorial centre, hill, sundial, Lichtermarkt
//   rooms.js  stable, hall, memorial centre, Malzcafé · live.js  what you can do · stories.js  scenes, people with a name, words · lib.js  tools
// The centre lies 700 m south of the one in the brief, so that the church and the malt house of Lichtenrade are well inside.
import { TRAB_MARKS, TRAB_SKIP } from './trab.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './villages.js';
import { WORKS_MARKS, WORKS_SKIP } from './works.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'mariendorf', name: 'Mariendorf and Lichtenrade', x: -1500, z: 11400, r: 3400, skip: [...TRAB_SKIP, ...VILLAGE_SKIP, ...WORKS_SKIP], marks: [...TRAB_MARKS, ...VILLAGE_MARKS, ...WORKS_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
