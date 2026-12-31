// Berlin Life — brunnenstrasse/houses: how every house of Brunnenstraße looks, from Gesundbrunnen down to Rosenthaler Platz. The line above a house: what is known for certain (survey, monument office), then what the official oblique aerial view of 2025 shows (only looked at). How to describe a house: docs/STREETS.md.
//   H(storeys above the ground floor, window axes, length of the front, eaves, height of the ground floor, look) · old: stucco · put: plaster without ornament · neu: built after 1960 · bunt, beton, klink: the three long blocks of the redevelopment years at Humboldthain and at the old AEG works
const RED = '#a8503c', DARK = '#4c4e54', GREY = '#7d8083';
const H = (n, ax, l, y, h0, o) => ({ h0, st: +((y - h0) / n).toFixed(2), bay: +(l / ax).toFixed(2), ...(o.slope === DARK || o.slope === GREY ? { slopeSkin: 'bitumen' } : {}), ...o });
const old = (col, line, o = {}) => ({ body: 'stucco', col, line, base: 'stucco', sill: 2, cornice: 0.65, slope: RED, ...o }), put = (col, line, o = {}) => ({ body: 'plain', col, line, base: 'stucco', sill: 1, cornice: 0.35, slope: RED, ...o });
const neu = (body, col, o = {}) => ({ body, col, base: 'shop', cornice: 0.12, belt: 0.1, roof: '#85776c', slope: o.roof || '#85776c', slopeSkin: 'bitumen', ...o });
/** Glazed bays between red piers: which walls of a house, as points. */
const near = (P, x, z) => P.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6);
const bunt = (P, o = {}) => neu('platte', '#e6dfcd', { h0: 3.9, st: 2.8, levels: [[0.84, 'platte'], [1, 'platte', '#a2463a']], baseCol: '#8a5047', line: '#a2463a', at: ({ x, z, front }) => (front && near(P, x, z) ? { levels: null, body: 'winter', col: '#a2463a' } : {}), ...o });
const beton = (y, o = {}) => neu('beton', '#e4e1d8', { h0: 4, st: +((y - 4) / 6).toFixed(2), baseCol: '#cfcbc0', line: '#dedbd2', ...o });
const klink = (y, o = {}) => neu('klink', '#7b5d54', { h0: 4.2, st: +((y - 4.2) / 5).toFixed(2), baseCol: '#6a4f48', line: '#5e3a38', roof: '#94493d', top: 'klink', yard: '#7b5d54', over: 2, ...o });
const sechzig = (y, o = {}) => neu('platte70', '#dcd6c2', { h0: 4.4, st: +((y - 4.4) / 7).toFixed(2), line: '#cfc9b6', over: 1, roof: '#77777a', overBalc: [{ every: 2, off: 1, w: 0.94, d: 0.9, kind: 'solid', rail: '#d9dcd8' }], balc: [{ every: 3, off: 1, w: 0.94, d: 0.9, kind: 'solid', rail: '#d9dcd8' }], ...o });

