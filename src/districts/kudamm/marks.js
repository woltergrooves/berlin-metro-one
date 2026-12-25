// Berlin Life — kudamm/marks: the houses as buildings of the game, made by the common builder (../street.js). Own styles: fins (Ku'damm-Eck), ribs (no. 67), keys (no. 33), comb (honeycomb by the church), arcs (arches of two
// storeys, no. 237), hall (shops two storeys high).
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA, bend, over } from './extras.js';
import { PLATES } from './stories.js';
export const ST = street(DATA, { styles: {
  fins: { bay: 1.15, st: 3.9, w: [0.84, 3.7, 0.1, 1], d: 0.6, look: 'plaster', frame: '#2b2725', glass: '#33414a', lit: 0.45, shine: 0.5 }, ribs: { bay: 1, st: 2.9, w: [0.42, 2.86, 0.02, 1], d: 0.6, look: 'plaster', frame: '#35332f' },
  keys: { bay: 2.3, st: 3.3, w: [1.24, 3.26, 0.02, 1], d: 0.14, look: 'plaster', bar: 0.36, frame: '#202326', glass: '#41525b', shine: 0.5 }, comb: { bay: 1.25, st: 1.25, w: [0.98, 0.98, 0.13, 1], d: 0.3, look: 'panel', frame: '#7b8082', glass: '#2c3f6a', lit: 0.85 },
  arcs: { bay: 4.7, st: 12.4, w: [3.2, 11, 0.3, 3], d: 0.9, arch: 1, look: 'ashlar', bar: 0.45, frame: '#33302b', glass: '#33424b', lit: 0.8 }, hall: { bay: 4.4, st: 8.4, w: [3.4, 7.3, 0.35, 2], d: 0.5, look: 'ashlar', shop: 1, bar: 0.46, frame: '#8a6c40', lit: 0.92 } } });
export const { groups, named, plates, sight } = ST.marks({ name: 'Kurfürstendamm', LOOK, SIGHTS, PLATES, EXTRA: Object.fromEntries(ST.IDS.map(id => [id, c => { over(c); bend(c, ST.style); EXTRA[id]?.(c); }])) });
