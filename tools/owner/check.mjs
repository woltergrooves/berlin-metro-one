// Berlin Life — owner check without playing: node tools/owner/check.mjs      run it before every push (needs node_modules: npm ci)
// It reads all of src/ and holds it against docs/FOUNDATION.md:
//   storage   every section and every name in the browser's storage has an owner (src/state/Owner.js), and every owner is still used
//   luck      Math.random() outside look() of Chance.js, unless it only makes a picture or a sound
//   time      the clock of the device (Date.now, new Date, performance.now is fine) outside the few places that are for it
//   jump      the clock of the game moved in another way than clock.pass()
//   foreign   writing in the save of Encounters from somewhere else
//   seed      a day number of yours used to decide what lies in the city (counted roughly)
// luck, time, jump, foreign and seed are counted per file in baseline.json. A number may only go down; a new file starts at nothing. Went down? node tools/owner/check.mjs --keep writes the lower numbers.
//   --all     show every place
// After that it tries the rules themselves: sleep, lived days, deliveries, the date, saving, slow pictures, luck, old saves.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { parseAst } from 'rollup/parseAst';
const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), src = repo + '/src', BASE = repo + '/tools/owner/baseline.json', ALL = process.argv.includes('--all'), KEEP = process.argv.includes('--keep'), none = () => {}, log = console.log, error = console.error; console.log = console.info = none;
const bad = [], no = (w, t) => { if (!bad.some(b => b[0] === w && b[1] === t)) bad.push([w, t]); };
const { SECTIONS, KEYS } = await import(src + '/state/Owner.js');

