// Berlin Life — mahlsdorf/live: what you can do here. The big thing: the tour through the Gründerzeitmuseum on Wednesdays and Sundays (museum.js) that ends in the Mulackritze in the cellar (mulack.js).
// On Saturdays: mow a lawn at the Maipfad, in summer sit at the long table there in the evening (siedlung.js). Any day: listen to the Butzer See (see.js), take a book from the Bücherburg and bring it back.
// Read at the two village churches, look at the beds of the park and at the pond.
// save: { tour (day of the last tour), tours, discs, uhr, mulack, mow, fest, see, seen, lake, book, books }
import { THREE } from '../kit.js';
import { season } from '../../state/Season.js';
import { DOOR, DOOR_YAW, HAUS, TAFEL, RONDELL, MAUER } from './haus.js';
import { MAHL_AT, KAUL_AT } from './kirchen.js';
import { PLATFORMS, PFUHL_AT, BHF } from './bahnhof.js';
import { Garden, G, W, T, MITTE, BURG, BURG_AT } from './siedlung.js';
import { See } from './see.js';
import { Museum } from './museum.js';
import { Mulackritze } from './mulack.js';
import { near, clearTrees } from './lib.js';
import { Snd } from './musik.js';

export const ITEMS = [['ml-kuchen', 'Plum cake from the Maipfad', 250, '🍰'], ['ml-postkarte', 'Postcard with a Polyphon on it', 120, '🖼️']];
/** Books that nobody ever wrote. */
const BOOKS = [['Regenwasser richtig', 'Four hundred pages about gutters. In the margin somebody has written “yes!” eleven times.'], ['Die Frau des Kapitäns kündigt', 'A novel with a ship on the cover. The ship does not leave the harbour until page 280, and then without the captain.'], ['Kochen für einen', 'All the recipes are for two. In the foreword it says why.'], ['Der Mörder war im Bild', 'A crime story. On the first page somebody has written the name of the murderer. It is the wrong one, as you will notice.'], ['Sächsisch für Fortgeschrittene', 'With exercises. Between chapters three and four lies a pressed cornflower.'], ['Mein Freund, der Kompost', 'You wanted to put it back straight away. It is half past eleven now and you know everything about worms.'], ['Fahrplan 1988', 'The complete one, East and West Berlin in two halves that do not know of each other.'], ['Die lange Leitung', 'Memoirs of a telephone operator. She heard everything. She tells almost everything.'], ['Schach gegen meine Mutter', 'Sixty games. She wins fifty-nine. The last one is missing, the pages have been torn out.'], ['Kleine Vögel, große Meinung', 'A guide to the birds of the garden, with a chapter on the sparrow that sounds personal.']];
export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Mahlsdorf'; ctx.city.root.add(root); const S = ctx.city.stream, C = ctx.clock, save = ctx.save, title = (t, l, ms = 9500) => ctx.title().show(t, l, ms), h = () => ctx.hour, wd = () => C.weekday, garden = new Garden(ctx, root), see = new See(ctx, root); let slow = 0, timer = 0;
  // ── The museum ──
  const door = { x: DOOR[0], z: DOOR[1], yaw: DOOR_YAW }, open = () => (wd() === 2 || wd() === 6) && h() >= 10 && h() < 18, later = f => { clearTimeout(timer); timer = setTimeout(f, 170); };
  const upstairs = () => ctx.enterRoom(() => new Museum(ctx, cellar), 'Gründerzeitmuseum', door), cellar = tour => { if (tour) { save.tours = (save.tours || 0) + 1; save.tour = C.dayNumber; ctx.store(); } ctx.leaveRoom(); later(() => ctx.enterRoom(() => new Mulackritze(ctx, () => { ctx.leaveRoom(); later(upstairs); }, tour), 'Mulackritze', door)); };
  const museum = () => {
    if (!open()) return { text: '🎼 Gründerzeitmuseum: closed', fn: () => { Snd.bell(); title('Gründerzeitmuseum', `Tours are on Wednesdays and Sundays, 10 to 18. ${wd() === 2 || wd() === 6 ? h() < 10 ? 'Behind the door somebody is winding clocks. You hear it.' : 'Inside, the clocks strike for themselves now.' : 'You ring all the same. Far inside a clock answers.'} The park is always open.`); } };
    if (save.tour === C.dayNumber) return { text: '🎼 Into the museum again', fn: upstairs }; if (h() >= 17.2) return { text: '🎼 The last tour is under way', fn: () => title('Gründerzeitmuseum', 'The last tour starts at a quarter past five at the latest. Through the window you see six people looking at a buffet.') };
    return { text: '🎼 Guided tour · €7.00', fn: () => { if (ctx.pay(700, 'the tour')) { Snd.bell(); globalThis.BerlinToday?.count('museum'); ctx.time(5); upstairs(); } } };
  };
  // ── The caravan of books ──
  const burg = () => { if (h() < 8 || h() >= 21) return { text: '📚 Bücherburg: 8 to 21', fn: () => title('Bücherburg', 'Closed for the night. Through the window you see the backs of the books, all with their faces to the wall.') }; if (save.book !== undefined && save.book !== null) { const [n] = BOOKS[save.book]; return save.bookDay === C.dayNumber ? { text: '📚 One at a time', fn: () => title(n, 'You have only just taken it. The caravan can wait, it has no engine.') } : { text: `📚 Bring back “${n}”`, fn: () => { save.book = null; save.books = (save.books || 0) + 1; ctx.store(); Snd.page(); ctx.rep(save.books === 1 ? 2 : 1, ''); title('Back on the shelf', save.books % 5 === 0 ? `Your ${save.books}th. Somebody has put a slip of paper in the place: “To whoever reads so much: the one about the worms is the best.”` : 'You put it back, a little to the left of where it stood, and there is already a gap in that place, exactly as wide.'); } }; }
    return { text: '📚 Take a book', fn: () => { const i = (C.dayNumber * 3 + (save.books || 0) * 7) % BOOKS.length; save.book = i; save.bookDay = C.dayNumber; ctx.store(); Snd.page(); title(BOOKS[i][0], BOOKS[i][1]); } }; };
  const beds = () => title('Tortenbeete', season.month >= 4 && season.month <= 10 ? 'Three round beds cut into slices like a cake, each slice another colour. You catch yourself choosing one.' : 'Three round beds cut like a cake. In winter only the plate is left, and the box hedge round it.');
  // ── Walls: the fence of the garden, the sides of the platforms ──
  const WALLS = [], line = (a, b, who) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let i = 0; i < n; i++) WALLS.push({ who, q: [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n] }); }; line(G.to(0, 0), G.to(4.35, 0), 0); line(G.to(5.65, 0), G.to(W, 0), 0); line(G.to(W, 0), G.to(W, T), 0); line(G.to(W, T), G.to(0, T), 0); line(G.to(0, T), G.to(0, 0), 0); { const q = (u, v, a, b) => { const P = [[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]].map(p => G.to(...p)); P.forEach((p, i) => line(p, P[(i + 1) % 4], 0)); }; q(19.2, 20, 2.1, 1.6); q(12.5, 14.6, 2.2, 0.9); q(2.1, 8.5, 1.3, 3.8); q(4.4, 20.4, 1.6, 1.6); } for (const P of PLATFORMS) P.forEach((a, i) => line(a, P[(i + 1) % P.length], 1)); line(...MAUER, 2); const at0 = [MITTE, BHF, HAUS];
  const fences = (x, z) => { for (const n of [0, 1, 2]) { if (!near(x, z, at0[n], [120, 260, 160][n])) continue; for (const w of WALLS) { if (w.who !== n) continue; const t = S.tileAt(w.q[0], w.q[1]); if (t?.nav && w.t !== t && S.block(...w.q)) w.t = t; } } };
  const inGarden = (x, z) => { const a = x - G.a[0], b = z - G.a[1], u = a * G.c + b * G.s, v = a * G.s - b * G.c; return u > -1.5 && u < W + 1.5 && v > -0.4 && v < T + 1.5; };
  return {
    garden, see,
    update(dt, eye, x, z, night) { garden.update(dt, eye, x, z, night, h()); see.update(dt, x, z, h()); if ((slow -= dt) > 0) return; slow = 0.8; if (near(x, z, MITTE, 260)) clearTrees(S, MITTE[0], MITTE[1], 24, inGarden); fences(x, z); },
    at(x, z) {
      if (garden.ride || see.on) return null; if (near(x, z, DOOR, 3.8)) return museum(); if (near(x, z, MITTE, 40)) return garden.at(x, z, h()); if (near(x, z, BURG_AT, 3.6) || near(x, z, BURG, 4)) return burg();
      if (near(x, z, HAUS, 60)) { if (near(x, z, TAFEL, 3)) return { text: 'Read the board', fn: () => title('The park of the manor', 'Laid out for one family, open to everybody. The path runs round it in a loop, so that nobody ever has to turn back. The house in the middle has been standing here since about 1780.') }; if (near(x, z, [13924, 2180.5], 4.5)) return { text: 'Look at the beds', fn: beds }; if (near(x, z, RONDELL, 5.4)) return { text: '🌰 Sit under the chestnuts (10 min)', fn: () => { ctx.time(10); title('Kastanienrondell', season.month === 5 ? 'The candles are in flower, and everything hums. A bench for four, and three of the places are taken by petals.' : season.month === 9 || season.month === 10 ? 'Every few minutes one falls. You notice that you have begun to wait for it. Four are in your pocket already.' : season.month > 10 || season.month < 4 ? 'Six benches in a circle and nobody on them. It looks like a meeting that has gone on without the people.' : 'Six benches in a circle, all looking at the middle. In the middle is grass. Everybody seems to find that all right.'); } }; return null; }
      if (near(x, z, MAHL_AT, 4)) return { text: '⛪ Alte Pfarrkirche Mahlsdorf', fn: () => title('Alte Pfarrkirche Mahlsdorf', 'Fieldstones, about 1250. The farmers had to get them out of the fields anyway. Round the church lie the people of the village, and the main road goes past all of them.', 11000) };
      if (near(x, z, KAUL_AT, 4.5)) return { text: '⛪ Jesuskirche Kaulsdorf', fn: () => title('Jesuskirche Kaulsdorf', 'The village church on the green. Heinrich Grüber was pastor in Kaulsdorf from 1934. His office helped people whom the National Socialists persecuted as Jews to leave the country. In December 1940 he was arrested and taken to the camps, first Sachsenhausen, then Dachau. He survived.', 16000) };
      if (near(x, z, PFUHL_AT, 4.2)) return { text: 'Look at the pond', fn: () => { Snd.duck(); title('Rohrpfuhl', season.temp < 0 ? 'Frozen over. Four ducks stand on it in a row, like people at a stop.' : 'Four ducks. When a train comes in they swim to the bank, when nobody gets a sandwich out they swim back. They know the timetable of the S5.'); } };
      return see.at(x, z, h());
    },
    sleep() { clearTimeout(timer); garden.drop(); see.clear(); root.removeFromParent(); }, status: () => ({ garden: !!garden.g, lake: !!see.g }),
  };
}
