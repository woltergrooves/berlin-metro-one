// Berlin Life — linden/lib: the houses of Unter den Linden, Friedrichstraße and Gendarmenmarkt with the common builder of streets (../street.js). The streets lie 4.6 degrees askew: u along Unter den Linden to the east, v along Friedrichstraße to the south.
import { street } from '../street.js';
import { AT, ORIGIN, PACK } from './data.js';
export { PI, SANS, SERIF, Relief, edge, fronts } from '../street.js';
export const { uv, xz, YAW, style, unpack, middle, group, IDS, raise, Faces } = street({ AT, ORIGIN, PACK }, { angle: -4.6 });
