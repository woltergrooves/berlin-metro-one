// Berlin Life — muellerstrasse/houses: how every house of Müllerstraße looks, from one end to the other. The line above a house says what is known for certain, then what the aerial photos of 2025 show. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 121 (R) · 5 storeys, 19/23 m · block: 1941-1950 · seen 2025: cream plaster, red tiles
  m121: { body: 'fifties', col: '#e9dfc6', base: 'shop', slope: '#c9503c', cornice: 0.3, sill: 1, h0: 4.2, st: 3.60, bay: 2.80 },
  // 122 (R) · 6 storeys, 20/23 m · block: 1941-1950 · seen 2025: cream, a little darker than the corner
  m122: { body: 'fifties', col: '#e4d6b4', base: 'shop', slope: '#c04a38', cornice: 0.3, sill: 1, awn: '#5a3a6c', awnIf: k => k < 1, h0: 4.2, st: 3.85, bay: 2.58 },
  // 58 (L) · 5 storeys, 18/25 m · block: 1901-1910 · monument 09030403 · seen 2025: behind scaffold cloth, so colours from the monument office (white clinker, curved gables, bays), brown tiles
  m58: { body: 'weiss', col: '#dfdcd1', line: '#c9c4b6', base: 'shop', baseCol: '#a9a294', slope: '#6d5f56', slopeSkin: 'tile', cornice: 0.35, bays: [{ u: 0.5, w: 3.4, d: 0.8, from: 0, to: 2, col: '#e4e1d7' }], gables: [{ u: 0.3, w: 9, h: 5, shape: 'round' }], balc: [{ every: 5, off: 0, w: 1, d: 1.1, from: 0, to: 3, kind: 'solid', rail: '#d3cfc2' }], h0: 4.2, st: 3.55, bay: 2.67 },
  // 122A (R) · 6 storeys, 20/24 m · block: 1941-1950 · seen 2025: grey white, red tiles
  m122a: { body: 'fifties', col: '#ddd6c6', base: 'shop', slope: '#c4503c', cornice: 0.3, aus: [[0.5, 'SPÄTI', '#24573f', '#f4eed8']], h0: 4.2, st: 3.12, bay: 2.48 },
  // 122B (R) · 6 storeys, 20/24 m · block: 1941-1950 · seen 2025: cream, red tiles
  m122b: { body: 'fifties', col: '#e8ddba', base: 'shop', slope: '#c9503c', cornice: 0.3, aus: [[0.5, 'DÖNER', '#b3202a', '#fff3c9']], h0: 4.2, st: 3.12, bay: 2.50 },
  // 122C (R) · 6 storeys, 20/23 m · block: 1941-1950 · seen 2025: cream white, bare fire wall to the south
  m122c: { body: 'fifties', col: '#e6e0d2', base: 'shop', slope: '#c04a38', cornice: 0.3, h0: 4.2, st: 3.08, bay: 2.20 },
  // 56+57+57A (L) · 4 storeys, 18/25 m · block: 1901-1910 · monument 09030304 · seen 2025: red brick, slate, dormers, a stepped gable, small spires on the corners
  m56: { body: 'stift', col: '#a65a45', line: '#c98f6f', base: null, slope: '#5c646f', slopeSkin: 'bitumen', cornice: 0.4, dorm: 6, dormCol: '#6a727c', gables: [{ u: 0.5, w: 6, h: 5.4, shape: 'step' }], yard: '#a86a54', bay: 3.17 },
  // 55A (L) · 6 storeys, 20/22 m · block: 1901-1910 · seen 2025: a plain pale grey house of the 60s between brick and stucco, flat roof
  m55a: { body: 'office', col: '#d5d8d6', base: 'shop', cornice: 0.2, roof: '#7b7d7c', frame: 'white', age: 'mid', h0: 4.2, st: 3.16, bay: 2.88 },
  // 123 (R) · 3 storeys, 13/14 m · block: 1941-1950 · Müllerhalle · seen 2025: a dark brown box over a whole block, moss on the roof, shop windows along the pavement
  m123: { body: 'dose', col: '#46403c', line: '#33302d', base: 'dose', baseCol: '#46403c', bay: 9.5, cornice: 0.25, roof: '#7a7048', at: q => (q.front ? { base: 'lobby', baseCol: '#3b3633', h0: 4.4 } : null), aus: [[0.2, 'MARKT', '#33302d', '#f2efe4'], [0.6, 'BISTRO', '#24573f', '#f4eed8']], st: 8.20 },
  // 54+55 (L) · 5 storeys, 19/23 m · block: 1901-1910 · seen 2025: cream, blunt corner, grey brown tiles
  m54: { body: 'plain', col: '#e6dcc6', line: '#efe7d6', base: 'stucco', sill: 1, slope: '#857367', slopeSkin: 'tile', cornice: 0.4, awn: '#2b2d30', awnIf: k => k > 3, at: q => (q.l > 10 && q.l < 12 ? { balc: [{ every: 3, off: 1, w: 1, d: 1, from: 0, kind: 'solid', rail: '#d8cdb6' }] } : null), aus: [[0.7, 'BAR']], h0: 4.2, st: 3.70, bay: 2.67 },
  // 126 (R) · 5 storeys, 19/25 m · block: 1971-1980 · seen 2025: white, stacks of balconies, dark red tiles, a long wing in the Kongostraße
  m126: { body: 'plain', col: '#e3e1dc', base: 'stucco', sill: 1, slope: '#8e3b36', cornice: 0.4, balc: [{ every: 3, off: 1, w: 1, d: 1.1, from: 0, kind: 'solid', rail: '#cfcdc8' }], aus: [[0.3, 'JUWELIER', '#1f3f63', '#f0e3b8']], h0: 4.2, st: 3.75, bay: 2.64 },
  // 53 (L) · 6 storeys, 20/24 m · block: 1921-1930 · seen 2025: white house of the 60s, balconies, a long black awning over the corner
  m53: { body: 'office', col: '#e0e1dd', base: 'shop', h0: 4.2, cornice: 0.2, roof: '#8a8c8b', balc: [{ every: 3, off: 1, w: 1, d: 1.1, from: 0, kind: 'solid', rail: '#d2d4d0' }], awn: '#26282b', frame: 'white', age: 'mid', aus: [[0.25, 'BANK', '#b3202a', '#f4f2ec']], st: 3.24, bay: 2.93 },
  // 126A (R) · 5 storeys, 21/21 m · block: 1971-1980 · seen 2025: white, two bays with a gable each, dark roof with blue panes
  m126a: { body: 'stucco', col: '#dcdbd6', line: '#efeee9', base: 'stucco', sill: 2, roof: '#4d5055', cornice: 0.7, gables: [{ u: 0.27, w: 4.6, h: 3.2, shape: 'tri' }, { u: 0.73, w: 4.6, h: 3.2, shape: 'tri' }], bays: [{ u: 0.27, w: 3.8, d: 0.7, from: 0, to: 3 }, { u: 0.73, w: 3.8, d: 0.7, from: 0, to: 3 }], aus: [[0.5, 'BÄCKEREI', '#7a4a22', '#fff1d6']], h0: 4.2, st: 4.28, bay: 2.56 },
  // 52 (L) · 5 storeys, 23/27 m · block: 1921-1930 · seen 2025: white, taller than its neighbours, high red roof
  m52: { body: 'stucco', col: '#e6e3da', line: '#f1efe8', base: 'stucco', sill: 2, slope: '#c04b3b', cornice: 0.6, gables: [{ u: 0.5, w: 7, h: 4.2, shape: 'round' }], balc: [{ every: 5, off: 0, w: 1, d: 1, from: 0, to: 2 }], awn: '#8c2f2a', awnIf: k => k < 2, h0: 4.2, st: 4.65, bay: 2.63 },
  // 127 (R) · 2 storeys, 12/12 m · block: 1971-1980 · seen 2025: a low food market in the gap, beige, parking deck behind
  m127: { body: 'dose', col: '#cfc8b8', base: 'shop', h0: 4.6, cornice: 0.25, roof: '#b9b3a4', aus: [[0.3, 'MARKT', '#e8c522', '#1a1a1a']], bay: 3.13 },
  // 51A (L) · 5 storeys, 16/19 m · block: 1921-1930 · seen 2025: white, low storeys, red tiles
  m51a: { body: 'plain', col: '#ece7da', base: 'stucco', h0: 3.8, sill: 1, slope: '#c65440', cornice: 0.35, doorCol: '#6f8f7a', aus: [[0.75, 'BLUMEN', '#24573f', '#f4eed8']], st: 3.10, bay: 2.60 },
  // 127A (R) · 7 storeys, 20/23 m · block: 1971-1980 · seen 2025: white concrete of the 70s in steps, loggias, flat beige roofs
  m127a: { body: 'beton', col: '#dddcd6', base: 'shop', h0: 3.4, cornice: 0.15, roof: '#a9a194', levels: [[1, 'beton']], balc: [{ every: 2, off: 1, w: 1, kind: 'loggia', rail: '#c8c6be' }], age: 'mid', st: 2.87, bay: 2.60 },
  // 51 (L) · 6 storeys, 20/20 m · block: 1921-1930 · seen 2025: two halves: pink loggias to the north, white wall to the south, blue awnings, flat roof
  m51: { body: 'office', col: '#dfe0dc', base: 'shop', h0: 4, cornice: 0.2, roof: '#5f6265', frame: 'white', age: 'mid', awn: '#2d6da3', awnIf: k => k > 1, at: q => (q.x < -3983 ? { col: '#d9bdb6', balc: [{ every: 1, off: 0, w: 1, kind: 'loggia', rail: '#e3cdc6' }] } : null), aus: [[0.4, 'FRISEUR', '#f2efe4', '#1f3f63']], st: 3.28, bay: 3.20 },
  // 128 (R) · 8 storeys, 5/27 m · block: 1971-1980 · seen 2025: the highest of the white concrete blocks, orange in the loggias
  m128: { body: 'beton', col: '#e3e2dd', base: 'shop', h0: 3.6, cornice: 0.15, roof: '#a9a194', over: 1, overBalc: [{ every: 2, off: 0, w: 1, kind: 'loggia', rail: '#d08a4a' }], balc: [{ every: 2, off: 0, w: 1, kind: 'loggia', rail: '#d08a4a' }], age: 'mid', aus: [[0.5, 'MARKT', '#1f3f63', '#f4f2ec']], st: 2.93, bay: 2.83 },
  // 50 (L) · 3 storeys, 13/15 m · block: 1921-1930 · seen 2025: small and white, red dormers in a row
  m50: { body: 'plain', col: '#ebe8e0', base: 'stucco', h0: 3.6, sill: 1, slope: '#b8483a', cornice: 0.3, dorm: 3.6, dormCol: '#b8483a', ground: 'wwdwgw', st: 3.20, bay: 2.48 },
  // 128A (R) · 7 storeys, 24/24 m · block: 1971-1980 · seen 2025: grey, a terrace with a white frame on top
  m128a: { body: 'beton', col: '#bdbcb7', base: 'shop', h0: 3.6, cornice: 0.15, over: 1, roof: '#8d8e8b', age: 'mid', balc: [{ every: 4, off: 1, w: 2, d: 1.2, kind: 'solid', rail: '#d6d5d0' }], aus: [[0.4, 'MARKT', '#24573f', '#f4eed8']], st: 3.33, bay: 3.40 },
  // 49B (L) · 5 storeys, 21/23 m · block: 1921-1930 · seen 2025: white, eight close axes, dark metal roof, a bare white fire wall towards the gate of the workshop
  m49b: { body: 'plain', col: '#edebe5', base: 'stucco', sill: 1, roof: '#6b6e70', slope: '#5c5f63', slopeSkin: 'seam', cornice: 0.4, ground: 'wwwdwwsw', h0: 4.2, st: 4.10, bay: 2.10 },
  // 129 (R) · 5 storeys, 19/22 m · block: 1971-1980 · seen 2025: white stucco, dark balconies, a curved gable, dark roof
  m129: { body: 'stucco', col: '#dddbd4', line: '#f0eee8', base: 'stucco', sill: 2, slope: '#5a5c60', slopeSkin: 'bitumen', cornice: 0.6, gables: [{ u: 0.3, w: 5.4, h: 3.6, shape: 'round' }], balc: [{ every: 3, off: 1, w: 1, d: 1.1, from: 0 }], aus: [[0.3, 'KEBAB', '#b3202a', '#fff3c9'], [0.7, 'BAR']], h0: 4.2, st: 3.75, bay: 2.56 },
  // 49 (L) · 2 storeys, 8/13 m · block: 1921-1930 · monument 09030303 · seen 2025: 1925 to 1926, house of the head of the workshop: small, white, a high red hipped roof
  m49: { body: 'plain', col: '#efece4', line: '#f4f2ec', base: null, bay: 2.3, st: 3.5, sill: 1, slope: '#c8452f', cornice: 0.35, dorm: 5, dormCol: '#c8452f', yard: '#efece4', fine: 0 },
  // 130 (R) · 5 storeys, 22/22 m · block: 1971-1980 · seen 2025: white stucco in rows, ten axes, red tiles all round, iron balconies near the corner
  m130: { body: 'stucco', col: '#e2e0da', line: '#f3f1eb', base: 'stucco', sill: 2, roof: '#8b8d8c', cornice: 0.75, eave: 19.6, slope: '#a83e35', balc: [{ every: 9, off: 0, w: 1, d: 1.1, from: 0, to: 3 }], aus: [[0.3, 'APOTHEKE', '#f4f2ec', '#b3202a'], [0.8, 'FRISEUR']], h0: 4.2, st: 4.45, bay: 2.46 },
  // ? (L) · 1 storeys, 4/4 m · block: 1921-1930 · monument 09030303 · seen 2025: the gate house of the U-Bahn workshop, low, metal roof
  mx_1: { body: 'plain', col: '#d8cfbf', base: null, slope: '#7a7f80', slopeSkin: 'seam', cornice: 0.25, fine: 0, bay: 4.30 },
  // 131 (R) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: old rose, red roof, balconies with dark rails, a gable
  m131: { body: 'plain', col: '#d2b7b2', line: '#e2cfc8', base: 'stucco', sill: 1, slope: '#8f3f38', cornice: 0.45, gables: [{ u: 0.8, w: 5.6, h: 4.2, shape: 'step' }], balc: [{ every: 4, off: 1, w: 1, d: 1.1, from: 0 }], at: q => (q.l > 11 && q.l < 12 ? { balc: [{ every: 3, off: 1, w: 1, d: 1.1 }] } : null), h0: 4.2, st: 4.25, bay: 2.40 },
  // 47A (L) · 5 storeys, 19/22 m · block: 1921-1930 · seen 2025: beige, alone beside the glass of the shopping centre, a red awning
  m47a: { body: 'plain', col: '#e2d8c3', base: 'shop', sill: 1, slope: '#9a5147', slopeSkin: 'tile', cornice: 0.3, awn: '#c0262c', dish: 0.08, aus: [[0.5, 'DÖNER', '#b3202a', '#fff3c9']], h0: 4.2, st: 3.65, bay: 2.88 },
  // 131A (R) · 5 storeys, 22/23 m · block: 1901-1910 · seen 2025: grey brown plaster, dark red tiles
  m131a: { body: 'plain', col: '#bdb3a2', line: '#cdc4b4', base: 'stucco', sill: 1, slope: '#8c4038', cornice: 0.45, gables: [{ u: 0.18, w: 4.6, h: 3.6, shape: 'round' }], bays: [{ u: 0.18, w: 3.6, d: 0.7, from: 0, to: 3 }], h0: 4.2, st: 4.40, bay: 2.57 },
  // 46 (L) · 6 storeys, 22/22 m · block: 1921-1930 · Parkgarage Schillerpark Center · seen 2025: glass between steel along the Ungarnstraße, piers of orange brick at the Müllerstraße, a parking deck on top
  m46: { body: 'werkglas', col: '#8f9896', line: '#3f4648', base: 'lobby', baseCol: '#6b5a4c', h0: 4.8, cornice: 0.3, roof: '#8d8f8e', st: 4.3, at: q => (q.x < -3835 && q.l < 13 ? { body: 'grid', col: '#b87850', base: 'shop' } : q.l > 25 && q.dir === 'W' ? { body: 'blind', col: '#a8aba7' } : null), bay: 3.08 },
  // 132 (R) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: white, a gable like half a wheel over the whole front, balconies left and right
  m132: { body: 'stucco', col: '#e4e4df', line: '#f3f3ef', base: 'stucco', sill: 1, slope: '#93413a', cornice: 0.6, gables: [{ u: 0.5, w: 10.5, h: 4.2, shape: 'round' }], balc: [{ every: 2, off: 0, w: 1, d: 1.1, from: 0, to: 3 }], aus: [[0.3, 'KÖFTE', '#7a1f1a', '#ffe9c9']], h0: 4.2, st: 3.67, bay: 3.33 },
  // 133 (R) · 5 storeys, 21/21 m · block: 1901-1910 · seen 2025: red brown clinker of the 60s, white window frames, flat roof: the odd one out
  m133: { body: 'klinker', col: '#96665a', line: '#c9bfb2', base: 'shop', cornice: 0.25, roof: '#7e807f', balc: [{ every: 5, off: 2, w: 1, d: 1.1, from: 0, kind: 'solid', rail: '#cfc6ba' }], age: 'mid', aus: [[0.6, 'SCHLÜSSEL', '#e8c522', '#1a1a1a']], h0: 4.2, st: 4.10, bay: 2.62 },
  // 133A (R) · 5 storeys, 21/23 m · block: 1901-1910 · seen 2025: off white, red tiles, a small gable
  m133a: { body: 'plain', col: '#e0ddd4', base: 'stucco', sill: 1, slope: '#b84a3b', cornice: 0.4, gables: [{ u: 0.75, w: 3.6, h: 3, shape: 'tri' }], aus: [[0.5, 'GÖZLEME', '#24573f', '#f4eed8']], h0: 4.2, st: 4.10, bay: 2.47 },
  // 133B (R) · 5 storeys, 20/23 m · block: 1901-1910 · seen 2025: sea green, a curved gable
  m133b: { body: 'plain', col: '#8fb3a0', line: '#b5cdbf', base: 'stucco', baseCol: '#a9c0b1', sill: 1, slope: '#87443c', cornice: 0.4, gables: [{ u: 0.36, w: 7, h: 4, shape: 'round' }], balc: [{ every: 6, off: 1, w: 1, d: 1, from: 0, to: 3 }], aus: [[0.7, 'HANDY', '#1f3f63', '#f4f2ec']], h0: 4.2, st: 4.03, bay: 2.47 },
  // ? (L) · 1 storeys, 6/9 m · block: ? · monument 09030399 · seen 2025: the house of the gravedigger at the gate of the St. Philippus-Apostel cemetery: low, pale, grey gabled roof
  mx_2: { body: 'plain', col: '#d9d3c6', base: null, st: 2.8, bay: 2.7, sill: 1, slope: '#726a66', slopeSkin: 'bitumen', cornice: 0.25, over: 2, fine: 0 },
  // 134 (R) · 5 storeys, 19/23 m · block: 1901-1910 · seen 2025: plum red plaster, dark roof
  m134: { body: 'plain', col: '#b98f9f', line: '#cba9b4', base: 'stucco', baseCol: '#a98593', sill: 1, slope: '#5b4a47', slopeSkin: 'tile', cornice: 0.35, ground: 'sswdss', aus: [[0.3, 'GRILL', '#b3202a', '#fff3c9'], [0.75, 'SHISHA', '#2b1f33', '#ffd76a']], h0: 4.2, st: 3.70, bay: 2.40 },
  // 134A (R) · 5 storeys, 20/23 m · block: 1901-1910 · seen 2025: cream, dark window frames, balconies, red tiles
  m134a: { body: 'plain', col: '#e3d9c4', line: '#efe8d8', base: 'stucco', sill: 2, slope: '#a5443a', cornice: 0.45, balc: [{ every: 5, off: 1, w: 1, d: 1.1, from: 0 }], aus: [[0.4, 'FRISEUR']], h0: 4.2, st: 4.05, bay: 2.47 },
  // ? (L) · 1 storeys, 4/5 m · block: ? · seen 2025: a low restaurant round a yard, green awning
  mx_3: { body: 'plain', col: '#d3cabb', base: 'shop', h0: 3.4, slope: '#6e6462', slopeSkin: 'bitumen', cornice: 0.2, awn: '#1c7360', fine: 0, bay: 3.17 },
  // 135 (R) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: straw yellow with white frames, a double house, grey roof
  m135: { body: 'stucco', col: '#dcc690', line: '#ecdcb4', base: 'stucco', sill: 2, slope: '#77706a', slopeSkin: 'bitumen', cornice: 0.7, bays: [{ u: 0.5, w: 3.6, d: 0.6, from: 0, to: 3 }], aus: [[0.3, 'CAFÉ'], [0.8, 'HANDY', '#1f3f63', '#f4f2ec']], h0: 4.2, st: 4.30, bay: 2.33 },
  // ? (L) · 1 storeys, 4/5 m · block: ? · seen 2025: row of low brick shops at the cemetery corner, red tiles
  mx_4: { body: 'klinker', col: '#b9896f', base: 'shop', h0: 3.5, slope: '#bf5742', cornice: 0.15, fine: 0, bay: 2.25 },
  // Seestraße 94 (R) · 6 storeys, 22/28 m · block: 1901-1910 · Cineplex Alhambra · seen 2025: grey stone slabs with small square windows, a high corner of dark glass, plants on the roof
  mx_5: { body: 'kino', col: '#b4b3ad', line: '#9fa09b', base: 'lobby', baseCol: '#5b5f60', h0: 4.8, cornice: 0.2, roof: '#8f8560', slope: '#8f9896', slopeSkin: 'seam', age: 'new', st: 3.52, bay: 2.44 },
  // Cineplex Alhambra, front part · 11 m · seen 2025: the same grey stone, a lower part that stands forward
  alhv: { body: 'kino', col: '#b4b3ad', line: '#9fa09b', base: 'lobby', baseCol: '#5b5f60', h0: 4.8, cornice: 0.2, roof: '#8f8560', over: 2, fine: 0, age: 'new', st: 3.05, bay: 2.88 },
  // ? (L) · 1 storeys, 4/5 m · block: ? · seen 2025: row of low brick shops at the cemetery corner, red tiles
  mx_6: { body: 'klinker', col: '#c39a80', base: 'shop', h0: 3.5, slope: '#bf5742', cornice: 0.15, fine: 0, aus: [[0.5, 'BLUMEN', '#24573f', '#f4eed8']], bay: 2.25 },
  // Seestraße 93A (L) · 1 storeys, 4/6 m · block: ? · seen 2025: row of low brick shops at the cemetery corner, red tiles
  mx_7: { body: 'klinker', col: '#b9896f', base: 'shop', h0: 3.5, slope: '#bf5742', cornice: 0.15, fine: 0, bay: 2.25 },
  // 41+41A (L) · 1 storeys, 4/14 m · block: bis 1900 · seen 2025: a low restaurant with a wine red metal roof and an ochre box behind it
  m41: { body: 'plain', col: '#dbb487', line: '#5d2a35', base: 'shop', baseCol: '#23463a', h0: 3.5, slope: '#6d2f3b', slopeSkin: 'seam', roof: '#6b4a42', cornice: 0.2, awn: '#1f4437', age: 'mid', aus: [[0.5, 'GRILL', '#5d2a35', '#ffe9c9']], st: 3.80, bay: 3.10 },
  // 137 (R) · 5 storeys, 21/25 m · block: bis 1900 · seen 2025: corner of the Seestraße: pale grey, high red roof, stacks of balconies, a yellow band over the shops round the corner
  m137: { body: 'plain', col: '#e3e0d6', line: '#efede6', base: 'stucco', sill: 2, slope: '#a5503f', cornice: 0.6, balc: [{ every: 7, off: 0, w: 1, d: 1.1, from: 0, to: 3 }], bays: [{ u: 0.12, w: 3.4, d: 0.6, from: 0, to: 3 }], awn: '#1f2f4a', awnIf: k => k > 3, at: q => (q.x < -3740 && q.l > 7 ? { body: 'stucco', bay: 2.4 } : null), aus: [[0.2, 'TABAK', '#7a4a22', '#fff1d6'], [0.7, 'JUWELIER', '#1f3f63', '#f0e3b8']], h0: 4.2, st: 4.15, bay: 2.55 },
  // ? (L) · 1 storeys, 4/15 m · block: bis 1900 · seen 2025: one storey of shops, blue awnings
  mx_8: { body: 'plain', col: '#d8d3c6', base: 'shop', h0: 4.1, cornice: 0.25, roof: '#8a8c86', slope: '#c4523a', awn: '#1f3a66', age: 'mid', aus: [[0.4, 'SHISHA', '#2b1f33', '#ffd76a']], bay: 4.00 },
  // 40B (L) · 4 storeys, 15/19 m · block: bis 1900 · seen 2025: salmon pink, four small windows a floor, red tiles, a white fire wall that everybody rents for advertising
  m40b: { body: 'loch', col: '#cf8576', line: '#dba394', base: 'shop', slope: '#c8492f', cornice: 0.25, age: 'mid', belt: 0.3, yard: '#e2dfd8', h0: 4.2, st: 3.70, bay: 3.02 },
  // 138 (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: cream, rich stucco, two parts stand forward, dark red tiles
  m138: { body: 'stucco', col: '#ded0b2', line: '#eee4cc', base: 'stucco', sill: 2, slope: '#93403a', cornice: 0.75, bays: [{ u: 0.2, w: 4.6, d: 0.35, from: 0, to: 3, cut: 0.05 }, { u: 0.8, w: 4.6, d: 0.35, from: 0, to: 3, cut: 0.05 }], balc: [{ every: 8, off: 4, w: 1, d: 1.1, from: 1, to: 2 }], ground: 'ssssgssss', aus: [[0.2, 'BÄCKEREI', '#7a4a22', '#fff1d6'], [0.8, 'FRISEUR']], h0: 4.2, st: 4.12, bay: 2.48 },
  // 40 (L) · 6 storeys, 6/28 m · block: bis 1900 · seen 2025: office slab of the 60s: bands of pale concrete and glass, a white stair tower, a pink fascia over the shops
  m40: { body: 'band', col: '#d3cfc3', line: '#e4e1d7', base: 'shop', h0: 4.4, st: 3.3, bay: 3, cornice: 0.2, roof: '#8d9793', over: 1, age: 'mid', awn: '#a8206a', awnIf: k => k > 1 && k < 6, aus: [[0.3, 'APOTHEKE', '#f4f2ec', '#b3202a'], [0.8, 'MARKT', '#b3202a', '#f4f2ec']] },
  // 138A (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: grey white, bare, six axes, slate grey roof
  m138a: { body: 'plain', col: '#d4d4cf', line: '#e3e3de', base: 'stucco', sill: 1, slope: '#55575c', slopeSkin: 'bitumen', cornice: 0.35, ground: 'ssdsss', aus: [[0.8, 'FALAFEL', '#24573f', '#f4eed8']], h0: 4.2, st: 4.20, bay: 2.48 },
  // 138B (R) · 3 storeys, 12/12 m · block: bis 1900 · seen 2025: three storeys only, white, a red line under a pale green roof
  m138b: { body: 'loch', col: '#e9e8e3', line: '#ad463c', base: 'shop', h0: 4.2, cornice: 0.3, roof: '#a3b3a8', age: 'mid', aus: [[0.2, 'BANK', '#2d6da3', '#f4f2ec']], st: 3.80, bay: 2.16 },
  // 39 (L) · 5 storeys, 22/25 m · block: bis 1900 · seen 2025: straw yellow, smooth, nine axes, bright orange roof, wine red awning
  m39: { body: 'loch', col: '#e8dbb6', line: '#f0e7cc', base: 'shop', baseCol: '#d9cba4', slope: '#cb5438', cornice: 0.3, sill: 1, age: 'mid', awn: '#7a2230', awnIf: k => k > 2, aus: [[0.3, 'KIOSK', '#e8c522', '#1a1a1a'], [0.75, 'CAFÉ']], h0: 4.2, st: 4.38, bay: 2.49 },
  // 138C (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: olive green, balconies in the middle, flat roof
  m138c: { body: 'plain', col: '#a39b66', line: '#b8b07c', base: 'stucco', baseCol: '#8f8858', sill: 1, cornice: 0.3, roof: '#77797a', balc: [{ every: 9, off: 2, w: 1.3, d: 1.2, from: 0, rail: '#4a4a3a' }], ground: 'sssgs', h0: 4.2, st: 4.35, bay: 2.98 },
  // 138D (R) · 5 storeys, 19/21 m · block: bis 1900 · seen 2025: cream, crimson metal roof
  m138d: { body: 'plain', col: '#e9e2cf', base: 'stucco', sill: 2, slope: '#97394a', slopeSkin: 'seam', cornice: 0.35, ground: 'ssdsss', aus: [[0.7, 'SPÄTI', '#24573f', '#f4eed8']], h0: 4.2, st: 3.73, bay: 2.53 },
  // 38 (L) · 5 storeys, 18/22 m · block: bis 1900 · seen 2025: grey white, two houses in one, balconies in stacks, a bay, red tiles
  m38: { body: 'plain', col: '#dad9d3', line: '#e9e8e3', base: 'stucco', sill: 1, slope: '#a8443b', cornice: 0.45, balc: [{ every: 5, off: 1, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#cbcac4' }], bays: [{ u: 0.72, w: 3.8, d: 0.9, from: 0, to: 3 }], ground: 'sssssgsssdssss', awn: '#1f2f4a', awnIf: k => k < 3, aus: [[0.2, 'JUWELIER', '#1f3f63', '#f0e3b8'], [0.7, 'MARKT', '#24573f', '#f4eed8']], h0: 4.2, st: 3.55, bay: 2.70 },
  // 139 (R) · 5 storeys, 20/24 m · block: bis 1900 · seen 2025: corner of the Brüsseler Straße: grey white, dark red roof with skylights, a corner tower under a tent of bright zinc
  m139: { body: 'stucco', col: '#d9d8d2', line: '#e9e8e3', base: 'stucco', sill: 1, slope: '#7f3a38', slopeSkin: 'tile', cornice: 0.55, balc: [{ every: 4, off: 1, w: 1, d: 1.1, from: 0 }], bays: [{ u: 0.25, w: 3.4, d: 0.8, from: 0, to: 3 }], turret: { x: -3633.8, z: -3405.4, r: 2.3, from: -50, to: 250, n: 7, y0: 4.4, y1: 23.4, hat: [[2.7, 0], [2.4, 0.4], [1.5, 1.5], [0.4, 2.6], [0.01, 2.8]], roof: '#b3bec6', bay: 1.6 }, aus: [[0.3, 'APOTHEKE', '#f4f2ec', '#b3202a'], [0.75, 'HANDY', '#1f3f63', '#f4f2ec']], h0: 4.2, st: 3.95 },
  // 37 (L) · 5 storeys, 20/26 m · block: 1981-1990 · seen 2025: corner of the Amsterdamer Straße: white, orange tiles, curved gables, a little bay under green copper, dark awnings all along
  m37: { body: 'stucco', col: '#ebeae5', line: '#f6f5f1', base: 'stucco', baseCol: '#4a4d52', sill: 1, slope: '#d0532f', cornice: 0.5, gables: [{ u: 0.33, w: 5.6, h: 4.2, shape: 'round' }, { u: 0.78, w: 5, h: 3.6, shape: 'round' }], bays: [{ u: 0.33, w: 3.6, d: 0.7, from: 0, to: 3 }], balc: [{ every: 10, off: 7, w: 1, d: 1.1, from: 0 }], awn: '#20232a', turret: { x: -3588.6, z: -3420.4, r: 2, from: 120, to: 420, n: 6, y0: 4.4, y1: 16.5, hat: [[2.3, 0], [1.9, 0.7], [0.9, 1.6], [0.01, 2]], roof: '#8fb8a4', bay: 1.4 }, aus: [[0.3, 'KAFFEE'], [0.7, 'REISEN', '#b3202a', '#f4f2ec']], h0: 4.2, st: 3.95 },
  // 141 (R) · 5 storeys, 19/20 m · block: 1901-1910 · Cittipoint · seen 2025: shopping centre: a beige concrete frame with dark panes, a white rim, cars on the roof
  m141: { body: 'raster', col: '#a08d76', line: '#d9dbd9', base: 'lobby', baseCol: '#8b7a66', h0: 4.8, cornice: 0.9, roof: '#6b5f59', age: 'new', at: q => (q.l < 6 ? { body: 'blind' } : null), aus: [[0.15, 'MARKT', '#b3202a', '#f4f2ec']], st: 3.45, bay: 3.67 },
  // 36 (L) · 6 storeys, 25/27 m · block: 1981-1990 · seen 2025: green blue glass with a pale band in the middle, the top storey leans back
  m36: { body: 'glass', col: '#5f7a7c', line: '#cdd2d0', base: 'lobby', h0: 5, cornice: 0.25, levels: [[0.36, 'glass'], [0.45, 'blind', '#c9ceca'], [0.68, 'glass'], [1, 'glass', '#5b7076']], roof: '#a9a79f', slope: '#6f8f98', slopeSkin: 'lattice', age: 'new', bay: 1.52, st: 4.08 },
  // 142 (R) · 5 storeys, 23/26 m · block: 1901-1910 · seen 2025: white, dark red tiles, a high pointed gable over a bay
  m142: { body: 'plain', col: '#e2e1dc', line: '#efeeea', base: 'stucco', sill: 1, slope: '#86352f', cornice: 0.45, gables: [{ u: 0.4, w: 5.2, h: 5.4, shape: 'tri' }], balc: [{ every: 7, off: 0, w: 1, d: 1.1, from: 0 }], bays: [{ u: 0.4, w: 4, d: 0.7, from: 0, to: 3 }], aus: [[0.25, 'PIZZA', '#24573f', '#f4eed8'], [0.75, 'APOTHEKE', '#f4f2ec', '#b3202a']], h0: 4.2, st: 4.65, bay: 2.90 },
  // 143 (R) · 3 storeys, 20/21 m · block: 1901-1910 · seen 2025: offices of an insurer: pale grey, thirteen small windows in a row, flat roof
  m143: { body: 'loch', col: '#cfd0cc', base: 'shop', baseCol: '#a9aaa6', cornice: 0.2, roof: '#7f7e78', age: 'mid', at: q => (q.front ? null : { base: null, body: 'loch', col: '#b9b8b0' }), bay: 2.28 },
  // 35 (L) · 4 storeys, 18/18 m · block: 1981-1990 · seen 2025: a department store without windows: narrow ribs of red brown brick, a dark gate house for the entrance, one long blue awning
  m35: { body: 'rippen', col: '#96503c', line: '#7a4232', base: 'shop', baseCol: '#5d4a42', h0: 4.8, st: 13, cornice: 0.35, roof: '#8a6a60', over: 1, age: 'new', at: q => (q.front ? null : { base: null, body: 'blind', col: '#a3a19b' }), bay: 1.67 },
  // 35, front part · 1 storey, 4 m · seen 2025: the low row of shops in front of the brick wall, a long blue awning
  m35v: { body: 'blind', col: '#5d4a42', base: 'shop', baseCol: '#5d4a42', h0: 3.9, cornice: 0.2, roof: '#7c6a62', awn: '#1c5fa3', fine: 0, age: 'new', bay: 4.12 },
  // 34A (L) · ? storeys, 20/20 m · block: 1981-1990 · seen 2025: small office block, bands of pale blue and white, a low shop at its foot
  m34a: { body: 'band', col: '#d3dde2', line: '#e6ecee', base: 'lobby', h0: 4.4, bay: 2.4, cornice: 0.2, roof: '#a2a5a4', age: 'mid', aus: [[0.4, 'BANK', '#1f3f63', '#f4f2ec']], st: 3.08 },
  // 34 (L) · 7 storeys, 22/25 m · block: bis 1900 · seen 2025: student flats: a chess board of beige panels and dark slits, a white edge at the corner, red gravel on the roof
  m34: { body: 'schlitz', col: '#e2d8c8', line: '#f2efe8', base: 'shop', baseCol: '#c9bda9', h0: 4, top: 'schlitz', topCol: '#f0ede6', cornice: 0.25, roof: '#9a5a48', age: 'new', bays: [{ u: 0.06, w: 2.4, d: 0.5, from: 0, col: '#f4f2ec' }], aus: [[0.4, 'BIO', '#24573f', '#f4eed8']], st: 2.93, bay: 2.58 },
  // 144 (R) · 5 storeys, 23/25 m · block: 1901-1910 · seen 2025: corner of the Ostender Straße: grey white, red roof, balconies all the way round
  m144: { body: 'plain', col: '#dfded9', line: '#eeede8', base: 'stucco', sill: 1, slope: '#a3443a', cornice: 0.5, bays: [{ u: 0.88, w: 3.6, d: 0.9, from: 0, to: 3 }], balc: [{ every: 3, off: 1, w: 1, d: 1.1, from: 0 }], at: q => (q.l > 30 ? { balc: [{ every: 4, off: 1, w: 1.4, d: 1.3, from: 0, kind: 'solid', rail: '#cfcec8' }] } : null), aus: [[0.25, 'BAKLAVA', '#7a1f1a', '#ffe9c9'], [0.7, 'PIZZA', '#24573f', '#f4eed8']], h0: 4.2, st: 4.75, bay: 2.91 },
  // 145 (R) · 6 storeys, 22/25 m · block: 1901-1910 · seen 2025: white, six axes, steep dark red roof
  m145: { body: 'plain', col: '#e9e6de', base: 'stucco', sill: 1, slope: '#8f352f', cornice: 0.4, dorm: 6, dormCol: '#c24a3c', ground: 'ssdsss', aus: [[0.3, 'FAHRSCHULE', '#e8c522', '#1a1a1a'], [0.75, 'JUWELIER', '#1f3f63', '#f0e3b8']], h0: 4.2, st: 4.45, bay: 2.63 },
  // 32A+33 (L) · 7 storeys, 8/26 m · block: bis 1900 · seen 2025: flats of the 70s, cream concrete, balconies like the teeth of a saw, an orange red band over the shops
  m32a: { body: 'beton', col: '#ddd3bf', line: '#e8e0d0', base: 'shop', baseCol: '#c8553f', h0: 4.2, st: 2.8, bay: 3, over: 1, overBalc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#e6dcc8' }], balc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#e6dcc8' }], cornice: 0.2, roof: '#6b6d6e', age: 'mid', awn: '#b3202a', awnIf: k => k === 1, aus: [[0.4, 'APOTHEKE', '#f4f2ec', '#b3202a'], [0.7, 'MARKT', '#24573f', '#f4eed8']] },
  // 145A (R) · 5 storeys, 20/20 m · block: 1901-1910 · seen 2025: grey brown plaster, flat roof, right beside the dark brick of the town hall
  m145a: { body: 'loch', col: '#b3aea5', line: '#c4bfb6', base: 'shop', cornice: 0.25, roof: '#8f9896', age: 'mid', sill: 1, aus: [[0.5, 'CAFÉ']], h0: 4.2, st: 4.03, bay: 2.16 },
  // 32 (L) · 5 storeys, 18/18 m · block: bis 1900 · seen 2025: bank and flats of the 60s: the front goes in shallow steps, two windows a step, pale grey and cream, flat roof
  m32: { body: 'saege', col: '#d3d8d6', line: '#e3e1d3', base: 'shop', baseCol: '#8e979b', h0: 4.2, st: 3.5, bay: 2.05, cornice: 0.2, belt: 0.3, roof: '#8f9a96', age: 'mid', fine: 0 },
  // Müllerstraße 146, tower block · 12 storeys, 46 m · monument 09030306 · seen 2025: 1964 to 1966, Fritz Bornemann: white bands, dark bands, twelve times
  turm: { body: 'hochhaus', col: '#dfe4e7', line: '#c9ced0', base: null, st: 3.4, over: 2, cornice: 0.2, roof: '#a89a88', slope: '#a89a88', slopeSkin: 'gravel', fine: 0, age: 'new', bay: 1.83 },
  // 149 · Schiller-Bibliothek · 3 storeys, 15 m · seen 2025: Schiller-Bibliothek of 2015: a long bar of pale brick, a few very large windows, red moss on the roof
  bib: { body: 'lese', col: '#d8ccb1', line: '#c4b99f', base: null, st: 4.9, bay: 4.2, over: 2, cornice: 0.15, roof: '#8f6a4a', fine: 0, age: 'new' },
  // 31 (L) · 5 storeys, 20/21 m · block: bis 1900 · seen 2025: ochre yellow, plain, seven axes
  m31: { body: 'plain', col: '#e3c281', line: '#efd9a8', base: 'stucco', sill: 1, slope: '#8a4038', cornice: 0.4, ground: 'sssgsss', awn: '#24573f', awnIf: k => k > 4, aus: [[0.7, 'BAKLAVA', '#7a1f1a', '#ffe9c9']], h0: 4.2, st: 3.85, bay: 2.63 },
  // 30A (L) · ? storeys, 3/3 m · block: bis 1900 · seen 2025: garage in the yard
  m30a: { body: 'blind', col: '#a7a39a', base: null, cornice: 0.1, bay: 2.93 },
  // 30A (L) · 5 storeys, 15/25 m · block: bis 1900 · seen 2025: a shop house with a front of dark red tiles, wide dark windows, lower than both neighbours
  m30a_2: { body: 'kachel', col: '#84443c', line: '#6b3630', base: 'shop', h0: 4.4, cornice: 0.25, roof: '#8c8c88', slope: '#4b4e52', slopeSkin: 'seam', age: 'mid', aus: [[0.5, 'ASIA', '#b3202a', '#ffd76a']], st: 3.43, bay: 4.03 },
  // 30 (L) · 5 storeys, 22/23 m · block: bis 1900 · seen 2025: white, opposite the town hall: curved gables, bays, red roof with skylights
  m30: { body: 'stucco', col: '#e9e8e3', line: '#f6f5f1', base: 'stucco', sill: 2, slope: '#b03d34', cornice: 0.7, dorm: 5, dormCol: '#8c9296', gables: [{ u: 0.3, w: 6.4, h: 4.6, shape: 'round' }, { u: 0.72, w: 6.4, h: 4.6, shape: 'round' }], bays: [{ u: 0.3, w: 4, d: 0.8, from: 0, to: 3 }, { u: 0.72, w: 4, d: 0.8, from: 0, to: 3 }], ground: 'sssssgssssss', aus: [[0.2, 'CHICKEN', '#b3202a', '#fff3c9'], [0.8, 'BÄCKEREI', '#7a4a22', '#fff1d6']], h0: 4.2, st: 4.38, bay: 2.52 },
  // 29 (L) · 5 storeys, 19/24 m · block: bis 1900 · seen 2025: cream, a wide middle part, red brown roof, dark green awnings
  m29: { body: 'plain', col: '#e0cfa6', line: '#ecdfbf', base: 'stucco', sill: 2, slope: '#8b4a40', slopeSkin: 'tile', cornice: 0.5, bays: [{ u: 0.5, w: 4, d: 0.5, from: 0, to: 3 }], ground: 'ssssdss', awn: '#1f4d3a', awnIf: k => k > 2, aus: [[0.3, 'HÖRGERÄTE', '#f4f2ec', '#1f3f63']], h0: 4.2, st: 3.80, bay: 2.60 },
  // 28 (L) · 5 storeys, 20/25 m · block: bis 1900 · seen 2025: corner of the Nazarethkirchstraße: off white, smooth, high red brown roof
  m28: { body: 'plain', col: '#e6e2d6', line: '#f0ede4', base: 'stucco', sill: 1, slope: '#914a40', slopeSkin: 'tile', cornice: 0.4, awn: '#2a4f8f', awnIf: k => k > 2, at: q => (q.l > 16 ? { balc: [{ every: 4, off: 2, w: 1.2, d: 1.1, from: 0, rail: '#34363a' }] } : null), aus: [[0.3, 'BURGER', '#24573f', '#f4eed8'], [0.75, 'SPÄTI', '#e8c522', '#1a1a1a']], h0: 4.2, st: 3.90, bay: 2.57 },
  // ? (R) · 1 storeys, 4/4 m · block: 1901-1910 · The Noir · monument 09030306 · seen 2025: the pavilion on the town hall square: grey slab roof, glass below
  mx_9: { body: 'pavillon', col: '#bab9b2', line: '#a9a8a1', base: null, st: 4, bay: 3.4, over: 2, cornice: 0.35, roof: '#6d6c66', fine: 0, age: 'mid' },
  // 150 (R) · 2 storeys, 9/10 m · block: 1901-1910 · seen 2025: two storeys, brown roof, wrapped in builders’ foil in 2025, here it stands empty and sprayed
  m150: { body: 'loch', over: 2, col: '#b5b0a6', line: '#8f8c85', base: 'shop', h0: 4.4, cornice: 0.2, roof: '#6b4a3e', age: 'mid', wear: 1, st: 4.80, bay: 3.12 },
  // 151 (R) · 5 storeys, 23/25 m · block: 1901-1910 · seen 2025: behind scaffolding, colour estimated: cream, red roof, a huge pale fire wall over its low neighbour
  m151: { body: 'plain', col: '#d8d3c6', line: '#e6e2d7', base: 'stucco', sill: 1, slope: '#9a3f36', roof: '#8a8c8b', cornice: 0.5, yard: '#c9d2d6', aus: [[0.3, 'BANK', '#1f3f63', '#f4f2ec'], [0.8, 'KIOSK', '#e8c522', '#1a1a1a']], h0: 4.2, st: 4.78, bay: 2.86 },
  // 152 (R) · 5 storeys, 22/23 m · block: 1901-1910 · seen 2025: corner of the Luxemburger Straße: white stucco, gables all round and the slate bell with its lantern that you see from the whole square
  m152: { body: 'stucco', col: '#e4e2dc', line: '#f4f3ee', base: 'stucco', sill: 2, slope: '#9c3830', slopeSkin: 'tile', cornice: 0.8, gables: [{ u: 0.3, w: 5.4, h: 3.8, shape: 'round' }, { u: 0.72, w: 5.4, h: 3.8, shape: 'round' }], bays: [{ u: 0.3, w: 3.8, d: 0.7, from: 0, to: 3 }, { u: 0.72, w: 3.8, d: 0.7, from: 0, to: 3 }], turret: { x: -3293.4, z: -3076.3, r: 2.7, from: -50, to: 250, n: 8, y0: 4.4, y1: 23.4, hat: [[3.1, 0], [3, 0.5], [3.05, 1.5], [2.7, 2.6], [1.7, 3.7], [1.1, 4.2], [1.05, 5.6], [1.35, 5.7], [0.9, 6.5], [0.2, 7.3], [0.06, 9]], roof: '#454c55', bay: 1.5 }, aus: [[0.15, 'APOTHEKE', '#f4f2ec', '#b3202a'], [0.5, 'CHICKEN', '#b3202a', '#fff3c9'], [0.8, 'SPÄTI', '#24573f', '#f4eed8']], h0: 4.2, st: 4.38 },
  // ? (L) · 1 storeys, 3/3 m · block: ? · seen 2025: kiosk over the stairs of the U-Bahn, dark red awnings
  mx_10: { body: 'plain', col: '#c9c4b8', base: 'shop', h0: 3.2, cornice: 0.3, roof: '#6f7371', awn: '#8c2030', fine: 0, bay: 3.33 },
  // 153 (R) · 5 storeys, 22/31 m · block: 1901-1910 · seen 2025: all black glass behind a steel frame, the top storey is a slope of panes
  m153: { body: 'night', col: '#3a4146', line: '#565d61', base: 'lobby', baseCol: '#33393d', h0: 4.8, bay: 1.7, st: 3.5, cornice: 0.2, roof: '#6d615c', slope: '#5f7480', slopeSkin: 'lattice', age: 'new', fine: 0 },
  // 153A+154 (R) · 5 storeys, 23/23 m · block: 1901-1910 · seen 2025: store of the 60s: thin fins from the first floor to the roof, blue and white panels between them
  m153a: { body: 'senkrecht', col: '#8b9298', line: '#5f666b', base: 'shop', baseCol: '#6e7478', h0: 5, st: 4.4, bay: 1.78, cornice: 0.2, roof: '#83857f', age: 'mid', aus: [[0.3, 'DROGERIE', '#b3202a', '#f4f2ec']] },
  // 25 (L) · 4 storeys, 17/17 m · block: 1961-1970 · seen 2025: the former Karstadt: grey ribbed panels without a window, towers of dark red brick between them, cars on the roof
  m25: { body: 'platten', col: '#aaa5a0', line: '#d8d9d6', base: 'shop', baseCol: '#5b5450', h0: 4.8, st: 12.4, bay: 1.5, cornice: 0.5, roof: '#cbbd9c', age: 'new', fine: 0, aus: [[0.6, 'MARKT', '#1f3f63', '#e8c522']] },
  // 155 (R) · 5 storeys, 21/21 m · block: 1901-1910 · seen 2025: grey brown plaster without a single ornament, flat roof
  m155: { body: 'plain', col: '#b3a58d', line: '#c4b8a2', base: 'stucco', sill: 1, roof: '#8a8c8a', cornice: 0.35, ground: 'ssssgsssss', aus: [[0.3, 'GOLD', '#1f3f63', '#f0e3b8'], [0.7, 'REISEN', '#b3202a', '#f4f2ec']], h0: 4.2, st: 4.12, bay: 2.70 },
  // 156 (R) · 2 storeys, 3/8 m · block: 1901-1910 · seen 2025: a low shop in a gap between the houses
  m156: { body: 'dose', col: '#a8a297', base: 'shop', h0: 3, cornice: 0.2, roof: '#6d6b66', age: 'mid', aus: [[0.5, 'OBST', '#24573f', '#f4eed8']], bay: 3.35 },
  // 156A (R) · 5 storeys, 22/24 m · block: 1901-1910 · seen 2025: yellow with white bays and balconies, brown tiles: the best kept old front of this block
  m156a: { body: 'stucco', col: '#dfc67c', line: '#f1e6c4', base: 'stucco', sill: 2, slope: '#7b5148', slopeSkin: 'tile', cornice: 0.7, bays: [{ u: 0.5, w: 4, d: 0.9, from: 0, to: 3, col: '#eee3c6' }], balc: [{ every: 5, off: 1, w: 1, d: 1.1, from: 1, to: 3 }], ground: 'sssgssss', aus: [[0.3, 'FOTO', '#e8c522', '#1a1a1a'], [0.7, 'FLEISCHEREI', '#b3202a', '#f4f2ec']], h0: 4.2, st: 4.33, bay: 2.84 },
  // 156B (R) · 6 storeys, 8/23 m · block: 1901-1910 · seen 2025: dark grey office house, bands, a box for the lift on the roof
  m156b: { body: 'band', col: '#8a8d8f', line: '#75787a', base: 'shop', h0: 4.2, st: 3.15, bay: 3, over: 1, cornice: 0.2, roof: '#7c7f80', age: 'mid', aus: [[0.5, 'POST', '#e8c522', '#1a1a1a']] },
  // 156C (R) · 5 storeys, 20/24 m · block: 1901-1910 · seen 2025: cream, seven axes under gabled hoods, wine red tiles
  m156c: { body: 'stucco', col: '#e6dfcd', line: '#f3eee2', base: 'stucco', sill: 2, slope: '#8f3b3a', slopeSkin: 'tile', cornice: 0.7, ground: 'sssdsss', aus: [[0.3, 'APOTHEKE', '#f4f2ec', '#b3202a']], h0: 4.2, st: 3.90, bay: 2.69 },
  // 23 (L) · 6 storeys, 21/21 m · block: 1981-1990 · seen 2025: rebuilt in 2025, half of it behind scaffold cloth: white panels, windows to the floor, a green roof
  m23: { body: 'hell', col: '#e6e7e3', line: '#d3d5d1', base: 'shop', baseCol: '#b9bcb8', h0: 4.2, st: 3.35, bay: 2.7, cornice: 0.2, roof: '#7ba085', age: 'new', fine: 0 },
  // 156D (R) · 5 storeys, 16/16 m · block: 1901-1910 · seen 2025: one window wide, squeezed in between two corners
  m156d: { body: 'plain', col: '#cbbfa8', base: 'shop', sill: 1, cornice: 0.3, roof: '#8a8c8a', h0: 4.2, st: 4.10, bay: 5.00 },
  // 156D+157 (R) · 5 storeys, 21/21 m · block: 1901-1910 · seen 2025: sky blue from top to bottom, balconies on the blunt corner of the Triftstraße
  m156d_2: { body: 'plain', col: '#b4c7da', line: '#cfdbe6', base: 'stucco', baseCol: '#8fa9c4', sill: 1, cornice: 0.35, roof: '#878988', awn: '#1c8fc4', awnIf: k => k > 7, at: q => (q.l < 6 ? { balc: [{ every: 1, w: 1, d: 1.1, from: 0, rail: '#8a4a3a' }] } : null), aus: [[0.25, 'EIS', '#e58fb0', '#fff'], [0.6, 'PIZZA', '#24573f', '#f4eed8']], h0: 4.2, st: 4.20, bay: 2.52 },
  // 22A (L) · 5 storeys, 19/22 m · block: 1981-1990 · seen 2025: white, red tiles, a turquoise awning
  m22a: { body: 'plain', col: '#e7e5df', base: 'stucco', sill: 1, slope: '#a83e35', cornice: 0.35, balc: [{ every: 3, off: 1, w: 1, d: 1, from: 0, to: 3 }], awn: '#1fa3a0', aus: [[0.6, 'HANDY', '#1f3f63', '#f4f2ec']], h0: 4.2, st: 3.70, bay: 2.72 },
  // 22 (L) · 6 storeys, 22/25 m · block: 1981-1990 · seen 2025: acute corner of the Gerichtstraße: grey cream stucco, dark roof
  m22: { body: 'stucco', col: '#dcd6c8', line: '#ebe6da', base: 'stucco', sill: 2, slope: '#4f5257', slopeSkin: 'bitumen', cornice: 0.7, awn: '#24386a', aus: [[0.4, 'NUDELN', '#b3202a', '#ffd76a']], h0: 4.2, st: 4.25, bay: 2.57 },
  // Gerichtstraße 46 (L) · 5 storeys, 19/20 m · block: 1981-1990 · seen 2025: Gerichtstraße 46: cream, balconies
  mx_11: { body: 'stucco', col: '#e2dac4', line: '#eee8d8', base: 'stucco', sill: 1, slope: '#55585c', slopeSkin: 'bitumen', cornice: 0.55, balc: [{ every: 3, off: 1, w: 1, d: 1, from: 0 }], h0: 4.2, st: 3.25, bay: 2.50 },
  // 158 (R) · 3 storeys, 16/17 m · block: bis 1900 · monument 09030307 · seen 2025: yellow brick of 1891 to 1893, low hipped roof of pale zinc: once the flats of the teachers
  m158: { body: 'schule', col: '#c89c6c', line: '#a5764f', base: null, st: 4.9, bay: 3.2, cornice: 0.5, belt: 0.2, slope: '#b9c2c4', slopeSkin: 'seam', yard: '#c89c6c', over: 2, fine: 0 },
  // ? (R) · 4 storeys, 20/23 m · block: bis 1900 · monument 09030307 · seen 2025: yellow brick, segment arches in even rows, the hall in the middle with its tall round windows
  mx_12: { body: 'schule', col: '#c4986a', line: '#a5764f', base: null, st: 4.8, bay: 2.9, cornice: 0.6, slope: '#b9c2c4', slopeSkin: 'seam', yard: '#c4986a', over: 2, at: q => (q.l > 20 && q.l < 22 ? { levels: [[0.76, 'schule'], [1, 'aula']] } : null), fine: 0 },
  // 159A (R) · 6 storeys, 23/23 m · block: bis 1900 · seen 2025: plain, grey white, six storeys
  m159a: { body: 'loch', col: '#d7d3ca', base: 'shop', h0: 4, slope: '#9d443b', roof: '#8d8f8e', cornice: 0.3, sill: 1, age: 'mid', aus: [[0.7, 'FAHRRAD', '#2d6da3', '#f4f2ec']], st: 3.80, bay: 2.55 },
  // 160 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: grey brown, in the shadow of the church
  m160: { body: 'plain', col: '#c4b79f', line: '#d3c8b3', base: 'stucco', sill: 2, roof: '#6e7071', cornice: 0.5, balc: [{ every: 4, off: 2, w: 1, d: 1, from: 0, to: 3 }], ground: 'ssdss', h0: 4.2, st: 4.50, bay: 3.00 },
  // 161 (R) · 5 storeys, 32/34 m · block: bis 1900 · St. Joseph · Wilhelm Rincklake, Wilhelm Frydag · neo-romanesque · monument 09030407 · seen 2025: St. Joseph, 1907 to 1909: two square towers of grey limestone with green copper tents, a gable between them, red tiles
  m161: { body: 'kalk', col: '#a79f91', line: '#8f887b', base: null, st: 24, cornice: 0, slope: '#cc4a3a', yard: '#a79f91', fine: 0, bay: 15.00 },
  // 162 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: pale blue, a stack of balconies, something green climbs down from the top
  m162: { body: 'plain', col: '#c6d3dc', line: '#dae3e8', base: 'shop', sill: 1, roof: '#8b8d8c', cornice: 0.3, balc: [{ every: 9, off: 2, w: 1.2, d: 1.1, from: 0 }], ivy: [[8.6, 12, 6, 17]], aus: [[0.4, 'REISEN', '#b3202a', '#f4f2ec']], h0: 4.2, st: 4.50, bay: 2.74 },
  // 162A (R) · 2 storeys, 9/8 m · block: bis 1900 · seen 2025: two storeys, white, a gap
  m162a: { body: 'loch', col: '#d9d6cd', base: 'shop', h0: 4.2, cornice: 0.25, roof: '#a5a59f', age: 'mid', awn: '#7a2230', aus: [[0.5, 'CAFÉ']], st: 4.40, bay: 2.82 },
  // 163 (R) · 6 storeys, 24/24 m · block: bis 1900 · monument 09030408 · seen 2025: 1960 to 1962: a strict grid of beige concrete, windows divided off centre, three flags at the narrow front
  m163: { body: 'spdraster', col: '#c9c3b2', line: '#b5af9f', base: 'lobby', baseCol: '#a39d8d', h0: 4.2, st: 3.88, bay: 2.55, cornice: 0.2, roof: '#9aa3a0', age: 'mid', fine: 0 },
  // 163A (R) · 6 storeys, 20/25 m · block: bis 1900 · seen 2025: new corner of the Burgsdorfstraße: red brown plaster and brick, dark mansard
  m163a: { body: 'klinker', col: '#9a7468', line: '#85645a', base: 'shop', h0: 3.8, slope: '#403d40', slopeSkin: 'bitumen', cornice: 0.25, dorm: 4, dormCol: '#55565a', balc: [{ every: 3, off: 1, w: 1, kind: 'loggia', rail: '#85645a' }], age: 'mid', aus: [[0.3, 'DÖNER', '#b3202a', '#fff3c9'], [0.8, 'WERKZEUG', '#2d6da3', '#f4f2ec']], st: 3.34, bay: 2.38 },
  // 15+16 (L) · 6 storeys, 17/25 m · block: 1901-1910 · seen 2025: offices of the 60s: a long white slab at right angles to the street, a lower wing along it
  m15: { body: 'amt', col: '#dcdeda', line: '#c9ccc7', base: null, st: 3.6, bay: 2.8, cornice: 0.3, roof: '#8d918e', age: 'mid', fine: 0, at: q => (q.l < 11 && q.y0 < 1 && q.x < -2905 ? { body: 'blind', col: '#e4e4df' } : null) },
  // 163B (R) · 5 storeys, 20/20 m · block: bis 1900 · seen 2025: narrow, brownish pink, plants on the roof behind
  m163b: { body: 'loch', col: '#b79a8b', base: 'shop', h0: 4, cornice: 0.25, roof: '#8a7a55', age: 'mid', aus: [[0.5, 'CAFÉ']], st: 3.88, bay: 2.54 },
  // 164 (R) · 5 storeys, 18/18 m · block: bis 1900 · seen 2025: bands of white and glass, a yellow strip over the shops
  m164: { body: 'band', col: '#dcdbd4', line: '#cfcdc4', base: 'shop', h0: 4, st: 3.4, bay: 2.8, cornice: 0.2, roof: '#83857f', levels: [[0.22, 'blind', '#c4b45c'], [1, 'band']], age: 'mid' },
  // 165 (R) · 5 storeys, 17/19 m · block: bis 1900 · seen 2025: white, plain, seven axes
  m165: { body: 'loch', col: '#d6d6d1', base: 'shop', h0: 3.8, sill: 1, cornice: 0.25, roof: '#8f9391', slope: '#8f9391', slopeSkin: 'bitumen', age: 'mid', aus: [[0.3, 'FALAFEL', '#24573f', '#f4eed8'], [0.75, 'ELEKTRO', '#e8c522', '#1a1a1a']], st: 3.33, bay: 2.44 },
  // 165A (R) · 7 storeys, 21/24 m · block: bis 1900 · seen 2025: flats of the 80s: brick, white balconies, the top storeys step back
  m165a: { body: 'klinker', col: '#9c6a58', line: '#dcdcd6', base: 'plinth', baseCol: '#7d5a4c', h0: 3.4, bay: 3, cornice: 0.25, roof: '#d9d9d4', age: 'mid', balc: [{ every: 4, off: 0, w: 1.6, d: 1.3, from: 0, kind: 'solid', rail: '#e0e0da' }], st: 3.00 },
  // 166 (R) · 7 storeys, 22/23 m · block: bis 1900 · seen 2025: dark brown brick, blue glass, a black terrace
  m166: { body: 'klinker', col: '#5f4641', line: '#7d8f9c', base: 'plinth', baseCol: '#4d3a36', h0: 3.4, bay: 3, cornice: 0.2, roof: '#2f3033', age: 'mid', balc: [{ every: 3, off: 1, w: 1.2, kind: 'loggia', rail: '#7fa0b5' }], st: 3.10 },
  // 166A (R) · 7 storeys, 20/24 m · block: bis 1900 · seen 2025: white, a round bay with a half moon in the roof above it
  m166a: { body: 'hell', col: '#dfe1de', line: '#cdd0cc', base: 'shop', h0: 3.6, st: 2.85, cornice: 0.25, roof: '#a9adab', slope: '#7f3a35', slopeSkin: 'tile', age: 'mid', bays: [{ u: 0.5, w: 5, d: 1.1, from: 0, to: 4, cut: 0.6 }], gables: [{ u: 0.5, w: 4.2, h: 2.4, shape: 'round' }], bay: 3.40 },
  // 167 (R) · 5 storeys, 22/24 m · block: bis 1900 · seen 2025: white, the same red mansard, a bare wall towards the building pit at the S-Bahn
  m167: { body: 'loch', col: '#e4e4e0', base: 'shop', h0: 4, sill: 1, cornice: 0.35, roof: '#a9adab', slope: '#7f3a35', slopeSkin: 'tile', gables: [{ u: 0.5, w: 3.6, h: 2.2, shape: 'round' }], yard: '#dfe3e6', age: 'mid', aus: [[0.3, 'MUSIK', '#2b1f33', '#ffd76a'], [0.75, 'ELEKTRO', '#e8c522', '#1a1a1a']], st: 3.56, bay: 2.60 },
  // 12 (L) · ? storeys, 37/37 m · block: 1901-1910 · seen 2025: new: pale stone in a narrow grid, the corner at the S-Bahn rises to ten storeys, red roofs
  m12: { body: 'steinraster', col: '#e3ddd0', line: '#d2ccbf', base: 'shop', baseCol: '#d6cfc0', h0: 5.2, st: 3.55, bay: 2.1, cornice: 0.2, roof: '#a5523f', age: 'new', fine: 0, aus: [[0.3, 'MARKT', '#e8c522', '#1a1a1a'], [0.7, 'DROGERIE', '#b3202a', '#f4f2ec']] },
  // 170 (R) · 8 storeys, 28/30 m · block: bis 1900 · seen 2025: Schering, later Bayer: a grey slab of eight storeys right behind the railway bridge, seventy metres of windows
  m170: { body: 'schiene', col: '#bfc4c1', line: '#d3d7d4', base: 'lobby', baseCol: '#8f9694', h0: 4.2, st: 3.43, bay: 3, cornice: 0.2, roof: '#77797a', age: 'mid', fine: 0 },
  // 170A (R) · 5 storeys, 21/23 m · block: bis 1900 · seen 2025: dark red brick, white windows, a red roof with skylights
  m170a: { body: 'klinkerw', col: '#84463b', line: '#9a5a4c', base: 'foot', baseCol: '#7a4338', h0: 4, slope: '#a5402f', cornice: 0.35, dorm: 4.8, dormCol: '#d9d8d2', age: 'mid', fine: 0, st: 4.05, bay: 2.41 },
  // 171+172 (R) · 5 storeys, 22/26 m · block: bis 1900 · seen 2025: old stucco in the middle of the works: white, black mansard, a pointed gable
  m171: { body: 'stucco', col: '#dfdfda', line: '#f3f3ef', base: 'foot', baseCol: '#c9c8c1', h0: 4.4, sill: 2, slope: '#3f4146', slopeSkin: 'bitumen', cornice: 0.8, gables: [{ u: 0.3, w: 6, h: 4.4, shape: 'tri' }], bays: [{ u: 0.3, w: 4.4, d: 0.8, from: 0, to: 3 }], balc: [{ every: 7, off: 5, w: 1.2, d: 1.1, from: 0, to: 3 }], awnAuto: 0, st: 4.35, bay: 2.50 },
  // 7 (L) · 6 storeys, 22/31 m · block: bis 1900 · Bayer AG · seen 2025: the garage of the works: dark decks behind bands of petrol blue
  m7: { body: 'parkdeck', col: '#5b858c', line: '#4c7178', base: null, st: 2.9, bay: 5, cornice: 0.2, roof: '#a9aca8', yard: '#5b858c', over: 2, fine: 0, age: 'new' },
  // 173 (R) · 5 storeys, 22/26 m · block: bis 1900 · seen 2025: twin of its neighbour, the gable in the middle
  m173: { body: 'stucco', col: '#e2e1db', line: '#f4f3ee', base: 'foot', baseCol: '#cfcdc5', h0: 4.4, sill: 2, slope: '#3f4146', slopeSkin: 'bitumen', cornice: 0.8, gables: [{ u: 0.5, w: 6, h: 4.4, shape: 'tri' }], bays: [{ u: 0.5, w: 4.4, d: 0.8, from: 0, to: 3 }], awnAuto: 0, st: 4.30, bay: 2.39 },
  // 174 (R) · 6 storeys, 22/22 m · block: bis 1900 · seen 2025: small office house; its south gable carries a large mural, left out here
  m174: { body: 'band', col: '#d3d0c6', line: '#c3c0b6', base: 'lobby', h0: 4, st: 3.7, bay: 3.7, cornice: 0.2, roof: '#a3a094', age: 'mid', fine: 0, at: q => (q.dir === 'E' && q.z > -2492 ? { body: 'blind', base: null } : null) },
  // 6 (L) · 5 storeys, 21/25 m · block: bis 1900 · seen 2025: corner of the Fennstraße, the last old corner before the works: cream stucco, a high gable, a round tower with a pale dome
  m6: { body: 'stucco', col: '#dccfb6', line: '#efe6d3', base: 'stucco', sill: 2, slope: '#7a3f38', slopeSkin: 'tile', roof: '#5a5d61', cornice: 0.8, gables: [{ u: 0.72, w: 6, h: 6, shape: 'step' }], bays: [{ u: 0.72, w: 4.4, d: 0.8, from: 0, to: 3 }], balc: [{ every: 8, off: 3, w: 1, d: 1, from: 0, to: 3 }], turret: { x: -2645.4, z: -2504.4, r: 2.6, from: -150, to: 150, n: 7, y0: 4.4, y1: 24.6, hat: 'dome', h: 2.8, roof: '#a3afba', bay: 1.4 }, aus: [[0.4, 'KARAOKE', '#2b1f33', '#ffd76a']], h0: 4.2, st: 4.30, bay: 2.38 },
  // Reinickendorfer Straße 123 (L) · 1 storeys, 7/9 m · block: ? · Fritz Bornemann · monument 09020006 · seen 2025: Dankeskirche, 1970 to 1972, Fritz Bornemann: windowless pale walls, a roof that slopes one way
  mx_13: { body: 'blind', col: '#d6d2c6', line: '#bdb9ad', base: null, cornice: 0.2, roof: '#8d8c84', slope: '#9a9c98', slopeSkin: 'seam', yard: '#d6d2c6', fine: 0, bay: 3.00 },
  // Sellerstraße 31 (R) · 6 storeys, 5/33 m · block: ? · colour #beb8a6 (OSM) · seen 2025: offices of the 90s: grey violet stone, wings in half circles, a round hall of glass in the middle
  mx_14: { body: 'nordstein', col: '#a79aa0', line: '#8f848a', base: null, st: 3.85, bay: 2.6, yard: '#a79aa0', over: 2, cornice: 0.25, roof: '#8c6a58', slope: '#7f8f96', slopeSkin: 'lattice', fine: 0, age: 'new' },
  // Schulzendorfer Straße 1 (L) · 7 storeys, 5/27 m · block: 1971-1980 · colour #ffffff (OSM) · seen 2025: flats of the 70s at the Weddingplatz, white concrete, parapets in magenta
  mx_15: { body: 'beton', col: '#eeeeea', base: 'shop', h0: 3.6, st: 2.95, cornice: 0.15, roof: '#8b8d8b', age: 'mid', balc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#a0469a' }], bay: 2.35 },
  // 3 (L) · 7 storeys, 21/22 m · block: 1971-1980 · seen 2025: flats of the 70s at the Weddingplatz, white concrete, parapets in magenta
  m3: { body: 'beton', col: '#e9e9e4', base: 'shop', h0: 3.6, st: 2.95, cornice: 0.15, roof: '#8b8d8b', age: 'mid', balc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#a0469a' }], aus: [[0.5, 'PIZZA', '#24573f', '#f4eed8']], bay: 2.17 },
  // 3A (L) · 7 storeys, 21/21 m · block: 1971-1980 · seen 2025: flats of the 70s at the Weddingplatz, white concrete, parapets in magenta
  m3a: { body: 'beton', col: '#eceae6', base: 'shop', h0: 3.6, st: 2.95, cornice: 0.15, roof: '#8b8d8b', age: 'mid', balc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#8c4a8f' }], bay: 2.15 },
  // 1 (L) · 7 storeys, 21/22 m · block: 1971-1980 · seen 2025: flats of the 70s at the Weddingplatz, white concrete, parapets in magenta
  m1: { body: 'beton', col: '#e6e6e2', base: 'shop', h0: 3.6, st: 2.95, cornice: 0.15, roof: '#8b8d8b', age: 'mid', balc: [{ every: 2, off: 0, w: 1, d: 1.2, from: 0, kind: 'solid', rail: '#a0469a' }], bay: 2.95 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  m161: ['St. Joseph', 45, 'Two towers in a row of flats. The street had no room for a church, so the church stood in line.'],
  m25: ['Former Karstadt', 60, 'Opened in 1978, closed in early 2024. Downstairs there is a supermarket now, upstairs there is nothing.'],
  mx_5: ['Alhambra', 40, 'There was an Alhambra here before the war. The one with the seven screens opened in 2002.'],
  bib: ['Schiller-Bibliothek', 40, 'The library of the quarter. Quiet, warm and free, three things that are rare at Leopoldplatz.'],
  m163: ['Kurt-Schumacher-Haus', 35, 'Willy Brandt worked here for many years.'],
};
