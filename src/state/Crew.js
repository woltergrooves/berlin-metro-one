// Berlin Life — Crew: a collective of your own (roadmap 41). No picture: life/Night.js talks, life/Bar.js puts on the evenings, words and people are data/nightlife.js.
//   crew.on · crew.name · crew.members        three or four of the six people of the night, once you have made it together
//   crew.found(ids, name, motif, ink)        crew.join(id)
//   crew.act()       what plays when it is your own night, in the shape of ACTS (data/bar.js)        crew.draw()  how many people come by now
//   crew.level()     0 a cellar · 1 a coach house · 2 a laundry · 3 the big one. It follows from what people tell each other, and that follows from your nights
//   crew.after(q)    a night is over: how good it was, 0 … 1
// Nobody leaves and nothing shrinks when you stay away: a collective can wait.
// Save section `crew`: on, name, motif, ink, L [ids], word (how much people talk about you, 0 … 100), nights, last (lived day of the last night), no (lived day you said no), big
import { CREW } from '../data/nightlife.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';

let s = null; const S = () => (s ||= { on: 0, name: '', motif: 0, ink: 0, L: [], word: 0, nights: 0, last: -9, no: -9, big: 0, ...(readSection('crew') || {}) }), NEED = [0, 12, 32, 60];
export const PAUSE = 3;
export const crew = {
  get data() { return S(); }, store: () => writeSection('crew', S()), reload() { s = null; }, get on() { return !!S().on; }, get name() { return S().name; },
  who: id => CREW.find(p => p.id === id) || null, get members() { return S().L.map(crew.who).filter(Boolean); },
  found(L, name, motif, ink) { Object.assign(S(), { on: 1, L: [...L].slice(0, 4), name, motif, ink, day: clock.dayNumber }); crew.store(); },
  join(id) { const q = S(); if (q.L.includes(id) || q.L.length > 3) return false; q.L.push(id); crew.store(); return true; },
  level() { const q = S(); let l = 0; while (l < 3 && q.word >= NEED[l + 1] && (l < 2 || q.nights >= 6)) l++; return l; },
  draw() { const q = S(); return Math.round(38 + q.word * 6.2 + q.L.length * 5); },
  /** Room for the next one: three lived days in between. */
  get ready() { return clock.livedDay - S().last >= PAUSE; },
  act() { const q = S(); return { n: q.name || 'Without a name', what: 'your own night', draw: crew.draw(), on: [3, 4, 5], size: 0, words: '', own: 1 }; },
  after(k) { const q = S(), was = crew.level(); q.word = Math.min(100, Math.round((q.word + 3 + k * 7) * 10) / 10); q.nights++; q.last = clock.livedDay; crew.store(); return crew.level() > was; },
};
(globalThis.BerlinDev ??= {}).Crew = crew;
