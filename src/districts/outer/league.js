// Berlin Life — outer/league: a whole football season, worked out from the seed of the city and the calendar (roadmap 9g). Nothing is saved and nothing is random: the same table for everybody in this city.
//   Fourteen clubs, Hertha BSC and 1. FC Union Berlin (names only, no crests; 29 Dec 2026) and twelve invented ones, everybody at home and away against everybody: 26 rounds, four in a week (Wednesday, Friday, Saturday, Sunday). A season is seven weeks of the game.
//   Hertha plays at home on Wednesday and Saturday and away on Friday and Sunday, Union the other way round; this comes from the schedule itself (they are the two clubs that never have two home games in a row).
//   The cup: sixteen clubs, two of them amateurs. Tuesdays of week 2, 3 and 5; the final on the last Saturday in the Olympiastadion. Level after ninety minutes = penalties.
//   How good a club is: `s` below, a little luck of the season and the form of the week. From both sides follows how many goals each may expect (`rate`); life/odds.js makes its prices from the same numbers.
import { city } from '../../state/City.js';
import { dice } from './lib.js';

export const HOME = {
  oly: { id: 'oly', name: 'Hertha BSC', short: 'HERTHA', fans: 'the blue ones', col: '#005ca9', col2: '#ffffff', s: 0.14, scarf: 'schal-kranich', stadium: 'Olympiastadion', price: 1500, songs: [['Ha! Ho! He! Hertha BSC!', 'Higher than the Funkturm, faster than the wind', [64, 64, 67, 69, 67, 64]], ['Ein Bein! Ein Bein! Wir stehen auf einem Bein!', 'Everybody stands on one leg. Everybody.', [60, 64, 67, 67, 69, 67]], ['Oh, Westend, mach das Fenster auf!', 'The blue and white ones are coming home', [67, 65, 64, 62, 64, 60]]] },
  af: { id: 'af', name: '1. FC Union Berlin', short: 'UNION', fans: 'the red ones', col: '#d3111b', col2: '#ffffff', s: 0.11, scarf: 'schal-biber', stadium: 'An der Alten Försterei', price: 1300, songs: [['Eisern! Union! Eisern! Union!', 'One side shouts iron, the other side the rest', [62, 62, 65, 67, 65, 62]], ['Zwei Flüsse und ein Wald!', 'Two rivers and a forest: we are never cold here', [60, 60, 64, 65, 64, 60]], ['Wir haben den Wald! Wir haben den Wald!', 'We have the forest behind our goal. All of it', [65, 65, 67, 69, 67, 65]]] },
};
const AWAY = [['Hafenlicht 09', '#27466e', '#e8e3d0', 0.16], ['Zeche Abendrot', '#8f2330', '#1d1d1f', 0.2], ['Föhn Süd', '#7fb0cf', '#f2f2ee', 0.28], ['Deichkind Nord', '#e3c22f', '#24323c', 0.02], ['Weinberg 99', '#6a2a56', '#e9dfc8', -0.04], ['Dom und Kohle', '#b5332c', '#f0ede4', 0.08], ['Moorhof', '#4b5a3a', '#d9d2ba', -0.22], ['Spargel 04', '#e9ead9', '#5c7a45', -0.1], ['Kurhaus Bad Nass', '#3b8f9b', '#ffffff', -0.16], ['Harzer Rolle', '#c9c3b2', '#6a2f24', -0.26], ['Leuchtturm Ost', '#cf3b2f', '#ffffff', -0.06], ['Nebelhorn Küste', '#5f6f86', '#f2c14a', -0.12]];
const club = ([name, col, col2, s], i) => ({ id: 'c' + i, name, short: name.toUpperCase(), col, col2, s, songs: [[`${name}! ${name}!`, 'They have come a long way for this', [62, 62, 65, 65, 67, 62]], ['Auswärts sind wir laut!', 'Away we are loud. At home our mothers can hear us', [60, 64, 64, 67, 65, 64]], ['Noch ein Tor! Noch ein Tor!', 'One more goal. It does not matter which one', [65, 65, 69, 67, 65, 65]]] });
export const CLUBS = [HOME.oly, HOME.af, ...AWAY.map(club)], AMATEURS = [['Fähre Rahnsdorf', '#e0b23a', '#2a4a6a', -0.75], ['Kleingarten Süd', '#5f9a4a', '#f4efe0', -0.8]].map((q, i) => ({ ...club(q, 20 + i), amateur: true }));
export const ROUNDS = 26, WEEKS = 7, LENGTH = 108, CUP = { 1: 16, 2: 8, 4: 4 }, CUPNAME = { 16: 'Cup, first round', 8: 'Cup, quarter-final', 4: 'Cup, semi-final', 2: 'Cup final' };
const SLOT = { 2: 0, 4: 1, 5: 2, 6: 3 }, KICK = { 2: [1200, 1110, 1110, 1200, 1200, 1200, 1200], 4: [1170, 1110, 1110, 1170, 1170, 1170, 1230], 5: [930, 930, 930, 930, 930, 1110, 1110], 6: [810, 810, 930, 930, 930, 1050, 1050] };   // the first one = the match in Berlin

