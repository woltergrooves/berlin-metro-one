// Berlin Life — district Mauerpark: the slope, the wall on top of it, the swings, the amphitheatre and the cobbled road through the park. The flea market on Sundays belongs to src/data/fairs.js. What belongs in here:
// docs/DISTRICTS.md. park.js everything that stands and lies there · live.js what you can do · lib.js paving, sounds.
import { PARK, MASTS } from './park.js';
import { create } from './live.js';

const only = ['Prenzlauer Berg', 'Mitte', 'Gesundbrunnen'], near = { only, when: [11, 20] };
export default { id: 'mauerpark', name: 'Mauerpark', x: -370, z: -2650, r: 360, skip: [], marks: [PARK, MASTS], create, scenes: [], queued: {}, regulars: [],
  kiez: { Mauerpark: 'A strip of grass where nobody was allowed for twenty-eight years.' },
  sight: { Mauerpark: 'On Sundays half the city is here. On Tuesdays it belongs to the crows.', 'Friedrich-Ludwig-Jahn-Sportpark': 'The four masts lean over the grass as if they wanted to see who is winning.' },
  lines: [['Sunday I will sing. I have said that since 2019.', near], ['We are on the third row, left of the man with the umbrella.', near], ['I only wanted a lamp from the flea market. Now I own a door.', near], ['From the swing you can see all the way to Wedding. Whether you want to or not.', near]], items: [] };
