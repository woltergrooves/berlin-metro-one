// Berlin Life — frankfurter/houses: how every house of Frankfurter Allee looks, from one end to the other. The line above a house says what is known for certain, "seen 2025" is what the oblique aerial photos show. How to describe a house: docs/STREETS.md.
// zug: the slabs, axis by axis for their fronts to the road (extras.js): . plain, y ochre panels, p pink panels, L open loggias that stand forward, e again from the start
const G = (col, o) => ({ body: 'tile', col, line: '#e4dac4', base: 'pass', baseCol: '#cdc2aa', h0: 5.9, st: 3.45, cornice: 0.95, belt: 0.35, roof: '#8b8a82', slope: '#8b8a82', slopeSkin: 'bitumen', top: 'tile', age: 'new', ...o });
const P = (col, o) => ({ body: 'wbs', col, line: '#c9c4b6', base: 'shop', baseCol: '#b9b3a4', h0: 4, st: 2.85, cornice: 0.15, belt: 0.12, roof: '#4a4846', slope: '#4a4846', slopeSkin: 'bitumen', yard: '#ded8c8', age: 'new', ...o });
export const LOOK = {
  // ── Block G of the Stalinallee, 1952 to 1956, team Hanns Hopp, listed ──
  // 2+4+6+8+10+12+14 (R) · 8 storeys · seen 2025: cream tiles, three parts that stand forward and higher, a terrace over the shops, low rows of small windows on the roof
  f2: G('#ded2b8', { h0: 9.2, yard: '#b8ab90', at: w => (w.y0 < 1 && w.l < 14 && w.dir === 'N' ? { baseCol: '#c6b999' } : null) }),
  // 16 (R) · the head · seen 2025: grey roof terrace, windows two by two
  f16: G('#e0d6bf', { roof: '#6f7270' }),
  // 18 (R) · seen 2025: the front lies back behind the row of shops
  f18: G('#e2d8c2', { h0: 7.9 }),
  // 20 (R, added: was missing in the list) · seen 2025: stands forward, one storey more, a flat bay of narrow windows
  f20: G('#dfd4bb', { st: 3.6, roof: '#9c7763' }),
  // 22 (R) · the middle · seen 2025: a small gable in the cornice over the axis
  f22: G('#e2d8c2', { st: 3.55, gables: [{ u: 0.5, w: 5.2, h: 1.7, shape: 'tri', style: null, d: 0.5, col: '#e2d8c2', deep: 2 }] }),
  // 24 (R) · seen 2025: stands forward, brown roof terrace
  f24: G('#dfd4bb', { roof: '#a27a66' }),
  // 26 (R) · seen 2025: row of shops with a terrace, balconies above
  f26: G('#e2d8c2', {}),
  // Niederbarnimstraße 1 (R) · the eastern head · 8 storeys · seen 2025: flat grey roof, narrow head to the crossing
  fx_1: G('#e0d6bf', { roof: '#81857f' }),

  // ── From Niederbarnimstraße and Proskauer Straße to Samariterstraße ──
  // Niederbarnimstraße 26 (R) · 5 storeys, 19/23 m · before 1900 · seen 2025: pale stucco, bright red roof
  fx_2: { body: 'stucco', col: '#d9d3c6', line: '#ebe6da', base: 'stucco', baseCol: '#b7ab98', h0: 4.3, st: 3.65, bay: 2.4, sill: 2, slope: '#c23f35', cornice: 0.6, aus: [[0.6, 'GRILL', '#24573f', '#f4eed8']] },
  // 29, Proskauer Straße 1, 2 (L) · 5 storeys · before 1900 · seen 2025: smooth pale front, five axes to the avenue, long side to Proskauer Straße, a red band of roof round the corner
  f29: { body: 'eng', col: '#dedad2', line: '#ebe8e0', base: 'stucco', baseCol: '#c5beb2', h0: 4.5, st: 4.6, bay: 2.3, sill: 1, slope: '#c4373b', cornice: 0.5, age: 'old', ground: 'ssgs', at: w => (w.dir === 'W' ? { balc: [{ every: 6, off: 2, w: 1.4, d: 0.9, from: 0 }] } : null), awn: '#3a4148', aus: [[0.7, 'FRISEUR', '#23211f', '#f4eed8']] },
  // 28+30+32+34, Niederbarnimstraße 27 (R) · 8 storeys · 1980s slab · seen 2025: cream and ochre panels, pale blue loggias round the corner, black roof
  f28: P('#dcd3bc', { h0: 4, st: 3.12, zug: '.LL.y..LL..y', rail: '#9db9d2', at: w => (w.l < 13 && w.l > 5 && w.x < 3535 && w.dir !== 'S' ? { body: 'wbsl', col: '#9fb9d1' } : null) }),
  // 31 (L) · 5 storeys · before 1900 · seen 2025: pale grey, loggias at both ends, panes in a red sloping storey, dark grey roof
  f31: { body: 'eng', col: '#cfd0cb', line: '#e0e0da', base: 'stucco', baseCol: '#a9a9a3', h0: 4.4, st: 4.0, bay: 2.5, sill: 1, slope: '#b1443d', cornice: 0.45, age: 'old', dorm: 4.5, dormCol: '#a4504a', ground: 'ssssgssss', balc: [{ every: 7, off: 1, w: 1.5, d: 1.1, rail: '#5a5f60' }], aus: [[0.25, 'APOTHEKE', '#b3202a', '#f4eed8'], [0.7, 'FAHRSCHULE', '#e8c522', '#1a1a1a']] },
  // 33 (L) · 5 storeys · before 1900 · seen 2025: grey white, plain, one column of balconies in the middle, red sloping storey with windows
  f33: { body: 'eng', col: '#dcdcd6', line: '#e9e9e2', base: 'stucco', baseCol: '#c1c1ba', h0: 4.4, st: 4.0, bay: 2.6, sill: 1, slope: '#b8473f', cornice: 0.4, age: 'old', dorm: 4.2, dormCol: '#b05a52', ground: 'ssgsssss', balc: [{ every: 99, off: 5, w: 1.6, d: 1.2, rail: '#6b7072' }], aus: [[0.5, 'WÄSCHEREI', '#2f6f9a', '#f4eed8']] },
  // 37+35+31A, Silvio-Meier-Straße 15 (L) · offices of the 1990s, citizens' office, adult education, shops · seen 2025: grey stone, four bays of blue glass, a hall of glass where the way leads in, two dark storeys set back, solar panels
  f37: { body: 'plaza', col: '#a9a59c', line: '#8f8b84', base: 'shop', baseCol: '#6f6d6a', h0: 4.6, st: 3.5, cornice: 0.2, belt: 0.15, roof: '#8d8272', roofSkin: 'gravel', slope: '#8d8272', slopeSkin: 'gravel', top: 'erker', topCol: '#5a6470', bays: [{ u: 0.18, w: 3.7, d: 0.9, cut: 0.05, from: 0, to: 4, style: 'erker', col: '#5f6d7c' }, { u: 0.5, w: 3.7, d: 0.9, cut: 0.05, from: 0, to: 4, style: 'erker', col: '#5f6d7c' }, { u: 0.82, w: 3.7, d: 0.9, cut: 0.05, from: 0, to: 4, style: 'erker', col: '#5f6d7c' }], at: w => (w.l > 4 && w.y1 < 6 && w.dir === 'S' ? { body: 'glass', base: 'lobby', col: '#79848a' } : null) },
  // 36A+36B+36C (R) · 7 storeys · 1980s slab · seen 2025: cream, dark blue and ochre loggias, pink joints at the west end, black roof
  f36a: P('#ddd4bd', { h0: 4, st: 3.05, zug: '.LL..y.LL.y..', rail: '#a4b0c0', aus: [[0.4, 'SPÄTKAUF', '#23211f', '#ffd76a']] }),
  // 39 (L) · 5 storeys · before 1900 · seen 2025: white and smooth, eight axes, blue grey sheet metal for a roof, a long red awning
  f39: { body: 'eng', col: '#e6e5de', line: '#f0efe8', base: 'stucco', baseCol: '#d2d0c6', h0: 4.3, st: 3.55, bay: 2.5, sill: 1, slope: '#9aa3a9', slopeSkin: 'seam', cornice: 0.5, age: 'old', ground: 'ssssgsss', awn: '#c4262e', awnIf: k => k > 3, aus: [[0.3, 'FAHRRAD', '#2f6f9a', '#f4eed8']] },
  // 40 (R) · 1906/07, Hans Liepe for the master mason Oskar Garbe, listed: rendered front, an Erker in the middle that ends in a balcony, a gable with a double curve, a great hipped roof · seen 2025: rose and sand, bright red tiles
  f40: { body: 'eng', col: '#d9b5a5', line: '#dfc3b0', base: 'vault', baseCol: '#b98f80', h0: 5, st: 3.7, bay: 2.45, sill: 1, slope: '#c9402f', cornice: 0.55, belt: 0.3, age: 'old', ground: 'sgsss', yard: '#dccfb0', bays: [{ u: 0.5, w: 7.6, d: 0.9, cut: 0.6, from: 0, to: 3, bay: 2.3, balcony: { kind: 'solid', rail: '#d9b5a5' } }], aus: [[0.8, 'CAFÉ', '#3a2c24', '#ffe9c9']] },
  // 41, Silvio-Meier-Straße 16 (L) · 5 storeys · before 1900 · seen 2025: white stucco, two small round gables, brown tiles, a round bay with a zinc cap on the corner, balconies
  f41: { body: 'stucco', col: '#e4e1d8', line: '#f1eee6', base: 'stucco', baseCol: '#cbc5b8', h0: 4.3, st: 3.7, bay: 2.3, sill: 2, slope: '#8d4f45', slopeSkin: 'tile', cornice: 0.65, ground: 'sssgs', balc: [{ every: 3, off: 1, w: 1.1, d: 0.9, from: 0, to: 3 }], gables: [{ u: 0.3, w: 4, h: 3, shape: 'round', style: null }], aus: [[0.5, 'CAFÉ', '#8a2430', '#ffe9c9']] },
  // 42, Mainzer Straße 1 (R) · 5 storeys · before 1900 · seen 2025: pale blue, long balconies in the middle, brown tiles in a strip over the cornice, corner bay
  f42: { body: 'eng', col: '#c4d2dc', line: '#e4e9ea', base: 'stucco', baseCol: '#8f9ba3', h0: 4.3, st: 3.65, bay: 2.35, sill: 2, slope: '#7d4b41', slopeSkin: 'tile', cornice: 0.6, age: 'old', ground: 'sssgsssss', balc: [{ every: 5, off: 2, w: 2.9, d: 1.1, from: 0, to: 3, rail: '#3b4348' }], awn: '#6d2430', awnIf: k => k > 4, aus: [[0.3, 'PIZZA', '#b3202a', '#fff1d6'], [0.75, 'BARBER', '#23211f', '#f4eed8']] },
  // 43, Silvio-Meier-Straße 1 (L) · 5 storeys · before 1900 · seen 2025: white, balconies across the whole front, a dark glazed storey on top with a white frame, green and red awnings
  f43: { body: 'eng', col: '#e9eae7', line: '#f3f3ef', base: 'stucco', baseCol: '#cfd0cb', h0: 4.3, st: 3.7, bay: 2.4, sill: 1, slope: '#5b5f63', slopeSkin: 'bitumen', roof: '#7c6f62', cornice: 0.45, age: 'old', ground: 'ssssgsss', balc: [{ every: 4, off: 1, w: 2.7, d: 1.2, rail: '#8a9296' }], awn: '#c93a2c', at: w => (w.dir === 'S' ? null : { awn: '#1f7a5c' }), aus: [[0.4, 'PIZZA', '#1f1f1f', '#e8b36a']] },
  // 44, Mainzer Straße 26 (R) · 7 storeys · 1980s slab · seen 2025: ochre yellow panels, blue loggias round the corner, grey roof
  f44: P('#dccb94', { h0: 3.9, st: 2.98, zug: '..pp..', rail: '#6f93b8', roof: '#72746f', slope: '#72746f', at: w => (w.l > 2.4 && w.l < 9.9 && w.dir !== 'S' ? { body: 'wbsl', col: '#86a5c4' } : null), aus: [[0.4, 'BURGER', '#23211f', '#ffd76a']] }),
  // 45 (L) · 5 storeys · before 1900 · seen 2025: cream, windows close together, two columns of balconies, orange red tiles, one bright orange awning
  f45: { body: 'eng', col: '#ebe5d2', line: '#f3eedf', base: 'stucco', baseCol: '#cdc5b0', h0: 4.2, st: 3.25, bay: 2.2, sill: 1, slope: '#c24a3a', cornice: 0.4, age: 'old', ground: 'sssssgssss', balc: [{ every: 6, off: 1, w: 1.2, d: 1, rail: '#8d8a80' }], awn: '#b7313a', awnIf: k => k > 5 && k < 8, aus: [[0.8, 'EIS', '#d2689a', '#fff3e4']] },
  // 47 (L) · 5 storeys · before 1900 · seen 2025: straw yellow, loggias at the left, wide windows in the middle axis, wine red tiles, grey and sand awnings
  f47: { body: 'eng', col: '#e8d29a', line: '#f1e2b9', base: 'stucco', baseCol: '#cdb57e', h0: 4.2, st: 3.7, bay: 2.45, sill: 1, slope: '#8f3f36', slopeSkin: 'tile', cornice: 0.4, age: 'old', ground: 'ssssgs', bays: [{ u: 0.42, w: 2.6, d: 0.25, cut: 0.01, bay: 2.6 }], balc: [{ every: 3, off: 1, w: 1, d: 0.95, rail: '#8b7f62' }], awn: '#7f8486', aus: [[0.5, 'BÄCKEREI', '#c96a1f', '#fff1d6']] },
  // 46A+46B+48 (R) · 6 storeys · 1980s slab · seen 2025: rose and ochre panels by turns, narrow blue loggias, white strip under the roof, a wine red awning along the shops
  f46a: P('#e0cfc0', { h0: 4, st: 2.78, top: 'dach', topCol: '#dedacd', zug: '.L.ppL.yyL.pp', rail: '#8fabc6', awn: '#8b2331', aus: [[0.3, 'GRILL', '#b3202a', '#fff1d6']] }),
  // 49, Samariterstraße 40 (L) · 5 storeys · before 1900 · seen 2025: pale yellow, a flat corner with loggias beside it, red tiles round the corner, orange awnings
  f49: { body: 'eng', col: '#ebdfb3', line: '#f4ecd0', base: 'stucco', baseCol: '#d6c795', h0: 4.2, st: 3.65, bay: 2.55, sill: 1, slope: '#cc3a34', cornice: 0.45, age: 'old', ground: 'ssgsss', bays: [{ u: 0.7, w: 7.4, d: 0.3, cut: 0.01 }], balc: [{ every: 6, off: 4, w: 1.9, d: 1.2, from: 0, to: 3, kind: 'solid', rail: '#e4d7aa' }], awn: '#de8a2e', aus: [[0.35, 'BACKSTUBE', '#c96a1f', '#fff1d6'], [0.85, 'FAHRSCHULE', '#2f6f9a', '#f4eed8']] },
  // 50, Colbestraße 2 (R) · 4 storeys · 1950s character · seen 2025: rose, small even windows, black hipped roof with chimneys, arcade of shops
  f50: { body: 'plain', col: '#d9a79a', line: '#e6cabd', base: 'shop', baseCol: '#b98d82', h0: 4.2, st: 3.05, bay: 2.35, sill: 1, slope: '#46464a', slopeSkin: 'bitumen', cornice: 0.4, belt: 0.15, aus: [[0.5, 'BLUMEN', '#3f7a4a', '#f4eed8'], [0.8, 'STOFFE', '#8a2430', '#ffe9c9']] },

  // ── From Samariterstraße to Voigtstraße and Jungstraße ──
  // 51, Samariterstraße 1 (L) · 5 storeys · before 1900 · seen 2025: cream stucco, toothed cornice, corner cut off, dark grey roof without a gable, a few narrow balconies
  f51: { body: 'stucco', col: '#e9e2cc', line: '#f3eddc', base: 'stucco', baseCol: '#cfc5aa', h0: 4.2, st: 4, bay: 2.45, sill: 2, slope: '#5f6164', slopeSkin: 'bitumen', cornice: 0.8, ground: 'ssssgsssss', balc: [{ every: 4, off: 2, w: 0.9, d: 0.8, from: 1, to: 3 }], awn: '#7a2a2c', awnIf: k => k < 2, aus: [[0.2, 'KIOSK', '#e8c522', '#1a1a1a'], [0.8, 'BLUMEN', '#3f7a4a', '#f4eed8']] },
  // Colbestraße 3 (R) · 5 storeys · 1990s · seen 2025: plain grey render
  fx_3: { body: 'paar', col: '#cfcdc4', line: '#d9d7ce', base: 'paar', st: 3.6, bay: 3.3, cornice: 0.2, roof: '#74766f', slope: '#74766f' },
  // 52, Colbestraße 1 (R) · 4 storeys · twin of 50 on the other corner · seen 2025: straw yellow, brown tiles
  f52: { body: 'plain', col: '#dfc989', line: '#ebdcad', base: 'shop', baseCol: '#c2ab6f', h0: 4.2, st: 3.05, bay: 2.3, sill: 1, slope: '#7f5148', slopeSkin: 'tile', cornice: 0.4, belt: 0.15, aus: [[0.4, 'APOTHEKE', '#b3202a', '#f4eed8']] },
  // 53 (L) · 5 storeys · before 1900 · seen 2025: cream, wide and calm, two columns of small balconies, orange tiles
  f53: { body: 'eng', col: '#eae2cb', line: '#f3eddb', base: 'stucco', baseCol: '#c9bfa6', h0: 4.2, st: 3.75, bay: 2.45, sill: 2, slope: '#d4502f', cornice: 0.5, age: 'old', ground: 'sssssgsssss', balc: [{ every: 5, off: 3, w: 1.1, d: 0.95, rail: '#77736a' }], awn: '#3c4048', awnIf: k => k > 6, aus: [[0.25, 'HANDY', '#2f6f9a', '#f4eed8'], [0.65, 'DÖNER', '#b3202a', '#fff1d6']] },
  // 54 (R) · 8 storeys · 1990s · seen 2025: white below with bays of three windows, two dark slate storeys above, grass on the roof
  f54: { body: 'paar', levels: [[0.72, 'paar', '#dfe0dc'], [1, 'dach', '#55585c']], col: '#dfe0dc', line: '#c9cbc7', base: 'shop', baseCol: '#8b8e8e', h0: 4.4, st: 2.75, bay: 3.4, cornice: 0.2, roof: '#7f8a55', roofSkin: 'gravel', slope: '#6b6e6c', top: 'dach', topCol: '#55585c', bays: [{ u: 0.28, w: 4, d: 0.8, cut: 0.3, from: 0, to: 4 }, { u: 0.72, w: 4, d: 0.8, cut: 0.3, from: 0, to: 4 }], aus: [[0.5, 'HÖRGERÄTE', '#2f6f9a', '#f4eed8']] },
  // 55 (L) · 5 storeys · before 1900 · seen 2025: white, black sloping storey with a round white gable, balconies in the middle
  f55: { body: 'stucco', col: '#eceae3', line: '#f6f5ef', base: 'stucco', baseCol: '#d3cfc4', h0: 4.2, st: 3.75, bay: 2.55, sill: 2, slope: '#3c4048', slopeSkin: 'bitumen', cornice: 0.6, ground: 'ssgsss', dorm: 3.4, dormCol: '#e9e7e0', balc: [{ every: 4, off: 1, w: 1, d: 0.9, rail: '#4b4f52' }], gables: [{ u: 0.5, w: 4.4, h: 2.7, shape: 'round', style: null }], awn: '#2b2d30', awnIf: k => k > 2, aus: [[0.75, 'FRISEUR', '#d4622a', '#fff1d6']] },
  // 56 (R) · 8 storeys · 1990s, house of doctors · seen 2025: grey and red brown tiles, a corner of glass at the gap, small terrace high up
  f56: { body: 'paar', col: '#9c8378', line: '#b7a89e', base: 'shop', baseCol: '#6b6661', h0: 4.3, st: 2.87, bay: 3.3, cornice: 0.2, roof: '#84898a', slope: '#84898a', bays: [{ u: 0.13, w: 2.6, d: 0.5, cut: 0.05, from: 0, to: 6, style: 'erker', col: '#8b959b' }], aus: [[0.7, 'ÄRZTEHAUS', '#f2efe4', '#24573f']] },
  // 59+57 (L) · 6 storeys · hotel over a supermarket · seen 2025: pale grey panels, small windows in pairs, a row of grey dormers, brown gravel roof, shops behind square posts
  f59: { body: 'hotel', col: '#cbc8bd', line: '#dcd9cf', base: 'arcade', baseCol: '#b5b1a6', h0: 4.8, st: 3.23, bay: 2.45, cornice: 0.3, belt: 0.25, roof: '#8a6b55', roofSkin: 'gravel', slope: '#7d878c', slopeSkin: 'seam', dorm: 2.5, dormCol: '#8b959a', aus: [[0.3, 'HOTEL', '#24573f', '#f4eed8'], [0.7, 'DROGERIE', '#2f5a9a', '#f4eed8']] },
  // 60, Kinzigstraße 2 (R) · 5 storeys · seen 2025: cream, stands alone between two gaps, round heads over the windows of the first floor, brown tiled hip, bare side wall
  f60: { body: 'stucco', col: '#e6dcc3', line: '#f2ebd9', base: 'stucco', baseCol: '#8e8474', h0: 4.2, st: 3.95, bay: 2.3, sill: 2, slope: '#7c4b44', slopeSkin: 'tile', cornice: 0.55, ground: 'sds', aus: [[0.4, 'SPÄTI', '#23211f', '#ffd76a']] },
  // 61 (L) · 5 storeys · before 1900 · seen 2025: strong yellow, smooth, seven axes, black roof, red and white awnings
  f61: { body: 'eng', col: '#e6c36a', line: '#f0d796', base: 'stucco', baseCol: '#c79f4e', h0: 4.1, st: 3.75, bay: 2.6, sill: 1, slope: '#45474b', slopeSkin: 'bitumen', cornice: 0.4, age: 'old', ground: 'sssgsss', awn: '#b7313a', stripe: 1, awnIf: k => k !== 2, aus: [[0.7, 'SPORTSBAR', '#1f3a2a', '#ffd76a']] },
  // 62+64+68 (R) · 7 storeys · 1980s slab · seen 2025: cream, light blue loggias at the corner to Jungstraße's neighbour, rows of dark rails, black roof
  f62: P('#e0d7bf', { h0: 4, st: 2.95, zug: '..L..LL..L.', rail: '#7d8388', slope: '#3f3d3d', roof: '#3f3d3d' }),
  // 63 (L) · 5 storeys · before 1900 · seen 2025: grey blue, the middle stands forward with balconies, orange tiles cut open for a terrace · second-hand bookshop
  f63: { body: 'eng', col: '#c6cdd2', line: '#dde2e4', base: 'stucco', baseCol: '#9aa3a8', h0: 4.1, st: 3.85, bay: 2.3, sill: 1, slope: '#d04a35', cornice: 0.45, age: 'old', ground: 'sssdssss', bays: [{ u: 0.5, w: 5.2, d: 0.25, cut: 0.01 }], balc: [{ every: 7, off: 5, w: 1.6, d: 1, rail: '#5f666a' }], awn: '#33373b', awnIf: k => k < 3, aus: [[0.3, 'BÜCHER', '#8a2430', '#ffe9c9'], [0.8, 'BURGER', '#23211f', '#ffd76a']] },
  // 65 (L) · 5 storeys · before 1900 · seen 2025: pearl grey, black dormers in red tiles, balconies in the middle
  f65: { body: 'eng', col: '#d3d1cc', line: '#e4e2dc', base: 'stucco', baseCol: '#aeaaa3', h0: 4.1, st: 3.85, bay: 2.5, sill: 2, slope: '#cb3f36', cornice: 0.45, age: 'old', dorm: 4.8, dormCol: '#3c3f44', ground: 'ssdsss', balc: [{ every: 9, off: 2, w: 1.9, d: 1, rail: '#40464a' }], awn: '#c4262e', awnIf: k => k < 2, aus: [[0.7, 'HANDY', '#e8c522', '#1a1a1a']] },
  // 70, Jungstraße 1 (R) · business house, 4 high storeys · seen 2025: pale blue white, broad groups of windows between flat piers, gravel roof
  f70: { body: 'kontor', col: '#d5d8d8', line: '#e8eae8', base: 'shop', baseCol: '#8f9698', h0: 4.7, st: 4.15, bay: 3.3, pil: [1, 0.5, 0.22], cornice: 0.6, roof: '#c0ab90', roofSkin: 'gravel', slope: '#c0ab90', slopeSkin: 'gravel', age: 'old', chim: 0, aus: [[0.6, 'KAFFEE', '#3a2c24', '#ffe9c9']] },
  // 67, Voigtstraße 44 (L) · 5 storeys · before 1900 · seen 2025: white stucco, two small round gables beside the corner, red tiles, awnings in all colours
  f67: { body: 'stucco', col: '#ebe8df', line: '#f6f4ee', base: 'stucco', baseCol: '#cbc5b7', h0: 4.1, st: 3.9, bay: 2.45, sill: 2, slope: '#cf4036', cornice: 0.6, ground: 'sssgssss', dorm: 6, dormCol: '#b84a40', gables: [{ u: 0.68, w: 3, h: 2.5, shape: 'round', style: null }, { u: 0.9, w: 2.6, h: 2.2, shape: 'round', style: null }], balc: [{ every: 5, off: 1, w: 1, d: 0.85, from: 0, to: 3 }], awn: '#b3272d', at: w => (w.dir === 'E' ? { awn: '#1f8a63', awnIf: k => k < 3 } : w.dir === 'S' && w.l < 6 ? { awn: '#e0762c' } : null), aus: [[0.3, 'HAUSHALT', '#2f5a9a', '#f4eed8'], [0.7, 'CAFÉ', '#8a4a2a', '#ffe9c9']] },

  // ── From Voigtstraße to Waldeyerstraße ──
  // 69 (L) · Plaza Frankfurter Allee, the corner · 8 storeys · 1990s · seen 2025: black polished stone, a curved tower of glass with curved sun blades that stand out, a round canopy below
  f69: { body: 'plaza', col: '#3b3a3c', line: '#2c2b2d', base: 'shop', baseCol: '#29282a', h0: 5.4, st: 3.4, cornice: 0.15, belt: 0.1, roof: '#77736c', slope: '#77736c', slopeSkin: 'bitumen', top: 'plaza' },
  // 77A to 71 (L) · Plaza Frankfurter Allee · shops, offices, a hall under a curved glass roof · seen 2025: grey stone with five rows of wide windows over two black storeys, a curved bay of glass over the passage
  f77a: { body: 'plaza', col: '#cfcbc0', line: '#b9b5aa', base: 'shop', baseCol: '#29282a', h0: 7.4, st: 3.4, cornice: 0.2, belt: 0.2, roof: '#a3927c', roofSkin: 'gravel', slope: '#a3927c', slopeSkin: 'gravel', yard: '#d8d5cb', top: 'plaza', aus: [[0.3, 'POST', '#e8c522', '#1a1a1a']] },
  // 72+74+76 (R) · 7 storeys · 1980s slab · seen 2025: pale rose and cream, white strip under a black roof, loggias in a pale frame, the corner cut off
  f72: P('#d9cfc4', { h0: 4, st: 3.1, zug: '..pLLp..yL', rail: '#c5b6aa', aus: [[0.4, 'KOPIEN', '#2f5a9a', '#f4eed8']] }),
  // 78 (R) · 5 storeys · seen 2025: grey violet and smooth, unrenovated, small balconies in the middle, dark brown tiles · knives in the window
  f78: { body: 'plain', col: '#a8a09c', line: '#bab2ac', base: 'stucco', baseCol: '#84807c', h0: 4.2, st: 4.05, bay: 2.7, sill: 1, slope: '#5b423d', slopeSkin: 'tile', cornice: 0.4, ground: 'ssdssss', balc: [{ every: 3, off: 2, w: 1, d: 0.85, from: 0, to: 3 }], dirt: 1, aus: [[0.3, 'MESSER', '#23211f', '#f2efe4'], [0.8, 'BAR', '#2b1f33', '#ffd76a']] },
  // 80 (R) · 5 storeys · seen 2025: sand coloured stucco, balconies at both sides, pale grey roof
  f80: { body: 'stucco', col: '#cbbfa8', line: '#ddd3be', base: 'stucco', baseCol: '#a5998a', h0: 4.2, st: 3.95, bay: 2.7, sill: 2, slope: '#8c8d8b', slopeSkin: 'bitumen', cornice: 0.6, ground: 'sssgsss', balc: [{ every: 4, off: 1, w: 1.1, d: 0.9, from: 0, to: 3 }], aus: [[0.4, 'KÖFTECI', '#7a1f1a', '#ffe9c9']] },
  // 82 (R) · finished in 1890 for the owner of a market garden, listed: symmetrical front · seen 2025: grey beige stucco, balconies beside the middle, zinc roof
  f82: { body: 'old', col: '#b9ac98', line: '#d6cab6', base: 'stucco', baseCol: '#978b7a', h0: 4.3, st: 4.05, bay: 2.77, sill: 2, slope: '#83898a', slopeSkin: 'seam', cornice: 0.8, age: 'old', ground: 'sssgsss', bays: [{ u: 0.5, w: 5.4, d: 0.3, cut: 0.01 }], balc: [{ every: 4, off: 1, w: 1, d: 0.85, from: 1, to: 3 }], aus: [[0.2, 'OPTIK', '#2f5a9a', '#f4eed8']] },
  // 84, Finowstraße 1 (R) · 1905, Paul Jatzow for the Friedrichsberger Bank, listed: curved gables, Erker, heavy rusticated base, corners in stone · seen 2025: grey, steep blue grey roof with a pointed gable
  f84: { body: 'stone', col: '#b6b1a6', line: '#cdc8bc', base: 'foot', baseCol: '#8f8a80', h0: 5, st: 4.2, bay: 2.6, sill: 1, slope: '#566070', slopeSkin: 'bitumen', cornice: 0.7, belt: 0.4, pil: [3, 0.7, 0.18], age: 'old', ground: 'wwgwww', bays: [{ u: 0.5, w: 5, d: 0.9, cut: 0.5, from: 0, to: 3, balcony: { kind: 'solid', rail: '#b6b1a6' } }], gables: [{ u: 0.5, w: 8, h: 5.4, shape: 'round', d: 0.1, style: 'stone', roof: '#566070' }] },
  // Finowstraße 39 (R) · 8 storeys · 1980s slab, one piece with 86
  fx_4: P('#c9bfae', { h0: 4, st: 2.88, levels: [[0.86, 'wbs', '#c9bfae'], [1, 'dach', '#7d5a4c']], zug: '..LL..L..', rail: '#bdb4a6', roof: '#81847e', slope: '#81847e' }),
  // 87+85+83+81+79, Waldeyerstraße 13 (L) · 8 storeys, 133 m · 1980s slab · seen 2025: cream and apricot panels by turns, white glazed loggias, a brown storey under the grey roof, open passage at the corner
  f87: P('#e2d9c2', { h0: 4, st: 3.02, levels: [[0.86, 'wbs', '#e2d9c2'], [1, 'dach', '#8a6a5b']], zug: 'yy.LL.yy..L.', rail: '#e9e9e4', high: 0.86, top: 'wbsl', topCol: '#e9e9e4', roof: '#8d938f', slope: '#8d938f', aus: [[0.3, 'MIETER', '#b3202a', '#fff1d6'], [0.7, 'SPIELE', '#e8c522', '#1a1a1a']] }),
  // 86+86A+86B+86C (R) · 8 storeys · 1980s slab · seen 2025: grey beige stone, loggias with dark rails at both corners, a brown tiled storey on top, grey roof
  f86: P('#bfb5a6', { h0: 4, st: 3.06, levels: [[0.86, 'wbs', '#bfb5a6'], [1, 'dach', '#7d5a4c']], zug: 'L...LL...', rail: '#a89d90', high: 0.86, roof: '#81847e', slope: '#81847e', at: w => (w.l > 2.6 && w.l < 4.8 ? { body: 'wbsl' } : null), aus: [[0.5, 'BETTEN', '#e8c522', '#1a1a1a']] }),
  // Waldeyerstraße 12 (L) · 5 storeys · seen 2025: pale grey, black balconies and a black roof storey
  fx_5: { body: 'eng', col: '#cfd0cc', line: '#dfe0db', base: 'stucco', h0: 4.1, st: 3.7, bay: 2.3, sill: 1, slope: '#35373a', slopeSkin: 'bitumen', dorm: 4.4, dormCol: '#2f3134', cornice: 0.3, age: 'old', balc: [{ every: 3, off: 1, w: 1.8, d: 1.2, rail: '#26282a' }] },

  // ── From Waldeyerstraße to the Ringbahn ──
  // 90+92 (R) · 8 storeys · 1980s slab · seen 2025: brown beige, brown tiled storey on top, loggias round the corner
  f90: P('#c6b7a6', { h0: 4, st: 3.08, levels: [[0.86, 'wbs', '#c6b7a6'], [1, 'dach', '#7a5548']], zug: 'L..pp.LL..', rail: '#d6cdc0', high: 0.86, roof: '#7d807b', slope: '#7d807b', at: w => (w.l > 2.6 && w.l < 4.8 ? { body: 'wbsl' } : null) }),
  // 89, Waldeyerstraße 1 (L) · 8 storeys · 1980s slab · seen 2025: cream with yellow and rose panels, light blue loggias in two columns, a bright green strip over the supermarket
  f89: P('#e3dcc6', { h0: 4.2, st: 3, zug: '.yyLL.p.LLy', rail: '#a9c3d8', belt: 0.3, line: '#6aa544', edge: '#d5d2c6', roof: '#7b807a', slope: '#7b807a', aus: [[0.5, 'ASIA MARKT', '#b3202a', '#ffe9a0']] }),
  // 91 (L) · 5 storeys · old house · seen 2025: pale blue grey, two flat parts forward with balconies, orange tiles, seven axes and more
  f91: { body: 'stucco', col: '#c9d0d8', line: '#e3e6e8', base: 'stucco', baseCol: '#a2a9ae', h0: 4.2, st: 4.45, bay: 2.45, sill: 1, slope: '#d4502f', cornice: 0.5, ground: 'ssssgssssss', bays: [{ u: 0.24, w: 5, d: 0.3, cut: 0.01 }, { u: 0.76, w: 5, d: 0.3, cut: 0.01 }], balc: [{ every: 6, off: 2, w: 1.7, d: 1, rail: '#5e666c' }], aus: [[0.3, 'FAHRRAD', '#24573f', '#f4eed8'], [0.75, 'FAHRSCHULE', '#e8c522', '#1a1a1a']] },
  // 94+94A (R) · 8 storeys · 1980s slab · seen 2025: like 92, long rows of small windows, loggias in the middle, a pub on the corner of the row
  f94: P('#bfae9e', { h0: 4, st: 3.05, levels: [[0.86, 'wbs', '#bfae9e'], [1, 'dach', '#7a5548']], zug: '...LL.pp..', rail: '#cfc4b6', high: 0.86, roof: '#7d807b', slope: '#7d807b', awn: '#6d2430', awnIf: k => k < 2, aus: [[0.2, 'KNEIPE', '#3a2c24', '#ffd76a']] }),
  // 93 (L) · 5 storeys · old house · seen 2025: dusty rose, unrenovated, a narrow middle part with wide windows, brown tiles · theatre and tattoos
  f93: { body: 'plain', col: '#d0b8a8', line: '#dcc9ba', base: 'stucco', baseCol: '#a8978a', h0: 4.1, st: 4.2, bay: 2.55, sill: 1, slope: '#6f4b43', slopeSkin: 'tile', cornice: 0.45, ground: 'ssdssss', bays: [{ u: 0.5, w: 2.8, d: 0.35, cut: 0.01, bay: 2.8 }], balc: [{ every: 5, off: 1, w: 1, d: 0.8, from: 1, to: 3 }], aus: [[0.3, 'THEATER', '#7c2132', '#ffe9c9'], [0.8, 'TATTOO', '#1b1b1c', '#f2efe4']] },
  // 96 (R) · about 1885 to 1890 for the pharmacist Wechsler, listed: Neo-Renaissance, one of very few old fronts left on this side · seen 2025: cream, hoods and small gables over the windows, end axes forward, long balconies, pale sheet metal roof
  f96: { body: 'stucco', col: '#e2dac6', line: '#f6f1e4', base: 'stucco', baseCol: '#a59b89', h0: 4.2, st: 4.2, bay: 2.6, sill: 2, slope: '#b4b8b6', slopeSkin: 'seam', cornice: 1, belt: 0.35, ground: 'sssgssss', bays: [{ u: 0.1, w: 2.7, d: 0.35, cut: 0.01, bay: 2.7 }, { u: 0.9, w: 2.7, d: 0.35, cut: 0.01, bay: 2.7 }], balc: [{ every: 99, off: 3, w: 3.9, d: 0.9, from: 0, to: 2 }], aus: [[0.6, 'SPIELE', '#7a1f1a', '#ffe9c9']] },
  // 95+97 (L) · 8 storeys · 1980s slab · seen 2025: cream, ochre and rose panels, two columns of loggias, light blue ones round the corner to Pettenkoferstraße, black roof
  f95: P('#e4dcc6', { h0: 4, st: 3.02, zug: '.yLLp...LLy.', rail: '#d8d3c6', at: w => (w.l > 3 && w.l < 9.9 && w.dir !== 'N' ? { body: 'wbsl', col: '#9cc0da' } : null), aus: [[0.3, 'INDIA', '#d4622a', '#fff1d6']] }),
  // 98 (R) · 6 storeys · seen 2025: black front, four rows of wide windows in white frames, each row a little out of line, a glazed storey set back, solar panels · bar with wine red awning
  f98: { body: 'wall', base: 'wall', col: '#2c2c30', line: '#3a3a3e', cornice: 0, belt: 0, roof: '#8d9296', slope: '#8d9296', slopeSkin: 'bitumen', top: 'glass', topCol: '#9aa4aa' },
  // 100 (R) · 7 storeys · seen 2025: brown grey panels, windows in white frames two by two, a strip of glass with a round head for the stairs, black storey under the roof, a pale corner, pharmacy
  f100: { body: 'paar', levels: [[0.85, 'paar', '#95867d'], [1, 'dach', '#3a383a']], col: '#95867d', line: '#b5a89c', base: 'shop', baseCol: '#d2cbbd', h0: 4.3, st: 3.07, bay: 3.4, cornice: 0.25, belt: 0.2, roof: '#5a5655', slope: '#5a5655', slopeSkin: 'bitumen', at: w => (w.dir === 'E' && w.l < 13 ? { levels: [[0.85, 'paar', '#d9d2c4'], [1, 'dach', '#3a383a']] } : null), aus: [[0.7, 'APOTHEKE', '#b3202a', '#f4eed8']] },
  // 102, Jessnerstraße 1 (R) · 5 storeys · before 1900 · seen 2025: white stucco with round heads and hoods, bright red tiles, iron balconies, corner cut off
  f102: { body: 'stucco', col: '#e6e3da', line: '#f7f5ef', base: 'stucco', baseCol: '#9b9489', h0: 4.2, st: 4.05, bay: 2.4, sill: 2, slope: '#d5382f', cornice: 0.75, belt: 0.3, ground: 'sdsss', balc: [{ every: 3, off: 1, w: 1, d: 0.85, from: 0, to: 3 }], aus: [[0.5, 'THAI', '#3f7a4a', '#ffe9a0']] },
  // 111 (L) · Ring-Center 1, shopping centre of the 1990s · seen 2025: wrapped in scaffolding from end to end, a crane in the open court, gravel roof. The front here is an estimate: pale stone, broad panes, a glazed storey set back
  f111: { body: 'center', col: '#d5cfc0', line: '#bdb7a9', base: 'lobby', baseCol: '#8f9593', h0: 5.4, st: 4.33, cornice: 0.3, belt: 0.5, roof: '#a3927c', roofSkin: 'gravel', slope: '#a3927c', slopeSkin: 'gravel', top: 'center', topCol: '#c9c6bc', yard: '#c9c6bc' },
  // 104+106+106A (R) · 8 storeys · 1980s slab · seen 2025: cream, three groups of light blue loggias in twos, a blue white band under the black roof, rose joints at both ends
  f104: P('#e2d8bf', { h0: 4, st: 3, zug: 'p..LL...LL...LL..p', rail: '#a3bace', cornice: 0.3, line: '#c3d0da', roof: '#3f3d3d', slope: '#3f3d3d', aus: [[0.4, 'POST', '#e8c522', '#1a1a1a'], [0.7, 'ASIA', '#b3202a', '#ffe9a0']] }),
  // the row of shops at the station (L) · about 1930, listed with the station: low cubes in steps, brown terracotta with bands of brick
  fx_6: { body: 'laden', col: '#8a5638', line: '#5f3a28', base: 'laden', baseCol: '#8a5638', h0: 4.1, st: 4.1, cornice: 0.2, belt: 0.1, roof: '#6d6c68', slope: '#6d6c68', age: 'new' },
  // 108 (R) · 5 storeys · before 1900 · the last house before the railway · seen 2025: pale yellow, smooth, white balconies at the left, bare wall to the tracks
  f108: { body: 'eng', col: '#dfd6b4', line: '#ece5cb', base: 'stucco', baseCol: '#b8ae8f', h0: 4.2, st: 4.15, bay: 2.4, sill: 1, slope: '#7c7f7e', slopeSkin: 'bitumen', cornice: 0.4, age: 'old', ground: 'ssgssss', balc: [{ every: 9, off: 0, w: 1.5, d: 1, kind: 'solid', rail: '#ecebe4' }], at: w => (w.dir === 'E' ? { body: 'endwall', base: 'endwall', balc: null, sill: 0 } : null), aus: [[0.5, 'BANK', '#b3202a', '#fff1d6']] },
  // 113 (L) · Ring-Center 2, the low halls along the railway · seen 2025: pale walls, grass on the roof
  f113: { body: 'wall', col: '#d8d6cd', line: '#c2c0b7', base: 'wall', roof: '#86905c', roofSkin: 'gravel', cornice: 0.2 },
  // 115 (L) · Ring-Center 2, the high back part of the department store · seen 2025: white and closed
  f115: { body: 'ribbon', col: '#e6e6e1', line: '#d2d3ce', base: 'lobby', roof: '#8d8f8a', cornice: 0.2, top: 'wall' },
  // the way in between (L) · glass
  fx_7: { body: 'glass', col: '#8c9a9c', roof: '#7f898b' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  f40: ['Garbe house', 45, 'A master mason built it for himself and did not hold back.'], f84: ['Friedrichsberger Bank', 45, 'A small bank with a very large gable.'], f22: ['Stalinallee, Block G', 60, 'The palaces go on for a while after the towers.'],
  f77a: ['Plaza Frankfurter Allee', 60, 'Black stone below, grey stone above, bread in between.'], f111: ['Ring-Center', 70, 'Everybody goes in for one thing. Nobody comes out with one.'], fx_6: ['Shops at the station', 40, 'Terracotta, brick and something to eat since about 1930.'],
};
