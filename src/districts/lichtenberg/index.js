// Berlin Life — district Lichtenberg. Buildings: stasi, dx, town, east · rooms: haus1, archive, hall · what you can do: live, flock · words: people.
import { HAUS1, SKIP_HAUS1 } from './stasi.js';
import { DONGXUAN, SKIP_DX } from './dx.js';
import { RATHAUS, PFARRKIRCHE, SKIP_TOWN } from './town.js';
import { SCHLOSS, HERZBERGE, HSH, SOZIALISTEN, SKIP_EAST } from './east.js';
import { HALL_ITEMS } from './hall.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './people.js';

export default {
  id: 'lichtenberg', name: 'Lichtenberg', x: 6100, z: 200, r: 2700, skip: [...SKIP_HAUS1, ...SKIP_DX, ...SKIP_TOWN, ...SKIP_EAST], marks: [HAUS1, DONGXUAN, RATHAUS, PFARRKIRCHE, SCHLOSS, HERZBERGE, HSH, SOZIALISTEN],
  create, scenes, queued, regulars, kiez, sight, lines, items: [...HALL_ITEMS, ['wolle', 'A handful of grey wool', 0, '🐑'], ['meldung', 'Registration certificate, stamped', 0, '📄']],
};
