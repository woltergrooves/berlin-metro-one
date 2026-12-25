// Berlin Life — friedrichstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js), and the fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
/** frame: wide concrete frames · pier: stone piers of 1910 with broad windows · duo, arch4: arches over two and four storeys · tower: Handelszentrum · fins: Spreedreieck · clink: dark clinker · slits: narrow and wide · panel: flats of 1965 · gate: small square windows · slim, bow: windows of round bays */
const styles = {
  frame: { bay: 5, st: 3.6, w: [4.2, 2.35, 0.7, 4], d: 0.5, look: 'panel', frame: '#3b4042', glass: '#2a363b', lit: 0.45 }, pier: { bay: 4, st: 3.7, w: [2.7, 2.6, 0.7, 3], d: 0.42, bar: 0.66, frame: '#4a4d44', glass: '#29363a' },
  duo: { bay: 4.1, st: 7.4, w: [2.9, 6.3, 0.4, 3], d: 0.55, arch: 1, bar: 0.5, frame: '#4f6358', glass: '#2c4440', lit: 0.45 }, arch4: { bay: 4.4, st: 15, w: [3.1, 13.6, 0.5, 4], d: 0.6, arch: 1, bar: 0.33, frame: '#575048', glass: '#2a3134', lit: 0.4 },
  tower: { bay: 1.7, st: 3.6, w: [1.4, 1.95, 0.95, 1], d: 0.35, look: 'plaster', frame: '#40332f', glass: '#292726', lit: 0.4 }, fins: { bay: 1.35, st: 3.9, w: [1.08, 2.25, 1.15, 1], d: 0.12, look: 'plaster', frame: '#6d6f6c', glass: '#243035', lit: 0.5, shine: 0.5 },
  clink: { bay: 2.7, st: 3.2, w: [1.5, 2.3, 0.25, 2], d: 0.22, look: 'brick', frame: '#e9e7e0' }, slits: { bay: 3.1, st: 4.4, w: [1.5, 3.4, 0.5, 2], d: 0.35, look: 'plaster', frame: '#5d5a50' }, panel: { bay: 3, st: 2.8, w: [1.7, 1.45, 0.95, 2], d: 0.14, look: 'panel', frame: '#eeeae0' }, gate: { bay: 2.2, st: 2.9, w: [1.15, 1.15, 0.95, 1], d: 0.25, look: 'plaster', frame: '#efece3' },
  slim: { bay: 1.1, st: 3.6, w: [0.78, 2, 0.75, 1], d: 0.16, bar: 0.66, frame: '#5a5449' }, bow: { bay: 1.8, st: 4.4, w: [1.32, 2.7, 0.8, 1], d: 0.25, bar: 0.66, frame: '#4a4d44' },
  green: { bay: 2.8, st: 3.6, w: [2.76, 2.0, 0.85, 2], d: 0.16, look: 'panel', frame: '#6f8a82', glass: '#34574f', lit: 0.5, shine: 0.5 },
};
export const ST = street(DATA, { styles });
export const { groups, named, plates, sight } = ST.marks({ name: 'Friedrichstraße', LOOK, EXTRA, SIGHTS, PLATES });
