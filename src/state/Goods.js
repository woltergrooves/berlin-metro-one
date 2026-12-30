// Berlin Life — Goods: things of which no two are the same (roadmap 41 and 43): one copy with a state, something that somebody has left on it, and where you got it. No picture and no words here: those are data/records.js.
//   goods.add(t, { c, from, paid })   one more of type t: c = its state 0 … 4 (else by chance) → the thing { i, t, c, s, from, paid, day }        goods.drop(i)  it is gone
//   goods.list · goods.of(kind)       what is yours, the newest last        goods.get(i)
//   goods.type(t)                     { id, kind, n, by, year, style, worth, bg, ink, line }        goods.worth(g)  cents: the type times its state
//   goods.name(g) · goods.how(g)      '“Erdkabel”, Kollektiv Lötzinn, 1972' · 'Well kept. On the back …'
//   goods.crate(place, n, day)        what lies in a crate on that day: the same for a friend, and what you take out is gone
// Save section `goods`: L [things], n (last number), out { place: [day, [taken]] }
import { RECORDS, SCRAWL } from '../data/records.js';
import { chance, dice } from './Chance.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';

let s = null; const S = () => (s ||= { L: [], n: 0, out: {}, ...(readSection('goods') || {}) }), T = new Map(), MOST = 160;
export const STATE = [['Cracked, but it plays', 0.25], ['Scratched', 0.5], ['Played a lot', 0.75], ['Well kept', 1], ['As good as new', 1.2]];
for (const [id, n, by, year, style, worth, bg, ink, line] of RECORDS) T.set(id, { id, kind: 'record', n, by, year, style, worth, bg, ink, line });
const ten = c => Math.round(c / 10) * 10, stateOf = r => (r < 0.08 ? 0 : r < 0.32 ? 1 : r < 0.68 ? 2 : r < 0.94 ? 3 : 4);
export const goods = {
  get data() { return S(); }, store: () => writeSection('goods', S()), reload() { s = null; }, get list() { return S().L; }, types: kind => [...T.values()].filter(q => !kind || q.kind === kind),
  type: t => T.get(t) || null, get: i => S().L.find(g => g.i === i) || null, of: kind => S().L.filter(g => T.get(g.t)?.kind === kind), has: t => S().L.some(g => g.t === t),
  add(t, { c = null, sc = null, from = '', paid = 0 } = {}) { const q = S(), i = ++q.n, g = { i, t, c: c ?? stateOf(chance(`${t} ${i}`, 'state')), s: sc ?? Math.floor(chance(`${t} ${i}`, 'scrawl') * SCRAWL.length), from, paid, day: clock.dayNumber }; q.L.push(g); if (q.L.length > MOST) q.L.splice(q.L.indexOf([...q.L].sort((a, b) => goods.worth(a) - goods.worth(b))[0]), 1); goods.store(); return g; },
  drop(i) { const L = S().L, k = L.findIndex(g => g.i === i); if (k < 0) return null; const [g] = L.splice(k, 1); goods.store(); return g; },
  worth: g => ten((T.get(g.t)?.worth || 0) * STATE[g.c][1]),
  name(g) { const q = T.get(g.t); return q ? `“${q.n}”, ${q.by}, ${q.year}` : 'something'; },
  how: g => `${STATE[g.c][0]}. ${SCRAWL[g.s % SCRAWL.length]}`,
  /** The crate of a place on a day: [{ k (place in the crate), t, c, s, price }]. dear = how the place counts, 1 = what it is worth. Most of what stands in a crate is cheap: that is why one looks. */
  crate(place, n = 5, { dear = 1, day = clock.dayNumber, only = null } = {}) {
    const r = dice(`crate ${place}`, 'records', day), all = goods.types('record').filter(q => !only || q.style === only), q = S().out[place], gone = q?.[0] === day ? q[1] : [], L = []; for (let k = 0; k < n; k++) { let t = r.of(all); if (t.worth > 5000 && r() < 0.62) t = r.of(all); if (L.some(a => a.t === t.id)) t = r.of(all); const c = stateOf(r()), g = { k, t: t.id, c, s: Math.floor(r() * SCRAWL.length) }; g.price = Math.max(100, Math.round(goods.worth(g) * dear * r.from(0.72, 1.4) / 50) * 50); L.push(g); }
    return L.filter(g => !gone.includes(g.k));
  },
  taken(place, k, day = clock.dayNumber) { const O = S().out, q = O[place]; if (q?.[0] === day) q[1].push(k); else O[place] = [day, [k]]; for (const p of Object.keys(O)) if (O[p][0] < day - 1) delete O[p]; goods.store(); },
};
(globalThis.BerlinDev ??= {}).Goods = goods;
