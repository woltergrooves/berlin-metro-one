// Berlin Life — bohnsdorf/live: what you can do here. The party of the garden estate (fest.js) and the wash house (wash.js) · the plane spotter on the edge of the field and the kestrel over the
// Falkenberg (fly.js) · the walk from the Sun to Mars in the Kosmosviertel, against the light · the bench at the village pond · boards to read: garden estate, spy tunnel, 12 December 1986.
// Robinias and flower beds in the court change with the season. save: { fest, fests, lamp, lamps, book, tea, falke, mars, pond }
import { Build, M, THREE, many } from '../kit.js';
import { doorOf, beds, BOARD } from './siedlung.js';
import { CHURCH, PLANETS, POND, STONE86, SUN, TUNNEL } from './town.js';
import { Fest, P, ITEMS } from './fest.js';
import { Falke, Sky } from './fly.js';
import { Wash } from './wash.js';
import { grove, near, tone } from './lib.js';

export { ITEMS };
const WASH = doorOf(5, 0, 1.6), COURT = P(66, 7), GW = [10420, 12290], ms = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Bohnsdorf'; ctx.city.root.add(root); const S = ctx.city.stream, me = ctx.game.player, save = ctx.save, title = (t, l, m = 8000) => ctx.title().show(t, l, m); let px = 0, pz = 0, slow = 0, way = null;
  /** Your eyes go somewhere and the button says something of its own (the act of CityPlaces). */
  const ride = (act, button) => { const G = ctx.ground(); if (!G.bohnAt) { const own = G.at.bind(G); G.bohnAt = true; G.at = (x, z) => { const b = G.act?.bohn?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.bohn = button; G.act = act; return act; };
  const fest = new Fest(ctx, root, ride), sky = new Sky(ctx, root), falke = new Falke(ctx, root, ride);

  // ── Robinias on the green, flowers in the front gardens ──
  let green = null, look = ''; const drop = () => { if (green) { green.traverse(o => o.geometry?.dispose()); green.removeFromParent(); green = null; look = ''; } };
  const plants = () => {
    const s = ctx.season, on = near(px, pz, COURT, 420) || near(px, pz, GW, 420); if (!on) return drop(); const w = s.leaf > 0.3 ? 'l' + (s.month < 5 ? 0 : s.month < 7 ? 1 : s.month < 9 ? 2 : 3) : 'k'; if (green && look === w) return; drop(); look = w; green = new THREE.Group(); root.add(green); const o = P(66, 7), T = [51.5, 60.5, 69.5, 93].map((q, i) => [...P(q, i === 3 ? 6.5 : 9.7), 6.6 + (i % 2) * 0.5, 0.35 + i * 0.15]);
    if (w !== 'k') { const g = grove(T, ...o); g.position.set(o[0], 0, o[1]); green.add(g); } else { const k = new Build(); for (const [x, z, h] of T) { const a = x - o[0], b = z - o[1]; k.cyl('#6b5a48', 0.12, 0.08, h * 0.5, a, 0, b, 8); for (let i = 0; i < 11; i++) { const u = i * 2.4, r = 0.9 + (i % 3) * 0.35, y = h * (0.62 + (i % 4) * 0.09), m = [a + Math.cos(u) * r * 0.5, y - 0.35, b + Math.sin(u) * r * 0.5]; k.bar('#6b5a48', [a, h * 0.48, b], m, 0.05).bar('#75644f', m, [a + Math.cos(u + 0.5) * r, y + 0.2, b + Math.sin(u + 0.5) * r], 0.025).bar('#75644f', m, [a + Math.cos(u - 0.5) * r * 0.9, y + 0.4, b + Math.sin(u - 0.5) * r * 0.9], 0.02); } } const g = k.mesh(M.stone()); g.position.set(o[0], 0, o[1]); green.add(g); }
    if (w !== 'k') { const C = [['#e8c64a', '#d9534a', '#f1ede0', '#8a5fae'], ['#c9405a', '#e9dfe2', '#5f7fc0', '#e8a23a'], ['#e8b23a', '#d9603a', '#c9407a', '#f3e9c8'], ['#b0508a', '#d98a3a', '#8a4a7a', '#e0c060']][w[1] | 0], L = [...beds(0), ...beds(1)], G = new THREE.OctahedronGeometry(0.1, 0); G.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(G.attributes.position.count * 3).fill(1), 3)); green.add(many(G, M.stone(), L.flatMap(([x, z, i]) => [0, 1, 2, 3, 4, 5, 6].map(j => { const a = i * 1.7 + j * 2.4, r = j < 3 ? 0.13 : 0.2; return [x + Math.cos(a) * r, j < 3 ? 0.13 : 0.26 + (j % 3) * 0.07, z + Math.sin(a) * r, a, j < 3 ? 1.7 : 0.62, j < 3 ? 1.6 : 0.45, j < 3 ? 1.1 : 0.62, j < 3 ? ['#5f7548', '#6b8152', '#566b42'][j] : C[(i + (j > 5)) % 4]]; })), false)); }
  };
  // ── From the Sun to Mars ──
  const planets = (x, z) => {
    if (near(x, z, SUN, 3.6)) return { text: way ? 'Start again at the Sun' : '☀ Start at the Sun', fn: () => { way = { t: 0, n: 0 }; tone(330, 0, 0.8, 0.06); tone(495, 0.1, 0.8, 0.04); title('One step, one million kilometres', 'The light starts with you, true to scale. Go south along the path, the planets hang on thin posts. They are smaller than you think.', 8000); } };
    for (const [i, p] of PLANETS.entries()) if (near(x, z, [p.px, p.pz], 3.2)) return { text: `🔭 ${['Mercury', 'Venus', 'Earth', 'Mars'][i]}`, fn: () => {
      const light = p.m / 0.2998, T = ['As big as the head of a pin. In the original you would have two years and one very long day there.', 'Nearly as big as we are, and four hundred and sixty degrees. Somebody has knitted a small scarf for the post.', 'Everybody you know is on this ball. The grain of dust beside it is the Moon.', 'Next stop Jupiter, five hundred and fifty metres further on. The caretaker has promised him, he has to be as big as a grapefruit.'][i]; let l = T; if (way && way.n <= i) { way.n = i + 1; const mine = way.t; l = `You: ${ms(mine)} minutes. The light: ${ms(light)}. ${T}`; if (i === 3) { way = null; if (!save.mars) { save.mars = 1; ctx.rep(3, 'On foot to Mars'); } ctx.store(); } } tone([523, 494, 440, 392][i], 0, 0.7, 0.06); title(['Mercury', 'Venus', 'Earth', 'Mars'][i], l, 10000); } };
    return null;
  };
  const pond = () => { const s = ctx.season, n = (save.pond = (save.pond || 0) + 1); ctx.time(15); ctx.store(); title('Dorfteich Bohnsdorf', s.temp < -2 ? 'A thin skin of ice. A duck walks across it and slips, and looks round to see if anybody was watching.' : ctx.hour > s.down ? 'The pond has swallowed the street lamps. They stand in it upside down and burn on.' : ['A coot carries a straw from one side of the pond to the other. Then it carries it back.', 'The bus goes round the green once, because the road wants it so. The church stands in the middle and lets everybody pass.', 'Two old gentlemen talk about the water level. One is for it.'][n % 3], 9000); };

  const WALL = [[...P(40.1, 7.3), ...P(43.9, 7.9)], [...P(40.1, 7.9), ...P(43.9, 7.3)]], held = new Map(), solid = () => { for (const q of WALL) { if (!near(px, pz, q, 200)) continue; const t = S.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  return {
    update(dt, eye, x, z, night) { px = x; pz = z; const G = ctx.ground(); if (fest.act && G.act !== fest.act) fest.over(); if (falke.act && G.act !== falke.act) falke.over(); fest.update(dt, eye, x, z, night); sky.update(dt, eye, x, z, night); falke.update(dt, x, z); if (way) way.t += dt; if ((slow -= dt) > 0) return; slow = 0.8; plants(); solid(); if (way && !near(x, z, SUN, 420)) way = null; },
    at(x, z) {
      if (fest.act || falke.act) return null; const f = fest.at(x, z); if (f) return f; if (fest.load) return null;
      if (near(x, z, [WASH.x, WASH.z], 3.2)) { const h = ctx.hour, open = h >= 9 && h < (fest.party ? 23 : 20); return { text: open ? '🏮 Into the wash house' : '🏮 Waschhaus: closed', fn: () => { if (!open) return title('Waschhaus', 'Nine to eight. The key hangs in the flower pot, says a note. Which flower pot, it does not say.', 6500); fest.drop(); ctx.enterRoom(() => new Wash(ctx, fest), 'Waschhaus am Akazienhof', { x: WASH.x, z: WASH.z, yaw: WASH.yaw }); } }; }
      const w = sky.at(x, z) || falke.at(x, z) || planets(x, z); if (w) return w;
      if (near(x, z, BOARD, 3.4)) return { text: 'Read', fn: () => title('Gartenstadt Falkenberg', 'Built from 1913 to 1916 by Bruno Taut, for a building society that wanted light, gardens and a rent people could pay. It was meant to have about fifteen hundred homes. Then the war came, and it stayed at 128. World heritage since 2008, together with five other Berlin estates.', 13000) };
      if (near(x, z, TUNNEL, 4)) return { text: 'Read', fn: () => title('Spionagetunnel, 1955 to 1956', 'American and British secret services dug from Rudow, under the border, to the telephone cables of the Soviet army along this road. They listened for eleven months. The KGB had known about the plan from the beginning, through George Blake in London, and said nothing, to protect him. On 22 April 1956 the tunnel was “discovered”, and the press was invited.', 17000) };
      if (near(x, z, STONE86, 4)) return { text: 'Read', fn: () => title('12 December 1986', 'An aeroplane of the Soviet airline Aeroflot came down near Bohnsdorf on its approach to Schönefeld. 72 people died, among them 20 schoolchildren.', 13000) };
      if (near(x, z, CHURCH, 3.4)) return { text: '⛪ Dorfkirche Bohnsdorf', fn: () => title('Dorfkirche Bohnsdorf', 'The village green has stayed as it was laid out, with church and pond in the middle, and the road goes round them on both sides.', 8000) };
      if (near(x, z, POND, 3.6) || near(x, z, [9704, 13573], 3)) return { text: '🪑 Sit by the pond (15 min)', fn: pond }; return null;
    },
    sleep() { const G = ctx.ground(); if ((fest.act || falke.act) && G?.act && (G.act === fest.act || G.act === falke.act)) { fest.after = null; G.stop(); } fest.sleep(); sky.sleep(); falke.sleep(); drop(); held.clear(); way = null; root.removeFromParent(); },
    fest, sky, falke, status: () => ({ fest: save.fest || null, party: fest.party, plane: sky.f ? sky.n : null, wind: sky.east ? 'east' : 'west', falke: !!falke.g, walls: held.size }),
  };
}

