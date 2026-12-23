// Berlin Life — district Kreuzberg. What belongs in here: docs/DISTRICTS.md. Buildings: zentrum, churches, museum, markthalle · ground: places · rooms: spaeti,
// markthalle · what you can do: life · people, scenes and words: people · walls along surveyed lines: edge.
import { ZENTRUM, SKIP as Z0 } from './zentrum.js';
import { EMMAUS, THOMAS, BETHANIEN, MEVLANA, SKIP as Z1 } from './churches.js';
import { LIBESKIND, TEMPODROM, SKIP as Z2 } from './museum.js';
import { MARKTHALLE, ITEMS } from './markthalle.js';
import { KOTTI, GOERLI, BRIDGE } from './places.js';
import { create } from './life.js';
import { scenes, queued, regulars, lines, kiez, sight, things } from './people.js';

export default {
  id: 'kreuzberg', name: 'Kreuzberg', x: 610, z: 2283, r: 2600, skip: [...Z0, ...Z1, ...Z2], marks: [ZENTRUM, KOTTI, EMMAUS, THOMAS, BETHANIEN, MEVLANA, LIBESKIND, TEMPODROM, MARKTHALLE, GOERLI, BRIDGE],
  create, scenes, queued, regulars, kiez, sight, lines, items: [...ITEMS, ...things],
};
