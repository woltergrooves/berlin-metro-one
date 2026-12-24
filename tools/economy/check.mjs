// Berlin Life — economy check without playing: node tools/economy/check.mjs      run it before every push (needs node_modules: npm ci)
//   sleep     100 nights in a row earn nothing: not the desk, not the Späti (beyond the one night the last day of play has paid for)
//   counter   what a customer pays in your own shop has left the shelf
//   resale    nothing can be sold for more than it cost, on any day of the year, sales included
//   regulars  nobody who pays does so again and again on the same day
//   writers   only the files listed here change the balance themselves; the list may only get shorter
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = repo + '/src', none = () => {}, log = console.log; console.log = console.info = none;
const mem = new Map(); Object.assign(globalThis, { addEventListener: none, removeEventListener: none, dispatchEvent: none, innerWidth: 900, innerHeight: 600, matchMedia: () => ({ matches: false, addEventListener: none }), location: new URL('https://x.test/'), requestAnimationFrame: none }); globalThis.window = globalThis;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) } });
const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator || k === 'then' ? undefined : any()), apply: () => any(), construct: () => any(), set: () => true });
globalThis.document = { addEventListener: none, removeEventListener: none, dispatchEvent: none, hidden: false, visibilityState: 'visible', documentElement: { style: {} }, body: any(), head: any(), querySelector: () => null, getElementById: () => null, createElement: () => any() };
const bad = [], no = (w, t) => { if (!bad.some(b => b[0] === w && b[1] === t)) bad.push([w, t]); }, eur = c => `€${(c / 100).toFixed(2)}`, files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []));
const { clock } = await import(src + '/state/Clock.js'), { season } = await import(src + '/state/Season.js'), { limit } = await import(src + '/state/Limit.js'), Shop = await import(src + '/districts/neukoelln/shop.js');
const play = minutes => { for (let i = 0; i < minutes; i++) clock.tick(1); }, now = () => clock.dayNumber * 24 + clock.minute / 60, ENV = { temp: 14, rain: 0, snow: 0, weekday: 2, md: 615 }, fill = s => { for (const k of Shop.IDS) s.stock[k] = 500; };

