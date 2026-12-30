// Berlin Life — life/Library: real books outside and at home (docs/BOOKS.md, steps 2 and 3). The library itself is a room of the district Gesundbrunnen (districts/gesundbrunnen/english.js).
//   boxes     28 public bookcases that really stand there (data/boxes.js). What lies in them follows from place and week, so a friend finds the same. Take one a day, leave one of yours
//   at home   a bookcase in every kind of home: it has as many books in it as you have, those from the library with a paper strip. Bookcase.fits(room), new Bookcase(room), drop()
// What you have and how far you are: state/Books.js. Reading: ui/Reader.js.
import { THREE, Stand, Talker, note } from './Talk.js';
import { homeOf } from './Pets.js';
import { findPlace } from './Shelf.js';
import { Kit } from '../street/RoomKit.js';
import { BOOKS, book } from '../data/books.js';
import { BOXES, HOME, TALK } from '../data/boxes.js';
import { books } from '../state/Books.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { limit } from '../state/Limit.js';
import { self } from '../state/Self.js';
import { spine } from '../ui/covers.js';
import { Reader } from '../ui/Reader.js';

const PI = Math.PI, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
/** What lies in box i this week: two or three thin books, now and then a thick one that somebody has finished with. */
export function inside(i, week = Math.floor(clock.cityDay / 4)) { const pool = BOOKS.filter(b => b.from === 'small' || b.from === 'lib' && chance(`box${i}`, b.id, week) < 0.12); return pool.map(b => [chance(`box${i}`, b.id, 'here', week), b]).sort((a, b) => a[0] - b[0]).slice(0, 2 + (chance(`box${i}`, 'full', week) < 0.4 ? 1 : 0)).map(q => q[1]); }

export class Library {
  constructor(o) {
    this.o = o; this.t = 0;
    this.boxes = BOXES.map(([x, z, n, where, look], i) => new Stand(o.life2, { id: `bookbox${i}`, title: n, high: 1.6, reach: 2, label: '📚 Look into the box', cast: [], props: [[look === 'tree' ? 'buecherbaum' : look === 'case' ? 'buecherschrank' : 'buecherzelle', 0, 0]], talk: c => this.box(c, i, where) }, () => [x, z, chance(`box${i}`, 'turn') * 6.28], () => true, 120));
  }
  fresh() { for (const b of this.boxes) b.drop(); this.case?.drop(); this.case = null; }
  async box(c, i, where) {
    c.stay?.(); let t = of(TALK.hi, `box${i}`, 'hi', clock.livedDay), took = !limit.left('bookbox');
    for (let n = 0; n < 9; n++) {
      const L = inside(i).filter(b => !books.has(b.id)), mine = books.own, A = [...L.map(b => [cut(b.title, 40), b]), ...(mine.length ? [['Leave one of mine', 'leave']] : []), ['Shut the door', '']], k = A[await c.ask(L.length ? t : `${n ? t + ' ' : ''}${TALK.none}`.slice(0, TALK.cap), A.map(a => a[0]), null)]?.[1]; if (!k) return;
      if (k === 'leave') { const M = mine.slice(-4), j = await c.ask(TALK.leaveWhich, [...M.map(id => cut(book(id).title, 50)), 'None of them'], null); if (j < M.length) { books.give(M[j]); c.rep?.(1); self.feel('mood', 2); t = of(TALK.leave, i, M[j]); } else t = 'You keep it. Nobody has seen that you hesitated.'; continue; }
      const b = k, s = TALK.say.replace('{t}', b.title).replace('{a}', b.author).replace('{s}', b.say); if (await c.ask(cut(s, TALK.cap), ['Take it along', 'Put it back'], null)) { t = 'You put it back where it was.'; continue; } if (took) { t = TALK.had; continue; }
      books.get(b.id, 'box'); limit.use('bookbox'); took = true; self.feel('mood', 3); note(`📖 ${b.title}. In the app Books, and on the shelf at home`); t = of(TALK.take, i, b.id);
    } void where;
  }
  update(dt, x, z) { for (const b of this.boxes) b.update(dt, x, z); if (this.case) { this.case.drop(); this.case = null; } }
  inside(dt, room, eye) { if (this.case?.room !== room) { this.case?.drop(); this.case = null; } if (!this.case && room && !this.no?.has(room)) { if (Bookcase.fits(room)) this.case = new Bookcase(room); if (!this.case?.g) { this.case = null; (this.no ||= new WeakSet()).add(room); } } this.case?.update(dt, eye); }
  away() { this.case?.drop(); this.case = null; }
  onMap() { return BOXES.map(([x, z, n, where]) => ({ k: 'fun', name: n, x, z, icon: 'book', label: `Books to take and to leave, ${where}`, shut: false })); }
}

