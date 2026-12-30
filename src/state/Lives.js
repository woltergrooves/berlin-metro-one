// Berlin Life — Lives: who lived here before you, and what goes along when you leave (roadmap 24f). The only file that writes the section `lives`. Words: data/lives.js, people: life/Lives.js. Rules: docs/LIFE.md
//   lives.list            the lives that are over, the newest first: { n, name, who, age, days, weeks, title, tk (its key), to, from, said, lines, good [ids], bad [ids], debt }
//   lives.before · no     the one before you, or null · your own number (the first of us was fifteen)       lives.word(n) = 'Sixteen'
//   lives.estate()        { all, cents (the quarter), black (part of it without papers), debt, stays [text] }: money, savings and shares, less what you owe
//   lives.things()        what you could give away: { car: [], pet: [], goods: [] }
//   lives.end(o)          writes down this life and what the next one gets as `next`. Nothing changes yet: SaveSlots.js turns the page when the game starts again (nextLife in SaveFormat.js), so that nobody still writes in the old life. cancel() takes it back
//   lives.unpack()        the next one gets the envelope and the thing, once
// Save section `lives`: v, list, left { cents, black, debt, thing, from, got, day, wrote }, next { life, left } or null
import { HOMES } from '../data/economy.js';
import { ADDR } from '../data/homes.js';
import { SILENT, TITLES } from '../data/lives.js';
import { bank } from './Bank.js';
import { cars } from './Cars.js';
import { clock } from './Clock.js';
import { goods } from './Goods.js';
import { homes } from './Homes.js';
import { total } from './Market.js';
import { memory } from './Memory.js';
import { money } from './Money.js';
import { pets } from './Pets.js';
import { STATE_KEY, safeParse } from './SaveFormat.js';
import { self } from './Self.js';
import { readSection, writeSection } from './Store.js';
import { week } from './Week.js';
import { years } from './Years.js';

export const FIRST = 15, SHARE = 0.25, DAYS = 3;
const WORDS = ['Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five'], KNOWN = ['miro', 'lea', 'deniz', 'ilse', 'brandt', 'paule'];
let s = null; const S = () => (s ||= { v: 1, list: [], left: null, next: null, ...(readSection('lives') || {}) }), store = () => writeSection('lives', S()), or = v => v || {}, sum = o => Object.values(o || {}).reduce((a, n) => a + (Number(n) || 0), 0), rent = () => Math.max(0, globalThis.__berlinMetroGame?.metroEconomy?.home?.rentDebt || 0);

