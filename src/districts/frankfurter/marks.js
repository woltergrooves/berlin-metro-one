// Berlin Life — frankfurter/marks: the houses as buildings of the game, made by the common builder (../street.js) with the styles of lib.js.
import { ST } from './lib.js';
import { LOOK, SIGHTS } from './houses.js';
import { EXTRA } from './extras.js';
import { PLATES } from './stories.js';
export const { groups, named, plates, sight } = ST.marks({ name: 'Frankfurter Allee', LOOK, EXTRA, SIGHTS, PLATES, wear: 0.5 });
