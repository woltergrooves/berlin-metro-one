// Berlin Life — two friends in one city, without playing: node tools/owner/friends.mjs      run it before every push (a few seconds, needs node_modules)
// One is on day 12 and visits the other, who is on day 40. They have seen other scenes, their devices loaded the blocks in another order, and they stand a few metres apart.
// Still both have to get the same bottles, scenes, passers-by, cars, passengers and lines (src/state/Chance.js, docs/FOUNDATION.md).
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = repo + '/src', none = () => {}, log = console.log; console.log = console.info = none;
const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator || k === 'then' ? undefined : any()), apply: () => any(), construct: () => any(), set: () => true }), mem = new Map();
Object.assign(globalThis, { addEventListener: none, removeEventListener: none, dispatchEvent: none, innerWidth: 900, innerHeight: 600, matchMedia: () => ({ matches: false, addEventListener: none }), location: new URL('https://x.test/'), requestAnimationFrame: none }); globalThis.window = globalThis;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) } });
globalThis.document = { addEventListener: none, removeEventListener: none, dispatchEvent: none, hidden: false, visibilityState: 'visible', documentElement: { style: {} }, body: any(), head: any(), querySelector: () => null, getElementById: () => null, createElement: () => any() };
const S = await import(src + '/state/Store.js'), { clock } = await import(src + '/state/Clock.js'), { city } = await import(src + '/state/City.js'), Chance = await import(src + '/state/Chance.js'), THREE = await import('three');
const { Encounters } = await import(src + '/street/Encounters.js'), { CityLife } = await import(src + '/city/CityLife.js'), { LineCrowd } = await import(src + '/people/LineCrowd.js'), { Passing } = await import(src + '/street/Passing.js');
const bad = [], no = (w, t) => bad.push([w, t]);

