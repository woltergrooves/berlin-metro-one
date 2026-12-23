// Berlin Life — district Checkpoint Charlie and Topographie des Terrors, inside Mitte. What belongs in here: docs/DISTRICTS.md.
//   charlie.js  guard hut, big sign, line of the Wall, empty corner · houses.js  the east side of Friedrichstraße with the Mauermuseum · live.js  what you can read and look at · lib.js  tools
import { CHARLIE } from './charlie.js';
import { HOUSES, HOUSE_SKIP } from './houses.js';
import { create, HERE } from './live.js';

// Passers-by say this at the crossing only, never at the Topographie: `only` is asked for the name of the district and answers with the place.
const at = { only: { includes: () => Math.hypot(HERE.x + 1244, HERE.z - 1304) < 130 } };
const lines = [['The hut is a copy. The queue in front of it is original.', at], ['We crossed at Checkpoint Charlie. On green, with an ice cream.', at], ['I live behind that sign. I must be in four thousand holiday albums.', at], ['No, please, not in the real passport. Buy a postcard and have that stamped.', at], ['He asked me where the border was. I said: you are standing on it, and there is a bus coming.', at]];

export default { id: 'checkpoint', name: 'Checkpoint Charlie and Topographie', x: -1470, z: 1360, r: 380, skip: [...HOUSE_SKIP], marks: [CHARLIE, HOUSES], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines, items: [] };