/** The pairs of 26 rounds as numbers of places 0 … 13. Circle method; the two places that always change between home and away are 13 and 0. */
export const PLAN = (() => {
  const L = []; for (let r = 0; r < 13; r++) { const P = [r % 2 ? [r, 13] : [13, r]]; for (let k = 1; k < 7; k++) { const a = (r + k) % 13, b = (r + 13 - k) % 13; P.push(k % 2 ? [a, b] : [b, a]); } L.push(P); }
  return [...L, ...L.map(P => P.map(([a, b]) => [b, a]))];
})();
/** Places that never play two in a row at home or away. */
export const STEADY = Array.from({ length: 14 }, (_, i) => i).filter(i => { const h = PLAN.map(P => P.some(p => p[0] === i)); return h.every((v, r) => !r || v !== h[r - 1]); });

const mix = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x6d2b79f5, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return (h ^ (h >>> 15)) >>> 0; }, shuffle = (L, d) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/** Goals and chances: [{ t, side, kind, by }]. t = minutes since kick-off on the clock of the game (half-time 46 … 61). */
export function events(d, rate) {
  const E = [], poisson = l => { let n = -1, p = 1; const q = Math.exp(-l); do { n++; p *= d(); } while (p > q && n < 6); return n; }, free = t => !E.some(e => Math.abs(e.t - t) < 9.6), when = () => { for (let i = 0; i < 200; i++) { const t = d() < 0.47 ? 4 + d() * 40 : 65 + d() * 41; if (free(t)) return t; } return null; }, share = rate[0] / (rate[0] + rate[1]);
  for (const side of [0, 1]) for (let i = 0, n = poisson(rate[side]); i < n; i++) { const t = when(); if (t) E.push({ t, side, kind: 'goal', by: [8, 9, 10, 9, 6, 2][Math.floor(d() * 6)] }); } for (let i = 0; i < 8; i++) { const t = when(); if (t) E.push({ t, side: d() < share ? 0 : 1, kind: ['save', 'wide', 'bar', 'save', 'wide'][Math.floor(d() * 5)], by: [8, 9, 10, 7][Math.floor(d() * 4)] }); } return E.sort((a, b) => a.t - b.t);
}
export const score = (m, t) => m.events.reduce((s, e) => { if (e.kind === 'goal' && e.t <= t) s[e.side]++; return s; }, [0, 0]);

