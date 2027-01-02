// Berlin Life — MapIcons (24 Dec 2026): the pictograms of the map (CityMap.js). No emoji on the map: every icon is drawn here, white on a disc in the colour of its group.
//   draw(g, name, r, colour)   on a canvas, around (0, 0); r = radius of the disc in pixels
//   svg(name, size, colour)    the same picture as text for a button or a list
// A new icon = one line in GLYPH: 24 × 24, f = filled, s = drawn with a line of 2 (w = another width), d = dots [x, y, r]. A new kind of shop = one line in SHOP.
const GLYPH = {
  bed: { s: 'M3.500 6v13M3.500 15.500h17M20.500 19v-5a3 3 0 0 0-3-3h-7v4.500', d: [[7, 11.700, 2]] },
  home: { f: 'M12 4 3.5 11.5H6V20h4.5v-5h3v5H18v-8.5h2.5z' },
  parcel: { s: 'M4.5 8 12 4.5 19.5 8v8.5L12 20l-7.5-3.5zM4.5 8 12 11.5 19.5 8M12 11.5V20' },
  fuel: { f: 'M4.5 20V5.5A1.5 1.5 0 0 1 6 4h6a1.5 1.5 0 0 1 1.5 1.5V20zM6.5 6v4h5V6z', s: 'M13.5 12.5H15a1.5 1.5 0 0 1 1.5 1.5v2.7a1.5 1.5 0 0 0 3 0V9.5L16.5 6.5' },
  car: { f: 'M6.2 5.5h11.6l2 5.5a2 2 0 0 1 1 1.7V18h-2v1.8h-2.6V18H7.8v1.8H5.2V18h-2v-5.3a2 2 0 0 1 1-1.7zM7.7 7.3 6.5 10.8h11L16.3 7.3zM6 13.2V15h2.6v-1.8zM15.4 13.2V15H18v-1.8z' },
  cutlery: { s: 'M8 4v16M5.3 4v4.2a2.7 2.7 0 0 0 5.4 0V4M16.5 20V4c-2 1-3 3.5-3 6.5v2.5h3' },
  cup: { s: 'M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h1.4a2.2 2.2 0 0 1 0 4.4H16M8.5 3.8v2.4M12.5 3.8v2.4' },
  bread: { s: 'M5 10.3a3.8 3.8 0 0 1 3.4-3.8h7.2A3.8 3.8 0 0 1 19 10.3c0 1-.5 1.8-1.3 2.3V18H6.3v-5.4C5.5 12.1 5 11.3 5 10.3zM10 10.5v3.5M14 10.5v3.5' },
  kebab: { s: 'M12 2.8v18.4', f: 'M6.5 5.5h11l-1 3.3h-9zM7.7 10h8.6l-1 3.3H8.7zM9 14.5h6l-1 3.3h-4z' },
  bottle: { f: 'M10 3h4v4.2c0 1.2 2.2 2 2.2 4.4V20a1 1 0 0 1-1 1H8.8a1 1 0 0 1-1-1v-8.4C7.8 9.2 10 8.4 10 7.2z' },
  cart: { s: 'M3.5 5h2.3l2 9.5h9.2l1.8-6.8H6.6', d: [[9, 18.5, 1.5], [16, 18.5, 1.5]] },
  beer: { s: 'M6.5 6.5H15v13H6.5zM15 9.3h1.7a1.7 1.7 0 0 1 1.7 1.7v3.6a1.7 1.7 0 0 1-1.7 1.7H15M9.4 10v6M12.2 10v6' },
  note: { s: 'M9.3 17.3V6l9-2v11.3', d: [[7, 17.5, 2.5], [16, 15.5, 2.5]] },
  shirt: { f: 'M8.5 4 3.5 7l2 4 2-1v10h9V10l2 1 2-4-5-3a3.5 3.5 0 0 1-7 0z' },
  bag: { s: 'M5.5 8.5h13l1 11h-15zM8.8 11V7.2a3.2 3.2 0 0 1 6.4 0V11' },
  book: { s: 'M12 7c-2-1.6-4.6-2-7.5-2v13c2.9 0 5.5.4 7.5 2 2-1.6 4.6-2 7.5-2V5c-2.9 0-5.5.4-7.5 2zM12 7v13' },
  stall: { f: 'M4 4.5h16l1 5.5a2.2 2.2 0 0 1-4.3 0 2.3 2.3 0 0 1-4.7 0 2.3 2.3 0 0 1-4.7 0A2.2 2.2 0 0 1 3 10z', s: 'M5.5 13.5v6h13v-6' },
  columns: { f: 'M12 3.5 3.5 8v1.8h17V8zM5.5 11.3h2.4v6H5.5zM10.8 11.3h2.4v6h-2.4zM16.1 11.3h2.4v6h-2.4zM3.5 18.6h17v2h-17z' },
  star: { f: 'M12 2.8 14.8 9l6.7.7-5 4.5 1.4 6.6L12 17.4l-5.9 3.4 1.4-6.6-5-4.5L9.2 9z' },
  camera: { s: 'M4 8h3.3L9 5.5h6L16.7 8H20v11H4z', d: [[12, 13.3, 3]] },
  spray: { s: 'M7.5 10.5h6.5V20H7.5zM9.3 10.5V7h3v3.5', d: [[16.3, 6.5, 1.1], [19.3, 4.8, 1.1], [19.3, 8.2, 1.1]] },
  yard: { s: 'M5.5 20v-9a6.5 6.5 0 0 1 13 0v9M3.5 20h17M12 5v15' },
  eye: { s: 'M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z', d: [[12, 12, 2.7]] },
  person: { f: 'M4.5 20c0-4.2 3.2-7 7.5-7s7.5 2.8 7.5 7z', d: [[12, 7.8, 3.8]] },
  wrench: { f: 'M20 7.5a5 5 0 0 1-6.6 4.7L7 18.9a2.3 2.3 0 0 1-3.2-3.2l6.7-6.4A5 5 0 0 1 16.6 3l-2.9 2.9 2.8 2.8 3-2.9c.3.5.5 1.1.5 1.7z' },
  flag: { s: 'M5.5 3.5v17M5.5 4.5H20V15H5.5', w: 1.7, f: 'M9 4.5h3.7V8H9zM16.3 4.5H20V8h-3.7zM5.5 8H9v3.5H5.5zM12.7 8h3.6v3.5h-3.6zM9 11.5h3.7V15H9zM16.3 11.5H20V15h-3.7z' },
  ramp: { f: 'M3 20h17.5V9.5C14 10 11 17.5 3 18z', s: 'M7.5 11 14 5M9.8 4.8h4.4v4.4' },
  walk: { s: 'M12.7 8.5 11.5 14l3 2.5 1 4.2M11.5 14 10 17.5l-2.7 3M12.7 8.5 9 10.5l-.5 3.2M12.7 8.5l2.3 3 2.7 1', d: [[13.5, 4.3, 2]] },
  bike: { s: 'M6.3 15.5 9.7 8.5h5.8l2.2 7M9.7 8.5l3.1 7H6.3M12.8 15.5l2.7-7M8.2 8.5h3M15.5 8.5 14.7 6H17M2.7 15.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0M14.1 15.5a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0', w: 1.6 },
  scooter: { s: 'M7.5 18h7L12.8 5H9.5', d: [[5.3, 18, 2.3], [17.3, 18, 2.3]] },
  train: { s: 'M6.5 4h11A1.5 1.5 0 0 1 19 5.5V16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5.5A1.5 1.5 0 0 1 6.5 4zM5 11h14M8.5 18l-2 3M15.5 18l2 3', d: [[8.5, 14.4, 1.2], [15.5, 14.4, 1.2]] },
  stairs: { s: 'M4.5 18.5H9V14h4.5V9.5H18V5h2.5', w: 2.8 },
  tree: { f: 'M10.8 14h2.4v6.5h-2.4z', d: [[12, 9, 6]] },
  water: { s: 'M3 9.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0' },
  road: { s: 'M8 4 5 20M16 4l3 16M12 4.5V7M12 11v2.5M12 17.5V20' },
  blocks: { s: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z' },
  plane: { f: 'M2.5 11.5 21.5 3l-6.3 18-3.7-7.5zM12.3 12.8 17.5 7l-7 4.7z' },
  text: { s: 'M5 7V5h14v2M12 5v14.5M9.5 19.5h5' },
  dice: { s: 'M6.5 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z', d: [[8.6, 8.6, 1.5], [15.4, 8.6, 1.5], [12, 12, 1.5], [8.6, 15.4, 1.5], [15.4, 15.4, 1.5]] },
  ball: { s: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M12 4.2V8M19.6 10l-4 1M16.7 18.4l-2.3-3.2M7.3 18.4l2.3-3.2M4.4 10l4 1', w: 1.6, f: 'M12 8l3.7 2.8-1.4 4.4H9.7l-1.4-4.4z' },
  boat: { f: 'M2.8 14.5h18.4L18.5 20h-13zM12.8 3.5l6 9h-6zM11 6v6.5H6z' },
  paw: { d: [[12, 16, 4.3], [5.9, 11.8, 2.1], [9.7, 7.2, 2.3], [14.3, 7.2, 2.3], [18.1, 11.8, 2.1]] },
  ticket: { s: 'M3.5 7.5h17v2.7a1.9 1.9 0 0 0 0 3.6v2.7h-17v-2.7a1.9 1.9 0 0 0 0-3.6zM14.5 9.5v5' },
  lamp: { f: 'M8 3.5h8l1.5 7h-11zM11 13h2v5.5h3v2H8v-2h3z' },
  spade: { f: 'M10.9 3h2.2v9.5h4.4c0 5-2 7.4-5.5 9-3.5-1.6-5.5-4-5.5-9h4.4zM8.5 2.5h7v2h-7z' },
  swim: { s: 'M3 15.5c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0M6 12l5-4 4 4.5', d: [[17.3, 8.3, 2.1]] },
  kite: { f: 'M12 2.5 18.5 9 12 17 5.5 9z', s: 'M12 17c-2 1.5 2 2.5 0 4.5', w: 1.6 },
  wheel: { s: 'M4 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0M4 11h16M12 3v16M6.4 5.4l11.2 11.2M17.6 5.4 6.4 16.6M8.5 21.5 12 11l3.5 10.5', w: 1.5 },
  cable: { s: 'M3 7.5 21 3.5M12 5.5V10M6 10h12v9H6zM6 14.5h12', w: 1.8 },
  skate: { f: 'M7 3.5h5V9c2 1.7 6.5 1.6 7 5.5H7z', s: 'M4.5 18.8h13.5c1.4 0 2-.7 2-1.6M9 14.5v4M16 14.5v4', w: 1.7 },
  moon: { f: 'M14.5 3.5a9 9 0 1 0 6 13.2A7.6 7.6 0 0 1 14.5 3.5z' },
  photo: { s: 'M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17', d: [[15.3, 9, 1.5]] },
};
/** One colour for each group: you see at once what kind of thing it is. */
export const TONE = { food: '#e0702c', night: '#a8418f', shops: '#1f8a99', sights: '#e09a00', people: '#2b9a62', work: '#16191d', fun: '#0b83c9', homes: '#8a5a2b', car: '#47637d', finds: '#7c4dbd', yours: '#f0c419', closed: '#9ba1a8' };
/** Shops and so on (kinds of Places.js): group and icon. What is not in the list does not come on the map. near = also on the small map. */
export const SHOP = { spati: ['food', 'bottle', 1], super: ['food', 'cart', 1], bakery: ['food', 'bread', 1], cafe: ['food', 'cup', 1], imbiss: ['food', 'kebab', 1], restaurant: ['food', 'cutlery'], bar: ['night', 'beer', 1], club: ['night', 'note', 1], mall: ['shops', 'bag'], clothes: ['shops', 'shirt', 1], books: ['shops', 'book'], market: ['shops', 'stall', 1], fair: ['shops', 'stall', 1], culture: ['sights', 'columns'], sight: ['sights', 'camera'] };

const P = new Map(), path = d => { let p = P.get(d); if (!p) P.set(d, p = new Path2D(d)); return p; }, ink = c => (c === TONE.yours ? '#16191d' : c === '#fff' ? TONE.sights : '#fff'), done = new Map();
/** Only the picture, in a square of `size` pixels around (0, 0). */
export function glyph(g, name, size, colour) {
  const q = GLYPH[name] || GLYPH.eye, k = size / 24; g.save(); g.scale(k, k); g.translate(-12, -12); g.fillStyle = g.strokeStyle = colour; g.lineWidth = q.w || 2; g.lineCap = g.lineJoin = 'round';
  if (q.f) g.fill(path(q.f), 'evenodd'); if (q.s) g.stroke(path(q.s)); for (const [x, y, r] of q.d || []) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
}
/** A disc with a white rim and the picture in it. Kept as a small image: the map asks for the same ones every frame. */
export function draw(g, name, r, colour) {
  const R = Math.max(3, Math.round(r * 2) / 2), key = `${name}|${colour}|${R}`; let c = done.get(key); if (!c) {
    const n = Math.ceil(R * 2.9); c = document.createElement('canvas'); c.width = c.height = n; const h = c.getContext('2d'); h.translate(n / 2, n / 2); h.shadowColor = 'rgba(0,0,0,.35)'; h.shadowBlur = R * 0.3; h.shadowOffsetY = R * 0.08; h.fillStyle = '#fff'; h.beginPath(); h.arc(0, 0, R * 1.16, 0, 7); h.fill();
    h.shadowColor = 'transparent'; h.fillStyle = colour; h.beginPath(); h.arc(0, 0, R, 0, 7); h.fill(); if (colour === '#fff') { h.lineWidth = R * 0.18; h.strokeStyle = TONE.sights; h.stroke(); } glyph(h, name, R * 1.42, ink(colour)); if (done.size > 240) done.clear(); done.set(key, c);
  } g.drawImage(c, -c.width / 2, -c.height / 2);
}
/** Where you are going, or the point you tapped: a pin that stands with its tip on (0, 0). */
export function pin(g, r, colour) { g.save(); g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 0.3, -r * 0.75, -r, -r * 1.1, -r, -r * 1.75); g.arc(0, -r * 1.75, r, Math.PI, 0); g.bezierCurveTo(r, -r * 1.1, r * 0.3, -r * 0.75, 0, 0); g.closePath(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.42; g.stroke(); g.fillStyle = colour; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -r * 1.75, r * 0.38, 0, 7); g.fill(); g.restore(); }
/** The sign of a tram or bus stop in Germany: green H on yellow. */
export function stop(g, r) { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 1.16, 0, 7); g.fill(); g.fillStyle = '#17803f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#f6d022'; g.beginPath(); g.arc(0, 0, r * 0.8, 0, 7); g.fill(); g.fillStyle = '#17803f'; g.font = `900 ${r * 1.15}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 0, r * 0.07); }
export function svg(name, size = 20, colour = 'currentColor') {
  const q = GLYPH[name] || GLYPH.eye; return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" style="flex:none;display:block">${q.f ? `<path d="${q.f}" fill="${colour}" fill-rule="evenodd"/>` : ''}${q.s ? `<path d="${q.s}" fill="none" stroke="${colour}" stroke-width="${q.w || 2}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${(q.d || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`).join('')}</svg>`;
}
export const NAMES = Object.keys(GLYPH);
