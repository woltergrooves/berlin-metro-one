// Berlin Life — Market: shares and coins (24 Dec 2026). Prices, news and what you own. The app: src/systems/MarketPage.js. Rules: docs/ECONOMY.md
// Prices follow from the seed of your city (City.js), the day and the minute on your clock and from nothing else, so loading a save again changes nothing and a friend who is further on cannot tell you what is coming.
//   a day   the whole market moves (quiet and wild weeks: calm follows calm, storm follows storm), every paper on top of that by itself, now and then a jump with news
//   inside  a path from the first price to the last, to the minute. Shares: Monday to Friday 9:00 to 17:30, overnight news shows at the opening. Coins: always
// It is a fair game before costs: on average nothing goes up by waiting, so sleeping does not pay (tools/economy/check.mjs, `market`). Costs: €1 an order and the gap between buying and selling.
// Only money with papers can go in (money.clean).
// Companies are invented. Bitcoin and Ether carry their own names and started from their real price of 23 December 2026; from there on everything is made up.
// New coins (rug pulls) have their own part below. Numbers n0, n1 … in the save.
// Save section `market`: { pos: { id: [units, what it cost you in cents, 1 = you know that it has ended] }, gain: what you made or lost by selling }
import { clock } from './Clock.js';
import { city, FIRST_SEED } from './City.js';
import { money } from './Money.js';
import { readSection, writeSection } from './Store.js';

export const FEE = 100, MIN = 500, OPEN = 540, CLOSE = 1050;
// id, name, what it is, price in cents on day 1, how strongly it follows the market, its own daily movement, half the gap between buying and selling
export const PAPERS = [
  ['B30', 'Berlin 30 ETF', 'All the big ones in one', 6240, 1, 0, 0.0005], ['KUT', 'Kutsche SE', 'Rides by app', 2380, 1.4, 0.021, 0.0015], ['HVE', 'Havel Energie', 'Power and heating', 4115, 0.6, 0.009, 0.001], ['KRB', 'Kurbel Motoren', 'Cars, since last year electric', 7830, 1.3, 0.015, 0.001], ['MGB', 'Müggel Bräu', 'Beer', 1865, 0.4, 0.009, 0.0015],
  ['ADO', 'Adlershof Optik', 'Lenses for chip factories', 21240, 1.6, 0.019, 0.001], ['PNK', 'Panke Pharma', 'One medicine, almost ready', 940, 0.9, 0.042, 0.003], ['PLW', 'Platte Wohnen', '61,000 flats', 2715, 0.8, 0.012, 0.001], ['S24', 'Späti24', 'Chips at your door in ten minutes', 386, 1.5, 0.036, 0.003],
  ['BTC', 'Bitcoin', 'The first one', 4336000, 1, 0.004, 0.004], ['ETH', 'Ether', 'The second one', 142000, 1.25, 0.013, 0.005], ['PFND', 'Pfandcoin', '25 cents each, says the website', 25, 1.1, 0.045, 0.012], ['DNR', 'Dönercoin', 'Began as a joke', 0.7, 1.2, 0.085, 0.02],
].map(([id, name, what, start, beta, own, gap], i) => ({ id, i, name, what, start, beta, own, gap, coin: i > 8 }));
export const paper = id => PAPERS.find(p => p.id === id) || (/^n\d+$/.test(id) ? coin(+id.slice(1)) : undefined);
const MOOD = [0.0085, 0.024], PAST = 91, SHARE_OF_NIGHT = 0.3;   // daily movement of the share market and of the coins; days of history on day 1; part of a day's movement that happens overnight