class Season {
  constructor(n, seed) {
    Object.assign(this, { n, seed: mix(seed, n * 7919 + 13), ids: new Map() }); const d = dice(this.seed % 1e6 + 1), rest = shuffle(CLUBS.slice(2), d); this.place = []; [this.place[STEADY.find(i => PLAN[0].some(p => p[0] === i))], this.place[STEADY.find(i => PLAN[0].some(p => p[1] === i))]] = [HOME.oly, HOME.af]; for (let i = 0; i < 14; i++) this.place[i] ||= rest.pop();
    this.luck = new Map([...CLUBS, ...AMATEURS].map(c => [c.id, [(d() - 0.5) * 0.36, d() * 6.28, 0.06 + d() * 0.09, 2.2 + d() * 2.6]])); this.rounds = []; this.cups = {};
  }
  /** How good a club is in this week: everything that people call form. */
  power(c, r) { const [a, b, h, l] = this.luck.get(c.id); return c.s + a + Math.sin(b + r / l) * h; }
  match(key, home, away, r, more) {
    const e = this.power(home, r) - this.power(away, r), rate = [Math.min(4, 1.62 * Math.exp(e)), Math.min(4, 1.14 * Math.exp(-e))], seed = mix(this.seed, key), m = { id: `s${this.n}k${key}`, season: this.n, home, away, rate, seed, ground: null, stadium: null, price: 0, cup: 0, round: 0, ...more }; m.events = events(dice(seed % 1e6 + 3), rate);
    if (m.cup) { const [a, b] = score(m, LENGTH), d = dice(seed % 1e6 + 77); m.pens = a === b ? (d() < 0.5 ? [[5, 4], [4, 3], [4, 2], [7, 6]] : [[4, 5], [3, 4], [2, 4], [6, 7]])[Math.floor(d() * 4)] : null; m.through = m.pens ? (m.pens[0] > m.pens[1] ? 0 : 1) : a > b ? 0 : 1; }
    this.ids.set(m.id, m); return m;
  }
  berlin(m, g) { return Object.assign(m, { ground: g, stadium: HOME[g].stadium, price: m.cup === 2 ? 2500 : HOME[g].price }); }
  /** Round r = 0 … 25, the match in Berlin first. */
  round(r) {
    return (this.rounds[r] ||= (() => { const wd = [2, 4, 5, 6][r % 4], w = Math.floor(r / 4), L = PLAN[r].map(([a, b]) => [this.place[a], this.place[b]]).sort((p, q) => (q[0].stadium ? 1 : 0) - (p[0].stadium ? 1 : 0)); return L.map(([h, a], i) => { const m = this.match(r * 10 + i, h, a, r, { round: r + 1, w, wd, kick: KICK[wd][i] }); return h.stadium ? this.berlin(m, h.id) : m; }); })());
  }
  /** The matches of the cup with 16, 8, 4 or 2 clubs. */
  tie(k) {
    return (this.cups[k] ||= (() => {
      const w = k === 2 ? 6 : +Object.keys(CUP).find(q => CUP[q] === k), d = dice(this.seed % 1e6 + 500 + k), L = k === 16 ? [...CLUBS, ...AMATEURS] : this.tie(k * 2).map(m => (m.through ? m.away : m.home)); shuffle(L, d); const P = []; for (let i = 0; i < L.length; i += 2) { let [h, a] = [L[i], L[i + 1]]; if (k > 2 && a.amateur && !h.amateur || k === 2 && (a.id === 'oly' || a.id === 'af' && h.id !== 'oly')) [h, a] = [a, h]; P.push([h, a]); }
      if (k > 2 && P.filter(p => p[0].stadium).length > 1) { const q = P.find(p => p[0].id === 'af'); q.reverse(); }   // one evening, one ground: Union travels
      P.sort((p, q) => (q[0].stadium ? 1 : 0) - (p[0].stadium ? 1 : 0)); return P.map(([h, a], i) => { const m = this.match(1000 + k * 10 + i, h, a, w * 4, { cup: k, w, wd: k === 2 ? 5 : 1, kick: k === 2 || h.stadium || i % 2 ? 1200 : 1110 }); return k === 2 ? this.berlin(m, 'oly') : h.stadium ? this.berlin(m, h.id) : m; });
    })());
  }
  on(w, wd) { if (w === 6 && wd === 5) return this.tie(2); if (wd === 1) return CUP[w] ? this.tie(CUP[w]) : []; const r = w * 4 + SLOT[wd]; return r < ROUNDS ? this.round(r) : []; }
}
const cache = new Map();
export function season(n, seed = city.seed) { const k = `${seed}|${n}`; if (!cache.has(k)) { if (cache.size > 5) cache.delete(cache.keys().next().value); cache.set(k, new Season(n, seed)); } return cache.get(k); }
/** Which season and which week of it a day belongs to: a week begins on Monday, whatever day you arrived on. */
export function when(day, weekday) { const w = Math.floor((day - weekday + 5) / 7); return { n: Math.floor(w / WEEKS), w: ((w % WEEKS) + WEEKS) % WEEKS }; }
/** Everything that is played on a day, the match in Berlin first (when there is one). */
export function matches(day, weekday) { const { n, w } = when(day, weekday); return season(n).on(w, weekday); }
export const byId = id => { const q = /^s(-?\d+)k(\d+)$/.exec(id || ''); if (!q) return null; const S = season(+q[1]), k = +q[2]; if (k < 1000) S.round(Math.floor(k / 10)); else S.tie(Math.floor((k - 1000) / 10)); return S.ids.get(id) || null; };
const over = (m, T) => m.w < T.w || m.w === T.w && (m.wd < T.wd || m.wd === T.wd && T.minute >= m.kick + LENGTH);
/** The table at this moment: [{ c, p, w, d, l, gf, ga, pts, last }], best first. n = another season, finished. */
export function table(day, weekday, minute, n = null) {
  const T = n === null ? { ...when(day, weekday), wd: weekday, minute } : { n, w: 99 }, S = season(T.n), R = new Map(CLUBS.map(c => [c.id, { c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, last: '' }]));
  for (let r = 0; r < ROUNDS; r++) { if (Math.floor(r / 4) > T.w) break; for (const m of S.round(r)) { if (!over(m, T)) continue; const s = score(m, LENGTH); [m.home, m.away].forEach((c, i) => { const q = R.get(c.id), a = s[i], b = s[1 - i]; q.p++; q.gf += a; q.ga += b; q[a > b ? 'w' : a < b ? 'l' : 'd']++; q.pts += a > b ? 3 : a === b ? 1 : 0; q.last = (q.last + (a > b ? 'W' : a < b ? 'L' : 'D')).slice(-5); }); } }
  return [...R.values()].sort((a, b) => b.pts - a.pts || b.gf - b.ga - a.gf + a.ga || b.gf - a.gf || (a.c.name < b.c.name ? -1 : 1));
}
/** What is known of the cup now: [[16, matches], [8, …]]. A round appears when the one before it is over. */
export function cup(day, weekday, minute) { const T = { ...when(day, weekday), wd: weekday, minute }, S = season(T.n), L = [[16, S.tie(16)]]; for (const k of [8, 4, 2]) { if (!L.at(-1)[1].every(m => over(m, T))) break; L.push([k, S.tie(k)]); } return L.map(([k, M]) => [k, M.map(m => ({ m, over: over(m, T) }))]); }
/** Who won the season before this one: { league, cup }. The first season has a past as well. */
export function champions(day, weekday) { const n = when(day, weekday).n - 1, f = season(n).tie(2)[0]; return { league: table(0, 0, 0, n)[0].c, cup: f.through ? f.away : f.home }; }
/** May a match of a later day be shown? The cup is only drawn when the round before it is over. */
export const drawn = (m, day, weekday, minute) => !m.cup || m.cup === 16 || when(day, weekday).n === m.season && cup(day, weekday, minute).some(([k]) => k === m.cup);
