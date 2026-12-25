// Berlin Life — dahlem/live: what you can do here. The Großes Tropenhaus at its real hours (jungle.js), the Philologische Bibliothek (brain.js), two buckets for the pigs, market and
// farm shop at the Domäne (farm.js), a film in the Titania-Palast, the weather from the tower on the Fichtenberg, a bench in the Italian garden, coffee from the van.
// save: { ticket, jungle, brain, pigs: { n, day, best }, film, bench }
import { THREE, sign, put } from '../kit.js';
import { season } from '../../state/Season.js';
import { NIGHT, TIME, eur, hhmm, frame, TAU } from './lib.js';
import { DOOR, T } from './glass.js';
import { BENCHES, inBloom, van } from './garden.js';
import { TOWN_MARKS } from './town.js';
import { BRAIN_DOOR, AN } from './dorf.js';
import { Jungle, titanAt } from './jungle.js';
import { Brain } from './brain.js';
import { Farm, FARM, TROUGH, PUMP, HENS, STAND, SHOP } from './farm.js';
import { Snd } from './sounds.js';

export const ITEMS = [['da-moehren', 'Carrots with soil on them', 280, '🥕'], ['da-kaese', 'Goat cheese from the farm dairy', 540, '🧀'], ['da-brot', 'Rye loaf, still warm', 490, '🍞'], ['da-eier', 'Six eggs, three colours', 390, '🥚'], ['da-honig', 'Dahlem honey', 720, '🍯'], ['da-kaffee', 'Coffee from the van', 340, '☕']];
/** When the garden closes, by month. The glasshouses close an hour earlier, at the latest at 18. */
const SHUT = [16, 17, 18, 20, 21, 21, 21, 20, 19, 18, 16, 16], RATHAUS = TOWN_MARKS[0];
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, VAN = [-7064, 6859.4], CINE = [-5645, 6026.5], TOWER = [-6797, 6637], PINSEL = [-5817, 6315], KREISEL = [-6131, 6890], ANBOARD = AN.to(-13, 8.3), ANGATE = [-8404, 6580];
const FILMS = [['Der Klavierstimmer von Lankwitz', 'A man tunes pianos in houses where nobody plays any more. In the last twenty minutes somebody plays.'], ['Sommer ohne Fahrschein', 'Two inspectors on the S-Bahn fall in love with the same dodger. Nobody pays.'], ['Die lange Leitung', 'A thriller in a telephone exchange in 1961. The voice you never see is the best one in it.'], ['Kartoffelferien', 'Three children, one field, a tractor that belongs to nobody. Behind you somebody has been crying since the credits at the start.'], ['Nebel über dem Teltowkanal', 'You did not understand who did it. Neither did the couple in row eight, and they had already seen it.'], ['Mein Onkel, der Hochdruck', 'A comedy about weather people. The laugh comes one second later than in other films, and then for longer.'], ['Achtzehn Stufen', 'A film in which almost nothing happens, on a staircase. When you come out you look at every staircase.']];

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Dahlem'; ctx.city.root.add(root); const S = ctx.city.stream, save = ctx.save, me = ctx.game.player, title = (t, l, ms = 8000) => ctx.title().show(t, l, ms); let px = 0, pz = 0, slow = 0, dead = false, farm = null, van0 = null, buckets = null, shopSign = null; const timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); };
  // ── Botanischer Garten ──
  const day = () => ctx.clock.dayNumber, cityDay = () => ctx.clock.cityDay, bloom = () => titanAt(cityDay(), Math.max(ctx.hour, 19)).open > 0.4 && titanAt(cityDay(), 19).inDays <= 1, nights = () => season.month === 1 && (ctx.clock.weekday === 4 || ctx.clock.weekday === 5), hours = () => { const c = Math.min(18, SHUT[season.month - 1] - 1), h = ctx.hour; if (h >= 9 && h < c) return { until: nights() || bloom() ? 23 : c }; if (nights() && h >= 18 && h < 23) return { until: 23, lamps: true }; if (bloom() && h >= 9 && h < 23) return { until: 23, late: true }; return null; };
  const HOURS = () => `Today 9 to ${Math.min(18, SHUT[season.month - 1] - 1)}. ${nights() ? 'Tropical night: 18 to 23.' : bloom() ? 'The titan arum is open: until 23.' : ''}`;
  const enter = () => { const o = hours(); if (!o) return title('Closed', HOURS(), 6500); if (save.ticket !== day()) { if (!ctx.pay(600, 'the Botanischer Garten')) return; save.ticket = day(); ctx.store(); } if (o.lamps) later(() => title('Tropische Nacht', 'January, and in here two hundred people stand under palms with a glass in their hand and their coats on the arm.', 9000), 9000); ctx.enterRoom(() => new Jungle(ctx, o), 'Großes Tropenhaus', { x: DOOR.at[0], z: DOOR.at[1], yaw: DOOR.yaw }); };
  const coffee = () => season.month >= 3 && season.month <= 10 && [3, 4, 5, 6].includes(ctx.clock.weekday) && ctx.hour >= 10 && ctx.hour < Math.min(20, SHUT[season.month - 1]);
  const bench = () => { ctx.time(15); save.bench = (save.bench || 0) + 1; ctx.store(); const b = inBloom(), m = season.month; title('A quarter of an hour', season.rain > 0.2 ? 'You sit under your own umbrella and listen to it. The gardeners do not stop for this, so neither do you.' : b ? `${b}. A bee checks every one of them, in the order in which they were planted.` : season.snow > 0.3 ? 'The yews wear hats. Behind the glass, forty metres away, bananas are hanging.' : m >= 11 || m <= 2 ? 'The beds are empty and exactly as wide as in summer. Now you see the drawing.' : 'Somebody rakes the gravel behind you, and then once more, where you have walked.', 8500); };
  // ── Library ──
  const lib = () => { const h = ctx.hour; return ctx.clock.weekday < 5 ? h >= 9 && h < 22 : h >= 10 && h < 20; };
  // ── Two buckets: from the pump to the trough without spilling. Quick turns and starts cost water. ──
  const feeding = () => ctx.hour >= 15 && ctx.hour < 18, pigs = () => (save.pigs ||= { n: 0 });
  function take() { const o = pigs(); if (o.day === day()) return title('Full', 'The pigs have eaten and lie on top of each other. The one below looks the happiest.', 6000); buckets = { left: 1, yaw: me.yaw, v: 0, x: px, z: pz, t: 0, far: 0 }; Snd.clank(); title('Two buckets', '“To the pigs, along the lane. Walk as if you had all day. They shout, let them shout.”', 8000); ctx.go(TROUGH[0] - 0.6, TROUGH[1], 'Trough'); }
  function carry(dt, x, z) { const B = buckets; B.t += dt; const v = Math.hypot(x - B.x, z - B.z) / Math.max(dt, 0.001), y = Math.abs(Math.atan2(Math.sin(me.yaw - B.yaw), Math.cos(me.yaw - B.yaw))) / Math.max(dt, 0.001); if (v < 20) { const loss = (Math.max(0, y - 0.9) * 0.02 + Math.max(0, Math.abs(v - B.v) - 0.8) * 0.012) * dt * 3 + (v > 1.6 ? 0.012 * dt : 0); B.left = Math.max(0, B.left - Math.min(0.06, loss)); if (Math.floor((B.left + loss) * 5) > Math.floor(B.left * 5) && B.t - (B.say || 0) > 4) { B.say = B.t; ctx.say('Splash. That was your shoe'); } } B.v = v < 20 ? v : 0; B.x = x; B.z = z; B.yaw = me.yaw; if (!near(x, z, TROUGH, 70) || B.t > 240) { buckets = null; ctx.stop(); ctx.say('You put the buckets down. Somebody else carries them on'); } }
  function pour() { const p = Math.round(buckets.left * 100), o = pigs(); buckets = null; ctx.stop(); o.n++; o.day = day(); const best = p > (o.best || 0); if (best) o.best = p; ctx.store(); farm?.feed(); Snd.grunt(); later(() => Snd.grunt(), 2600); ctx.time(20); ctx.earn(p > 60 ? 900 : 500, 'Fed the pigs', { kind: 'pay' }); ctx.rep(p > 85 ? 2 : 1); title(`${p} per cent arrived`, p > 90 ? '“Have you done this before? In the city they always run,” says the farmer. Five noses go in at the same time and there is only room for four.' : p > 60 ? '“The rest was good for the lane.” The pigs do not count. They have started.' : '“The nettles thank you as well.” One pig looks into the trough, then at you, then into the trough.', 9500); }
  const market = () => ctx.clock.weekday === 5 && ctx.hour >= 8 && ctx.hour < 13, shop = () => { const d = ctx.clock.weekday, h = ctx.hour; return d < 5 ? h >= 10 && h < 18 : d === 5 && h >= 8 && h < 13; };
  const buy = (q, where, t, l) => () => { if (globalThis.BerlinStreet?.buy({ kind: 'fair', name: where }, q[0])) title(t, l, 7500); };
  // ── Cinema ──
  const film = () => { if (!ctx.pay(1100, 'a film in the Titania-Palast')) return; const F = FILMS[((cityDay() % 7) + 7) % 7]; Snd.projector(); ctx.time(118); save.film = (save.film || 0) + 1; ctx.store(); title(F[0], F[1], 11000); if (save.film === 1) later(() => title('Titania-Palast', 'Opened in 1928. In May 1945 the Philharmonic played here for the first time after the war, in 1948 the Freie Universität was founded in this hall, and in 1951 the first Berlinale opened in it.', 14000), 11500); };
  // ── Weather, straight from the tower ──
  const weather = () => title(`${season.temp.toFixed(1).replace('.', ',')} °C · wind ${Math.round(season.wind)} km/h`, `${season.snowing > 0.1 ? 'Snow, on the instrument as well.' : season.rain > 0.1 ? 'Rain. They know, they are standing in it.' : season.grey > 0.7 ? 'Overcast.' : season.grey < 0.25 ? 'Clear. The dog of the caretaker lies on the warm step.' : 'Clouds, with gaps.'} The tower held water once, since 1886. Now meteorologists of the Freie Universität sit in it and write down every hour what you are feeling anyway.`, 12000);
  const READ = [['Sankt-Annen-Kirche', 'The nave is from the Middle Ages, the higher choir is late Gothic. From 1832 the roof carried a mast with wooden arms: station two of the optical telegraph from Berlin to Koblenz. On a clear day a message went on from here to the next hill in minutes.'], ['The parish', 'In the 1930s this parish was a centre of the Confessing Church. Every evening people came here to pray for those who had been arrested, and their names were read out aloud. Pastor Martin Niemöller was arrested in 1937 and held until 1945.'], ['The churchyard', 'It is as old as the village. Scholars of the institutes lie here next to farmers of Dahlem. Rudi Dutschke has been buried here since January 1980.']]; let rd = 0;

  // ── Walls that the tiles forget when they go ──
  const held = new Map(), solid = L => { for (const q of L) { if (Math.abs(q[0] - px) > 240 || Math.abs(q[1] - pz) > 240) continue; const t = S.tileAt(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } }, VF = frame(VAN[0], VAN[1], T.yaw), vanWall = [...VF.to(-1.9, 0), ...VF.to(2.8, 0)]; let stallDay = null;
  const clocks = () => { const m = ctx.clock.minute, H = ctx.city.marks?.live.get(ctx.city.marks && [...ctx.city.marks.live.keys()].find(k => k.n === RATHAUS.n))?.userData.hands; H?.forEach((p, i) => (p.rotation.z = -(i % 2 ? (m % 60) / 60 : m / 720) * TAU)); };
  const shut = (t, n, l) => ({ text: t, fn: () => title(n, l, 6500) });

  return {
    update(dt, eye, x, z, night) {
      px = x; pz = z; NIGHT.value = night; TIME.value = (performance.now() / 1000) % 3600; if (buckets) carry(dt, x, z); if (farm) farm.update(ctx.hour, ctx.clock.weekday, eye); if ((slow -= dt) > 0) return; slow = 0.7; clocks();
      const f = near(x, z, FARM, 190); if (f && !farm) { farm = new Farm(root, S); shopSign = put(sign('HOFLADEN\nMo–Fr 10–18 · Sa 8–13', 1.4, 0.74, { color: '#efe8d2', font: '700 {s}px Georgia, serif', day: 0.1, night: 0.4 }), SHOP[0] + 2.4, 1.47, SHOP[1] - 0.81); farm.g.add(shopSign); } else if (!f && farm && !near(x, z, FARM, 240)) { farm.drop(); shopSign.material.dispose(); farm = null; held.clear(); }
      if (farm) { solid(farm.walls); if (farm.mk && stallDay !== day()) { stallDay = day(); for (const q of farm.stallWalls()) S.block(...q); } }
      const c = coffee() && near(x, z, VAN, 200); if (c && !van0) { van0 = van(); van0.position.set(VAN[0], 0, VAN[1]); van0.rotation.y = T.yaw; root.add(van0); } else if (!c && van0) { van0.geometry.dispose(); van0.removeFromParent(); van0 = null; } if (van0) solid([vanWall]);
    },
    at(x, z) {
      if (x > -7420 && x < -6900 && z > 6600 && z < 7100) {
        if (near(x, z, DOOR.at, 4.5)) { const o = hours(); return { text: o ? `🌴 Großes Tropenhaus${save.ticket === day() ? '' : ` · ${eur(600)}`}` : '🌴 Tropenhaus: closed', fn: enter }; }
        if (van0 && near(x, z, VF.to(-0.2, 3), 3.4)) return { text: `☕ Coffee · ${eur(340)}`, fn: buy(ITEMS[5], 'Coffee van', 'Coffee from the van', 'He writes your name on the cup and asks which house you have been in. Whoever says “the cacti” gets a biscuit.') };
        for (const b of BENCHES) if (near(x, z, b, 2.8)) return { text: 'Sit down', fn: bench }; return null;
      }
      if (near(x, z, BRAIN_DOOR.at, 5)) return lib() ? { text: '📚 Philologische Bibliothek', fn: () => ctx.enterRoom(() => new Brain(ctx), 'Philologische Bibliothek', { x: BRAIN_DOOR.at[0], z: BRAIN_DOOR.at[1], yaw: BRAIN_DOOR.yaw }) } : shut('📚 Library: closed', 'Philologische Bibliothek', 'Mon to Fri 9 to 22 · Sat and Sun 10 to 20');
      if (x > -8330 && x < -8190 && z > 6500 && z < 6620) {
        if (buckets) return near(x, z, TROUGH, 4.2) ? { text: `🪣 Tip them in · ${Math.round(buckets.left * 100)} %`, fn: pour } : null;
        if (near(x, z, HENS, 11) && ctx.hour > 7 && ctx.hour < 19.5) return { text: 'Talk to the hens', fn: () => { Snd.cluck(); title('Thirteen hens', 'All come. When they see that you have nothing they stay anyway, for one minute, out of politeness. Then the first one remembers an appointment.', 8500); } };
        if (near(x, z, PUMP, 4)) return feeding() ? { text: '🪣 Carry two buckets to the pigs', fn: take } : shut('The pump', 'Feeding time', 'Every day between 15 and 18. If you come then you get two buckets, whether you want to or not.');
        if (near(x, z, TROUGH, 3.6)) return ctx.hour > 7 && ctx.hour < 19.5 ? { text: 'Scratch the pig', fn: () => { Snd.grunt(); title('Sattelschwein', 'Black in front, black behind, and in the middle a pink band as if somebody had forgotten to go on painting. It leans against the fence so that you reach the good place. The fence creaks.', 9500); } } : shut('The pigs', 'Asleep', 'From the hut comes a noise like a very small motorboat.');
        if (near(x, z, STAND, 13) && market()) { const q = ITEMS[x < -8305 ? 0 : x < -8299 ? 2 : x < -8293 ? 1 : 3]; return { text: `${q[3]} ${q[1]} · ${eur(q[2])}`, fn: buy(q, 'Ökomarkt', 'Ökomarkt', ['“They are crooked because they had to go round a stone,” says the woman. “You would be, too.”', '“Try first.” You try. Now you have tried, and now you are standing there.', '“Not in the bag yet, it still has to breathe.” You carry the loaf in front of you like a small child.', '“The green one is from Hildegard. She does that on purpose.”'][ITEMS.indexOf(q)]) }; }
        if (near(x, z, SHOP, 4.5)) { const q = ITEMS[(cityDay() + Math.floor(ctx.hour / 2)) % 5]; return shop() ? { text: `${q[3]} ${q[1]} · ${eur(q[2])}`, fn: buy(q, 'Hofladen', 'Hofladen', 'It comes from forty metres away. On the slip it says so as well, in metres.') } : shut('Hofladen: closed', 'Hofladen', 'Mon to Fri 10 to 18 · Sat 8 to 13'); }
        return null;
      }
      if (near(x, z, ANBOARD, 4) || near(x, z, ANGATE, 3.5)) return { text: 'Read', fn: () => { title(...READ[rd % 3], 15000); rd++; } };
      if (near(x, z, CINE, 6)) return ctx.hour >= 14 && ctx.hour < 22.5 ? { text: `🎬 ${FILMS[((cityDay() % 7) + 7) % 7][0]} · ${eur(1100)}`, fn: film } : shut('🎬 Cinema: from 14', 'Titania-Palast', 'First film at two in the afternoon, last one at half past ten.');
      if (near(x, z, TOWER, 4.5)) return { text: '🌡 Read the instruments', fn: weather };
      if (near(x, z, PINSEL, 19)) return { text: 'Look up', fn: () => title('Bierpinsel', 'Forty-seven metres, opened in 1976, by the same two architects who drew the ICC. It is a listed building and has been empty for years. In September 2026 parts of the front fell down, since then there is a fence. It stands here in the red it was built in.', 13000) };
      if (near(x, z, KREISEL, 7)) return { text: 'Look up at the Kreisel', fn: () => title('Steglitzer Kreisel', 'Thirty floors, and wind on every one of them. Offices until 2007, then the asbestos had to go, then came the plan for flats, then nobody for a long time. In autumn 2026 the shell was for sale.', 12000) };
      return null;
    },
    sleep() { dead = true; for (const t of timers) clearTimeout(t); if (buckets) ctx.stop(); buckets = null; if (farm) { farm.drop(); shopSign.material.dispose(); farm = null; } if (van0) van0.geometry.dispose(); root.removeFromParent(); },
    status: () => ({ hour: hhmm(ctx.clock.minute), garden: hours(), titan: titanAt(cityDay(), ctx.hour), farm: !!farm, market: !!farm?.mk, van: !!van0, buckets: buckets && +buckets.left.toFixed(2), walls: held.size }),
  };
}
