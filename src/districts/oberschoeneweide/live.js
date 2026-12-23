// Berlin Life — oberschoeneweide/live: what you can do here. The Industriesalon with test bench and stranding machine (salon.js) · up the tower of the Peter-Behrens-Bau (tower.js) · the
// empty hall (hall.js) · Kranhaus café with a terrace on the bank · the Kaisersteg, which still gives a little · the steel press on the campus · the grave of the Rathenaus, to read only.
// save: { tv, cable, punch, knob, hall, climbs, top, seen, sway, gave }
import { Walker } from '../../people/Crowd.js';
import { THREE } from '../kit.js';
import { near, eur, PI } from './lib.js';
import { SALON, HALL_DOOR, CAFE, COUNTER, DOOR } from './works.js';
import { STEG, KB_POSTS, KB, GRAB } from './town.js';
import { Salon } from './salon.js';
import { Hall } from './hall.js';
import { Climb } from './tower.js';
import { Snd } from './snd.js';

export const ITEMS = [['ow-kaffee', 'Coffee from the Kranhaus', 290, '☕'], ['ow-kuchen', 'Plum cake with crumble', 380, '🍰'], ['ow-stulle', 'Bread with cheese and gherkin', 450, '🥪'], ['ow-limo', 'Rhubarb spritzer', 340, '🥤'], ['ow-kabel', 'Key ring made of real cable', 500, '🔑']];
const MID = STEG.to(93, 0), PRESS = [7972.8, 7143.5], TABLE = [8019.4, 7424.7], KRAN = KB.to(23, 0), HALL_YAW = Math.atan2(0.596, -0.803);

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Oberschoeneweide'; ctx.city.root.add(root); const S = ctx.city.stream, save = ctx.save, me = ctx.game.player, title = (t, l, ms = 8000) => ctx.title().show(t, l, ms); let px = 0, pz = 0, slow = 0, sway = null, man = null, guide = null;
  /** Your eyes go somewhere and the button says something of its own (the act of CityPlaces). */
  const ride = (act, button) => { const G = ctx.ground(); if (!G.elektroAt) { const own = G.at.bind(G); G.elektroAt = true; G.at = (x, z) => { const b = G.act?.n?.startsWith('ow-') && G.act.button?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.button = button; G.act = act; return act; };
  const climb = new Climb(ctx, root, ride), day = () => ctx.clock.weekday, h = () => ctx.hour;
  // Open: museum Tuesday to Sunday 10–18 · tower Thursday to Sunday 11–18 · hall Friday to Sunday 12–20 · café Wednesday to Sunday 10–18, in the warm months until 21
  const salon = () => day() !== 0 && h() >= 10 && h() < 18, tower = () => day() >= 3 && h() >= 11 && h() < 18, hall = () => day() >= 4 && h() >= 12 && h() < 20, warm = () => ctx.season.month >= 5 && ctx.season.month <= 9, cafe = () => day() >= 2 && h() >= 10 && h() < (warm() ? 21 : 18), shut = (t, l, w) => ({ text: `${t}: closed`, fn: () => title(l, w, 6000) });

  // ── Walls that the tiles forget when they go: posts of the crane track, rails of the footbridge ──
  const WALLS = []; for (const [x, z] of KB_POSTS) WALLS.push([x - 0.6, z - 0.6, x + 0.6, z + 0.6], [x - 0.6, z + 0.6, x + 0.6, z - 0.6]); for (const d of [-2.25, 2.25]) for (let s = 0.5; s < STEG.L - 1; s += 12) WALLS.push([...STEG.to(s, d), ...STEG.to(Math.min(STEG.L - 0.5, s + 12), d)]); for (const [s, d] of [[34, -3.6], [58, 3.6], [82, -3.6], [106, 3.6]]) WALLS.push([...KB.to(s - 3.2, d), ...KB.to(s + 3.2, d)]);
  const held = new Map(), solid = () => { for (const q of WALLS) { if (Math.abs(q[0] - px) > 240 || Math.abs(q[1] - pz) > 240) continue; const t = S.tileAt(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  /** The middle of the footbridge: nine seconds of standing still. */
  const feel = () => { sway = ride({ n: 'ow-steg', x: MID[0], z: MID[1], yaw: 0, y0: me.yaw + PI, f(t) { const k = Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (10 - t) / 1.5)); return { x: Math.sin(t * 1.9) * 0.035 * k, z: 0, y: 1.6 + Math.sin(t * 4.1) * 0.03 * k + Math.sin(t * 2.3) * 0.018 * k, turn: this.y0, pitch: Math.sin(t * 2) * 0.006 * k, end: t > 10 }; } }, () => ({ text: '…', fn: () => {} })); Snd.gust(0.5); title('Stand still', 'A runner goes by, and a second later the bridge tells your knees about it.', 5500); };
  const swayed = () => { sway = null; const n = (save.sway = (save.sway || 0) + 1); ctx.store(); title('Kaisersteg', n === 1 ? 'The old one was only three metres wide and swung so much that people called it the Schwindsuchtbrücke, the consumption bridge. This one has better lungs.' : ['The old bridge was blown up in 1945. Until 2007 people went round by the Treskowbrücke.', 'Below you a coot is building something out of straw, a pen and a paper cup. It is ahead of schedule.', 'From here you see both banks at once. On one they worked, on the other one was the S-Bahn home.'][n % 3], 9000); };
  const buy = id => { const it = ITEMS.find(q => q[0] === id); if (globalThis.BerlinStreet?.buy({ kind: 'fair', name: 'Kranhaus Café' }, id)) ctx.say(`${it[3]} ${it[1]}`); };
  const drop = w => { w?.drop(); return null; };

  return {
    update(dt, eye, x, z) {
      px = x; pz = z; climb.update(); if (sway && ctx.ground().act !== sway) swayed(); man?.update(dt, eye, 50); guide?.update(dt, eye, 50); if ((slow -= dt) > 0) return; slow = 0.7; solid();
      const a = cafe() && near(x, z, CAFE, 110); if (a && !man) man = new Walker(root, { x: 8027.1, y: 0.12, z: 7423.6, yaw: -0.5, kind: 'm_hoodie', seed: 8810 }); else if (!a && man) man = drop(man);
      const b = tower() && near(x, z, DOOR, 120); if (b && !guide) guide = new Walker(root, { x: DOOR[0] + 2.6, y: 0.1, z: DOOR[1] - 0.4, yaw: PI - 0.2, kind: 'm_staff', seed: 8811 }); else if (!b && guide) guide = drop(guide);
    },
    at(x, z) {
      if (climb.on || sway) return null;
      if (near(x, z, SALON.at, 3.4)) return salon() ? { text: '⚙ Industriesalon Schöneweide', fn: () => ctx.enterRoom(() => new Salon(ctx), 'Industriesalon Schöneweide', { x: SALON.at[0], z: SALON.at[1], yaw: SALON.yaw }) } : shut('⚙ Industriesalon', 'Industriesalon Schöneweide', 'Tue to Sun 10 to 18 · free, and there is a box for coins');
      if (near(x, z, DOOR, 3.8)) return tower() ? { text: save.top === ctx.clock.dayNumber ? '🏭 Up the tower again' : `🏭 Up the tower · ${eur(500)}`, fn: () => { if (save.top === ctx.clock.dayNumber || ctx.pay(500, 'the tower')) climb.start(); } } : shut('🏭 Tower of the Behrensbau', 'Peter-Behrens-Bau, the tower', 'With a key from the guide · Thu to Sun 11 to 18');
      if (near(x, z, HALL_DOOR, 3.6)) return hall() ? { text: '🏚 Go into the empty hall', fn: () => ctx.enterRoom(() => new Hall(ctx), 'Rathenau-Hallen', { x: HALL_DOOR[0], z: HALL_DOOR[1], yaw: HALL_YAW }) } : shut('🏚 Rathenau-Hallen', 'Rathenau-Hallen', 'The gate is open Fri to Sun 12 to 20');
      if (cafe()) for (let i = 0; i < 4; i++) if (near(x, z, COUNTER[i], 1.05)) { const [id, n, c, e] = ITEMS[i]; return { text: `${e} ${n} · ${eur(c)}`, fn: () => buy(id) }; }
      if (!cafe() && near(x, z, CAFE, 3.2)) return shut('☕ Kranhaus Café', 'Kranhaus Café', warm() ? 'Wed to Sun 10 to 21' : 'Wed to Sun 10 to 18');
      if (cafe() && near(x, z, TABLE, 3)) return { text: '🪑 Sit by the water (15 min)', fn: () => { ctx.time(15); Snd.creak(); title('By the water', ['A barge with sand goes by, so slowly that you get to know the skipper.', 'The hook over your head has carried copper, coal and once, they say, a piano. Now it carries a flower pot.', 'On the other bank somebody is practising the trumpet. The river takes out the wrong notes.', 'The river bends here like a knee, and that is also what it is called: Spreeknie.'][Math.floor(ctx.clock.minute / 15) % 4], 9000); } };
      if (near(x, z, MID, 7)) return { text: 'Stand still and feel the bridge', fn: feel };
      if (near(x, z, KRAN, 7)) return { text: '🏗 Look up at the hook', fn: () => title('Kranbahn', 'Copper wire went out here by the ton, down to the ships. The hook has been hanging at this height for years, and you still walk a little faster under it.', 8500) };
      if (near(x, z, PRESS, 4)) return { text: 'Stahlpresse, 1936', fn: () => title('Stahlpresse', 'Built in 1936, retired on the lawn. It could press anything flat except itself.', 7000) };
      if (near(x, z, [GRAB[0], GRAB[1] + 4], 7)) return { text: 'Read', fn: () => title('Family grave of the Rathenaus', 'Emil Rathenau, who founded the AEG, died in 1915. His son Walther Rathenau, foreign minister of the Republic, was murdered on 24 June 1922 by right-wing extremists, on the way from his house to the ministry. The tomb is by Alfred Messel.', 14000) };
      return null;
    },
    sleep() { climb.sleep(); if (sway) { const a = sway; sway = null; if (ctx.ground()?.act === a) ctx.ground().stop(); } man = drop(man); guide = drop(guide); root.removeFromParent(); held.clear(); },
    climb, status: () => ({ climbing: climb.on, café: !!man, guide: !!guide, walls: held.size }),
  };
}