export const lives = {
  get data() { return S(); }, get list() { return S().list; }, get before() { return S().list[0] || null; }, get left() { return S().left; }, get no() { return FIRST + S().list.length; },
  word: (n = lives.no) => WORDS[n - FIRST] || String(n), store, reload() { s = null; },
  // ── What there is ──
  estate() {
    const owe = rent() + Object.values(bank.data.owe).reduce((a, o) => a + (o.c || 0), 0), all = money.balance + bank.saved + total() - owe, cents = Math.max(0, Math.floor(all * SHARE / 100) * 100), stays = [], put = (n, a, b) => n && stays.push(n === 1 ? a : b.replace('#', n));
    put(homes.list.filter(e => e.how === 'own').length, 'a home of your own', '# homes of your own'); put((or(readSection('firms')).list || []).length, 'a firm', '# firms'); put(cars.list.length, 'a car', '# cars'); return { all, cents, black: Math.min(cents, Math.floor(money.black * SHARE)), debt: all < 0 ? Math.min(HOMES.rosa.cap, Math.ceil(-all)) : 0, stays };
  },
  things: () => ({ car: cars.list.filter(c => !(c.held >= clock.dayNumber)).map(c => ({ k: 'car', id: c.id, n: cars.name(c) })), pet: pets.list.map(p => ({ k: 'pet', id: p.id, n: p.name })), goods: [...goods.list].sort((a, b) => goods.worth(b) - goods.worth(a)).slice(0, 12).map(g => ({ k: 'goods', id: g.i, n: goods.short(g) })) }),
  /** What was so in this life. Only what one can still see in the save. */
  facts() {
    const E = lives.estate(), B = memory.status().bonds, h = or(readSection('house')), c = Object.values(or(readSection('careers')).c || {}), J = or(readSection('jail')), H = or(readSection('heist'));
    return { days: clock.livedDay, weeks: week.n, all: E.all, debt: E.debt, tickets: memory.priors('ticket', true), police: memory.priors(null, true), jail: J.count || 0, deals: or(readSection('dealer')).n || 0, end: h.end || '', sign: h.sign ? 1 : 0, art: H.sold || 0, coup: or(readSection('coup')).wins || 0, firms: (or(readSection('firms')).list || []).length, homes: homes.list.length, cars: cars.list.length, nights: or(readSection('crew')).nights || 0,
      hoods: Object.keys(or(readSection('been')).o || {}).length, shifts: c.reduce((a, q) => a + (q.n || 0), 0), stories: Object.values(or(readSection('paper')).s || {}).filter(q => q.out).length, swan: or(readSection('water')).swan ? 1 : 0, photo: years.data.ev['life-photo'] !== undefined ? 1 : 0, matches: or(readSection('club')).n || 0, sold: or(readSection('trade')).sold || 0, books: Object.keys(or(readSection('books')).done || {}).length, friends: Object.values(B).filter(b => b >= 6).length, foes: Object.values(B).filter(b => b <= -2).length, dog: pets.dog ? 1 : 0, cat: pets.cat ? 1 : 0, evenings: sum(or(readSection('town')).been) };
  },
  /** → [key, title] */
  title(f = lives.facts()) { const had = new Set(S().list.map(l => l.tk)), L = TITLES.map(([k, t, on]) => [on(f), k, t]).filter(q => q[0] > 0).sort((a, b) => b[0] - a[0]); const q = L.find(e => !had.has(e[1])) || L.at(-1); return [q[1], q[2]]; },
  /** The first, the middle and the last page of the book. */
  lines() { const L = years.data.book.filter(b => b[2]?.length), pick = [...new Set([L.at(-1), L[Math.floor(L.length / 2)], L[0]])].filter(Boolean); return pick.map(b => [b[0], b[2].find(t => !/^Turned \d/.test(t)) || b[2][0]]); },
  // ── The end ──
  wrap(t) {
    if (!t) return null; if (t.k === 'goods') { const g = goods.get(t.id); return g && { k: 'goods', n: t.n, g: { t: g.t, c: g.c, s: g.s } }; } if (t.k === 'pet') { const p = pets.get(t.id); return p && { k: 'pet', n: p.name, p: { ...p, age: pets.years(p), week: 0, day: 1, bowl: Math.max(3, p.bowl || 0), hungry: 0, still: 0, m: 0 } }; }
    const c = cars.get(t.id); if (!c) return null; const q = { ...c, gift: 1, paid: 0, black: 0, tp: {}, boot: {}, fines: 0, owe: 0, day: 1, note: 0, paidTill: 0 }, a = ADDR[c.in]; for (const k of ['look', 'hits', 'held', 'known', 'fix', 'kit']) delete q[k]; if (a) { delete q.in; q.x = Math.round((a.door[0] + Math.sin(a.door[2]) * 4) * 100) / 100; q.z = Math.round((a.door[1] + Math.cos(a.door[2]) * 4) * 100) / 100; q.bay = 1; } return { k: 'car', n: cars.name(c), c: q };
  },
  /** o: { to, from ('' = a stranger, or a friend), said, thing } → the life as it will be written down */
  end({ to, from = '', said = '', thing = null }) {
    const E = lives.estate(), B = memory.status().bonds, [tk, title] = lives.title(); const life = { n: lives.no, name: self.name, who: self.look().who, age: self.age, days: clock.livedDay, weeks: week.n, title, tk, to, from, said: said || SILENT, quiet: said ? 0 : 1, lines: lives.lines(), good: KNOWN.filter(i => B[i] >= 5), bad: KNOWN.filter(i => B[i] <= -2), debt: E.debt };
    S().next = { life, left: { cents: E.cents, black: E.black, debt: E.debt, thing: lives.wrap(thing), from, got: 0, day: 0, wrote: 0 } }; store(); return S().next;
  },
  cancel() { S().next = null; store(); },
  /** Did it really reach the storage? Otherwise you stay who you are. */
  get safe() { try { return !!safeParse(localStorage.getItem(STATE_KEY))?.lives?.next; } catch { return false; } },
  // ── The beginning ──
  /** First it is written down that it has been given, together with the money: closing the game in between never gives it twice. */
  unpack() {
    const q = S().left, b = lives.before; if (!q || q.got) return null; q.got = 1; writeSection('lives', S(), true); if (q.cents) money.move(q.cents, { label: `A quarter, from ${b?.name || 'the one before you'}`, where: 'Hauptbahnhof', src: 'lives', black: q.black }); const t = q.thing;
    if (t?.k === 'car') { const D = cars.data; D.list.push({ ...t.c, id: ++D.n }); cars.store(); } if (t?.k === 'pet') { const D = pets.data; if (pets.free(t.p.k)) { D.list.push({ ...t.p, id: ++D.n, day: clock.livedDay, week: week.n }); pets.store(); } } if (t?.k === 'goods') goods.add(t.g.t, { c: t.g.c, sc: t.g.s, from: b?.name || 'The one before you' });
    delete q.thing; store(); return { ...q, thing: t };
  },
};
(globalThis.BerlinDev ??= {}).Lives = lives;
