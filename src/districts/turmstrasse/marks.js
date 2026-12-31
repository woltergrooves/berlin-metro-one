// Berlin Life — turmstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
const P = { d: 0.2, look: 'plaster', bar: 0.68, frame: '#e4e0d5', glass: '#2a2d2c', lit: 0.4, shine: 0.12 }, N = { d: 0.16, look: 'plaster', frame: '#eceae3', glass: '#27303a', lit: 0.4, shine: 0.15 }, B = { d: 0.18, look: 'panel', frame: '#6d7476', glass: '#26323a', lit: 0.5, shine: 0.4 };
const STYLES = {
  // old houses with close axes · klein: the low storey under the roof
  eng: { ...P, bay: 2.1, st: 3.6, w: [1.1, 1.95, 0.8, 2] }, klein: { ...P, bay: 2.1, st: 2.9, w: [0.95, 1.05, 0.9, 2], bar: 0 },
  // after the war: paar: two small windows side by side · quer: one wide window · schmal: a small one
  paar: { ...N, bay: 3.6, st: 3.4, w: [2.2, 1.35, 0.9, 2], post: 0.16 }, quer: { ...N, bay: 3.3, st: 3.2, w: [1.95, 1.35, 0.9, 2] }, schmal: { ...N, bay: 2.5, st: 3.2, w: [1.1, 1.3, 0.9, 1] }, reihe: { ...N, bay: 1.4, st: 4, w: [1.12, 1.6, 1.1, 1] },
  // offices with bands of windows: 51 (red), 31, 34, the green copper of 33, the former Hertie, the health office, the doctors at no. 65
  band51: { ...B, bay: 1.6, st: 3.4, w: [1.5, 1.6, 1.25, 1], look: 'plaster', frame: '#eceae4' }, band31: { ...B, bay: 3.6, st: 3.6, w: [3.5, 1.7, 1, 3] }, band34: { ...B, bay: 3, st: 3.6, w: [2.9, 2, 0.8, 3], frame: '#d9dcdc', glass: '#3a474d' },
  kupfer: { ...B, bay: 4.1, st: 3.35, w: [3.35, 1.35, 1.05, 4], d: 0.35, look: 'tile', frame: '#d6dcd9' }, kupferR: { ...B, bay: 2.1, st: 3.35, w: [2.06, 1.35, 1.05, 2], d: 0.2, look: 'tile', frame: '#d6dcd9' },
  kupferE: { ...B, bay: 2, st: 3.35, w: [1.4, 1.35, 1.05, 1], d: 0.12, look: 'tile', frame: '#d6dcd9' },
  hertie: { ...B, bay: 5.18, st: 4.45, w: [5.1, 1.95, 1.05, 4], d: 0.5, frame: '#54595c', glass: '#20272b' }, amt: { ...B, bay: 13.1, st: 4.5, w: [12.1, 1.5, 1.15, 8], d: 0.35, frame: '#7d9aa8', glass: '#27323a' }, arzt: { ...B, bay: 4, st: 3.1, w: [3.4, 1.5, 0.85, 2], d: 0.2, look: 'plaster', frame: '#6a6660' },
  gross32: { ...B, bay: 4, st: 3.65, w: [2.5, 1.9, 0.85, 3], d: 0.4, look: 'plaster', frame: '#38332f' }, quad: { ...N, bay: 4.2, st: 3.35, w: [3.6, 1.7, 0.85, 4], post: 0.1, look: 'panel', frame: '#57504c' }, rahmen: { ...N, bay: 2.35, st: 4, w: [1.25, 2, 0.95, 1], d: 0.24, trim: 1, frame: '#eceae4', look: 'plaster' }, luke: { ...N, bay: 2.8, st: 3.6, w: [1.2, 0.7, 1.5, 2] },
  // post office of 1951 (the top storey has wider axes), schools and hospital in brick
  post51: { ...N, bay: 2.04, st: 4.5, w: [1.15, 1.6, 1.25, 2], bar: 0.5, d: 0.26, frame: '#e9e8e2' }, post51t: { ...N, bay: 2.96, st: 4.5, w: [1.3, 1.85, 1.1, 2], bar: 0.5, d: 0.26, frame: '#e9e8e2' },
  klinik: { ...P, bay: 2.9, st: 4.8, w: [1.15, 2.1, 1.1, 2], d: 0.34, look: 'brick', trim: 1, frame: '#efece2' }, schulB: { ...P, bay: 2.95, st: 5.2, w: [1.45, 2.4, 1.2, 2], d: 0.34, look: 'brick', frame: '#efece2' }, schulBR: { ...P, bay: 2.95, st: 5.2, w: [1.5, 2.8, 1.1, 2], d: 0.34, look: 'brick', arch: 1, frame: '#efece2' },
  schul: { ...P, bay: 2.9, st: 5.2, w: [1.45, 2.4, 1.2, 2], d: 0.3 }, schulR: { ...P, bay: 2.9, st: 5.2, w: [1.5, 2.5, 1.2, 2], d: 0.3, arch: 1 }, aula: { ...P, bay: 3.4, st: 6, w: [2.3, 4, 0.9, 3], d: 0.34, arch: 1 }, drei: { ...P, bay: 3.6, st: 4.5, w: [2.3, 2.2, 0.9, 3], d: 0.3 },
  // the Schultheiss Quartier: sand-coloured brick, square and narrow windows, tall shops · the brewery behind it: round arches two storeys high, small windows in threes
  dudQ: { ...N, bay: 3.15, st: 3.3, w: [1.95, 1.95, 0.75, 1], d: 0.42, look: 'brick', frame: '#4b443b', glass: '#2c3238', lit: 0.3 }, dudS: { ...N, bay: 2.05, st: 3.3, w: [0.78, 1.95, 0.75, 1], d: 0.42, look: 'brick', frame: '#4b443b', glass: '#2c3238', lit: 0.3 }, dudshop: { bay: 7.2, st: 7.6, w: [5.6, 6.1, 0.05, 4], d: 0.9, look: 'brick', shop: 1, lit: 0.95, bar: 0.6, frame: '#2b2a28' },
  halle: { ...P, bay: 5.9, st: 15, w: [3.1, 7.6, 3.2, 3], d: 0.6, look: 'brick', arch: 1, trim: 1, frame: '#4b4840', lit: 0.5 }, hallO: { ...P, bay: 5.9, st: 5, w: [2.5, 1.7, 1.4, 3], d: 0.4, look: 'brick', arch: 1, post: 0.18, frame: '#4b4840', lit: 0.3 }, sud: { ...P, bay: 3.8, st: 6, w: [2.1, 2.9, 1.3, 3], d: 0.4, look: 'brick', trim: 1, frame: '#3c3a38', lit: 0.3 },
};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Turmstraße', LOOK, EXTRA, SIGHTS, PLATES, wear: 0.55 });
