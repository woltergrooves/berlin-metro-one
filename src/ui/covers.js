// Berlin Life — ui/covers: the covers of the real books (docs/BOOKS.md). Our own, drawn from two colours and a small picture; never the cover of a real edition.
//   cover(b, w)   as SVG for the telephone       coverMap(kit, b)   the same on a texture, for a book that stands in a room       spine(kit, b)   its back
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const L = 'stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"', P = (d, x = L) => `<path d="${d}" ${x}/>`, F = d => `<path d="${d}"/>`, C = (x, y, r, k = '') => `<circle cx="${x}" cy="${y}" r="${r}" ${k}/>`;
const ART = {
  street: '<path d="M8 138L48 84h6l40 54z" opacity=".35"/><path d="M8 84V62h12v-6h9v12h8v8h7v8zM94 84V58H83v8h-9v5h-8v7h-7v6z"/><path d="M20 130V104M31 117V98M39 106V93M82 130V104M71 117V98M63 106V93" stroke-width="1.6"/><g fill="#ffe9a8" stroke="none"><circle cx="20" cy="102" r="3.2"/><circle cx="31" cy="96" r="2.4"/><circle cx="39" cy="91.500" r="1.700"/><circle cx="82" cy="102" r="3.2"/><circle cx="71" cy="96" r="2.4"/><circle cx="63" cy="91.500" r="1.700"/></g>',   // a street that is wider and straighter than any other, with its lamps
  words: P('M14 84h72M14 96h72M14 108h72M14 120h46') + F('M66 114l14 6-14 6z'),   // a sentence whose verb comes at the very end
  bike: C(28, 116, 15, L) + C(74, 116, 15, L) + P('M28 116l14-26h22l10 26M42 90l10 26h-24M52 116l12-26M38 86h9M62 82h9'),
  letter: P('M18 82h66v44H18zM18 82l33 26 33-26M18 126l24-24M84 126l-24-24'),
  coat: F('M40 74h22l16 12 6 44H18l6-44z') + '<path d="M51 78v52M40 74l11 14 11-14" stroke="#fff6" stroke-width="2" fill="none"/>' + F('M34 70c0-12 34-12 34 0z') + F('M24 68h54v4H24z'),
  crown: F('M20 120l-5-36 19 14 17-24 17 24 19-14-5 36z') + F('M20 124h62v7H20z'),
  tower: F('M46 78h10v52H46z') + F('M40 92h22v5H40z') + C(51, 72, 7) + P('M51 65V56') + F('M10 118h26v12H10zM66 112h26v18H66z'),
  ring: C(50, 110, 20, L.replace('2.4', '5')) + F('M42 88l8-11 8 11-8 6z'),
  wave: P('M8 100c12-14 22-14 32 0s22 14 32 0 16-12 20-8M8 114c12-14 22-14 32 0s22 14 32 0 16-12 20-8M8 128c12-14 22-14 32 0s22 14 32 0 16-12 20-8') + C(66, 76, 7),
  horse: F('M30 130c2-22-2-34 8-46l-4-10 10 5c14-2 26 8 32 22l-6 8-16-7c2 10 8 16 8 28z') + '<circle cx="52" cy="92" r="1.800" fill="#fff"/>',
  eye: P('M12 106c20-26 58-26 78 0-20 26-58 26-78 0z') + C(51, 106, 12) + '<circle cx="55" cy="102" r="3.500" fill="#fff"/>',
  shadow: F('M34 78a6 6 0 1 1 12 0 6 6 0 0 1-12 0zM34 88h12l3 22h-4l-1 20h-8l-1-20h-4z') + '<path d="M46 130l40-4-34 8z" opacity=".12"/>',   // somebody whose shadow is hardly there
  wood: F('M22 128V108H10l14-34 14 34H28v20zM50 128V102H34l18-42 18 42H56v26zM80 128V110H70l12-30 12 30H86v18z'),
  mill: F('M40 130l5-38h14l5 38z') + P('M52 90L30 68M52 90l22-22M52 90l-22 22M52 90l22 22', L.replace('2.4', '4')),
  flute: P('M14 124L88 82', L.replace('2.4', '6')) + '<g fill="#fff8">' + C(40, 109, 1.8) + C(49, 104, 1.8) + C(58, 99, 1.8) + '</g>' + F('M70 118a5 4 0 1 1-3-4V98l12-4v5l-9 3z'),
  child: C(51, 82, 8) + F('M43 92h16l6 24H37z') + P('M46 116v14M56 116v14M40 98l-14 10M62 98l14-8') + P('M76 90c6-12 14-14 14-22') + C(88, 64, 6),   // with a balloon
  house: F('M16 80h70v50H16z') + '<g fill="#ffe9a8">' + [0, 1, 2, 3].flatMap(i => [0, 1, 2].map(j => ((i * 3 + j * 5) % 4 ? `<rect x="${22 + i * 17}" y="${86 + j * 15}" width="8" height="10" opacity="${(i + j) % 3 ? 0.25 : 1}"/>` : ''))).join('') + '</g>',
  beaver: F('M22 118c0-24 40-30 52-10l14 6c6 4 2 12-4 12H30c-6 0-8-4-8-8z') + F('M20 118c-10-2-14 4-12 12 8 2 16 0 18-6z') + '<circle cx="78" cy="112" r="1.800" fill="#fff"/>',
  stove: F('M34 70h34v60H34z') + '<path d="M40 100h22v12H40z" fill="#ffb45e"/>' + P('M34 82h34M34 94h34M34 118h34', 'stroke="#fff4" stroke-width="1.5"') + F('M30 66h42v5H30z'),
  note: F('M62 70v42a11 9 0 1 1-6-8V80l-22 6v34a11 9 0 1 1-6-8V78z'),
};
const lines = (t, n) => t.split(' ').reduce((q, w) => { if (q.length && (q.at(-1) + ' ' + w).length <= n) q[q.length - 1] += ' ' + w; else q.push(w); return q; }, []);
export const cover = (b, w) => { const [a, z, ink] = b.cover, T = lines(b.title, 13); return `<svg xmlns="http://www.w3.org/2000/svg" class="bk0" width="${w}" height="${w * 1.5}" style="width:${w}px" viewBox="0 0 100 150" role="img" aria-label="${esc(b.title)}"><defs><linearGradient id="c-${b.id}-${w}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${z}"/></linearGradient></defs><rect width="100" height="150" rx="3" fill="url(#c-${b.id}-${w})"/><path d="M6 0v150" stroke="#0003" stroke-width="1.5"/><g fill="${ink}" font-family="Palatino,Georgia,serif" text-anchor="middle">${T.map((t, i) => `<text x="53" y="${20 + i * 12}" font-size="${T.length > 3 ? 10.5 : 12}" font-weight="600">${esc(t)}</text>`).join('')}<text x="53" y="144" font-size="${b.author.length > 24 ? 5.4 : 6.5}">${esc(b.author)}</text></g><g fill="${ink}" stroke="${ink}" stroke-width="0">${ART[b.art] || ''}</g></svg>`; };
/** Colour and title at once, the picture as soon as the browser has drawn it. */
export function coverMap(k, b) {
  const t = k.tex(200, 300, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, b.cover[0]); g.addColorStop(1, b.cover[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = b.cover[2]; x.textAlign = 'center'; x.font = '600 23px Georgia, serif'; lines(b.title, 13).forEach((q, i) => x.fillText(q, w / 2 + 4, 40 + i * 25)); x.font = '13px Georgia, serif'; x.fillText(b.author, w / 2 + 4, 288, w - 16); });
  const c = t.image?.getContext?.('2d'); if (c && globalThis.Image) { const i = new Image(); i.onload = () => { c.drawImage(i, 0, 0, 200, 300); t.needsUpdate = true; }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cover(b, 200)); } return t;
}
export const spine = (k, b) => k.tex(48, 300, (x, w, h) => { x.fillStyle = b.cover[1]; x.fillRect(0, 0, w, h); x.fillStyle = b.cover[0]; x.fillRect(0, 16, w, 4); x.fillRect(0, h - 20, w, 4); x.save(); x.translate(w / 2 + 7, h / 2); x.rotate(-Math.PI / 2); x.fillStyle = b.cover[0]; x.textAlign = 'center'; let s = 23; do { x.font = `600 ${s}px Georgia, serif`; s--; } while (x.measureText(b.title).width > h - 52 && s > 10); x.fillText(b.title, 0, 0); x.restore(); });