// ── sleep ──
{
  const s = Shop.open(clock.dayNumber, clock.minute / 60, 0); s.staff = 'tarik'; s.hours = 3; fill(s); Shop.run(s, now(), ENV, clock.played); play(960); const worth = () => s.till - s.tab; Shop.run(s, now(), ENV, clock.played); if (!(s.till > 0)) no('sleep', 'the shop earns nothing on a day you play');
  clock.nextMorning(8); fill(s); Shop.run(s, now(), ENV, clock.played); const w0 = worth(); let desk = 0; if (limit.left('desk')) limit.use('desk');
  for (let i = 0; i < 100; i++) { clock.nextMorning(8); fill(s); Shop.run(s, now(), ENV, clock.played); if (limit.left('desk')) { limit.use('desk'); desk++; } } if (worth() !== w0) no('sleep', `100 nights bring the Späti ${eur(worth() - w0)}`); if (desk) no('sleep', `100 nights: ${desk} times paid at the desk`);
  play(480); if (!limit.left('desk')) no('sleep', 'the desk stays closed after eight hours of play'); const a = clock.dayNumber; clock.advance(3000); if (clock.dayNumber === a || clock.played !== 1440) no('sleep', `clock.played counts jumps: ${clock.played}`);
}
// ── counter ──
{
  const s = Shop.open(1, 12, 0); let paid = 0, gone = 0; fill(s); for (let i = 0; i < 2000; i++) { const id = Shop.IDS[i % Shop.IDS.length], before = { ...s.stock }, r = Shop.sell(s, id, 1 + i % 3, i); paid += r.cents; for (const k of Shop.IDS) gone += (before[k] - s.stock[k]) * Shop.priceOf(s, k); } if (paid !== gone) no('counter', `customers paid ${eur(paid)}, ${eur(gone)} left the shelf`);
  for (const k of Shop.IDS) s.stock[k] = 0; if (Shop.sell(s, 'mate', 2, 1).cents) no('counter', 'an empty shelf still sells');
}
// ── resale ──
{
  const { SELL, resale } = await import(src + '/districts/city_west/shops.js'), { price } = await import(src + '/districts/city_west/wear.js'), { GOALS } = await import(src + '/districts/city_west/things.js'), { DISTRICT_ITEMS } = await import(src + '/districts/index.js'), text = f => fs.readFileSync(`${src}/${f}`, 'utf8');
  const buy = [], put = (id, name, cents, live, warm) => buy.push({ id, name, cents: +cents, live, warm: +warm || 0 }); for (const m of text('street/Places.js').matchAll(/\['(\w+)', '([^']*)', (\d+), '/g)) put(m[1], m[2], m[3]); for (const [id, n, c] of DISTRICT_ITEMS) if (c && !/^cw_(uhr|wecker|hat|bike|player|decks|parfum)$/.test(id)) put(id, n, c);
  for (const m of text('districts/city_west/shops.js').matchAll(/this\.sell\('(\w+)', '([^']*)', (\d+)([^)]*)\)/g)) put(m[1], m[2], m[3], 1, m[4].match(/warm: (\d)/)?.[1]); for (const [key, g] of Object.entries(GOALS)) if (g.item) { put(g.item, g.n, g.p, 1, g.warm); buy.at(-1).key = key; }
  for (const m of text('data/encounters.js').matchAll(/\['(\w+)', '(the [^']*)', (\d+)\]/g)) put(m[1], `${m[2]}, haggled`, m[3] * 0.35); if (buy.length < 60) no('resale', `only ${buy.length} prices found: the check does not see the shops any more`);
  for (const [id, [name]] of Object.entries(SELL)) { const from = buy.filter(b => b.id === id); if (!from.length) no('resale', `${id}: sold, but no shop has it`); let worst = -1e9, at = null, high = 0; for (let d = 0; d < 366; d++) { const D = new Date(Date.UTC(2027, 0, 1 + d)); season.set({ date: D.toISOString().slice(5, 10) }); clock.setDay(1 + d); high = Math.max(high, resale(id)); for (const b of from) { const c = b.live ? price(b.cents, b.key || b.id, b.warm) : b.cents; b.low = Math.min(b.low ?? 1e9, c); } } for (const b of from) if (high - b.low > worst) { worst = high - b.low; at = b; } if (worst >= 0) no('resale', `${name}: bought for ${eur(at.low)} (${at.name}), sold for ${eur(high)}`); }
  const used = text('districts/city_west/rooms.js').match(/has\('buch'\) && ctx\.take\('buch'\)\) \{ ctx\.earn\((\d+)\)/); if (!used || used[1] >= Math.min(...buy.filter(b => b.id === 'buch').map(b => b.low ?? b.cents))) no('resale', 'the bookshop pays as much for a book as a stall takes');
}
// ── regulars ──
{
  let cents = 0, hits = 0; globalThis.BerlinStreet = { charge: c => { cents -= c; return true; }, earn: c => { cents += c; if (c > 0) hits++; return true; }, balance: () => 50000, addPfand: none, pfand: () => 0, buy: () => true, kind: () => null, item: () => null };
  const { Encounters } = await import(src + '/street/Encounters.js'), { META } = await import(src + '/districts/manifest.js'), { RIDES } = await import(src + '/data/rides.js'), { REGULARS } = await import(src + '/data/regulars.js'), all = [...(REGULARS || []), ...RIDES.filter(q => q.reg)]; for (const m of META) all.push(...((await import(`${src}/districts/${m.id}/index.js`)).default.regulars || []));
  for (const r of all) for (let part = 0; part < 9; part += 1) for (let pick = 0; pick < 5; pick++) {
    const save = { rep: 30, seen: {}, flags: {}, queue: [], people: {} }, E0 = { save, city: any(), game: { player: { yaw: 0 }, camera: any(), metroEconomy: { surfaceItems: {}, balanceCents: 50000, pfand: 0 } }, kit: any(), music: any(), px: r.day?.[0]?.[2] ?? 0, pz: r.day?.[0]?.[3] ?? 0, street: globalThis.BerlinStreet, store: none, say: none, go: none, stop: none, rep: none, person: () => me }, me = { met: 1, last: clock.dayNumber - 1, n: 9, bond: 9, k: { part } }, E = new Proxy(E0, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? any() : undefined) }), mk = { ...r }, cast = [{ p: mk, pos: { x: 0, y: 0, z: 0 }, to: none, bubbleName: r.name, update: none }];
    let paid = 0; clock.setDay(clock.dayNumber + 1); play(480); const day0 = clock.dayNumber; for (let visit = 0; visit < 8; visit++) { const c = Encounters.prototype.context.call(E, { key: 'r:' + r.id, def: r, reg: r, cast, props: any(), x: 0, z: 0, yaw: 0, t: 5, data: {} }); let steps = 0; cents = 0; hits = 0; const next = n => (steps === 1 ? Math.min(pick, n - 1) : (steps * 3 + pick + visit) % n), ask = async (_, a = ['Go on']) => { if (++steps > 200) throw new Error('never ends'); return next(a.length); };
      Object.assign(c, { ask, think: ask, wait: async () => {}, point: async () => 1, photo: async () => ({ people: 1, sight: true, far: 3 }), rally: async n => n, time: none, day: day0, hour: 12, away: visit ? 0 : 1, first: false }); me.last = day0; try { await r.talk(c, me); } catch { /* scenes.mjs is there for errors */ } if (hits && cents > 100) paid++; }
    if (paid > 1) no('regulars', `${r.id} pays ${paid} times in 8 visits on one day`);
  }
}
// ── writers ── (shorter with every block of docs/ECONOMY.md)
{
  const OK = ['systems/HomeBase.js', 'systems/HomeUpgradesV1.js', 'systems/DeliveryJobs.js', 'systems/Phase1315V1.js', 'systems/CityMissionModel.js', 'city/CityLost.js', 'street/Places.js', 'systems/InspectorGodV3.js', 'systems/EconomySystem.js', 'systems/BerlinLifeCoreV1.js', 'state/Wallet.js', 'systems/ConversationModelV1.js'];
  for (const f of files(src)) { const n = f.slice(src.length + 1); if (OK.includes(n)) continue; if (/balanceCents\s*(?:[-+]=|=(?!=))/.test(fs.readFileSync(f, 'utf8'))) no('writers', `${n} changes the balance itself`); }
}
for (const w of ['sleep', 'counter', 'resale', 'regulars', 'writers']) { const L = bad.filter(b => b[0] === w); log(`${L.length ? '✗' : '✓'} ${w}`); for (const [, t] of L) log('    ' + t); }
process.exit(bad.length ? 1 : 0);
