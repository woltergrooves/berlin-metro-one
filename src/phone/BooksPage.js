// Berlin Life — phone/BooksPage: the app Books, your e-reader (docs/BOOKS.md): what you have, how far you are, and where every text comes from. Reading itself is ui/Reader.js.
// The covers: ui/covers.js.
import { screens, esc, back, btn, pocket } from './ui.js';
import { book } from '../data/books.js';
import { books } from '../state/Books.js';
import { cover } from '../ui/covers.js';
import { Reader } from '../ui/Reader.js';
import { clock } from '../state/Clock.js';

const far = b => { const p = books.at(b.id), n = Math.round(p[3] * 100), d = books.done(b.id); return p[0] || p[1] || p[2] ? `${n}% read${d ? ' · finished before' : ''}` : d ? 'Finished' : `About ${Math.max(1, Math.round(b.chapters.reduce((s, q) => s + q[1], 0) / 1150))} minutes`; };
/** Where it comes from, and when it has to be back. */
const whose = b => { const h = books.how(b.id); if (!h) return ''; if (h.due === null) return h.from === 'box' ? 'Yours. Found in the street' : 'Yours'; const d = h.due - clock.dayNumber; return `<span${d < 0 ? ' style="color:#ff8a75"' : ''}>Library at the Luisenbad · ${d > 1 ? `back in ${d} days` : d === 1 ? 'back tomorrow' : d ? `${-d} ${d === -1 ? 'day' : 'days'} late` : 'back today'}</span>`; };
const begun = b => books.at(b.id).slice(0, 3).some(Boolean);
const CSS = `.ph .bk0{display:block;flex:none;border-radius:4px;filter:drop-shadow(0 5px 10px #0009)}.ph .top{display:flex;gap:16px;align-items:center;width:100%;margin:2px 0 14px;padding:16px;border-radius:18px;background:#1c1c1e}.ph .top b{display:block;font-size:19px;line-height:1.2;margin-bottom:3px}.ph .top small{display:block}.ph .pr{height:4px;margin-top:10px;border-radius:2px;background:#38383a;overflow:hidden}.ph .pr i{display:block;height:100%;background:#e0a45c}.ph .one{display:flex;justify-content:center;margin:8px 0 14px}.ph .sr{color:#a0a0a8;font-size:13px}.ph .sr a{color:#6cb2ff;overflow-wrap:anywhere}`;
const card = b => `<button class="top" data-do="go" data-to="one" data-x="${b.id}">${cover(b, 74)}<span style="flex:1;min-width:0"><b lang="${b.lang}">${esc(b.title)}</b><small>${esc(b.author)}</small><small>${far(b)}</small>${whose(b) ? `<small>${whose(b)}</small>` : ''}<span class="pr" style="display:block"><i style="width:${books.at(b.id)[3] * 100}%"></i></span></span></button>`;

export function page(el) {
  const a = screens(el, {
    home: () => books.list().map(card).join('') + '<p class="sr" style="margin:4px 6px 16px">More of them stand in the library at the Luisenbad in Gesundbrunnen (Mon to Sat) and in old telephone boxes all over the city. What you take there you can read here.</p>',
    one: (q, id) => { const b = book(id), r = b.rights; return `${back('Books')}<div class="one">${cover(b, 132)}</div><h3 style="text-align:center;margin-bottom:2px" lang="${b.lang}">${esc(b.title)}</h3><p style="text-align:center"><small>${esc(b.author)} (${esc(b.life)})<br>${esc(b.where)}<br>${far(b)}${whose(b) ? `<br>${whose(b)}` : ''}</small></p>${btn('read', id, begun(b) ? 'Go on reading' : 'Read')}<div class="cd" style="margin-top:14px">${esc(b.say)}</div><h4>Where the text comes from</h4><p class="sr">${esc(r.text)}. ${esc(r.source)}: <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace('https://', ''))}</a><br>${esc(r.free)}</p>`; },
  });
  a.css = CSS; a.on = { read: (_, id) => { pocket(); Reader.open(id); } }; a.draw();
}
