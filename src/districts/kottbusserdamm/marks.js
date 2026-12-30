// Berlin Life — kottbusserdamm/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA, own } from './extras.js';
import { PLATES } from './stories.js';
// klink…: brick after 1980 · putz80, quer, quer2, twin, drei: plaster and concrete after the war · strip, strip2, nase: the narrow pieces of bays and round corners · taut…: Bruno Taut's front, no. 2 and 3 · kauf, kauftop: the store of 1907 · quadrat: the store of the 1950s · loggia: a hole in the wall with a room behind it
const W = '#eeece6', P = { look: 'plaster', frame: W, glass: '#28323a', shine: 0.15, lit: 0.36 };
const STYLES = {
  klinker: { bay: 3.6, st: 2.75, w: [1.6, 1.3, 0.85, 2], d: 0.12, ...P, look: 'brick' }, klinktall: { bay: 1.5, st: 2.8, w: [0.95, 1.95, 0.45, 1], d: 0.2, ...P, look: 'brick' }, klinkband: { bay: 4.2, st: 2.95, w: [2.7, 1.5, 0.9, 3], d: 0.15, ...P, look: 'brick' }, tallwin: { bay: 1.45, st: 2.9, w: [0.92, 1.95, 0.5, 1], d: 0.2, ...P },
  putz80: { bay: 2.6, st: 2.85, w: [1.4, 1.35, 0.85, 2], d: 0.14, ...P }, twin: { bay: 2.1, st: 2.87, w: [1.5, 1.35, 0.85, 1], d: 0.1, ...P }, quer: { bay: 3.6, st: 3.1, w: [2.4, 1.45, 0.95, 3], d: 0.16, ...P }, quer2: { bay: 2.9, st: 3.15, w: [1.6, 1.3, 0.95, 2], d: 0.14, ...P }, drei: { bay: 3.95, st: 2.8, w: [2.5, 1.35, 0.9, 3], d: 0.1, ...P },
  strip: { bay: 1, st: 2.8, w: [0.56, 2.1, 0.4, 1], d: 0.12, ...P }, strip2: { bay: 1.9, st: 2.86, w: [1, 1.45, 0.85, 1], d: 0.12, ...P }, nase: { bay: 0.85, st: 2.84, w: [0.44, 1.4, 0.95, 1], d: 0.14, ...P }, nase0: { bay: 0.85, st: 4, w: [0.44, 2.9, 0.5, 1], d: 0.14, ...P, lit: 0.8 }, attic: { bay: 2.5, st: 3.4, w: [0.7, 1, 1.3, 1], d: 0.1, ...P },
  erk90: { bay: 1.3, st: 4.5, w: [0.92, 2.1, 0.95, 2], d: 0.16, bar: 0.66, ...P }, laden: { bay: 1.9, st: 4.2, w: [1.35, 3.1, 0.35, 1], d: 0.35, shop: 1, lit: 0.9, bar: 0.8, frame: '#2d2b28' },
  tautmezz: { bay: 2.05, st: 3.24, w: [0.75, 1.5, 0.75, 1], d: 0.3, arch: 1, look: 'plaster', frame: '#d9d4c6', glass: '#2a2d2c', lit: 0.4 }, tautarch: { bay: 4, st: 3.42, w: [1.75, 2, 0.65, 3], d: 0.2, bar: 0.6, look: 'plaster', frame: '#f3f0e8', glass: '#2a2d2c', lit: 0.4 }, tautbay: { bay: 1, st: 3.42, w: [0.62, 1.95, 0.7, 1], d: 0.12, bar: 0.6, look: 'plaster', frame: '#f3f0e8', glass: '#2a2d2c', lit: 0.4 },
  loggia: { bay: 3, st: 3.4, w: [2.35, 2.55, 0.12, 2], d: 0.95, look: 'plaster', frame: '#6f6a62', glass: '#20262a', lit: 0.4, bar: 0.7 }, kauf: { bay: 6.5, st: 4.15, w: [5.5, 2.75, 0.75, 4], d: 0.4, look: 'plaster', frame: '#4a4c4d', glass: '#262d31', lit: 0.45, bar: 0.72 }, kauftop: { bay: 1.3, st: 4.15, w: [0.8, 2.5, 0.7, 1], d: 0.4, look: 'plaster', frame: '#4a4c4d', glass: '#262d31', lit: 0.4 },
  fabrik: { bay: 3.2, st: 4.4, w: [2.35, 2.3, 0.9, 3], d: 0.24, bar: 0.66, look: 'plaster', frame: '#f0ede4', glass: '#2a2e2f', lit: 0.4 }, quadrat: { bay: 1.7, st: 5.8, w: [1.05, 1.3, 2.4, 1], d: 0.25, ...P }, quadrat2: { bay: 1.9, st: 3.65, w: [1.15, 1.35, 1.1, 1], d: 0.25, ...P },
  karstadt: { bay: 2.35, st: 3, w: [1.35, 1.6, 0.75, 2], d: 0.35, look: 'ashlar', frame: '#5a5d5e', glass: '#2b3438', lit: 0.4 }, haut: { bay: 2, st: 3, w: [1.94, 2.9, 0.05, 1], d: 0.05, look: 'plaster', frame: '#4d5659', glass: '#27343a', lit: 0.35, shine: 0.6 },
};
// the kiosk on the square and the department store at Hermannplatz are built by hand (extras.js)
const AT = { ...DATA.AT }; delete AT.kx_2; delete AT.kx_4;
export const ST = street({ ...DATA, AT }, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Kottbusser Damm', LOOK, EXTRA, SIGHTS, PLATES });
export const extra = own(ST);
