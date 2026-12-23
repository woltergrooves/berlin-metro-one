// Berlin Life — checkpoint/live: what you can do at the two places. Checkpoint Charlie: read, and look into the guard hut through its window. Topographie des Terrors: only look and read, along the
// Wall and the cellars and in a quiet room. save: { hut }
import { CHARLIE_WALLS, BOARD, BOARD_TEXT, HUT, LOOK, ROW, SIGN } from './charlie.js';
import { inside, near } from './lib.js';
import { TRENCH_TEXT, WALL_TEXT } from './texts.js';
import { DOOR, DOOR_YAW, FIELD, SPOTS, TOPO_WALLS, WALK, WALL_SPOT } from './topo.js';
import { Centre } from './centre.js';

export const HERE = { x: 0, z: 0 };
const PI = Math.PI;
export function create(ctx) {
  const S = ctx.city.stream, me = ctx.game.player, save = ctx.save, held = new Map(), title = (a, b, ms) => ctx.title().show(a, b, ms ?? Math.min(26000, 5000 + b.length * 62)); let slow = 0;
  const WALLS = [...CHARLIE_WALLS, ...TOPO_WALLS], bare = new WeakSet();
  /** The city has lawn on the field of stone and a house where the glass roof stands: once per tile this becomes open ground, so that no grass
   *  grows there and one can walk. Its name signs of the old blocks would hang in the air: they go. */
  const clear = () => { const t = S.tileAt?.(-1700, 1350); for (const [q] of ctx.city.life?.lists || []) for (const o of q.pois || []) if (o.x > -1775 && o.x < -1582 && (o.z > 1304 && o.z < 1336 || o.x < -1660 && o.z > 1340 && o.z < 1412)) o.dead = true; if (!t?.done || !t.nav || bare.has(t.nav)) return; bare.add(t.nav); for (let x = -1772; x < -1585; x++) for (let z = 1305; z < 1430; z++) { const k = Math.floor(z + 0.5 - t.cz + 250) * 500 + Math.floor(x + 0.5 - t.cx + 250), n = t.nav[k]; if (n === 5 && inside(FIELD, x + 0.5, z + 0.5) || n === 3 && inside(WALK, x + 0.5, z + 0.5)) t.nav[k] = 0; } };
  const walls = () => { for (const q of WALLS) { const t = S.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  const read = (text, b) => ({ text, fn: () => title(b.t, b.l) });
  /** Two steps closer, forehead almost at the glass, from the desk to the chair and back. */
  const peep = () => { me.pitch = 0; me.__speed = 0; ctx.ground().act = { n: 'cp-hut', x: LOOK[0], z: HUT[1] + 1.86, yaw: PI, t: 0, f: t => { const k = Math.min(1, t / 1.2), q = k * k * (3 - 2 * k); return { x: -0.46 * q + 0.1 * Math.sin(t * 0.5) * q, y: 1.6 - 0.2 * q, z: -0.95 * (1 - q), turn: (0.12 + 0.38 * Math.sin(t * 0.62)) * q, pitch: -0.3 * q, end: t > 11 }; } }; save.hut = (save.hut || 0) + 1; ctx.store(); title('The guard hut', save.hut % 2 ? 'A desk, a telephone, a chair, a heater. Everything a guard needs, except a guard. This is a copy of the hut of 1961, put up in 2000.' : 'Nobody has rung this telephone since the year 2000. It is a prop, and it is dusted.', 10000); };
  return {
    update(dt, eye, x, z) { HERE.x = x; HERE.z = z; if ((slow -= dt) > 0) return; slow = 0.6; walls(); clear(); },
    at(x, z) {
      if (x > -1330) {
        if (near(x, z, LOOK, 1.9)) return { text: 'Look into the guard hut', fn: peep };
        if (near(x, z, [SIGN[0], SIGN[1] + 1.8], 3) || near(x, z, [SIGN[0], SIGN[1] - 1.8], 2.2)) return { text: 'Read the big sign', fn: () => title('You are leaving', 'You are leaving the American sector. In English, Russian and French, and at the bottom, smallest of all, in German for the people who lived here. The sign is a copy too. It is the most photographed sentence in Berlin.') };
        if (near(x, z, BOARD, 3)) return read('Read about Checkpoint Charlie', BOARD_TEXT);
        if (near(x, z, ROW, 1.7)) return { text: 'Two rows of stones', fn: () => title('The course of the Wall', 'Two rows of setts and now and then an iron plate: this is where the Wall stood, from 1961 to 1989. The line runs through the inner city for more than five kilometres, under parked cars as well.') };
        return null;
      }
      const i = SPOTS.findIndex(p => near(x, z, p, 2.6)); if (i >= 0) return read('Read: ' + TRENCH_TEXT[i].t, TRENCH_TEXT[i]);
      if (near(x, z, WALL_SPOT, 3)) return read('Read: ' + WALL_TEXT.t, WALL_TEXT);
      if (near(x, z, DOOR, 3.4)) return ctx.hour >= 10 && ctx.hour < 20 ? { text: 'Documentation centre', fn: () => ctx.enterRoom(() => new Centre(ctx), 'Topographie des Terrors', { x: DOOR[0], z: DOOR[1], yaw: DOOR_YAW }) } : { text: 'Documentation centre: 10 to 20', fn: () => title('Topographie des Terrors', 'Open every day from 10 to 20. Admission is free.', 6000) };
      return null;
    },
    sleep() { held.clear(); }, status: () => 'on',
  };
}
