// Berlin Life — graefekiez/live: what is awake while you are here: the dinghy, the small things, people on the lawn and at the pool, boards to read, the doors of the two rooms.
import { Boot } from './boot.js';
import { Small } from './small.js';
import { near, rnd, inside, TAU } from './lib.js';
import { BASIN } from './canal.js';
import { nave } from './michael.js';
import { THREE } from '../kit.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { Saloon, Cafe, shipOpen, cafeOpen } from './rooms.js';

export const DOOR = { ship: [-139.8, 2622.4], cafe: [674.4, 1480.4], syn: [519.6, 2639.4], church: nave(0, 50), clinic: [207, 3000.6] };
export function create(ctx) {
  const root = new THREE.Group(); root.name = 'Graefekiez'; ctx.city.root.add(root); const boot = new Boot(ctx, root), small = new Small(ctx, root), lawn = new StillCrowd(root, { max: 70, shadow: false }), title = (a, b, ms = 8500) => ctx.title().show(a, b, ms); let t = 0, key = '';
  /** Who lies on the grass at the Urbanhafen: sun, warmth and the hour decide. */
  const people = () => { const s = ctx.season, h = ctx.hour, w = (ctx.clock.weekday > 4 ? 1.4 : 1) * Math.max(0, Math.min(1, (s.temp - 13) / 12)) * (s.rain > 0.1 ? 0 : 1) * Math.max(0, Math.min(1, (h - 9) / 4)) * (h > 22 ? 0 : h > 20 ? 0.6 : 1), n = Math.round(46 * w), k = `${ctx.clock.dayNumber}.${n >> 2}`; if (k === key) return; key = k; const L = []; for (let i = 0, j = 0; j < n && i < 200; i++) { const x = 6 + rnd(i, 3) * 150, z = 2680 + rnd(i, 5) * 46, g = 2 + (i % 3); if (inside(BASIN, x, z - 3) || inside(BASIN, x, z) || near(x, z, [57, 2694], 6) || ctx.city.stream.nav(x, z) !== 5) continue; for (let q = 0; q < g && j < n; q++, j++) { const a = q / g * TAU + i; L.push([x + Math.cos(a) * 0.85, 0.02, z + Math.sin(a) * 0.85, Math.atan2(-Math.cos(a), -Math.sin(a)), 'floor', i * 7 + q]); } } lawn.set(L); };
  return {
    boot, small,
    update(dt, eye, x, z) { if ((t -= dt) < 0) { t = 2; people(); } boot.update(dt); if (!boot.on) boot.idle(x, z); small.update(dt, eye); if (!boot.g && near(x, z, [57, 2694], 160)) boot.build(); lawn.update(dt); },
    at(x, z) {
      const b = boot.at(x, z) || small.at(x, z); if (b) return b;
      if (near(x, z, DOOR.ship, 3.4)) { const o = shipOpen(ctx); return { text: o ? '⚓ Go on board · van Loon' : '⚓ van Loon', fn: () => (o ? ctx.enterRoom(() => new Saloon(ctx), 'van Loon', { x: DOOR.ship[0], z: DOOR.ship[1], yaw: 0 }) : title('van Loon', 'The gangway has a chain today. Wednesday to Friday from one o’clock, at the weekend from ten. The ship has time. It has been lying here longer than most marriages.')) }; }
      if (near(x, z, DOOR.cafe, 3.4)) { const o = cafeOpen(ctx); return { text: o ? '☕ Café am Engelbecken' : '☕ The café', fn: () => (o ? ctx.enterRoom(() => new Cafe(ctx), 'Café am Engelbecken', { x: DOOR.cafe[0], z: DOOR.cafe[1], yaw: -0.438 }) : title('Café am Engelbecken', 'The chairs stand on the tables with their legs up. Open every day from ten.')) }; }
      if (near(x, z, DOOR.syn, 3.6)) return { text: 'Read the board', fn: () => title('Synagoge Fraenkelufer', 'Built 1913 to 1916 by Alexander Beer, for two thousand people. Set on fire in November 1938, later destroyed by bombs. What you see is the side wing. Since 1945 there have been services in it again. Please do not photograph the people who come and go.', 12000) };
      if (near(x, z, DOOR.church, 4.5)) return { text: '⛪ Look up', fn: () => title('St.-Michael-Kirche', 'Finished in 1861, after plans by August Soller. In the war the roof of the nave fell in, and it was never put back. The dome behind it was mended. Between 1961 and 1989 the wall ran past the church, a few steps from here, and parted it from half of its parish.', 12000) };
      if (near(x, z, DOOR.clinic, 3.6)) return { text: 'Read the board', fn: () => title('Am Urban', 'Pavilions of yellow brick, set far apart, so that air and light could get at every bed. Hermann Blankenstein built them from 1887 to 1890, as a city hospital. The new house on the water took over in 1970. People live in the old one now, very quietly.', 10500) };
      return null;
    },
    sleep() { boot.sleep(); small.sleep(); lawn.dispose?.(); root.removeFromParent(); },
    status: () => ({ boot: boot.status(), small: small.status(), lawn: lawn.L.length }),
  };
}
