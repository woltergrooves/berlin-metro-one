// Berlin Life — Memory: what people think of you and what they know (roadmap 8g, blocks 2a and 3). The only file that writes a name, a bond, a fact or the criminal record. Rules: docs/FOUNDATION.md
// Two measures, not eight:
//   name    what a district thinks of you, −40 … 140. memory.name('Neukölln'), memory.here (where you are), memory.best() (for work all over Berlin). The limits 8, 25 and 55 stay
//           memory.small(3)          a small thing you did: at most +6 a day in one district, and less the higher you stand. Good wears off slowly, bad after two quiet days
//   bond    what one person thinks of you, −6 … 12. memory.wire(object, 'bond', 'paule') makes that number of an object the one in here, so `m.bond++` goes on working
// Big things are facts: memory.deed('steal', -5, { seen: true, look }) What nobody saw, only you know. What was seen, the district knows on the second lived day (name × 2).
//           memory.mend('steal')     put right, once: before the second day the district never hears of it, later you get half back
//   police  a report is a fact with a look (your coat and hat), never a name: memory.wanted(look). memory.caught(kinds) writes the record: it counts for four settled weeks and stays
// Days here are lived days (Clock.js): a hundred nights in a row wipe out nothing. Who tells whom comes with step 9 (block 4).
// Save section `memory`: v, names, gain and hurt { district: [day, sum] / day }, day, bonds { id: [value, best, day] }, facts [{ i, k, w, d, day, seen, l, r, m }], n, rec { kind: [week, …] }
import { clock, STRETCH } from './Clock.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';

// name, x, z, how much happens there (1 = every few streets)
export const DISTRICTS = [['Mitte', -250, -250, 1], ['Prenzlauer Berg', 1150, -2350, 0.6], ['Friedrichshain', 3300, 600, 0.6], ['Kreuzberg', 350, 2650, 0.6], ['Wedding', -3150, -3350, 0.35], ['Gesundbrunnen', -1150, -3700, 0.35], ['Moabit', -4600, -1200, 0.35], ['Tiergarten', -3400, 650, 0.35], ['Neukölln', 2350, 4800, 0.5], ['Schöneberg', -3500, 4100, 0.4], ['Charlottenburg', -6900, 550, 0.35], ['Wilmersdorf', -6000, 3800, 0.3], ['Lichtenberg', 6400, 700, 0.25], ['Pankow', -100, -5600, 0.25], ['Treptow', 4500, 3800, 0.3], ['Tempelhof', -1300, 6100, 0.25], ['Steglitz', -5300, 7300, 0.2], ['Spandau', -14000, -1300, 0.2], ['Köpenick', 11800, 8200, 0.2], ['Marzahn', 11000, -2900, 0.2], ['Reinickendorf', -4800, -6300, 0.2]];
export const districtOf = (x, z) => { let b = DISTRICTS[0], bd = 1e9; for (const d of DISTRICTS) { const q = Math.hypot(d[1] - x, d[2] - z); if (q < bd) { bd = q; b = d; } } return bd < 9000 ? b : ['Berlin', x, z, 0.15]; };
export const NAME = [[-40, 'Bad news in the Kiez'], [-12, 'Somebody to watch'], [0, 'A stranger'], [8, 'A familiar face'], [25, 'Known in the Kiez'], [55, 'One of us'], [100, 'Kiezlegende']];
export const standing = r => { let b = NAME[0][1]; for (const [n, t] of NAME) if (r >= n) b = t; return b; };

