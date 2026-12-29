// Berlin Life — schoenhauser/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
const STYLES = {};
export const ST = street(DATA, { styles: STYLES });
export const { groups, named, plates, sight } = ST.marks({ name: 'Schönhauser Allee', LOOK, EXTRA, SIGHTS, PLATES });
