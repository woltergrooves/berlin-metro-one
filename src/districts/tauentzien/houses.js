// Berlin Life — tauentzien/houses: how every house of Tauentzienstraße looks, from one end to the other. The line above a house says what is known for certain, "seen 2025" what the oblique aerial photo shows. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // ── South side, from Breitscheidplatz to Wittenbergplatz. No. 13 (the round Defaka house) stands in kudamm, KaDeWe in city_west ──
  // 13A · 6 st · before 1900 · seen 2025: the only old house of this side: smooth cream front, 6 axes, balconies in the middle, a steep strip of zinc for a roof, gutter over it
  t13a: { body: 'plain', col: '#e3ddcf', base: 'shop', h0: 5.4, st: 3.7, bay: 2.8, sill: 1, line: '#efebe0', baseCol: '#cfc9bb', frame: 'brown', eave: 20.2, slope: '#a3a8ac', slopeSkin: 'seam', roof: '#7d7f80', cornice: 0.45, ground: 'sssgss', yard: '#e6e0cd', chim: 1 },
  // 14 · 6 st · seen 2025: pale stone, four bays between smooth piers, windows in pairs with light panels, two floors of shop, a white gutter over the whole width, plant and a square court on the roof
  t14: { body: 'pair', col: '#d3d3cf', base: 'shop', h0: 5, st: 3.65, line: '#e6e6e2', levels: [[0.23, 'upstairs', '#c9c9c5'], [1, 'pair', '#d3d3cf']], cornice: 0.55, belt: 0.3, roof: '#8d8a80', slope: '#a9adae', slopeSkin: 'seam', yard: '#d8d3c4', at: ({ front, l }) => (front && l < 3.2 ? { body: 'wall', levels: null } : null) },
  // 15 + Marburger Straße 1 · 7 st · seen 2025: a dark box: bronze-brown piers, bays all of glass, a dark attic set back behind skylights, a pyramid of glass on the roof (being repaired in 2025)
  t15: { body: 'bronze', col: '#5d544d', base: 'shop', h0: 5.4, st: 4.35, line: '#4a433e', baseCol: '#4a433e', cornice: 0.25, belt: 0.5, top: 'night', topCol: '#4b4a49', roof: '#b9ad9c', roofSkin: 'gravel', slope: '#86a2a4', slopeSkin: 'lattice', yard: '#8b857c' },
  // the snack stand on the pavement of Marburger Straße · 1 st · seen 2025: a long low hut under a green roof
  tx_2: { body: 'lobby', col: '#8a3b31', st: 3.4, bay: 2.6, line: '#3f4a3a', cornice: 0.5, roof: '#66704f', slope: '#66704f', slopeSkin: 'bitumen' },
  // 16 · 6 st · 1950, raised 1955 · Richard Ermisch, Ernst Runge · seen 2025: round corner, four rows of small square windows in cream tiles, below them two floors of shop, the upper one stands forward like a bay (extras)
  t16: { body: 'tiles16', col: '#ddd2b6', base: 'shop', h0: 4.5, st: 3.6, line: '#d6c8a6', baseCol: '#cbbd9d', levels: [[0.21, 'upstairs', '#d0c3a3'], [0.955, 'tiles16', '#ddd2b6'], [1, 'wall', '#cfc4a8']], cornice: 0.4, belt: 0, roof: '#7a5047', yard: '#e2dccb' },
  // 17 · 6 st · seen 2025: white front with 6 wide axes, five rows, a small copper gable right of the middle and two dormers in a copper roof
  t17: { body: 'sash17', col: '#dfe1df', base: 'shop', h0: 4.8, st: 3.72, line: '#eceeec', eave: 23.4, slope: '#7fb09c', slopeSkin: 'seam', roof: '#4f4e50', cornice: 0.4, belt: 0.3, gables: [{ u: 0.4, w: 4.8, h: 3.4, shape: 'tri', col: '#8dbba7', style: null }], yard: '#d9a56a' },
  // 18 · 6 st · seen 2025: one smooth sheet of blue glass, the roof storey white and far back
  t18: { body: 'blue', col: '#36536a', base: 'shop', h0: 4.8, st: 3.75, line: '#4b6678', baseCol: '#2d3c48', cornice: 0.12, belt: 0.2, top: 'wall', topCol: '#eceae4', roof: '#a5824f', roofSkin: 'gravel', slope: '#dfe0dc', slopeSkin: 'seam', yard: '#d8a767' },
  // 18A + Nürnberger Straße 12 · 6 st · 1954 · Ernst Runge · seen 2025: a grid of white concrete, 18 axes, 4 rows, dark ceramic under the panes, a flat roof of pale metal that hangs far over
  t18a: { body: 'cells', col: '#e2e4e2', base: 'shop', h0: 5, st: 3.47, line: '#edefee', baseCol: '#5a5e60', levels: [[0.21, 'upstairs', '#6a6f71'], [1, 'cells', '#e2e4e2']], pil: [1, 0.2, 0.2, 0.3], cornice: 1.1, belt: 0.7, roof: '#a7b2bb', roofSkin: 'seam', slope: '#a7b2bb', slopeSkin: 'seam', yard: '#d9cba4' },
  // 19 + 19A · department store, 8 st · 1995 · Gottfried Böhm · seen 2025: a frame of concrete, ten bays on Tauentzienstraße, between the posts hang folded curtains of glass, the two upper floors lean back (extras). The long wing in Nürnberger Straße is plain and pale
  t19: { body: 'fold', col: '#6f7d7a', base: 'lobby', h0: 5, st: 4.9, line: '#c5c0b4', cornice: 0, belt: 0, top: 'fold', topCol: '#8b9492', roof: '#7d5a4c', roofSkin: 'gravel', slope: '#cfcdc6', slopeSkin: 'seam', yard: '#d4d6d8', at: ({ dir, l }) => (dir === 'S' || dir === 'E' ? { body: 'wall', base: null, col: '#d4d6d8' } : l > 20 ? { body: 'alu', col: '#c4c6c5', base: 'shop' } : null) },
  // 20 + Passauer Straße · 3 st · seen 2025: low and white, two bands of windows, a round corner under a red screen, thin white lattice on the roof
  t20: { body: 'band20', col: '#e4e6e4', base: 'shop', h0: 4.8, st: 4, line: '#eff0ee', baseCol: '#d4d6d5', cornice: 0.3, belt: 0.9, roof: '#7b7c7d', slope: '#7b7c7d', slopeSkin: 'bitumen', yard: '#d8d4c8' },
  // ── North side, from Breitscheidplatz to Wittenbergplatz. The tower of the Europa-Center stands in city_west, its low front and the stepped house beside it in extras ──
  // 9 · Europa-Center · 1965 · Hentrich, Petschnigg · seen 2025: pale bands of windows on the wing at the square and on the hotel at Budapester Straße
  t9: { body: 'ribbon', col: '#d9d9d4', st: 3.5, line: '#e6e6e2', over: 2, cornice: 0.3, roof: '#8a8b88', roofSkin: 'gravel', slope: '#a3adb4', slopeSkin: 'seam', yard: '#d9d9d4', close: 220 },
  // 8 · 6 st · seen 2025: golden brown panels that swing in and out, five even bands of windows, grey flat roof with a forest of pipes, blue-grey saw teeth at the back
  t8: { body: 'amber', col: '#b67c40', base: 'shop', h0: 4.9, st: 3.66, line: '#c9ccca', baseCol: '#4b4744', cornice: 0.25, belt: 0.5, roof: '#8e9896', yard: '#7d929c' },
  // 7B + 7C + Nürnberger Straße 9 to 11 · 8 st · seen 2025: aluminium and glass: three flat boxes hang in front of each street, dark slots between them, two storeys of glass set back behind terraces
  t7b: { body: 'alu', col: '#d2d6d7', base: 'shop', h0: 4.8, st: 3.35, line: '#dfe3e4', baseCol: '#8d9497', cornice: 0.15, belt: 0.35, top: 'corner', topCol: '#b9c3c5', roof: '#9b9184', roofSkin: 'gravel', slope: '#a9bac0', slopeSkin: 'lattice', yard: '#d4d6d3', at: ({ front, l, y0, dir }) => (y0 > 15 ? null : l < 3 ? { body: 'night', col: '#3c4346' } : l > 6.6 && l < 8 && (front || dir === 'E') ? { body: 'corner', col: '#c3cbcd' } : null) },
  // 7A + Nürnberger Straße 60 · 7 st · seen 2025: dark grey stone, three rows of wide windows in white frames, a row of narrow ones under the edge, a white box set back on top
  t7a: { body: 'dark7', col: '#55575a', base: 'shop', h0: 5.2, st: 3.5, line: '#484a4d', baseCol: '#303234', levels: [[0.24, 'upstairs', '#3a3c3e'], [0.82, 'dark7', '#55575a'], [1, 'slits', '#55575a']], cornice: 0.35, belt: 0.3, top: 'wall', topCol: '#e9eae6', roof: '#8a6a5a', roofSkin: 'gravel', slope: '#e4e5e1', slopeSkin: 'seam', yard: '#e2e4e4' },
  // 7 · 6 st · seen 2025: five bands of cream parapets, between them windows and reddish wood, side by side
  t7: { body: 'wood', col: '#ebe3d2', base: 'shop', h0: 5, st: 4.2, line: '#f1ebde', baseCol: '#8d8576', cornice: 0.35, belt: 0.5, roof: '#7f8184', yard: '#dcd8cc' },
  // 6 · 6 st · 1957 to 1958 · Werner Weber · seen 2025: a curtain of thin brass posts in a narrow white frame, grey-green marble under the windows, a flat roof that seems to float
  t6: { body: 'brass', col: '#98a598', base: 'shop', h0: 4.9, st: 3.62, line: '#dfe1dc', baseCol: '#7f8c80', cornice: 0.8, belt: 0.45, roof: '#7a7d7e', yard: '#dbd8cd' },
  // 5 · 7 st · seen 2025: white bands with windows that jump from floor to floor, brown-grey shutters between, two storeys set back under white slabs
  t5: { body: 'shutter', col: '#ebebe7', base: 'shop', h0: 5, st: 3.66, line: '#f4f4f1', baseCol: '#5f625f', cornice: 0.3, belt: 0.35, top: 'corner', topCol: '#d5d8d6', roof: '#77736c', slope: '#eceeec', slopeSkin: 'seam', yard: '#e4e4de' },
  // 4 · 6 st · seen 2025: the last old house of the north side: pink plaster, a bay in a darker pink, four skylights in a steep roof of red tiles
  t4: { body: 'plain', col: '#e3c5c4', base: 'shop', h0: 5, st: 3.65, bay: 2.45, sill: 1, line: '#eedad7', baseCol: '#cdb3b0', frame: 'white', eave: 19.6, slope: '#b8493a', slopeSkin: 'pan', roof: '#7d8280', cornice: 0.4, ground: 'sdssss', awnAuto: 0, awn: '#e2d8c2', yard: '#e6dcd2', chim: 1, bays: [{ u: 0.36, w: 4.7, d: 0.75, from: 0, to: 2, col: '#c39699', style: 'plain' }] },
  // 2 + 3 · 7 st · seen 2025: twenty thin axes, a window and a pale panel in turn, dark ribs from top to bottom, a terrace, and over it a long roof like the wing of an aeroplane
  t2: { body: 'lamel', col: '#cfd4d6', base: 'shop', h0: 5, st: 3.6, line: '#e1e5e6', baseCol: '#4f6a5c', eave: 23, slope: '#c3cacd', slopeSkin: 'seam', roof: '#8e8f98', roofSkin: 'seam', cornice: 0.35, belt: 0.45, yard: '#dfe1de' },
  // 1 + Ansbacher Straße 24 · Philips-Haus, 6 st · 1951 to 1952 · Werner Weber · seen 2025: swings round the corner of the square: five bands of windows, smooth cream parapets, travertine over the shops
  t1: { body: 'cream', col: '#eadcbe', base: 'shop', h0: 4.6, st: 3.68, line: '#efe5cd', baseCol: '#c9b996', cornice: 0.5, belt: 0.55, roof: '#83868a', slope: '#83868a', slopeSkin: 'bitumen', yard: '#ece6d6' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  t1: ['Philips-Haus', 30, 'One of the first new houses after the war. It bends with the street.'], t18a: ['Tauentzienstraße 18A', 16, 'Built one floor at a time: the shop in 1950, the offices in 1954.'], t16: ['Tauentzienstraße 16', 18, 'Two floors of shop windows from 1950. The rest had to wait for the money.'],
  t19: ['Tauentzienstraße 19', 34, 'Glass that hangs in folds, like the coats inside.'], t6: ['Tauentzienstraße 6', 16, 'Brass, marble and a stairway that floats, from 1958.'],
};
