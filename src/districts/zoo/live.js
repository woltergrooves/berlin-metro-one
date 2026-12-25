// Berlin Life — zoo/live: what moves here and what you can do: the animals, both gates, six feedings by the clock, a card with ten holes, the lock (lock.js), the early shift
// (morning.js), kiosk, beer garden and all doors. Feeding times, prices and people are ours.
// save: { ticket, aq, co (days they were paid), card (bits), friend (you own the green cap), lock, dot, dotWeek, round, shifts, calf }
import { THREE, Build, M, PI, rnd, toCity, inside } from './lib.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { Herd, SeaLions, crowd } from './beasts.js';
import { YARD, ROCK, CAGE, GARDEN, GATES, MEALS, mealAt, hhmm, open, HIPPO, AQUA, KRUG, WITT, CLOCK_DOOR } from './map.js';
import { SOLID, LOOKS, nameOf, plant } from './garden.js';
import { PERCH, SEATS, AQUA_DOOR, HIPPO_DOOR } from './houses.js';
import { AM, AM_DOOR, WITT_DOOR, TABLES } from './town.js';
import { Aquarium, Hippos, Hall, Photos, WaterClock } from './rooms.js';
import { morning, STAFF } from './morning.js';
import { Lock, CRANK } from './lock.js';