const LOW = -40, HIGH = 140, DAY = 6, BOND = [-6, 12], MOST = 48, BIG = 7, WEARS = [14, 28], HEARD = 2, WEAR = 0.15, WEEKS = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100, ttl = f => WEARS[Math.abs(f.w) >= BIG ? 1 : 0];
let s = null, here = 'Mitte';
const fresh = () => ({ v: 1, names: {}, gain: {}, hurt: {}, day: clock.livedDay, bonds: {}, facts: [], n: 0, rec: {} }), S = () => (s ||= readSection('memory') || older()), store = () => writeSection('memory', S(), true);   // later: the next write saves it, and whoever changes something here always writes something after it
/** The first time in an older save, whoever asks first (the contacts are there before the street is): the one name for all of Berlin becomes one for every district. A good name counts everywhere and wears off, a bad one only in Mitte and where you know somebody (`bad`, until start() knows who lives where). */
function older() {
  const q = fresh(), old = readSection('encounters'), r = clamp(Number(old?.rep) || 0, LOW, HIGH), F = old?.flags || {}; for (const [d] of DISTRICTS) if (r > 0 || r < 0 && d === 'Mitte') q.names[d] = r; if (r < 0) q.bad = r;
  for (const [flag, k] of [['police', 'police'], ['dodger', 'ticket'], ['thief', 'wallet']]) if (F[flag]) q.rec[k] = Array(k === 'police' ? Math.min(6, F.police) : 1).fill(week.n); return q;
}
const move = (d, n) => { const N = S().names; N[d] = r2(clamp((N[d] || 0) + n, LOW, HIGH)); };

/** A lived day has gone by. */
function turn() {
  const q = S(); if (q.day >= clock.livedDay) return; while (q.day < clock.livedDay) {
    q.day++; for (const d in q.names) { const v = q.names[d]; if (v > 0) q.names[d] = r2(Math.max(0, v - WEAR)); else if (v < 0 && q.day - (q.hurt[d] ?? -9) > 2) q.names[d] = Math.min(0, v + 1); }
    for (const b of Object.values(q.bonds)) { const away = q.day - b[2]; if (away <= 0) continue; if (b[0] < 0) { if (away % 5 === 0) b[0]++; } else if (away % 10 === 0 && b[0] - 1 >= b[1] / 2) b[0]--; }
    for (const f of q.facts) if (f.seen && !f.m && !f.h && q.day - f.day >= HEARD) { f.h = 1; move(f.d, f.w * 2); if (f.w < 0) q.hurt[f.d] = q.day; }
    q.facts = q.facts.filter(f => q.day - f.day <= ttl(f));
  } writeSection('memory', q);
}
/** A report the police still look at: for 48 played minutes, however long a day takes. */
const hunted = f => !!f.r && clock.played - (f.p ?? -1e9) < STRETCH;
function setBond(id, v) { const b = S().bonds[id]; v = Number(v); if (!b || !Number.isFinite(v)) return; b[0] = v > b[0] ? Math.max(b[0], Math.min(BOND[1], v)) : Math.max(BOND[0], v); b[1] = Math.max(b[1], b[0]); b[2] = clock.livedDay; store(); }

