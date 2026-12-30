// Berlin Life — Trade: what a thing brings, where, and from whom (roadmap 43). No picture: life/Trade.js. The things themselves: state/Goods.js.
//   trade.taste(place, g)         how much its kind is wanted at a market (data/collect.js, TASTE)        trade.fan(g) who of the three collectors wants it
//   trade.offer(g, place, key, fan) what somebody says first at your stall        trade.raise(cents, g, place, key) more, or null when they walk away: never above the ceiling `trade.top`
//   trade.pitch() may you have a stall today?   trade.stand(cents) you have one
//   trade.lots(week) what the auction house has this week        new Sale(lot, key, own)  one lot, second by second: bid(), step(dt)
//   trade.put(i, at) one thing online      trade.net { i, p, day, at }      trade.shelf ids of what stands at home (else the finest ones, by themselves)
// The rule that keeps money from growing by itself: whoever sells gets less on average than whoever buys pays, everywhere. A stall once a lived day and only on market days, twelve euros, eight customers;
// at the auction a premium on top and a share off; online one thing at a time. What is left over is the reward for looking, for knowing the parts of the city, and for time. tools/life/trade.mjs plays a greedy trader for a year.
// Save section `trade`: day (lived day of the last stall), n stalls, sold, got (cents), sent [week, how many], done { week: lots that are over }, net, shelf [ids] or null, no (lived day), fans { id: 1 }
import { FANS, TASTE } from '../data/collect.js';
import { chance, dice } from './Chance.js';
import { clock } from './Clock.js';
import { goods } from './Goods.js';
import { readSection, writeSection } from './Store.js';

let s = null; const S = () => (s ||= { day: -9, n: 0, sold: 0, got: 0, sent: [-1, 0], over: [-1, 0], net: null, shelf: null, known: [], ...(readSection('trade') || {}) }), store = () => writeSection('trade', S()), half = c => Math.max(50, Math.round(c / 50) * 50);
export const FEE = 1200, TOP = 1.04, PREMIUM = 0.18, SHARE = 0.2, CUSTOMERS = 8;
export const trade = {
  get data() { return S(); }, store, reload() { s = null; },
  taste: (at, g) => TASTE[at]?.[goods.type(g.t)?.kind] || 1, fan: g => FANS.find(f => f.likes.includes(goods.type(g.t)?.kind)) || null,
  top: (g, at, fan = false) => half(goods.worth(g) * trade.taste(at, g) * (fan ? 1.1 : TOP)),
  offer(g, at, key, fan = false) { return Math.min(trade.top(g, at, fan), half(goods.worth(g) * trade.taste(at, g) * (fan ? 0.8 + 0.22 * chance(key, 'offer', g.i) : 0.5 + 0.46 * chance(key, 'offer', g.i)))); },
  /** o: 0 = simply more, 1 = with a story, which works better and never drives anybody away */
  raise(c, g, at, key, o = 0, fan = false) { const r = chance(key, 'raise', g.i, o); if (o) return r < 0.62 ? Math.min(trade.top(g, at, fan), half(c * 1.12)) : c; return r < 0.5 ? Math.min(trade.top(g, at, fan), half(c * 1.18)) : null; },
  pitch: () => S().day !== clock.livedDay, stand() { const q = S(); q.day = clock.livedDay; q.n++; store(); }, sell(i, cents) { const g = goods.drop(i), q = S(); if (!g) return null; q.sold++; q.got += cents; if (q.shelf) q.shelf = q.shelf.filter(k => k !== i); store(); return g; },
  // ── The auction ──
  week: () => Math.floor((clock.dayNumber - clock.weekday + 7) / 7), lots(w = trade.week()) { return goods.crate('zenk', 5, { day: w * 7 + 1e5, kind: 'old', min: 5000 }).map(g => ({ ...g, k: g.k })); }, start: g => Math.max(500, Math.round(goods.worth(g) * 0.3 / 500) * 500),
  sent: (w = trade.week()) => (S().sent[0] === w ? S().sent[1] : 0), send(w = trade.week()) { S().sent = [w, trade.sent(w) + 1]; store(); }, over: (w = trade.week()) => (S().over[0] === w ? S().over[1] : 0), next(w = trade.week()) { S().over = [w, trade.over(w) + 1]; store(); },
  // ── Online ──
  get net() { return S().net; }, put(i, at) { const g = goods.get(i); if (!g || S().net) return null; S().net = { i, at, p: half(goods.worth(g) * (0.55 + 0.37 * chance(`net ${g.t}`, 'offer', i))), day: clock.dayNumber }; store(); return S().net; }, gone() { S().net = null; store(); },
  // ── At home ──
  get shelf() { const L = goods.list, q = S().shelf; if (q) return q.map(i => goods.get(i)).filter(Boolean); return L.filter(g => goods.type(g.t)?.kind !== 'record').sort((a, b) => goods.worth(b) - goods.worth(a) || a.i - b.i).slice(0, 10); }, keep(L) { S().shelf = L.map(g => g.i ?? g).slice(0, 12); store(); },
};
/** One lot. Four people in the room, each with a sum in the head that nobody knows (and some evenings nobody really wants the thing); every two seconds and a bit somebody nods, or nobody does, and after three times nobody the hammer falls. */
export class Sale {
  constructor(g, key, own = false) { const r = dice(`lot ${key}`, 'auction'), w = goods.worth(g) * (r() < 0.24 ? 0.74 : 1), f = trade.fan(g); this.g = g; this.own = own; this.r = r; this.L = [0, 1, 2, 3].map(i => ({ n: i ? '' : f.n, max: w * (i ? 0.52 + r() * 0.66 : 0.72 + r() * 0.52) })); this.p = trade.start(g); this.at = null; this.first = true; this.t = 3.4; this.call = 0; this.over = false; }
  /** What the next nod costs. */
  get next() { return this.first ? this.p : this.p + (this.p < 5000 ? 250 : this.p < 10000 ? 500 : 1000); }
  bid() { if (this.over || this.own || this.at === 'you') return false; this.p = this.next; this.first = false; this.at = 'you'; this.call = 0; this.t = 1.8 + this.r() * 1.4; return true; }
  /** → null, or { k: 'bid', who } · { k: 'call', n } · { k: 'over', who } */
  step(dt) {
    if (this.over || (this.t -= dt) > 0) return null; const n = this.next, L = this.L.filter(q => q !== this.at && q.max >= n), last = this.L.includes(this.at) || this.at === 'you'; if (L.length) { const q = L[Math.floor(this.r() * L.length)]; this.p = n; this.first = false; this.at = q; this.call = 0; this.t = 1.5 + this.r() * 1.3; return { k: 'bid', who: q.n }; }
    this.call++; this.t = 1.7; if (this.call < 3) return { k: 'call', n: this.call - 1 }; this.over = true; return { k: 'over', who: last ? this.at : null };
  }
}
(globalThis.BerlinDev ??= {}).Trade = trade;
