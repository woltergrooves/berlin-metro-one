// Berlin Life — technikmuseum/live: the board about the aeroplane, the turntable you can turn, the engine shed (raum.js), the sails of the mill.
// save: { ticket: day, stall, turns, crank }
import { BOARD } from './museum.js';
import { SHED, MILL, MILL_AT, TT, STALL } from './lok.js';
import { Lokschuppen, Snd } from './raum.js';
import { PI, TAU } from './lib.js';

/** Before the open gate of the shed; where you stand to turn the table; at the fence of the mill. */
export const GATE = [-2217, 2371.2], LEVER = [-2182.4, 2376], MILLB = [-2193.4, 2501], PRICE = 900;
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, RING = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, b = (i + 1) / 18 * TAU, r = 11.6; return [TT[0] + Math.cos(a) * r, TT[1] + Math.sin(a) * r, TT[0] + Math.cos(b) * r, TT[1] + Math.sin(b) * r]; });
export function create(ctx) {
  const S = ctx.city.stream, save = ctx.save, held = new Map(), title = (t, l, ms = 9500) => ctx.title().show(t, l, ms), mark = m => ctx.city.marks?.live.get(m)?.userData; let slow = 0, now = STALL(save.stall || 0), to = now, clank = 0;
  const open = () => { const d = ctx.clock.weekday, h = ctx.hour; return d > 0 && (d < 5 ? h >= 9 && h < 17.5 : h >= 10 && h < 18); }, hours = 'Tuesday to Friday 9 to 17.30, Saturday and Sunday 10 to 18. On Mondays the engines have the shed to themselves.';
  const walls = () => { for (const q of RING) { const t = S.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } }, busy = () => Math.abs(to - now) > 0.002;
  const shed = () => { if (!open()) return { text: '🚂 Engine shed: closed', fn: () => title('Closed', hours, 7500) }; const has = save.ticket === ctx.clock.dayNumber; return { text: has ? '🚂 Into the engine shed' : `🚂 Engine shed · €${PRICE / 100}`, fn: () => { if (!has) { if (!ctx.pay(PRICE, 'the museum')) return; save.ticket = ctx.clock.dayNumber; ctx.store(); } ctx.enterRoom(() => new Lokschuppen(ctx), 'Lokschuppen', { x: GATE[0], z: GATE[1], yaw: -PI / 2 }); } }; };
  const lever = () => { if (!open()) return { text: 'Turntable: locked', fn: () => title('The turntable is locked', hours, 7000) }; if (busy()) return { text: 'It turns …', fn: () => ctx.say('Mind your feet') }; return { text: '⚙️ One track further', fn: () => { save.stall = ((save.stall || 0) + 1) % 13; save.turns = (save.turns || 0) + 1; to = STALL(save.stall); if (save.stall === 0) { now = STALL(12); } Snd.clank(0.12); Snd.steam(500, 0.8, 0.05, 0.1); if (save.turns === 1) title('Turntable', 'Forty tonnes on a bridge, and it moves when you lean on the lever. Every engine that came out of the shed had to go over it, one after the other. Whoever was in the wrong order had a long morning.', 9500); if (save.turns === 13) ctx.rep(3, 'Thirteen tracks, once round'); ctx.time(2); ctx.store(); } }; };
  return {
    update(dt) {
      if (busy()) { const d = Math.sign(to - now) * Math.min(Math.abs(to - now), dt * (Math.abs(to - now) > 0.6 ? 0.6 : 0.05)); now += d; if ((clank -= dt) < 0) { clank = 0.8; Snd.clank(0.03); } if (!busy()) { now = to; Snd.clank(0.14); } } const t = mark(SHED)?.turn; if (t) t.rotation.y = now; const s = mark(MILL)?.sails; if (s) s.rotation.z -= dt * 0.35; if ((slow -= dt) > 0) return; slow = 0.7; walls();
    },
    at(x, z) {
      if (near(x, z, BOARD, 4)) return { text: 'Read about the aeroplane', fn: () => title('Rosinenbomber', 'From June 1948 Soviet troops blocked every road, railway and canal to West Berlin. For eleven months the city was fed from the air, and the flights went on until 30 September 1949: more than 270,000 of them, with food, medicine and above all coal. Early on it was twin-engined C-47s like this one. Some crews dropped sweets on handkerchief parachutes, so Berliners called the planes raisin bombers.', 17000) };
      if (near(x, z, GATE, 4)) return shed(); if (near(x, z, LEVER, 3.6)) return lever();
      if (near(x, z, MILLB, 4.5) || near(x, z, [MILL_AT[0] + 13, MILL_AT[1] + 4], 4)) return { text: 'Look at the post mill', fn: () => title('Bockwindmühle', 'A post mill. The whole house stands on a single oak post, and the miller pushed it round into the wind with the long pole at the back. If the wind changed at night, he got up.', 9000) }; return null;
    },
    sleep() { held.clear(); }, status: () => ({ stall: save.stall || 0, turns: save.turns || 0, open: open() }),
  };
}
