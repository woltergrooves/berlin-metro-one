// Berlin Life — district Rahnsdorf and Müggelheim, the far south-east. What belongs in here: docs/DISTRICTS.md.
//   venedig.js  Neu-Venedig: gardens, signs, bridges, canoe hire · paddle.js  the canoe trip, ducks, big boats · data.js  canals, bridges, banks · ferry.js  the rowing ferry F24 · tram.js  line 87
//   dorf.js  the two village churches, the shore of the fishermen, the settlers' house · strand.js  roof, test window and beach of the Strandbad, the dune · rooms.js  parlour and church · live.js  everything you can do · stories.js  scenes, people, words · lib.js  tools, sounds
import { NEUVENEDIG, VERLEIH } from './venedig.js';
import { FERRY } from './ferry.js';
import { HALT } from './tram.js';
import { DORF, DORF_SKIP } from './dorf.js';
import { BAU, DUENE } from './strand.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'rahnsdorf', name: 'Rahnsdorf and Müggelheim', x: 19000, z: 10600, r: 3500, skip: DORF_SKIP, marks: [NEUVENEDIG, VERLEIH, FERRY, HALT, ...DORF, BAU, DUENE], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
