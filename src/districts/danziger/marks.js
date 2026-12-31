// Berlin Life — danziger/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// luecke: post-war filling · schule, schulfuss, schulbogen: the brick school of 1893 · band, sand: the office house of 62 · raster: loggias in a grid of concrete, streu: windows set at random behind it · platte: GDR block · klein: 1930s · breit: broad windows · bogen: narrow arches · gelb: yellow brick of the gas works · wabe: slits of the hall
const STYLES = {
  luecke: { bay: 3, st: 3.3, w: [1.5, 1.5, 0.9, 2], d: 0.14, look: 'panel', frame: '#e6e4dc', lit: 0.4 }, luecke4: { bay: 1.75, st: 3.3, w: [1.66, 1.5, 0.95, 1], d: 0.12, look: 'plaster', frame: '#e6e4dc', lit: 0.4 },
  schule: { bay: 2.45, st: 5.5, w: [1.3, 3.2, 1, 2], d: 0.3, look: 'brick', trim: 1, bar: 0.66, frame: '#ded6c6', glass: '#2a2d2c', lit: 0.2 }, schulfuss: { bay: 2.45, st: 4.7, w: [1.3, 2.5, 1.2, 2], d: 0.32, look: 'brick', arch: 1, bar: 0.62, frame: '#ded6c6', glass: '#2a2d2c', lit: 0.2 }, schulbogen: { bay: 3.7, st: 5.5, w: [2, 3.5, 0.9, 3], d: 0.35, look: 'brick', arch: 1, bar: 0.6, frame: '#ded6c6', glass: '#2a2d2c', lit: 0.2 },
  band: { bay: 4.6, st: 3.15, w: [4.45, 2, 0.75, 4], d: 0.35, look: 'ashlar', frame: '#3b4246', glass: '#2c3a42', lit: 0.5, shine: 0.3 }, sand: { bay: 2.3, st: 3.15, w: [1.45, 1.7, 0.85, 2], d: 0.28, look: 'ashlar', frame: '#3b4246', glass: '#2c3a42', lit: 0.48 },
  bandrund: { bay: 2.02, st: 3.15, w: [1.66, 2, 0.75, 2], fit: 1, d: 0.2, look: 'ashlar', frame: '#3b4246', glass: '#2c3a42', lit: 0.5, shine: 0.3 }, raster: { bay: 6.4, st: 3.65, w: [5.95, 3.2, 0.12, 4], d: 1.5, look: 'plaster', frame: '#39443f', glass: '#33473f', lit: 0.42, shine: 0.25 }, streu: { bay: 3.2, st: 3.3, w: [2, 1.8, 0.7, 2], d: 0.3, look: 'plaster', frame: '#2c3033', lit: 0.4 },
  platte: { bay: 2.29, st: 3.6, w: [1.25, 1.55, 0.95, 2], d: 0.15, look: 'plaster', frame: '#ebe9e2', lit: 0.4 }, klein: { bay: 2.4, st: 3.36, w: [1.1, 1.45, 0.95, 2], d: 0.18, look: 'plaster', frame: '#ebe7dc', lit: 0.38 }, breit: { bay: 3.7, st: 3.5, w: [2.1, 1.6, 0.9, 3], d: 0.16, look: 'plaster', frame: '#ebe9e2', lit: 0.4 },
  bogen: { bay: 2.1, st: 4.45, w: [0.95, 2.6, 0.85, 1], d: 0.24, look: 'plaster', arch: 1, trim: 1, bar: 0.68, frame: '#4a4038', glass: '#262a2a', lit: 0.36 }, gelb: { bay: 2.5, st: 4.2, w: [1.2, 2.7, 0.95, 2], d: 0.28, look: 'brick', trim: 1, bar: 0.66, frame: '#ded6c6', glass: '#2a2d2c', lit: 0.3 }, wabe: { bay: 3.4, st: 6.8, w: [0.8, 2.4, 1.2, 1], d: 0.3, look: 'brick', frame: '#3a3c3b', lit: 0.45 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Danziger Straße', LOOK, EXTRA, SIGHTS, PLATES });
