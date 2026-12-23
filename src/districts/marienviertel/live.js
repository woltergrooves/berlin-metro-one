// Berlin Life — marienviertel/live: what you can do here. Into St. Marienkirche (nave.js), read the boards. The bell strikes the hour, the clock on the tower shows the time of the game.
// save: { dance, organ, sat, coin }
import { NIGHT, near, clamp } from './lib.js';
import { CHURCH, DOOR, DOOR_YAW, BOARD, O } from './church.js';
import { Marien } from './nave.js';
import { Snd } from './sounds.js';

export function create(ctx) {
  const title = (t, l, ms = 11000) => ctx.title().show(t, l, ms); let slow = 0, hour = Math.floor(ctx.hour), px = 0, pz = 0;
  const open = () => ctx.hour >= 10 && ctx.hour < 18;
  return {
    update(dt, eye, x, z, night) {
      px = x; pz = z; NIGHT.value = night; if ((slow -= dt) > 0) return; slow = 0.5; ctx.city.marks?.live.get(CHURCH)?.userData.clock?.userData.show(ctx.clock.minute % 1440, night);
      const H = Math.floor(ctx.hour); if (H !== hour) { const one = (H - hour + 24) % 24 === 1; hour = H; const d = Math.hypot(px - O[0], pz - O[1]); if (one && d < 260 && H >= 8 && H <= 21) Snd.bell(H % 12 || 12, 0.13 * clamp(1 - d / 260) ** 1.4); }
    },
    at(x, z) {
      if (near(x, z, BOARD, 2.6)) return { text: 'Read: St. Marienkirche', fn: () => title('St. Marienkirche', 'First named in 1292, and still a parish church today. The foot of the walls is of fieldstone, the rest of brick. The green top of the tower was put on in 1789 and 1790 after a design by Carl Gotthard Langhans, who was building the Brandenburg Gate at the same time. All round it stood the narrow streets of the Marienviertel. They were cleared away after the war, for the open space you are standing in.', 17000) };
      if (near(x, z, DOOR, 3.8)) return open() ? { text: '⛪ St. Marienkirche', fn: () => ctx.enterRoom(() => new Marien(ctx), 'St. Marienkirche', { x: DOOR[0], z: DOOR[1], yaw: DOOR_YAW }) } : { text: '⛪ St. Marienkirche: 10 to 18', fn: () => title('St. Marienkirche', 'Closed. Open every day from ten in the morning until six.', 6000) };
      return null;
    },
    sleep() {}, status: () => ({ open: open() }),
  };
}
