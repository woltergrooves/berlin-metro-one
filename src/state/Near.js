// Berlin Life — Near: the city comes to you (30 Dec 2026, wish of the player: a big map without empty hours). One place decides where things are arranged: a few minutes from where you are, or round your own door.
//   near.here() → [x, z] where you are (or were last)       near.home() → [x, z] where you live
//   near.station(key, { from, to, at, days }) → name of a station that far away, or null while the city is not there yet. It is drawn once per key and then stays: an appointment does not run after you
//   near.pin(key, make, days) the same for anything else
// Section `near`: pin { key: [value, day until which it holds] }. Real things (shops, houses, stadiums, the people of the story) never move.
import { ADDR } from '../data/homes.js';
import { chance } from './Chance.js';
import { clock } from './Clock.js';
import { homes } from './Homes.js';
import { Timetable as TT } from './Timetable.js';
import { readSection, writeSection } from './Store.js';

let s = null, last = null; const S = () => (s ||= { pin: {}, ...(readSection('near') || {}) }), W = () => globalThis.BerlinWalk3D, places = () => W()?.city?.()?.stations?.places || [], ROSA = 'Rosa-Luxemburg-Platz';
export const near = {
  reload() { s = null; last = null; }, places,
  home() { const a = homes.main && ADDR[homes.main.id], p = a || places().find(q => q.n === ROSA); return a ? [a.door[0], a.door[1]] : p ? [p.x, p.z] : null; },
  here() { const p = W()?.at?.(); if (p) last = [p[0], p[1]]; return last || near.home(); },
  /** Stations round a point, the nearest first: [metres, place]. */
  round(at, from, to) { return at ? places().map(p => [Math.hypot(p.x - at[0], p.z - at[1]), p]).filter(q => q[0] >= from && q[0] <= to).sort((a, b) => a[0] - b[0]) : []; },
  /** The same out where no station of the game is: stops of the S-Bahn, trams and buses. Only for things that keep their own coordinates. */
  stops(at, from, to) {
    const M = new Map(), P = [0, 0, 0]; for (const l of TT.lines || []) { if (l.k === 'r' || l.box[0] > at[0] + to || l.box[2] < at[0] - to || l.box[1] > at[1] + to || l.box[3] < at[1] - to) continue; for (const [s, name] of l.stops) { TT.at(l, s, P); const d = Math.hypot(P[0] - at[0], P[1] - at[1]), n = String(name || '').replace(/^(S\+U|U\+S|S|U) /, '').replace(/ \[.*\]| \(.*\)/g, ''); if (n && d >= from && d <= to && !M.has(n)) M.set(n, [d, { n, x: P[0], z: P[1] }]); } } return [...M.values()].sort((a, b) => a[0] - b[0]);
  },
  pin(key, make, days = 1) { const P = S().pin, o = P[key]; if (o && o[1] >= clock.dayNumber) return o[0]; const v = make(); if (v === null || v === undefined) return null; for (const k of Object.keys(P)) if (P[k][1] < clock.dayNumber) delete P[k]; P[key] = [v, clock.dayNumber + days]; writeSection('near', S()); return v; },
  station(key, { from = 600, to = 2600, at = near.here(), days = 1 } = {}) { return near.pin(key, () => { let L = near.round(at, from, to); if (!L.length) L = near.round(at, from, 1e9).slice(0, 2); return L.length ? L[Math.floor(chance('near', key) * L.length) % L.length][1].n : null; }, days); },
};
(globalThis.BerlinDev ??= {}).Near = near;
