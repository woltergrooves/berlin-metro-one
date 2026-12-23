// Berlin Life — district City West: Zoo, Kurfürstendamm, Savignyplatz, Deutsche Oper, Schloss Charlottenburg. How districts work: docs/DISTRICTS.md.
//   ged.js      Gedächtniskirche (ruin, blue church, bell tower, chapel)   west.js     Europa-Center, elephant gate, Bikini-Haus, KaDeWe, Theater des Westens
//   schloss.js  the palace with court, gate and Fortuna                     stadt.js    Deutsche Oper, Bahnhof Zoo, arches at Savignyplatz, two shops, show cases
//   rooms.js    church, memorial hall, bookshop, opera                      shops.js    department store, second-hand shop with the savings jar, tailor
//   wear.js     clothes, prices, mirror     things.js  goods and wishes     live.js     doors, show cases, reactions     talk.js  scenes, people, lines
import { GED, GED_SKIP } from './ged.js';
import { WEST, WEST_SKIP } from './west.js';
import { SCHLOSS, SCHLOSS_SKIP } from './schloss.js';
import { STADT } from './stadt.js';
import { Live } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight, items } from './talk.js';
export default {
  id: 'city_west', name: 'City West', x: -6100, z: 780, r: 2250, skip: [...GED_SKIP, ...WEST_SKIP, ...SCHLOSS_SKIP], marks: [GED, ...WEST, ...STADT, ...SCHLOSS],
  create(ctx) { const l = new Live(ctx); return { update: (...a) => l.update(...a), at: (x, z) => l.at(x, z), sleep: () => l.sleep(), status: () => l.status() }; },
  scenes, queued, regulars, lines, kiez, sight, items,
};
