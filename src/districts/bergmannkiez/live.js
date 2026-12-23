// Berlin Life — bergmannkiez/live: what is awake here. The house at the square (party.js), the Saturday market (square.js), the doors of hall and church (rooms.js), boards to read,
// a dry young tree beside the pump, the bells at noon and at six, and walls for your shoulders where houses of the survey were replaced by ours.
// save: { house, party, parties, crates, taste, blind, organ, tree: day }
import { Build, M, THREE, sign, put } from '../kit.js';
import { frame, PLATZ, YAW, PI, TAU, Snd, drop } from './lib.js';
import { SOLID } from './ring.js';
import { PDOOR, TOWER } from './churches.js';
import { HDOOR, KBOARD, RWALLS, RF, GATES } from './halls.js';
import { HDOOR6 } from './haus.js';
import { House } from './party.js';
import { Market, LOO } from './square.js';
import { Hall, Church, hallOpen, churchOpen } from './rooms.js';

const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, PUMP = [-1237.8, 3492.5], S0 = frame(-207.3, 3349.6), P0 = frame(-826, 3308), K0 = frame(-1400, 2707, PI / 3);
const box = (F, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map((p, i, L) => [...F.to(...p), ...F.to(...L[(i + 1) % 4])]);
const WALLS = () => [...SOLID(), ...RWALLS, ...box(P0, -14.7, 14.1, -13, 16.7), ...box(S0, -29.4, -20.2, -5.7, 3.5), ...box(S0, -20.6, 0, -13, 11.2), ...box(S0, -0.8, 15.4, -18.3, 18.5), ...box(S0, 15.2, 27.4, -7.8, 5.6), ...box(K0, -86.2, 83.5, -6.6, 8.2), ...box(K0, -10.3, 7.7, -7.1, 9.8), ...box(TOWER, 5.7, 19.6, -2, 6.6), ...Array.from({ length: 12 }, (_, i) => [...TOWER.to(Math.cos(i / 12 * TAU) * 6.8, Math.sin(i / 12 * TAU) * 6.8), ...TOWER.to(Math.cos((i + 1) / 12 * TAU) * 6.8, Math.sin((i + 1) / 12 * TAU) * 6.8)])];
/** Boards: [x, z, yaw it looks to, radius, button, title, line, 1 = a board of ours stands there]. Only what is certain. */
const READ = [
  [...P0.to(6.8, 19.6), YAW, 2.4, 'Read the board', 'Passionskirche', 'Theodor Astfalck built it from 1905 to 1908: a cross with one great eight-sided tower over the middle and four short ones in the corners. Today it is a parish church and a concert hall.', 1],
  [...S0.to(-32.4, 5.6), YAW - PI / 2, 2.6, 'Read the board', 'Kirche am Südstern', 'By Ernst August Roßteuscher, consecrated on 8 May 1897 as the church of the garrison. That is why it stands in the middle of the traffic with no village round it.', 1],
  [...TOWER.to(3, 10), YAW, 2.6, 'Read the board', 'Wasserturm', 'Built in the 1880s, when the new houses up here wanted water on the fifth floor as well. The tank stood behind the row of small arches at the top. Now it is a centre for young people and culture.', 1],
  [...KBOARD, PI / 3 + PI / 2, 3, 'Read the board', 'Garde-Dragoner-Kaserne', 'Built around 1850 for a regiment on horseback, in the shape of a castle. For a long time now a tax office. In January 1919 seven people who had come out of the occupied Vorwärts building to negotiate were shot in the yard of these barracks.', 1],
  [...RF.to(-9.2, -15.4), RF.yaw + PI, 2.4, 'Read the board', 'Riehmers Hofgarten', 'The master mason Wilhelm Riehmer did not build yards behind his houses but a street of their own, with trees, setts and fronts as good as the ones outside. You may walk through.', 1],
  [...PLATZ.to(-13.6, -36.9), YAW + PI / 2, 2.3, 'Read the board', 'Café Achteck', 'Eight corners, cast iron, painted green. Berlin put up many of these in the last decades of the 19th century. This one was restored and works.', 1],
  [-772, 3389.2, PI, 2.3, 'Read the board at the gate', 'Dreifaltigkeitskirchhof II', 'Here lie, among many others, the theologian Friedrich Schleiermacher (1768 to 1834), the poet Ludwig Tieck (1773 to 1853), the historian Theodor Mommsen (1817 to 1903) and the painter Adolph Menzel (1815 to 1905).', 1],
  [-604.6, 3395.7, PI, 2.3, 'Read the board at the gate', 'Friedrichswerderscher Kirchhof', 'The second of four cemeteries that lie side by side behind one long wall. They belong to different parishes. The blackbirds do not make a difference.', 1],
  [-435.6, 3403.2, PI, 2.3, 'Read the board at the gate', 'Kirchhof IV der Jerusalems- und Neuen Kirche', 'Many of the family tombs along the wall are small houses of their own, with columns, gates and names that have become hard to read.', 1],
  [-234.6, 3415.6, PI, 2.3, 'Read the board at the gate', 'Luisenstädtischer Friedhof', 'The largest of the four. Not far from the gate, on the right, lies Gustav Stresemann.', 1],
  [-206.4, 3527.6, 0, 4, 'Stand still for a moment', 'Gustav Stresemann', '1878 to 1929. Chancellor and foreign minister of the Weimar Republic. In 1926 he received the Nobel Peace Prize together with Aristide Briand.', 0],
  [-738.7, 3541.6, 0, 4, 'Look at the tomb', 'Familie Krause', 'A tomb like a small temple, with two wings of wall. Somebody has put a fresh glass with a candle on the step.', 0],
];

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Bergmannkiez'; ctx.city.root.add(root); const S = ctx.city.stream, C = ctx.clock, save = ctx.save, title = (t, l, ms = 7500) => ctx.title().show(t, l, ms), timers = new Set(), hour = () => C.minute / 60; let dead = false, slow = 0, tolled = -1, cans = 0;
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); }, house = root.userData.house = new House(ctx, root, { title, later }), market = new Market(ctx, root, { title }), segs = WALLS(), done = new WeakMap();
  // the boards: green iron posts with a sheet of enamel
  { const k = new Build(), m = new Build(); for (const [x, z, a, , , t, , own] of READ) { if (!own) continue; k.at(x, 0.08, z, a); m.at(x, 0.08, z, a); for (const u of [-0.42, 0.42]) m.box('#2f4a3c', 0.05, 1.75, 0.05, u, 0, 0); k.box('#efe9d8', 0.84, 0.95, 0.03, 0, 0.75, 0); for (let i = 0; i < 6; i++) k.box('#a89f8c', 0.3 + ((i * 7) % 4) * 0.1, 0.02, 0.004, -0.1, 0.9 + i * 0.09, 0.018); m.box('#2f4a3c', 0.92, 0.05, 0.06, 0, 1.7, 0); const s = put(sign(t, 0.76, 0.13, { color: '#2f4a3c', font: '700 {s}px Georgia, serif', night: 0.25 }), x + Math.sin(a) * 0.022, 1.64, z + Math.cos(a) * 0.022, a); root.add(s); } root.add(k.mesh(M.plain()), m.mesh(M.metal())); }
  /** Walls belong to the tile they stand in and go with it. */
  const walls = () => { for (let i = 0; i < segs.length; i++) { const s = segs[i], t = S.tileAt?.(s[0], s[1]); if (!t?.segs) continue; let d = done.get(t); if (!d) done.set(t, d = new Set()); if (!d.has(i) && S.block(...s)) d.add(i); } };
  const door = (p, r) => x => near(x[0], x[1], [p.x, p.z], r), atHall = door(HDOOR, 3), atChurch = door(PDOOR, 3), atHouse = door(HDOOR6, 2.9);
  const dry = () => ctx.season.month > 4 && ctx.season.month < 10 && !ctx.season.rain;
  return {
    update(dt, eye, x, z, night) {
      house.update(dt, eye, x, z, night); market.update(dt, eye, x, z); if ((slow -= dt) > 0) return; slow = 1.2; walls(); const h = Math.floor(hour()), m = C.minute % 60, k = C.dayNumber * 24 + h; if ((h === 12 || h === 18) && m < 2 && tolled !== k && Math.hypot(x + 826, z - 3308) < 330) { tolled = k; const v = 0.16 * (1 - Math.hypot(x + 826, z - 3308) / 380); for (let i = 0; i < 6; i++) later(() => Snd.toll(v, i % 2 ? 175 : 208), i * 1700); }
    },
    at(x, z) {
      const q = [x, z], h = hour(), wd = C.weekday;
      if (atHouse(q)) return { text: '🚪 Chamissoplatz 6 · the gate is open', fn: () => house.enter() };
      if (atHall(q)) return hallOpen(wd, h) ? { text: '🧀 Into the market hall', fn: () => { Snd.door(); ctx.enterRoom(() => new Hall(ctx, title), 'Marheineke-Markthalle', HDOOR); } } : { text: 'Marheineke-Markthalle · closed', fn: () => title('Marheineke-Markthalle', 'Monday to Friday from eight to eight, Saturday until six. Behind the glass somebody is mopping round a single onion.', 6000) };
      if (atChurch(q)) return churchOpen(wd, h) ? { text: '🚪 Into the Passionskirche', fn: () => { Snd.door(); ctx.enterRoom(() => new Church(ctx, title), 'Passionskirche', PDOOR); } } : { text: 'Passionskirche · closed', fn: () => title('Passionskirche', 'A slip of paper: “Organ is being tuned Tuesday to Friday from three to seven, Sunday from noon to five. Come in, but close the door.”', 6500) };
      const m = market.at(x, z); if (m) return m;
      if (near(x, z, PUMP, 2.4) && (cans || dry() && save.tree !== C.dayNumber)) return { text: cans ? `💧 Pump · can ${cans + 1} of 3` : '💧 The young tree is dry', fn: () => { Snd.water(1.1); cans++; if (cans < 3) return cans === 1 ? title('The pump on Willibald-Alexis-Straße', 'Beside it stands a can that belongs to everybody. The young tree at the kerb needs three of them.', 5500) : ctx.say('It gurgles'); cans = 0; save.tree = C.dayNumber; ctx.store(); ctx.time(5); ctx.rep(1, 'Thirty litres for a tree'); title('Three cans', 'The water stands for a moment and then it is gone, as if somebody down there had been waiting for it.', 6000); } };
      if (near(x, z, LOO, 2)) return { text: '🚻 Café Achteck', fn: () => { ctx.time(2); Snd.water(0.8); title('Café Achteck', ['No coffee. Never had any.', 'Free of charge, open to everybody, listed as a monument. Try that with your bathroom.', 'Through the ornaments in the iron you see the square in small pieces.'][(C.dayNumber + C.minute | 0) % 3], 5500); } };
      for (const [a, b, , t] of GATES) if (near(x, z, [a, b], 2.4)) { const inn = z < b; if (inn && !(h >= 8 && h < (ctx.season.month > 3 && ctx.season.month < 10 ? 20 : 16))) return { text: 'The cemetery is closed for tonight', fn: () => title(t[0] + t.slice(1).toLowerCase(), 'From eight until it gets dark.', 4500) }; return { text: inn ? 'Into the cemetery' : 'Back to Bergmannstraße', fn: () => { Snd.creak(); const [u, v] = S.freeNear(a, b + (inn ? 4 : -3), !inn); ctx.through({ x: u, z: v, yaw: inn ? 0 : PI }, inn ? 'Kirchhof' : ''); } }; }
      for (const [a, b, , r, text, t, l] of READ) if (near(x, z, [a, b], r)) return { text, fn: () => title(t, l, 12000) }; return null;
    },
    sleep() { dead = true; for (const t of timers) clearTimeout(t); timers.clear(); house.sleep(); market.clear(); drop(root); }, status: () => ({ house: house.status(), market: !!market.g }),
  };
}

