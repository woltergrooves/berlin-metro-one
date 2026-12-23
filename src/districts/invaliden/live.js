// Berlin Life — invaliden/live: what you can do here. Into the glass court of the Museum für Naturkunde (hall.js), into the great hall of the Hamburger Bahnhof (show.js), two boards to read.
// Opening times: Naturkunde Tue to Fri 9:30 to 18, Sat and Sun 10 to 18. Hamburger Bahnhof Tue, Wed, Fri 10 to 18, Thu 10 to 20, Sat and Sun 11 to 18. save: { up, eggs, bones, still, show }
import { HAM, NAT, PI, to } from './lib.js';
import { Hall } from './hall.js';
import { Show } from './show.js';

const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const DOOR_N = to(NAT, 0, 8.4), BOARD_N = to(NAT, 5.2, 13.2), DOOR_H = to(HAM, 0, 8.8), BOARD_H = to(HAM, 6.4, 15.4);
export function create(ctx) {
  const title = (t, l, ms = 8000) => ctx.title().show(t, l, ms), wd = () => ctx.clock.weekday, h = () => ctx.hour, S = ctx.city.stream, held = new Map(); let t = 0;
  const nat = () => wd() > 0 && h() >= (wd() > 4 ? 10 : 9.5) && h() < 18, ham = () => wd() > 0 && h() >= (wd() > 4 ? 11 : 10) && h() < (wd() === 3 ? 20 : 18);
  // steps are for looking at, the door is reached from the foot of them
  const LINES = [[NAT, [-7.6, 6.2], [7.6, 6.2]], [HAM, [-11.8, 6.6], [11.8, 6.6]]].flatMap(([s, a, b]) => Array.from({ length: 4 }, (_, i) => [...to(s, a[0] + (b[0] - a[0]) * i / 4, a[1]), ...to(s, a[0] + (b[0] - a[0]) * (i + 1) / 4, a[1])]));
  return {
    update(dt) { if ((t -= dt) > 0) return; t = 1; for (const q of LINES) { const T = S.tileAt?.(q[0], q[1]); if (T?.done && held.get(q) !== T && S.block(...q)) held.set(q, T); } },
    at(x, z) {
      if (near(x, z, DOOR_N, 4)) return nat() ? { text: '🦕 Museum für Naturkunde', fn: () => ctx.enterRoom(() => new Hall(ctx), 'Museum für Naturkunde', { x: DOOR_N[0], z: DOOR_N[1], yaw: NAT.yaw + PI }) } : { text: wd() ? `🦕 Museum: ${wd() > 4 ? '10' : '9:30'} to 18` : '🦕 Museum: closed on Monday', fn: () => title('Museum für Naturkunde', wd() ? 'Closed for today. The biggest one inside has been waiting for 150 million years and is good at it.' : 'Closed on Mondays. Dusting something with ribs like that takes a whole day.') };
      if (near(x, z, BOARD_N, 3.2)) return { text: 'Read: Museum für Naturkunde', fn: () => title('Museum für Naturkunde, 1889', 'August Tiede built it for the collections of the university, in the middle of three palaces for science. About 30 million objects. The east wing was bombed in February 1945 and stood as a ruin until 2010. The gaps in its wall were filled with grey concrete, cast from the old stones.', 13000) };
      if (near(x, z, DOOR_H, 4)) return ham() ? { text: '🎫 Hamburger Bahnhof', fn: () => ctx.enterRoom(() => new Show(ctx), 'Hamburger Bahnhof', { x: DOOR_H[0], z: DOOR_H[1], yaw: HAM.yaw + PI }) } : { text: wd() ? `🎫 Hamburger Bahnhof: ${wd() > 4 ? '11' : '10'} to ${wd() === 3 ? '20' : '18'}` : '🎫 Hamburger Bahnhof: closed on Monday', fn: () => title('Hamburger Bahnhof', wd() ? 'Closed for today. The last train left in 1884, so there is no need to run.' : 'Closed on Mondays. Art also has to lie down now and then.') };
      if (near(x, z, BOARD_H, 3.2)) return { text: 'Read: Hamburger Bahnhof', fn: () => title('Hamburger Bahnhof, 1847', 'The terminus of the line to Hamburg. Locomotives came out through the two big gates and were turned round in the forecourt. In 1884 the trains moved to the Lehrter Bahnhof next door. From 1906 a museum of railways and building, since 1996 the national gallery for the art of the present.', 13000) };
      return null;
    },
    sleep() { held.clear(); }, status: () => `${nat() ? 'open' : 'closed'} · ${ham() ? 'open' : 'closed'}`,
  };
}
