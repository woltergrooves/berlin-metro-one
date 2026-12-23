// Berlin Life — district Gesundbrunnen and Schönholz. What belongs in here: docs/DISTRICTS.md.
//   ufer.js  Uferhallen, Uferstudios, the chimney · town.js  Amtsgericht Wedding, St. Paul, Stephanuskirche, Siedlung Schillerpark · bad.js  Bibliothek am Luisenbad, Swinemünder Brücke,
//   children's farm · hall.js + art.js  open studios: stand model, turn the machine, carry the big canvas · tanz.js  the rehearsal · lesen.js  the reading room · live.js  everything you
//   can do outside · stories.js  scenes, people with a name, words · skips.js  survey blocks that go · lib.js  walls, windows, brick · snd.js
// The Bösebrücke, the board and the stone at Bornholmer Straße belong to prenzlauerberg, the flak tower to wedding, the Schönholzer Heide to maerkisches.
import { UFER_MARKS } from './ufer.js';
import { TOWN_MARKS } from './town.js';
import { BAD_MARKS } from './bad.js';
import { SKIP } from './skips.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'gesundbrunnen', name: 'Gesundbrunnen and Schönholz', x: -1700, z: -4900, r: 1900, skip: SKIP, marks: [...UFER_MARKS, ...TOWN_MARKS, ...BAD_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
