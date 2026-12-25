// Berlin Life — torstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA, door } from './extras.js';
import { PLATES } from './stories.js';
const STYLES = {
  putz: { bay: 2.7, st: 3.4, w: [1.25, 1.8, 0.85, 2], d: 0.2, look: 'plaster', bar: 0.7, frame: '#e8e6df' }, erd: { bay: 2.7, st: 4.2, w: [1.25, 2, 1.15, 2], d: 0.25, look: 'plaster', bar: 0.7, frame: '#dedbd2' },
  laden: { bay: 3.5, st: 4.4, w: [2.6, 3.1, 0.45, 2], d: 0.35, shop: 1, lit: 0.9, bar: 0.78, frame: '#54473a' }, bogenladen: { bay: 3.3, st: 4.4, w: [2.2, 3.5, 0.2, 2], d: 0.45, shop: 1, arch: 1, lit: 0.9, bar: 0.66, frame: '#38404a' },
  band: { bay: 1.9, st: 3.4, w: [1.5, 1.9, 0.85, 1], d: 0.18, look: 'panel', frame: '#8b9290', glass: '#34464b', lit: 0.45 }, schau: { bay: 2, st: 4.2, w: [1.55, 3.1, 0.3, 1], d: 0.25, look: 'panel', shop: 1, lit: 0.9, bar: 0.8, frame: '#4a4f50' },
  mansard: { bay: 3, st: 3, w: [1.15, 1.5, 0.75, 1], d: 0.12, look: 'plaster', frame: '#c9cdcd' }, atelier: { bay: 4.4, st: 3.4, w: [3, 2.4, 0.45, 5], d: 0.1, look: 'plaster', frame: '#8d9294', glass: '#4a565c' },
  schule: { bay: 3.1, st: 3.6, w: [2, 2.1, 0.8, 2], d: 0.3, look: 'brick', bar: 0.66, frame: '#ddd8cc' }, ziegel: { bay: 3.6, st: 3.9, w: [2.9, 1.9, 0.95, 3], d: 0.25, look: 'brick', frame: '#d6d3ca' },
  leihamt: { bay: 2.8, st: 3.6, w: [1.15, 1.45, 1.05, 2], d: 0.45, look: 'brick', frame: '#e0dccf' }, rundbogen: { bay: 2.6, st: 4.6, w: [1.5, 2.8, 0.85, 2], d: 0.35, look: 'brick', arch: 1, trim: 1, bar: 0.62, frame: '#e6dfce' },
  kontor: { bay: 4.8, st: 3.8, w: [3.9, 2.35, 0.8, 3], d: 0.4, frame: '#e2dfd6' }, jonass: { bay: 2.5, st: 3.7, w: [1.55, 2.6, 0.55, 2], d: 0.55, look: 'panel', bar: 0.7, frame: '#4a4d4b' }, granit: { bay: 2.6, st: 3.4, w: [2, 1.95, 0.85, 2], d: 0.4, look: 'panel', frame: '#3a3f42', lit: 0.45 },
  amano: { bay: 2.6, st: 3.2, w: [1.2, 2.55, 0.35, 1], d: 0.12, look: 'panel', frame: '#e8eaeb' }, schlitz: { bay: 4.6, st: 3.4, w: [4.05, 1.55, 1, 3], d: 0.9, look: 'panel', frame: '#2a2c2e' }, bogen: { bay: 3.4, st: 3.6, w: [2.6, 3.2, 0.1, 2], d: 0.35, look: 'plaster', arch: 1, frame: '#3c4144', lit: 0.45 },
};
// the tower of Torstraße 1 is built by hand (extras.js): the survey has it with one tilted lid
const AT = { ...DATA.AT }; delete AT.t1tower;
export const ST = street({ ...DATA, AT }, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Torstraße', LOOK, EXTRA: Object.fromEntries(ST.IDS.map(id => [id, c => { door(c); EXTRA[id]?.(c); }])), SIGHTS, PLATES });
