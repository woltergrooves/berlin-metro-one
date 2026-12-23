// Berlin Life — district Bergmannkiez and Chamissoplatz, a quarter inside Kreuzberg. What belongs in here: docs/DISTRICTS.md.
//   survey, ring   the houses round Chamissoplatz on their surveyed outlines · haus, party  number six: gateway, yards, stairs, loft, roof, cellar, and the yard party
//   square  urinal and Saturday market · churches  Passionskirche, church on the Südstern, water tower · halls  market hall, barracks, Riehmers Hofgarten, cemeteries
//   rooms  inside hall and church · live  what is awake · stories  people, scenes and words · lib  walls, frames, sounds
import { SKIP_RING } from './survey.js';
import { RINGMARKS, EAST, build } from './ring.js';
import { shell, innards } from './haus.js';
import { ACHTECK, MARKET_ITEMS } from './square.js';
import { PASSION, STERN, WASSERTURM } from './churches.js';
import { HALL, BARRACKS, RIEHMER, GRAVES, SKIPS, ROPEN } from './halls.js';
import { HALL_ITEMS } from './rooms.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default {
  id: 'bergmannkiez', name: 'Bergmannkiez', x: -1000, z: 3050, r: 900, skip: [...SKIP_RING, ...Object.values(SKIPS).flat(), ...ROPEN],
  marks: [...RINGMARKS, { n: 'Chamissoplatz, Ostseite', x: EAST[0], z: EAST[1], yaw: 0, far: 900, near: 1, make: g => { build('E', EAST[0], EAST[1], g); shell(g); } }, { n: 'Chamissoplatz 6', x: EAST[0], z: EAST[1], yaw: 0, far: 95, near: 1, make: innards }, ACHTECK, PASSION, STERN, WASSERTURM, HALL, BARRACKS, RIEHMER, GRAVES],
  create, scenes, queued, regulars, lines, kiez, sight, items: [...MARKET_ITEMS, ...HALL_ITEMS],
};
