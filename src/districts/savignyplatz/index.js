// Berlin Life — district Savignyplatz and Kantstraße, inside City West. What belongs in here: docs/DISTRICTS.md.
//   survey.js  outlines · houses.js  stucco rows, corner houses with domes, Haus Cumberland · monuments.js  community house, Kantstraße 17, tower, villas of Fasanenstraße · garage.js  Kant-Garagen
//   platz.js  the square · keller.js  jazz cellar, combo.js  its band · haus.js  reading, winter garden · live.js  everything you can do · stories.js  scenes, people, words · lib.js  tools
import { HOUSE_MARKS, HOUSE_SKIP } from './houses.js';
import { GARAGE, INNARDS } from './garage.js';
import { PLATZ } from './platz.js';
import { MONUMENTS, MONUMENT_SKIP } from './monuments.js';
import { DOORMARK } from './keller.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'savignyplatz', name: 'Savignyplatz and Kantstraße', x: -6200, z: 1400, r: 900, skip: [...HOUSE_SKIP, ...MONUMENT_SKIP], marks: [...HOUSE_MARKS, GARAGE, INNARDS, ...MONUMENTS, ...PLATZ, DOORMARK], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
