// Berlin Life — district Prenzlauer Berg. What belongs in here: docs/DISTRICTS.md.
//   marks, churches, brick   the buildings · street  the live part outside · viewing, flats, home, wg, furniture  finding a flat, moving, living in it
//   rooms  furniture cellar, planetarium, concert · scenes  people and lines · talk  conversations inside rooms
import { MARKS, SKIP } from './marks.js';
import { create } from './street.js';
import { SCENES, QUEUED, REGULARS, LINES, KIEZ, SIGHT } from './scenes.js';
export default { id: 'prenzlauerberg', name: 'Prenzlauer Berg', x: 900, z: -2100, r: 2700, skip: SKIP, marks: MARKS, create, scenes: SCENES, queued: QUEUED, regulars: REGULARS, kiez: KIEZ, sight: SIGHT, lines: LINES, items: [] };
