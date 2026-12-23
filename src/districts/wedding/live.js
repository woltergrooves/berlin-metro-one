// Berlin Life — wedding/live: what you can do between the Humboldthain and the Tiergarten. The flak tower (tour inside flaktour.js, platforms climb.js), the
// Siegessäule (climb.js), the market hall and the court (rooms.js), things to look at, the flag on Schloss Bellevue, and the walls you bump into.
import { Eyes, COL } from './climb.js';
import { FlakTour, tour } from './flaktour.js';
import { DOOR, FOOT, GATE, RAILS, FLAK, inPlan } from './flak.js';
import { Court, Hall } from './rooms.js';
import { KG_DOOR, HK, TH } from './moabit.js';
import { AR_DOOR, BT, BV, NZ, WH, flag } from './town.js';
import { clearTrees, pick, rnd, world } from './lib.js';

/** The standard on the roof: some days the house is empty. The same for everybody. */
export const flagUp = day => rnd(day, 41) > 0.3;
export function create(ctx) {
  const S = ctx.city.stream, C = ctx.clock, save = ctx.save, title = (t, l, ms = 7000) => ctx.title().show(t, l, ms), hour = () => C.minute / 60, eyes = new Eyes(ctx, title), D = (x, z, X, Z) => Math.hypot(x - X, z - Z), dark = () => hour() > ctx.season.down || hour() < ctx.season.rise; let t1 = 0;
  // ── Walls: the tiles forget them when they go, so they are looked after ──
  const WALLS = []; FOOT.forEach((p, i) => { const q = FOOT[(i + 1) % FOOT.length]; WALLS.push([...p, ...q]); }); for (const Q of RAILS) Q.forEach((p, i) => i > 1 && WALLS.push([...world(FLAK, ...Q[i - 1]), ...world(FLAK, ...p)]));
  const held = new Map(), solid = (x, z) => { for (const q of WALLS) { if (Math.abs((q[0] + q[2]) / 2 - x) > 160 || Math.abs((q[1] + q[3]) / 2 - z) > 160) continue; const t = S.tileAt(q[0], q[1]); if (t && held.get(q) !== t && S.block(...q)) held.set(q, t); } };

  // ── Doors ──
  function flak() {
    const t = tour(C, ctx.season), go = () => { ctx.time(10); ctx.enterRoom(() => new FlakTour(ctx, t.winter, () => { ctx.leaveRoom(); setTimeout(() => eyes.flak('top'), 220); }), t.winter ? 'Flakturm · The count' : 'Flakturm · Inside', DOOR); };
    if (t.winter) return { text: t.open ? '🦇 Help with the winter count' : 'Flak tower, north side', fn: () => (t.open ? go() : title('Flakturm Humboldthain', t.text + ' In the mornings somebody comes to count them.')) }; return { text: t.open ? '🎫 Join the tour · €19.00' : 'When is the next tour?', fn: () => (t.open ? ctx.pay(1900, 'the tour') && go() : title('Flakturm Humboldthain', t.text)) };
  }
  const market = () => (C.weekday < 6 && hour() >= 8 && hour() < 22 ? { text: '🚪 Into the market hall', fn: () => ctx.enterRoom(() => new Hall(ctx), 'Arminiusmarkthalle', AR_DOOR) } : { text: 'The market hall is closed', fn: () => title('Arminiusmarkthalle', C.weekday === 6 ? 'Not on Sundays. Behind the glass somebody is mopping between the iron columns.' : 'Monday to Saturday, from eight in the morning to ten at night.') });
  const court = () => (C.weekday < 5 && hour() >= 8.75 && hour() < 14.5 ? { text: '⚖️ Listen to a trial · free', fn: () => { ctx.say('Belt, keys, coins in the tray. Then up the great stairs'); ctx.time(8); ctx.enterRoom(() => new Court(ctx), 'Kriminalgericht Moabit · A courtroom', KG_DOOR); } } : { text: '⚖️ When are the hearings?', fn: () => title('Kriminalgericht Moabit', 'Weekdays from nine. Trials are public in Germany, everybody may come in and listen.') });
  function column() { const m = ctx.season.month, we = C.weekday > 4, sum = m >= 4 && m <= 10, a = sum ? 9.5 : 10, b = sum ? (we ? 19 : 18.5) : we ? 17.5 : 17; return hour() >= a && hour() < b ? { text: '🥾 Up the Siegessäule, 285 steps · €4.00', fn: () => { if (ctx.pay(400, 'the column')) eyes.column(); } } : { text: 'The column is closed', fn: () => title('Siegessäule', sum ? 'April to October from half past nine to half past six, at weekends until seven.' : 'November to March from ten to five, at weekends until half past five.') }; }

  // ── Things to look at: [mark or place, x, z, reach, button, title, line] ──
  const at = (m, x, z) => world(m, x, z), LOOK = [
    [...at(NZ, 9.4, 4), 2.6, 'Read the board', 'Alte Nazarethkirche', () => 'Schinkel drew four churches for the poor suburbs in the north. The towers were left out, they cost too much. This one was ready in 1835, and people have been missing the tower ever since.'],
    [...at(BT, 0, 2.6), 3, 'Read what was here', 'Beamtentor', () => 'From 1897, for the office staff of the AEG. The workers had a gate of their own. Below the works runs a tunnel of the same year, 295 metres long: with it the AEG wanted to show the city that an underground railway was possible.'],
    [...at(TH, 14.6, -40), 3.4, 'Look at the hinge', 'A hall on hinges', () => 'Every steel frame stands on a joint, at the height of your knee, for everybody to see. A hall for turbines, 25 metres high, and it rests on something like a door hinge. Peter Behrens, 1909.'],
    [...at(TH, 0, 3.4), 5, () => (dark() ? 'Look in through the great window' : 'Put your face to the glass'), 'AEG-Turbinenhalle', () => (dark() ? 'Light under the roof. A crane as wide as the hall moves something the size of a lorry, slower than a person walks. Nobody down there looks up.' : 'You see yourself, the street, a parked van. And behind that, very large and very quiet, the shine of steel.')],
    [...at(WH, -8, 0), 5, 'Set your watch by it', 'Westhafen', () => `${Math.floor(hour())}:${String(Math.floor(C.minute % 60)).padStart(2, '0')}. The tower is 52 metres high, with a clock on every side and a water tank behind it. The harbour opened in 1923, for coal and grain.`],
    [...at(HK, 0, 8.4), 3.6, 'Look up', 'Heilandskirche', () => (C.weekday === 2 && hour() >= 12 && hour() < 18.5 ? '87 metres. Today the market stands right below it, and somebody is weighing out carrots in its shadow.' : '87 metres, most of it pointed. On Wednesdays from noon there is a market right below it.')],
    [-3684, 200, 11, () => (flagUp(C.dayNumber) ? 'The flag is up' : 'No flag today'), 'Schloss Bellevue', () => (flagUp(C.dayNumber) ? 'So the house is at work. When the President is at home in Berlin the standard flies. A guard looks at you, politely, for exactly as long as he has to.' : 'So the President is away. The lawn is being mown all the same.')],
    [...at(FLAK, 9.4, -17), 2.6, 'Read the board', 'Flakturm Humboldthain', () => 'Built from October 1941 to April 1942, with forced labourers and prisoners of war. Up to 3200 people worked here at a time. After the war it was blown up, and the rubble of the city was piled against it.'],
  ];
  const look = (x, z) => { for (const [X, Z, r, b, t, l] of LOOK) if (Math.abs(X - x) < r && Math.abs(Z - z) < r && D(x, z, X, Z) < r) return { text: typeof b === 'function' ? b() : b, fn: () => title(t, l(), 8500) }; return null; };
  void save; void pick;
  return {
    update(dt, eye, x, z) { eyes.update(dt); if ((t1 -= dt) < 0) { t1 = 0.7; if (!eyes.now) solid(x, z); if (D(x, z, FLAK.x, FLAK.z) < 700) clearTrees(S, FLAK.x, FLAK.z, 75, inPlan); if (flag.o && D(x, z, BV.x, BV.z) < 1500) flag.o.visible = flagUp(C.dayNumber); } },
    at(x, z) { if (eyes.now) return null; if (D(x, z, GATE.x, GATE.z) < 3.2) return { text: '🥾 Up to the platforms · free', fn: () => eyes.flak() }; if (D(x, z, DOOR.x, DOOR.z) < 3) return flak(); if (D(x, z, ...COL.door) < 3) return column(); if (D(x, z, AR_DOOR.x, AR_DOOR.z) < 3.2) return market(); if (D(x, z, KG_DOOR.x, KG_DOOR.z) < 4.5) return court(); return look(x, z); },
    sleep() { eyes.sleep(); }, status: () => ({ eyes: eyes.now?.k || null, walls: held.size }),
  };
}
