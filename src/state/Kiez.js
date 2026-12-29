// Berlin Life — Kiez: who knows you round here (roadmap 39). No picture: life/Kiez.js shows it, words are data/kiez.js.
//   kiez.shop(p)            everything about one shop: { name, k (kind), x, z, o (neighbourhood), n (visits), step, usual, slate, talk, met … }; p = { kind, name, x, z }. A visit counts again after a quarter of an hour of playing or on another day
//   kiez.step(v)            0 a stranger · 1 they know your face (2 visits) · 2 your usual stands ready (4) · 3 you may put it on the slate (6) · 4 you have a key (9)
//   kiez.keeper(name, f)    who stands behind the counter: { n, c (which of the six sorts) }. It follows from the name of the shop, so it is the same for a friend
//   kiez.walk(dt, x, z)     minutes on foot in a neighbourhood · kiez.level(name) → 0 … 4, from these minutes and the shops that know you
//   kiez.lot(id)            one of the ten shops that come and go: { i (which tenant), st: 'soon' | 'open' | 'gone', left (days) }. Without you a tenant stays about a week; if you come often, they stay for good
// Nothing here is a task: no number is shown, nothing is lost when you do not come. Real shops never shut.
// Save section `kiez`: v { shop: [visits, last played second, last day, talk, kind, x, z, neighbourhood, { usual }, slate, met] }, w { neighbourhood: seconds on foot }, l { lot: [tenant, since day, visits, stays] }, g (last gossip)
import { chance } from './Chance.js';
import { clock } from './Clock.js';
import { been, shapes } from './Been.js';
import { readSection, writeSection } from './Store.js';
import { LOTS, NAMES, CHAR } from '../data/kiez.js';

let s = null; const S = () => (s ||= { v: {}, w: {}, l: {}, g: -1, ...(readSection('kiez') || {}) }), AGAIN = 900, STEPS = [2, 4, 6, 9], SOON = 2, STAY = 7, GONE = 2, LOVED = 5;
export const hoodAt = (x, z) => { const i = been.at(x, z); return i < 0 ? '' : shapes()[i].name; };
export const kiez = {
  get data() { return S(); }, store: () => writeSection('kiez', S()), reload() { s = null; },
  find: name => S().v[name] || null,
  /** You did something in this shop: bought, sat, talked. → true when it counts as another visit */
  visit(p) {
    const q = S(), v = (q.v[p.name] ||= [0, -1e9, -9, 0, p.kind, Math.round(p.x), Math.round(p.z), hoodAt(p.x, p.z), {}, 0, 0]); if (clock.played - v[1] < AGAIN && v[2] === clock.dayNumber) return false; v[0]++; v[1] = Math.round(clock.played); v[2] = clock.dayNumber; const l = LOTS.find(o => o.L.some(t => t.n === p.name)); if (l) { const e = q.l[l.id]; if (e) e[2]++; }
    const K = Object.keys(q.v); if (K.length > 220) { const old = K.filter(k => q.v[k][0] < 3).sort((a, b) => q.v[a][1] - q.v[b][1])[0]; if (old && old !== p.name) delete q.v[old]; } kiez.store(); return true;
  },
  news: null, count: v => (v ? v[0] : 0), step: v => (v ? STEPS.filter(n => v[0] >= n).length : 0),
  /** What you take most often here, once you have taken it twice. */
  usual(v) { const L = Object.entries(v?.[8] || {}).sort((a, b) => b[1] - a[1])[0]; return L && L[1] > 1 ? L[0] : ''; },
  took(name, id) { const v = S().v[name]; if (!v) return; v[8][id] = (v[8][id] || 0) + 1; kiez.store(); },
  keeper(name, girl) { const L = NAMES[girl ? 'f' : 'm']; return { n: L[Math.floor(chance(`keeper ${name}`, 'name', 0) * L.length)], c: Math.floor(chance(`keeper ${name}`, 'sort', 0) * CHAR.length) }; },
  /** Another shop of the same neighbourhood that knows you: for what they tell each other. */
  other(name) { const v = S().v[name]; if (!v) return null; const L = Object.entries(S().v).filter(([k, q]) => k !== name && q[7] === v[7] && q[0] >= 3 && q[10]); return L.length ? L[Math.floor(chance(name, 'gossip') * L.length)] : null; },
  regulars: hood => Object.entries(S().v).filter(([, q]) => (!hood || q[7] === hood) && q[0] >= 2).sort((a, b) => b[1][0] - a[1][0]),
  // ── The neighbourhood ──
  walk(dt, x, z) { const n = hoodAt(x, z); if (!n) return; const w = S().w; w[n] = (w[n] || 0) + dt; this.late = (this.late || 0) + dt; if (this.late > 20) { this.late = 0; kiez.store(); } },
  level(name) { const m = (S().w[name] || 0) / 60, p = m + kiez.regulars(name).reduce((a, [, q]) => a + Math.min(4, kiez.step(q)) * 7, 0); return p < 6 ? 0 : p < 20 ? 1 : p < 45 ? 2 : p < 90 ? 3 : 4; },
  // ── Shops that come and go ──
  lot(id) {
    const o = LOTS.find(q => q.id === id), q = S(), d = clock.dayNumber; let e = q.l[id]; if (!e) { const i = Math.floor(chance(id, 'tenant', 0) * o.L.length); e = q.l[id] = [i, d - Math.floor(chance(id, 'since', 0) * (SOON + STAY)), 0, 0]; kiez.store(); }
    for (let g = 0; g < 40; g++) { const n = d - e[1], end = SOON + STAY + Math.floor(chance(id, 'days', e[1]) * 4); if (n < SOON) return { i: e[0], st: 'soon', left: SOON - n, t: o.L[e[0]] }; if (e[3] || n < end) return { i: e[0], st: 'open', left: end - n, t: o.L[e[0]], stays: !!e[3] }; if (e[2] >= LOVED) { e[3] = 1; this.news = [id, o.L[e[0]].n]; kiez.store(); continue; } if (n < end + GONE) return { i: e[0], st: 'gone', left: end + GONE - n, t: o.L[e[0]] }; q.l[id] = e = [(e[0] + 1) % o.L.length, e[1] + end + GONE, 0, 0]; kiez.store(); }
    return { i: e[0], st: 'open', left: 1, t: o.L[e[0]] };
  },
};
(globalThis.BerlinDev ??= {}).Kiez = kiez;
