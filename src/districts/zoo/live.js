// Berlin Life — zoo/live: what moves here and what you can do: the animals, the gates, six feedings by the clock, all doors.
import { THREE, PI, TAU, rnd, toCity, inside } from './lib.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { Herd, SeaLions, crowd } from './beasts.js';
import { YARD, ROCK, CAGE, GARDEN, GATES, MEALS, mealAt, nextMeal, hhmm, open } from './map.js';
import { SOLID, plant } from './garden.js';
import { PERCH, SEATS } from './houses.js';

const near = (x, z, a, b, r) => (x - a) * (x - a) + (z - b) * (z - b) < r * r;
const BRANCH = [[-4, 4, 1, 0.4, 2.4], [-4, 5, 1, 2.6, 2], [-4, 3, 1, 4.4, 1.8], [5, 4.2, -1, 1.2, 2.3], [5, 5.3, -1, 3.4, 2.1], [5, 3.2, -1, 5.3, 2]].map(([x, y, z, a, l]) => { const [X, Z] = toCity(CAGE, x + Math.cos(a) * l * 0.8, z + Math.sin(a) * l * 0.64); return [X - CAGE.x, y + 0.42, Z - CAGE.z]; });
/** Who lives where: middle of the yard, then what Herd needs. */
const HERDS = {
  giraffe: [3, { v: 0.8, step: 2.3, graze: 0.3, stay: 14, size: i => [1, 0.94, 0.9][i] }], antelope: [5, { v: 0.7, step: 1.1, graze: 1.75, stay: 11 }], elephant: [4, { v: 0.6, step: 2.1, graze: 0.14, stay: 16, swing: 0.3, wide: 1.7, size: i => [1.05, 0.98, 0.94, 0.5][i] }],
  panda: [1, { v: 0.45, step: 0.9, graze: 0.5, stay: 20 }], bison: [5, { v: 0.5, step: 1.3, graze: 0.75, stay: 18 }], lion: [2, { v: 0.5, step: 1.2, graze: 0, stay: 45 }], flamingo: [14, { v: 0.32, step: 0.6, graze: 2.2, stay: 12 }], gorilla: [3, { v: 0.45, step: 1, graze: 0.25, stay: 25, size: i => [1.1, 0.9, 0.6][i] }],
  baboon: [8, { v: 1.7, stay: 14, perch: PERCH, C: [ROCK.x, ROCK.z], size: i => 1.25 - (i % 4) * 0.17 }], penguin: [8, { v: 0.3, step: 0.32, graze: 0.5, stay: 7, waddle: 0.14, swing: 0.6 }], bird: [9, { v: 5, stay: 9, perch: BRANCH, C: [CAGE.x, CAGE.z], fly: true, size: () => 1.5 }],
};
const MID = Object.fromEntries(Object.entries(YARD).map(([k, y]) => [k, [y.P.reduce((a, p) => a + p[0], 0) / y.P.length, y.P.reduce((a, p) => a + p[1], 0) / y.P.length]])); MID.bird = [CAGE.x, CAGE.z];

export function create(ctx) {
  const root = new THREE.Group(), S = ctx.city.stream, save = ctx.save, me = ctx.game.player, H = {}, W = {}, held = new Map(); root.name = 'District_Zoo'; ctx.city.root.add(root); let slow = 0, px = 0, pz = 0, T = 0, dead = false, sea = null;
  const h = () => ctx.hour, title = (a, b, ms = 7500) => ctx.title().show(a, b, ms);
  const wall = L => { for (const q of L) { if (Math.abs(q[0] - px) > 260 || Math.abs(q[1] - pz) > 260) continue; const t = S.tileAt(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  function animals(x, z) { const out = h() > 8.3 && h() < open(ctx.season.down)[1] + 0.6; for (const [k, [n, o]] of Object.entries(HERDS)) { const d = Math.hypot(MID[k][0] - x, MID[k][1] - z); if (d < 190 && !H[k]) H[k] = new Herd(root, k, n, { P: YARD[k]?.P, ...o }); else if (d > 240 && H[k]) { H[k].dispose(); delete H[k]; } if (H[k]) H[k].on = out; } const d = Math.hypot(-4629 - x, 1068 - z); if (d < 190 && !sea) sea = new SeaLions(root, SEATS); else if (d > 240 && sea) { sea.dispose(); sea = null; } }
  return {
    update(dt, eye, x, z) { px = x; pz = z; T += dt; for (const q of Object.values(H)) q.update(dt); sea?.update(dt); if ((slow -= dt) > 0) return; slow = 0.6; wall(SOLID); animals(x, z); for (const [a, b] of [[0, 0], [250, 0], [-250, 0], [0, 250], [0, -250]]) { const t = S.tileAt(x + a, z + b); if (t) plant(S, t); } },
    at() { return null; },
    sleep() { dead = true; for (const q of Object.values(H)) q.dispose(); sea?.dispose(); root.removeFromParent(); held.clear(); },
    status() { return { herds: Object.keys(H).length }; },
  };
}
