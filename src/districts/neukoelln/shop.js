// Berlin Life — Neukölln/shop: how your own Späti earns its living. Only numbers and rules, no pictures: SpaetiRoom2 (shoproom.js) shows it, people.js talks about it.
//   Time runs on by itself: run(shop, now, env) plays every hour since the last visit. The same hour always gives the same result (hash), nothing is thrown away by reloading.
//   Fair by rule: rent and wages are only taken from the till; what is missing goes on a tab that never grows beyond €60, and nobody ever takes the shop away.
import { SPAETI as E } from '../../data/economy.js';
const h1 = (a, b = 0) => { let n = Math.imul((a | 0) + 7919, 374761393) + Math.imul((b | 0) + 104729, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
/** id: [name, you pay per piece, usual price (cents), pieces per crate, sold per hour at the best time, likes warmth (−1 … 1), cold shelf, when: morning, day, evening, night] */
export const WARE = {
  mate: ['Mate', 78, 190, 20, 3.4, 0.35, 1, [0.5, 0.9, 1.2, 1.1]], bier: ['Beer', 62, 160, 20, 4.4, 0.45, 1, [0.05, 0.4, 1.5, 1.6]], wasser: ['Water', 38, 120, 12, 2.2, 0.9, 1, [0.6, 1.1, 0.8, 0.6]], cola: ['Cola', 70, 180, 24, 2.3, 0.5, 1, [0.4, 1.1, 1, 0.8]], eis: ['Ice cream', 80, 200, 24, 3.2, 1.4, 1, [0.1, 1.4, 1, 0.3]],
  kaffee: ['Coffee', 42, 180, 40, 2.6, -0.7, 0, [2.2, 1, 0.5, 0.3]], broetchen: ['Rolls', 30, 80, 30, 3.2, -0.1, 0, [3, 0.7, 0.2, 0.05]], chips: ['Crisps', 90, 220, 16, 1.9, 0, 0, [0.1, 0.7, 1.4, 1.5]], suess: ['Sweets', 40, 110, 40, 2.4, 0, 0, [0.4, 1.3, 1, 0.8]], klopapier: ['Loo paper', 180, 390, 8, 0.7, 0, 0, [0.4, 1, 1.2, 0.5]],
};
export const IDS = Object.keys(WARE), HOURS = [[7, 20], [10, 24], [14, 26], [18, 30]], LEVEL = [['friendly', 0.85, 1.22], ['usual', 1, 1], ['cheeky', 1.3, 0.62]];
export const NAMES = ['Späti Gute Nacht', 'Nachtlicht', 'Zweite Heimat', 'Späti Weserglück', 'Kiosk Kopfüber', 'Zum Letzten Licht', 'Späti Immerda', 'Brause & Söhne'];
/** Who could stand behind the counter: name, wage per hour (cents), how much they sell, how many regulars they bring, latest hour, a line, figure, seed. */
export const STAFF = { nesrin: ['Nesrin', E.wage.nesrin, 1.05, 1.15, 26, 'studies law and reads you the small print of the crisps', 'f_sweater', 4201], heinz: ['Heinz', E.wage.heinz, 0.8, 1.35, 23, 'was a bus driver for 38 years and knows everybody’s mother', 'm_old', 4202], tarik: ['Tarik', E.wage.tarik, 1.3, 1, 30, 'sells a second ice cream to people who came for a stamp', 'm_hoodie', 4203] };
/** name, price, how much more people buy (times E.charm) */
export const DECO = { lichter: ['String of lights', 2500, 0.05], pflanzen: ['Three plants from a skip', 900, 0.03], neon: ['Neon sign', 9000, 0.09], sofa: ['Sofa from the pavement', 3000, 0.06], platten: ['Record player', 4500, 0.05], bank: ['Bench outside', 4000, 0.08], katze: ['A cat (she decides)', 0, 0.05], brett: ['Notice board', 1200, 0.03] };
const RENT = E.rent, TAB = E.tab, euro = c => `€${(c / 100).toFixed(2)}`;

export function open(day, hour, price, name = 0) { const s = { day, name, price, till: 0, tab: 0, t: day * 24 + Math.floor(hour), stock: {}, level: {}, order: {}, coming: null, hours: 1, staff: null, self: 0, deco: [], love: 6, fridge: 0, log: { day, in: 0, n: 0, out: {}, cost: 0 }, last: null, news: [], owe: 0, paid: 0, v: 2, seen: {} }; for (const k of IDS) { s.stock[k] = Math.ceil(WARE[k][3] * 0.6); s.level[k] = 1; } return s; }
export const isOpen = (s, h) => { const [a, b] = HOURS[s.hours]; return h >= a && h < b || h + 24 >= a && h + 24 < b; };
/** The tab with Günay is full, or the till is: then nobody unlocks the door until you have been there. */
export const stuck = s => (s.tab >= TAB ? 'tab' : s.till >= E.till ? 'till' : '');
/** Is somebody selling? (you, or whoever you employ, as long as they work) */
export const manned = (s, h) => { if (!isOpen(s, h) || !s.staff || stuck(s)) return false; const e = STAFF[s.staff][4]; const H = h < 6 ? h + 24 : h; return H < e; };
export const priceOf = (s, k) => Math.round(WARE[k][2] * LEVEL[s.level[k] ?? 1][1] / 10) * 10;
export const orderCost = s => IDS.reduce((a, k) => a + (s.order[k] || 0) * WARE[k][3] * WARE[k][1], 0);
export const charm = s => s.deco.reduce((a, k) => a + (DECO[k]?.[2] || 0), 0);
/** How much people want this good in this hour. env: { temp, rain, snow, weekday (0 = Monday), md } */
export function want(s, k, t, env) {
  const h = t % 24, w = WARE[k], part = h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 23 ? 2 : 3, wd = env.weekday, night = part === 3 || part === 2 && h > 19, party = (wd === 4 || wd === 5) && night || wd === 6 && h < 4 ? 1.55 : 1, warm = Math.max(-1, Math.min(1, ((env.temp ?? 12) - 14) / 14)), dead = h > 3 && h < 6 ? 0.25 : 1;
  let q = 0.62 * E.demand * w[4] * w[7][part] * party * dead * Math.max(0.15, 1 + warm * w[5] * E.weather) * (1 - 0.35 * E.weather * Math.min(1, (env.rain || 0) + (env.snow || 0))) * LEVEL[s.level[k] ?? 1][2] * (1 + charm(s) * E.charm) * (0.75 + s.love / 100 * 0.6); if (wd === 6 && h < 22) q *= 1.35; if (k === 'bier' && env.md === 1231 && h > 17) q *= 2; if (w[6] && s.fridge) q *= 0.35; return q;
}
/** One hour behind the counter → what was taken (cents). good = how well the seller sells. */
export function hour(s, t, env, good = 1, bring = 1) {
  let sum = 0; IDS.forEach((k, i) => { const x = want(s, k, t, env) * good * (0.6 + 0.8 * h1(t, i * 17 + 3)), n0 = Math.floor(x) + (h1(t, i * 31 + 5) < x % 1 ? 1 : 0), n = Math.min(n0, s.stock[k] || 0); if (n < n0) { s.log.out[k] ??= t % 24; s.love = Math.max(0, s.love - 0.035); } s.stock[k] -= n; sum += n * priceOf(s, k); s.log.n += n; }); s.log.in += sum; s.till += sum; s.love = Math.min(100, s.love + 0.14 * bring * (IDS.reduce((a, k) => a + (s.level[k] === 0 ? 2.4 : s.level[k] === 2 ? -1.8 : 1), 0) / IDS.length)); s.love = Math.max(0, s.love); return sum;
}
const tell = (s, t) => { s.news.push(t); if (s.news.length > 4) s.news.shift(); }, take = (s, c) => { const a = Math.min(c, s.till); s.till -= a; s.log.cost += a; const rest = Math.min(c - a, Math.max(0, TAB - s.tab)); s.tab += rest; };
/** What today brings: null most days. */
export const event = day => { const r = h1(day, 77); return r < 0.13 ? 'late' : r < 0.23 ? 'fridge' : r < 0.31 ? 'party' : r < 0.38 ? 'power' : r < 0.47 ? 'club' : null; };
/** played = clock.played. The shop only sells and only costs during hours you have paid for by playing: one hour of play gives an hour and a half, so a day with a night's sleep is a full day, and sleeping on and on is nothing at all. */
export function run(s, now, env0, played = 0) {
  if (!s) return 0; if (!s.v) { s.v = 2; s.paid = s.price || 0; if (s.owe) { s.owe = 0; tell(s, 'Günay has torn up the note. “You had a hard year. The rest is a present. Do not tell my wife.”'); } } let made = 0, shut = 0; s.run = s.p === undefined ? Math.min(24, Math.max(0, now - s.t)) : (s.run || 0) + Math.max(0, played - s.p) / 40; s.p = played; if (now - s.t > 24 * 21) { tell(s, 'You were away for a long time. Günay kept the door shut and the plants alive.'); s.t = Math.floor(now) - 24 * 7; }
  while (s.t + 1 <= now) {
    const t = s.t, h = t % 24, day = Math.floor(t / 24), back = Math.floor(now / 24) - day, env = { ...env0, weekday: ((env0.weekday - back) % 7 + 7) % 7 }, ev = event(day), live = s.run >= 1; if (live) s.run--; else shut++;
    if (h === 6 && live && s.staff && stuck(s)) tell(s, stuck(s) === 'tab' ? `The tab with Günay is full. ${STAFF[s.staff][0]} has not been paid and stays at home. Pay it at the counter.` : `The till is full, ${euro(s.till)}. ${STAFF[s.staff][0]} does not open like that. Come and empty it.`);
    if (h === 6) {   // a new business day: yesterday goes on the blackboard, rent is due, goods arrive
      s.last = s.log; s.log = { day, in: 0, n: 0, out: {}, cost: 0 }; if ((s.stock.broetchen || 0) > 0 && s.staff) s.stock.broetchen = 0; if (live) take(s, RENT); if (s.tab && s.till > s.tab + 2000) { s.till -= s.tab; s.log.cost += s.tab; s.tab = 0; tell(s, 'The tab with Günay is paid off.'); } if (s.fridge && day - s.fridge >= 2) { s.fridge = 0; tell(s, 'Günay came by and hit the fridge in the right place. It runs.'); } else if (ev === 'fridge' && !s.fridge && day - s.day > 1) { s.fridge = day; tell(s, 'The fridge has stopped. Warm Mate is not a business model.'); } if (ev === 'late' && s.coming) tell(s, 'The delivery is late. The driver says: Hermannplatz.');
      if (IDS.every(k => !s.stock[k]) && !s.coming && s.till < 1500 && day - (s.gift || 0) >= 7) { s.gift = day; s.stock.mate = 10; s.stock.bier = 10; s.stock.suess = 20; tell(s, 'Everything was gone. Günay left two crates at the door. “Pay me in coffee.”'); }
    }
    if (s.coming && h === (ev === 'late' ? 13 : 7) && t >= s.coming.t) { for (const k in s.coming.o) s.stock[k] = (s.stock[k] || 0) + s.coming.o[k] * WARE[k][3]; tell(s, 'The delivery is in.'); s.coming = null; }
    if (live && ev === 'power' && h === 20 && manned(s, h)) { tell(s, 'No light in the whole street for an hour. You sold by candle, and people stayed.'); s.love = Math.min(100, s.love + 2); }
    if (live && manned(s, h)) { const p = STAFF[s.staff], extra = ev === 'party' && (h > 20 || h < 3) ? 1.8 : ev === 'club' && h > 16 && h < 22 ? 1.5 : 1; made += hour(s, t, env, p[2] * extra, p[3]); take(s, p[1]); if (ev === 'party' && h === 23) tell(s, 'A party on the third floor bought all they could carry. Twice.'); if (ev === 'club' && h === 21) tell(s, 'The skat club from number 9 met on your doorstep and forgot to go home.'); }
    s.t++;
  } s.run = Math.min(8, s.run); if (shut > 11) tell(s, 'You slept a lot. So did the shop: nobody sold anything, and nobody asked for rent.'); return made;
}
/** You sell n of this over the counter, and most people take one more thing along. Everything they pay for leaves the shelf. → { n, cents, extra } */
export function sell(s, id, n, seed) {
  n = Math.min(n, s.stock[id] || 0); let cents = n * priceOf(s, id), extra = null; s.stock[id] -= n; const L = n ? IDS.filter(k => k !== id && s.stock[k] > 0) : []; if (L.length && h1(seed, 41) < 0.6) { extra = L[Math.floor(h1(seed, 43) * L.length) % L.length]; s.stock[extra]--; cents += priceOf(s, extra); } s.log.in += cents; s.log.n += n + (extra ? 1 : 0); s.till += cents; return { n, cents, extra };
}
/** Send the order: paid from the till first, then from your pocket. pay(cents) → true when you had it. */
export function send(s, now, pay) { const c = orderCost(s); if (!c) return 'empty'; if (s.coming) return 'coming'; const till = Math.min(s.till, c); if (c > till && !pay(c - till)) return 'money'; s.till -= till; s.log.cost += till; s.coming = { t: Math.floor(now) + 1, o: { ...s.order } }; s.order = {}; return 'ok'; }
/** What Günay asks, by your name in the Kiez → [all at once, first part or null, what he says]. */
export function offer(rep) { if (rep < E.price[0][0]) return [0, null, 'People tell me things about you. Come back when they tell me better ones.']; let k = 0; while (k + 1 < E.price.length && rep >= E.price[k + 1][0]) k++; const [, all, part] = E.price[k]; return [all, part, ['I do not know you. Then it is two thousand four hundred, on the table.', 'I have seen you around. Nineteen hundred and fifty. Six hundred now is also alright, the shop pays the rest, a bit every Monday.', 'You are the one who carries things for people. Fifteen hundred. For you. Three hundred now, the rest out of the till.', 'You? You I would give it for nothing, but my wife is listening. Twelve hundred. Two hundred now and we do not talk about it again.'][k]]; }
export { euro, h1 };
