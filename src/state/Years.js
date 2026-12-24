// Berlin Life — Years: you get older, and somebody writes it down (roadmap 13g). The only file that writes the section `years`. Words: data/years.js, amounts: HEALTH and LEARN in economy.js. Rules: docs/LIFE.md
//   birthday     every YEAR settled weeks (Week.js), so sleeping a hundred nights never makes you older. A save from before begins to count on the day it gets this
//   the book     years.mark('work') counts what you really did; on Monday years.write() makes two or three dry sentences of it, and the marks begin again
//   health       a cold, an ankle, a tooth: at most one at a time, gone by itself after a few lived days, sooner with the doctor. self.hurt makes you slower or short of breath
//   learning     one course at a time, one lesson a lived day, five questions at the end. years.has('medic') = you have the diploma; it opens a job (`needs` in WORK)
import { LEARN, HEALTH, WORK } from '../data/economy.js';
import { ILLS, COURSES, LINES, QUIET } from '../data/years.js';
import { chance } from './Chance.js';
import { clock } from './Clock.js';
import { limit } from './Limit.js';
import { self } from './Self.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';

export const YEAR = 4; const KEEP = 60, REST = 6, fresh = () => ({ v: 1, w0: week.n, born: 0, day: clock.livedDay, marks: {}, yday: {}, now: {}, book: [], used: {}, ev: {}, evDay: clock.livedDay, ill: null, last: clock.livedDay, learn: null, dip: {}, gym: -1, check: -9 });
let s = null; const on = new Set(), S = () => (s ||= { ...fresh(), ...readSection('years') }), store = () => writeSection('years', S()), tell = (what, x) => { for (const f of on) try { f(what, x); } catch (e) { console.error('[Years]', e); } };
const jailed = () => { const j = readSection('jail'); return !!j?.on && !j.out; };
function hurt() { const h = S().ill && ILLS[S().ill.k]; self.hurt.breath = h?.breath ?? 1; self.hurt.pace = h?.pace ?? 1; }
function turn() { const q = S(); if (q.day >= clock.livedDay) return; q.day = clock.livedDay; q.yday = q.now; q.now = {}; if (q.ill && clock.livedDay >= q.ill.till) years.well(); else if (!q.ill && !jailed() && clock.livedDay - q.last >= REST) { const y = q.yday, p = k => chance('ill', k) < ILLS[k].odds(y, q, self); const k = Object.keys(ILLS).find(p); if (k) years.fall(k); } if (q.ill) self.feel('mood', -2); store(); tell('day'); }
export const years = {
  get data() { return S(); }, store, on(f) { on.add(f); return () => on.delete(f); },
  /** What you did. now = also what counts for tomorrow (ILLS) */
  mark(k, n = 1) { turn(); const q = S(); q.marks[k] = Math.round(((q.marks[k] || 0) + n) * 10) / 10; q.now[k] = (q.now[k] || 0) + n; }, get marks() { return S().marks; },
  /** Weeks until your next birthday. */
  next: () => YEAR - (Math.max(0, week.n - S().w0) % YEAR),
  /** A week has been settled. r: what Week.js says */
  settled(r) { const q = S(); if (q.w0 > week.n) q.w0 = week.n; const age = (week.n - q.w0) % YEAR === 0 && week.n > q.w0 ? self.older() : 0; years.write(r, age); if (age) { q.born = clock.livedDay; store(); tell('birthday', age); } return age; },
  write(r, age) {
    const q = S(), m = { ...q.marks, saved: ((r?.in || 0) - (r?.out || 0)) / 100, earned: (r?.in || 0) / 100, spent: (r?.out || 0) / 100, age: self.age, mood: self.val('mood'), health: self.val('health'), smarts: self.val('smarts'), looks: self.val('looks') }, L = LINES.filter(l => l.if(m)).map(l => [l.w(m) - (week.n - (q.used[l.k] ?? -99) < 3 ? 40 : 0) + chance('book', l.k, week.n) * 6, l]).sort((a, b) => b[0] - a[0]).slice(0, 5), pick = l => { const i = Math.floor(chance('book:' + l.k, 'which', week.n) * l.t.length) % l.t.length; q.used[l.k] = week.n; return l.t[i](m); }, T = [], big = L.filter(([, l]) => l.was);
    if (big.length >= 3 && chance('book', 'three', week.n) < 0.6) { T.push(`Was ${big[0][1].was}, ${big[1][1].was} and ${big[2][1].was}. Not in that order.`); for (const [, l] of big.slice(0, 3)) { q.used[l.k] = week.n; L.splice(L.findIndex(e => e[1] === l), 1); } } for (const [, l] of L) if (T.length < 3) T.push(pick(l)); if (!T.length) T.push(QUIET[week.n % QUIET.length]); if (age) T.unshift(`Turned ${age}.`);
    q.book.unshift([week.n, self.age, T.slice(0, age ? 4 : 3)]); q.book.length = Math.min(q.book.length, KEEP); q.marks = {}; store(); return T;
  },
  // ── Health ──
  get ill() { turn(); return S().ill; },
  fall(k) { const q = S(); q.ill = { k, day: clock.livedDay, till: clock.livedDay + ILLS[k].days, seen: 0 }; q.marks.ill = (q.marks.ill || 0) + 1; q.marks['ill.' + k] = 1; hurt(); store(); self.feel('health', -4); tell('ill', k); },
  well() { const q = S(), k = q.ill?.k; q.ill = null; q.last = clock.livedDay; hurt(); store(); if (k) tell('well', k); },
  /** The doctor has seen it: one more day. */
  treated() { const q = S(); if (!q.ill) return; q.ill.seen = 1; q.ill.till = Math.min(q.ill.till, clock.livedDay + 1); self.hurt.breath = Math.max(self.hurt.breath, 0.85); self.hurt.pace = Math.max(self.hurt.pace, 0.95); store(); },
  /** A check-up counts once every four settled weeks. */
  checkup() { const q = S(); if (week.n - q.check < 4) return false; q.check = week.n; store(); self.feel('health', 8); return true; },
  member: () => S().gym >= week.n, join() { S().gym = week.n + HEALTH.weeks; store(); },
  // ── Learning ──
  get learn() { return S().learn; }, has: k => !!S().dip[k], get diplomas() { return S().dip; }, open: job => !WORK[job].needs || years.has(WORK[job].needs),
  can: k => (years.has(k) ? 'done' : S().learn && S().learn.k !== k ? 'busy' : COURSES[k].wants && !years.has(COURSES[k].wants) ? 'wants' : ''),
  begin(k) { if (years.can(k)) return false; S().learn ||= { k, n: 0, ok: 0 }; store(); return true; }, quit() { S().learn = null; store(); },
  get lesson() { return !!S().learn && limit.left('lesson') > 0; }, get exam() { const l = S().learn; return !!l && l.n >= LEARN[l.k].n; },
  learned(right) { const l = S().learn; limit.use('lesson'); l.n++; if (right) l.ok++; self.feel('smarts', right ? 3 : 2); years.mark('lesson'); store(); return l; },
  examined(right) { const l = S().learn, ok = right >= LEARN[l.k].pass; limit.use('lesson'); if (ok) { S().dip[l.k] = clock.dayNumber; S().learn = null; self.gain('smarts', COURSES[l.k].gain); years.mark('diploma'); S().marks.title = COURSES[l.k].n; tell('diploma', l.k); } else years.mark('failed'); store(); return ok; },
  reload() { s = null; self.hurt.breath = self.hurt.pace = 1; hurt(); }, status: () => { turn(); return JSON.parse(JSON.stringify(S())); },
};
clock.subscribe(() => { if (s) turn(); });
globalThis.BerlinYears = years;
