// Berlin Life — district Hakenfelde and Tegeler See. What belongs in here: docs/DISTRICTS.md.
//   faehre.js  the car ferry, its landings, its cars · ride.js  crossing, Kalle's mate, kayak · insel.js  piers, islands, launch, sails · haeuser.js  summer houses of Valentinswerder · dorf.js  Heiligensee · wald.js  boar, forest walk,
//   Bürgerablage, Fichtewiese, border tower · rooms.js  church and smithy · live.js  everything you can do · stories.js  scenes, people, words · lib.js  tools, sounds
import { LANDINGS } from './faehre.js';
import { ISLES } from './insel.js';
import { SUMMER, SUMMER_SKIP } from './haeuser.js';
import { DORF, DORF_SKIP } from './dorf.js';
import { WALD, WALD_SKIP } from './wald.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'hakenfelde', name: 'Hakenfelde and Tegeler See', x: -13000, z: -7500, r: 2800, skip: [...DORF_SKIP, ...SUMMER_SKIP, ...WALD_SKIP], marks: [...LANDINGS, ...ISLES, ...DORF, ...WALD, SUMMER], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
