// Berlin Life — phone/BooksPage: the app Books, your e-reader (docs/BOOKS.md): what you have, how far you are, and where every text comes from. Reading itself is ui/Reader.js.
// The covers are our own, drawn from two colours and a small picture (ART); never the cover of a real edition.
import { screens, esc, back, btn, pocket } from './ui.js';
import { book } from '../data/books.js';
import { books } from '../state/Books.js';
import { Reader } from '../ui/Reader.js';

const ART = {
  street: '<path d="M8 138L48 84h6l40 54z" opacity=".35"/><path d="M8 84V62h12v-6h9v12h8v8h7v8zM94 84V58H83v8h-9v5h-8v7h-7v6z"/><path d="M20 130V104M31 117V98M39 106V93M82 130V104M71 117V98M63 106V93" stroke-width="1.6"/><g fill="#ffe9a8" stroke="none"><circle cx="20" cy="102" r="3.2"/><circle cx="31" cy="96" r="2.4"/><circle cx="39" cy="91.500" r="1.700"/><circle cx="82" cy="102" r="3.2"/><circle cx="71" cy="96" r="2.4"/><circle cx="63" cy="91.500" r="1.700"/></g>',   // a street that is wider and straighter than any other, with its lamps
};
const cover = (b, w) => { const [a, z, ink] = b.cover, L = b.title.split(' '), T = L.reduce((q, n) => { if (q.length && (q.at(-1) + ' ' + n).length <= 13) q[q.length - 1] += ' ' + n; else q.push(n); return q; }, []); return `<svg class="bk0" style="width:${w}px" viewBox="0 0 100 150" role="img" aria-label="${esc(b.title)}"><defs><linearGradient id="c-${b.id}-${w}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs><rect width="100" height="150" rx="3" fill="url(#c-${b.id}-${w})"/><path d="M6 0v150" stroke="#0003" stroke-width="1.5"/><g fill="${ink}" font-family="Palatino,Georgia,serif" text-anchor="middle">${T.map((t, i) => `<text x="53" y="${22 + i * 13}" font-size="12" font-weight="600">${esc(t)}</text>`).join('')}<text x="53" y="144" font-size="6.5">${esc(b.author)}</text></g><g fill="${ink}" stroke="${ink}" stroke-width="0">${ART[b.art] || ''}</g></svg>`; };
const far = b => { const p = books.at(b.id), n = Math.round(p[3] * 100), d = books.done(b.id); return p[0] || p[1] || p[2] ? `${n}% read${d ? ' · finished before' : ''}` : d ? 'Finished' : `About ${Math.max(1, Math.round(b.chapters.reduce((s, q) => s + q[1], 0) / 1150))} minutes`; };
const begun = b => books.at(b.id).slice(0, 3).some(Boolean);
const CSS = `.ph .bk0{display:block;flex:none;border-radius:4px;filter:drop-shadow(0 5px 10px #0009)}.ph .top{display:flex;gap:16px;align-items:center;width:100%;margin:2px 0 14px;padding:16px;border-radius:18px;background:#1c1c1e}.ph .top b{display:block;font-size:19px;line-height:1.2;margin-bottom:3px}.ph .top small{display:block}.ph .pr{height:4px;margin-top:10px;border-radius:2px;background:#38383a;overflow:hidden}.ph .pr i{display:block;height:100%;background:#e0a45c}.ph .one{display:flex;justify-content:center;margin:8px 0 14px}.ph .sr{color:#a0a0a8;font-size:13px}.ph .sr a{color:#6cb2ff;overflow-wrap:anywhere}`;
const card = b => `<button class="top" data-do="go" data-to="one" data-x="${b.id}">${cover(b, 74)}<span style="flex:1;min-width:0"><b lang="${b.lang}">${esc(b.title)}</b><small>${esc(b.author)}</small><small>${far(b)}</small><span class="pr" style="display:block"><i style="width:${books.at(b.id)[3] * 100}%"></i></span></span></button>`;

export function page(el) {
  const a = screens(el, {
    home: () => books.list().map(card).join(''),
    one: (q, id) => { const b = book(id), r = b.rights; return `${back('Books')}<div class="one">${cover(b, 132)}</div><h3 style="text-align:center;margin-bottom:2px" lang="${b.lang}">${esc(b.title)}</h3><p style="text-align:center"><small>${esc(b.author)} (${esc(b.life)})<br>${esc(b.where)}<br>${far(b)}</small></p>${btn('read', id, begun(b) ? 'Go on reading' : 'Read')}<div class="cd" style="margin-top:14px">${esc(b.say)}</div><h4>Where the text comes from</h4><p class="sr">${esc(r.text)}. ${esc(r.source)}: <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace('https://', ''))}</a><br>${esc(r.free)}</p>`; },
  });
  a.css = CSS; a.on = { read: (_, id) => { pocket(); Reader.open(id); } }; a.draw();
}