// ── a small piece of city: streets every 100 m, pavement beside them, doors, a kiosk, benches ──
const m = v => ((v % 100) + 100) % 100, d = v => Math.min(m(v), 100 - m(v));
const stream = { nav: (x, z) => (Math.min(d(x), d(z)) < 5 ? 1 : Math.min(d(x), d(z)) < 9 ? 2 : 3), free: (x, z) => Math.min(d(x), d(z)) < 8.6, freeNear: (x, z) => [x, z], loaded: () => true, crosses: () => false, kind: () => 'A', block: none };
function tiles(turn) {
  const L = []; for (let i = -3; i < 3; i++) for (let k = -3; k < 3; k++) { const x = i * 100, z = k * 100, id = (a, b) => `${a}:${b}`, edge = (a, b, c, e) => ({ cls: 5, lanes: 2, one: false, name: `Straße ${a}${c === a ? 'v' : 'h'}`, w: 10, p: [0, 1, 2, 3, 4].map(q => [a + (c - a) * q / 4, b + (e - b) * q / 4]), ids: [0, 1, 2, 3, 4].map(q => id(a + (c - a) * q / 4, b + (e - b) * q / 4)) });
    L.push([{ d: 10, cx: x, cz: z, edges: [edge(x, z, x + 100, z), edge(x, z, x, z + 100)], doors: [30, 9, 70, 9], pois: [{ kind: 'spaeti', x: x + 50, z: z + 9.5, yaw: Math.PI, name: 'Späti' }], parked: [] }, { shelter: [[x + 60, 0.1, z + 7, 0]] }]); }
  return new Map(turn ? L.reverse() : L);
}
/** What one of them gets. */
function player(who) {
  mem.clear(); const day = who.day, seen = who.seen; mem.set('berlin-state-v2', JSON.stringify({ schema: 2, updatedAt: Date.now(), clock: { dayNumber: day, minute: 1090, totalMinutes: day * 1440, played: day * 700, weekdayOffset: (40 - day + 700) % 7 }, city: { seed: 4711, date: Math.floor(Date.now() / 864e5), day }, encounters: { rep: 0, seen, flags: {}, queue: [], people: {} } }));
  S.reloadStore(); clock.reload(); city.reload(); clock.shared = who.shared; clock.host = who.host; const out = {}, lists = tiles(who.turn), [x, z] = who.at;
  const life = Object.assign(Object.create(CityLife.prototype), { stream, lists, eye: new THREE.Vector3(x, 1.7, z), cars: [], people: [], group: new THREE.Group(), t: 0, taken: new Set(), signsNear: [], stationNear: 999, mobile: who.turn, stats: {}, signals: { against: () => false }, day: clock.cityDay });
  const E = Object.assign(Object.create(Encounters.prototype), { city: { stream, life, stations: { live: new Map(), entries: [], places: [] } }, game: { player: { yaw: who.turn ? 2 : 0 } }, live: new Map(), save: { seen, flags: {}, queue: [], people: {} }, px: x, pz: z });
  out.scenes = E.choice(x, z).map(s => s.id).slice(0, 6); out.places = ['walk', 'shop', 'stop', 'wall'].map(k => { const q = E.spot([k], x, z, 24, 72); return q && [Math.round(q.x * 10), Math.round(q.z * 10)]; }); out.door = E.door(0, 0, 60, 200)?.name;
  for (let i = 0; i < 40 && life.cars.length < 12; i++) { const c = life.spawnCar(true); if (c) { for (let k = 0; k < 6 && c.edge; k++) life.route(c); life.cars.push(c); } } out.cars = life.cars.map(c => [c.seed, c.n, c.path.slice(0, 24).map(p => p.map(Math.round)).join(' ')]);
  for (let i = 0; i < 90; i++) life.pedestrians(0, 1090); out.people = life.people.slice(0, 12).map(p => [p.w.seed, p.w.kind]);
  const st = { id: 'U1-5', index: 1, x: 0, kind: 'tunnel', layout: 'middle' }, W = { root: new THREE.Group() }, crowd = new LineCrowd(W, { id: 'U1' }, [{}, st, {}]); crowd.max = 12; crowd.update({ __lineStation: 1, position: new THREE.Vector3(200, 1.7, 0) }, true, [], 1090, 0); out.passengers = crowd.people.slice(0, 8).map(p => [p.w.seed, p.dir, Math.round(p.w.pos.x * 10), Math.round(p.w.pos.z * 10), p.w.phone]);
  const P = new Passing({ city: { life }, life2: E, drive: {} }); out.lines = [11, 12, 13, 14].map(n => P.line(x, z, false, null, n)); out.words = Chance.pick(['one', 'two', 'three', 'four', 'five', 'six']); out.luck = [Chance.chance('a', 'b'), Chance.span(60)]; return out;
}
const HOST = { day: 40, host: null, shared: true, at: [10, 6], turn: false, seen: { wallet: [3, 30], busker: [5, 38] } }, GUEST = { day: 12, host: 40, shared: true, at: [14, 6], turn: true, seen: { 'lost-tourists': [2, 9] } };
const a = player(HOST), b = player(GUEST), alone = player({ ...GUEST, shared: false, host: null });
/** Who stands a few metres further on has another edge of the circle in which things appear: there three out of four is enough. The rest has to be equal. */
const EDGE = { places: 1, cars: 1, people: 1 }, shared = (p, q) => { const Q = new Set(q.map(v => JSON.stringify(v))); return p.filter(v => Q.has(JSON.stringify(v))).length / Math.min(p.length, q.length); };
for (const k of Object.keys(a)) if (EDGE[k] ? shared(a[k], b[k]) < 0.75 : JSON.stringify(a[k]) !== JSON.stringify(b[k])) no(k, `day 40: ${JSON.stringify(a[k]).slice(0, 220)}\n        day 12: ${JSON.stringify(b[k]).slice(0, 220)}`);
for (const [k, n] of [['scenes', 6], ['cars', 8], ['people', 5], ['passengers', 6]]) if (a[k].length < n) no(k, `only ${a[k].length}: this check does not see anything`); if (a.places.some(q => !q) || !a.door) no('places', `no place found: ${JSON.stringify(a.places)}`);
for (const k of ['cars', 'people', 'passengers']) if (JSON.stringify(b[k]) === JSON.stringify(alone[k])) no(k, 'the same in your own city: the day of the city counts for nothing');
{ // luck stays luck
  const D = Chance.dice('x', 'y'), n = 20000, H = Array(10).fill(0); let s = 0; for (let i = 0; i < n; i++) { const v = D(); s += v; H[v * 10 | 0]++; } if (Math.abs(s / n - 0.5) > 0.01 || H.some(q => Math.abs(q / n - 0.1) > 0.012)) no('dice', 'not even'); const E = Object.assign(Object.create(Encounters.prototype), { city: { stream }, save: { seen: {}, flags: {}, queue: [], people: {} } }), first = {}; for (let i = 0; i < 400; i++) { const id = E.choice(i * 150, 0)[0]?.id; first[id] = (first[id] || 0) + 1; } if (Object.keys(first).length < 12 || Math.max(...Object.values(first)) > 80) no('dice', `scenes repeat: ${JSON.stringify(first)}`);
}
console.log = log; for (const k of new Set([...Object.keys(a), 'dice'])) { const b = bad.filter(q => q[0] === k); log(`${b.length ? '✗' : '✓'} ${k}`); for (const q of b) log('   ', q[1]); }
process.exit(bad.length ? 1 : 0);
