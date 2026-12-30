// Berlin Life — gesundbrunnen/english: the case with the real books in the reading room of the Bibliothek am Luisenbad (docs/BOOKS.md, step 2). You walk along it, look at a cover, and take the book with you.
//   ENGLISCH stands on the left wall: two rows of covers. What you look at is what the button says; look down a little for the lower row. First what it is about, then you may borrow it.
//   Frau Aksoy at the desk makes the reader's card and takes books back. At night there is the flap beside the door (live.js, flap()).
// What you borrowed: state/Books.js · days and money: LIBRARY in data/economy.js
import { M, sign, put } from '../kit.js';
import { BOOKS, book } from '../../data/books.js';
import { LIBRARY } from '../../data/economy.js';
import { books } from '../../state/Books.js';
import { clock } from '../../state/Clock.js';
import { readSection } from '../../state/Store.js';
import { coverMap } from '../../ui/covers.js';
import { Snd } from './snd.js';

const X = -8.8, Z0 = 2.05, STEP = 0.43, ROWS = [1.62, 1.02], PI = Math.PI, eur = c => `€${(c / 100).toFixed(2).replace('.00', '')}`;
export const STOCK = BOOKS.filter(b => b.from !== 'phone');
const known = () => { const s = readSection('story'); return !s?.on || !!s.f?.paper; };
/** What a book costs that comes back too late. */
export const fee = q => Math.min(LIBRARY.cap, q.late * LIBRARY.late);
/** Gives one back. pay(cents, what) → false without money: then it is taken all the same, and what is missing is forgiven once. → a line about it */
export function back(q, pay) { const f = fee(q), t = book(q.id).title; books.give(q.id); if (!f) return `“${t}” is back. The bookmark stays with you.`; return pay(f, `Library: ${q.late} days late`) ? `“${t}” is back, ${q.late === 1 ? 'a day' : `${q.late} days`} late. ${eur(f)}.` : `“${t}” is back, late. You turn out your pockets. “Then just say sorry,” it says on a small sign. You say it.`; }

