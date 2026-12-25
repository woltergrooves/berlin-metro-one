// Berlin Life — Firms: a garage, a taxi firm, a club that are yours (roadmap 24d). Only this file writes the section `firms`. Amounts: FIRMS in economy.js. Words and problems: data/firms.js. Rooms and streets: life/Firms.js.
//   firms.can('garage') → '' or what is missing: 'name' 'weeks' 'rides' 'cash' 'have'      firms.buy(k, sign) · firms.sell(k) → cents · firms.get(k) · firms.list
//   firms.visit(k)     you were there: for three lived days it runs by itself, after that everybody waits for you       firms.task(k, right 0 … 1)  the small job of the day
//   firms.problem()    one a week at most, over all firms together; two may lie open       firms.solved(k, id, how −1 … 1)       firms.boss(k, on)  somebody who does that for you
// The week is settled on Monday with everything else (Week.js) and goes into the till of the firm: you fetch it there. A bad week goes out of the till, then out of your pocket, and what is left stands on the slate.
// A firm is a small list of numbers, so that a friend can own a share of it later: { k, sign, day, weeks, till, slate, in: [lived days you were there], done: { day, n, ok }, open: [[id, day, step]], old: [ids], boss, luck, last }
import { FIRMS } from '../data/economy.js';
import { PROBLEMS } from '../data/firms.js';
import { clock } from './Clock.js';
import { dice } from './Chance.js';
import { memory } from './Memory.js';
import { money } from './Money.js';
import { week } from './Week.js';
import { work } from './Work.js';
import { readSection, writeSection } from './Store.js';

let s = null; const fresh = () => ({ list: [], weeks: 0, prob: 0, sold: {} }), S = () => (s ||= { ...fresh(), ...(readSection('firms') || {}) }), store = () => writeSection('firms', S()), ten = c => Math.round(c / 100) * 100, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shop = () => readSection('districts')?.neukoelln?.shop || null, listeners = new Set(), tell = (what, f, x) => { for (const q of listeners) try { q(what, f, x); } catch (e) { console.error('[Firms]', e); } };
/** How well it ran by itself in the last seven lived days: 1 = you were there often enough. */
export const care = (days, now) => { let a = 0; for (let d = now - 6; d <= now; d++) { const last = Math.max(-1e9, ...days.filter(q => q <= d)); a += clamp(1 - FIRMS.fade * Math.max(0, d - last - FIRMS.fresh), 0, 1); } return a / 7; };
/** What one week brings, before the size of the others counts. luck, tasks: 0 … 1 */
export function net(k, { luck, tasks, care: c, open, boss }) { const [lo, mid, hi] = FIRMS[k].week, v = luck * 0.62 + tasks * 0.38, raw = v < 0.42 ? lo + (mid - lo) * Math.sqrt(v / 0.42) : mid + (hi - mid) * (v - 0.42) / 0.58; if (raw <= 0) return ten(raw); return ten(raw * c * FIRMS.open ** open * (boss ? 1 - FIRMS.boss : 1)); }

