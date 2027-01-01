// Berlin Life — Books: which books you have and how far you are (docs/BOOKS.md). The only one that writes the section. ui/Reader.js reads, phone/BooksPage.js shows the shelf.
//   books.list()                      everything you can read now, the one you read last in front
//   books.get(id, from, due)          you found, bought or borrowed one (due = own day on which it has to be back)          books.give(id) back again: the bookmark stays
//   books.card / books.join()          the reader's card of the library      books.out  what is borrowed: [{ id, due, late }]      books.own  what is yours and stands at home      books.renew(id, due)
//   books.at(id) → [chapter, paragraph, character, part read 0…1]          books.mark(id, at)
// A bookmark is a place in the text, never a page number: it stays right with other letters and on another screen. The character is there because one paragraph can be longer than a page.
// Save section `books`: have { id: [from, day, due] }, mark { id: at }, done { id: day }, card day, last, set { size, night }. Never the text.
import { BOOKS, book as ours } from '../data/books.js';
import { ownBooks } from './OwnBooks.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';

/** One of ours, or a file of your own (state/OwnBooks.js). */
export const book = id => ours(id) || ownBooks.find(id);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), whole = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/** Read again every time: another save may have been chosen in the meantime. */
const S = () => { const s = obj(readSection('books')); return { ...s, have: obj(s.have), mark: obj(s.mark), done: obj(s.done), set: obj(s.set) }; };
export const books = {
  has(id) { const b = book(id); return b?.from === 'phone' || !!b?.own || !!b && Object.hasOwn(S().have, id); },
  list() { const s = S(); return [...ownBooks.list, ...BOOKS.filter(b => b.from === 'phone' || Object.hasOwn(s.have, b.id))].sort((a, b) => (b.id === s.last) - (a.id === s.last)); },
  /** → { from, day, due } or null for what was on the telephone already. */
  how(id) { const q = S().have[id]; return Array.isArray(q) ? { from: q[0], day: q[1], due: q[2] ?? null } : null; },
  get(id, from, due) { if (!book(id)) return false; const s = S(); s.have[id] = due === undefined ? [from, clock.dayNumber] : [from, clock.dayNumber, due]; writeSection('books', s); return true; },
  give(id) { const s = S(); delete s.have[id]; writeSection('books', s); },
  get card() { return S().card || 0; }, join() { const s = S(); s.card = clock.dayNumber; writeSection('books', s); },
  get out() { const h = S().have; return Object.keys(h).filter(id => book(id) && Array.isArray(h[id]) && Number.isFinite(h[id][2])).map(id => ({ id, due: h[id][2], late: Math.max(0, clock.dayNumber - h[id][2]) })).sort((a, b) => a.due - b.due); },
  get own() { const h = S().have; return Object.keys(h).filter(id => book(id) && Array.isArray(h[id]) && !Number.isFinite(h[id][2])).sort((a, b) => h[a][1] - h[b][1]); },
  /** Longer, once for every time you borrow it. → true when that was still possible */
  renew(id, due) { const s = S(), q = s.have[id]; if (!Array.isArray(q) || q[3] || clock.dayNumber > q[2]) return false; q[2] = due; q[3] = 1; writeSection('books', s); return true; },
  at(id) { const m = S().mark[id], c = whole(m?.[0]); return Array.isArray(m) && c < (book(id)?.chapters.length || 0) ? [c, whole(m[1]), whole(m[2]), Math.min(1, Math.max(0, +m[3] || 0))] : [0, 0, 0, 0]; },
  /** later: with the next time the game saves (every page you turn), otherwise at once. */
  mark(id, at, later) { const s = S(); s.mark[id] = [at[0], at[1], at[2], Math.round(at[3] * 1000) / 1000]; s.last = id; writeSection('books', s, later); },
  finish(id) { const s = S(); s.done[id] ??= clock.dayNumber; writeSection('books', s); }, done: id => S().done[id] || 0,
  get set() { return S().set; }, change(o) { const s = S(); Object.assign(s.set, o); writeSection('books', s); },
};
