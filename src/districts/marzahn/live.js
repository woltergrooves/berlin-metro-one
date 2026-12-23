// Berlin Life — marzahn/live: what you can do between the Kienberg and the old village. Cable car, Wolkenhain and sledge run (ride.js), the maze against the
// clock, the mill that wants to be turned into the wind, rooms (rooms.js), and the walls you bump into.
import { Ride } from './ride.js';
import { Flat, Tea, Gallery } from './rooms.js';
import { STATIONS, DIR } from './rope.js';
import { CAFE, cloudMat } from './kienberg.js';
import { BELL, MAZE_GATE, MAZE_IN, TEA } from './garten.js';
import { CHURCH, FLAT, MILL, RATHAUS, sails } from './alt.js';
import { SCHLOSS } from './schloss.js';
import { MAZE, MAZE_AT } from './data.js';
import { pick, rnd, turn, world, TAU } from './lib.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function create(ctx) {
  const S = ctx.city.stream, C = ctx.clock, save = ctx.save, me = ctx.game.player, title = (t, l, ms = 6500) => ctx.title().show(t, l, ms), hour = () => C.minute / 60, ride = new Ride(ctx, title), summer = () => ctx.season.month >= 4 && ctx.season.month <= 10; let t1 = 0, maze = null, push = null, spin = 0;
  // ── Walls: hedges, the café, the round halves of the top station. The tiles forget them when they go ──
  const WALLS = [], ring = (P, x = 0, z = 0) => P.forEach((p, i) => { const q = P[(i + 1) % P.length]; WALLS.push([p[0] + x, p[1] + z, q[0] + x, q[1] + z]); }); for (const [o, h] of MAZE) for (const P of [o, ...h]) ring(P, ...MAZE_AT); ring(CAFE); { const T = [[11706.8, -1381.4], [11707.4, -1385.2], [11709.3, -1388.4], [11713, -1392.4], [11724, -1387.7], [11724, -1383.7]], U = [[11715.3, -1362.7], [11714.5, -1361.7], [11712.8, -1359.7], [11709.7, -1357.3], [11699.5, -1361.8], [11699.8, -1366.6]]; for (const P of [T, U]) for (let i = 1; i < P.length; i++) WALLS.push([...P[i - 1], ...P[i]]); }
  for (const [k, L, W] of [['k', 33, 17.6], ['g', 64, 20.4]]) { const d = k === 'k' ? DIR.k : [-DIR.g[0], -DIR.g[1]], s = STATIONS[k], P = (u, v) => [s.x + d[0] * u - d[1] * v, s.z + d[1] * u + d[0] * v], b = -L / 2 + 0.3; WALLS.push([...P(b, -W / 2 + 1.2), ...P(b, W / 2 - 1.2)]); }
  const held = new Map(), solid = (x, z) => { for (const q of WALLS) { const X = (q[0] + q[2]) / 2, Z = (q[1] + q[3]) / 2; if (Math.abs(X - x) > 160 || Math.abs(Z - z) > 160) continue; const t = S.tileAt?.(q[0], q[1]); if (t && held.get(q) !== t && S.block(...q)) held.set(q, t); } };

  // ── The mill ── every day the wind comes from somewhere else; whoever turns the house first gets it for the day
  const wind = d => turn(Math.floor(rnd(d, 77) * 16) / 16 * TAU), millYaw = () => (save.mill === C.dayNumber ? wind(C.dayNumber) : wind(C.dayNumber - 1)), grinding = () => save.mill === C.dayNumber || hour() >= 13 && hour() < 16;
  function mill(dt) {
    const m = sails.o, g = m?.parent; if (!g?.parent) return; let to = millYaw(); if (push) { push.t += dt; const k = Math.min(1, push.t / 7); to = push.a + turn(push.b - push.a) * k * k * (3 - 2 * k); if (k >= 1) { push = null; save.mill = C.dayNumber; save.turns = (save.turns || 0) + 1; ctx.store(); ctx.rep(2, 'You turned a house'); title('She runs', save.turns === 1 ? 'Four arms full of wind. Inside the stones start to talk.' : 'By now the miller only says “tail pole” and points at you.'); } } g.rotation.y = to; if (grinding() && !push) spin += dt * (0.35 + Math.min(40, ctx.season.wind || 10) * 0.022); m.rotation.z = -spin;
  }
  const tail = () => { const m = sails.o?.parent, a = m ? m.rotation.y : MILL.yaw; return [MILL.x - Math.sin(a) * 9.6, MILL.z - Math.cos(a) * 9.6]; };

  // ── The maze ── the clock starts when you go in, and stops at the bell
  const HULL = [11291.5, -1783, 19];
  function watch(x, z) {
    if (!maze) return; const d = Math.hypot(x - HULL[0], z - HULL[1]); const t = (performance.now() - maze.t) / 1000; if (d > 38) { if (!maze.done) ctx.say(t > 60 ? 'Out again. The bell has not heard from you' : 'That was the entrance'); maze = null; return; } if (!maze.done) { const m = Math.floor(t / 90); if (m > maze.n) { maze.n = m; ctx.say(pick(['Somebody laughs, one hedge further on', 'You know this corner. It knows you too', 'A child runs past. Then again, the other way round', 'You hear the cable car. It would know the way'], m)); } }
  }
  const bell = () => { const t = maze && !maze.done ? (performance.now() - maze.t) / 1000 : 0; if (maze) maze.done = true; if (!t) return title('Ding', 'Everybody in the hedges now knows that somebody has made it.'); const best = !save.maze || t < save.maze; if (best) save.maze = t; save.bells = (save.bells || 0) + 1; ctx.store(); if (save.bells === 1) ctx.rep(3, 'You found the middle'); title(`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, best ? 'Your best time. Now the harder half: out again.' : `Your best is ${Math.floor(save.maze / 60)}:${String(Math.floor(save.maze % 60)).padStart(2, '0')}. The hedges have not moved, whatever you say.`); };

  // ── The yellow button ──
  const ticket = () => save.seil === C.dayNumber, enter = (make, name, door) => ctx.enterRoom(make, name, door), D = (x, z, X, Z) => Math.hypot(x - X, z - Z);
  function board(k) {
    if (!ride.open) return { text: '🚡 The cable car is asleep', fn: () => title('Seilbahn', ctx.season.month >= 4 && ctx.season.month <= 9 ? 'Daily from ten to seven.' : 'In winter daily from ten to half past four.') }; if (!ticket()) return { text: '🎫 Cable car, there and back · €7.50', fn: () => { if (ctx.pay(750, 'the cable car')) { save.seil = C.dayNumber; ctx.store(); title('Seilbahn', 'Good for the whole day, in both directions. Look which way you are facing when you get in at the top.'); } } };
    let back = k === 'g' ? 1 : 0; if (k === 'w') { const lx = -Math.sin(me.yaw), lz = -Math.cos(me.yaw); back = lx * DIR.g[0] + lz * DIR.g[1] >= -lx * DIR.k[0] - lz * DIR.k[1] ? 0 : 1; } return { text: `🚡 Get in · ${back ? (k === 'g' ? 'Wolkenhain, Kienbergpark' : 'Kienbergpark') : k === 'k' ? 'Wolkenhain, Gärten der Welt' : 'Gärten der Welt'}`, fn: () => ride.board(k, back) };
  }
  const bobOpen = () => hour() >= 10.5 && hour() < Math.min(18, ctx.season.down + 0.2);
  function hill(x, z) {
    if (D(x, z, 11776.5, -1458.3) < 3) return { text: '🥾 Up the stairs, 112 steps', fn: () => ride.up('stairs') }; if (D(x, z, 11758, -1489.5) < 4) return { text: '🛗 Lift to the Wolkenhain', fn: () => ride.up('lift') };
    if (D(x, z, 11745, -1487) < 5) return hour() >= 10 && hour() < 18 ? { text: '☕ Coffee with a hill · €3.20', fn: () => { if (ctx.pay(320, 'the coffee')) { ctx.give('kaffee'); ctx.time(3); ctx.say(pick(['☕ “Up is free, down is free, coffee is three twenty”', '☕ She draws a small cloud on the lid', '☕ The wind drinks the first sip'], C.dayNumber + Math.floor(C.minute / 30))); } } } : { text: 'The café is closed', fn: () => ctx.say('Chairs on tables. The cloud stays open') };
    if (D(x, z, 11825, -1469) < 7) return bobOpen() ? { text: `🛷 Down the hill · €3.50${save.bob ? ` · best ${save.bob.toFixed(1)} s` : ''}`, fn: () => { if (ctx.pay(350, 'the sledge run')) ride.sledge(); } } : { text: 'The sledges are chained up', fn: () => ctx.say('Daily from half past ten until six, or until it gets dark') }; return null;
  }
  function gardens(x, z) {
    const [a, b] = world(TEA, 0, 6.4); if (D(x, z, a, b) < 3.4) return summer() && hour() >= 10.5 && hour() < 18 ? { text: '🍵 Into the tea house', fn: () => enter(() => new Tea(ctx), 'Teehaus zum Osmanthussaft', { x: a, z: b, yaw: TEA.yaw }) } : { text: '🍵 Look through the lattice', fn: () => title('Teehaus', summer() ? 'Open from half past ten to six. The cups are drying upside down.' : 'Open again in April. The cups stand upside down, and somebody has left one tin on the counter.') };
    if (D(x, z, 11427, -1652) < 3) return { text: '🌉 Why has the bridge got corners?', fn: () => title('Zigzag bridge', 'Bad spirits can only walk straight on, they fall into the water here. The carp are said to be used to it.') }; if (D(x, z, ...BELL) < 2.2) return { text: '🔔 Ring the bell', fn: bell }; if (D(x, z, ...MAZE_GATE) < 1.5) return { text: '🌿 Out through the gate', fn: () => { if (!maze?.done) ctx.say('Out again. The bell has not heard from you'); maze = null; ctx.through({ x: MAZE_IN[0], z: MAZE_IN[1], yaw: Math.PI / 2 - Math.PI }, 'Gärten der Welt'); } }; if (D(x, z, ...MAZE_IN) < 3.4) return { text: `🌿 The maze${save.maze ? ` · best ${Math.floor(save.maze / 60)}:${String(Math.floor(save.maze % 60)).padStart(2, '0')}` : ''}`, fn: () => { ctx.through({ x: MAZE_GATE[0], z: MAZE_GATE[1], yaw: -Math.PI / 2 }, 'Irrgarten'); maze = { t: performance.now(), n: 0 }; title('Irrgarten', 'Two metres of yew on both sides. In the middle hangs a bell. The sign says a quarter of an hour, the sign is an optimist.'); } }; return null;
  }
  function village(x, z) {
    const [a, b] = tail(); if (D(x, z, a, b) < 3.6 && !push) return save.mill === C.dayNumber ? { text: grinding() ? '🌾 Buy a bag of flour · €2.50' : '…', fn: () => { if (ctx.pay(250, 'the flour')) { ctx.give('mehl'); ctx.say('🌾 One kilo, still warm'); } } } : { text: '💨 Push the tail pole (10 min)', fn: () => { push = { t: 0, a: sails.o.parent.rotation.y, b: wind(C.dayNumber) }; ctx.time(10); ctx.say('A whole house on one post. Lean on it. No, more'); } }; if (D(x, z, MILL.x, MILL.z) < 7.5) return { text: '👂 Listen to the mill', fn: () => title('Bockwindmühle', grinding() ? 'Wood on wood, a sieve that shakes, and somewhere a sack that is getting heavier.' : 'She stands with her back to the wind and creaks. Behind her the tail pole waits for a volunteer.') };
    { const [p, q] = world(CHURCH, -15.6, -0.4); if (D(x, z, p, q) < 3) return { text: '⛪ Read the board', fn: () => title('Dorfkirche Marzahn', 'Friedrich August Stüler drew it, in 1871 it was ready, and he did not live to see it. Around it the village has kept its shape for seven hundred years.') }; } return null;
  }
  function flat(x, z) { const [a, b] = world(FLAT, 0, 1.4); if (D(x, z, a, b) > 3) return null; const go = () => enter(() => new Flat(ctx), 'Museumswohnung WBS 70 · 61 m²', { x: a, z: b, yaw: FLAT.yaw }), sunday = C.weekday === 6 && hour() >= 14 && hour() < 16; if (sunday) return { text: '🚪 Into the museum flat · free', fn: go }; return hour() >= 8 && hour() < 20 ? { text: '🔔 Ring for the caretaker (10 min)', fn: () => { ctx.time(10); ctx.say('“Sundays from two to four! … Well. As you are here. Shoes!”'); go(); } } : { text: 'Museum flat', fn: () => title('Museumswohnung WBS 70', 'Sundays from two to four, otherwise by appointment. Behind the door with the fourth bell it is 1986.') }; }
  function castle(x, z) {
    const [a, b] = world(SCHLOSS, -0.7, 16.6); if (D(x, z, a, b) < 4) { const w = C.weekday, o = w !== 1 && (w === 4 ? hour() >= 12 && hour() < 21 : hour() >= 10 && hour() < 18); return o ? { text: '🖼️ Into the gallery · free', fn: () => enter(() => new Gallery(ctx), 'Schloss Biesdorf · Gallery', { x: a, z: b, yaw: SCHLOSS.yaw }) } : { text: 'The gallery is closed', fn: () => title('Schloss Biesdorf', w === 1 ? 'Tuesdays the pictures have the house to themselves.' : `Today, ${DAYS[w]}, ${w === 4 ? 'from twelve to nine' : 'from ten to six'}.`) }; }
    if (D(x, z, 10209, 1269) < 5) return { text: '🧊 What was here?', fn: () => title('Ice cellar', 'In winter they sawed blocks out of the pond over there. With enough straw some of it lasted until August.') }; return null;
  }
  const office = (x, z) => { const [a, b] = world(RATHAUS, -44, -0.4); if (D(x, z, a, b) > 5) return null; return C.weekday < 5 && hour() >= 8 && hour() < 16 ? { text: '🎫 Take a number', fn: () => { ctx.time(20); title(`Number ${140 + Math.floor(rnd(C.dayNumber, 5) * 200)}`, 'They are at 87. The man next to you unpacks a sandwich, a crossword and a cushion. He has done this before.'); } } : { text: 'The town hall is closed', fn: () => title('Rathaus Marzahn', 'Opened in 1988, a listed building today. The people in it start at eight.') }; };
  const beam = () => { const n = globalThis.BerlinRender ? Math.max(0, Math.min(1, (0.5 - globalThis.BerlinRender.daylight) * 2.4)) : 0, m = cloudMat(); m.emissiveIntensity = 0.04 + n * 0.62; const h = (C.minute / 95 + C.dayNumber * 0.31) % 1; m.emissive.setHSL(h, 0.5 * n, 0.62); };
  return {
    update(dt, eye, x, z) { ride.update(dt, eye, x, z); if ((t1 -= dt) < 0) { t1 = 0.6; if (!ride.now) solid(x, z); beam(); } if (D(x, z, MILL.x, MILL.z) < 900) mill(dt); if (Math.abs(x - 11291) < 60 && Math.abs(z + 1783) < 60 || maze) watch(x, z); },
    at(x, z) {
      if (ride.now) return null; if (z > 900) return castle(x, z); if (x < 9200) return office(x, z); if (z < -2200) return x < 10800 ? village(x, z) : null; if (x > 12540 && x < 12590) return flat(x, z);
      for (const k of ['k', 'w', 'g']) { const s = STATIONS[k], dx = x - s.x, dz = z - s.z, d = k === 'k' ? DIR.k : DIR.g, u = Math.abs(dx * d[0] + dz * d[1]), v = Math.abs(dz * d[0] - dx * d[1]); if (u < (k === 'g' ? 40 : k === 'k' ? 27 : 17) && v < (k === 'w' ? 16 : 12)) return board(k); }
      return (x > 11690 && x < 11850 && z < -1430 ? hill(x, z) : null) || (x < 11520 ? gardens(x, z) : null);
    },
    sleep() { ride.sleep(); }, status: () => ({ ...ride.status(), maze: !!maze, walls: held.size }),
  };
}