export const memory = {
  // ── Names ──
  name: d => S().names[d] || 0,
  get here() { return memory.name(here); }, get place() { return here; },
  best: () => Math.max(0, ...Object.values(S().names)),
  /** Where you are (Encounters.js, every frame you are outside). */
  at(x, z) { here = districtOf(x, z)[0]; },
  /** → what really changed */
  small(n, d = here) {
    if (!n) return 0; const q = S(), v = memory.name(d); if (n < 0) { q.hurt[d] = clock.livedDay; move(d, n); } else { const g = q.gain[d], had = g?.[0] === clock.livedDay ? g[1] : 0, f = v < 25 ? 1 : v < 55 ? 0.75 : v < 100 ? 0.5 : 0.25, k = Math.min(n * f, DAY * f - had); if (k <= 0) return 0; q.gain[d] = [clock.livedDay, r2(had + k)]; move(d, k); } store(); return memory.name(d) - v;
  },
  // ── Bonds ──
  bond: id => S().bonds[id]?.[0] || 0,
  wire(o, key, id) {
    const d = o && Object.getOwnPropertyDescriptor(o, key); if (!o || d?.get?.__memory) return o; const old = Number(o[key]) || 0, B = S().bonds; if (!B[id]) { B[id] = [old, Math.max(0, old), clock.livedDay]; store(); }
    const get = () => memory.bond(id); get.__memory = true; Object.defineProperty(o, key, { configurable: true, enumerable: true, get, set: v => setBond(id, v) }); return o;
  },
  // ── Facts ──
  /** w: −10 … 10. Below 4 it is only a small thing. seen: true, or a list of people with a name who were there. → the fact, or null */
  deed(k, w, { seen = false, look = '', report = false, d = here } = {}) {
    if (Math.abs(w) < 4) { if (seen) memory.small(w, d); return null; } const q = S(), f = { i: ++q.n, k, w: clamp(w, -10, 10), d, day: clock.livedDay }; if (seen) f.seen = Array.isArray(seen) ? seen : 1; if (look) f.l = look; if (report) { f.r = 1; f.p = Math.round(clock.played); }
    if (Array.isArray(seen)) for (const id of seen) if (q.bonds[id]) setBond(id, q.bonds[id][0] + Math.sign(w) * (Math.abs(w) >= BIG ? 3 : 2)); q.facts.unshift(f); if (q.facts.length > MOST) q.facts.sort((a, b) => b.day - a.day || Math.abs(b.w) - Math.abs(a.w)).length = MOST; writeSection('memory', q); return f;
  },
  facts: k => S().facts.filter(f => !k || f.k === k),
  /** You put it right. Once for every fact. → true when there was something to put right */
  mend(k) { const q = S(), f = typeof k === 'object' ? k : q.facts.find(e => e.k === k && !e.m && e.w < 0); if (!f || f.m) return false; f.m = 1; delete f.r; if (f.h) move(f.d, -f.w); writeSection('memory', q); return true; },
  // ── Police ──
  /** What you have on: "own|none". Strangers and the police only know that. */
  look() { const c = readSection('districts')?.city_west; return `${c?.on || 'own'}|${c?.hat || 'none'}`; },
  /** Somebody has described you: from now on every patrol that sees this coat looks twice. */
  report(k, w, o = {}) { return memory.deed(k, w, { seen: true, look: memory.look(), report: true, ...o }); },
  /** An open report by its number, or null. */
  open(i) { return S().facts.find(f => f.i === i && hunted(f)) || null; },
  /** The heaviest open report on this look, or null. */
  wanted(look = memory.look()) { return S().facts.filter(f => hunted(f) && f.l === look).sort((a, b) => a.w - b.w)[0] || null; },
  /** Real minutes of playing until nobody looks for it any more. */
  minutesLeft: f => Math.ceil((STRETCH - (clock.played - (f.p ?? -1e9))) / 60),
  /** It is over for this look and for these facts: no patrol begins again about them. keep = the one that stays. */
  settle(look, facts = [], keep = null) { const q = S(); for (const f of q.facts) if (f.r && f !== keep && (f.l === look || facts.includes(f))) delete f.r; writeSection('memory', q); },
  /** You were stopped and it went on paper. What they had on this look is dealt with. */
  book(kinds) { const q = S(); for (const k of kinds) { const L = (q.rec[k] ||= []); L.unshift(week.n); L.length = Math.min(L.length, 12); } writeSection('memory', q); },
  caught(kinds, look = memory.look()) { memory.book(kinds); const q = S(); for (const f of q.facts) if (f.r && f.l === look) delete f.r; writeSection('memory', q); },
  /** How often in the last four weeks; all = ever. */
  priors(k, all) { const R = S().rec; return (k ? [k] : Object.keys(R)).reduce((n, q) => n + (R[q] || []).filter(w => all || week.n - w < WEEKS).length, 0); },
  /** When the street is there. old: section `encounters`; home(id) → the district of somebody you know. */
  start(old, home) { const q = S(); if (q.bad) { for (const id in old?.people || {}) if (old.people[id]?.met) { const d = home?.(id); if (d && q.names[d] === undefined) q.names[d] = q.bad; } delete q.bad; } writeSection('memory', q); turn(); },
  status: () => ({ here, name: memory.here, names: { ...S().names }, facts: S().facts, rec: S().rec, wanted: memory.wanted()?.k || null, bonds: Object.fromEntries(Object.entries(S().bonds).map(([k, b]) => [k, b[0]])) }),
};
clock.subscribe(() => { if (s) turn(); });
document.addEventListener('berlin-three-jobs', () => memory.small(2));
(globalThis.BerlinDev ??= {}).Memory = memory;
