import { NIGHT, SHORE, inside, near, nearest, THREE } from './lib.js';
import { Garden, Mist, rim, sheet, reeds, HATCH } from './see.js';
import { Folk } from './folk.js';
import { Rowing } from './row.js';
import { Round } from './round.js';
import { Painter } from './taut.js';
import { Sheep } from './dorf.js';

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Zehlendorf'; ctx.city.root.add(root); const garden = new Garden(root), mist = new Mist(root, (x, z) => inside(SHORE, x, z)), folk = new Folk(ctx, root), row = new Rowing(ctx, root), round = new Round(ctx, root), painter = new Painter(ctx, root), sheep = new Sheep(root); let t = 0, slow = 0, S0 = [0, 1e9], hi = 0; const L = {}, show = (k, on, make) => { if (on && !L[k]) root.add((L[k] = make())); if (L[k]) L[k].visible = on; };
  return { row, round,
    update(dt, eye, x, z, night) {
      t += dt; NIGHT.value = night || 0; const s = ctx.season; if ((slow -= dt) <= 0) { slow = 0.5; S0 = nearest(x, z); const lake = S0[1] < 420; show('full', lake && s.temp < -3, sheet); show('rim', lake && s.temp < 3 && s.temp >= -3, rim); show('reeds', lake, reeds); if (L.reeds) L.reeds.material.color.set(s.month > 4 && s.month < 10 ? '#7d9a4e' : '#c2a66c'); mist.near = S0[1] < 260; }
      garden.update(dt, x, z, s, ctx.hour); mist.update(dt, eye, x, z, Mist.strength(s, ctx.hour), night || 0, t); if (S0[1] < 260) { folk.update(dt, eye, x, z, S0[0], S0[1]); if ((hi -= dt) < 0) { const w = folk.hello(x, z); if (w && !ctx.ground()?.act) { ctx.say(`💬 ${w}`); hi = 25; } } } row.update(dt); round.update(dt, eye, x, z); painter.update(dt, eye, x, z); sheep.update(dt, x, z);
    },
    at(x, z) { if (S0[1] < 60) { const a = row.at(x, z) || round.at(x, z); if (a) return a; } void near; void HATCH; return painter.at(x, z); },
    sleep() { garden.drop(); folk.drop(); row.sleep(); round.sleep(); painter.drop(); root.removeFromParent(); },
    status: () => ({ mist: mist.m.count, folk: folk.on.size, row: row.status(), ...round.status() }),
  };
}
