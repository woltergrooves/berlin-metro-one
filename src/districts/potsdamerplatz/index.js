// Berlin Life — district Potsdamer Platz, the houses east of Potsdamer Straße. What belongs in here: docs/DISTRICTS.md.
//   towers.js  the towers round the square (outlines.js) · houses.js  Marlene-Dietrich-Platz, Linkstraße, Alte Potsdamer Straße, Park Kolonnaden, Leipziger Platz (data.js) · lib.js  fronts · square.js  paving, line of the Wall
//   Rooms, rides, people and scenes of this square are in `kulturforum` (c_platz.js, view.js, stories.js), where the materials (lib.js) come from as well.
import { TOWERS } from './towers.js';
import { A_HOUSES, A_SIGHT } from './houses.js';
import { A_SQUARE } from './square.js';
import { SKIPS } from './skips.js';

export default { id: 'potsdamerplatz', name: 'Potsdamer Platz', x: -2300, z: 1200, r: 700, skip: SKIPS, marks: [...TOWERS, ...A_HOUSES, ...A_SQUARE], scenes: [], queued: {}, regulars: [], kiez: {}, sight: A_SIGHT, lines: [], items: [] };