const W = 0.92, D = 0.3, H = 1.86, ROW = 11;
export class Bookcase {
  static fits(r) { return !!r.group && !!r.spots && !!homeOf(r); }
  constructor(room) {
    this.room = room; const p = (this.p = findPlace(room, W, D)); if (!p) return; const [x, z, yaw] = p, k = (this.kit = new Kit(room.group)), g = (this.g = new THREE.Group()), b = new THREE.Group(), wood = k.c('#a87f55', 0.6), dark = k.c('#7a583a', 0.8); g.position.set(x, 0, z); g.rotation.y = yaw; room.group.add(g);
    for (const s of [-1, 1]) k.box(wood, 0.03, H, D, s * (W / 2 - 0.015), H / 2, 0, b); for (let i = 0; i < 6; i++) k.box(wood, W, 0.026, D, 0, 0.05 + i * (H - 0.06) / 5, 0, b); k.box(dark, W, H, 0.012, 0, H / 2, -D / 2 + 0.006, b); k.bake(b); g.add(b);
    const c = Math.abs(Math.cos(yaw)) > 0.5, [a, d] = c ? [W / 2, D / 2] : [D / 2, W / 2]; this.block = [x - a, x + a, z - d, z + d]; room.blocks?.push(this.block); this.lay();
    this.talk = new Talker({ parent: room.group, reach: 0, where: 'At home', src: 'home' }); const T = this.talk, old = room.focus; room.focus = function (...q) { const u = T.at(); return u ? { label: () => u.text, fn: u.fn } : old.apply(this, q); };
    this.spot = { x: x + Math.sin(yaw) * 0.25, y: 1.2, z: z + Math.cos(yaw) * 0.25, reach: 1.8, base: 0, label: () => (T.on || room.talker?.on ? '' : `${HOME.label}${this.L.length ? ` · ${this.L.length}` : ''}`), fn: () => { this.read = null; T.play(q => this.look(q), null, () => { const id = this.read; this.read = null; if (id) setTimeout(() => Reader.open(id), 80); }); } }; room.spots.push(this.spot);
  }
  /** Yours on the middle boards, those of the library on top, with a strip of paper in them. */
  lay() {
    this.t?.removeFromParent(); const t = (this.t = new THREE.Group()), k = this.kit, own = books.own, out = books.out.map(q => q.id); this.L = [...out, ...own]; this.g.add(t); const put = (L, row) => { let u = -W / 2 + 0.06; L.forEach((id, i) => { const b = book(id), size = b.chapters.reduce((s, q) => s + q[1], 0), w = 0.024 + Math.min(0.036, size / 26e6), h = 0.23 + chance(id, 'tall') * 0.05, y = 0.063 + row * (H - 0.06) / 5, o = new THREE.Group(); k.box(k.c(b.cover[1], 0.7), w, h, 0.17, 0, h / 2, 0, o); k.panel(w, h, spine(k, b), 0, h / 2, 0.0856, 0, o); if (out.includes(id)) k.box(k.c('#f4efe0', 0.9), w * 0.4, 0.05, 0.03, 0, h + 0.02, 0.03, o); o.position.set(u + w / 2, y, 0.02); if (i === L.length - 1 && L.length > 1 && i % 3 === 2) o.rotation.z = 0.09; t.add(o); u += w + 0.005; }); };
    put(out, 4); for (let i = 0; i * ROW < own.length; i++) put(own.slice(i * ROW, (i + 1) * ROW), 3 - i);
  }
  async look(c) {
    if (!this.L.length) return void await c.think(HOME.none, ['One day']); let i = 0, t = of(HOME.hi, 'case', clock.livedDay);
    for (let n = 0; n < 40; n++) {
      if (this.L.length > 1) { const P = this.L.slice(i, i + 4), more = this.L.length > 4, k = await c.think(t, [...P.map(id => cut(book(id).title, 50)), ...(more ? ['Further along'] : []), HOME.a[2]]); if (k === P.length && more) { i = i + 4 >= this.L.length ? 0 : i + 4; t = 'A board further down.'; continue; } if (k >= P.length) return; this.at = P[k]; } else { this.at = this.L[0]; }
      const b = book(this.at), h = books.how(b.id), at = books.at(b.id), s = `“${b.title}”, ${b.author}. ${at[3] > 0 ? `${HOME.on} ${Math.round(at[3] * 100)}%.` : books.done(b.id) ? HOME.done : b.say} ${h?.due != null ? `It ${HOME.lent} by day ${h.due}.` : ''}`.trim(), q = await c.think(cut(s, 420), this.L.length > 1 ? HOME.a : [HOME.a[0], HOME.a[2]]); if (q === 0) { this.read = b.id; return; } if (this.L.length < 2 || q === 2) return; t = 'Which one?';
    }
  }
  update(dt, eye) { if (this.g) this.talk.update(dt, eye); }
  drop() { if (!this.g) return; const r = this.room; this.talk.drop(); r.spots = r.spots.filter(s => s !== this.spot); if (r.blocks) r.blocks = r.blocks.filter(b => b !== this.block); this.g.removeFromParent(); this.kit.dispose(); this.g = null; }
}
