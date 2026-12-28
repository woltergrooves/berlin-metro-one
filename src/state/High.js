// Berlin Life — High: what you have drunk and taken, what it does now, and what it has made of you (25 Dec 2026). The only file that writes the section `high`. Words and numbers: data/drugs.js. Rules: docs/HIGH.md
//   high.drink('bier')      into the blood: per mille, 0.15 an hour less, asleep or awake. Coffee does nothing about it
//   high.take('coke')       it begins, lasts and ends on the clock of your body (clock.body: as long as when a day took 48 minutes). What is in the bag this week (lot) may be stronger, or something else altogether
//   high.pm · drunk · level('coke') · unfit(kind)       per mille · 0 … 1 how drunk you feel · 0 … 1 · may you drive or work like this
//   habit      0 … 100 per kind. One time never makes an addict; days in a row do, bad moods help, and only lived days without it take it down: sleeping a hundred nights cures nothing
//   want()     the strongest craving now, or null: { k, sev 0 … 1, body }. From 40 on, when it has been too long
//   help(k)    the Lotsenstelle: the habit falls twice as fast and hurts half as much; for alcohol and G it is the only safe way out
//   fall       too much at once (heart, or breathing), or stopping the dangerous ones alone: you wake up somewhere else. Never dead
// It changes you only through self.body (pace, breath, talk, lean, wheel, tongue); HighView.js shows it, life/High.js does what happens around you.
import { DRUGS, DRINK, STAGES, LIMIT, HABIT, LOTS } from '../data/drugs.js';
import { chance } from './Chance.js';
import { cityClock } from './City.js';
import { clock } from './Clock.js';
import { self } from './Self.js';
import { readSection, writeSection } from './Store.js';

