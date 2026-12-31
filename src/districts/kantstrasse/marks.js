// Berlin Life — kantstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// klinkband: brick with rows of white windows · balkband: galleries with a pale front, storey over storey · saege, platte: post-war blocks · raster13, raster14: offices with close windows · stahl: dark panels and upright glass · fenster, fensterD: the tower of the Kantdreieck · schmal: upright slits · band58: 1958, windows from pier to pier
const W = '#eceae3', STYLES = {
  klinkband: { bay: 3, st: 3.2, w: [2.55, 1.55, 0.95, 3], d: 0.16, look: 'brick', frame: W, glass: '#2a2f31', lit: 0.4 }, balkband: { bay: 3.4, st: 3.2, w: [3.34, 1.75, 1.05, 3], d: 1.1, look: 'plaster', frame: '#d5d6d4', glass: '#2a3034', lit: 0.4 },
  saege: { bay: 3, st: 2.85, w: [1.5, 1.45, 0.85, 2], d: 0.16, look: 'plaster', frame: '#ddd9cf', glass: '#2b3032', lit: 0.4 }, platte: { bay: 2.9, st: 3, w: [1.75, 1.45, 0.9, 2], d: 0.14, look: 'panel', frame: W, glass: '#2b3236', lit: 0.4 },
  raster13: { bay: 1.95, st: 3.6, w: [1.4, 1.95, 0.85, 1], d: 0.3, look: 'panel', frame: '#5b6062', glass: '#2b383e', lit: 0.5 }, raster14: { bay: 2.6, st: 3.1, w: [1.65, 1.5, 0.9, 2], d: 0.16, look: 'plaster', frame: W, glass: '#2b3236', lit: 0.4 },
  stahl: { bay: 3.2, st: 4.1, w: [1.75, 3.35, 0.4, 3], d: 0.22, look: 'panel', bar: 0.3, frame: '#c3c8c9', glass: '#33454b', lit: 0.5, shine: 0.45 }, fenster: { bay: 2.57, st: 3.5, w: [1.5, 1.5, 1, 1], d: 0.25, look: 'panel', frame: '#8d979d', glass: '#33464f', lit: 0.5 }, fensterD: { bay: 2.57, st: 3.5, w: [1.5, 1.5, 1, 1], d: 0.25, look: 'panel', frame: '#3f474d', glass: '#28343b', lit: 0.5 },
  schmal: { bay: 2, st: 2.85, w: [0.95, 2.2, 0.35, 1], d: 0.24, look: 'panel', frame: '#8a744a', glass: '#2d3334', lit: 0.4 }, band58: { bay: 3.3, st: 3.4, w: [3.2, 1.75, 0.95, 4], d: 0.55, look: 'panel', frame: '#e9e7e0', glass: '#2a3135', lit: 0.4 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Kantstraße', LOOK, EXTRA, SIGHTS, PLATES, wear: 0.2 });
