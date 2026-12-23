// Berlin Life — friedrichstadt/live: an evening at the Palast (saal.js) and a board to read. At the Tränenpalast nothing: its board and hall belong to mitte.
// save: { ticket: day, seen }
import { FRONT, TIME } from './palast.js';
import { Saal } from './saal.js';

/** Foot of the steps before the entrance; the black wall with the programme. */
export const DOOR = [-1373.6, -536.2], BOARD = [-1356.5, -499.8], PRICE = 2900;
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
// lines you bump into: the terrace, the programme wall, the low wall above the stairs beside the Tränenpalast
const T = [[-26.4, 0], [-26.4, 4.1], [-9.3, 4.1], [-5.5, 7.4], [5.5, 7.4], [9.3, 4.1], [26.4, 4.1], [26.4, 0]].map(([u, q]) => FRONT.at(u, q)), WALLS = [...T.slice(1).map((p, i) => [...T[i], ...p]), [-1360, -503.9, -1349, -503.2], [-1420.3, -180.8, -1426.6, -186.4]];

export function create(ctx) {
  const S = ctx.city.stream, save = ctx.save, held = new Map(), title = (t, l, ms = 9500) => ctx.title().show(t, l, ms); let slow = 0;
  const walls = () => { for (const q of WALLS) { const t = S.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  const room = () => ctx.enterRoom(() => new Saal(ctx), 'Friedrichstadt-Palast', { x: DOOR[0], z: DOOR[1], yaw: Math.PI / 2 });
  const door = () => {
    const d = ctx.clock.weekday, h = ctx.hour, has = save.ticket === ctx.clock.dayNumber; if (d === 0) return { text: '🎭 Palast: Tuesday to Sunday', fn: () => title('No show on Mondays', 'Even thirty-two pairs of legs have a day off. Tuesday to Sunday, doors from 18.30, curtain at 19.30.', 7000) };
    if (h < 18.5) return { text: '🎭 Tonight, 19.30', fn: () => title('Tonight at 19.30', 'Doors from 18.30. The cheapest place is at the rail behind the last row, and from there you see the whole line at once.', 7500) }; if (h >= 20.5) return { text: '🎭 The show is running', fn: () => title('Too late for tonight', 'After half past eight nobody gets in any more. Through the glass you hear the beat and see an usher dancing where she thinks nobody looks.', 7500) };
    return { text: has ? '🎭 Back into the hall' : `🎭 A place at the rail · €${PRICE / 100}`, fn: () => { if (!has) { if (!ctx.pay(PRICE, 'a ticket for the Palast')) return; save.ticket = ctx.clock.dayNumber; ctx.store(); } room(); } };
  };
  return {
    update(dt) { TIME.value += dt; if ((slow -= dt) > 0) return; slow = 0.7; walls(); },
    at(x, z) {
      if (z > -480) return null; if (near(x, z, DOOR, 4.2)) return door();
      if (near(x, z, BOARD, 4)) return { text: 'Read about the Palast', fn: () => title('Friedrichstadt-Palast, 1984', 'Opened on 27 April 1984, the last big theatre the GDR built, after the old house near the Spree had been closed in 1980 because the ground gave way. Precast concrete, coloured glass, a stage 24 metres wide and almost 1900 seats. Since 2020 it has been a listed building.', 13000) }; return null;
    },
    sleep() { held.clear(); }, status: () => ({ ticket: save.ticket === ctx.clock.dayNumber, seen: save.seen || 0 }),
  };
}