const fresh = () => ({ v: 1, on: [], pm: 0, at: 0, top: 0, hang: 0, hab: {}, day: clock.livedDay, help: null, sub: -9, weak: -9, lots: {}, card: -9, got: [-9, 0], fell: 0, sold: 0, clean: {}, told: {} });
let s = null; const on = new Set(), now = () => clock.body, S = () => (s ||= { ...fresh(), ...readSection('high') }), store = () => writeSection('high', S()), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100;
const tell = (what, x) => { for (const f of on) try { f(what, x); } catch (e) { console.error('[High]', e); } }, of = k => (k === 'alcohol' ? DRINK : DRUGS[k]), INSTEAD = { mmc: 'speed', coke: 'speed', xtc: 'mmc', ket: 'speed' }, WEAKER = { weed: 1, heroin: 1, ghb: 1 };
/** How strong one of them is now, before your body has got used to it. */
const raw = e => { const h = (now() - e.at) / 60, L = DRUGS[e.k].last; return h < 0 || h >= L ? 0 : e.s * Math.min(1, h / 0.07, (L - h) / (L * 0.4)); };
const used = k => { const q = S(); return (q.hab[k] ||= { n: 0, h: 0, last: -9, at: 0, run: 0 }); }, tol = k => 1 - (S().hab[k]?.h || 0) / 100 * 0.4;
/** One more day on which you did it. part: a beer with dinner hardly counts. */
function grip(k, part = 1) {
  const D = of(k), h = used(k), today = clock.livedDay, first = h.last !== today; if (first) h.run = h.last === today - 1 ? h.run + 1 : 1; const add = D.grip * part * (first ? 1 : 0.3) * (1 + 0.12 * Math.min(5, h.run - 1)) * (self.val('mood') < 35 ? 1.25 : 1), was = high.step(k); h.h = r2(Math.min(D.cap, h.h + add)); h.last = today; h.at = Math.round(now()); h.n++; delete S().clean[k]; const step = high.step(k); if (step > was) tell('habit', { k, step });
}
/** A lived day is over. */
function turn() {
  const q = S(); if (q.day >= clock.livedDay) return; while (q.day < clock.livedDay) {
    const d = q.day++; for (const [k, h] of Object.entries(q.hab)) { if (h.last >= d) continue; const D = of(k), mine = q.help?.k === k, was = h.h; h.h = r2(Math.max(0, h.h - D.fade * (mine ? 2 : 1))); if (was >= 40) self.feel('mood', -Math.round(D.ache[0] * was / 40 * (mine ? 0.5 : 1))); if (D.risk && was >= 70 && !mine && d - h.last < 4 && chance('dry', k, d) < 0.35) q.dry = k; if (was >= 20 && h.h < 20) { q.clean[k] = d; tell('free', k); } }
    if (q.help && d - q.help.day > 4) { const k = q.help.k; q.help = null; tell('lost', k); }
  } store();
}
export const high = {
  get data() { turn(); return S(); }, store, on(f) { on.add(f); return () => on.delete(f); }, now,
  // ── Drinking ──
  get pm() { const q = S(); return q.pm ? r2(Math.max(0, q.pm - DRINK.hour * Math.max(0, now() - q.at) / 60)) : 0; },
  get drunk() { return clamp(high.pm * tol('alcohol') / 2.4, 0, 1.3); }, stage() { const p = high.pm; let i = 0; while (i + 1 < STAGES.length && p >= STAGES[i + 1][0]) i++; return i; },
  drink(id) { const add = DRINK.pm[id]; if (!add) return false; turn(); const q = S(), before = high.pm; q.pm = r2(before + add); q.at = Math.round(now()); q.top = Math.max(before ? q.top : 0, q.pm); grip('alcohol', clamp(q.pm / 0.9, 0.12, 1.2)); store(); return true; },
  // ── Taking ──
  /** What goes round in the city this week under this name: ok · strong · else. The same for everybody. */
  lot(k) { const r = chance('lot', k, high.week), ok = k === 'weed' ? 0.9 : LOTS.ok; return r < ok ? 'ok' : WEAKER[k] || r < ok + LOTS.strong ? 'strong' : 'else'; }, get week() { return Math.floor(cityClock.day / 7); },
  take(k, lot = high.lot(k)) {
    turn(); const q = S(), what = lot === 'else' ? INSTEAD[k] || null : k; grip(what || k, what ? 1 : 0.2); if (what) { q.on.push({ k: what, at: Math.round(now()), s: lot === 'strong' ? 1.7 : 1, as: k }); if (q.on.length > 12) q.on.shift(); const D = DRUGS[what]; self.feel('mood', D.mood[0] * tol(what)); self.feel('health', -1 - 1.5 * (D.up + D.down)); } store(); tell('took', { k, what, lot }); return what;
  },
  level: k => Math.min(1.5, S().on.reduce((a, e) => a + (e.k === k ? raw(e) : 0), 0)) * tol(k),
  /** Everything that works now, the strongest first: [{ k, v, left (hours) }] */
  list() { const L = {}; for (const e of S().on) { const v = raw(e); if (!v) continue; const o = (L[e.k] ||= { k: e.k, v: 0, left: 0 }); o.v += v; o.left = Math.max(o.left, DRUGS[e.k].last - (now() - e.at) / 60); } return Object.values(L).map(o => ({ ...o, v: Math.min(1.5, o.v) * tol(o.k) })).sort((a, b) => b.v - a.v); },
  load() { let up = 0, down = high.pm * DRINK.down; for (const e of S().on) { const v = raw(e); up += DRUGS[e.k].up * v; down += DRUGS[e.k].down * v; } return { up, down }; },
  get hung() { return !high.pm && S().hang > now(); }, get weak() { return S().weak >= clock.livedDay; },
  /** kind: 'car' · 'bike' · 'work' → why not, in two or three words, or '' */
  unfit(kind = 'work') { const p = high.pm; if (kind === 'bike') return p >= LIMIT.bike ? `${p.toFixed(1)} per mille` : ''; if (p >= LIMIT.car) return `${p.toFixed(1)} per mille`; const e = high.list().find(q => q.v > 0.12); return e ? DRUGS[e.k].word : ''; },
  // ── The habit ──
  habit: k => S().hab[k]?.h || 0, step: k => { const h = S().hab[k]?.h || 0; let i = 0; while (i + 1 < HABIT.length && h >= HABIT[i + 1][0]) i++; return i; }, known: () => Object.keys(S().hab).filter(k => of(k) && S().hab[k].n).sort((a, b) => high.habit(b) - high.habit(a)),
  want() {
    let b = null; for (const [k, h] of Object.entries(S().hab)) { const D = of(k); if (!D || h.h < 40 || !D.ache[0]) continue; const wait = k === 'alcohol' ? 720 : Math.max(480, D.last * 120), t = clamp((now() - h.at - wait) / 480), ease = (S().help?.k === k ? 0.5 : 1) * (k === 'heroin' && S().sub === clock.livedDay ? 0.15 : 1), sev = t * h.h / 100 * ease; if (sev > 0.05 && (!b || sev * D.ache[0] > b.sev * of(b.k).ache[0])) b = { k, sev, body: sev * D.ache[1] / 3, risk: !!D.risk && h.h >= 70 && S().help?.k !== k }; } return b;
  },
  /** You go to the Lotsenstelle. Once a lived day it counts. */
  seek(k) { turn(); const q = S(); if (q.help?.k !== k) q.help = { k, n: 0, day: -9 }; const again = q.help.day === clock.livedDay; if (!again) { q.help.n++; q.help.day = clock.livedDay; self.feel('mood', 4); } if (k === 'heroin') q.sub = clock.livedDay; store(); return !again; },
  // ── Falling over ── how: 'up' · 'down' · 'dry'
  fall(how) { const q = S(); q.on = []; q.pm = Math.min(high.pm, 0.4); q.at = Math.round(now()); q.top = 0; q.hang = 0; q.dry = null; q.weak = clock.livedDay + 1; q.fell++; store(); self.feel('health', -14); self.feel('mood', -8); tell('fall', how); },
  // ── Now and then ── (HighView.js, four times a second)
  check() {
    turn(); const q = S(), st = high.stage(), p = high.pm; if (st !== q.st) { const was = q.st || 0; q.st = st; if (st > was || !st) tell('stage', st); if (!st && q.top >= 1) { q.hang = now() + 300 + q.top * 160; tell('hang', q.top); self.feel('mood', -4); self.feel('health', -3 * q.top); } if (!st) { q.top = 0; q.pm = 0; } store(); }
    for (let i = q.on.length - 1; i >= 0; i--) { const e = q.on[i]; if (now() - e.at < DRUGS[e.k].last * 60) continue; q.on.splice(i, 1); if (!q.on.some(o => o.k === e.k)) { self.feel('mood', DRUGS[e.k].mood[1]); tell('over', e.k); } store(); }
    const { up, down } = high.load(), m = Math.max(up, down); if (m >= DRINK.most) return high.fall(up > down ? 'up' : 'down'); if (m >= DRINK.most * 0.7) { if (!q.near) { q.near = 1; tell('near', up > down ? 'up' : 'down'); } } else if (m < DRINK.most * 0.5) q.near = 0; if (q.dry) { const h = q.hab[q.dry]; if (h && h.last < clock.livedDay && q.help?.k !== q.dry) return high.fall('dry'); q.dry = null; } void p; high.body();
  },
  /** All of it together, into self.body. */
  body() {
    const b = self.body, d = high.drunk, w = high.want(); let pace = 1 - 0.16 * d, breath = 1 - 0.3 * d, talk = d > 0.12 && d < 0.4 ? 0.03 : -0.2 * d, sway = d; for (const e of high.list()) { const D = DRUGS[e.k], v = Math.min(1, e.v); pace *= 1 + (D.pace - 1) * v; breath *= 1 + (D.breath - 1) * v; talk += D.talk * v; sway += D.sway * v; }
    if (high.hung) { pace *= 0.93; breath *= 0.75; } if (high.weak) { pace *= 0.86; breath *= 0.6; } if (w) { pace *= 1 - 0.18 * w.body; breath *= 1 - 0.4 * w.body; talk -= 0.12 * w.sev; } b.pace = clamp(pace, 0.5, 1.25); b.breath = clamp(breath, 0.3, 1.5); b.talk = clamp(talk, -0.3, 0.15); b.sway = Math.min(1.4, sway); b.tongue = d; b.shake = w ? w.body : 0;
  },
  /** How the city looks: colour, contrast, light, tint, blur, swimming. null = as always */
  look() {
    const d = high.drunk, L = [1 + 0.12 * Math.min(1, d * 2), 1, 1, 0, 1.6 * Math.max(0, d - 0.25), d * 0.9]; for (const e of high.list()) { const D = DRUGS[e.k].look, v = Math.min(1, e.v); for (let i = 0; i < 6; i++) L[i] += (i < 3 ? D[i] - 1 : D[i]) * v; } if (high.hung) { L[0] -= 0.25; L[2] += 0.12; L[1] += 0.08; } const w = high.want(); if (w) { L[0] -= 0.45 * w.sev; L[2] -= 0.06 * w.sev; } if (high.weak) L[0] -= 0.2; L[4] = Math.min(2.4, L[4]); return L.every((v, i) => Math.abs(v - (i < 3 ? 1 : 0)) < 0.02) ? null : L;
  },
  reload() { s = null; Object.assign(self.body, { pace: 1, breath: 1, talk: 0, sway: 0, tongue: 0, shake: 0, lean: 0, wheel: 0 }); }, status: () => { turn(); return { ...JSON.parse(JSON.stringify(S())), now: { pm: high.pm, drunk: high.drunk, list: high.list(), load: high.load(), want: high.want(), body: { ...self.body } } }; },
};
(globalThis.BerlinDev ??= {}).High = high;
