// Berlin Life — oranienstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
// blind: the yellow brick of the Blindenanstalt with three sashes in one opening · kontor: business house of 1910, nearly all glass between thin piers
const STYLES = { blind3: { bay: 3.4, st: 3.75, w: [2.3, 2.35, 0.85, 3], d: 0.32, look: 'brick', bar: 0.66, frame: '#efeade', glass: '#2a2d2c', shine: 0.12, lit: 0.3 }, kontor: { bay: 5, st: 3.7, w: [4.1, 2.6, 0.75, 4], d: 0.4, look: 'plaster', bar: 0.7, frame: '#f0eee6', glass: '#2a2e2f', shine: 0.15, lit: 0.4 }, erkerglass: { bay: 1.2, st: 3.7, w: [0.95, 2.7, 0.6, 1], d: 0.16, look: 'plaster', bar: 0.6, frame: '#f2f0e8' } };
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Oranienstraße', LOOK, EXTRA, SIGHTS, PLATES });
