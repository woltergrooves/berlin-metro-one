// Berlin Life — karlmarx/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// court2: the plaster fronts of the courthouse · kalle, slits: the white grid of the old department store and the narrow openings over it · gold, ribs: the bays and closed walls of the old C&A
const STYLES = {
  kapelle: { bay: 3.4, st: 10.8, w: [1.45, 5.4, 2.3, 2], d: 0.4, look: 'plaster', arch: 1, trim: 1, bar: 0.6, frame: '#5a463a', glass: '#2a2f33', lit: 0.1 }, court2: { bay: 3.4, st: 4.4, w: [1.9, 2.5, 0.95, 2], d: 0.34, look: 'plaster', trim: 1, bar: 0.66, frame: '#efe6cf', glass: '#2a2d2c' }, kalle: { bay: 3.9, st: 3.75, w: [3.05, 3.15, 0.3, 2], d: 0.9, look: 'plaster', frame: '#3a3f42', glass: '#2c3a40', lit: 0.5 }, slits: { bay: 1.35, st: 6.9, w: [0.66, 5, 0.8, 1], d: 0.6, look: 'plaster', frame: '#3a3f42', glass: '#2c3a40', lit: 0.35 },
  gold: { bay: 1.3, st: 3.4, w: [1.2, 3.2, 0.1, 1], d: 0.06, look: 'plaster', frame: '#8f8052', glass: '#4b4531', lit: 0.2, shine: 0.6 }, ribs: { bay: 0.95, st: 14, w: [0.3, 12.8, 0.4, 1], d: 0.3, look: 'plaster', frame: '#8a6a40', glass: '#6d5230', lit: 0, shine: 0 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Karl-Marx-Straße', LOOK, EXTRA, SIGHTS, PLATES });
