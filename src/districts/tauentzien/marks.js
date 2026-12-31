// Berlin Life — tauentzien/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has: cells (18A), tiles16 (16), sash17 (17), blue (18), bronze (15), pair (14), alu and corner (7B/C), dark7 and slits (7A), wood (7), brass (6), shutter (5), lamel (2/3), cream (1),
// amber (8), fold (19), band20, band1 and shop1 (20, the last two for its round corner), step (the stepped house of the Europa-Center), upstairs (a shop window on the first floor).
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
const G = { look: 'plaster', lit: 0.48, shine: 0.5 }, STYLES = {
  upstairs: { ...G, bay: 4, st: 4, w: [3.85, 3.3, 0.35, 2], d: 0.12, frame: '#3a3d3e', glass: '#2f3d44', lit: 0.8 },
  cells: { ...G, bay: 2, st: 3.47, w: [1.62, 3, 0.24, 1], d: 0.42, bar: 0.34, frame: '#4d5557', glass: '#28333a' },
  tiles16: { ...G, bay: 2.15, st: 3.6, w: [1.3, 1.6, 0.95, 1], d: 0.16, frame: '#e9e5d8', glass: '#29343a', shine: 0.3 },
  sash17: { ...G, bay: 3.1, st: 3.7, w: [2.05, 2.15, 0.75, 3], d: 0.3, trim: 0.4, frame: '#4b5a55', glass: '#2a363b' },
  blue: { ...G, bay: 1.6, st: 3.75, w: [1.56, 3.6, 0.1, 1], d: 0.04, frame: '#4a6272', glass: '#2c4354', shine: 0.75 },
  bronze: { ...G, bay: 4.4, st: 4.35, w: [3.7, 3.85, 0.3, 4], d: 0.45, frame: '#23272a', glass: '#2d3c42' },
  pair: { ...G, bay: 2.5, st: 3.65, w: [1.95, 2.15, 0.8, 1], d: 0.35, look: 'panel', frame: '#3c4144', glass: '#263138' },
  alu: { ...G, bay: 1.95, st: 3.35, w: [1.91, 1.5, 0.95, 1], d: 0.1, look: 'panel', frame: '#6f7c80', glass: '#2c3a41' },
  corner: { ...G, bay: 1.75, st: 3.35, w: [1.66, 3.05, 0.2, 1], d: 0.06, frame: '#87949a', glass: '#354a53' },
  dark7: { ...G, bay: 3.7, st: 3.5, w: [3.3, 1.9, 0.85, 4], d: 0.2, frame: '#e8eaea', glass: '#2c383d' }, slits: { ...G, bay: 1.85, st: 3.2, w: [0.95, 1.75, 0.75, 1], d: 0.3, frame: '#e8eaea' },
  wood: { ...G, bay: 1.4, st: 4.2, w: [1.36, 1.95, 1.15, 1], d: 0.3, frame: '#7c4c30', glass: '#2b3236' },
  brass: { ...G, bay: 2.7, st: 3.6, w: [2.62, 1.85, 1.2, 3], d: 0.1, look: 'panel', frame: '#a59d82', glass: '#2d3a3d' },
  shutter: { ...G, bay: 2.1, st: 3.66, w: [1.62, 2.45, 0.5, 1], d: 0.4, frame: '#40403e', glass: '#28333a' },
  lamel: { ...G, bay: 1.95, st: 3.6, w: [0.98, 2.35, 0.55, 1], d: 0.3, frame: '#565d60', glass: '#27323a' },
  cream: { ...G, bay: 2.35, st: 3.68, w: [2.29, 1.5, 1.2, 2], d: 0.12, frame: '#e8e6de', glass: '#2c373d' },
  amber: { ...G, bay: 2.7, st: 3.66, w: [2.66, 1.5, 1.1, 2], d: 0.12, look: 'seam', frame: '#cfd3d2', glass: '#2c3a40' },
  fold: { ...G, bay: 1.4, st: 4.9, w: [1.36, 4.78, 0.06, 1], d: 0.05, frame: '#7d8c88', glass: '#56615f', shine: 0.75 },
  band20: { ...G, bay: 3, st: 4, w: [2.95, 1.7, 1.1, 2], d: 0.12, frame: '#d8dcdc', glass: '#35505c' },
  shop1: { ...G, bay: 1.9, st: 4.8, w: [1.45, 3.9, 0.3, 1], d: 0.4, shop: 1, lit: 0.95, bar: 0.8, frame: '#2d2b28' }, band1: { ...G, bay: 1.9, st: 4, w: [1.5, 1.7, 1.1, 1], d: 0.12, frame: '#d8dcdc', glass: '#35505c' },
  step: { ...G, bay: 1.7, st: 4, w: [1.4, 3.15, 0.4, 1], d: 0.3, look: 'panel', frame: '#22262a', glass: '#2b3940' },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Tauentzienstraße', LOOK, EXTRA, SIGHTS, PLATES });
