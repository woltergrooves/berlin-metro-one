// Berlin Life — kmallee/houses: how every house of Karl-Marx-Allee looks, from Alexanderplatz (west) to Frankfurter Tor (east). Above each house: what is known (survey, monument office) and "seen 2025", what the official oblique aerial view of 2025 shows (only looked at).
//   Common fields: docs/STREETS.md. Own field fs, read by extras.js: [[kind, x, width, from, to, colour]] things on the street front at city metre x, storey 0 = first above the shops: 'trip' field of narrow windows, lying back · 'erk' the same as a bay that stands out ·
//   'strip' tall ribs in front of a staircase · 'bal' iron balconies · 'bals' solid ones · 'lat' white lattice of balconies · 'log' loggias · 'perg' open row of posts on the top floor. terr: 1 = a terrace with balustrade and urns over the row of shops · fas: [height, colour] white band over a pavilion
const ZINC = '#a9b4bd', DARK = '#5e6162', BROWN = '#8b7c6c', GREY = '#7f8381';
const back = w => !w.front && w.dir === (w.side === 'L' ? 'N' : 'S'), and = (f, g) => w => { const a = f(w), b = g && g(w); return b ? { ...a, ...b } : a; };
/** A palace of tiles. Behind it plain plaster, on the side streets the same tiles without shops. */
const pal = (col, o = {}) => ({ body: 'tile', roofSkin: 'gravel', slope: o.roof || DARK, slopeSkin: 'gravel', col, line: o.line || '#e4dccb', base: 'shopk', baseCol: '#cbbfa7', h0: 5.2, cornice: 0, belt: 0.32, roof: DARK, zinc: ZINC, crown: 1, close: 210, ...o, at: and(w => (w.y0 > 15 && (w.dir === 'E' || w.dir === 'W') ? { body: 'blind' } : back(w) ? { body: 'rear', col: o.rear || '#ddd6c6', base: 'rear', baseCol: null, h0: 4 } : null), o.at) });
/** Block C and the middle of E: the shops stand out as a terrace, the front above lies back. */
const terr = (col, o = {}) => pal(col, { terr: 1, base: 'terr', h0: 14, roof: BROWN, ...o, at: and(w => (w.y0 < 1 && back(w) ? { body: 'rear', base: 'rear', h0: 4 } : null), o.at) });
/** A slab of 1960 to 1964 (type QP): big panels with pale small tiles, one window in each, blank gables, grey porches. */
const qp = (o = {}) => ({ body: 'qp', col: '#d3cfc2', line: '#c4c1b7', cornice: 0.2, roof: GREY, slope: o.roof || GREY, slopeSkin: 'bitumen', ...o, at: and(w => (w.l > (w.dir === 'E' || w.dir === 'W' ? 2.8 : 4.1) && w.l < 5.3 && w.y0 < 1 ? { body: 'blind', col: '#a3a29a', cornice: 0 } : w.dir === 'E' || w.dir === 'W' ? { body: 'blind' } : back(w) ? { body: 'qpn' } : null), o.at) });
/** Its balconies: parapets of concrete, dark behind them. */
const bk = (col = '#dfded8') => ({ body: 'loggia', col, cornice: 0, roof: '#a5a7a3', slope: '#a5a7a3', slopeSkin: 'bitumen', close: 90, at: w => (w.l < 2.6 ? { body: 'blind', col: '#c9c8c1' } : null) });
/** A pavilion: glass to the street, closed and tiled in yellow behind. */
const pav = (glass, wall, o = {}) => ({ body: 'show2', col: '#e6e6e0', base: 'show', h0: 4.3, st: 3.4, line: '#eeeeea', cornice: 0, belt: 0.12, roof: '#8f9390', slope: o.roof || '#8f9390', slopeSkin: 'bitumen', fas: [0.95, '#efefea'], ...o, at: and(w => (glass(w) ? null : { body: 'blind', base: null, col: wall }), o.at) });

