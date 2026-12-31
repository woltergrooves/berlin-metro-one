// Berlin Life — bergmannstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// eng: smooth old front, closer axes · mezz: low windows under the eaves · creme: cream clinker · glatt, glattrund: the two houses with copper roofs · gzfen, gzband: health centre · paar, eighties: post-war · schmal, strich: number 14 · schule, hoffmann, hoffuss, klinkerhaus: brick · weiss71: the long white block
const G = '#2a2d2c', W = '#efece2';
const STYLES = {
  eng: { bay: 2.2, st: 3.6, w: [1.1, 1.95, 0.8, 2], d: 0.2, look: 'plaster', trim: 0.4, bar: 0.68, frame: '#e4e0d5', glass: G, lit: 0.4, shine: 0.12 }, mezz: { bay: 2.2, st: 2.4, w: [0.85, 0.95, 0.75, 2], d: 0.2, look: 'plaster', frame: W, glass: G, lit: 0.36 }, creme: { bay: 2.45, st: 4.25, w: [1.2, 2.3, 0.85, 2], d: 0.28, look: 'brick', trim: 0.7, bar: 0.68, frame: W, glass: G, lit: 0.4 },
  glatt: { bay: 2.5, st: 3.7, w: [1.35, 1.75, 0.9, 2], d: 0.24, look: 'plaster', frame: '#f0eee8', glass: G, lit: 0.4 }, glattrund: { bay: 3.08, st: 3.7, w: [1.35, 2, 0.9, 2], d: 0.24, look: 'plaster', arch: 1, frame: '#f0eee8', glass: G, lit: 0.4 },
  gzfen: { bay: 2.85, st: 3.5, w: [1.95, 1.45, 1, 2], d: 0.16, look: 'panel', frame: '#5e6466', glass: '#26323a', lit: 0.5, shine: 0.3 }, gzband: { bay: 2.2, st: 3.5, w: [2.14, 1.85, 0.95, 2], d: 0.3, look: 'panel', frame: '#5e6466', glass: '#26323a', lit: 0.55, shine: 0.35 },
  bogen: { bay: 1.47, st: 2.35, w: [1.1, 2.15, 0.1, 1], fit: 1, d: 0.08, look: 'panel', frame: '#5e6466', glass: '#26323a', lit: 0.55, shine: 0.4 }, paar: { bay: 3.5, st: 3.4, w: [2.1, 1.3, 1, 2], post: 0.16, d: 0.14, look: 'plaster', frame: W, glass: G, lit: 0.4 }, eighties: { bay: 2.4, st: 3, w: [1.35, 1.45, 0.85, 2], d: 0.14, look: 'plaster', frame: '#d9c78f', glass: G, lit: 0.4 },
  schmal: { bay: 1.5, st: 2.9, w: [0.62, 1.35, 0.85, 1], d: 0.18, look: 'plaster', frame: '#e8e7e0', glass: G, lit: 0.4 }, strich: { bay: 0.85, st: 2.9, w: [0.5, 2.72, 0.1, 1], d: 0.2, look: 'plaster', bar: 0.5, frame: '#dfe2de', glass: '#26302f', lit: 0.5, shine: 0.25 },
  schule: { bay: 3, st: 4.8, w: [1.45, 2.5, 1, 2], d: 0.34, look: 'brick', arch: 0.3, trim: 0.5, bar: 0.68, frame: '#e6e0d0', glass: G, lit: 0.3 }, hoffmann: { bay: 3.9, st: 4.2, w: [2.5, 2.1, 0.95, 3], post: 0.13, d: 0.2, look: 'brick', trim: 1, bar: 0.62, frame: '#f0ede4', glass: G, lit: 0.3 }, hoffuss: { bay: 3.9, st: 4.6, w: [1.5, 1.9, 1.7, 2], d: 0.4, look: 'rust', bar: 0.6, frame: '#f0ede4', glass: G, lit: 0.3 },
  klinkerhaus: { bay: 2.5, st: 4.2, w: [1.15, 2, 0.9, 2], d: 0.28, look: 'brick', arch: 0.3, bar: 0.66, frame: W, glass: G, lit: 0.36 }, weiss71: { bay: 2.1, st: 3.75, w: [1.15, 2.15, 0.75, 2], d: 0.22, look: 'plaster', bar: 0.66, frame: '#f2f2ee', glass: G, lit: 0.45 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Bergmannstraße', LOOK, EXTRA, SIGHTS, PLATES });
