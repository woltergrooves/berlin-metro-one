// Berlin Life — CityToday (23 Dec 2026, roadmap 12): "Heute in Berlin". One thing to do a day. It follows from the date, so everybody has the same one.
// It hangs on every advertising column (Litfaßsäule) and is said once when you come outside. Done = money, and more for every day in a row. A day on which you did not play does not break the row; one on which you played and left it does.
// Counting: count(what) from the rest of the game, and distances looked at here. Save section `today`.
import { regie } from '../systems/Regie.js';
import { season } from '../state/Season.js';
import { special } from '../state/SpecialDay.js';
import { readSection, writeSection } from '../state/Store.js';
import { SIGHTS } from '../data/discoveries.js';

const h = n => { const s = Math.sin(n * 57.31 + 1.7) * 43758.5453; return s - Math.floor(s); }, KM = (n, w) => [`${w} ${n} kilometres`, n * 1000, 'm'];
// [id, text, how often, unit, only when]
const TASKS = [
  ['walk', ...KM(2, 'Walk')], ['bike', ...KM(3, 'Ride a bike for')], ['ride', ...KM(4, 'Ride a tram, a bus or a train above ground for')], ['pfand', 'Collect eight empty bottles', 8, 'bottles'], ['talk', 'Let three strangers tell you something', 3, 'people'], ['hoop', 'Score three times, at a hoop or a goal', 3, 'in'], ['roof', 'Look at Berlin from a roof', 1, ''], ['market', 'Buy something from a stall', 1, ''],
  ['yard', 'Walk through two courtyards', 2, 'yards'], ['play', 'Ride a swing, a slide or a roundabout. Nobody is looking', 1, ''], ['bell', 'Ring a bicycle bell at five people', 5, 'rings'], ['find', 'Find something nobody was looking for: a photo or a graffiti', 1, ''], ['swim', 'Swim in a lake', 1, '', () => season.temp > 20], ['wine', 'Drink a Glühwein at a Christmas market', 1, '', () => season.month === 12 && season.day < 24],
];
export class CityToday {
  /** o: { city, game, title() } */
  constructor(o) { Object.assign(this, o); this.save = { n: 0, done: 0, streak: 0, last: 0, k: 0, ...(readSection('today') || {}) }; this.t = 0; globalThis.BerlinToday = this; this.fresh(); }
  get n() { return special.day.n; }
  fresh() { if (this.save.n === this.n) return; if (!this.save.done) this.save.streak = 0; Object.assign(this.save, { n: this.n, k: 0, told: 0, done: 0 }); this.store(); }
  store() { writeSection('today', this.save); }
  get task() { const L = TASKS.filter(t => !t[4] || t[4]()), r = h(this.n); if (h(this.n + 0.3) < 0.34) { const s = SIGHTS[Math.floor(r * SIGHTS.length)]; return { id: 'sight', text: `Stand in front of this: ${s.name}`, goal: 1, unit: '', s }; } const t = L[Math.floor(r * L.length)]; return { id: t[0], text: t[1], goal: t[2], unit: t[3] }; }
  /** For the phone: { text, sub, k 0 … 1, goal, done, streak, at }. */
  get line() { this.fresh(); const t = this.task, s = this.save; return { text: t.text, sub: t.unit === 'm' ? `${(s.k / 1000).toFixed(1)} of ${t.goal / 1000} km` : `${Math.floor(s.k)} of ${t.goal} ${t.unit}`, k: Math.min(1, s.k / t.goal), goal: t.goal, done: !!s.done, streak: s.streak, at: t.s ? [t.s.x, t.s.z, t.s.name] : null }; }
  /** Something happened: roof, yard, market, talk, hoop, play, bell, find, swim, wine, pfand. */
  count(id, n = 1) { this.fresh(); const t = this.task; if (this.save.done || t.id !== id) return; this.save.k += n; if (this.save.k >= t.goal) this.finish(); else if (t.unit !== 'm') { this.store(); this.game.ui?.notify?.(`📰 ${Math.floor(this.save.k)} of ${t.goal} ${t.unit}`); } }
  finish() { const s = this.save; s.done = 1; s.streak++; s.last = this.n; this.store(); const c = 1500 + Math.min(6, s.streak - 1) * 500; globalThis.BerlinStreet?.earn(c, 'Job of the day', { where: 'Heute in Berlin', src: 'today' }); this.game.ui?.notify?.(`📰 Heute in Berlin: done · +€${(c / 100).toFixed(2)}${s.streak > 1 ? ` · ${s.streak} days in a row` : ''}`); }
  say(poster) { const t = this.task, s = this.save, u = t.unit === 'm' ? `${(s.k / 1000).toFixed(1)} of ${t.goal / 1000} km` : t.goal > 1 ? `${Math.floor(s.k)} of ${t.goal} ${t.unit}` : ''; const d = special.text(); if (d && !poster) return this.title().show(d[0], d[1], 8000); this.title().show('Heute in Berlin', s.done ? `Done. ${s.streak > 1 ? `${s.streak} days in a row. ` : ''}Tomorrow there is something new.` : `${t.text}.${u ? ` ${u}.` : ''}`, 7500); if (t.s && poster && !s.done) this.go?.(t.s.x, t.s.z, t.s.name); }
  update(dt, x, z, how) {   // how: null on foot, 'bike', 'car', 'scooter', 'ride'
    const a = this.at0; this.at0 = [x, z]; if (a) { const d = Math.hypot(x - a[0], z - a[1]); if (d > 0 && d < 12) { const id = how === null ? 'walk' : how === 'bike' ? 'bike' : how === 'ride' ? 'ride' : ''; if (id && this.task_ === id && !this.save.done) this.m = (this.m || 0) + d; } }
    if ((this.t += dt) < 1.2) return; this.t = 0; this.fresh(); const t = this.task; this.task_ = t.id; if (this.m) { const m = this.m; this.m = 0; this.save.k += m; if (this.save.k >= t.goal) this.finish(); else if ((this.unsaved = (this.unsaved || 0) + 1) > 9) { this.unsaved = 0; this.store(); } } if (t.s && !this.save.done && Math.hypot(t.s.x - x, t.s.z - z) < t.s.r) this.count('sight');
    if (!this.save.told && (this.out = (this.out || 0) + 1) > 14 && regie.may('small')) { regie.took('small', { group: 'city' }); this.save.told = 1; this.store(); this.say(false); if (special.id) setTimeout(() => this.say(true), 9500); } if (globalThis.BerlinStreetLife?.save) { let n = 0; for (const k in globalThis.BerlinStreetLife.save.seen) n += globalThis.BerlinStreetLife.save.seen[k][0]; if (this.tn !== undefined && n > this.tn) this.count('talk', n - this.tn); this.tn = n; }
  }
  at(x, z) { for (const [t, l] of this.city.life.lists) if (t.d < 30) for (const q of l.xlitfass || []) if (Math.hypot(q[0] - x, q[2] - z) < 2) return { text: '📰 Heute in Berlin', fn: () => this.say(true) }; return null; }
}
