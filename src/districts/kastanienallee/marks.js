// Berlin Life — kastanienallee/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// drempel: low windows right under the eaves · weiss, tafel, loggia, glasband, hoch, zink: the new buildings in the gaps · rotfeld: red fields between cream frames
const P = { look: 'plaster', bar: 0.68, frame: '#e4e0d5', glass: '#2a2d2c', lit: 0.4, shine: 0.12 }, N = { look: 'plaster', frame: '#3c4042', glass: '#2c383c', lit: 0.45, shine: 0.25 };
const STYLES = { drempel: { ...P, bay: 2.3, st: 2.3, w: [0.95, 1.1, 0.65, 2], d: 0.2 }, rotfeld: { ...P, bay: 2.3, st: 3.6, w: [1.1, 2.1, 0.75, 2], d: 0.28, trim: 1, frame: '#f0ead9' },
  // praterbogen, praterklein: the Prater · dunkelbogen: number 71 · schule: wide windows in pairs (72, 82)
  praterbogen: { ...P, bay: 3.15, st: 5.3, w: [1.6, 3.1, 1.1, 2], d: 0.35, arch: 1, bar: 0.6, frame: '#6a5a45' }, praterklein: { ...P, bay: 3.15, st: 3.7, w: [1.15, 1.35, 1, 2], d: 0.25, frame: '#6a5a45' }, dunkelbogen: { ...P, bay: 3.2, st: 4.25, w: [1.9, 2.7, 0.7, 2], d: 0.42, arch: 1, trim: 1, frame: '#3b2d26' }, schule: { ...P, bay: 2.8, st: 3.5, w: [1.75, 1.75, 0.85, 2], d: 0.2, bar: 0, frame: '#ecebe5' },
  weiss: { ...N, bay: 3.3, st: 3.35, w: [2, 1.9, 0.65, 2], d: 0.4 }, tafel: { ...N, bay: 2.85, st: 3.55, w: [2.35, 2.5, 0.45, 3], d: 0.18, frame: '#44494b' }, loggia: { ...N, bay: 3.1, st: 3.05, w: [2.8, 2.5, 0.2, 3], d: 0.7 }, glasband: { ...N, bay: 1.42, st: 3.35, w: [1.34, 2.25, 0.7, 1], d: 0.12, frame: '#a9bdb4', glass: '#5d8078', shine: 0.45 }, hoch: { ...N, bay: 1.63, st: 3.25, w: [0.95, 2.5, 0.3, 1], d: 0.25 }, zink: { ...N, bay: 3.4, st: 4, w: [2.3, 2.4, 0.6, 2], d: 0.12, frame: '#6f7a80' }, rahmen: { ...N, bay: 4, st: 3.3, w: [3.3, 2.6, 0.2, 3], d: 0.9, glass: '#2a3335' } };
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Kastanienallee', LOOK, EXTRA, SIGHTS, PLATES });
