// Berlin Life — Pets: the dog and the cat that live with you (roadmap 13g). The only file that writes the section `pets`. Shapes and words: data/pets.js, amounts: PETS in economy.js. Rules: docs/LIFE.md
//   pets.list            [{ id, k (breed), cat, name, col (collar), age, week, day, bowl (days of food in it), hungry, still (days without a walk), b (bond 0 … 100), m (metres today), met }]
//   pets.adopt(k, name)  → the animal, or null when there is one of that kind already: one dog and one cat at most
//   pets.fill(p)         a bag from your own bag into the bowl: PETS.bag days           pets.love(p, n)   the bond, a little a day
//   pets.walked(p, m)    metres along with you; from WALK on it counts for today         pets.out          the one that walks with you now, or null
//   pets.place()         where they live: 'rosa', the id of your main home, or 'pb:' and a flat in Prenzlauer Berg
// Days are lived days: whoever does not play, or sleeps on and on, never finds a hungry animal. An animal never dies and never runs away. After two days without food or a walk a neighbour does it, and tells you.
import { PETS } from '../data/economy.js';
import { BREEDS, ANIMALS } from '../data/pets.js';
import { clock } from './Clock.js';
import { homes } from './Homes.js';
import { money } from './Money.js';
import { self } from './Self.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';

export const WALK = 400; const UP = 8, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10, fresh = () => ({ v: 1, n: 0, list: [], out: 0, day: clock.livedDay, today: {}, seen: {}, f: {} });
let s = null; const on = new Set(); const S = () => (s ||= { ...fresh(), ...readSection('pets') }), store = () => writeSection('pets', S()), tell = (what, p) => { for (const f of on) try { f(what, p); } catch (e) { console.error('[Pets]', e); } };
/** In prison and in the first weeks somebody else looks after them, and nobody is cross with you. */
const away = () => { const j = readSection('jail'); return !!j?.on && !j.out; };
function turn() {
  const q = S(); if (q.day >= clock.livedDay) return; const gone = away(); while (q.day < clock.livedDay) { q.day++; for (const p of q.list) { if (gone) continue;
    if (p.bowl > 0) { p.bowl--; p.hungry = 0; p.b = r1(clamp(p.b + 1, 0, 100)); } else { p.hungry++; p.b = r1(clamp(p.b - 4, 10, 100)); if (p.hungry >= 2) { p.hungry = 0; tell('fed', p); } }
    if (!p.cat) { if (p.m >= WALK) p.still = 0; else { p.still++; p.b = r1(clamp(p.b - 2, 10, 100)); if (p.still >= 2) { p.still = 0; tell('walked', p); } } } p.m = 0; } } q.today = {}; store();
}
export const pets = {
  get data() { return S(); }, get list() { turn(); return S().list; }, store, on(f) { on.add(f); return () => on.delete(f); },
  get: id => S().list.find(p => p.id === id) || null, get dog() { return pets.list.find(p => !p.cat) || null; }, get cat() { return pets.list.find(p => p.cat) || null; },
  get out() { return pets.get(S().out); }, take(p) { S().out = p ? p.id : 0; store(); },
  free: k => !S().list.some(p => !!p.cat === !!BREEDS[k].cat),
  adopt(k, name) { if (!pets.free(k)) return null; const q = S(), B = BREEDS[k], A = ANIMALS[k], kind = B.cat ? 'cat' : 'dog'; if (!money.pay(PETS.fee[kind], { label: `${A.name}, from the Tierheim`, where: 'Tierheim Berlin', src: 'pets' })) return null; const p = { id: ++q.n, k, cat: B.cat ? 1 : 0, name: String(name || A.name).slice(0, 18), col: A.col || '#b03a2e', age: A.age, week: week.n, day: clock.livedDay, bowl: 3, hungry: 0, still: 0, b: 25, m: 0, met: 0 }; q.list.push(p); store(); self.feel('mood', 8); tell('new', p); return p; },
  /** Back to the shelter. It is allowed, and they do not say anything. */
  back(id) { const q = S(), p = pets.get(id); if (!p) return null; q.list = q.list.filter(o => o !== p); if (q.out === id) q.out = 0; store(); self.feel('mood', -10); tell('gone', p); return p; },
  rename(p, name) { const t = String(name || '').trim().slice(0, 18); if (t) { p.name = t; store(); } }, collar(p, c) { p.col = c; store(); },
  food: p => (p.cat ? 'katzenfutter' : 'hundefutter'),
  fill(p) { const id = pets.food(p), E = globalThis.BerlinStreet; if (p.bowl >= 2 || !E?.has?.(id) || !E.take(id)) return false; p.bowl += PETS.bag; p.hungry = 0; store(); return true; },
  love(p, n) { turn(); const t = S().today, k = 'b' + p.id, v = Math.min(n, UP - (t[k] || 0)); if (v <= 0) return 0; t[k] = (t[k] || 0) + v; const was = pets.step(p); p.b = r1(clamp(p.b + v, 0, 100)); store(); if (pets.step(p) > was) tell('closer', p); return v; },
  /** Once a day each: → true the first time. */
  first(key) { turn(); const t = S().today; if (t[key]) return false; t[key] = 1; store(); return true; },
  walked(p, m) { turn(); const was = p.m; p.m += m; if (was < WALK && p.m >= WALK) { p.still = 0; pets.love(p, 4); self.feel('health', 2); self.feel('mood', 3); store(); tell('walk', p); } },
  /** 0 a stranger … 3 inseparable */
  step: p => (p.b >= 80 ? 3 : p.b >= 50 ? 2 : p.b >= 25 ? 1 : 0),
  years: p => p.age + Math.floor((week.n - p.week) / 4),
  place() { const m = homes.main; if (m) return m.id; const f = readSection('districts')?.prenzlauerberg?.flat; return f ? 'pb:' + f : 'rosa'; },
  reload() { s = null; }, status: () => { turn(); return JSON.parse(JSON.stringify(S())); },
};
clock.subscribe(() => { if (s) turn(); });
week.bill('dogtax', { label: 'Hundesteuer', where: 'Finanzamt', src: 'pets', on: (d, n) => n % PETS.weeks === 0, cents: () => (pets.dog ? PETS.tax : 0) });
(globalThis.BerlinDev ??= {}).Pets = pets;
