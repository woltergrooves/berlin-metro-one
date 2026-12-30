// Berlin Life — district Flughafen BER (30 Dec 2026, roadmap 30). What belongs in here: docs/DISTRICTS.md; the land under it: docs/OPEN-WORLD.md, The airport.
//   terminal.js  Terminal 1, garages, tower, square · stands.js  where aircraft stand · field.js + fielddata.js  runways, lamps, lines, aircraft that stand, land and take off
//   hall.js  the check-in hall · station.js  the six tracks below · board.js  departures · live.js  what you can do · stories.js  scenes, Herr Sobek, words. The trains: src/walk/Airport.js
import { MARKS } from './terminal.js';
import { FIELD } from './field.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'ber', name: 'Flughafen BER', x: 6300, z: 17400, r: 3300, skip: [], marks: [...MARKS, FIELD], create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