// ── reading the code ──
/** Settings of this device: never part of a save, never shared. */
const DEVICE = /^(berlin-(voices|sharp|heights|easy-drive|car-view|engine|map-off2?|map-photo|speedtest|ambience|steps|announce|radio.*|shader-log|stationlight|season|first-look|loaded-once|walk3d|music.*|en-strings-v1)|berlinLife\.quality|berlin\.safe\.backup.*|berlin-room|berlin-save-slots-v1\.before-format-2)$/;
/** Luck in these files is only picture or sound. */
const LOOK = /(lines\/LineWorld|TexturesV2|GfxV3|VisualPolish|CityFireworks|TrainPolish|CityWeather|\/sounds?\.js|\/snd\.js|systems\/(Ambience|CitySound|StreetMusic|CarRadio)|orchestra|musik|friedrichshain\/music|PoliceVan|people\/People\.js)/;
const TIME_OK = /^(state\/(City|Season|Store|Clock|SaveFormat|EnglishSaveMigration)|systems\/(SaveSlotBootV1|SafeSaveBootstrapV1|SpeedTest))\.js$/, LUCK_OK = /^state\/(Chance|City)\.js$/, SOUND = /getChannelData|createBufferSource|createOscillator/;
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? (e.name === 'vendor' ? [] : files(`${d}/${e.name}`)) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []));
const kids = n => Object.entries(n).filter(([k]) => k !== 'parent').flatMap(([, v]) => (Array.isArray(v) ? v : [v])).filter(v => v && typeof v.type === 'string'), walk = (n, f) => { f(n); for (const c of kids(n)) { c.parent = n; walk(c, f); } };
const isRandom = n => n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && (n.callee.object.name === 'Math' && n.callee.property.name === 'random' || n.callee.object.name === 'crypto');
/** → { hits: { luck: [[line, text]] … }, names: ['§section', 'key', …] } for one file. */
export function read(rel, text) {
  const hits = { luck: [], time: [], jump: [], foreign: [], seed: [] }, names = [], ast = parseAst(text), consts = new Map(), wraps = new Map(), lines = [0]; for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) lines.push(i + 1);
  const at = n => { let a = 0, b = lines.length; while (a < b - 1) { const m = (a + b) >> 1; if (lines[m] <= n.start) a = m; else b = m; } return a + 1; }, hit = (k, n, q = n) => hits[k].push([at(n), text.slice(q.start, Math.min(q.end, q.start + 90)).replace(/\s+/g, ' ')]);
  walk(ast, n => { if (n.type !== 'VariableDeclarator' || n.id.type !== 'Identifier' || !n.init) return; if (n.init.type === 'Literal' && typeof n.init.value === 'string') consts.set(n.id.name, n.init.value); if (n.init.type === 'TemplateLiteral') consts.set(n.id.name, n.init.quasis[0].value.cooked); if (n.init.type === 'ArrowFunctionExpression' && n.init.body.type !== 'BlockStatement') { let r = false; walk(n.init, q => { r ||= isRandom(q); }); if (r) wraps.set(n.id.name, n.init); } });
  const str = n => (!n ? null : n.type === 'Literal' ? String(n.value) : n.type === 'TemplateLiteral' ? n.quasis[0].value.cooked : n.type === 'BinaryExpression' ? str(n.left) : n.type === 'Identifier' ? consts.get(n.name) ?? null : null), up = (n, re) => { let p = n.parent; while (p && !re.test(p.type)) p = p.parent; return p; };
  const audio = n => { let p = up(n, /Function/), i = 0; while (p && i++ < 2) { if (p.end - p.start < 2600 && SOUND.test(text.slice(p.start, p.end))) return true; p = up(p, /Function/); } return false; }, wrapped = [...wraps.values()];
  walk(ast, n => {
    if (n.type === 'NewExpression' && n.callee.name === 'Date' && !n.arguments.length && !TIME_OK.test(rel)) hit('time', n, n.parent);
    if (n.type === 'AssignmentExpression' || n.type === 'UpdateExpression') { const t = n.left || n.argument; if (rel !== 'street/Encounters.js' && /^(globalThis|window)\.Berlin\w+\??\.save\b|\bE\.save\./.test(text.slice(t.start, t.end))) hit('foreign', n); }
    if (n.type === 'MemberExpression' && n.property.name === 'dayNumber' && !/^state\//.test(rel)) { let p = n.parent, i = 0; while (p && i++ < 5 && /Binary|Call|Template|Unary|Array/.test(p.type)) { if (p.type === 'BinaryExpression' && p.operator === '%' || p.type === 'CallExpression' && p.arguments.some(a => a.start <= n.start && a.end >= n.end) && /^(h|h1|hash|rnd|pick|seed|rand|roll|noise)$/i.test(p.callee.name || '')) { hit('seed', n, p); break; } p = p.parent; } }
    if (n.type !== 'CallExpression') return; const c = n.callee, name = c.name || c.property?.name, o = c.type === 'MemberExpression' ? text.slice(c.object.start, c.object.end) : '';
    if ((/^(readSection|writeSection)$/.test(name) || name === 'section' && /^(life|phone)\//.test(rel)) && !/^(state\/Store|life\/save)\.js$/.test(rel)) names.push([`§${str(n.arguments[0]) ?? '?'}`, at(n)]);
    if (/localStorage$/.test(o) && /^(get|set)Item$/.test(name) || o === 'indexedDB' && name === 'open' || /^(getItem|setItem)$/.test(c.name || '')) { const k = str(n.arguments[0]); if (k !== null) names.push([k, at(n)]); }
    if ((isRandom(n) || c.type === 'Identifier' && wraps.has(c.name)) && !LUCK_OK.test(rel) && !LOOK.test(rel)) { let p = n, inside = false; while ((p = p.parent)) if (wrapped.includes(p)) inside = true; if (!inside && !audio(n)) hit('luck', n, n.parent); }
    if (rel !== 'state/Clock.js' && (/(^|\.)(\w*[cC]lock|C|__berlinMetroTime)$|^clock\(\)\??$/.test(o.replace(/\?$/, '')) && /^(advance|nextMorning|setHour|setMinute|addMinutes|setDay|setWeekday)$/.test(name))) hit('jump', n);
    if (o === 'Date' && name === 'now' && !TIME_OK.test(rel)) hit('time', n, n.parent);
  });
  return { hits, names };
}
const KINDS = ['luck', 'time', 'jump', 'foreign', 'seed'], now = {}, used = new Set(), where = {}; let count = 0;
for (const f of files(src)) {
  const rel = f.slice(src.length + 1); let r; try { r = read(rel, fs.readFileSync(f, 'utf8')); } catch (e) { no('storage', `${rel} cannot be read: ${e.message}`); continue; } count++;
  for (const [k, line] of r.names) { if (k[0] === '§') { const s = k.slice(1); used.add(s); if (!Object.hasOwn(SECTIONS, s)) no('storage', `${rel}:${line} section "${s}" has no owner: add it to src/state/Owner.js`); } else { const q = Object.keys(KEYS).find(q => (q.endsWith('@') ? k.startsWith(q) : k === q)); if (!q && !DEVICE.test(k)) no('storage', `${rel}:${line} "${k}" has no owner: Owner.js, or DEVICE in this check when it is a setting`); } }
  for (const k of KINDS) if (r.hits[k].length) { (now[k] ||= {})[rel] = r.hits[k].length; (where[k] ||= []).push(...r.hits[k].map(h => `${rel}:${h[0]}  ${h[1]}`)); }
}
if (count < 900) no('storage', `only ${count} files read: the check does not see the game any more`); for (const s of Object.keys(SECTIONS)) if (!used.has(s)) no('storage', `section "${s}" is in Owner.js, but nothing uses it`);
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0), old = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : null; let lower = 0;
if (old) for (const k of KINDS) for (const f of new Set([...Object.keys(now[k] || {}), ...Object.keys(old[k] || {})])) { const a = now[k]?.[f] || 0, b = old[k]?.[f] || 0; if (a > b) no(k, `${f}: ${a}, was ${b}${b ? '' : ' (new)'}: ${where[k].filter(h => h.startsWith(f + ':')).slice(0, 6).join('\n        ')}`); else if (a < b) lower += b - a; }
if (!old || KEEP && !bad.length) fs.writeFileSync(BASE, JSON.stringify(Object.fromEntries(KINDS.map(k => [k, Object.fromEntries(Object.entries(now[k] || {}).sort())])), null, 1) + '\n');
// The check itself: a file that does everything wrong has to be caught.
{ const r = read('street/New.js', "const a = Math.random(); const b = Date.now(); clock.advance(5); globalThis.BerlinStreetLife.save.rep = 3; const d = [1, 2][clock.dayNumber % 2]; writeSection('nobody', 1);"); for (const k of KINDS) if (r.hits[k].length !== 1) no(k, `a wrong file is not caught (${r.hits[k].length})`); if (r.names[0]?.[0] !== '§nobody') no('storage', 'a wrong section is not caught'); }

// ── trying the rules ──
const mem = new Map(), on = {}; let T = Date.UTC(2026, 11, 31, 21, 0), writes = 0; Date.now = () => T;   // 31 December, 22:00 in Berlin
Object.assign(globalThis, { addEventListener: (k, f) => (on[k] ||= []).push(f), removeEventListener: none, location: new URL('https://x.test/') }); globalThis.window = globalThis;
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => mem.get(k) ?? null, setItem: (k, v) => { if (k === 'berlin-state-v2') writes++; mem.set(k, String(v)); }, removeItem: k => mem.delete(k) } });
globalThis.document = { hidden: false, addEventListener: (k, f) => (on[k] ||= []).push(f), dispatchEvent: none, querySelector: () => null };
const { clock } = await import(src + '/state/Clock.js'), S = await import(src + '/state/Store.js'), { city, cityClock } = await import(src + '/state/City.js'), { chance } = await import(src + '/state/Chance.js'), stored = () => JSON.parse(mem.get('berlin-state-v2') || '{}');
const at = (day, h, m = 0) => { clock.setDay(day); clock.setMinute(h * 60 + m); }, play = min => { for (let i = 0; i < min; i++) { T += 1000; clock.tick(1); } }, away = ms => { document.hidden = true; for (const f of on.visibilitychange) f(); T += ms; document.hidden = false; for (const f of on.visibilitychange) f(); };
/** Open a save: what is stored, after so much time away. */
const open = (state, ms = 0) => { T += ms; if (state) mem.set('berlin-state-v2', JSON.stringify(state)); else mem.clear(); S.reloadStore(); clock.reload(); city.reload(); };
{ // sleep
  open(null); at(3, 1); const w = clock.weekday; clock.nextMorning(8); if (clock.dayNumber !== 3 || clock.weekday !== w || clock.minute !== 480) no('sleep', `to bed at 1:00 on day 3: awake on day ${clock.dayNumber}, ${clock.hhmm}`); clock.nextMorning(8); if (clock.dayNumber !== 4) no('sleep', 'to bed at 8:00 is not the next day'); at(5, 23); clock.nextMorning(8); if (clock.dayNumber !== 6) no('sleep', `to bed at 23:00 on day 5: awake on day ${clock.dayNumber}`); at(7, 7, 59); clock.nextMorning(8); if (clock.dayNumber !== 7) no('sleep', 'one minute of sleep costs a day'); const a = clock.totalMinutes; at(8, 1); clock.nextMorning(7); if (clock.totalMinutes - a !== 360) no('sleep', 'the minutes of a night are counted wrong');
}
{ // lived days
  open(null); if (clock.livedDay !== 1) no('lived', `a new game starts on lived day ${clock.livedDay}`); for (let i = 0; i < 100; i++) clock.nextMorning(8); if (clock.livedDay !== 1) no('lived', `100 nights in a row are ${clock.livedDay - 1} lived days`); open(null); for (let i = 0; i < 20; i++) { play(840); clock.nextMorning(8); } if (clock.livedDay !== clock.dayNumber) no('lived', `play and sleep, twenty times: lived day ${clock.livedDay}, day ${clock.dayNumber}`); play(3 * 1440); if (clock.livedDay !== clock.dayNumber) no('lived', 'three days without sleep are not three lived days');
  const s = stored(), n = clock.livedDay; open(s); if (clock.livedDay !== n) no('lived', 'the lived days are not in the save'); delete s.clock.lived; s.clock.dayNumber = 40; open(s); if (clock.livedDay !== 40) no('lived', `an old save on day 40 has lived ${clock.livedDay} days`); play(300); const p = clock.livedDay; clock.nextMorning(8); if (clock.livedDay !== p) no('lived', 'five hours are enough for a lived day');
}
{ // pass
  open(null); const p = clock.played; clock.pass(20); if (clock.minute !== 515 || clock.played !== p) no('pass', 'a coffee of twenty minutes is something else'); clock.shared = true; clock.pass(20); if (clock.minute !== 515) no('pass', 'together one player moves the clock'); clock.shared = false;
}
{ // deliveries: with the game closed they stand still
  const text = fs.readFileSync(src + '/systems/DeliveryJobs.js', 'utf8'); if (/expiresAt\s*[:=]|Date\.now\(\)\s*[<>]/.test(text.replace(/delete j\.expiresAt/, ''))) no('deliveries', 'a delivery runs on the clock of the device');
  const game = { renderer: {}, player: {}, ui: { notify: none }, metroEconomy: { surfaceItems: {}, jobs: {}, balanceCents: 0, activeDelivery: { status: 'active', to: 'Zoo', seconds: 300, basePay: 1500, maxTip: 0, expiresAt: T - 1, startedAt: T - 3e5 } } }; globalThis.__berlinMetroGame = game; globalThis.CustomEvent = class {}; globalThis.requestAnimationFrame = none; globalThis.performance ??= { now: () => 0 };
  open(null); await import(src + '/systems/DeliveryJobs.js'); for (let i = 0; i < 20 && !game.kurier; i++) await new Promise(r => setTimeout(r, 20)); const K = game.kurier; if (!K) no('deliveries', 'the courier does not start'); else {
    if (!K.active() || K.left() !== 300) no('deliveries', `an old delivery gets ${K.left()} seconds`); K.finish(); if (!K.accept()) no('deliveries', 'cannot be accepted'); const all = K.left(); if (!(all >= 180)) no('deliveries', `starts with ${all} seconds`); play(60); if (Math.abs(all - 60 - K.left()) > 0.01) no('deliveries', `a minute of play costs ${all - K.left()} seconds`); const l = K.left(); away(5 * 36e5); if (K.left() !== l || !K.active()) no('deliveries', 'five hours away cost time'); clock.nextMorning(8); if (K.left() !== l) no('deliveries', 'sleeping costs time'); play(600); if (K.left() !== 0) no('deliveries', 'never late'); if (K.finish()) no('deliveries', 'too late is still paid'); if (game.metroEconomy.jobStats.failed !== 1) no('deliveries', 'too late is not counted'); }
}
{ // date
  const d = (y, m, a) => Date.UTC(y, m - 1, a) / 864e5, is = (want, t) => { if (city.date !== want) no('date', `${t}: ${new Date(city.date * 864e5).toISOString().slice(0, 10)}`); }, eve = d(2026, 12, 31); T = Date.UTC(2026, 11, 31, 21, 0); open(null); at(9, 22, 30); is(eve, 'New Year’s Eve'); let rang = 0; const off = city.onDate(() => rang++);
  T = Date.UTC(2026, 11, 31, 22, 59, 30); at(9, 22, 30); play(60); is(eve, 'midnight outside, 23:30 in the game'); play(200); is(eve, '2:50 in the game'); play(100); is(eve + 1, 'after 4:00'); if (rang !== 1) no('date', `told ${rang} times`); off();
  T = Date.UTC(2026, 11, 31, 22, 50); open(null); at(9, 20); const s = stored(); s.updatedAt = T; open(s, 20 * 6e4); is(eve, 'opened again after twenty minutes'); open({ ...s, updatedAt: T }, 61 * 6e4); is(eve + 1, 'opened again after an hour'); T = Date.UTC(2026, 11, 31, 22, 50); open(null); at(9, 20); away(20 * 6e4); is(eve, 'another app for twenty minutes'); away(61 * 6e4); is(eve + 1, 'another app for an hour'); T = Date.UTC(2026, 11, 31, 22, 50); open(null); at(9, 23); T += 20 * 6e4; clock.nextMorning(8); is(eve + 1, 'slept past 4:00');
  T = Date.UTC(2026, 6, 1, 22, 30); open(null); is(d(2026, 7, 2), 'summer time'); if (cityClock.date !== city.date || cityClock.day !== clock.dayNumber) no('date', 'the clock of the city says something else');
}
{ // saving
  open(null); play(2); writes = 0; const h = clock.minute; play(50); if (writes > 6) no('saving', `${writes} times in fifty seconds`); if (Math.floor(h / 60) === Math.floor(clock.minute / 60) && writes < 4) no('saving', `only ${writes} times in fifty seconds`); writes = 0; at(2, 9, 59); writes = 0; play(2); if (!writes) no('saving', 'not at a new hour'); play(3); for (const f of on.pagehide) f(); if (Math.abs(stored().clock.minute - clock.minute) > 0.02) no('saving', 'not when the game closes');
  const t = fs.readFileSync(src + '/systems/Phase12FixV2.js', 'utf8').match(/dt=Math\.min\(([\d.]+),/); if (!(t && +t[1] >= 0.2 && +t[1] <= 1)) no('saving', 'slow pictures make a slow clock, or being away counts as time');
}
{ // owner and seed
  console.error = none; S.writeSection('nobody', 1); if (stored().nobody || S.readSection('nobody') !== null) no('owner', 'a section without an owner is saved'); console.error = error; const old = { schema: 2, updatedAt: T, clock: { dayNumber: 40, minute: 700, totalMinutes: 5e4, played: 900, weekdayOffset: 0 } }; open(old); if (city.seed !== 129) no('owner', `an old city gets seed ${city.seed}`); open(null); const a = city.seed; if (a === 129 || !(a > 0)) no('owner', 'a new city has no seed of its own'); play(20); open(stored()); if (city.seed !== a) no('owner', 'the seed is not kept'); if (stored().city.day !== clock.dayNumber) no('owner', 'the day of the city is not kept');
  open(old); const x = [...Array(2000).keys()].map(i => chance('place' + i, 'bottles', 12)); at(12, 9); if (x.some((v, i) => v !== chance('place' + i, 'bottles'))) no('luck', 'two players in one city see something else'); const m = x.reduce((p, q) => p + q, 0) / x.length; if (Math.abs(m - 0.5) > 0.03 || new Set(x).size < 1990 || x.some(v => v < 0 || v >= 1)) no('luck', `chance() is not even: ${m}`); const y = x.map((_, i) => chance('place' + i, 'bottles', 13)), cor = x.reduce((p, v, i) => p + (v - 0.5) * (y[i] - 0.5), 0) / x.length * 12; if (Math.abs(cor) > 0.08) no('luck', `a day follows from the day before: ${cor.toFixed(2)}`);
}
console.error = error;
for (const w of ['storage', ...KINDS, 'sleep', 'lived', 'pass', 'deliveries', 'date', 'saving', 'owner']) { const L = bad.filter(b => b[0] === w), n = KINDS.includes(w) ? `  ${sum(now[w])} old places in ${Object.keys(now[w] || {}).length} files` : ''; log(`${L.length ? '✗' : '✓'} ${w}${n}`); for (const [, t] of L) log('    ' + t); if (ALL && where[w]) for (const h of where[w]) log('      ' + h); }
if (lower && !KEEP) log(`${lower} fewer than before: node tools/owner/check.mjs --keep`); process.exit(bad.length ? 1 : 0);