export const firms = {
  get data() { return S(); }, get list() { return S().list; }, store, reload() { s = null; }, on(f) { listeners.add(f); }, get(k) { return S().list.find(f => f.k === k) || null; },
  /** Weeks in business: your own Späti counts, and so does every firm. */
  get weeks() { const q = shop(); return Math.max(S().weeks, q ? Math.floor(Math.max(0, clock.dayNumber - (q.day || clock.dayNumber)) / 7) : 0); },
  can(k) { const F = FIRMS[k]; if (firms.get(k)) return 'have'; if (memory.best() < F.name) return 'name'; if (F.weeks && firms.weeks < F.weeks) return 'weeks'; if (F.rides && work.times('kutsche') < F.rides) return 'rides'; return money.balance < F.price ? 'cash' : ''; },
  buy(k, sign) { if (firms.can(k) || !money.pay(FIRMS[k].price, { label: PROBLEMS[k].paper, where: sign, src: 'firms', kind: 'biz' })) return null; const f = { k, sign, day: clock.livedDay, weeks: 0, till: 0, slate: 0, in: [clock.livedDay], done: { day: 0, n: 0, ok: 0 }, open: [], old: [], boss: 0, luck: 0, last: 0 }; S().list.push(f); store(); tell('buy', f); return f; },
  sell(k) { const f = firms.get(k); if (!f) return 0; const c = Math.max(0, ten(FIRMS[k].price * FIRMS.back) - f.slate + f.till); S().list.splice(S().list.indexOf(f), 1); S().sold[k] = clock.livedDay; store(); money.earn(c, { label: `${f.sign}, sold`, where: f.sign, src: 'firms', kind: 'move' }); tell('sell', f); return c; },
  visit(k) { const f = firms.get(k); if (!f || f.in.includes(clock.livedDay)) return; f.in.push(clock.livedDay); f.in = f.in.slice(-9); store(); },
  /** The job of today: once a lived day. */
  free(k) { return firms.get(k)?.done.day !== clock.livedDay; },
  task(k, right) { const f = firms.get(k); if (!f || !firms.free(k)) return; f.done = { day: clock.livedDay, n: Math.min(9, f.done.n + 1), ok: Math.min(5, f.done.ok + clamp(right, 0, 1)) }; store(); },
  empty(k) { const f = firms.get(k); if (!f || f.till <= 0) return 0; const c = f.till; f.till = 0; store(); money.earn(c, { label: 'From the till', where: f.sign, src: 'firms', kind: 'biz' }); return c; },
  settle(k) { const f = firms.get(k); if (!f?.slate) return true; const c = Math.min(f.slate, money.balance); if (c && money.pay(c, { label: 'What was on the slate', where: f.sign, src: 'firms', kind: 'biz' })) f.slate -= c; store(); return !f.slate; },
  boss(k, on) { const f = firms.get(k); if (!f) return; f.boss = on ? 1 : 0; if (on) for (const [id] of f.open.splice(0)) f.old.push(id); store(); },
  /** Something goes wrong somewhere, or it does not. → [firm, id] */
  problem() { const q = S(), L = q.list.filter(f => !f.boss && f.weeks > 0 && f.open.length < 1); if (!L.length || q.prob === week.n + 1 || q.list.reduce((a, f) => a + f.open.length, 0) >= FIRMS.most) return null; const r = dice('firms', 'problem', week.n), f = L[Math.floor(r() * L.length) % L.length]; q.prob = week.n + 1; if (r() < 0.15) { store(); return null; } const all = Object.keys(PROBLEMS[f.k].L), free = all.filter(i => !f.old.includes(i)), P = free.length ? free : (f.old = f.old.slice(-1), all.filter(i => !f.old.includes(i))), id = P[Math.floor(r() * P.length) % P.length]; f.open.push([id, clock.livedDay, 0]); store(); return [f, id]; },
  step(k, id, n) { const p = firms.get(k)?.open.find(q => q[0] === id); if (p) { p[2] = n; store(); } },
  solved(k, id, how = 1) { const f = firms.get(k), i = f?.open.findIndex(q => q[0] === id) ?? -1; if (i < 0) return; f.open.splice(i, 1); f.old.push(id); f.luck = clamp(f.luck + how * 0.15, -0.3, 0.3); store(); tell('solved', f, id); },
  /** Monday. */
  week() {
    const q = S(); if (!q.list.length && !shop()) return []; q.weeks = firms.weeks + 1; const out = [], rows = q.list.map(f => { const n = net(f.k, { luck: clamp(dice('firms', f.k, week.n)() + f.luck, 0, 1), tasks: Math.min(1, f.done.ok / 4), care: care(f.in, clock.livedDay), open: f.open.length, boss: f.boss }); f.luck *= 0.5; f.done.ok = 0; f.done.n = 0; return [f, n]; }), size = [...rows.map(r => FIRMS[r[0].k].week[1]), ...(shop() ? [7500] : [])].sort((a, b) => b - a); let room = FIRMS.cap;
    for (const [f, n0] of rows.sort((a, b) => b[1] - a[1])) { let n = n0 > 0 ? Math.min(room, ten(n0 * FIRMS.size[Math.min(3, size.indexOf(FIRMS[f.k].week[1]))])) : n0; if (n > 0) { room -= n; const a = Math.min(f.slate, n); f.slate -= a; f.till += n - a; } else if (n < 0) { const a = Math.min(f.till, -n); f.till -= a; n += a; const b = Math.min(money.balance, -n); if (b && money.pay(b, { label: 'A bad week', where: f.sign, src: 'firms', kind: 'biz' })) n += b; f.slate += -n; } f.weeks++; f.last = n0; out.push([f, n0]); } store(); tell('week', null, out); return out;
  },
};
week.onSettled(() => firms.week());
(globalThis.BerlinDev ??= {}).Firms = firms;
