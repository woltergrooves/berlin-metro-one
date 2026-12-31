// Berlin Life — gruenstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// altbau: smooth plaster with sashes, the common front of the old town · ziegel: brick with white sashes · loch: after 1990 · gelb, gelbglas: the yellow frames of 18 · turmglas, schmal: narrow windows of corner towers
const STYLES = { altbau: { bay: 2.4, st: 3.6, w: [1.12, 1.95, 0.8, 2], d: 0.2, look: 'plaster', trim: 0.4, bar: 0.68, frame: '#ece8dd', glass: '#2a2d2c', lit: 0.38, shine: 0.12 }, ziegel: { bay: 2.15, st: 4, w: [1.12, 2.15, 0.8, 2], d: 0.26, look: 'brick', bar: 0.68, frame: '#f1efe8', glass: '#2a2d2c', lit: 0.38, shine: 0.12 }, loch: { bay: 2.4, st: 3, w: [1.1, 1.75, 0.75, 1], d: 0.18, look: 'plaster', frame: '#4a4f52', glass: '#2a3338', lit: 0.4, shine: 0.2 },
  gelb: { bay: 3.9, st: 3.45, w: [2.5, 1.45, 0.95, 4], d: 0.2, look: 'plaster', frame: '#d8a92e', glass: '#3a3a30', lit: 0.45 }, gelbglas: { bay: 1.15, st: 3.45, w: [1.02, 2.55, 0.5, 1], d: 0.08, look: 'plaster', frame: '#d8a92e', glass: '#55502f', lit: 0.5, shine: 0.4, bar: 0.4 }, turmglas: { bay: 1.7, st: 3, w: [1.05, 2.1, 0.5, 2], d: 0.16, look: 'plaster', frame: '#5b6468', glass: '#2e3d45', lit: 0.45 }, schmal: { bay: 1.2, st: 4, w: [0.74, 2.1, 0.8, 1], d: 0.18, look: 'plaster', bar: 0.68, frame: '#f1efe8', glass: '#2a2d2c', lit: 0.4 } };
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Grünstraße', LOOK, EXTRA, SIGHTS, PLATES });
