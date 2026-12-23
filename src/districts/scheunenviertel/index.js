// Berlin Life — district Hackescher Markt and Scheunenviertel (inside `mitte`). What belongs in here: docs/DISTRICTS.md.
//   hoefe.js   the Hackesche Höfe from the inside, eight yards · ways.js  real passages through the surveyed houses · data.js  walls and ways · schwarz.js  Haus Schwarzenberg
//   kirche.js  Sophienkirche and churchyard · strasse.js  Sophienstraße · ballhaus.js  Clärchens Ballhaus with two rooms · platz.js  market, station front, dancing by the Spree
//   kino.js    a cinema with a film of our own · boards.js  plates to read · live.js  everything you can do · stories.js  scenes, people, words · lib.js  walls, signs, passages
import { HOEFE, YARD_MARKS } from './hoefe.js';
import { KIRCHE, KIRCHHOF, KIRCHE_SKIP } from './kirche.js';
import { STRASSE } from './strasse.js';
import { SCHWARZ } from './schwarz.js';
import { BALLHAUS } from './ballhaus.js';
import { BAHNHOF } from './platz.js';
import { TAFELN } from './boards.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'scheunenviertel', name: 'Hackescher Markt and Scheunenviertel', x: -350, z: -850, r: 750, skip: [...KIRCHE_SKIP], marks: [HOEFE, ...YARD_MARKS, KIRCHE, KIRCHHOF, STRASSE, SCHWARZ, BALLHAUS, BAHNHOF, TAFELN], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