export const LOOK = {
  // ── Gesundbrunnen and Ramlerstraße ──
  // 105 (L) · 1 storeys, 4/4 m · 1941 · colour #a2624c (OSM) · monument 09030345
  b105: { body: 'brickold', col: '#8f5a48', line: '#74493b', base: 'shop', h0: 3.6, cornice: 0.3, baseCol: '#7f4f40', roof: '#8a8a86' },
  // 104 (L) · 6 storeys, 18/18 m · block: 1981-1990 · seen 2025: small orange front between bigger neighbours
  b104: neu('platte', '#dba27c', { h0: 3.8, st: 2.85, line: '#e6e2da' }),
  // 103 (L) · 6 storeys, 18/22 m · block: 1981-1990 · seen 2025: pale grey corner, rounded white balconies one above the other
  b103: neu('platte', '#dbd9d6', { h0: 3.8, st: 2.88, line: '#efeeea', balc: [{ every: 1, w: 0.94, d: 1, kind: 'solid', rail: '#eceae5' }], awn: '#8a2f34' }),
  // Ramlerstraße 38 (L) · 6 storeys, 18/21 m · block: 1981-1990 · seen 2025: the same block round the corner, stepped back house by house
  bx_1: neu('platte', '#d6cfc6', { h0: 3.8, st: 2.88, base: 'platte', line: '#efeeea' }),
  // 102 (L) · 7 storeys, 5/22 m · block: 1981-1990 · seen 2025: cream, dark red band on top, dark red foot, rounded corners, glazed bays
  b102: bunt([[-1188, -3071], [-1190, -3075]]),
  // 101 (L) · 7 storeys, 16/21 m · block: 1981-1990 · seen 2025: same block: glazed bays between red piers, terraces above them
  b101: bunt([[-1181, -3054], [-1186, -3067]]),
  // 100 (L) · 7 storeys, 22/22 m · block: 1981-1990 · seen 2025: same block, a flat zinc hood over the middle
  b100: bunt([[-1172, -3035], [-1179, -3050]]),
  // 99 (L) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: same block, last house before the white slab
  b99: bunt([[-1170, -3031], [-1164, -3018]]),
  // 97+98 (L) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: white concrete panels, windows in groups, a dark strip of glass over each door, awnings
  b97: beton(20.7, { awn: '#d9cdb0', awnIf: k => k % 4 < 2, aus: [[0.3, 'CAFÉ', '#f2efe4', '#3a2c20'], [0.7, 'LEBENSMITTEL', '#24573f', '#f4eed8']] }),
  // 96 (L) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: same, a wide passage on pillars to the garden
  b96: beton(21.4, { base: 'arcade', at: ({ l }) => (l < 1.5 ? { body: 'glass', col: '#4a4f52' } : {}), awn: '#23262a', aus: [[0.5, 'KEBAB', '#971f2e', '#ffe9c9']] }),
  // 95 (L) · 7 storeys, 21/22 m · block: 1981-1990 · seen 2025: same, cream awning
  b95: beton(20.9, { at: ({ l }) => (l < 1.5 ? { body: 'glass', col: '#4a4f52' } : {}), awn: '#e2d3ac', aus: [[0.4, 'SPÄTI', '#e8c522', '#1a1a1a']] }),
  // 93+94 (L) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: same, red awning at the hairdresser
  b93: beton(21.4, { awn: '#a8303a', awnIf: k => k === 2, aus: [[0.3, 'FRISEUR', '#f2efe4', '#1f3f63']] }),
  // 91+92 (L) · 7 storeys, 21/22 m · block: 1981-1990 · seen 2025: white, dark red foot, glazed bays
  b91: bunt([[-1120, -2916], [-1108, -2889]], { levels: null, line: '#8a5047' }),
  // 90 (L) · 7 storeys, 21/22 m · block: 1981-1990 · seen 2025: white corner house, dark red foot, glazed bays
  b90: bunt([[-1106, -2885], [-1097, -2869]], { levels: null, line: '#8a5047' }),
  // 87 (L) · 1 storeys, 7/8 m · block: 1981-1990 · Lidl · seen 2025: low grey shed with a flat roof
  b87: neu('wall', '#a9abab', { h0: 4.1, roof: '#77797b', line: '#8b8e8f', cornice: 0.25 }),
  // ── The AEG works and the blocks opposite ──
  // 110C (R) · 13 storeys, 52/51 m · block: ? · seen 2025: tower like a lens, both ends sharp, dark red clinker, white windows in rows
  b110c: neu('klink', '#785a51', { over: 2, yard: '#785a51', base: 'lobby', h0: 5, st: 3.57, line: '#5e3a38', roof: '#8a7c70', cornice: 0.3 }),
  // (R) · ? storeys, 3/3 m · block: ?
  bx_2: neu('wall', '#8d8a84', { base: 'wall', h0: 2.6 }),
  // 85 (L) · 3 storeys, 10/10 m · block: 1981-1990 · seen 2025: low concrete block, loggias
  b85: neu('platte70', '#b9b6ad', { h0: 3.9, st: 3.05, roof: '#77797b', balc: [{ every: 3, off: 1, w: 0.94, d: 0.9, kind: 'solid', rail: '#a9a69c' }], aus: [[0.3, 'ASIA IMBISS', '#7a1f1a', '#ffe9c9']] }),
  // 84 (L) · 3 storeys, 13/13 m · block: 1981-1990 · seen 2025: peach plaster, two long bands of windows, a blue awning over the whole length, solar roof
  b84: neu('ribbon', '#dfb48e', { h0: 4.9, st: 4.2, line: '#e8c7a8', roof: '#4a4e58', awn: '#2f66ad', aus: [[0.5, 'TABAK', '#24573f', '#f4eed8']] }),
  // 111 (R) · 5 storeys, 20/25 m · block: ? · seen 2025: dark red clinker, long bands of white windows, solar roof
  b111: neu('klinkband', '#785a51', { base: 'klinkband', h0: 4, st: 4, line: '#5e3a38', roof: '#5c5f66', top: 'klinkband', topCol: '#785a51', yard: '#785a51', over: 2 }),
  // 83 (L) · 3 storeys, 11/17 m · block: 1981-1990 · seen 2025: concrete, set back higher up, shops under a ledge
  b83: neu('platte70', '#c3beb3', { h0: 3.9, st: 3.7, over: 1, aus: [[0.4, 'FRISEUR', '#f2efe4', '#7a1f1a']] }),
  // 111A (R) · 7 storeys, 20/23 m · block: 1991-2000 · seen 2025: dark red clinker, white windows, red gravel roof
  b111a: klink(20),
  // 111B+111C (R) · 7 storeys, 21/23 m · block: 1991-2000 · seen 2025: same row
  b111b: klink(20.4),
  // 111D+111E (R) · 7 storeys, 21/24 m · block: 1991-2000 · seen 2025: same row, shops
  b111d: klink(20.4, { aus: [[0.3, 'OPTIKER', '#f2efe4', '#1f3f63'], [0.7, 'REISEBÜRO', '#e8c522', '#1a1a1a']] }),
  // 111F+111G (R) · 7 storeys, 20/23 m · block: 1991-2000 · seen 2025: same row, shops
  b111f: klink(20.2, { aus: [[0.3, 'BÄCKEREI', '#7a4a22', '#fff1d6'], [0.75, 'FAHRSCHULE', '#f2efe4', '#23211f']] }),
  // Voltastraße 1 (R) · 7 storeys, 23/23 m · block: 1991-2000 · seen 2025: corner of Voltastraße, balconies along the side street
  bx_4: klink(23.4, { st: 3.2 }),
  // 79 (L) · 4 storeys, 11/22 m · block: 1981-1990 · seen 2025: grey house on pillars over the way into the block
  b79: neu('platte', '#d2cfc8', { base: 'arcade', h0: 4.4, st: 3.3, over: 1 }),
  // 78 (L) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: white, orange band under the roof, glazed bays
  b78: neu('platte', '#dfdcd3', { h0: 3.9, st: 2.88, levels: [[0.84, 'platte'], [1, 'platte', '#c98442']], line: '#c98442', balc: [{ every: 3, off: 1, w: 0.94, d: 0.8, kind: 'glass', rail: '#a9b8b8' }], awn: '#c8603a', awnIf: k => k === 1, aus: [[0.4, 'GRILL', '#971f2e', '#ffe9c9']] }),
  // 77 (L) · 7 storeys, 18/22 m · block: 1981-1990 · seen 2025: the same with the orange band, stepped
  b77: neu('platte', '#d9d5cb', { h0: 3.9, st: 2.88, levels: [[0.84, 'platte'], [1, 'platte', '#c98442']], line: '#c98442', aus: [[0.3, 'BLUMEN', '#24573f', '#f4eed8'], [0.7, 'HANDY', '#1f3f63', '#f2efe4']] }),
  // Lortzingstraße 42 (L) · 7 storeys, 19/25 m · block: 1981-1990 · seen 2025: corner of Lortzingstraße, round tower on the roof
  bx_5: neu('platte', '#d9d5cb', { h0: 3.9, st: 3, line: '#c98442', over: 1, aus: [[0.4, 'APOTHEKE', '#f2efe4', '#b3202a']] }),
  // ── Voltastraße to Usedomer Straße ──
  // 112 (R) · 5 storeys, 19/22 m · block: 1981-1990 · seen 2025: corner of Voltastraße, white stucco, red tiles
  b112: H(4, 8, 21.3, 19.3, 4.3, old('#dfe0de', '#efeeea', { slope: '#a4443c' })),
  // 113 (R) · 5 storeys, 20/21 m · block: 1981-1990 · seen 2025: grey-beige stucco, balconies in the middle, grey roof
  b113: H(4, 7, 16.3, 19.8, 4.2, old('#c6bba8', '#d8cebb', { slope: GREY, balc: [{ every: 9, off: 3, w: 2.6, from: 0, to: 1, d: 1.1 }], aus: [[0.3, 'SPÄTI', '#e8c522', '#1a1a1a'], [0.75, 'ELEKTRONIK', '#1f3f63', '#f2efe4']] })),
  // 114 (R) · 5 storeys, 20/21 m · block: 1981-1990 · seen 2025: cream, white shop front, dark roof, long balcony
  b114: H(4, 7, 15.9, 19.8, 4.2, old('#dcd6c8', '#ebe6da', { slope: DARK, baseCol: '#e2e1dc', balc: [{ every: 9, off: 3, w: 4.6, from: 1, to: 1, d: 1.1 }] })),
  // 115 (R) · 4 storeys, 19/24 m · block: 1981-1990 · monument 09030363 · seen 2025: brick between sandstone, a bay and a scrolled gable at both ends, steep dark roof, a wide arched gate
  b115: { body: 'ziegel', col: '#a87d6c', line: '#cbbda3', base: 'foot', baseCol: '#bdb19b', h0: 4.9, st: 4.65, bay: 2.1, cornice: 0.7, sill: 2, slope: '#3f4046', slopeSkin: 'bitumen', age: 'old' },
  // 116 (R) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: beige, built in the 1980s, two eight-sided bays under brown hats
  b116: neu('punch', '#d9c3a2', { base: 'punch', h0: 3.4, st: 2.87, bay: 2.3, line: '#c9b18e', slope: DARK, slopeSkin: 'bitumen', baseCol: '#b79a80' }),
  // 117 (R) · 6 storeys, 22/25 m · block: 1981-1990 · seen 2025: grey stucco, bays at both ends, dark roof, a long wine red awning
  b117: { ...H(5, 8, 19.6, 22.3, 4.3, old('#c3beb6', '#d9d4ca', { slope: DARK })), awn: '#6d2a2c', aus: [[0.4, 'CHINA BISTRO', '#971f2e', '#ffe9c9']] },
  // 118 (R) · 7 storeys, 21/21 m · block: 1981-1990 · seen 2025: pale grey corner, stepped, white edges to the roof
  b118: neu('platte', '#d0ced0', { h0: 3.8, st: 2.93, line: '#ebeae6', aus: [[0.4, 'ZAHNARZT', '#f2efe4', '#1f3f63']] }),
  // (L) · 1 storeys, 7/7 m · block: 1981-1990 · seen 2025: flat pavilion with many corners, grey edge, red signs
  bx_6: neu('wall', '#8a6a5c', { h0: 5.2, line: '#9a9c9c', cornice: 0.5, roof: '#8f7a6c' }),
  // (L) · 1 storeys, 4/4 m · block: 1981-1990 · seen 2025: small eight-sided pavilion of dark brick
  bx_7: neu('wall', '#6a4a42', { h0: 3.6, line: '#565252', cornice: 0.4, roof: '#7c5f54' }),
  // ── The long slab between Usedomer and Stralsunder Straße ──
  // 70+71 (L) · 6 storeys, 8/23 m · block: 1981-1990 · seen 2025: peach block, hardly a window, a lower box in front of it on legs
  b70: neu('schlitz', '#d9b69c', { base: 'arcade', h0: 4.2, st: 4.2, line: '#cba78c', roof: '#4d4d50', over: 1 }),
  // 69 (L) · 7 storeys, 24/24 m · block: 1981-1990 · seen 2025: beige panels, dark balconies one above the other
  b69: neu('platte70', '#c9c2b3', { h0: 4.4, st: 3.13, over: 1, balc: [{ every: 1, w: 0.94, d: 0.9, kind: 'solid', rail: '#5f574f' }], line: '#b9b2a3' }),
  // Demminer Straße 32 (L) · 7 storeys, 23/34 m · block: ? · seen 2025: the slab crosses Demminer Straße like a bridge
  bx_8: neu('platte70', '#cdc5b4', { base: 'platte70', h0: 4.3, st: 3.1, over: 1, balc: [{ every: 1, w: 0.94, d: 0.9, kind: 'solid', rail: '#574f48' }], line: '#b9b2a3' }),
  // not in the house list · seen 2025: eleven storeys of the 1970s, white and beige, dark balconies in columns
  bslab: neu('platte70', '#d6cfbe', { base: 'platte70', h0: 4.3, st: 3, over: 1, roof: '#8a7d70', overBalc: [{ every: 2, off: 1, w: 0.94, d: 1, kind: 'solid', rail: '#574f48' }], balc: [{ every: 2, off: 1, w: 0.94, d: 1, kind: 'solid', rail: '#574f48' }], line: '#c4bcab' }),
  // not in the house list · seen 2025: red stair towers in front of the slab, one small window to each landing
  bred: neu('treppe', '#b8433c', { base: 'treppe', h0: 3, st: 3, over: 2, yard: '#b8433c', line: '#8f322d', slope: '#5f4a45', roof: '#7a6a60' }),
  // (L) · 1 storeys, 6/6 m · block: 1971-1980 · seen 2025: low row of shops in front of the slab
  bx_9: neu('wall', '#7d5a50', { h0: 4, roof: '#8f7a6c', cornice: 0.35, line: '#c9c5bb' }),
  // 66 (L) · 1 storeys, 7/7 m · block: 1971-1980 · seen 2025: low row, painted shop fronts
  b66: neu('wall', '#6d4f49', { h0: 4.6, roof: '#8f7a6c', cornice: 0.35, line: '#c9c5bb', aus: [[0.5, 'CASINO', '#2b1f33', '#ffd76a']] }),
  // (L) · 1 storeys, 7/7 m · block: 1971-1980 · seen 2025: round end of the low row
  bx_10: neu('wall', '#7d5a50', { h0: 4.6, roof: '#8f7a6c', cornice: 0.35, line: '#c9c5bb' }),
  // (L) · 1 storeys, 5/5 m · block: 1971-1980 · seen 2025: white pavilion with round corners
  bx_11: neu('wall', '#dedbd3', { h0: 3.6, roof: '#a39a90', cornice: 0.3, line: '#efede6' }),
  // (L) · 1 storeys, 4/4 m · block: 1971-1980 · seen 2025: white pavilion with round corners
  bx_12: neu('wall', '#dedbd3', { h0: 3.4, roof: '#a39a90', cornice: 0.3, line: '#efede6' }),
  // 120 (R) · 8 storeys, 21/21 m · block: 1981-1990 · seen 2025: pinkish brick, stone bands
  b120: H(5, 6, 15.1, 20.7, 4.1, { body: 'brickold', col: '#b98d7d', line: '#cdb8a8', base: 'shop', baseCol: '#8a675c', cornice: 0.4, roof: '#8a7d70' }),
  // 121 (R) · 5 storeys, 18/18 m · block: 1981-1990 · seen 2025: white, long bands of windows
  b121: neu('ribbon', '#dad8d2', { h0: 4, st: 3.4, line: '#e9e7e1' }),
  // 122 (R) · 7 storeys, 22/22 m · block: 1981-1990 · seen 2025: beige house with a column of balconies
  b122: neu('platte', '#d8cbb4', { base: 'platte', h0: 3.4, st: 3.06, line: '#e6dcc8', balc: [{ every: 1, w: 0.94, d: 1, kind: 'solid', rail: '#e2d8c6' }] }),
  // 125 (R) · 7 storeys, 27/28 m · block: 1981-1990 · seen 2025: student flats: black glass in long bands, white upright strips, dark red gravel on the roof
  b125: neu('neon', '#3d4044', { base: 'neon', h0: 4.2, st: 3.7, over: 1, yard: '#4a4d50', line: '#d9dadb', roof: '#6d3d36', cornice: 0.1, at: ({ l, front }) => (front && l < 5.5 ? { col: '#4a4d51' } : {}) }),
  // ── Stralsunder Straße to Bernauer Straße ──
  // 128 (R) · 7 storeys, 26/29 m · block: gemischte Baualtersklasse · seen 2025: bank house: pale stone slabs with tall strips of black glass between them
  b128: neu('bank', '#cbcbc8', { base: 'lobby', h0: 5, st: 4.1, line: '#b9b9b6', roof: '#8a5a48' }),
  // 129 (R) · 6 storeys, 19/19 m · block: gemischte Baualtersklasse · seen 2025: panels in pink and white like a chessboard
  b129: neu('platte', '#c08d80', { base: 'platte', h0: 3.6, st: 3.06, line: '#a87468' }),
  // 131+132 (R) · 6 storeys, 19/19 m · block: gemischte Baualtersklasse · seen 2025: lilac grey, small balconies in columns
  b131: neu('platte', '#bdbcc0', { h0: 3.9, st: 3, line: '#d2d0d8', roof: '#7b7e80', balc: [{ every: 3, off: 1, w: 0.6, d: 0.8 }], aus: [[0.3, 'SECOND HAND', '#e8c522', '#1a1a1a'], [0.7, 'GRILL', '#971f2e', '#ffe9c9']] }),
  // 133 (R) · 6 storeys, 18/18 m · block: gemischte Baualtersklasse · seen 2025: pale blue, small gables over the top windows
  b133: neu('platte', '#8fa9c6', { base: 'platte', h0: 3.4, st: 2.94, line: '#dfe5ea', gables: [{ u: 0.5, w: 2.6, h: 1.3, style: null, col: '#c9d8e6' }] }),
  // 134 (R) · 6 storeys, 20/20 m · block: gemischte Baualtersklasse · seen 2025: grey-lilac, small balconies in two columns
  b134: neu('platte', '#c3c1c4', { h0: 3.9, st: 3.2, line: '#d8d5dc', roof: '#7b7e80', balc: [{ every: 3, off: 1, w: 0.6, d: 0.8 }], aus: [[0.4, 'KNEIPE', '#24573f', '#f4eed8']] }),
  // 135+136 (R) · 6 storeys, 20/23 m · block: gemischte Baualtersklasse · seen 2025: corner of Bernauer Straße, grey and brown concrete, set back in many steps
  b135: neu('platte70', '#b3aca6', { h0: 3.8, st: 3.14, line: '#c9c3bb', levels: null, aus: [[0.4, 'BÄCKEREI', '#7a4a22', '#fff1d6']] }),
  // Stralsunder Straße 61 (L) · 8 storeys, 22/32 m · block: 1981-1990 · seen 2025: cream slab of eight storeys, glazed loggias, yellow boxes on the roof
  bx_13: sechzig(27.8, { aus: [[0.5, 'REINIGUNG', '#1f3f63', '#f2efe4']] }),
  // 57 (L) · 8 storeys, 30/30 m · block: 1981-1990 · seen 2025: same slab
  b57: sechzig(26.7),
  // 56 (L) · 8 storeys, 28/28 m · block: 1981-1990 · seen 2025: same slab, low shops in front
  b56: sechzig(24.6, { col: '#d9d3c0', aus: [[0.4, 'KÜNEFE', '#23524c', '#f6e7cf']] }),
  // 55 (L) · 8 storeys, 29/29 m · block: 1981-1990 · seen 2025: same slab, one orange blind
  b55: sechzig(25.6, { col: '#dfd6b8', awn: '#c86a35', awnIf: k => k === 0 }),
  // 54 (L) · 8 storeys, 29/29 m · block: 1981-1990 · seen 2025: same slab
  b54: sechzig(25.3, { col: '#dad5c6' }),
  // 53 (L) · 8 storeys, 26/27 m · block: 1981-1990 · seen 2025: round end at Bernauer Straße, a dark red edge along the roof
  b53: sechzig(26, { line: '#7d3b3a', aus: [[0.5, 'ÇIĞ KÖFTE', '#971f2e', '#ffe9c9']] }),
  // ── The Wall ran here ──
  // 49 (L) · ? storeys, 26/26 m · block: gemischte Baualtersklasse · monument 09040270 · seen 2025: 2010s, pale stone, dark red shutters, a garden on the roof
  b49: neu('rouleau', '#d8cdb9', { h0: 4.6, st: 3.5, bay: 2.45, line: '#cbbfa9', roof: '#8a8f6c', cornice: 0.2 }),
  // 47 (L) · 4 storeys, 16/19 m · block: gemischte Baualtersklasse · seen 2025: white, red tiles, a small square tower on the corner
  b47: H(4, 6, 15, 17.2, 3.9, put('#e3e1da', '#efede6', { slope: '#c0533f' })),
  // 141 (R) · 6 storeys, 17/19 m · block: bis 1900 · seen 2025: white, an ochre storey on top, bare wall to the green strip
  b141: H(4, 7, 19.2, 16.2, 3.6, put('#d9d6cc', '#e6e3da', { slope: GREY, roof: '#77797c', balc: [{ every: 6, off: 3, w: 1.6, from: 1, to: 3, d: 1 }] })),
  // 142 (R) · 5 storeys, 16/16 m · block: bis 1900 · seen 2025: grey-brown, the stucco is gone, flat dark roof
  b142: H(4, 4, 8.9, 15.7, 3.7, put('#a89c8a', '#b9ad9a', { roof: '#5c5e61', slope: GREY, wear: 0.8 })),
  // 143 (R) · 5 storeys, 16/17 m · block: bis 1900 · seen 2025: the same, a little lighter
  b143: H(4, 5, 12, 15.6, 3.7, put('#b3a794', '#c2b7a4', { roof: '#5c5e61', slope: GREY, wear: 0.8 })),
  // 144 (R) · 5 storeys, 23/24 m · block: bis 1900 · seen 2025: cream, a narrow bay
  b144: H(5, 4, 9.4, 22.6, 4.2, old('#d8d0c0', '#e8e1d2', { slope: '#a4443c', bays: [{ u: 0.5, w: 2.6, d: 0.7, from: 0, to: 4, balcony: {} }], aus: [[0.7, 'DÖNER', '#971f2e', '#ffe9c9']] })),
  // 145 (R) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: corner of Rheinsberger Straße, white over a pink stone foot, red tiles, balconies in one column
  b145: H(4, 7, 16.5, 20.2, 4.2, old('#e2e0d9', '#efede6', { baseCol: '#c8a79a', slope: '#b84a3b', balc: [{ every: 7, off: 6, w: 0.95, from: 0, d: 1.1 }] })),
  // 46 (L) · 7 storeys, 23/26 m · block: bis 1900 · seen 2025: front of dark solar panels, a garden on the roof
  b46: neu('solar', '#39434f', { h0: 4.2, st: 3.1, line: '#2d343c', roof: '#7c6a50', yard: '#4a4f55', aus: [[0.3, 'FAHRRAD', '#f2efe4', '#23211f']] }),
  // 45 (L) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: white stucco, nine axes, red tiles, pink awnings
  b45: H(4, 9, 18.9, 20.8, 4.4, old('#dedbd0', '#eeebe2', { slope: '#c65a44', awn: '#b85a68', awnIf: k => k % 4 === 1 })),
  // 44 (L) · 5 storeys, 20/24 m · block: bis 1900 · seen 2025: white corner, red tiles, a terrace cut into the roof
  b44: H(4, 8, 17.1, 20.2, 4.2, old('#e6e4dc', '#f0eee7', { slope: '#c04f40', sill: 1, awn: '#a8465a', awnIf: k => k < 2, aus: [[0.3, 'KNEIPE', '#24573f', '#f4eed8'], [0.7, 'SPÄTKAUF', '#e8c522', '#1a1a1a']] })),
  // ── Rheinsberger Straße to Anklamer Straße ──
  // Rheinsberger Straße 9 (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: grey-green corner, white frames, red tiles
  bx_14: H(4, 4, 8.7, 20.6, 4.2, put('#93a196', '#aab6ab', { slope: '#a4443c' })),
  // Rheinsberger Straße 11 (L) · 5 storeys, 21/22 m · block: bis 1900
  bx_15: H(4, 5, 11, 20.6, 4.2, old('#d9d5c8', '#e8e4d8', {})),
  // 146 (R) · 5 storeys, 18/22 m · block: bis 1900 · seen 2025: white, eight axes, two big skylights
  b146: H(4, 8, 18.8, 18.4, 4, put('#dcdcd8', '#e9e8e3', { slope: '#a8443a' })),
  // 147 (R) · 4 storeys, 16/19 m · block: bis 1900 · seen 2025: white, six axes, red tiles with a row of skylights
  b147: H(3, 6, 12.8, 16, 4.2, old('#dfe0dd', '#eeeeea', { slope: '#a03f36', aus: [[0.6, 'FAHRRAD', '#1f3f63', '#f2efe4']] })),
  // 148 (R) · 4 storeys, 16/19 m · block: bis 1900 · seen 2025: dark ox red, white frames
  b148: H(3, 5, 12.8, 16.1, 4.2, put('#8d5a53', '#a06d65', { slope: '#a8443a', baseCol: '#6b7c74', frame: 'white', ground: 'ssgss' })),
  // 149+150 (R) · 5 storeys, 18/23 m · block: bis 1900 · seen 2025: cream, very long, nine skylights in a row, brown shop fronts at one end
  b149: H(4, 11, 26, 18.4, 4, put('#d6cdb2', '#e3dbc3', { slope: '#a4443c', baseCol: '#bca67e', aus: [[0.3, 'COPYSHOP', '#1f3f63', '#f2efe4']] })),
  // 151 (R) · 5 storeys, 20/25 m · block: bis 1900 · seen 2025: white, eight axes, broad red roof
  b151: H(4, 8, 19.2, 20.4, 4.2, old('#dcdedd', '#ebecea', { slope: '#9d3d36', cornice: 0.6 })),
  // 152 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: dusky rose, two bays the colour of sand with balconies on top
  b152: H(4, 9, 22.6, 22.3, 4.5, old('#a77f78', '#bc968e', { slope: '#7d3a34', roof: '#8f918d', sill: 1, bays: [{ u: 0.27, w: 3.5, d: 0.8, from: 0, to: 3, col: '#c0a993', balcony: {} }, { u: 0.75, w: 3.5, d: 0.8, from: 0, to: 3, col: '#c0a993', balcony: {} }], aus: [[0.5, 'BÄCKEREI', '#7a4a22', '#fff1d6']] })),
  // 153 (R) · 5 storeys, 22/23 m · block: bis 1900 · seen 2025: white, two narrow bays, a long balcony between them, a glass strip under the roof
  b153: { ...H(5, 5, 11.5, 21.9, 4.2, old('#dfe1e0', '#eeefec', { slope: '#6a4038', bays: [{ u: 0.18, w: 2.4, d: 0.7, from: 0, to: 3, balcony: {} }], balc: [{ every: 9, off: 3, w: 2.2, from: 1, to: 1, d: 1.1 }] })), levels: [[0.82, 'stucco'], [1, 'glass']], aus: [[0.4, 'CAFFÈ', '#23211f', '#f3e7c6']] },
  // 154 (R) · 4 storeys, 16/22 m · block: bis 1900 · seen 2025: grey-beige, a slate mansard two storeys high
  b154: H(3, 7, 17.5, 16.2, 4.2, put('#c0b8aa', '#cfc8ba', { slope: DARK, dorm: 4.2, dormCol: '#6b6e72' })),
  // 155 (R) · 4 storeys, 15/20 m · block: bis 1900 · seen 2025: white, dark roof with a wide opening
  b155: H(3, 6, 15.4, 15.3, 4.1, put('#dfe0de', '#ebebe7', { slope: DARK, aus: [[0.7, 'MODE', '#23211f', '#f3e7c6']] })),
  // 156 (R) · 4 storeys, 12/17 m · block: bis 1900 · monument 09011289 · seen 2025: three storeys, ochre brown, two dormers
  b156: H(2, 5, 11.2, 12, 4, old('#b08a62', '#c9a67c', { slope: '#7b3f37', dorm: 5, dormCol: '#8c8f90', ground: 'gssss', aus: [[0.5, 'KUCHEN', '#e58fb0', '#3a1c20']] })),
  // 157 (R) · 5 storeys, 19/22 m · block: bis 1900 · seen 2025: pale grey, dark mansard with a row of skylights
  b157: H(4, 8, 19, 18.6, 4.2, old('#c9cbce', '#dcdddd', { slope: DARK, sill: 1 })),
  // 158 (R) · 5 storeys, 20/20 m · block: bis 1900 · seen 2025: white, five wide axes, grey roof
  b158: H(4, 5, 13.4, 20.5, 4.3, put('#e1e1dd', '#ededE8', { slope: GREY, aus: [[0.3, 'KAFFEE', '#23211f', '#f3e7c6']] })),
  // 159 (R) · 5 storeys, 19/21 m · block: bis 1900 · seen 2025: corner of Anklamer Straße, pale grey stucco, blunt corner, zinc over both ends of the roof
  b159: H(4, 7, 16.7, 18.6, 4.2, old('#c4c5c6', '#d9d9d7', { slope: '#a04a40', gables: [{ u: 0.12, w: 3.4, h: 1.7, shape: 'round', style: null }, { u: 0.86, w: 3.4, h: 1.7, shape: 'round', style: null }], cornice: 0.75, aus: [[0.4, 'FRISEUR', '#f2efe4', '#23211f'], [0.75, 'BURGER', '#971f2e', '#ffe9c9']] })),
  // 43 (L) · 4 storeys, 20/23 m · block: bis 1900 · seen 2025: white corner, blunt edge, new red roof
  b43: H(4, 7, 17.8, 19.9, 4.6, put('#e5e4de', '#efeee8', { slope: '#d2523f', baseCol: '#dcdad2' })),
  // 42 (L) · 6 storeys, 18/20 m · block: bis 1900 · seen 2025: plain cream house of the 1990s, French windows, balconies in the middle, moss on the roof
  b42: H(5, 6, 17.2, 18.3, 3.7, neu('franz', '#d9d2c0', { base: 'shop', line: '#e4decf', roof: '#7f6a48', balc: [{ every: 6, off: 2, w: 1.6, d: 1.1, from: 0 }], awn: '#d8d2c2', awnIf: k => k === 3, aus: [[0.4, 'BÜCHER', '#23211f', '#f3e7c6']] })),
  // 41 (L) · 4 storeys, 18/20 m · block: bis 1900 · seen 2025: white, a red strip along the eaves, a column of balconies
  b41: H(4, 7, 18, 18, 4.1, put('#e1e0da', '#eceae4', { slope: '#b84f3f', roof: '#77797c', balc: [{ every: 9, off: 3, w: 1.9, from: 0, d: 1.1 }] })),
  // 40 (L) · 6 storeys, 18/20 m · block: bis 1900 · seen 2025: white, terrace behind the red edge of the roof
  b40: H(4, 7, 18.6, 17.8, 4, old('#dddcd6', '#ebeae4', { slope: '#b84f3f', roof: '#77797c', sill: 1 })),
  // 39 (L) · 4 storeys, 16/20 m · block: bis 1900 · seen 2025: white and bare, brown window frames, broad red roof
  b39: H(3, 7, 19.3, 15.2, 4.1, put('#e4e1d9', '#eceae2', { slope: '#a8443a', frame: 'brown', aus: [[0.3, 'TORTEN', '#e58fb0', '#3a1c20']] })),
  // 38 (L) · 4 storeys, 18/20 m · block: bis 1900 · seen 2025: cream, five narrow axes, a strip of glass under the tiles
  b38: { ...H(4, 5, 11.2, 17.6, 4.1, old('#dfd3b2', '#ede4ca', { slope: '#b0483c' })), levels: [[0.78, 'stucco'], [1, 'glass']] },
  // 37 (L) · 4 storeys, 17/19 m · block: bis 1900 · seen 2025: peach, green shutters over the shops
  b37: { ...H(4, 5, 12.2, 17, 4.1, old('#e2bfa0', '#efd3b8', { slope: '#b4493c', baseCol: '#d6b092', awn: '#3d6a58', awnIf: k => k !== 2 })), levels: [[0.78, 'stucco'], [1, 'mansarde']], aus: [[0.3, 'TISCHE', '#24573f', '#f4eed8']] },
  // 36 (L) · 5 storeys, 18/20 m · block: bis 1900 · seen 2025: pale cream, a long dormer of glass in the roof
  b36: { ...H(4, 7, 18.7, 17.8, 4.1, put('#e3dcc6', '#eee8d6', { slope: '#c04a3b' })), levels: [[0.8, 'plain'], [1, 'mansarde']], awn: '#5f7a5a', awnIf: k => k === 1, aus: [[0.3, 'BLUMEN', '#24573f', '#f4eed8']] },
  // 35 (L) · 5 storeys, 19/21 m · block: bis 1900 · seen 2025: cream, eight axes, crimson roof over a strip of glass, round gateway
  b35: { ...H(4, 8, 19.6, 18.3, 4.2, old('#e0d2b0', '#ecdfc2', { slope: '#a3323e', sill: 1, ground: 'sssgssss' })), levels: [[0.8, 'stucco'], [1, 'glass']], aus: [[0.3, 'THEATER', '#5a1836', '#ffb8d2'], [0.75, 'PIZZA', '#24573f', '#f4eed8']] },
  // 34 (L) · 4 storeys, 14/20 m · block: bis 1900 · monument 09011288 · seen 2025: three storeys, cream, six grey dormers, round gateway
  b34: H(2, 9, 19.3, 14, 4.8, old('#e2d8bb', '#eee5cd', { slope: '#b8483e', dorm: 3.1, dormCol: '#7f8588', ground: 'sggsssss', cornice: 0.7, aus: [[0.7, 'BÜCHER', '#23211f', '#f3e7c6']] })),
  // 33 (L) · 3 storeys, 12/17 m · block: bis 1900 · seen 2025: three storeys, grey-white and bare, five skylights
  b33: H(2, 9, 19.5, 12.5, 4, put('#d5d5d2', '#e2e1dd', { slope: '#c4503e', ground: 'wwwwwgww' })),
  // (L) · 4 storeys, 16/19 m · block: bis 1900 · seen 2025: narrow and one storey higher, stands at the end of the row beside a gap
  bx_16: H(3, 2, 6.1, 16.1, 4, put('#dcdcd9', '#e8e7e3', { slope: '#c4503e', ground: 'ss' })),
  // ── Anklamer Straße to Invalidenstraße ──
  // Anklamer Straße 14B (L) · 6 storeys, 22/23 m · block: bis 1900 · seen 2025: 1990s corner, white, long loggias, top floors set back
  bx_17: neu('platte', '#e0dfda', { h0: 4, st: 2.93, line: '#eceae5', roof: '#6f7275', top: 'glass', balc: [{ every: 3, off: 1, w: 1.7, kind: 'loggia', rail: '#e6e4de' }], aus: [[0.3, 'KOSCHER', '#1f3f63', '#f2efe4']] }),
  // 30 (L) · 6 storeys, 17/20 m · block: bis 1900 · seen 2025: white, both ends higher and under zinc, red tiles between, a blue door
  b30: H(4, 8, 17.5, 15.8, 3.5, put('#e3e1da', '#edebe4', { slope: '#c44c3c', ground: 'wwwdwwww', doorCol: '#3b66a8' })),
  // 29 (L) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: beige, balconies in the middle, a glazed gable, red mansard
  b29: H(4, 6, 17.1, 20, 4.2, old('#d9cfb8', '#e8dfcb', { slope: '#b5483b', sill: 1, balc: [{ every: 9, off: 2, w: 2.5, from: 0, to: 3, d: 1.2 }], gables: [{ u: 0.48, w: 4.4, h: 2.6 }], awn: '#c98a78', awnIf: k => k > 4 })),
  // 28 (L) · 6 storeys, 20/24 m · block: bis 1900 · seen 2025: twin of 29 in white, a pointed gable
  b28: H(4, 6, 17.2, 20.2, 4.2, old('#e4e2db', '#f0eee8', { slope: '#b8483b', sill: 1, balc: [{ every: 9, off: 2, w: 2.5, from: 0, to: 3, d: 1.2 }], gables: [{ u: 0.48, w: 3.6, h: 3.2 }], aus: [[0.75, 'YOGA', '#8a6aa0', '#f4eed8']] })),
  // 27 (L) · 5 storeys, 21/25 m · block: bis 1900 · seen 2025: blue-white, a tall red mansard with big windows, balconies in the middle
  b27: H(4, 8, 22, 20.6, 4.3, old('#d3d9e0', '#e6eaee', { slope: '#c04a3e', dorm: 4.4, dormCol: '#dfe1e2', balc: [{ every: 9, off: 3, w: 2.6, from: 0, to: 2, d: 1.2 }], aus: [[0.3, 'DELI', '#24573f', '#f4eed8'], [0.7, 'FAHRSCHULE', '#f2efe4', '#23211f']] })),
  // 25A (L) · ? storeys, 3/3 m · block: bis 1900
  b25a: neu('wall', '#9a978f', { base: 'wall', h0: 2.8 }),
  // 26 (L) · 5 storeys, 20/24 m · block: bis 1900 · seen 2025: beige stucco, nine axes, pale red mansard
  b26: H(4, 9, 20.8, 20.2, 4.3, old('#d5c9ae', '#e4dac2', { slope: '#c97a69', cornice: 0.8 })),
  // 25+25A (L) · 6 storeys, 22/25 m · block: bis 1900 · seen 2025: white, thirty metres long, a bay at each end, a curved balcony over the gate, grey roof
  b25: H(5, 6, 12.6, 21.6, 4.1, old('#e3e4e3', '#f0f0ed', { slope: GREY, sill: 1, ground: 'ssgsss', balc: [{ every: 9, off: 2, w: 1.6, from: 0, to: 1, d: 1.3 }], aus: [[0.7, 'UHREN', '#23211f', '#ffd76a']] })),
  // 24 (L) · 6 storeys, 22/24 m · block: bis 1900 · monument 09011303 · seen 2025: pale stone yellow of 1900: a big curved gable, bays and loggias at both sides, red mansard
  b24: H(4, 11, 28.7, 21.4, 4.4, old('#d4ccb0', '#e2dbc2', { slope: '#b8483e', sill: 1, cornice: 0.7, bays: [{ u: 0.2, w: 3.8, d: 0.9, from: 0, to: 3, balcony: {} }, { u: 0.8, w: 3.8, d: 0.9, from: 0, to: 3, balcony: {} }], balc: [{ every: 10, off: 0, w: 0.9, from: 0, to: 3, kind: 'loggia' }], gables: [{ u: 0.5, w: 9.5, h: 3.6, shape: 'round', roof: '#8d9698' }], ground: 'ssssgssssss', aus: [[0.3, 'SPIELZEUG', '#e8c522', '#b3202a'], [0.7, 'CAFÉ', '#f2efe4', '#3a2c20']] })),
  // 23 (L) · 4 storeys, 12/17 m · block: bis 1900 · seen 2025: three storeys, faded pink, brown roof with three small dormers
  b23: H(2, 7, 12.7, 12.6, 4, put('#dcc5b6', '#e8d5c8', { slope: '#5b403b', dorm: 4, dormCol: '#6b5048', ground: 'wwgwwww' })),
  // 22 (L) · 4 storeys, 13/17 m · block: bis 1900 · monument 09011302 · seen 2025: three storeys, ochre, red roof with three grey dormers, gate at the left
  b22: H(2, 5, 12.5, 12.8, 4.2, put('#dfb880', '#ecca97', { slope: '#c44b40', dorm: 4, dormCol: '#8f979c', ground: 'gssss' })),
  // 160 (R) · 7 storeys, 22/26 m · block: bis 1900 · seen 2025: corner of Anklamer Straße, white, dark bands of windows, top floor set back
  b160: neu('ribbon', '#dcddda', { h0: 4.2, st: 3.58, line: '#eceae6', top: 'glass', roof: '#6d5148', aus: [[0.3, 'APOTHEKE', '#f2efe4', '#b3202a'], [0.7, 'ÄRZTEHAUS', '#f2efe4', '#1f3f63']] }),
  // 161 (R) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: pale green-white, eight axes, red tiles
  b161: H(4, 8, 17, 19.8, 4.3, put('#d9ddd3', '#e6e9e0', { slope: '#a8443b', aus: [[0.4, 'RAHMEN', '#f2efe4', '#3a2c20']] })),
  // 162 (R) · 4 storeys, 16/22 m · block: bis 1900 · seen 2025: dark brown, never repainted, small oriel balcony, brown roof
  b162: H(3, 7, 16.7, 16.6, 4.3, put('#7a6860', '#8d7a70', { slope: '#54423f', frame: 'white', wear: 0.9, balc: [{ every: 9, off: 3, w: 1.1, from: 0, to: 0, d: 0.9, kind: 'solid', rail: '#6d5c54' }], aus: [[0.8, 'FEINKOST', '#23524c', '#f6e7cf']] })),
  // 163 (R) · 4 storeys, 18/22 m · block: bis 1900 · seen 2025: white, a ledge under the top storey, two wide dormers
  b163: H(3, 7, 17, 17.4, 4.3, put('#d9dee2', '#eaedee', { slope: '#ac453b', dorm: 7, dormCol: '#6f7477', aus: [[0.4, 'BAR', '#2b1f33', '#ffd76a']] })),
  // 164 (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: lilac blue, white hoods, pink ground floor, dark roof
  b164: H(4, 6, 13.2, 20.6, 4.4, old('#a9b4c6', '#d3d8df', { slope: DARK, baseCol: '#b99a9a', ground: 'gsssss', aus: [[0.6, 'CHAY', '#24573f', '#f4eed8']] })),
  // 165 (R) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: brown plaster, a pale strip in the middle that ends in a round window of zinc
  b165: H(4, 6, 12.9, 19.8, 4.2, put('#a5805e', '#b8946f', { slope: '#c04b3c', gables: [{ u: 0.5, w: 4, h: 3, shape: 'round', col: '#8f979a', roof: '#8f979a', style: 'glass' }], bays: [{ u: 0.5, w: 3.6, d: 0.2, cut: 0.01, col: '#d2c4a8' }], aus: [[0.3, 'WAFFELN', '#e8c522', '#3a2c20']] })),
  // 166 (R) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: new house: black glass in a white frame, a garden above
  b166: neu('night', '#42474a', { base: 'lobby', h0: 4.2, st: 3.85, line: '#e4e5e4', cornice: 0.25, roof: '#8a8f6c', over: 1 }),
  // 167 (R) · 5 storeys, 18/20 m · block: bis 1900 · seen 2025: cream, six axes, grey mansard
  b167: H(4, 6, 12.1, 17.8, 4.1, old('#d8d0ba', '#e6dfcd', { slope: GREY, aus: [[0.6, 'NUDELN', '#971f2e', '#ffe9c9']] })),
  // 168 (R) · 5 storeys, 19/21 m · block: bis 1900 · seen 2025: pale grey-green stucco, red roof
  b168: H(4, 5, 12, 18.6, 4.2, old('#c4c8bb', '#d8dbd0', { slope: '#ae4a40' })),
  // 169 (R) · 4 storeys, 17/19 m · block: bis 1900 · seen 2025: grey-brown, seven axes, red tiles
  b169: H(3, 7, 16.1, 16.8, 4.4, put('#8f7d70', '#a08d7f', { slope: '#ac4a3e', aus: [[0.7, 'MÖBEL', '#f2efe4', '#3a2c20']] })),
  // 170 (R) · 5 storeys, 19/20 m · block: bis 1900 · seen 2025: blue, the middle stands forward under a low gable of tiles, round gateway
  b170: H(4, 5, 11.5, 18.6, 4.2, put('#8ba1bb', '#a9bace', { slope: '#a8443b', bays: [{ u: 0.5, w: 11.3, d: 0.3, cut: 0.01, bay: 2.3 }], gables: [{ u: 0.5, w: 11.5, h: 2.1, d: 0.32, style: null, roof: '#c4604c' }], ground: 'sgsss', aus: [[0.3, 'BLUMEN', '#24573f', '#f4eed8'], [0.8, 'GALERIE', '#f2efe4', '#23211f']] })),
  // 171 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: white stucco, two axes at each end higher and under zinc, red mansard between
  b171: H(4, 9, 19.8, 21.6, 4.6, old('#dde0e2', '#eff0ef', { slope: '#8a4038', cornice: 0.7, bays: [{ u: 0.12, w: 4.4, d: 0.22, cut: 0.01, bay: 2.2 }, { u: 0.88, w: 4.4, d: 0.22, cut: 0.01, bay: 2.2 }], balc: [{ every: 20, off: 4, w: 4.6, from: 0, to: 0, d: 1.1 }] })),
  // 172 (R) · 5 storeys, 18/21 m · block: bis 1900 · seen 2025: grey-white, seven axes, red tiles with four grey dormers
  b172: H(4, 7, 16.3, 18.2, 4.1, put('#cdd3da', '#dfe3e6', { slope: '#b34638', dorm: 4, dormCol: '#9aa3a8', aus: [[0.3, 'KNEIPE', '#24573f', '#f4eed8'], [0.75, 'NÄGEL', '#e58fb0', '#3a1c20']] })),
  // 173 (R) · 5 storeys, 23/26 m · block: bis 1900 · seen 2025: grey-white and smooth, nine axes, red tiles with six grey dormers
  b173: H(5, 9, 21.6, 22.8, 4.6, put('#c9ced4', '#dcdfe1', { slope: '#b8493a', dorm: 3.6, dormCol: '#9aa3a8', aus: [[0.6, 'FITNESS', '#23211f', '#e8c522']] })),
  // 19+21 (L) · 5 storeys, 24/30 m · 1903 · Lachmann;Zauber · monument 09090038 · seen 2025: light brown sandstone, wide piers, three windows between them, round arches on top, slate roof with a strip of skylights, a green copper lantern over the round corner
  b19: { body: 'jandorf', levels: [[0.55, 'jandorf'], [0.83, 'jandorfT'], [1, 'jandorfA']], at: ({ l }) => (l < 4 ? { base: 'jandorf1', levels: [[0.55, 'jandorf1'], [0.83, 'jandorfT'], [1, 'jandorfA']], pil: null } : {}), col: '#a8997f', line: '#b8a98e', base: 'arcade', baseCol: '#9c8d74', h0: 5.2, cornice: 0.9, belt: 0.3, pil: [1, 1, 0.4], slope: '#46474e', slopeSkin: 'bitumen', roof: '#5a5c60', age: 'old', open: 0, flower: 0, yard: '#cfc6b2' },
  // ── Invalidenstraße to Rosenthaler Platz ──
  // 175+176 (R) · 5 storeys, 19/22 m · block: bis 1900 · seen 2025: long corner in brick red plaster, small windows, no ornament, brown roof
  b175: { ...H(4, 8, 22.9, 19.2, 4.4, put('#b98c7a', '#c39a89', { slope: '#5b4742' })), body: 'luke', sill: 0, frame: 'brown', baseCol: '#a67f70' },
  // 177 (R) · 6 storeys, 19/23 m · block: bis 1900 · seen 2025: pale, five axes and one storey more than the neighbours, orange red tiles
  b177: H(5, 5, 10.8, 18.8, 3.9, put('#d3d6da', '#e2e4e5', { slope: '#c65a44', aus: [[0.5, 'BAR', '#23211f', '#f3e7c6']] })),
  // 178 (R) · 6 storeys, 23/24 m · block: bis 1900 · seen 2025: white, small French balconies on the middle axis, the top storey glazed and set back
  b178: { ...H(5, 5, 10.5, 22, 4.3, old('#dfe3e8', '#eef0f1', { slope: '#b9b2a4', balc: [{ every: 9, off: 2, w: 0.7, from: 0, to: 3, d: 0.4 }] })), levels: [[0.82, 'stucco'], [1, 'glass']], aus: [[0.4, 'TABAK', '#24573f', '#f4eed8']] },
  // 179 (R) · 5 storeys, 21/21 m · block: bis 1900 · seen 2025: white, glazed top storey, pale roof
  b179: { ...H(5, 5, 11.3, 21, 4.2, put('#dce0e4', '#eaeced', { slope: '#aaa598' })), levels: [[0.82, 'plain'], [1, 'glass']] },
  // 180 (R) · 5 storeys, 18/21 m · block: bis 1900 · seen 2025: grey-white, five axes, pale tiles
  b180: H(4, 5, 10.8, 18, 4, old('#c9ccd2', '#dcdee0', { slope: '#a39d90', aus: [[0.4, 'KIOSK', '#e8c522', '#1a1a1a']] })),
  // 181 (R) · 6 storeys, 20/22 m · block: bis 1900 · monument 09080358 · seen 2025: grey stone, five wide bays of windows, the middle rises into a round gable
  b181: { body: 'brunnenhof', col: '#a5a39c', line: '#b9b7af', base: 'shop', baseCol: '#96948d', h0: 4.8, st: 3.9, bay: 4.36, pil: [1, 0.55, 0.3], cornice: 0.5, slope: '#4d4541', slopeSkin: 'bitumen', age: 'old', gables: [{ u: 0.5, w: 4.8, h: 3, shape: 'round', style: null, col: '#a5a39c', roof: '#8d9698' }], aus: [[0.2, 'BÜCHER', '#23211f', '#f3e7c6']] },
  // 182 (R) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: dark red, five axes, a set-back storey under green metal, a white awning
  b182: H(5, 5, 11.6, 20, 4, put('#a3746d', '#b2857e', { slope: '#8fa39a', slopeSkin: 'seam', roof: '#6b6d70', awn: '#dcdedd', awnIf: k => k === 4, aus: [[0.2, 'UDON', '#23211f', '#ffd76a']] })),
  // 183 (R) · 5 storeys, 20/22 m · block: bis 1900 · seen 2025: dark grey, ornament and paint flaking, two wide openings in a dark roof
  b183: H(4, 4, 10.2, 19.6, 4.2, old('#7b736b', '#948a7e', { slope: DARK, dorm: 4.6, dormCol: '#9fa79f', wear: 1.2, mend: 2 })),
  // 184 (R) · 5 storeys, 19/22 m · block: bis 1900 · seen 2025: brick red, white frames, red tiles, bare white wall beside the gap
  b184: H(4, 5, 11, 18.4, 4.1, put('#b67f77', '#c48f87', { slope: '#a8443c', frame: 'white', baseCol: '#9c6a63' })),
  // 13 (L) · 5 storeys, 25/26 m · block: bis 1900 · seen 2025: white, seven axes, a red strip under a flat green roof, two grey awnings
  b13: H(5, 7, 14.6, 24, 4.4, old('#dadce0', '#ebecec', { slope: '#c4503e', roof: '#8ba58f', awn: '#5d6166', awnIf: k => k < 2 || k > 4, cornice: 0.5, aus: [[0.5, 'PRALINEN', '#4a2a1c', '#f3d9a8']] })),
  // (L) · ? storeys, 3/3 m · block: bis 1900
  bx_18: neu('wall', '#9a978f', { base: 'wall', h0: 2.8 }),
  // 12 (L) · 7 storeys, 21/24 m · block: bis 1900 · seen 2025: new house, all glass, white ledges folded like paper
  b12: neu('glass', '#c9d2d1', { base: 'lobby', h0: 4.4, st: 3.28, line: '#eceeec', cornice: 0.2, roof: '#6b6d70' }),
  // 11 (L) · 6 storeys, 20/23 m · block: bis 1900 · seen 2025: white, seven axes, dark mansard with one long glazed dormer
  b11: H(5, 7, 15, 19.4, 4, put('#e3e4e2', '#eeeeea', { frame: 'white', slope: DARK, roof: '#55585c', dorm: 9, dormCol: '#cfd2d2', awn: '#3a5a55', awnIf: k => k === 1, aus: [[0.5, 'BAR', '#23524c', '#f6e7cf']] })),
  // 10 (L) · 5 storeys, 18/22 m · block: bis 1900 · seen 2025: dark grey front with one white sentence written across all of it in three lines
  b10: H(4, 6, 14.8, 18.4, 4.2, put('#6d6c69', '#7d7c78', { slope: '#50535c', slopeSkin: 'bitumen', dorm: 7, dormCol: '#c9ccca', frame: 'white', tone: 0, dirt: 0, mend: 0, flower: 0, open: 0, wear: 0.3, awnAuto: 0, ground: 'ssggss', aus: [[0.12, 'PIZZA', '#24573f', '#f4eed8']] })),
  // 186 (R) · 5 storeys, 19/22 m · block: bis 1900 · seen 2025: red-brown, grey mansard
  b186: H(4, 5, 11, 19.4, 4.2, old('#a0675c', '#b57c70', { slope: GREY, sill: 1, aus: [[0.5, 'MODE', '#5a1836', '#ffb8d2']] })),
  // 187 (R) · 5 storeys, 19/24 m · block: bis 1900 · seen 2025: cream, five axes, red tiles with a solar panel
  b187: H(4, 5, 11.7, 17.8, 4.2, old('#d8d0bc', '#e6dfce', { slope: '#a8483d', sill: 1, aus: [[0.4, 'FRISEUR', '#f2efe4', '#1f3f63']] })),
  // 188+189+190 (R) · 6 storeys, 25/27 m · block: bis 1900 · monument 09080366 · seen 2025: dark brown stone, upright piers over five storeys, windows like shallow bays, tall red roof
  b188: { body: 'indus', col: '#71614f', line: '#82725e', base: 'shop', baseCol: '#64553f', h0: 5.1, st: 4.02, bay: 3, pil: [1, 0.62, 0.42], cornice: 1.05, slope: '#9a4438', dorm: 0, roof: '#85837d', age: 'old', open: 0, flower: 0, ground: 'sssssgsssss', aus: [[0.8, 'FRISEUR', '#f2efe4', '#23211f']] },
  // 9 (L) · 5 storeys, 18/19 m · block: bis 1900 · seen 2025: concrete behind milky ribbed plastic, a few panes of clear glass, an open passage
  b9: neu('poly', '#c9d3ca', { base: 'wall', baseCol: '#a9aca6', h0: 3.9, st: 3.7, line: '#aeb8b0', cornice: 0.06, belt: 0.04, roof: '#a8aaa6', top: 'poly', yard: '#a3a49f' }),
  // 8 (L) · 5 storeys, 18/21 m · block: bis 1900 · seen 2025: tan plaster, five axes, a white shop front, brown roof
  b8: H(4, 5, 11.2, 17.6, 3.9, put('#c0a27e', '#ceb08c', { slope: '#543f3b', baseCol: '#dcdcd6', frame: 'white', aus: [[0.4, 'SCHLÜSSEL', '#e8c522', '#1a1a1a']] })),
  // 7 (L) · 5 storeys, 22/25 m · block: bis 1900 · seen 2025: cream, six axes, red tiles, black awning, one of the last houses here with its own mind
  b7: H(5, 6, 14.4, 21.9, 4.1, put('#dcd6bf', '#e8e3d0', { slope: '#cc4438', awn: '#26282b', awnIf: k => k < 4, wear: 1.3, aus: [[0.75, 'LADEN', '#23211f', '#d8432f']] })),
  // 191 (R) · 4 storeys, 20/20 m · block: bis 1900 · seen 2025: pale grey, five axes, yellow ground floor, red mansard with skylights
  b191: H(4, 5, 11.6, 19.8, 4.3, put('#cbc7bf', '#dad6ce', { slope: '#8f3f36', baseCol: '#c9b27a', aus: [[0.5, 'GESCHENKE', '#24573f', '#f4eed8']] })),
  // 6 (L) · 5 storeys, 19/23 m · block: bis 1900 · seen 2025: cream, eight axes, the same red roof as number 7
  b6: H(4, 8, 19.1, 18.9, 4.1, put('#d9d2ba', '#e6e0cc', { slope: '#c9463a', awn: '#4a4d4f', awnIf: k => k > 4, aus: [[0.6, 'BIO', '#24573f', '#f4eed8']] })),
  // 192+193 (R) · 7 storeys, 20/22 m · block: bis 1900 · seen 2025: new house, pale plaster, a block of dark loggias over five storeys
  b192: neu('franz', '#c4c1bf', { h0: 4.2, st: 3.08, line: '#d4d1ce', roof: '#8b8d8c', top: 'glass', at: ({ z, front }) => (front && z < -1257 && z > -1264 ? { body: 'balcony', col: '#5a5c5e', line: '#d4d1ce' } : {}), aus: [[0.4, 'SUSHI', '#23211f', '#ffd76a'], [0.8, 'KAFFEE', '#f2efe4', '#3a2c20']] }),
  // 5 (L) · 5 storeys, 21/23 m · block: bis 1900 · monument 09011301 · seen 2025: sandstone of 1904, a mighty bay under a balcony, loggias beside it, a blue blind
  b5: { ...H(4, 5, 12.7, 20.6, 4.5, old('#c8b695', '#d9c9aa', { slope: '#b04a3c', roof: '#55585b' })), body: 'blocks', awn: '#2f62b0', awnIf: k => k > 3 },
  // 194 (R) · 7 storeys, 23/27 m · block: bis 1900 · seen 2025: new house of 22 metres, grey-pink stone, eight columns of French windows, two dark storeys on top
  b194: neu('franz', '#b9b0aa', { h0: 4.3, st: 3.08, bay: 2.75, line: '#beb4ad', top: 'night', topCol: '#3f4144', roof: '#7f5f48', aus: [[0.5, 'KOSMETIK', '#24573f', '#f4eed8']] }),
  // 4 (L) · 5 storeys, 21/21 m · block: bis 1900 · seen 2025: rose pink, a bay in the middle up to the third floor
  b4: H(4, 6, 13.7, 21, 4.4, old('#c2606f', '#d6808a', { slope: GREY, roof: '#5a5c5f', bays: [{ u: 0.5, w: 3, d: 0.8, from: 0, to: 3, balcony: {} }], ground: 'ssdsss', aus: [[0.8, 'EIS', '#e58fb0', '#3a1c20']] })),
  // 195 (R) · 5 storeys, 23/27 m · block: bis 1900 · seen 2025: orange, dark window frames, a strip of glass under a dark roof
  b195: H(4, 5, 11.2, 20, 4.3, put('#c9793f', '#d68d57', { slope: DARK, frame: 'brown', top: 'glass', topCol: '#55585b', aus: [[0.5, 'REPARATUR', '#1f3f63', '#f2efe4']] })),
  // 3 (L) · 6 storeys, 21/22 m · block: bis 1900 · seen 2025: white, six axes, a dark mansard with five dormers
  b3: H(5, 6, 13, 21, 4.2, put('#e0dfd8', '#ebeae4', { slope: '#4a4b50', dorm: 2.4, dormCol: '#6b6e72', baseCol: '#dcdad2', aus: [[0.4, 'SCHUHE', '#f2efe4', '#23211f']] })),
  // (R) · 5 storeys, 25/25 m · block: bis 1900 · seen 2025: cream, large round arches over two floors, dark red at the eaves
  bx_19: { ...H(4, 5, 11.9, 20.6, 6, old('#d6cbae', '#e5dcc4', { slope: '#7d322f', eave: 20.6, sill: 1 })), base: 'vault', baseCol: '#a99d85', aus: [[0.5, 'BAR', '#5a1836', '#ffb8d2']] },
  // 2 (L) · ? storeys, 25/25 m · block: bis 1900
  b2: neu('hotel', '#d8ccb8', { base: 'lobby', h0: 5.8, st: 2.8, over: 1, line: '#cbbfaa', roof: '#8a7a52' }),
  // 1+2 (L) · 8 storeys, 23/27 m · block: bis 1900 · seen 2025: hotel in pale stone, a rounded end to the square, two floors of glass at street level, the top floor set back
  b1: neu('hotel', '#d8ccb8', { base: 'lobby', baseCol: '#3f4442', h0: 5.8, st: 2.8, line: '#cbbfaa', top: 'glass', roof: '#8a7a52', cornice: 0.2 }),
  // 196 (R) · 5 storeys, 19/24 m · block: bis 1900 · seen 2025: cream, five axes, red tiles, awnings
  b196: H(4, 5, 10.2, 19.4, 4.2, put('#dcd6bf', '#e8e3d0', { slope: '#b8493c', awn: '#8a2f34', aus: [[0.4, 'BURGER', '#971f2e', '#ffe9c9']] })),
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  b19: ['Former Jandorf store', 60, 'Department store of 1904 with a copper lantern on the corner'],
  b188: ['Industriehaus Rosenthaler Tor', 40, 'Workshops behind stone piers, 1911'],
  b181: ['Brunnenhof', 40, 'Shops, workshops and once a cinema, 1909'],
  b9: ['Brunnenstraße 9', 35, 'Concrete, glass and corrugated plastic'],
  b10: ['The house from another country', 35, 'Read the front'],
  b115: ['Brunnenstraße 115', 35, 'The last of the grand houses of 1885 in this part'],
};
