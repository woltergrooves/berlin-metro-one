// Berlin Life — friedrichstrasse/marks: the houses as buildings of the game, made by the common builder (../street.js).
import { street } from '../street.js';
import * as DATA from './data.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
export const ST = street(DATA);
export const { groups, named, plates, sight } = ST.marks({ name: 'Friedrichstraße', LOOK, EXTRA, SIGHTS, PLATES });