export const ITEMS = [['zoo_brezel', 'Pretzel with coarse salt', 250, '🥨'], ['zoo_eis', 'Ice on a stick', 320, '🍦'], ['zoo_karte', 'Postcard with an elephant in the fog', 150, '🖼️'], ['zoo_kappe', 'A keeper’s green cap', 0, '🧢']];
const near = (x, z, a, b, r) => (x - a) * (x - a) + (z - b) * (z - b) < r * r, eur = c => `€${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
const door = (o, [x, z], yaw) => { const [a, b] = toCity(o, x, z); return { x: a, z: b, yaw: (o.yaw || 0) + yaw }; }, HD = door(HIPPO, HIPPO_DOOR, HIPPO_DOOR[2]), AD = door(AQUA, [AQUA_DOOR[0], 20.6], 0), WD = door(WITT, [WITT_DOOR[0], -24.6], PI), CD = door(AM, [AM_DOOR[0], 20.4], 0), KIOSK = [-4727.4, 1277.2];
const BRANCH = [[-4, 4, 1, 0.4, 2.4], [-4, 5, 1, 2.6, 2], [-4, 3, 1, 4.4, 1.8], [5, 4.2, -1, 1.2, 2.3], [5, 5.3, -1, 3.4, 2.1], [5, 3.2, -1, 5.3, 2]].map(([x, y, z, a, l]) => { const [X, Z] = toCity(CAGE, x + Math.cos(a) * l * 0.8, z + Math.sin(a) * l * 0.64); return [X - CAGE.x, y + 0.42, Z - CAGE.z]; });
/** Who lives where: how many, then what Herd needs. */
const HERDS = {
  giraffe: [3, { v: 0.8, step: 2.3, graze: 0.3, stay: 14, size: i => [1, 0.94, 0.9][i] }], antelope: [5, { v: 0.7, step: 1.1, graze: 1.75, stay: 11 }], elephant: [4, { v: 0.6, step: 2.1, graze: 0.14, stay: 16, swing: 0.3, wide: 1.7, size: i => [1.05, 0.98, 0.94, 0.5][i] }],
  panda: [1, { v: 0.45, step: 0.9, graze: 0.5, stay: 20 }], bison: [5, { v: 0.5, step: 1.3, graze: 0.75, stay: 18 }], lion: [2, { v: 0.5, step: 1.2, graze: 0, stay: 45 }], flamingo: [14, { v: 0.32, step: 0.6, graze: 2.2, stay: 12 }], gorilla: [3, { v: 0.45, step: 1, graze: 0.25, stay: 25, size: i => [1.1, 0.9, 0.6][i] }],
  baboon: [8, { v: 1.7, stay: 14, perch: PERCH, C: [ROCK.x, ROCK.z], size: i => 1.25 - (i % 4) * 0.17 }], penguin: [8, { v: 0.3, step: 0.32, graze: 0.5, stay: 7, waddle: 0.14, swing: 0.6 }], bird: [9, { v: 5, stay: 9, perch: BRANCH, C: [CAGE.x, CAGE.z], fly: true, size: () => 1.5 }],
};
const MID = Object.fromEntries(Object.entries(YARD).map(([k, y]) => [k, [y.P.reduce((a, p) => a + p[0], 0) / y.P.length, y.P.reduce((a, p) => a + p[1], 0) / y.P.length]])); MID.bird = [CAGE.x, CAGE.z];
const FOOD = { panda: ['#7cab46', '#6f9a3e'], giraffe: ['#5f8a3c', '#7f9f4a'], elephant: ['#7a2646', '#c9ad5c'], penguin: ['#9fb0b8', '#8a9ca6'], baboon: ['#6f9a3e', '#e0792c'], sealion: ['#9fb0b8', '#8a9ca6'] };

export function create(ctx) {
  const root = new THREE.Group(), S = ctx.city.stream, save = ctx.save, H = {}, W = {}, C = {}, held = new Map(); root.name = 'District_Zoo'; ctx.city.root.add(root); let slow = 0, px = 0, pz = 0, T = 0, sea = null, sit = null, lock = null, meal = null, pile = null, said = 0, clap = 0;
  const h = () => ctx.hour, day = () => ctx.clock.dayNumber, cityDay = () => ctx.clock.cityDay, title = (a, b, ms = 7500) => ctx.title().show(a, b, ms), hours = () => open(ctx.season.down), isOpen = () => h() >= 9 && h() < hours()[1], dry = () => ctx.season.rain < 0.25 && ctx.season.snowing < 0.3, M0 = morning(ctx, { root, title });
  const wall = L => { for (const q of L) { if (Math.abs(q[0] - px) > 260 || Math.abs(q[1] - pz) > 260) continue; const t = S.tileAt(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  const pass = () => save.friend || save.ticket === day(), who = (id, on, o) => { if (on && !W[id]) W[id] = Object.assign(new Walker(root, { y: 0.03, ...o }), o.more); else if (!on && W[id]) { W[id].drop(); delete W[id]; } }, many = (id, on, key, f) => { if (!on) { C[id]?.dispose(); delete C[id]; return; } const c = (C[id] ||= new StillCrowd(root, { max: 24, shadow: false })); if (c.key !== key) { c.key = key; c.set(f()); } };
  // ── Animals ──
  function animals(x, z) {
    const out = h() > 8.3 && h() < hours()[1] + 0.6; for (const [k, [n, o]] of Object.entries(HERDS)) { const d = Math.hypot(MID[k][0] - x, MID[k][1] - z); if (d < 190 && !H[k]) H[k] = new Herd(root, k, n, { P: YARD[k]?.P, ...o }); else if (d > 240 && H[k]) { H[k].dispose(); delete H[k]; } if (H[k]) { H[k].on = k === 'giraffe' ? out && M0.out : out || k === 'elephant' && M0.elephants; H[k].meal = meal?.id === k ? meal.eat : k === 'elephant' && M0.elephants ? MEALS[2].eat : null; } }
    const d = Math.hypot(-4629 - x, 1068 - z); if (d < 190 && !sea) sea = new SeaLions(root, SEATS); else if (d > 240 && sea) { sea.dispose(); sea = null; } sea?.seat(meal?.id === 'sealion' || clap > 0); const p = Math.hypot(MID.panda[0] - x, MID.panda[1] - z) < 160; if (p && !sit) sit = crowd(root, 'pandasit', 1); else if (!p && sit) { sit.dispose(); sit = null; } if (sit) sit.m.visible = out;
    // no dogs in the garden: the city sends some into every park
    const D = ctx.city.life?.animals?.dogs; if (D) for (const [k, q] of D) if (inside(GARDEN, q.x, q.z)) { S.block(q.x - 0.1, q.z, q.x + 0.1, q.z); q.o?.drop(); q.b?.drop(); D.delete(k); }
  }
  // ── Feeding: a keeper with a bucket, a heap, people who watch ──
  function feeding(x, z) {
    const m = isOpen() ? mealAt(h()) : null, q = m && near(x, z, m.x, m.z, 130) ? m : null; if (q === meal) return; meal = q; if (pile) { pile.removeFromParent(); pile.traverse(o => o.geometry?.dispose()); pile = null; } who('keeper', false); many('crowd', false); if (!q) return; said = 0;
    const dx = q.eat[0] - q.x, dz = q.eat[1] - q.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), P = (u, v) => [q.x + dz / d * u + dx / d * v, q.z - dx / d * u + dz / d * v], K = P(3.1, 0.2), k = new Build(), f = FOOD[q.id]; k.cyl('#d8b23a', 0.15, 0.2, 0.34, K[0] + 0.5, 0, K[1], 12); if (q.id !== 'sealion') for (let i = 0; i < 16; i++) k.add(new THREE.ConeGeometry(0.1, 0.5 + rnd(i) * 0.3, 5).rotateZ(1.2 + rnd(i, 2)), f[i % 2], q.eat[0] + (rnd(i, 3) - 0.5) * 1.1, 0.12 + rnd(i, 4) * 0.12, q.eat[1] + (rnd(i, 5) - 0.5) * 1.1, i); pile = new THREE.Group(); pile.add(k.mesh(M.plain())); root.add(pile);
    who('keeper', true, { x: K[0], z: K[1], yaw: a, kind: q.id === 'giraffe' || q.id === 'baboon' ? 'm_shirt' : 'f_sweater', seed: 8815, more: { talk: true } }); many('crowd', true, q.id, () => { const L = []; for (let i = 0; i < 10; i++) { const u = (i % 2 ? 1 : -1) * (1.7 + (i >> 1) * 0.85), [A, B] = P(u > 2.4 && u < 4.2 ? u + 2 : u, -0.6 - rnd(i, 3) * 1.6); if (S.free(A, B, 0.4)) L.push([A, 0.02, B, a + (rnd(i) - 0.5) * 0.5, ['stand', 'talk', 'phone', 'stand'][i % 4], i * 5 + 1]); } return L; });
  }
  const watch = m => { const l = m.say[said++ % m.say.length]; if (m.id === 'sealion') sea?.bark(said % 3); ctx.time(3); title(`${nameOf(m.id)[0]} · ${m.food}`, l); punch(m.id); };
  /** A hole in the card for every kind you have stood in front of. */
  function punch(id) { const i = LOOKS.findIndex(q => q.id === id), c = save.card || 0; if (i < 0 || c >> i & 1) return; save.card = c | 1 << i; ctx.store(); const n = LOOKS.filter((_, q) => save.card >> q & 1).length; ctx.say(`🎟 Hole ${n} of ${LOOKS.length} in the card`); if (n === LOOKS.length) { ctx.give('zoo_karte'); ctx.rep(2, 'Ten animals, ten holes'); } }
  // ── Doors ──
  const room = (make, n, d) => ctx.enterRoom(make, n, d), paid = (k, cents, what) => { if (save[k] === day() || k === 'aq' && save.friend) return true; if (!ctx.pay(cents, what)) return false; save[k] = day(); ctx.store(); return true; };
  function gate(g) { const lion = g.n === 'Löwentor'; if (!isOpen()) { if (lion && h() >= 6.4 && h() < 9 && !M0.step) return ['🧤 Early shift: two hands wanted', M0.start]; if (lion && h() >= 6.4 && h() < 9 && M0.step !== 'done') return ['🧤 In through the staff door', () => ctx.through({ x: g.X, z: g.Z, yaw: g.yaw - PI }, 'Zoologischer Garten')]; return [`${g.n} · open 9:00 to ${hhmm(hours()[1])}`, () => { title(g.n, h() >= 6 && h() < 9 ? 'A note in the box: “Two hands wanted for the early shift. Löwentor, from half past six. Krollmann.”' : 'Shut. Somewhere behind it something large turns over in its sleep.'); if (h() >= 6 && h() < 9 && !lion) ctx.go(STAFF[0], STAFF[1], 'Löwentor'); }]; } return [pass() ? '🎟 Into the zoo' : '🎟 Into the zoo · €19', () => { if (!pass()) { if (!ctx.pay(1900, 'the ticket')) return; save.ticket = day(); ctx.store(); } ctx.through({ x: g.X, z: g.Z, yaw: g.yaw - PI }, 'Zoologischer Garten'); }]; }
  const THINGS = [
    ...GATES.map(g => ({ x: g.x, z: g.z, r: g.r, f: () => gate(g) })), ...GATES.map(g => ({ x: g.X, z: g.Z, r: 3, f: () => ['🚪 Out to the city', () => ctx.through({ x: g.x, z: g.z, yaw: g.out - PI }, g.n)] })),
    { ...AD, r: 3.2, f: () => (h() >= 9 && h() < 18 ? [save.friend || save.aq === day() ? '🐠 Into the aquarium' : '🐠 Into the aquarium · €16', () => paid('aq', 1600, 'the aquarium') && room(() => new Aquarium(ctx), 'Aquarium', AD)] : ['🐠 Aquarium · open 9:00 to 18:00', () => title('Aquarium', 'Through the glass a blue light. Inside they do not know that it is evening.')]) },
    { ...HD, r: 3.2, f: () => (h() >= 7 && h() < hours()[1] ? ['🦛 Into the hippo house', () => room(() => new Hippos(ctx), 'Flusspferdehaus', HD)] : ['🦛 Hippo house · closed', () => title('Flusspferde', 'Behind the glass it is dark. Now and then a bubble comes up.')]) },
    { ...WD, r: 3.4, f: () => (h() >= 4.5 || h() < 1 ? ['🚇 Into the station hall', () => room(() => new Hall(ctx), 'U-Bahnhof Wittenbergplatz', WD)] : null) },
    { ...CD, r: 3.2, f: () => (h() >= 11 && h() < 20 ? [save.co === day() ? '📷 Into C/O Berlin' : '📷 Into C/O Berlin · €10', () => paid('co', 1000, 'the photographs') && room(() => new Photos(ctx), 'C/O Berlin', CD)] : ['📷 C/O Berlin · open 11:00 to 20:00', () => title('C/O Berlin', 'In the dark room behind the door eight pictures hang and look at each other.')]) },
    { ...CLOCK_DOOR, r: 3, f: () => (h() >= 8 && h() < 22 ? ['💧 Into the Europa-Center: the water clock', () => room(() => new WaterClock(ctx), 'Europa-Center', CLOCK_DOOR)] : null) },
    { x: CRANK[0], z: CRANK[1], r: 3.6, f: () => (lock ||= new Lock(ctx, root, title)).text() },
    { x: KIOSK[0], z: KIOSK[1], r: 2.4, f: () => { if (!isOpen()) return null; const ice = ctx.season.temp > 14, [id, n, c, e] = ITEMS[ice ? 1 : 0]; return [`${e} ${n} · ${eur(c)}`, () => { if (!ctx.pay(c, ice ? 'the ice' : 'the pretzel')) return; ctx.give(id); title('Kiosk', ice ? ['“Eat it on this side of the path. The other side belongs to the sparrows.”', '“Vanilla or chocolate? Too late, vanilla.”'][cityDay() % 2] : ['“The salt is for you, the crumbs are for the sparrows. They have a list.”', '“Still warm. I am too, but only because of the oven.”'][cityDay() % 2]); }]; } },
  ];
  const beer = (x, z) => { if (h() < 11 || h() >= 23 || !dry() || ctx.season.temp < 9 || !near(x, z, KRUG.x, KRUG.z, 48)) return null; for (const [a, b] of TABLES) if (near(x, z, a, b, 1.9)) return { text: '🍺 Sit down · a beer under the lamps · €4.90', fn: () => { if (!ctx.pay(490, 'the beer')) return; ctx.time(30); title('Schleusenkrug', ['Behind the hedge the lock rushes, over it an S-Bahn, and from the zoo somebody answers both.', 'At the next table they bet which boat will scrape the wall. All three win.', 'A man asks if the seat is free. He sits down, says nothing for half an hour, and thanks you for the conversation.'][cityDay() % 3]); } }; return null; };
  const animalAt = (x, z) => {
    if (meal && near(x, z, meal.x, meal.z, meal.r)) return { text: `🪣 ${nameOf(meal.id)[0]}: ${meal.food}`, fn: () => watch(meal) }; for (const q of LOOKS) { if (!near(x, z, q.x, q.z, q.r)) continue; const [n, l] = nameOf(q.id), m = MEALS.find(e => e.id === q.id), out = h() > 8.3 && h() < hours()[1] + 0.6; if (!out) return { text: `🌙 ${n} · asleep indoors`, fn: () => title(n, 'The yard is empty. On the ground lies a leaf that nobody wanted.') };
      if (q.id === 'sealion' && save.card >> LOOKS.indexOf(q) & 1 && clap <= 0) return { text: '👏 Clap twice', fn: () => { clap = 14; sea?.seat(true); sea?.bark(0); title('Applause', ['Three heads come out of the water. One of them claps back, in time.', 'They climb onto their rocks and wait. So do you. Somebody has to begin.', 'You clap. They clap. A school class claps. Nobody knows any more who started it.'][(said++) % 3]); } }; return { text: `🔎 ${n}${m ? ` · fed at ${hhmm(m.h)}` : ''}`, fn: () => { title(n, l, 9000); punch(q.id); } }; } return null; };
  return {
    update(dt, eye, x, z) {
      px = x; pz = z; T += dt; clap = Math.max(0, clap - dt); for (const q of Object.values(H)) q.update(dt); sea?.update(dt); if (sit?.m.visible) { const c = Math.sin(T * 1.7); sit.set(0, -4809.6, 0.02, 1184.8, -1.74, 1, c > 0 ? T * 5 : 0, c > 0 ? 0.16 : 0, 0.12 + c * 0.07, Math.sin(T * 0.21) * 0.35); sit.done(); } for (const w of Object.values(W)) w.update(dt, eye, 60); for (const c of Object.values(C)) c.update(dt); lock?.update(dt, eye); M0.update(dt, eye, x, z);
      if ((slow -= dt) > 0) return; slow = 0.6; wall(SOLID); feeding(x, z); animals(x, z); M0.slow(x, z); const l = near(x, z, CRANK[0], CRANK[1], 210); if (l && !lock) lock = new Lock(ctx, root, title); else if (!l && lock) { lock.dispose(); lock = null; }
      const k = near(x, z, KRUG.x, KRUG.z, 110) && h() >= 11 && h() < 23 && dry() && ctx.season.temp > 9; many('krug', k, `${h() | 0}`, () => { const L = []; TABLES.forEach(([a, b, y], i) => { for (let s = 0; s < 4; s++) if (rnd(i, s, h() | 0) < (h() > 17 ? 0.4 : 0.22)) { const v = s < 2 ? 0.72 : -0.72, u = s % 2 ? 0.5 : -0.5; L.push([a + Math.cos(y) * u + Math.sin(y) * v, 0.02, b - Math.sin(y) * u + Math.cos(y) * v, y + (v > 0 ? PI : 0), 'sit', i * 4 + s]); } }); return L; });
      for (const [a, b] of [[0, 0], [250, 0], [-250, 0], [0, 250], [0, -250]]) { const t = S.tileAt(x + a, z + b); if (t) plant(S, t); }
    },
    at(x, z) { const m = M0.at(x, z); if (m) return m; for (const o of THINGS) if (near(x, z, o.x, o.z, o.r)) { const a = o.f(); if (a) return { text: a[0], fn: a[1] || (() => {}) }; } return beer(x, z) || animalAt(x, z); },
    sleep() { M0.sleep(); for (const q of Object.values(H)) q.dispose(); sea?.dispose(); sit?.dispose(); lock?.dispose(); for (const w of Object.values(W)) w.drop(); for (const c of Object.values(C)) c.dispose(); pile?.traverse(o => o.geometry?.dispose()); root.removeFromParent(); held.clear(); },
    status() { return { herds: Object.keys(H).length, meal: meal?.id, step: M0.step }; }, test: M0,
  };
}
