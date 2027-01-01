// Berlin Life — phone/BooksPage: the app Books, your e-reader (docs/BOOKS.md): what you have, how far you are, and where every text comes from. Reading itself is ui/Reader.js.
// The covers: ui/covers.js.
import { screens, esc, back, btn, pocket } from './ui.js';
import { book, books } from '../state/Books.js';
import { ownBooks } from '../state/OwnBooks.js';
import { cover } from '../ui/covers.js';
import { Reader } from '../ui/Reader.js';
import { clock } from '../state/Clock.js';

const far = b => { const p = books.at(b.id), n = Math.round(p[3] * 100), d = books.done(b.id); return p[0] || p[1] || p[2] ? `${n}% read${d ? ' · finished before' : ''}` : d ? 'Finished' : `About ${Math.max(1, Math.round(b.chapters.reduce((s, q) => s + q[1], 0) / 1150))} minutes`; };
/** Where it comes from, and when it has to be back. */
const whose = b => { if (b.own) return 'Your own file'; const h = books.how(b.id); if (!h) return ''; if (h.due === null) return h.from === 'box' ? 'Yours. Found in the street' : 'Yours'; const d = h.due - clock.dayNumber; return `<span${d < 0 ? ' style="color:#ff8a75"' : ''}>Library at the Luisenbad · ${d > 1 ? `back in ${d} days` : d === 1 ? 'back tomorrow' : d ? `${-d} ${d === -1 ? 'day' : 'days'} late` : 'back today'}</span>`; };
const begun = b => books.at(b.id).slice(0, 3).some(Boolean);
const CSS = `.ph .bk0{display:block;flex:none;border-radius:4px;filter:drop-shadow(0 5px 10px #0009)}.ph .top{display:flex;gap:16px;align-items:center;width:100%;margin:2px 0 14px;padding:16px;border-radius:18px;background:#1c1c1e}.ph .top b{display:block;font-size:19px;line-height:1.2;margin-bottom:3px}.ph .top small{display:block}.ph .pr{height:4px;margin-top:10px;border-radius:2px;background:#38383a;overflow:hidden}.ph .pr i{display:block;height:100%;background:#e0a45c}.ph .one{display:flex;justify-content:center;margin:8px 0 14px}.ph .sr{color:#a0a0a8;font-size:13px}.ph .sr a{color:#6cb2ff;overflow-wrap:anywhere}`;
const card = b => `<button class="top" data-do="go" data-to="one" data-x="${b.id}">${cover(b, 74)}<span style="flex:1;min-width:0"><b lang="${b.lang}">${esc(b.title)}</b><small>${esc(b.author)}</small><small>${far(b)}</small>${whose(b) ? `<small>${whose(b)}</small>` : ''}<span class="pr" style="display:block"><i style="width:${books.at(b.id)[3] * 100}%"></i></span></span></button>`;

const mine = (b, sure) => `<h4>Your own file</h4><p class="sr">${b.chapters.length} ${b.chapters.length === 1 ? 'chapter' : 'chapters'}, on this device only. It was never sent anywhere.</p>${sure ? `${btn('drop', b.id, 'Yes, take it off this device', 'r')}${btn('keep', b.id, 'No, keep it', 'q')}` : btn('ask', b.id, 'Take it off this device', 'q')}`;
let told = '', busy = false, sure = '';

export function page(el) {
  const a = screens(el, {
    home: () => books.list().map(card).join('') + '<p class="sr" style="margin:4px 6px 16px">More of them stand in the library at the Luisenbad in Gesundbrunnen (Mon to Sat) and in old telephone boxes all over the city. What you take there you can read here.</p>' + `<h4>Your own books</h4>${btn('pick', '', busy ? 'Opening the book …' : 'Add an EPUB from this device', 'q')}<p class="sr" role="status" style="margin:10px 6px 16px">${esc(told || 'Only files without a copy lock. The book stays on this device. Safari may clear it when you have not played for a while, so keep the file.')}</p>`,
    one: (q, id) => { const b = book(id), r = b?.rights; if (!b) return back('Books'); return `${back('Books')}<div class="one">${cover(b, 132)}</div><h3 style="text-align:center;margin-bottom:2px" lang="${b.lang}">${esc(b.title)}</h3><p style="text-align:center"><small>${esc(b.author)}${b.own ? '' : ` (${esc(b.life)})<br>${esc(b.where)}`}<br>${far(b)}${whose(b) ? `<br>${whose(b)}` : ''}</small></p>${btn('read', id, begun(b) ? 'Go on reading' : 'Read')}${b.own ? mine(b, sure === b.id) : `<div class="cd" style="margin-top:14px">${esc(b.say)}</div><h4>Where the text comes from</h4><p class="sr">${esc(r.text)}. ${esc(r.source)}: <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace('https://', ''))}</a><br>${esc(r.free)}</p>`}`; },
  });
  a.css = CSS; a.on = { read: (_, id) => { pocket(); Reader.open(id); }, ask: (_, id) => { sure = id; a.again(); }, keep: () => { sure = ''; a.again(); },
    drop: async (_, id) => { sure = ''; try { await ownBooks.drop(id); told = ''; } catch (e) { console.warn('[Books]', e); told = 'That did not work. Try it once more.'; } if (a.alive) a.back(); },
    pick: () => { if (busy) return; const i = document.createElement('input'); i.type = 'file'; i.accept = '.epub,application/epub+zip'; i.onchange = async () => { const f = i.files[0]; if (!f) return; busy = true; a.again(); try { told = `“${(await ownBooks.add(f)).title}” is on your e-reader.`; } catch (e) { told = e.message; } busy = false; if (a.alive) a.again(); }; i.click(); } }; a.draw(); void ownBooks.ready.then(() => { if (a.alive && ownBooks.list.length) a.again(); });
}
