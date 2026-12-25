// Berlin Life — districts/mitte/live: what happens here when you are near. Plates in front of the buildings that you can read, a diary that writes itself
// when you stand still at a sight, the round hall of the Altes Museum, the night walk through the closed station, people on the steps and lawns, and walls
// you bump into where our buildings are not the ones of the survey. Saved: { diary: [[id, day, md, minute, words]], drawn: [], ghost }.
import { StillCrowd } from '../../people/StillCrowd.js';
import { M, picture, put, sign, THREE } from '../kit.js';
import { Haus } from './parts.js';
import { Held, plate, pages } from './held.js';
import { PLACES, AGAIN, WEATHER } from './facts.js';
import { Rotunda } from './hall.js';
import { Ghost } from './ghost.js';
import { MUSEUMS } from './museums.js';
import { ticket } from '../../museum/index.js';
import { LINDEN } from './linden.js';
import { REGIERUNG, STELAE, MAUER, STEEL, INNER } from './regierung.js';

const MARK = Object.fromEntries([...MUSEUMS, ...LINDEN, ...REGIERUNG].map(m => [m.n, m])), PI = Math.PI;
/** From the axes of a mark to city metres. */
export const at = (n, x, z) => { const m = MARK[n], c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0); return [m.x + x * c + z * s, m.z - x * s + z * c]; };
const MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], date = (md, min) => `${md % 100} ${MONTH[md / 100 | 0]}, ${min / 60 | 0}:${String(min % 60 | 0).padStart(2, '0')}`;
// What is solid although no survey wall stands there: rectangles in the axes of a mark [name, x0, x1, z0, z1]
const SOLID = [['Altes Museum', -17.8, 17.8, 27, 34.8], ['Alte Nationalgalerie', -14.8, -6.7, 28, 49.8], ['Alte Nationalgalerie', 6.2, 14.2, 28, 49.8], ['Alte Nationalgalerie', -6.7, 6.2, 28, 42.5], ['Staatsoper', -13.4, 13.8, 45, 51.8], ['Konzerthaus', -15, 14.6, 28, 40.8], ['Reichstag', -17.6, 17.6, 54, 71], ['Haus der Kulturen der Welt', -24.4, 0.4, 34, 45.8], ['Neue Nationalgalerie', -20.4, 20.4, 33, 37], ['Reiterstandbild Friedrichs des Großen', -4.2, 4.2, -5.7, 5.7], ['Granitschale', -2.6, 2.6, -2.6, 2.6], ['Bundeskanzleramt', 101.2, 101.6, -44, 44], ['St. Hedwigs-Kathedrale', -14, 14, 20, 26], ...['Deutscher Dom', 'Französischer Dom'].flatMap(n => [[n, -13, 13, 19, 22.6], [n, -13, 13, -22.6, -19], [n, 19, 22.6, -13, 13]])];
function solids() {   // → [x0, z0, x1, z1]
  const L = [], ring = P => P.forEach((a, i) => L.push([...a, ...P[(i + 1) % P.length]])), line = P => { for (let i = 1; i < P.length; i++) L.push([...P[i - 1], ...P[i]]); }; for (const [n, x0, x1, z0, z1] of SOLID) ring([at(n, x0, z0), at(n, x1, z0), at(n, x1, z1), at(n, x0, z1)]); for (const P of MARK['Center am Potsdamer Platz'].rings) ring(P.map(([x, z]) => [x - 2400, z + 1000]));
  for (const [x, z] of STELAE) for (const q of [-0.2, 0.2]) L.push([x - 1, z + q, x + 1, z + q]); for (const W of [...MAUER, ...STEEL, INNER]) line(W); line([[-1276.9, -1652.6], [-1269.4, -1662.6]]); ring(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 2 * PI, x = Math.sin(a) * 11.9, z = Math.cos(a) * 9.6; return [-1069.8 + x * 0.814 + z * 0.581, -1850 - x * 0.581 + z * 0.814]; })); return L;
}
// Where people sit: [mark, how many, places(i) → [x, y, z, yaw, pose] in its axes, from hour, to hour, only when it is mild]
const h = (i, k) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
const SEATS = [
  ['Altes Museum', 16, i => { const s = 2 + (h(i, 1) * 12 | 0); return [(h(i, 2) - 0.5) * 25, 0.162 * (s + 1) - 0.36, 34.6 - (s + 0.55) * 0.35, (h(i, 3) - 0.5) * 0.7, 'sit']; }, 9, 22, 1],
  ['Konzerthaus', 20, i => { const s = 3 + (h(i, 1) * 18 | 0), o = h(i, 2) - 0.5; return [o * 18 + Math.sign(o) * 1.2, 0.163 * (s + 1) - 0.36, 40.4 - (s + 0.55) * 0.34, (h(i, 3) - 0.5) * 0.8, 'sit']; }, 10, 23, 1],
  ['Reichstag', 22, i => [(h(i, 1) - 0.5) * 90, 0, 96 + h(i, 2) * 46, h(i, 3) * 6.28, h(i, 4) > 0.7 ? 'talk' : 'floor'], 9, 21, 1], ['Reichstag', 12, i => [-2.4 + (i % 2) * 1.1 + h(i, 1) * 0.3, 0, 74 + i * 0.75, PI + (h(i, 2) - 0.5) * 0.7, i % 4 === 1 ? 'phone' : 'stand'], 8, 22, 0],
  ['Alte Nationalgalerie', 8, i => [-24 + h(i, 1) * 44, 0, 62 + h(i, 2) * 14, h(i, 3) * 6.28, i % 3 ? 'floor' : 'stand'], 10, 20, 1], ['Center am Potsdamer Platz', 14, i => [-6 + h(i, 1) * 26, 0, -14 + h(i, 2) * 26, h(i, 3) * 6.28, ['stand', 'talk', 'phone'][i % 3]], 10, 24, 0], ['Hauptbahnhof', 16, i => [(h(i, 1) - 0.5) * 36, 0, 92 + h(i, 2) * 26, h(i, 3) * 6.28, ['stand', 'phone', 'talk'][i % 3]], 6, 24, 0], ['Deutscher Dom', 6, i => [24 + h(i, 1) * 12, 0, (h(i, 2) - 0.5) * 26, -PI / 2 + (h(i, 3) - 0.5), i % 2 ? 'phone' : 'stand'], 10, 21, 0], ['Neue Synagoge', 4, i => [(h(i, 1) - 0.5) * 20, 0, 18 + h(i, 2) * 3, PI + (h(i, 3) - 0.5) * 0.6, 'stand'], 10, 20, 0],
];
const TOUR = [-1329, -1428], DOOR = () => at('Altes Museum', 0, 37.4), ANG = () => at('Alte Nationalgalerie', -0.25, 44.2);
/** The button of a person (people.js) can open the station too. */
export const LIVE = { ghost: null };

