// Berlin Life — district Wilmersdorf and Halensee. What belongs in here: docs/DISTRICTS.md.
//   thai.js  the Thai market in the Preußenpark · wiese.js  an afternoon there · ubahn.js  red pavilion of the U-Bahn, flea market · churches.js  Kreuzkirche, Christi-Auferstehungs-Kathedrale, mosque ·
//   town.js  Rathaus Schmargendorf, Schaubühne · platz.js  Rüdesheimer Platz with the wine, lido at the Halensee, boules · rooms.js  prayer hall, theatre · play.js  boules, weddings · sounds.js ·
//   live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  tools
import { PAVILION, PAV_SKIP } from './ubahn.js';
import { KREUZ, KATH, MOSCHEE, CHURCH_SKIP } from './churches.js';
import { RATHAUS, BUEHNE, TOWN_SKIP } from './town.js';
import { RUEDI, BAD } from './platz.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'wilmersdorf', name: 'Wilmersdorf and Halensee', x: -6900, z: 3500, r: 2500, skip: [...PAV_SKIP, ...CHURCH_SKIP, ...TOWN_SKIP], marks: [PAVILION, KREUZ, KATH, MOSCHEE, RATHAUS, BUEHNE, RUEDI, BAD], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
