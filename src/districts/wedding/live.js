// Berlin Life — wedding/live
import { Eyes, COLUMN, COL } from './climb.js';
import { FlakTour, tour } from './flaktour.js';
import { DOOR, FOOT, GATE, RAILS, FLAK, inPlan } from './flak.js';
import { clearTrees, world } from './lib.js';

export function create(ctx) {
  const S = ctx.city.stream, C = ctx.clock, save = ctx.save, title = (t, l, ms = 6500) => ctx.title().show(t, l, ms), hour = () => C.minute / 60, eyes = new Eyes(ctx, title), D = (x, z, X, Z) => Math.hypot(x - X, z - Z); let t1 = 0; void save; void hour; void COLUMN;
  const WALLS = []; FOOT.forEach((p, i) => { const q = FOOT[(i + 1) % FOOT.length]; WALLS.push([...p, ...q]); }); for (const Q of RAILS) Q.forEach((p, i) => i > 1 && WALLS.push([...world(FLAK, ...Q[i - 1]), ...world(FLAK, ...p)]));
  const held = new Map(), solid = (x, z) => { for (const q of WALLS) { if (Math.abs((q[0] + q[2]) / 2 - x) > 160 || Math.abs((q[1] + q[3]) / 2 - z) > 160) continue; const t = S.tileAt(q[0], q[1]); if (t && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  const flak = () => { const t = tour(C, ctx.season), go = () => { ctx.time(10); ctx.enterRoom(() => new FlakTour(ctx, t.winter, () => { ctx.leaveRoom(); setTimeout(() => eyes.flak('top'), 220); }), t.winter ? 'Flakturm · The count' : 'Flakturm · Inside', DOOR); }; return t.winter ? { text: t.open ? '🦇 Help with the winter count' : 'Flak tower, north side', fn: () => (t.open ? go() : title('Flakturm Humboldthain', t.text + ' In the mornings somebody comes to count them.')) } : { text: t.open ? '🎫 Join the tour · €19.00' : 'When is the next tour?', fn: () => (t.open ? ctx.pay(1900, 'the tour') && go() : title('Flakturm Humboldthain', t.text)) }; };
  return {
    update(dt, eye, x, z) { eyes.update(dt); if ((t1 -= dt) < 0) { t1 = 0.7; if (!eyes.now) solid(x, z); if (D(x, z, FLAK.x, FLAK.z) < 700) clearTrees(S, FLAK.x, FLAK.z, 75, inPlan); } },
    at(x, z) { if (eyes.now) return null; if (D(x, z, GATE.x, GATE.z) < 3.4) return { text: '🥾 Up to the platforms · free', fn: () => eyes.flak() }; if (D(x, z, DOOR.x, DOOR.z) < 3) return flak(); if (D(x, z, ...COL.door) < 3) return { text: '🥾 Up the Siegessäule', fn: () => eyes.column() }; return null; },
    sleep() { eyes.sleep(); }, status: () => ({ eyes: eyes.now?.k || null, walls: held.size }),
  };
}