export function create(ctx) {
  const root = new THREE.Group(), S = ctx.city.stream, held = new Held(ctx.city.root, ctx.game), save = ctx.save, posts = new Map(), walls = solids(), done = new WeakMap(), crowd = new StillCrowd(root, { max: 60 }), sees = new Map(); root.name = 'Mitte'; ctx.city.root.add(root); save.diary ||= []; let still = 0, px = 0, pz = 0, t = 1, tc = 0, now = null, hot = 0, key = '', eyeN = 1;
  // ── Diary ──
  const words = p => { const w = WEATHER.find(([f]) => f(ctx.season))[1], old = save.diary.filter(e => e[0] === p.id).length; return [old ? AGAIN[(ctx.clock.dayNumber + p.id.length) % AGAIN.length] : p.line, /wache|stelen|mauer|bebel/.test(p.id) && !/Rain|falling|frozen/.test(w) ? '' : w].filter(Boolean).join(' '); };
  const write = (id, text) => { save.diary.push([id, ctx.clock.dayNumber, ctx.season.md, ctx.clock.minute | 0, text]); if (save.diary.length > 160) save.diary.splice(0, save.diary.length - 160); ctx.store(); }, note = (text, name, doodle) => write(`+${name}|${doodle}`, text);
  const entry = e => { const own = e[0][0] === '+' && e[0].slice(1).split('|'), p = own ? { name: own[0], doodle: own[1] } : PLACES.find(q => q.id === e[0]) || { name: '', doodle: 'none' }; return { date: date(e[2], e[3]), name: p.name, text: e[4], doodle: p.doodle }; }, read = () => held.open('book', pages(save.diary.map(entry)));
  const place = (x, z) => { let b = null, bd = 1e9; for (const p of PLACES) { const d = Math.hypot(p.x - x, p.z - z); if (d < p.r && d < bd) { b = p; bd = d; } } return b; };
  // ── Plates: a post is made when you come near and goes when you leave ──
  const post = p => { const g = new THREE.Group(), k = new Haus(), [x, z] = S.freeNear(...p.at), c = document.createElement('canvas'); c.width = 512; c.height = 704; const q = c.getContext('2d'); q.scale(512 / 700, 512 / 700); q.fillStyle = '#f0f1ee'; q.fillRect(0, 0, 700, 964); plate(p.title, p.text)(q, 700, 940); k.box('#3a4145', 0.66, 1.95, 0.09, 0, 0, 0).box('#2c3235', 0.74, 0.06, 0.2, 0, 0, 0); g.add(k.mesh(M.metal())); g.add(put(picture(c, 0.6, 0.825, { day: 0.12, night: 0.42 }), 0, 1.42, 0.05)); const yaw = Math.atan2(p.x - x, p.z - z), out = p.id === 'stelen' || p.id === 'mauer' || p.id === 'nord' ? yaw + PI : yaw; g.position.set(x, 0, z); g.rotation.y = out; root.add(g); S.block(x - Math.cos(out) * 0.33, z + Math.sin(out) * 0.33, x + Math.cos(out) * 0.33, z - Math.sin(out) * 0.33); return { g, x, z, p }; };
  const away = o => { o.g.removeFromParent(); o.g.traverse(m => { m.geometry?.dispose(); if (m.material && !m.material.userData.shared) m.material.dispose(); }); };
  // ── The board of the night walk ──
  const tour = new THREE.Group(), tk = new Haus(); for (const s of [-1, 1]) tk.bar('#5b4632', [-0.34, 0, s * 0.26], [-0.34, 1.12, 0], 0.05).bar('#5b4632', [0.34, 0, s * 0.26], [0.34, 1.12, 0], 0.05); tour.add(tk.mesh(M.plain())); for (const f of [0, PI]) { const m = sign('GEISTERBAHNHOF\nRundgang mit Gerd\ntäglich 20 bis 1 Uhr\nEintritt frei', 0.78, 0.86, { color: '#f2ecd8', bg: '#23272a', day: 0.1, night: 0.55, pad: 0.1 }); m.rotation.order = 'YXZ'; tour.add(put(m, 0, 0.62, f ? -0.155 : 0.155, f)); m.rotation.x = -0.23; } tour.position.set(TOUR[0], 0, TOUR[1]); tour.rotation.y = 0.5; root.add(tour);
  const night = () => ctx.hour >= 20 || ctx.hour < 1, ghost = LIVE.ghost = () => ctx.enterRoom(() => new Ghost(ctx, note), 'Nordbahnhof', { x: TOUR[0], z: TOUR[1], yaw: 0.5 });
  const open = () => { const d = ctx.clock.weekday; return d !== 0 && ctx.hour >= 10 && ctx.hour < 18; };
  function people(x, z) { const L = [], mild = ctx.season.mild, wet = ctx.season.rain > 0.3 || ctx.season.snowing > 0.4; for (const [n, max, f, a, b, warm] of SEATS) { const m = MARK[n]; if (Math.hypot(m.x - x, m.z - z) > 190 || ctx.hour < a || ctx.hour >= b || warm && !mild) continue; const k = Math.round(max * (wet ? 0.3 : ctx.season.temp > 20 || !warm ? 1 : 0.6)); for (let i = 0; i < k; i++) { const [u, y, v, w, pose] = f(i), [X, Z] = at(n, u, v), g = S.nav(X, Z); if (y < 0.01 && (g === 1 || g === 3 || g === 4)) continue; L.push([X, y + 0.02, Z, w + (m.yaw || 0), pose, i * 7 + n.length]); } } return L; }
  return {
    update(dt, eye, x, z, dark) {
      eyeN = 1 - dark * 0.6; held.update(dt, eye, eyeN); const v = Math.hypot(x - px, z - pz) / Math.max(dt, 0.001); px = x; pz = z; still = v < 0.5 ? still + dt : 0; if (hot > 0) hot -= dt; crowd.update(dt);
      if ((tc -= dt) < 0) { tc = 0.6; const p = place(x, z); now = p; if (p && still > 2 && !held.on) { const last = [...save.diary].reverse().find(e => e[0] === p.id); if (!last || ctx.clock.dayNumber - last[1] >= 2 && !sees.has(p.id)) { sees.set(p.id, 1); write(p.id, words(p)); hot = 14; ctx.say(save.diary.length === 1 ? '✍️ You buy a small black diary and write the first line' : `✍️ ${p.name}: a line in your diary`); } } }
      if ((t += dt) < 1.2) return; t = 0;
      for (const p of PLACES) { if (!p.at) continue; const d = Math.hypot(p.at[0] - x, p.at[1] - z), o = posts.get(p.id); if (!o && d < 70 && S.loaded(p.at[0], p.at[1], 10)) { posts.set(p.id, post(p)); break; } if (o && d > 110) { away(o); posts.delete(p.id); } }
      for (const w of walls) { if (Math.abs(w[0] - x) > 260 || Math.abs(w[1] - z) > 260) continue; const T = S.tileAt(w[0], w[1]); if (!T?.done) continue; let q = done.get(T); if (!q) done.set(T, q = new Set()); if (!q.has(w)) { if (!S.block(...w)) break; q.add(w); } }
      const k = `${Math.round(x / 60)} ${Math.round(z / 60)} ${ctx.hour * 2 | 0} ${ctx.season.mild}`; if (k !== key) { key = k; crowd.set(people(x, z)); }
    },
    at(x, z) {
      if (held.on) return { text: held.last ? held.kind === 'book' ? 'Close the diary' : 'Read enough' : 'Turn the page', fn: () => held.next() };
      const [dx, dz] = DOOR(); if (Math.hypot(dx - x, dz - z) < 3.6) return open() ? { text: '🏛️ Up the stairs and in · €10', fn: () => { if (ctx.pay(1000, 'the museum')) ctx.enterRoom(() => new Rotunda(ctx, note), 'Altes Museum', { x: dx, z: dz, yaw: MARK['Altes Museum'].yaw }); } } : { text: ctx.clock.weekday === 0 ? '🏛️ Closed on Mondays' : '🏛️ Open from 10 to 18', fn: () => ctx.say('🏛️ Tuesday to Sunday, 10 to 18. The stairs are always open') };
      { const [ax, az] = ANG(); if (Math.hypot(ax - x, az - z) < 3.4) return ticket(ctx, 'ang', { x: ax, z: az, yaw: MARK['Alte Nationalgalerie'].yaw }); }
      if (Math.hypot(TOUR[0] - x, TOUR[1] - z) < 2.6) return night() ? { text: '🔦 Down into the closed station', fn: ghost } : { text: '🔦 The night walk begins at 20:00', fn: () => ctx.say('🔦 Every night from 20:00 to 1:00, by this board') };
      for (const o of posts.values()) if (Math.hypot(o.x - x, o.z - z) < 1.9) return { text: `🔎 Read: ${o.p.title}`, fn: () => { held.open('card', [plate(o.p.title, o.p.text, 'Berlin')], { done: () => { hot = Math.max(hot, 8); } }); } };
      return save.diary.length && now && (hot > 0 || still > 4 && now.at && Math.hypot(now.at[0] - x, now.at[1] - z) < 5.5) ? { text: '📖 Read your diary', fn: () => { hot = 0; read(); } } : null;
    },
    sleep() { held.drop(); for (const o of posts.values()) away(o); posts.clear(); crowd.dispose(); root.removeFromParent(); root.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (!m.material.userData.shared) m.material.dispose(); } }); LIVE.ghost = null; },
    status: () => ({ posts: posts.size, diary: save.diary.length, crowd: crowd.L.length, here: now?.id, walls: walls.length }),
  };
}