export const LOOK = {
  // ── North side from Alexanderplatz to Strausberger Platz ──
  // 1 · 11 storeys, 39 m · Haus der Statistik, 1970 · seen 2025: being rebuilt, new white front with dark panes and ochre panels scattered over it, ground floor open between posts, stair tower in scaffolding, white letters on the roof edge
  k1: { body: 'hds', col: '#e6e6e1', base: 'show', baseCol: '#cfcfca', h0: 5.2, line: '#d9d9d4', cornice: 0.25, belt: 0.1, roof: '#90958f', slope: '#90958f', slopeSkin: 'seam', at: w => (w.x > 678 ? { body: 'blind', col: '#c9c3b4', base: 'blind' } : null) },
  // 3 · 6 storeys, 22 m, trapeze · 1913, "Haus der Gesundheit", sandstone, after the war two storeys more · seen 2025: brown stone piers through four floors, arcade below, steep dark blue roof with two gables of glass, back of yellow-brown plaster
  k3: { body: 'pier', col: '#ab9471', line: '#b9a380', base: 'pass', baseCol: '#a98f6a', h0: 5, st: 4.25, cornice: 0.7, belt: 0.3, pil: [1, 0.95, 0.42], roof: '#9aa39f', slope: '#474b5e', slopeSkin: 'seam', top: 'rear', topCol: '#a9977a', yard: '#b7a27c', at: w => (w.front ? null : { body: 'rear', col: '#b9a581', base: 'rear', pil: null, h0: 4 }) },
  // 5-11, 19-25 · 10 storeys, 31 m, 80 m long · 1960 to 1964, team Kaiser · seen 2025: grey-white panels, 22 axes, two groups of balconies, a column of balconies on each gable, 4 porches; roof of 5 blue-black, of 19 grey
  k5: qp({ roof: '#4c4f5a' }), k5b: bk(), k19: qp({ col: '#d8d3c5', roof: '#6a6e70' }), k19b: bk('#e2ded3'),
  // 31 · 13 storeys and a stone base, 49 m · town hall of Mitte, 1996-98 in the size of the old hotel · seen 2025: blue-grey bands and pale rows of windows, beige stone below, long canopy
  rathaus: { body: 'rath', col: '#8fabb6', line: '#c9c3b2', base: 'terr', baseCol: '#cdc4af', h0: 8.9, cornice: 0.35, belt: 0.3, roof: '#a19a8c', slope: '#a19a8c', slopeSkin: 'gravel', at: w => (w.l < 15.6 && (w.dir === 'E' || w.dir === 'W') && w.y0 > 2 ? { body: 'blind', col: '#6f93a3' } : w.y0 < 1 && w.z < -188 ? { body: 'blind', col: '#dcdad2', base: null } : null) },
  // 33 · Kino International, 17 m · 1963, Josef Kaiser · seen 2025: under repair, scaffolding and white cloth; open again since 2026, so shown without them: hall of pale stone, glass foyer hanging over the pavement
  k33: { body: 'foyer', col: '#d9d2bf', base: 'under', baseCol: '#8f897c', h0: 5.4, line: '#e4decd', cornice: 0.3, belt: 0.3, roof: '#b4bdb9', at: w => (w.dir === 'S' ? null : { body: 'wall', levels: null, ...(w.dir === 'N' ? { base: 'blind' } : { base: 'wall', baseCol: '#a39d8f' }) }) },
  // 35 · 2 storeys · the milk bar "Mokka-Milch-Eisbar", 1960s · seen 2025: glass to the avenue, yellow tiles behind, folded roof of pale sheet metal, letters on the edge
  k35: pav(w => w.dir === 'S' || w.dir === 'W' && w.z > -82, '#cdb06a', { slope: '#a9b6c0', slopeSkin: 'seam', roof: '#a9b6c0' }),
  // 37-43 · 10 storeys, 31 m (added: was missing in the list) · seen 2025: like 5, the red and white letters of an old roof advertisement for lorries still stand on it
  k37: qp({ col: '#d1cbbb', roof: '#6f7372' }), k37b: bk('#dedbd0'),
  // 45 · 2 storeys · "Kunst im Heim", today Galerie Capitain Petzel · seen 2025: glass behind thin posts, folded grey roof, long wing to the back
  k45: pav(w => w.dir === 'S' || w.l < 13 && w.z > -31, '#d3d0c6', { h0: 5, st: 4.6, slope: '#9ea7a3', slopeSkin: 'seam', roof: '#9ea7a3', fas: [0.8, '#dfdfd9'] }),
  // 47-51 · 8 storeys, 26 m · seen 2025: the same panels, 18 axes, right behind Haus Berlin
  k51: qp({ roof: '#75776f' }), k51b: bk('#d9dad5'),

  // ── South side from Alexanderplatz to Strausberger Platz ──
  // 4-10, 14-20, 24-30, 38-44 · 10 storeys, 31 m · seen 2025: grey in the shade, two groups of balconies to the avenue, four porches; on the roof of 38 the thin letters of a Bulgarian advertisement
  k4: qp({ col: '#d0cdc3', roof: '#8d8f89' }), k4b: bk('#d3d4d0'), k14: qp({ col: '#cdcac0', roof: '#92948c' }), k14b: bk('#d6d5cf'), k24: qp({ col: '#d3d1ca', roof: '#8b8e86', at: w => (w.dir === 'N' && (w.x < 831 || w.x > 899) ? { body: 'qp', col: '#d3d1ca' } : null) }), k24b: bk('#cfd1cd'), k38: qp({ col: '#cfcbc0', roof: '#83867f' }), k38b: bk('#c5cfd0'),
  // 32 · 2 storeys · flower shop "Interflor", today Camp4 · seen 2025: glass, white edge with letters all round, yellow walls to the back, grey roof
  k32: pav(w => w.front || w.dir === 'E', '#d0b255', { roof: '#7d8480' }),
  // 34 · Café Moskau, 1961-64, two storeys round a yard · seen 2025: grey roof with a square court, white edge, letters, a screen of pierced concrete to the west
  k34: pav(w => w.front || w.dir === 'W' && w.z < 5 || w.dir === 'E' || w.x > 960 && w.x < 998 && w.z > -10 && w.z < 12, '#d8d4c8', { h0: 5, st: 4.4, roof: '#7b7d7b', fas: [1.1, '#e9e9e3'], at: w => (w.x < 966 && w.z < -15 ? { body: 'blind', base: null, col: '#dedbd0' } : w.z > 20 ? { body: 'blind', base: null, col: '#cfcabd' } : null) }),
  // the link and 36, "Salon Babette" · 1 and 2 storeys · seen 2025: flat glass cube, joined to Café Moskau by a passage
  kx_3: { body: 'show2', col: '#d5d3cb', cornice: 0.15, roof: '#7d7f7c', slope: '#7d7f7c', slopeSkin: 'bitumen' }, k36: pav(() => true, '#d5d3cb', { h0: 3.5, st: 3.2, roof: '#83857f' }),
  // 46 and its wing · "Schuhhaus Zentrum", today a bicycle shop · seen 2025: glass, white edge, plain wing
  k46: pav(w => w.front || w.dir === 'E' && w.z < 62, '#d3cfc3', { h0: 4, st: 3.2, roof: '#8b8d88' }), kx_4: { body: 'show2', col: '#dcd9cf', st: 3.6, cornice: 0.2, roof: '#8b8d88', at: w => (w.dir === 'W' ? { body: 'blind' } : null) },
  // 48-52 · 8 storeys, 26 m · seen 2025: like 47
  k48: qp({ col: '#cbc9c1', roof: '#8a8c86' }), k48b: bk('#c3cbd0'),

  // ── Strausberger Platz, 1952-55, Hermann Henselmann ──
  // 19 (Haus des Kindes) and 1 (Haus Berlin) · 13 and 14 storeys, 28.5, 42 and 50 m, two setbacks with terraces · seen 2025: pale sand tiles, arcade of round arches, a row of small square windows, five broad axes with blue-grey glass, a band of tall narrow windows at the top
  ...Object.fromEntries([['kx_5', '#ded3b9'], ['kx_6', '#e1d5b9']].map(([id, col]) => [id, pal(col, { body: 'tilen', base: 'arch', baseCol: '#c4b69a', h0: 6.8, line: '#ded3b8', roof: '#8f8c84', at: w => (w.y0 > 40 && w.dir !== 'E' && w.dir !== 'W' ? { body: 'big', col: '#dcd8ca' } : w.y0 < 1 && w.z > 126 && w.x < 1236 ? { body: 'rear', base: null } : { body: 'tilen', col, base: 'arch', h0: 6.8 }), fs: [0, 1, 2, 3, 4].map(i => ['big', (id === 'kx_5' ? 1230 : 1252) + i * 5.4, 3.6, 1, 5]) })])),
  // 2-6 and 7, 8 (north), 9 and 10 (heads), 11-14, 15-18 (south) · 8 storeys, 31 m, bent round the place · seen 2025: sand stone and tiles, dark stacks of narrow windows, arcades below, thick posts at the corners; many tiles gone from the head of 9, patched with grey
  kx_7: pal('#dacdb3', { body: 'tilen', base: 'pass', roof: '#85857f', fs: [[1303], [1315], [1327], [1339]].map(([x]) => ['trip', x, 3.4, 0, 6, '#c5b89e']) }),
  kx_8: pal('#dbcdb1', { body: 'tilen', base: 'pass', roof: '#83857f' }), kx_9: pal('#dacbaf', { body: 'tilen', base: 'pass', roof: '#83857f', fs: [['trip', 1424, 3.4, 0, 6, '#c6b89c']] }), sp8: pal('#d9caae', { body: 'tilen', base: 'pass', roof: '#6d6f6d', fs: [['trip', 1443, 3.4, 0, 6, '#c6b89c']] }),
  sp12: pal('#d6cab0', { body: 'tilen', base: 'pass', roof: '#75766f', fs: [1376, 1392, 1411].map(x => ['trip', x, 3.4, 0, 6, '#c2b59b']) }), sp15: pal('#d5c9af', { body: 'tilen', base: 'pass', roof: '#7a7c76', fs: [1264, 1277, 1291].map(x => ['trip', x, 3.4, 0, 6, '#c1b49a']) }),
  kx_10: pal('#d8c9ac', { h0: 5.4, roof: '#6d6f6d', body: 'tilep' }), kx_11: pal('#dbc8a5', { h0: 5.4, roof: '#6d6f6d', body: 'tilep' }),

  // ── Block B, 1952, team Egon Hartmann: rather plain ──
  // 53-57, 59+61, 63-67 and the head in Lebuser Straße · 8 and 9 storeys · seen 2025: grey-cream tiles, stacks of sand-coloured balconies, flat bays with narrow windows, an ochre strip between the windows of the top floor, shops behind square posts, six posts at the way through in the middle
  k53: pal('#d9d3c4', { base: 'pass', roof: '#5b5e5f', ochre: 1, fs: [...[1463, 1472, 1488, 1496, 1512, 1520].map(x => ['bals', x, 3.4, 1, 5]), ['erk', 1479.5, 4.4, 0, 6], ['erk', 1504, 4.4, 0, 6]] }),
  k61: pal('#dbd5c6', { base: 'pass', roof: '#5b5e5f', ochre: 1, fs: [...[1538.6, 1571, 1580].map(x => ['bals', x, 3.4, 1, 5]), ['erk', 1559.5, 5, 0, 7, '#cdbb97']] }),
  k67: pal('#d8d2c3', { base: 'pass', roof: '#5b5e5f', ochre: 1, fs: [...[1597, 1614, 1638].map(x => ['bals', x, 3.4, 1, 5]), ['erk', 1605.5, 4.4, 0, 6], ['erk', 1628.5, 4.4, 0, 6]] }), kx_12: pal('#dbd5c6', { roof: BROWN, base: 'pass', ochre: 1, fs: [['bals', 1655, 5, 2, 5]] }),
  // 54-68 and Andreasstraße 46 · 8 storeys, middle 9 · seen 2025: the same in the shade, tall ribbed strips before the stairs, iron balconies in threes, sun sails on the terrace of the middle
  k54: pal('#d8d2c5', { base: 'pass', roof: '#6b6d6b', at: w => (w.y0 > 2 ? { body: 'tile' } : w.l > 55 && w.front ? { base: 'pass', h0: 6 } : null), terr: 1, fs: [...[1457, 1481, 1504, 1530, 1555, 1581, 1603, 1624].map(x => ['strip', x, 3.2, 1, 6]), ...[1450, 1467, 1490, 1497, 1542.5, 1592, 1613, 1642].map(x => ['bal', x, 3.4, 2, 4])] }),
  // Blumenstraße 49 · 5 storeys, corner house of about 1900 · seen 2025: cream stucco, mansard of red sheet metal with white dormers, a red cap on the corner bay
  kx_13: { body: 'stucco', col: '#e8decb', base: 'stucco', h0: 4.4, st: 3.9, sill: 2, cornice: 0.6, slope: '#b8433c', slopeSkin: 'seam', roof: '#8c8d89', topCol: '#b8433c', yard: '#e3ddd0' },

  // ── The gap filled in the 1970s ──
  // 69A-F · 10 storeys, 31 m, a yard open to the north · seen 2025: white panels, stacks of loggias with coloured blinds, blank white ends, grey roof
  k69f: { body: 'p2', col: '#dfdfda', line: '#cfcfca', cornice: 0.2, roof: '#96978f', slope: '#96978f', slopeSkin: 'bitumen', at: w => (w.l < 4 ? { body: 'blind' } : w.dir === 'S' && w.l > 6.9 && w.l < 7.6 ? (w.x < 1713 || w.x > 1864 ? { body: 'blind' } : { body: 'p2l', col: '#d3d6d5' }) : null) },
  // 70A-I · 10 storeys, 190 m, in three steps · seen 2025: grey-white, nearly white roof, two dark stacks of loggias in each outer part, a fountain garden in front
  k70a: { body: 'p2', col: '#d9dad7', line: '#c8c9c6', cornice: 0.2, roof: '#c9c8c0', slope: '#c9c8c0', slopeSkin: 'bitumen', at: w => (w.l < 4 ? { body: 'blind' } : null), fs: [1703, 1721, 1831, 1850].map(x => ['log', x, 6.8, 1, 9]) },

  // ── Block C, 1952, team Richard Paulick: the grandest, seven storeys at the ends, nine in the middle ──
  // 72-76 with Koppenstraße 32, 33 · seen 2025: row of shops as a terrace with urns, sand-grey tiles, three darker fields of narrow windows, brown roof with turquoise glass between small roof houses
  k72: terr('#d3cabb', { fs: [1936, 1956, 1976].map(x => ['trip', x, 3.6, 0, 4, '#bdb19d']) }),
  // 78-84 · seen 2025: the middle, lying back; a pale centre of three broad axes, a loft with an open row of posts, wide shop windows between piers, a porch with columns; here was the Karl-Marx-Buchhandlung
  k78: terr('#d5ccbb', { base: 'terr2', roof: '#93806f', at: w => (w.y0 > 30 ? { body: 'pergola', col: '#e0dccf' } : null), fs: [...[2004.5, 2028, 2052.5, 2076.5].map(x => ['trip', x, 3.6, 0, 5, '#bdb19d']), ['avant', 2040.5, 12.6, 0, 5, '#e4dece']] }),
  // 86-90 with Straße der Pariser Kommune 43 · seen 2025: the mirror image of 72
  k86: terr('#d4cbba', { fs: [2107, 2128.5, 2150].map(x => ['trip', x, 3.6, 0, 4, '#bdb19d']) }),
  // 71-75 · 7 storeys · seen 2025: warm sand tiles, terraces full of plants and parasols, zinc edge, brown gravel roof with small pink roof houses · guess: where the fields of narrow windows are
  k75: terr('#dcd0ba', { roof: '#8f7f6f', fs: [1966, 1982, 1998].map(x => ['trip', x, 3.6, 0, 4, '#c9bca4']) }),
  // 77-85 (added: was missing in the list) · 9 storeys, 34 m · seen 2025: two white lattices of balconies, a raised centre with broad windows, a white row of posts below the roof, red awnings, a porch of double columns with a terrace on it
  k77: terr('#ddd2bc', { base: 'terr2', roof: '#87786a', at: w => (w.y0 > 10 && w.l > 13 && w.l < 14.5 ? { crown: 0 } : null), fs: [...[2019, 2028.5, 2086.5, 2096].map(x => ['trip', x, 3.4, 0, 5, '#cabda5']), ['lat', 2041.5, 5, 0, 4], ['lat', 2072.5, 5, 0, 4], ['perg', 2046.6, 23.4, 7, 7, '#e6e2d6'], ['perg', 2071.4, 20, 7, 7, '#e6e2d6']] }),
  // 87-91B · seen 2025: like 71, dark red awnings of the restaurant on the corner, the wing round the corner has the same terrace
  k91b: terr('#dcd1bb', { roof: '#8f7f6f', fs: [2127, 2141, 2156].map(x => ['trip', x, 3.6, 0, 4, '#c9bca4']) }),
  // small house between C and D · 7 m · guess: a kiosk of plain plaster
  kx_14: { body: 'wall', col: '#c9c2b2', base: 'show2', h0: 3.2, cornice: 0.2, roof: DARK },
  // 90A-C · tower of 14 storeys, 53 m, 1990s · seen 2025: a bent front of dark glass, wings of pale stone, green roofs
  k90a: { body: 'curt', col: '#4d5a60', line: '#7b868a', base: 'show', baseCol: '#8f9291', h0: 7, cornice: 0.2, belt: 0.15, roof: '#81836d', slope: '#81836d', slopeSkin: 'gravel', at: w => (w.z > 396 ? { body: 'punch', col: '#cfc8b9', baseCol: '#c1b9a8', h0: 4.8 } : null) },

  // ── Block D, 1952, team Kurt Leucht: the shortest ──
  // 93, 93A, 93B, a head with a porch · 8 storeys · seen 2025: honey-coloured tiles, solid balconies in the middle, a low porch in front of the ground floor (Computerspielemuseum)
  k93b: pal('#e0d0b1', { body: 'tilep', baseCol: '#cbb898', roof: '#6d706d', terr: 1, at: w => (w.y0 > 2 && w.dir === 'S' ? { body: 'tilep' } : null), fs: [['bals', 2280, 4.6, 1, 4]] }),
  // 95-103B · 8 storeys, 111 m · seen 2025: honey tiles, ochre bays of terracotta colour, broad solid balconies in threes
  k103b: pal('#e1d2b4', { body: 'tilep', baseCol: '#cbb898', roof: '#6d706d', fs: [...[2306.5, 2334, 2357, 2378].map(x => ['erk', x, 4.2, 1, 5, '#d0ab74']), ['bals', 2345, 8.6, 2, 4], ['bals', 2367, 8.6, 2, 4], ['bals', 2396, 4.6, 1, 4]] }),
  // 92-100 · 7 storeys, heads 8 · seen 2025: the same in grey light, dark fields at both sides, iron balconies in the middle
  k92: pal('#d9cfba', { body: 'tilep', baseCol: '#c8bba1', roof: '#7b807b', fs: [['trip', 2289, 4, 1, 4, '#a98f69'], ['trip', 2322, 4, 1, 4, '#a98f69'], ['bal', 2301, 3.2, 2, 4], ['bal', 2309.5, 3.2, 2, 4]] }),
  // 102, 104 and 126, 128 · 5 storeys · 1949-51, Ludmilla Herzenstein, houses with open galleries from before the palaces · seen 2025: white galleries over the whole length, rose-white ends, pale roof, hidden behind a row of poplars
  ...Object.fromEntries([['k102', '#e9e6df', '#a9b3a9'], ['k126', '#e4e1d8', '#a7aca9']].map(([id, col, roof]) => [id, { body: 'gallery', col, line: '#efeee9', base: null, cornice: 0.35, roof, slope: roof, slopeSkin: 'seam', at: w => (w.dir === 'N' && w.l > 12 ? null : w.l < 8 ? { body: 'blind', col: '#e0cfc6' } : { body: 'rear', col: '#e2dace' }) }])),

  // ── Block E, 1952, team Hanns Hopp: 300 metres ──
  // 105, 105A and 131, 131A, the heads · 8 storeys · seen 2025: ochre-brown tiles, a stack of balconies in the middle, a porch with columns (131 has a mosaic)
  k105a: pal('#dbc8a6', { body: 'tilen', base: 'shopk', h0: 5.6, roof: '#7b7d79', fs: [['bal', 2498, 3.4, 2, 6]] }), k131: pal('#dbc8a6', { body: 'tilen', h0: 5.6, roof: '#a69d90', fs: [['bal', 2761, 3.4, 2, 6]] }),
  // 107, 109 and 127, 129 · 6 storeys and an attic · seen 2025: long rows of even windows, two bays each, brown roofs · the survey has 127, 129 only 3 m high, set right by hand
  k109: pal('#dccaa8', { body: 'tilen', roof: '#96887a', attic: 1, fs: [['erk', 2511, 4, 0, 4, '#cfb081'], ['erk', 2537, 4, 0, 4, '#cfb081']] }), k129: pal('#dccaa8', { body: 'tilen', roof: '#7c7f7c', attic: 1, fs: [['erk', 2717, 4, 0, 4, '#cfb081'], ['erk', 2743, 4, 0, 4, '#cfb081']] }),
  // 111-125 · 8 and 9 storeys, 163 m · seen 2025: a terrace over the shops along the whole middle, four ochre bays, two stacks of dark balconies, broad balconies at both ends, flats on the roof behind glass
  k125: pal('#ddccab', { body: 'tilen', base: 'pass', h0: 6.4, roof: '#5f625f', terr: 1, attic: 1, fs: [...[2596, 2609, 2646, 2658].map(x => ['erk', x, 4, 0, 5, '#cfb081']), ...[2620.5, 2633].map(x => ['bal', x, 4.2, 0, 4]), ['bal', 2575, 4, 1, 3], ['bal', 2679, 4, 1, 3], ['bal', 2555, 8.6, 2, 3], ['bal', 2698, 8.6, 2, 3], ['strip', 2582.5, 2.4, 0, 5], ['strip', 2673, 2.4, 0, 5]] }),
  // 106 and 124, the heads · 8 storeys · seen 2025: gardens on the flat roof, balconies in the middle, brown-grey tiles
  k106: pal('#d6c8ae', { body: 'tilen', h0: 5.6, roof: '#77786f', fs: [['bal', 2506, 3.4, 2, 6]] }), k124: pal('#d6c8ae', { body: 'tilen', h0: 5.6, roof: '#7f8566', fs: [['bal', 2718, 3.4, 2, 6]] }),
  // 108, 110 and 120, 122 · 6 storeys and an attic · seen 2025: even rows, two darker fields, light band under the roof
  k108: pal('#d5c7ad', { body: 'tilen', roof: '#85867f', attic: 1, fs: [['trip', 2526, 4, 0, 4, '#b9a27c'], ['trip', 2553, 4, 0, 4, '#b9a27c']] }), k120: pal('#d5c7ad', { body: 'tilen', roof: '#85867f', attic: 1, fs: [['trip', 2674, 4, 0, 4, '#b9a27c'], ['trip', 2697, 4, 0, 4, '#b9a27c']] }),
  // 112-118 · 9 storeys in the middle · here the first stone was laid on 3 February 1952 · seen 2025: three floors of very broad balconies in the centre, stacks of balconies on both sides, shops in a row that stands out
  k112: pal('#d4c6ac', { body: 'tilen', base: 'pass', h0: 6.6, roof: '#8f918b', terr: 1, attic: 1, fs: [['bal', 2611, 13, 2, 4], ['trip', 2596, 4, 1, 5, '#b9a27c'], ['trip', 2627, 4, 1, 5, '#b9a27c'], ...[2568, 2578.5, 2645, 2655.5].map(x => ['bal', x, 3.4, 1, 5])] }),

  // ── Kosmos and Block F, 1952-54, team Karl Souradny ──
  // 131A · Kosmos, cinema of 1962 by Josef Kaiser (added: was missing in the list) · seen 2025: an egg-shaped hall of pale panels behind a low foyer of glass and white walls, lawns on the roofs of the later halls
  kosmos: { body: 'wall', col: '#c9c5b9', base: null, cornice: 0.15, line: '#d9d7cf', roof: '#7b837f', slope: '#7b837f', slopeSkin: 'bitumen', at: w => (w.y0 > 2 ? { topCol: '#bfbab0' } : w.front && w.l > 30 ? { body: 'show', col: '#e8e7e2' } : { col: '#dcdad3' }) },
  // two small houses before it · way down to the garage · seen 2025: dark slate, flat roof with a light in it
  kx_15: { body: 'show2', col: '#5b6268', line: '#7a8085', cornice: 0.2, roof: '#55595c' },
  // 133 and 132, the heads · 9 and 8 storeys · seen 2025: pale tiles, a flat bay of triple windows through three floors, a glass room on the roof of 133, a dark joint to the long front
  k133: pal('#d5cebb', { h0: 5.4, roof: '#777c79', body: 'tile', fs: [['avant', 2871, 7.4, 2, 5, '#e2dcca']] }), k132: pal('#cfc3a9', { h0: 5.4, roof: '#b5aca0', body: 'tile', fs: [['avant', 2881, 7.4, 2, 5, '#dcd2ba']] }),
  // 135-143 and 134-140 (added) · 8 storeys · seen 2025: pale, even, three times the same length · to the avenue the district friedrichshain has its own front before them, ours is the back, the sides and the roof
  k143: pal('#d9d1bd', { roof: '#5f6362', crown: 0, at: w => (w.front && w.l > 100 ? { body: 'blind', base: 'blind', cornice: 0 } : null) }), k134: pal('#d6ceb9', { roof: '#6f736f', crown: 0, at: w => (w.front ? { body: 'blind', base: 'blind', cornice: 0 } : null) }),

  // ── Frankfurter Tor, 1955-60, Hermann Henselmann; the towers with the domes stand in friedrichshain ──
  // 1, 2 and 8, 9 · 7 storeys · seen 2025: pale cream tiles, plain windows, tall square posts below, loggias under the roof
  kx_16: pal('#dcd6c5', { body: 'tilep', base: 'terr', h0: 7.4, baseCol: '#cfc8b6', roof: '#6b6f6e', fs: [] }), kx_18: pal('#d9d3c2', { body: 'tilep', base: 'terr', h0: 7.4, baseCol: '#cbc4b2', roof: '#73777a', fs: [] }),
  // beside 9 · Neon Wood · 7 storeys, new · seen 2025: white with broad bands of windows, grey roof full of machines
  kx_17: { body: 'grid', col: '#e4e4e0', base: 'show', h0: 4.4, st: 3.7, cornice: 0.25, belt: 0.1, roof: '#d5cfc4', roofSkin: 'gravel', slope: '#d5cfc4', slopeSkin: 'gravel' },
  // 6, 7 and Frankfurter Allee 2 · 8 storeys · 1954-56, team Hanns Hopp, precast parts · seen 2025: pale at the corner, sand further on, terrace over the shops, broad stairs and four square posts to Warschauer Straße
  kx_19: pal('#d6cfbd', { body: 'tilep', base: 'pass', h0: 9.6, roof: '#6d716f', terr: 1, at: w => (w.x > 3150 ? { col: '#cdbf9f' } : null) }),
  // 3, 4, 5 with Frankfurter Allee 1 · 7 storeys, the shop house of 1960 with a gable of glass (Humana) · seen 2025: cream at the corner, rose tiles along Frankfurter Allee, broad windows and solar panels on the shop house
  kx_20: pal('#ddd8c9', { body: 'tilep', base: 'pass', h0: 6.4, roof: '#75797a', terr: 1, at: w => (w.x > 3158 && w.z > 415 ? { col: '#d8bcab', body: 'tilep' } : w.z < 374 && w.dir === 'S' ? { body: 'stone', base: 'show', h0: 5.6 } : null) }),
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  k33: ['Kino International', 45, 'The foyer hangs over the pavement. So do the people waiting for the late show.'], k34: ['Café Moskau', 45, 'Two floors of glass round a garden, with a satellite on the roof.'], kx_6: ['Haus Berlin', 45, 'One of two towers that guard the round place. They have been staring at each other since the fifties.'], kx_5: ['Haus des Kindes', 40, 'Once a department store only for children, with a puppet theatre upstairs.'],
  k77: ['Block C', 60, 'A palace with 9 storeys and letter boxes. Workers were meant to live like this.'], k78: ['Karl-Marx-Buchhandlung', 40, 'The books are gone, the letters over the windows have stayed.'], k72: ['Café Sibylle', 30, 'A milk bar of the fifties. The ceiling remembers it.'], k125: ['Block E', 60, 'Three hundred metres of tiles. Postmen here have good calves.'], kosmos: ['Kosmos', 45, 'A cinema shaped like an egg behind a wall of glass.'], k102: ['Laubenganghaus', 35, 'The modest house from before the palaces. They planted poplars in front of it.'],
};
