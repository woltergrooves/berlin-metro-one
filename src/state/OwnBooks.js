// Berlin Life — OwnBooks: your own books, EPUB files that you choose yourself (docs/BOOKS.md). They never leave the device: the text lies in IndexedDB, only the bookmark is in the save.
//   await ownBooks.ready · ownBooks.list · ownBooks.find(id) → the same shape as in data/books.js, with own: true
//   await ownBooks.add(file) → the book, or an Error whose message you can show        await ownBooks.drop(id)        await ownBooks.chapter(id, n) → { t, p }
// An EPUB is a ZIP with pages of XHTML. Pictures, notes on the side and italics are left out, as in our own books. A copy that is locked (DRM) is refused, never opened.
const STORE = 'berlin-own-books', MAX = 60e6, TEXT = 12e6, NS = '*';   // bytes of the file, bytes of one page when unpacked
const list = [], say = t => Object.assign(new Error(t), { plain: true });
let db = null;
const open = () => (db ||= new Promise((ok, no) => { const r = indexedDB.open(STORE, 1); r.onupgradeneeded = () => { r.result.createObjectStore('books', { keyPath: 'id' }); r.result.createObjectStore('text'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }).catch(e => { db = null; throw e; }));
const tell = (mode, f) => open().then(d => new Promise((ok, no) => { const t = d.transaction(['books', 'text'], mode), q = f(t.objectStore('books'), t.objectStore('text')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }));

/** The files in a ZIP → { names, read(name) → text }. */
export function unzip(buf) {
  const v = new DataView(buf), n = v.byteLength, utf = new TextDecoder(); let e = n - 22; while (e >= Math.max(0, n - 65557) && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0 || e < n - 65557) throw say('This is not an EPUB, or the file is damaged.');
  const at = new Map(); let p = v.getUint32(e + 16, true); for (let i = v.getUint16(e + 10, true); i > 0 && p + 46 <= n && v.getUint32(p, true) === 0x02014b50; i--) { const a = v.getUint16(p + 28, true); at.set(utf.decode(new Uint8Array(buf, p + 46, a)), { how: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), from: v.getUint32(p + 42, true) }); p += 46 + a + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return { names: [...at.keys()], async read(name) {
    const f = at.get(name); if (!f) return null; if (f.full > TEXT) throw say('One chapter in this book is far too large.'); const s = f.from + 30 + v.getUint16(f.from + 26, true) + v.getUint16(f.from + 28, true), raw = new Uint8Array(buf, s, f.size); if (!f.how) return utf.decode(raw); if (f.how !== 8) throw say('This EPUB is packed in a way that I cannot read.');
    return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  } };
}
const xml = (t, how) => { const d = new DOMParser().parseFromString(t, how); if (how !== 'text/html' && d.getElementsByTagName('parsererror').length) throw say('A page of this EPUB is damaged.'); return d; }, tags = (d, n) => [...d.getElementsByTagNameNS(NS, n)], clean = t => t.replace(/[\s\u00ad\u200b]+/g, ' ').trim();
/** Where a link in a file leads: folders, .. and %20. */
const path = (base, href) => { const q = base.split('/').slice(0, -1); let h = href.split('#')[0]; try { h = decodeURIComponent(h); } catch { /* a % that is only a % */ } for (const s of h.split('/')) if (s === '..') q.pop(); else if (s && s !== '.') q.push(s); return q.join('/'); };
const BLOCK = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,dt,dd,pre,td,th,figcaption,div,section,article';
/** One page of the book → the heading and its paragraphs. */
function pageOf(t) {
  const d = xml(t, 'text/html'); d.querySelectorAll('script,style,svg,img,nav,aside,sup a,rt,rp,template').forEach(e => e.remove()); d.querySelectorAll('br').forEach(e => e.replaceWith(' ')); const head = d.querySelector('h1,h2,h3'), title = head ? clean(head.textContent) : ''; if (title) head.remove();
  const p = [], walk = e => { let run = ''; const end = () => { const s = clean(run); if (s) p.push(s); run = ''; }; for (const c of e.childNodes) { if (c.nodeType === 3) run += c.data; else if (c.nodeType === 1) { if (c.matches(BLOCK) || c.querySelector(BLOCK)) { end(); walk(c); } else run += c.textContent; } } end(); }; if (d.body) walk(d.body); return { t: title.slice(0, 140), p };
}
/** The file → { book, text: [{ t, p }] }. */
export async function readEpub(buf) {
  const z = unzip(buf), box = await z.read('META-INF/container.xml'); if (!box) throw say('This is not an EPUB, or the file is damaged.');
  const lock = await z.read('META-INF/encryption.xml'); if (z.names.includes('META-INF/rights.xml') || lock && tags(xml(lock, 'application/xml'), 'EncryptionMethod').some(m => !/obfuscation|RC$/i.test(m.getAttribute('Algorithm') || ''))) throw say('This book has a copy lock (DRM). I can only read books without one.');   // letters (fonts) may be scrambled, that is no lock on the text
  const at = tags(xml(box, 'application/xml'), 'rootfile')[0]?.getAttribute('full-path'), raw = at && await z.read(at); if (!raw) throw say('This EPUB has no list of pages.'); const opf = xml(raw, 'application/xml'), one = n => clean(tags(opf, n)[0]?.textContent || ''), items = new Map(tags(opf, 'item').map(i => [i.getAttribute('id'), i]));
  const text = []; for (const r of tags(opf, 'itemref')) { const i = items.get(r.getAttribute('idref')); if (!i || r.getAttribute('linear') === 'no' || !/html/.test(i.getAttribute('media-type') || '') || /\bnav\b/.test(i.getAttribute('properties') || '')) continue; const t = await z.read(path(at, i.getAttribute('href') || '')); if (!t) continue; const q = pageOf(t); if (!q.p.length) { if (q.t) text.wait = q.t; continue; } if (text.wait) { q.t = q.t ? `${text.wait}: ${q.t}` : text.wait; text.wait = ''; } text.push({ t: q.t, p: q.p }); }
  if (!text.length) throw say('There is no text in this book, perhaps only pictures.');
  const title = one('title').slice(0, 120) || 'Without a title', author = tags(opf, 'creator').map(c => clean(c.textContent)).filter(Boolean).slice(0, 3).join(', ').slice(0, 90) || 'Unknown'; let h = 5381; for (const c of title + author + text.length + text[0].p[0]) h = (h * 33 ^ c.codePointAt(0)) >>> 0;
  const COL = [['#c9b48a', '#6b5a34', '#1d170a'], ['#9fb4c9', '#3d5670', '#0d1722'], ['#c79c90', '#7a4238', '#250e0a'], ['#a9bf9a', '#4c6a44', '#121d0e'], ['#b9a6c6', '#5b4670', '#180f22']];
  return { text: [...text], book: { id: 'own-' + h.toString(36), own: true, title, author, lang: /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(one('language')) ? one('language') : 'en', cover: COL[h % COL.length], art: '', chapters: text.map(q => [q.t, q.p.reduce((s, p) => s + p.length, 0)]) } };
}
export const ownBooks = {
  list, find: id => list.find(b => b.id === id) || null, chapter: (id, n) => tell('readonly', (_, t) => t.get(`${id}/${n}`)).then(q => { if (!q) throw new Error(`${id}/${n}: gone`); return q; }),
  async add(file) {
    if (file.size > MAX) throw say('This file is larger than 60 MB. That is too much for a telephone.'); if (typeof DecompressionStream === 'undefined') throw say('This browser is too old to open an EPUB.'); let q; try { q = await readEpub(await file.arrayBuffer()); } catch (e) { if (e.plain) throw e; console.warn('[OwnBooks]', e); throw say('This is not an EPUB, or the file is damaged.'); }
    try { await tell('readwrite', (b, t) => { b.put(q.book); q.text.forEach((c, i) => t.put(c, `${q.book.id}/${i}`)); }); } catch (e) { console.warn('[OwnBooks]', e); throw say('There is no room for it on this device.'); }
    const i = list.findIndex(b => b.id === q.book.id); if (i < 0) list.push(q.book); else list[i] = q.book; try { await navigator.storage?.persist?.(); } catch { /* the browser decides */ } return q.book;
  },
  async drop(id) { const b = this.find(id); if (!b) return; await tell('readwrite', (s, t) => { s.delete(id); b.chapters.forEach((_, i) => t.delete(`${id}/${i}`)); }); list.splice(list.indexOf(b), 1); },
  ready: typeof indexedDB === 'undefined' ? Promise.resolve() : tell('readonly', b => b.getAll()).then(q => { list.push(...(q || [])); }).catch(e => console.warn('[OwnBooks]', e)),
};
