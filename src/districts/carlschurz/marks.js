// Berlin Life — carlschurz/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
const STYLES = {
  school: { bay: 3.3, st: 5.8, w: [1.5, 2.9, 1.2, 2], d: 0.32, look: 'plaster', trim: 1, bar: 0.66, frame: '#ece8dc', lit: 0.46 }, attic: { bay: 3.1, st: 3.1, w: [1.1, 1.25, 0.9, 2], d: 0.18, look: 'plaster', trim: 0.4, frame: '#ece8dc', lit: 0.38 },
  police: { bay: 3, st: 4, w: [1.35, 2.1, 0.9, 2], d: 0.28, look: 'plaster', trim: 1, bar: 0.66, frame: '#ded9cc', lit: 0.46 }, clinker: { bay: 2.3, st: 3, w: [1.25, 1.65, 0.8, 2], d: 0.16, look: 'brick', bar: 0.66, frame: '#ece8dc', glass: '#2a2d2c' }, pairs: { bay: 3.3, st: 3.1, w: [2.3, 1.7, 0.8, 2], d: 0.16, look: 'plaster', post: 0.1, frame: '#ece8dc', lit: 0.38 },
  slotted: { bay: 2, st: 3, w: [0.95, 1.95, 0.6, 1], d: 0.35, look: 'panel', frame: '#e8e8e2', lit: 0.46 }, yellow: { bay: 4.6, st: 4.2, w: [3.9, 1.75, 1.6, 3], d: 0.2, look: 'plaster', frame: '#e9e8e0', lit: 0.4 },
  post: { bay: 2.85, st: 3.9, w: [1.4, 2.35, 0.8, 2], d: 0.32, look: 'brick', trim: 1, bar: 0.66, frame: '#ece6d4', lit: 0.46 }, slits: { bay: 2.6, st: 4.9, w: [0.62, 2.5, 1.2, 1], d: 0.4, look: 'panel', frame: '#2a2c2c', glass: '#26313a', lit: 0.5 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Carl-Schurz-Straße', LOOK, EXTRA, SIGHTS, PLATES });