export class English {
  constructor(room) {
    this.room = room; this.see = null; const { ctx } = room, n = Math.ceil(STOCK.length / ROWS.length); this.items = STOCK.map((b, i) => ({ b, c: i % n, r: Math.floor(i / n) })); const len = n * STEP + 0.2, mid = Z0 + len / 2 - 0.1; room.block(X - 0.3, X + 0.38, Z0 - 0.35, Z0 + len + 0.1);
    room.build((k, g) => {
      const wood = k.c('#c9b08a', 0.6), dark = k.c('#8a6a45', 0.7); k.box(dark, 0.04, 2.1, len, X - 0.12, 1.05, mid, g); for (const z of [mid - len / 2, mid + len / 2]) k.box(wood, 0.36, 2.1, 0.05, X + 0.05, 1.05, z, g); for (const y of [0.1, 0.5, 0.94, 1.54, 2.1]) k.box(wood, 0.36, 0.035, len, X + 0.05, y, mid, g);
      for (let i = 0; i < 46; i++) { const h = 0.24 + (i * 7 % 5) * 0.018; k.box(k.c(['#9d4736', '#38566b', '#c7a04a', '#4f6d4c', '#6b4a63', '#2f3438'][(i * 5) % 6], 0.8), 0.2, h, 0.05 + (i % 3) * 0.012, X + 0.05, 0.12 + h / 2, mid - len / 2 + 0.1 + i * ((len - 0.2) / 46), g); }
    });
    const s = put(sign('ENGLISCH · IN GANZEN SÄTZEN', 2.6, 0.24, { color: '#3b2b22', bg: '#f2ead6', day: 0.12, night: 0.2 }), X + 0.2, 2.32, mid, PI / 2); s.userData.keep = true; room.group.add(s); void M;
    for (const q of this.items) { q.z = Z0 + 0.18 + q.c * STEP; q.m = room.kit.panel(0.32, 0.48, coverMap(room.kit, q.b), X + 0.16, ROWS[q.r] + 0.19, q.z, PI / 2, room.group); q.m.rotation.order = 'YXZ'; q.m.rotation.x = -0.12; q.m.userData.keep = true; }
    for (let c = 0; c < n; c++) { const at = () => this.items.find(q => q.c === c && q.r === (ROWS.length > 1 && ctx.game.player.pitch < -0.17 ? 1 : 0)) || this.items.find(q => q.c === c); room.spot(X + 0.3, 1.5, Z0 + 0.18 + c * STEP, () => this.label(at().b), () => this.press(at().b), 1.7); }
    room.spot(7.4, 1.1, 4.9, () => this.desk(), () => this.atDesk(), 2.1); room.spot(5.2, 1.1, 5.1, () => this.stamp(), () => this.longer(), 1.6); this.show();
  }
  say(t, l, ms) { this.room.tell(t, l, ms); }
  /** A book that you have taken leaves a gap. */
  show() { for (const q of this.items) q.m.visible = !books.has(q.b.id); }
  label(b) { if (books.has(b.id)) return books.how(b.id).due === null ? `${b.title} · you have one at home` : `${b.title} · with you`; if (this.see !== b.id) return `📕 ${b.title} · ${b.author.length > 26 ? b.author.split(' ').at(-1) : b.author}`; return books.out.length >= LIBRARY.most ? `${LIBRARY.most} at once is the most` : books.card ? `📕 Borrow it · ${LIBRARY.days} days` : '📕 Borrow it · first a card, at the desk'; }
  press(b) {
    if (books.has(b.id)) return this.say(b.title, 'There is a gap where it stood, exactly as wide as the book. Somebody has dusted it.', 5500); if (this.see !== b.id) { this.see = b.id; Snd.page(); return this.say(`${b.title}, ${b.year}`, b.say, 7000 + b.say.length * 34); }
    if (books.out.length >= LIBRARY.most) return this.say('Frau Aksoy looks over', `“${LIBRARY.most} at once. Whoever has more on the bedside table reads none of them. I speak from experience.”`, 6500); if (!books.card) return this.say('Frau Aksoy waves a small card', '“With pleasure. Only come over here first, so that I know who will be sorry.”', 6500);
    books.get(b.id, 'library', clock.dayNumber + LIBRARY.days); this.see = null; this.show(); Snd.book(); this.say('Stamp', `“${LIBRARY.days} days,” says Frau Aksoy. “You can also read it on the telephone, in the app Books, then it does not get wet.”`, 7500);
  }
  desk() { const q = books.out[0]; if (!books.card) return this.room.ctx.has('gb-ausweis') ? '🪪 Reader’s card' : `🪪 Reader’s card · ${eur(LIBRARY.card)}`; return q ? `📚 Give back: ${book(q.id).title}${fee(q) ? ` · ${eur(fee(q))}` : ''}` : '🪪 Your reader’s card'; }
  atDesk() {
    const { ctx } = this.room, q = books.out[0]; if (!books.card) { if (!known()) return this.say('Frau Aksoy looks at your papers', '“You are not registered yet. Then I may not. But nobody can forbid you to sit down here and read.” She pushes the chair out with her foot.', 9000); if (!ctx.has('gb-ausweis') && !ctx.pay(LIBRARY.card, 'Reader’s card')) return; books.join(); ctx.rep(1); Snd.book(); return this.say('Your reader’s card', 'She writes your name on it by hand and blows on the ink. “With this you may take the whole of literature home. Only four of them at a time.”', 9000); }
    if (!q) return this.say('Your reader’s card', '“Nothing open,” says Frau Aksoy. “That is almost a pity. The case is over there on the left.”', 5500); const t = back(q, (c, w) => ctx.pay(c, w)); this.show(); Snd.book(); this.say('Given back', t, 7500);
  }
  /** The stamp on the other end of the desk: the one that has to go back first may stay once more. */
  stamp() { const q = books.out.find(o => !o.late); return q ? `🗓 Keep it longer: ${book(q.id).title}` : ''; }
  longer() { const q = books.out.find(o => !o.late); if (!q) return; this.say('Frau Aksoy', books.renew(q.id, clock.dayNumber + LIBRARY.days) ? `“Another ${LIBRARY.days} days. Once. After that somebody else would like to be sad about it.”` : '“Once was already longer. Now it has to come home for a bit.”', 7500); }
}
