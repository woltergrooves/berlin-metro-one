// Berlin Life — Discovery: what there is to find in the open city, and what you have found. You find things by walking there; there is no menu of a station any more.
//   sights       sixty of them, found by coming near          (list: data/discoveries.js, found: CityPlay.js, section `sandbox`)
//   questions    eight places ask you something               (data/discoveries.js, answered: here)
//   posters      work and stories at a station                (Stories.js, how far you are: here)
//   photos, graffiti, courtyards                              (street/Finds.js)
// CityPoints.js puts questions and posters in the street, BerlinStreet.story() shows them, the app Discover (phone/DiscoverPage.js) lists what is near.
// Save section `discovery`: { solved: { place: how many questions }, day: { place: the last day }, runs, run, advice }.
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { readSection, writeSection } from '../state/Store.js';
import { PLACES } from '../data/discoveries.js';
import { STORIES } from './Stories.js';

/** A save from before 24 Dec 2026: what was done in the old Discovery counts. */
export function fromOld(raw) {
  const s = { solved: {}, day: {}, runs: 0, run: null, advice: null }; let old = null; try { old = JSON.parse(raw); } catch { /* unreadable: a clean start */ } const q = old?.phase7Hybrid || {}, e = old?.cityEpisodesV1 || {}, done = { ...q.historicSolved, ...q.activitySolved, ...(q.quizSolved ? { 'alexanderplatz:weltzeituhr': true } : {}) };
  for (const p of PLACES) if (p.was.some(w => done[w])) s.solved[p.id] = 1;
  s.runs = Number(e.deliveries) || 0; const [, plan] = /^civic-(\w+)$/.exec(e.civic?.plan || '') || [], [, way] = /^civic-(\w+)$/.exec(e.civic?.participation || '') || []; if (plan) s.advice = { plan: plan === 'preserve' ? 'keep' : plan, way: way || 'open' };
  return s;
}
const load = () => { const s = readSection('discovery'); if (s) return s; let raw = null; try { raw = localStorage.getItem('berlinLifeCoreV1'); } catch { /* no storage */ } return fromOld(raw); }, save = s => writeSection('discovery', s);
const place = id => PLACES.find(p => p.id === id), turn = (L, n) => L.map((_, i) => L[(i + n) % L.length]);   // so that the right answer is not always in the same place
const open = (s, p) => (s.solved[p.id] || 0) < p.ask.length && s.day[p.id] !== clock.dayNumber;
const o = { earn: (cents, what) => !!globalThis.BerlinStreet?.earn(cents, what, { where: 'Courier', src: 'discovery:courier', kind: 'pay' }), learned: () => self.feel('smarts', 2) };

export const Discovery = {
  /** Places that have a question for you today: [{ id, name, icon, at }]. */
  questions: () => { const s = load(); return PLACES.filter(p => open(s, p)); },
  /** Posters at a station: [{ id, icon, name, detail }]. */
  posters: station => { const s = load(); return Object.entries(STORIES).filter(([, q]) => q.at === station && q.on(s)).map(([id, q]) => ({ id, icon: q.icon, name: q.name, detail: q.detail })); },
  count: () => { const s = load(); return { done: PLACES.reduce((n, p) => n + Math.min(p.ask.length, s.solved[p.id] || 0), 0), all: PLACES.reduce((n, p) => n + p.ask.length, 0) }; },
  /** What stands on the sheet: { title, text, actions: [{ id, label, detail }], extras }. */
  view(id, first = '') {
    const s = load(), q = STORIES[id]; if (q) { const v = q.view(s); return first ? { ...v, extras: [...v.extras, first] } : v; }
    const p = place(id); if (!p || !open(s, p)) return null; const n = s.solved[id] || 0, a = p.ask[n], k = id.length + n;
    return { title: p.name, text: a.ask, actions: turn(a.say.map((label, i) => ({ id: String(i), label })), k), extras: [first || (p.ask.length > 1 ? `Question ${n + 1} of ${p.ask.length}` : '')] };
  },
  choose(id, answer) {
    const s = load(), q = STORIES[id]; if (q) { const r = q.choose(s, answer, o); save(s); return r?.title ? r : this.view(id, r); }
    const p = place(id); if (!p || !open(s, p)) return null; const n = s.solved[id] || 0, a = p.ask[n]; if (+answer !== a.ok) return this.view(id, `Not quite. ${a.hint}`);
    s.solved[id] = n + 1; s.day[id] = clock.dayNumber; save(s); o.learned(); return { title: p.name, text: a.why, actions: [], extras: [n + 1 < p.ask.length ? 'Another question tomorrow' : 'That was the last one here', '🧠 A little wiser'] };
  },
};
(globalThis.BerlinDev ??= {}).Discovery = Discovery;