/** Courses in which nothing explodes or dies in the first 400 days (one in four of the first 1,500: shares stay between 0.35 and 3.2 times their first price, Pfandcoin and Dönercoin between 0.02 and 12). Every city gets one of them; cities from before the seeds keep the first. */
export const COURSES = [2, 4, 7, 15, 20, 21, 24, 26, 36, 46, 48, 49, 54, 57, 58, 60, 66, 73, 80, 82, 87, 92, 93, 96, 102, 103, 107, 111, 112, 113, 114, 117, 121, 143, 144, 146, 153, 157, 159, 165, 166, 175, 176, 177, 181, 188, 189, 191, 192, 194, 196, 197, 201, 209, 215, 218, 220, 221, 226, 231, 232, 234, 238, 240, 245, 249, 252, 255, 257, 260, 265, 267, 269, 278, 289, 291, 292, 294, 297, 298, 299, 304, 306, 312, 313, 315, 323, 326, 327, 330, 331, 343, 344, 349, 350, 352, 353, 355, 356, 362];
let seed = city.seed === FIRST_SEED ? FIRST_SEED : COURSES[city.seed % COURSES.length];
const rnd = (a, b, c) => { let h = (seed + 0x9e3779b9) ^ Math.imul(a + 113, 0x85ebca6b); h = Math.imul(h ^ (h >>> 15), 0xc2b2ae35) ^ Math.imul(b + 4099, 0x27d4eb2f); h = Math.imul(h ^ (h >>> 13), 0x165667b1) ^ Math.imul(c + 7, 0x9e3779b1); h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const norm = (a, b, c) => Math.sqrt(-2 * Math.log(1 - rnd(a, b, c) * 0.999999)) * Math.cos(2 * Math.PI * rnd(a, b, c + 50));
/** A day's movement for a given strength: now and then two and a half times as strong, and on average exactly nothing. */
const WILD = 0.04, move = (s, a, b) => { const k = rnd(a, b, 2) < WILD ? 2.5 : 1, n = norm(a, b, 3) * s * k; return n - Math.log((1 - WILD) * Math.exp(s * s / 2) + WILD * Math.exp(6.25 * s * s / 2)); };
const weekday = d => (((clock.weekday + d - clock.dayNumber) % 7) + 7) % 7, works = d => weekday(d) < 5;
/** Every company opens its books once in four weeks, on a working day before the opening. */
const books = (p, d) => !p.coin && p.own > 0 && (((d + p.i * 3) % 28) + 28) % 28 === 5 && works(d);
const JUMP = 1.9;

let days = null, key = '';
/** The days so far, one after the other: { h: how wild, r: [night, day] per paper, c: last price per paper }. */
function until(day) {
  const k = `${seed}:${(((clock.weekday - clock.dayNumber) % 7) + 7) % 7}`; if (k !== key) { key = k; days = []; }
  if (!days.length) { const L = []; let h = [1, 1], c = PAPERS.map(() => 0); for (let d = 1 - PAST; d <= 0; d++) { const q = next(d, h, c); h = q.h2; c = q.c; L.push(q); } PAPERS.forEach((p, i) => { const f = Math.log(p.start) - c[i]; for (const q of L) q.c = Object.assign([...q.c], { [i]: q.c[i] + f }); }); days = L; }
  while (days.length < day + PAST) { const a = days.at(-1); days.push(next(days.length + 1 - PAST, a.h2, a.c)); } return days;
}
function next(d, h, c) {
  const open = works(d), z = [0, 1].map(m => (m === 0 && !open ? 0 : norm(900 + m, d, 9))), m = [0, 1].map(q => { const s = MOOD[q] * Math.sqrt(h[q]); return q === 0 && !open ? 0 : z[q] * s; });
  const h2 = h.map((v, q) => (q === 0 && !open ? v : Math.min(5, Math.max(0.35, 0.06 + 0.1 * z[q] * z[q] * v + 0.84 * v))));
  const r = PAPERS.map(p => { if (!p.coin && !open) return [0, 0, 0]; const q = p.coin ? 1 : 0, s = MOOD[q] * Math.sqrt(h[q]) * p.beta, b = books(p, d), own = p.own * (b ? JUMP : 1), x = m[q] * p.beta - s * s / 2 + (own ? move(own, p.i, d) : 0), S = Math.hypot(s, own); return p.coin ? [0, x, S] : b ? [x * 0.8, x * 0.2, S * 0.5] : [x * SHARE_OF_NIGHT, x * (1 - SHARE_OF_NIGHT), S * (1 - SHARE_OF_NIGHT)]; });
  return { d, h2, r, c: c.map((v, i) => v + r[i][0] + r[i][1]) };
}
/** Between the first and the last price of a day: halves of halves, each with its own little push. u 0…1 */
function wander(i, d, u, s) { let a = 0, b = 1, fa = 0, fb = 0, n = 1; for (let l = 0; l < 10; l++) { const m = (a + b) / 2, f = (fa + fb) / 2 + norm(i + 300, d, 100 + n) * s * 0.5 * Math.sqrt(b - a); if (u < m) { b = m; fb = f; n *= 2; } else { a = m; fa = f; n = n * 2 + 1; } } return fa + (fb - fa) * (u - a) / (b - a); }
// ── new coins: they appear every few days, shoot up, and more than half of them are a rug pull ──
// Each has a risk of its own for every day. What the website says about itself fits that risk most of the time, not always. While it lives it climbs, the riskier the steeper, but never enough to make up
// for the end: on average you lose. At the end the founder takes the money out: 97 to 99.5% gone in six minutes. One in three times nobody can sell in the two hours before.
const EVERY = 4, SHOWN = 12, NAMES = [['SafeSpree', 'As safe as the river'], ['Currywurst Inu', 'A dog with a sausage'], ['Luftschloss', 'Property, in the cloud'], ['Techno Taube', 'The pigeon that never sleeps'], ['Schrebergarten Swap', 'Trade like your neighbour'], ['Pankow Pump', 'The name says it'], ['Tante Emma AI', 'The corner shop, but it thinks'], ['Mietendeckel', 'This one goes up'], ['Kiezdoge', 'The people’s dog'], ['Glühwein Gold', 'Warm, and only in season'], ['Zweite Miete', 'Pays your rent, says the founder'], ['Spargelcoin', 'White gold from Beelitz'], ['Bezirk DAO', 'Everybody votes, one decides'], ['Plattenbau Punks', '61,000 pictures of windows'],
  ['Mate Protocol', 'Never sleep on a trade'], ['Grunewald Yield', '4% a day, guaranteed'], ['Kebab Cash', 'With everything'], ['Flaschenpost', 'You send it, somebody finds it'], ['Ringbahn Finance', 'It always comes round again'], ['Wolkenkuckuck', 'The third try of the same team'], ['Hinterhof', 'Only for people who know people'], ['Spree Pearl', 'Rare, says everybody who has some']], RISK = [[0.2, 0.01], [0.5, 0.05], [0.8, 0.12], [1, 0.22]];
const coins = new Map();
/** Number k of the new coins, k = 0, 1, 2 … */
function coin(k) {
  if (k < 0) return null; const id = `${seed}:${k}`; if (coins.has(id)) return coins.get(id); const r = n => rnd(5000 + k, 1, n), i = 1000 + k, [name, what] = NAMES[k % NAMES.length], again = Math.floor(k / NAMES.length), level = RISK.findIndex(q => r(1) < q[0]), h = RISK[level][1], born = (2 + k * EVERY) * 1440 + 540 + Math.floor(r(2) * 700), bad = n => r(n) < [0.1, 0.35, 0.7, 0.92][level];
  let rug = null; for (let j = 1; j < 400 && rug === null; j++) if (rnd(5000 + k, j, 20) < h) rug = (Math.floor(born / 1440) + j) * 1440 + Math.floor(rnd(5000 + k, j, 21) * 1430);
  const c = { id: 'n' + k, i, name: name + (again ? ` ${again + 1}.0` : ''), what, fresh: 1, coin: true, own: 0.2, gap: 0.03, born, rug, left: 0.005 + r(3) * 0.025, trap: r(4) < 0.34, start: [0.08, 0.9, 4, 12][Math.floor(r(5) * 4)], h, cum: [0], facts: [
    bad(6) ? ['Team', 'Anonymous. A cartoon and a first name'] : ['Team', 'Three people with a face and an address'], bad(7) ? ['The money in the pot', 'Can be taken out at any time'] : ['The money in the pot', 'Locked for a year'], ['The founder keeps', `${bad(8) ? 45 + Math.floor(r(9) * 40) : 4 + Math.floor(r(9) * 12)}% of all coins`], bad(10) ? ['Promise', ['“You cannot lose.”', '“Last chance, this night only.”', '“A famous person is in. We cannot say who.”'][Math.floor(r(11) * 3)]] : ['Promise', 'None. There is a list of risks, four pages long']] };
  coins.set(id, c); return c;
}
function freshPrice(p, T) {
  const at = t => { const d0 = Math.floor(p.born / 1440), d = Math.floor(t / 1440), j = d - d0, x = n => { const s = p.own; return norm(p.i, d0 + n, 3) * s - s * s / 2 - 0.6 * Math.log(1 - p.h * 0.98); }; while (p.cum.length <= j) p.cum.push(p.cum.at(-1) + x(p.cum.length - 1)); const u = Math.min(0.99999, (t - d * 1440) / 1440); return p.cum[j] + x(j) * u + wander(p.i, d, u, p.own); };
  T = Math.max(T, p.born); const f = at(p.born); if (p.rug === null || T < p.rug) return p.start * Math.exp(at(T) - f); return p.start * Math.exp(at(p.rug) - f + Math.log(p.left) * Math.min(1, (T - p.rug) / 6));
}
const now = () => clock.dayNumber * 1440 + clock.minute;
export const gone = p => !!p.fresh && p.rug !== null && now() >= p.rug;
/** The new coins you can see now, newest first: twelve days, or two after the end, or as long as you have some. */
export function fresh() { const t = now(), L = [], P = own().pos; for (let k = Math.floor((clock.dayNumber - 2) / EVERY) + 1; k >= 0; k--) { const p = coin(k); if (p.born > t) continue; if (P[p.id] || t - p.born < SHOWN * 1440 && !(p.rug !== null && t > p.rug + 2880)) L.push(p); else if (t - p.born > 40 * 1440 && !Object.keys(P).some(q => /^n/.test(q))) break; } return L; }
/** Coins of yours that have ended since you last looked: [{ p, cost, worth }] (MarketPage.js tells you). */
export function ended() { const s = own(), L = []; for (const [id, q] of Object.entries(s.pos)) { const p = paper(id); if (p && gone(p) && now() > p.rug + 6 && !q[2]) { q[2] = 1; L.push({ p, cost: q[1], worth: held(p).worth }); } } if (L.length) writeSection('market', s); return L; }
/** The price in cents (not rounded) of a paper on a day at a minute. */
export function price(p, day = clock.dayNumber, minute = clock.minute) {
  if (p.fresh) return freshPrice(p, day * 1440 + minute);
  const L = until(day), q = L[day + PAST - 1], y = L[day + PAST - 2]; if (!q) return Math.exp(L[0].c[p.i]); const was = y ? y.c[p.i] : q.c[p.i], [a, b, s] = q.r[p.i];
  if (p.coin) return Math.exp(was + b * minute / 1440 + wander(p.i, day, Math.min(0.99999, minute / 1440), s)); if (!works(day) || minute < OPEN) return Math.exp(was); if (minute >= CLOSE) return Math.exp(q.c[p.i]); const u = (minute - OPEN) / (CLOSE - OPEN); return Math.exp(was + a + b * u + wander(p.i, day, u, s));
}
export const isOpen = p => p.coin || works(clock.dayNumber) && clock.minute >= OPEN && clock.minute < CLOSE;
/** "Monday 9:00" · "17:30" */
export const opens = () => { let d = clock.dayNumber + (clock.minute >= CLOSE || !works(clock.dayNumber) ? 1 : 0); while (!works(d)) d++; return d === clock.dayNumber ? 'at 9:00' : d === clock.dayNumber + 1 ? 'tomorrow at 9:00' : `${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][weekday(d)]} at 9:00`; };
/** Since the last price of the day before (coins: 24 hours). */
export function change(p) { const d = clock.dayNumber, last = price(p); if (p.coin) return last / price(p, d - 1, clock.minute) - 1; let e = d; while (!works(e) || e === d && clock.minute < OPEN) e--; return last / Math.exp(until(d)[e + PAST - 2].c[p.i]) - 1; }
/** Points for the line: [minutes ago, cents]. span: days */
export function line(p, span, n = 72) {
  const d = clock.dayNumber, m = clock.minute, out = []; if (span === 1 && !p.coin) { let e = d; while (!works(e) || e === d && m < OPEN + 5) e--; const to = e === d ? Math.min(m, CLOSE) : CLOSE; out.push(price(p, e, 0)); for (let i = 0; i <= n; i++) out.push(price(p, e, Math.min(CLOSE, OPEN + (to - OPEN) * i / n))); return out; }
  const T = d * 1440 + m; for (let i = n; i >= 0; i--) { const t = T - span * 1440 * i / n, e = Math.floor(t / 1440); if (p.fresh && t < p.born) continue; if (p.coin || works(e) || i === 0 || span > 40) out.push(price(p, e, t - e * 1440)); } if (out.length < 2) out.unshift(out[0]); return out;
}
// ── news: only what has happened, never what will ──
const pick = (L, a, b) => L[Math.floor(rnd(a, b, 77) * L.length)];
const WORDS = {
  up: ['More earned than anybody had counted on.', 'Better than last time, and last time was good.', 'The board smiles in the photograph. All of them.'], down: ['Less earned than promised.', 'A thinner result, in a thicker report.', 'The word “challenging” appears eleven times.'],
  KUT: [['A new contract with three airports.', 'Rain all week. Everybody ordered a ride.'], ['Drivers want more money. Out loud, in front of the office.', 'The app was down for four hours on a Friday night.']], HVE: [['The district heating prices may go up.', 'A cold front is coming, and it needs heating.'], ['A power station stands still, and nobody knows for how long.', 'The city wants to buy the grid back.']], KRB: [['The new small car is sold out until autumn.'], ['60,000 cars go back to the garage because of a door handle.', 'The factory waits for one part from far away.']], MGB: [['Summer sales, in every month.', 'The alcohol-free one won a prize.'], ['Hops have become expensive.', 'A batch tastes of nothing. It was sold as light.']],
  ADO: [['A factory in Taiwan ordered twelve machines.'], ['An export licence was not renewed.', 'A big customer pushes his order into next year.']], PNK: [['The study worked. In people, this time.', 'An agency in Amsterdam asks friendly questions.'], ['The study is stopped. The reason will follow.', 'They need fresh money again.']], PLW: [['The court allows the higher rents.'], ['Tenants stand in front of the head office with pots and lids.', 'Lifts in four towers stand still. So do the repairs.']], S24: [['They earn money on an order for the first time.', 'A rival has given up.'], ['A crate of beer every ten minutes still costs more than it brings.', 'Riders are on strike. The chips are not coming.']],
  BTC: [['A big fund has bought.', 'Somebody moved a lot of coins, and nothing bad happened.'], ['An exchange has stopped paying out.', 'Everybody sold because everybody sold.']], ETH: [['An update went through without a mistake.'], ['An update went through with a mistake.']], PFND: [['A drinks shop in Wedding accepts it.'], ['The website is offline. “Maintenance,” says the founder, from a beach.']], DNR: [['Somebody famous posted a picture of a kebab.', 'It is trending. Nobody can say why.'], ['The founder has sold. “To eat,” he writes.', 'The joke is over, says the internet.']],
};
/** The last pieces of news: { p, day, up, text, by: how much } newest first. */
export function news(only = null, back = 21, max = 4) {
  if (only?.fresh) { const p = only, L = gone(p) ? [{ p, day: Math.floor(p.rug / 1440), by: p.left - 1, text: pick(['The founder has taken the money out of the pot. The website shows a picture of a beach.', 'The pot is empty, the chat is closed, the cartoon has a new name.', '“We were hacked,” writes the founder. From the airport.'], p.i, 1) }] : []; L.push({ p, day: Math.floor(p.born / 1440), by: 0, text: 'The first day. Everybody in the chat writes in capital letters.' }); return L; }
  const d = clock.dayNumber, L = until(d), out = []; for (let e = d; e > d - back && out.length < max; e--) { const q = L[e + PAST - 1]; if (!q) break; for (const p of PAPERS) { if (only && p !== only || !p.own) continue; const b = books(p, e), x = b ? q.r[p.i][0] : q.r[p.i][0] + q.r[p.i][1], day = b || p.coin ? 480 : CLOSE; if (e === d && (p.coin || clock.minute < day)) continue; if (!b && Math.abs(x) < 2.1 * Math.hypot(p.own, MOOD[p.coin ? 1 : 0] * p.beta)) continue; const up = x > 0; out.push({ p, day: e, up, by: Math.exp(x) - 1, text: b ? pick(WORDS[up ? 'up' : 'down'], p.i, e) : pick(WORDS[p.id][up ? 0 : 1], p.i, e) }); } } if (!only) for (const p of fresh()) if (gone(p)) out.push(news(p)[0]); return out.sort((a, b) => b.day - a.day).slice(0, max);
}
/** The next day a company opens its books, if that is within a week. */
export const reports = p => { for (let e = clock.dayNumber + (clock.minute < OPEN ? 0 : 1); e < clock.dayNumber + 7; e++) if (books(p, e)) return e; return null; };

// ── buying and selling ──
const own = () => { const s = readSection('market') || {}; s.pos ??= {}; s.gain ??= 0; return s; };
const gap = p => (gone(p) ? 0.3 : p.gap);   // nobody is left who buys
export const held = p => { const q = own().pos[p.id]; return q ? { units: q[0], cost: q[1], worth: Math.floor(q[0] * price(p) * (1 - gap(p))) } : null; };
export const mine = () => Object.keys(own().pos).map(paper).filter(Boolean);
export const total = () => mine().reduce((a, p) => a + held(p).worth, 0);
export const gained = () => own().gain;
/** What an order would do now. */
export const quote = (p, cents) => ({ at: price(p) * (1 + p.gap), units: Math.max(0, cents - FEE) / (price(p) * (1 + p.gap)) });
const BOOK = { where: 'Depot', src: 'market' };
/** For so many cents, the fee included. → '' when it worked, otherwise why not */
export function buy(p, cents) {
  cents = Math.floor(cents); if (!isOpen(p)) return `Opens ${opens()}`; if (gone(p)) return 'Trading has stopped'; if (!(cents >= MIN)) return 'From €5.00'; if (money.clean < cents) return money.balance < cents ? 'Not enough money' : 'They ask where the money comes from'; const { units } = quote(p, cents), s = own(), q = s.pos[p.id] || [0, 0]; s.pos[p.id] = [q[0] + units, q[1] + cents]; writeSection('market', s, true); money.move(-cents, { ...BOOK, label: `Bought: ${p.name}`, clean: 1 }); return '';
}
const stuck = p => !!p.fresh && p.trap && p.rug !== null && now() >= p.rug - 120 && now() < p.rug;
/** A part of what you have, 0…1. All of something that is worth less than the fee = thrown away, for nothing. What you paid for it comes back as your own money; only the difference is profit or loss. */
export function sell(p, part) {
  if (!isOpen(p)) return `Opens ${opens()}`; const s = own(), q = s.pos[p.id]; if (!q || !(part > 0)) return 'You have none'; part = Math.min(1, part); if (stuck(p)) return 'The sale does not go through. “High demand,” says the website.'; const get = Math.max(0, Math.floor(q[0] * part * price(p) * (1 - gap(p))) - FEE); if (!get && part < 1) return 'Worth less than the fee'; const cost = part === 1 ? q[1] : Math.round(q[1] * part), gain = get - cost;
  if (part === 1) delete s.pos[p.id]; else s.pos[p.id] = [q[0] * (1 - part), q[1] - cost, ...q.slice(2)]; s.gain += gain; writeSection('market', s, true); money.move(cost, { ...BOOK, label: `${get ? 'Sold' : 'Thrown away'}: ${p.name}` }); if (gain > 0) money.earn(gain, { ...BOOK, label: `Profit on ${p.name}`, kind: 'invest' }); else if (gain < 0) money.pay(-gain, { ...BOOK, label: `Loss on ${p.name}`, kind: 'invest', clean: 1 }); return '';
}
/** For tools/economy/check.mjs: look at another course of things. */
export { coin };
export const tryout = n => { seed = n; key = ''; };
globalThis.BerlinMarket = { total, status: () => ({ worth: total(), gain: gained(), pos: own().pos, prices: Object.fromEntries(PAPERS.map(p => [p.id, +(price(p) / 100).toPrecision(5)])) }) };
