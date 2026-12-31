// Berlin Life — breitespandau/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
const STYLES = {
  slate: { bay: 2.35, st: 3.1, w: [1.05, 1.5, 0.75, 2], d: 0.12, look: 'tile', trim: 1, frame: '#ece8dc', glass: '#2a2d2c', lit: 0.36 }, granary: { bay: 2.1, st: 3.4, w: [0.85, 1.15, 1.2, 1], d: 0.25, look: 'plaster', frame: '#5a5f60', lit: 0.4 }, pairs: { bay: 3.1, st: 3.5, w: [2.2, 1.7, 0.85, 2], d: 0.16, look: 'plaster', post: 0.1, frame: '#ece8dc', lit: 0.38 },
  fours: { bay: 5.2, st: 5.8, w: [4.2, 1.75, 1.5, 4], d: 0.2, look: 'plaster', frame: '#6a6f70', lit: 0.5 }, twos: { bay: 3, st: 4.4, w: [1.9, 1.75, 1.1, 2], d: 0.2, look: 'plaster', post: 0.12, frame: '#ecebe5', lit: 0.48 },
  fifty: { bay: 2.2, st: 5.4, w: [1.7, 2.2, 1.4, 2], d: 0.2, look: 'plaster', frame: '#ecebe5', lit: 0.48 }, store28: { bay: 2.1, st: 5, w: [1.15, 2.9, 0.9, 2], d: 0.45, look: 'ashlar', bar: 0.66, frame: '#e6e3da', lit: 0.46 },
  fiftysq: { bay: 2.1, st: 3.8, w: [1.35, 1.7, 1.0, 1], d: 0.25, look: 'plaster', trim: 1, frame: '#ecebe5', lit: 0.46 }, panels: { bay: 3.2, st: 4.2, w: [2.8, 1.8, 1.5, 3], d: 0.12, look: 'plaster', frame: '#f0efe9', lit: 0.4 },
  decks: { bay: 5, st: 3, w: [4.9, 1.7, 1.1, 1], d: 1.2, look: 'panel', frame: '#8a8a84', glass: '#1c1e20', lit: 0.5 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Breite Straße', LOOK, EXTRA, SIGHTS, PLATES });
