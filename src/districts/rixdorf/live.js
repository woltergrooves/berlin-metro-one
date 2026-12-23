// Berlin Life — rixdorf/live: what answers while you are near (index.js → create). The bale race (game.js), the carriage and its horses (coach.js), the doors of the four rooms (rooms.js), the eight stones of the
// Comenius garden, oil lamps for the Christmas market, a bench in the Passage under the rehearsal rooms of the opera, three counters on the Sonnenallee. Everything follows from clock, weekday and season.
import { THREE, M, Skin, near, seat, tone, noise, rnd } from './lib.js';
import { many } from '../kit.js';
import { Popraci } from './game.js';
import { Carriage } from './coach.js';
import { Sudhaus, Orangerie, Saal, Stall } from './rooms.js';
import { KINDL_DOOR } from './kindl.js';
import { STABLE, KING, SCHOOL_SIGN } from './village.js';
import { SCHOOLS, GOD_AT } from './garden.js';
import { SHOPS, at as shopAt } from './shops.js';
import { LOG } from './race.js';

const SAAL_IN = { x: 1993.6, z: 4766.4, yaw: -1.18 }, ORANGE = { x: 1814.2, z: 5405.2, yaw: 1.749 }, PBENCH = [1988.4, 4708.4], front = (d, m) => [d.x + Math.sin(d.yaw) * m, d.z + Math.cos(d.yaw) * m];
/** Lanterns of the Christmas market that somebody has to light. */
export const LAMPS = [[2434, 5097.6], [2452, 5107.4], [2486, 5103.6], [2507, 5100.4], [2540, 5089], [2524, 5064.5], [2500, 5056.4], [2470, 5067.4]];
const DOORS = [[KINDL_DOOR, 2.4], [SAAL_IN, 2.2], [ORANGE, 2.6], [STABLE, 2.2]].map(([d, m]) => front(d, m));
export function create(ctx) {
  const root = new THREE.Group(); root.name = 'Rixdorf'; ctx.city.root.add(root); const { clock, season } = ctx, race = new Popraci(ctx, root), car = new Carriage(ctx, root), S = () => ctx.save, show = (n, l, ms = 8000) => ctx.title().show(n, l, ms), day = () => clock.dayNumber; let slow = 0, lights = null, song = null, t = 0;
  // ── Oil lamps ── on the days of the market (Friday to Sunday in the first half of December, as the city has it): eight on posts for you, forty small ones along the paths that burn from dusk
  const market = () => season.month === 12 && season.md < 1220 && clock.weekday > 3, lit = () => { const l = S().lamps; return l && l.day === day() ? l.on : []; };
  function lamps(x, z) {
    const want = market() && Math.hypot(x - 2485, z - 5080) < 260 && ctx.city.stream.loaded(2485, 5080, 80); if (!want) { if (lights) { lights.g.traverse(o => o.geometry?.dispose?.()); lights.g.removeFromParent(); lights = null; } return; }
    if (!lights) { const g = new THREE.Group(), k = new Skin(), w = '#5d4630', B = '#2b2d2f', cage = (p, y, r) => { k.box(B, r * 2, 0.04, r * 2, p[0], y, p[1]).box(B, r * 2, 0.04, r * 2, p[0], y + r * 3, p[1]).spire(B, r * 1.5, r * 1.2, p[0], y + r * 3, p[1], 4); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(B, 0.02, r * 3, 0.02, p[0] + a * r * 0.92, y, p[1] + b * r * 0.92); }; for (const p of LAMPS) { k.box(w, 0.1, 2.3, 0.1, p[0], 0, p[1]).box(w, 0.6, 0.08, 0.08, p[0] + 0.24, 2.22, p[1]); cage([p[0] + 0.46, p[1]], 1.66, 0.13); } const P = []; for (let i = 0; i < 60 && P.length < 40; i++) { const a = i * 2.4, r = 12 + rnd(i, 4) * 32, X = 2492 + Math.sin(a) * r, Z = 5080 + Math.cos(a) * r * 0.8; if (ctx.city.stream.free(X, Z, 0.5) && ctx.city.stream.nav(X, Z) !== 1) { P.push([X, 1.2, Z]); k.box(w, 0.05, 1.2, 0.05, X, 0, Z); cage([X, Z], 1.18, 0.08); } } g.add(k.mesh(M.stone())); const f = new THREE.OctahedronGeometry(0.07, 0).scale(1, 1.7, 1), small = many(f, M.glow(), P.map(p => [p[0], 1.3, p[2], 0, 0.8, 0.8, 0.8, '#ffb84a']), false), big = LAMPS.map(p => { const b = new Skin(); b.ball('#ffc45a', 0.075, p[0] + 0.46, 1.84, p[1], 8); const m = b.mesh(M.glow(), false); g.add(m); return m; }); g.add(small); root.add(g); lights = { g, small, big }; }
    const h = ctx.hour, L = lit(); lights.small.visible = h > 15.7 && h < 22; lights.big.forEach((m, i) => { m.visible = L.includes(i) || h > 17.5 && h < 22; });
  }
  const light = i => { const s = S(), l = s.lamps?.day === day() ? s.lamps : (s.lamps = { day: day(), on: [] }); l.on.push(i); noise(0, 0.25, 0.1, 3200, 0.6); lamps(LAMPS[i][0], LAMPS[i][1]); ctx.time(2); if (l.on.length === LAMPS.length) { ctx.give('gluehwein'); ctx.rep(4, 'The square is lit'); show('The last one', 'Somebody switches off the street lamp by the smithy. It takes a moment. Then you can see how the village looked when it was one, and somebody presses a hot cup into your hand.', 9000); } else ctx.say(`🔥 ${l.on.length} of ${LAMPS.length} · ${['It catches', 'The wind helps out', 'A child counts along', 'Mind the sleeve', 'It smells of cellar and holidays', 'The baker’s lamp smokes a little', 'One more'][l.on.length - 1] || ''}`); ctx.store(); };
  // ── The opera above the yard ── a piano and a voice that starts the same bar again
  function sing(dt) { if (!song) return; song.t -= dt; if (song.t > 0) return; const L = [[0, 0.5], [4, 0.5], [7, 0.5], [12, 1.2], [11, 0.4], [9, 0.4], [7, 1], [5, 0.5], [4, 0.5], [2, 0.5], [0, 1.4]], n = song.i % (L.length + 1), wrong = song.round < 2 ? 5 : 99; if (n >= L.length || n > wrong) { song.i = 0; song.round++; song.t = 1.3; noise(0, 0.1, 0.05, 800); if (song.round === 3) ctx.say('🎶 Now they have it'); return; } const [q, d] = L[n], f = 330 * 2 ** ((q + (n === wrong ? 1 : 0)) / 12); tone(f, 0, d * 0.95, 0.05, 'triangle'); tone(f * 2, 0.02, d * 0.8, 0.012); if (n % 3 === 0) tone(f / 4, 0, 0.9, 0.04, 'triangle'); song.i++; song.t = d; }
  // ── Doors ──
  const open = [
    () => { const h = ctx.hour, w = clock.weekday, a = w === 2 ? h >= 12 && h < 20 : w > 2 && h >= 12 && h < 18; return a ? { text: '🚪 Into the brewhouse', fn: () => ctx.enterRoom(() => new Sudhaus(ctx, day()), 'Sudhaus', KINDL_DOOR) } : { text: 'Closed · Wed 12 to 20, Thu to Sun 12 to 18', fn: () => ctx.say('Through the glass: copper, dark and patient') }; },
    () => { const h = ctx.hour, w = clock.weekday, on = w > 2 && h >= 19.5 && h < 23, day2 = h >= 10 && h < 18; return on || day2 ? { text: on ? '🎭 Into the ballroom · tonight you do the light' : '🚪 Into the ballroom · rehearsal', fn: () => ctx.enterRoom(() => new Saal(ctx, on), 'Saalbau', SAAL_IN) } : { text: 'Rehearsals 10 to 18 · shows Thu to Sun at 20.00', fn: () => ctx.say('Behind the door somebody is stacking chairs') }; },
    () => { const h = ctx.hour; return h >= 10 && h < 20 ? { text: '🚪 Into the orangery', fn: () => ctx.enterRoom(() => new Orangerie(ctx), 'Orangerie', ORANGE) } : { text: 'Café and gallery · 10 to 20', fn: () => ctx.say('The orange trees are asleep, standing up') }; },
    () => { const h = ctx.hour; return h >= 8 && h < 19 ? { text: '🚪 Into the stable', fn: () => ctx.enterRoom(() => new Stall(ctx), 'Stall', STABLE) } : { text: 'The stable · 8 to 19', fn: () => ctx.say('🐴 Something heavy lies down') }; },
  ];
  const COUNTER = [[SHOPS[1], 'rx-knafeh', '🍮 Knafeh, warm · €4.50', 10, 24], [SHOPS[0], 'rx-manakish', '🫓 Manakish with thyme · €3', 7, 22], [SHOPS[2], 'rx-saft', '🥤 Pomegranate, pressed · €3.50', 9, 23]].map(([q, id, text, a, b]) => ({ q, p: shopAt(q, 1.9, 1.7), id, text, a, b }));
  return {
    update(dt, eye, x, z) { t += dt; race.update(dt, eye, x, z); car.update(dt, eye, x, z); sing(dt); if ((slow -= dt) <= 0) { slow = 0.7; lamps(x, z); const p = S().pop; LOG.best = p?.best || null; LOG.n = p?.n || 0; LOG.win = p?.win || 0; if (song && ctx.ground().act !== song.act) song = null; } },
    at(x, z) {
      if (race.on || car.on) return null; const a = race.at(x, z) || car.at(x, z); if (a) return a; for (const [i, d] of DOORS.entries()) if (near(x, z, d, 3)) return open[i]();
      if (market() && ctx.hour > 14.5 && ctx.hour < 18.5 && lights) { const L = lit(); for (const [i, p] of LAMPS.entries()) if (!L.includes(i) && near(x, z, p, 2.2)) return { text: '🔥 Light the oil lamp', fn: () => light(i) }; }
      if (x < 2335 && x > 2150 && z > 4955 && z < 5000) for (const [i, q] of SCHOOLS.entries()) if (Math.hypot(x - q.x, z - q.z) < 2.4) return { text: `Read the stone · ${i + 1} of 8`, fn: () => { const s = S(), g = s.schools || (s.schools = []); if (!g.includes(i)) g.push(i); show(q.n, q.t, 7500); if (g.length === 8 && !s.schooled) { s.schooled = 1; ctx.rep(3, 'All eight schools'); setTimeout(() => show('Comenius-Garten', 'Eight schools in a hundred and sixty metres. The gate at the end is the only one without a bell. You go back the same way, and it is shorter.', 9000), 7800); } ctx.store(); } };
      if (near(x, z, KING, 4.4)) return { text: 'Read the plinth', fn: () => show('Friedrich Wilhelm I.', 'King in Prussia. In 1737 he took in Bohemian families who had left their country for their faith, and gave them land in Rixdorf. The descendants put up this monument in 1912.', 9500) }; if (near(x, z, [SCHOOL_SIGN[0] - 1, SCHOOL_SIGN[1] + 1], 3)) return { text: 'Read the sign', fn: () => show('Altes Schulhaus', 'Built in 1753 for the children of the Bohemian village. The chalice in the gable is the sign of the Hussites: the cup is for everybody, not only for the priest. Today there is a small museum inside.', 9500) };
      if (near(x, z, GOD_AT, 3.6)) return { text: 'Read the board', fn: () => show('Böhmischer Gottesacker', 'The burial ground of the Bohemian congregations, opened in 1751. Among the Moravian Brethren every grave has the same plain stone. Nobody is to be greater than another here. The inscriptions on the oldest ones are Czech.', 11000) };
      if (near(x, z, PBENCH, 2.4) && ctx.ground().act?.n !== 'rixsit') { const h = ctx.hour, on = h > 10 && h < 19; return { text: on ? '🎶 Sit down. They are rehearsing up there' : 'Sit down in the yard', fn: () => { const a = seat(ctx, PBENCH[0] - 0.2, PBENCH[1] + 0.9, 0, 1.2, up => ({ text: 'Get up', fn: up }), () => ctx.time(10)); if (on) { song = { i: 0, t: 1, round: 0, act: a }; if (S().sat !== day()) { S().sat = day(); ctx.rep(1); ctx.store(); } } else show('Passage', 'One hears the projector, very faintly, and somebody laughing at the wrong place.', 6000); } }; }
      for (const c of COUNTER) if (near(x, z, c.p, 2.6)) { const h = ctx.hour < 4 ? ctx.hour + 24 : ctx.hour; return h >= c.a && h < c.b ? { text: c.text, fn: () => { if (globalThis.BerlinStreet?.buy({ kind: 'fair', name: c.q[3] }, c.id) !== false) ctx.time(3); } } : null; }
      return null;
    },
    sleep() { race.sleep(); car.sleep(); song = null; root.traverse(o => o.geometry?.dispose?.()); root.removeFromParent(); lights = null; },
    status: () => ({ race: race.on ? +race.on.L[0].b.s.toFixed(0) : race.fest() ? 'festival' : 'practice', best: S().pop?.best || null, ride: car.on ? Math.round(car.on.s) : null, lamps: lights ? lit().length : null, t: Math.round(t) }),
  };
}
