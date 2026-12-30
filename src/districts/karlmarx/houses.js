// Berlin Life — karlmarx/houses: how every house of Karl-Marx-Straße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 1 (L) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: cream, orange roof, corner bay under a flat grey polygon, dark red awnings
  k1: { body: 'plain', col: '#e6dcc2', line: '#efe7d2', base: 'stucco', h0: 4.2, st: 3.97, bay: 2.45, sill: 1, slope: '#cf5f38', cornice: 0.5, awn: '#8f1f33', aus: [[0.4, 'DÖNER', '#b3202a', '#fff1d6']] },
  // 2 (R) · 5 storeys, 22/26 m · block: bis 1900 · monument 09090483 · seen 2025: Rollkrug, 1902: grey brown stone, slate mansard with skylights, a pointed corner
  k2: { body: 'blocks', col: '#cbbba4', line: '#b9a78d', base: 'stucco', baseCol: '#a99a86', h0: 4.8, st: 4.4, bay: 2.8, sill: 1, slope: '#4a4e55', slopeSkin: 'seam', roof: '#5a5e63', cornice: 0.8, dorm: 6, dormCol: '#565b62', pil: [2, 0.5, 0.14] },
  // 3 (L) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: smooth cream front, red tiles, six axes
  k3: { body: 'plain', col: '#eadfcb', line: '#f1e9da', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.6, sill: 1, slope: '#cd5434', cornice: 0.4, aus: [[0.7, 'BÄCKEREI', '#7a4a22', '#fff1d6']] },
  // 4 (R) · 2 storeys, 11/16 m · block: bis 1900 · monument 09046184 · seen 2025: the house at the cemetery gate, two storeys, hipped roof of old tiles
  k4: { body: 'plain', col: '#e8dcc4', line: '#f2e9d6', st: 4.2, bay: 2.9, sill: 1, slope: '#8a4437', cornice: 0.5, wear: 0.2, flower: 0.1 },
  // 5 (L) · 5 storeys, 18/22 m · block: bis 1900 · seen 2025: nine narrow axes, pale grey, brown grey roof, dark awning
  k5: { body: 'plain', col: '#e4e3dd', line: '#eeede8', base: 'stucco', h0: 4.0, st: 3.4, bay: 2.23, sill: 1, slope: '#7b6f68', cornice: 0.35, awn: '#2c2b2d', aus: [[0.3, 'DÖNER', '#b3202a', '#fff1d6']] },
  // ? (R) · 2 storeys, 8/8 m · block: bis 1900 · monument 09046184 · seen 2025: small wing beside the gate
  kx_1: { body: 'plain', col: '#e2d5bc', line: '#efe5d0', st: 3.6, bay: 2.7, cornice: 0.35, roof: '#77706a', wear: 0.2 },
  // 7 (L) · 5 storeys, 25/25 m · 1909 · Bernhard Apelt · monument 09090490 · seen 2025: art nouveau of 1909: loggias, two bays with balconies on top, one eye of a dormer in a red roof
  k7: { body: 'plain', col: '#e3d2aa', line: '#efe2c2', base: 'stucco', h0: 4.6, st: 4.0, bay: 2.68, sill: 2, cornice: 0.3, levels: [[0.79, 'plain', '#e3d2aa'], [1, 'pan', '#c4472f']], bays: [{ u: 0.2, w: 4.6, d: 0.9, from: 0, to: 3, balcony: {} }, { u: 0.8, w: 4.6, d: 0.9, from: 0, to: 3, balcony: {} }], balc: [{ every: 5, off: 2, w: 1.9, from: 0, to: 3, d: 1.1, kind: 'solid', rail: '#eadcb8' }], pipe: 'l', aus: [[0.5, 'FOTO', '#e8c522', '#1a1a1a']], open: 0, flower: 0 },
  // 9 (L) · 5 storeys, 21/21 m · block: bis 1900 · seen 2025: long white front, thirteen axes, iron balconies, red roof
  k9: { body: 'stucco', col: '#e2ded0', line: '#f6f3ec', base: 'stucco', h0: 4.2, st: 3.55, bay: 2.55, sill: 2, cornice: 0.4, levels: [[0.85, 'stucco', '#e2ded0'], [1, 'pan', '#c43a31']], balc: [{ every: 6, off: 2, w: 1.9, from: 0, to: 3, d: 1.2 }], awn: '#5b5e60', awnIf: k => k > 5, aus: [[0.75, 'FRISEUR', '#f2efe4', '#1f3f63']], open: 0, flower: 0 },
  // 11 (L) · 5 storeys, 23/23 m · block: bis 1900 · seen 2025: peach plaster, balconies at one end, orange roof, yellow awning
  k11: { body: 'plain', col: '#eccdab', line: '#f3dfc6', base: 'stucco', h0: 4.2, st: 3.8, bay: 2.58, sill: 1, cornice: 0.4, levels: [[0.83, 'plain', '#eccdab'], [1, 'pan', '#d9603a']], balc: [{ every: 8, off: 0, w: 2, from: 0, to: 3, d: 1.2 }], awn: '#d8b13e', awnIf: k => k > 4, open: 0, flower: 0 },
  // ? (R) · 2 storeys, 11/14 m · block: bis 1900 · Kapelle Alter Friedhof St. Jacobi · monument 09046184 · seen 2025: cemetery chapel with an apse, round arches, red roof
  kx_2: { body: 'kapelle', at: ({ l }) => (l < 5 ? { body: 'round', st: 5.4 } : { pil: [1, 0.45, 0.16] }), chim: 0, col: '#e3d3b2', line: '#cdb993', st: 10.8, bay: 3.4, cornice: 0.5, slope: '#c8503a', wear: 0, fine: 0 },
  // 13 (L) · 5 storeys, 20/21 m · 1891 · monument 09090353 09090355 · seen 2025: corner of 1891, rich stucco in grey white, dark roof full of skylights
  k13: { body: 'stucco', col: '#dcdcd6', line: '#edece6', base: 'stucco', h0: 4.3, st: 3.88, bay: 2.38, sill: 2, slope: '#5a3f38', cornice: 0.8, balc: [{ every: 9, off: 8, w: 1.8, from: 0, to: 2, d: 1.1 }] },
  // 12+12A (R) · 5 storeys, 24/28 m · block: bis 1900 · monument 09090362 · seen 2025: great white grey house, bays and balconies, dark roof, a green copper point at the corner
  k12: { body: 'stucco', col: '#e4e4df', line: '#f2f1ec', base: 'stucco', h0: 4.5, st: 4.75, bay: 2.6, sill: 2, slope: '#565a60', slopeSkin: 'seam', cornice: 0.8, bays: [{ u: 0.22, w: 4, d: 0.9, from: 0, to: 3, balcony: {} }, { u: 0.7, w: 4, d: 0.9, from: 0, to: 3, balcony: {} }], balc: [{ every: 5, off: 2, w: 2.2, from: 0, to: 3, d: 1.3 }] },
  // 15 (L) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: no ornament left, pale grey, a flat dark roof behind a big plane tree
  k15: { body: 'plain', col: '#d5d6d3', line: '#e2e2de', base: 'stucco', h0: 4.2, st: 4.3, bay: 2.64, sill: 1, cornice: 0.3, roof: '#6d7276' },
  // 17 (L) · 5 storeys, 19/23 m · block: bis 1900 · seen 2025: cream, a round gable in the middle, balconies beside it
  k17: { body: 'stucco', col: '#e0cfa6', line: '#f4ecd9', base: 'stucco', h0: 4.1, st: 3.72, bay: 2.5, sill: 1, slope: '#8f4336', cornice: 0.45, gables: [{ u: 0.5, w: 7, h: 3.4, d: 0.12, shape: 'round', style: null }], balc: [{ every: 9, off: 1, w: 1.9, from: 0, to: 3, d: 1.2 }, { every: 9, off: 7, w: 1.9, from: 0, to: 3, d: 1.2 }] },
  // 16+16A+18 (R) · 5 storeys, 18/24 m · block: bis 1900 · monument 09090362 · seen 2025: cream house along the school, red brown mansard, loggias, round corner
  k16: { body: 'plain', col: '#e2d6be', line: '#f0e7d4', base: 'stucco', h0: 4.2, st: 3.55, bay: 2.55, sill: 1, slope: '#8b3e34', cornice: 0.5, dorm: 7, dormCol: '#8b3e34', bays: [{ u: 0.3, w: 4.4, d: 0.8, from: 0, to: 4 }, { u: 0.7, w: 4.4, d: 0.8, from: 0, to: 4 }], gables: [{ u: 0.5, w: 7, h: 3, d: 0.1 }], balc: [{ every: 5, off: 2, w: 2, from: 0, to: 3, d: 1.1, kind: 'solid', rail: '#ece2cc' }], aus: [[0.7, 'APOTHEKE', '#f2efe4', '#b3202a']] },
  // 19 (L) · 7 storeys, 23/23 m · block: bis 1900 · seen 2025: the pink one: a slim block of the seventies, seven storeys, grey balconies between pink piers
  k19: { body: 'balcony', col: '#c9708f', line: '#d97a9c', base: 'shop', baseCol: '#8d8f90', h0: 3.4, st: 2.7, bay: 3.05, cornice: 0, yard: '#d9d6ce', roof: '#777b7d', balc: [{ every: 1, off: 0, w: 2.7, from: 0, to: 6, d: 1.1, kind: 'solid', rail: '#a7adae' }] },
  // 20 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: corner at Mainzer Straße, sand coloured, balconies on both sides of the corner, grey roof
  k20: { body: 'plain', col: '#d6cbb4', line: '#e5dcc8', base: 'stucco', h0: 4.2, st: 4.35, bay: 2.45, sill: 1, slope: '#4f4a49', roof: '#8e9391', cornice: 0.45, balc: [{ every: 10, off: 0, w: 2, from: 0, to: 3, d: 1.2 }, { every: 10, off: 5, w: 2, from: 0, to: 3, d: 1.2 }], awn: '#7a2430', awnIf: k => k < 2 },
  // 21 (L) · 4 storeys, 20/20 m · block: bis 1900 · seen 2025: four high storeys, grey beige, little gables in a dark roof
  k21: { body: 'stucco', col: '#c4bba6', line: '#e2dccd', base: 'stucco', h0: 4.5, st: 5.1, bay: 3.0, sill: 2, cornice: 0.7, roof: '#5b5f63', levels: [[0.82, 'stucco', '#c4bba6'], [1, 'pan', '#a24a3b']], gables: [{ u: 0.22, w: 4, h: 1.6, d: 0.1, shape: 'step' }, { u: 0.78, w: 4, h: 1.6, d: 0.1, shape: 'step' }], open: 0, flower: 0 },
  // 23 (L) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: white, ten close axes, a big roof of dark red tiles
  k23: { body: 'stucco', col: '#e6e5df', line: '#f7f6f2', base: 'stucco', h0: 4.1, st: 3.95, bay: 2.27, sill: 2, slope: '#a8392f', cornice: 0.6, awn: '#a3302c', awnIf: k => k > 5, aus: [[0.25, 'KIOSK', '#e8c522', '#1a1a1a']] },
  // 24 (R) · 5 storeys, 22/23 m · block: bis 1900 · seen 2025: grey white with every ornament left, balconies, and a mansard of dark green tiles
  k24: { body: 'stucco', col: '#d9dfe2', line: '#f0f3f3', base: 'stucco', h0: 4.3, st: 4.3, bay: 2.45, sill: 2, slope: '#355e4a', cornice: 0.8, dorm: 5, dormCol: '#3d6a55', bays: [{ u: 0.5, w: 3.8, d: 0.8, from: 0, to: 3, balcony: {} }] },
  // 25 (L) · 5 storeys, 21/22 m · block: bis 1900 · seen 2025: white stucco with iron balconies, brown red roof
  k25: { body: 'stucco', col: '#e9e7e0', line: '#f5f3ee', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.58, sill: 2, slope: '#8a3f35', cornice: 0.7, balc: [{ every: 6, off: 1, w: 1.8, from: 0, to: 3, d: 1.2 }, { every: 6, off: 4, w: 1.8, from: 0, to: 3, d: 1.2 }] },
  // 26 (R) · 5 storeys, 16/21 m · block: bis 1900 · seen 2025: grey beige, eleven axes in rank and file, nothing on it
  k26: { body: 'plain', col: '#bdb3a2', line: '#cdc4b4', base: 'stucco', h0: 3.9, st: 3.08, bay: 2.36, sill: 1, slope: '#85868a', slopeSkin: 'bitumen', cornice: 0.35, awn: '#7a1f2c', aus: [[0.4, 'BAKLAVA', '#23524c', '#f6e7cf']] },
  // 27 (L) · 6 storeys, 20/24 m · block: bis 1900 · seen 2025: the medical centre: white ribbons round the corner, dark glass, a storey set back under a green roof
  k27: { body: 'ribbon', col: '#e6e4dd', line: '#f0eeea', base: 'shop', baseCol: '#4a4d50', h0: 4.2, st: 3.25, bay: 3.3, cornice: 0.2, top: 'glass', topCol: '#d9d8d2', roof: '#8d8f4e', aus: [[0.7, 'APOTHEKE', '#f2efe4', '#b3202a']] },
  // 28 (R) · 3 storeys, 14/16 m · block: bis 1900 · monument 09090491 · seen 2025: from about 1868, when this was still a country road: three storeys, red roof
  k28: { body: 'stucco', col: '#ddd0b6', line: '#ebe1cc', base: 'stucco', h0: 4.0, st: 4.9, bay: 2.2, sill: 2, slope: '#cf4433', cornice: 0.5, ground: 'gss' },
  // 30 (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: corner at Reuterstraße, pale blue white, bays on both streets, red brown mansard
  k30: { body: 'stucco', col: '#d9e2ea', line: '#f0f4f6', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.3, sill: 2, slope: '#7e3f36', cornice: 0.7, bays: [{ u: 0.24, w: 3.8, d: 0.8, from: 0, to: 3, balcony: {} }, { u: 0.76, w: 3.8, d: 0.8, from: 0, to: 3, balcony: {} }], awn: '#a01f2f', awnIf: k => k < 7 },
  // 33 (L) · 5 storeys, 20/24 m · block: 1901-1910 · seen 2025: beside the filling station: plain cream, red roof with wide dormers of sheet metal, dark red awnings
  k33: { body: 'plain', col: '#ece2c0', line: '#f3ebd2', base: 'stucco', h0: 4.0, st: 3.95, bay: 2.58, sill: 0, slope: '#bf3c30', dorm: 4.2, dormCol: '#9a9fa1', cornice: 0.3, awn: '#87202e', mend: 0 },
  // 35 (L) · 5 storeys, 18/24 m · block: 1901-1910 · seen 2025: white, tall windows, balconies, orange roof
  k35: { body: 'stucco', col: '#f0efea', line: '#f8f7f3', base: 'stucco', h0: 4.0, st: 3.45, bay: 2.6, sill: 1, slope: '#d2562f', cornice: 0.5, balc: [{ every: 3, off: 1, w: 1.9, from: 0, to: 3, d: 1.1 }], awn: '#c0273a' },
  // 34 (R) · 6 storeys, 19/21 m · block: bis 1900 · seen 2025: round corner, anthracite roof running up to a point, grey plaster
  k34: { body: 'plain', col: '#cbc8c1', line: '#dcdad4', base: 'stucco', h0: 3.9, st: 3.08, bay: 2.4, sill: 1, slope: '#45484d', slopeSkin: 'seam', cornice: 0.45, aus: [[0.4, 'BRAUTMODEN', '#f4e6ea', '#7a2a44']] },
  // 37B+37A+37 (L) · 8 storeys, 15/15 m · block: 1901-1910 · seen 2025: three white bays with glass sides, stepped up to a roof of sheet zinc
  k37b: { body: 'modern', col: '#eceae4', line: '#f4f3ee', base: 'shop', baseCol: '#cfcdc6', h0: 4.2, st: 2.9, bay: 2.1, cornice: 0.2, roof: '#a9aeac', roofSkin: 'seam' },
  // 36 (R) · 5 storeys, 20/22 m · block: bis 1900 · seen 2025: grey white with bays, dark roof
  k36: { body: 'stucco', col: '#dedcd4', line: '#edebe4', base: 'stucco', h0: 4.2, st: 3.95, bay: 2.5, sill: 2, slope: '#4c4f55', cornice: 0.6, bays: [{ u: 0.5, w: 4.4, d: 0.8, from: 0, to: 3, balcony: {} }], ground: 'gsss' },
  // 39 (L) · 5 storeys, 22/23 m · block: 1901-1910 · seen 2025: cream with balconies in the middle, a dark roof with a red edge
  k39: { body: 'stucco', col: '#eadcc0', line: '#f4ead6', base: 'stucco', h0: 4.2, st: 3.75, bay: 2.5, sill: 1, cornice: 0.5, levels: [[0.84, 'stucco', '#eadcc0'], [1, 'pan', '#b0503a']], roof: '#4d5054', balc: [{ every: 6, off: 2, w: 2, from: 0, to: 3, d: 1.2 }], open: 0, flower: 0 },
  // 38 (R) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: light stucco, balconies left and right of the middle, dark roof
  k38: { body: 'stucco', col: '#d3d0c8', line: '#e8e5dd', base: 'stucco', h0: 4.2, st: 3.95, bay: 2.3, sill: 2, slope: '#53565b', cornice: 0.65, balc: [{ every: 5, off: 1, w: 2, from: 0, to: 3, d: 1.3 }], wear: 1.2 },
  // 41 (L) · 5 storeys, 21/21 m · block: 1901-1910 · monument 09090492 · seen 2025: 1891: the only front of bare orange brick here, with bands of glazed stone, over a turquoise shop
  k41: { body: 'brickold', col: '#e2a27e', line: '#8f4c35', base: 'shop', baseCol: '#5fa39d', h0: 4.2, st: 4.2, bay: 2.44, sill: 1, cornice: 0.6, roof: '#4b4e52', age: 'old', ground: 'gsss' },
  // 40 (R) · 5 storeys, 20/20 m · block: bis 1900 · seen 2025: dark blue grey paint with white frames, a tan flat roof
  k40: { body: 'stucco', col: '#8f9aa8', line: '#dfe3e6', base: 'stucco', baseCol: '#a4adb8', h0: 4.0, st: 3.9, bay: 2.38, sill: 2, cornice: 0.5, roof: '#b79a80' },
  // 42 (R) · 4 storeys, 17/19 m · block: bis 1900 · seen 2025: one storey lower than its neighbours, white grey, grey dormers
  k42: { body: 'plain', col: '#dcdbd6', line: '#eae9e4', base: 'stucco', h0: 4.0, st: 4.1, bay: 2.45, sill: 1, slope: '#6f7276', slopeSkin: 'bitumen', dorm: 4.6, dormCol: '#83878a', cornice: 0.4, awnAuto: 0 },
  // 43 (L) · 5 storeys, 21/21 m · block: 1901-1910 · seen 2025: smooth, sand coloured, dark flat roof
  k43: { body: 'plain', col: '#e0d6bd', line: '#ebe3cf', base: 'stucco', h0: 4.2, st: 4.2, bay: 2.36, sill: 1, cornice: 0.45, roof: '#4d5053' },
  // 44 (R) · 6 storeys, 21/23 m · block: bis 1900 · seen 2025: filled gap after the war: six low storeys, grey plaster, red strip of tiles with skylights
  k44: { body: 'fifties', col: '#c5cacd', line: '#d5d9db', base: 'shop', baseCol: '#9da2a5', h0: 3.8, st: 3.5, bay: 2.8, cornice: 0.15, slope: '#c04a35', roof: '#9a9d9e', balc: [{ every: 9, off: 4, w: 2.4, from: 0, to: 4, d: 1.1, kind: 'solid', rail: '#aeb4b7' }] },
  // 47+45 (L) · 5 storeys, 21/21 m · block: 1901-1910 · seen 2025: two houses, one front: light blue grey with all its stucco, twelve axes, a roof of pale green sheet metal
  k47: { body: 'stucco', col: '#d6dee4', line: '#eef2f4', base: 'stucco', h0: 4.3, st: 4.1, bay: 2.2, sill: 2, cornice: 0.85, roof: '#b6c2b8', roofSkin: 'seam', awn: '#7f2436', awnIf: k => k > 6, aus: [[0.3, 'SHISHA', '#23211f', '#ffd76a']] },
  // 49 (L) · 5 storeys, 20/23 m · block: 1901-1910 · seen 2025: grey white, two rows of balconies, red roof
  k49: { body: 'stucco', col: '#dddcd6', line: '#ecebe6', base: 'stucco', h0: 4.1, st: 3.77, bay: 2.4, sill: 1, slope: '#cc4632', cornice: 0.5, balc: [{ every: 7, off: 1, w: 2, from: 0, to: 3, d: 1.2 }, { every: 7, off: 5, w: 2, from: 0, to: 3, d: 1.2 }], awn: '#8e2a35', awnIf: k => k > 3 },
  // 46 (R) · 5 storeys, 21/21 m · block: bis 1900 · seen 2025: dark wine red with white stucco round every window
  k46: { body: 'stucco', col: '#8a5a56', line: '#e6e0d6', base: 'stucco', baseCol: '#a07672', h0: 4.2, st: 4.3, bay: 2.43, sill: 2, cornice: 0.75, roof: '#8c908e', tone: 0.4 },
  // 48 (R) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: grey beige, nine axes, bare, brown roof
  k48: { body: 'plain', col: '#c3b9a8', line: '#d3cab9', base: 'stucco', h0: 4.0, st: 3.85, bay: 2.4, sill: 1, slope: '#6d5c56', cornice: 0.35 },
  // 51 (L) · 5 storeys, 19/24 m · block: 1901-1910 · seen 2025: white, recessed balconies at the left, a wide red gable roof
  k51: { body: 'plain', col: '#eeece6', line: '#f6f5f0', base: 'stucco', h0: 4.1, st: 3.8, bay: 2.35, sill: 2, slope: '#c94a35', cornice: 0.5, gables: [{ u: 0.52, w: 8, h: 3.2, d: 0.1, shape: 'tri', style: null }], balc: [{ every: 9, off: 0, w: 2, from: 0, to: 3, d: 0.9, kind: 'solid', rail: '#dedcd4' }] },
  // 50 (R) · 5 storeys, 17/20 m · block: bis 1900 · seen 2025: last house before the gap, cream, red brown roof, its bare side painted in broad fields (our own picture)
  k50: { body: 'plain', col: '#e4dfd2', line: '#efebe1', base: 'stucco', h0: 3.9, st: 3.38, bay: 2.43, sill: 1, slope: '#8c4238', cornice: 0.4, wear: 1.5, aus: [[0.5, 'HANDY', '#1f7a4a', '#f4f2ec']] },
  // 53 (L) · 5 storeys, 20/24 m · block: 1901-1910 · seen 2025: corner at Weichselstraße, white, cut corner with a blue field over the door
  k53: { body: 'plain', col: '#eceae5', line: '#f5f4f0', base: 'stucco', h0: 4.1, st: 3.87, bay: 2.45, sill: 1, slope: '#d0492f', cornice: 0.55 },
  // 54 (R) · 5 storeys, 19/23 m · block: bis 1900 · seen 2025: yellow, one narrow bay, orange roof, standing free beside the car park
  k54: { body: 'plain', col: '#e3c46f', line: '#efd795', base: 'stucco', h0: 4.0, st: 3.75, bay: 2.35, sill: 1, slope: '#d4552f', cornice: 0.4, bays: [{ u: 0.5, w: 2.4, d: 0.7, from: 0, to: 3 }] },
  // 55 (L) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: white grey, two shallow bays, balconies, red awnings
  k55: { body: 'stucco', col: '#dfe1e0', line: '#eff0ee', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.4, sill: 2, slope: '#d2502f', cornice: 0.65, bays: [{ u: 0.2, w: 3.6, d: 0.7, from: 0, to: 3, balcony: {} }, { u: 0.8, w: 3.6, d: 0.7, from: 0, to: 3, balcony: {} }], awn: '#b81f2d', aus: [[0.5, 'CAFÉ', '#b81f2d', '#fff1d6']] },
  // 56 (R) · 4 storeys, 18/18 m · block: bis 1900 · seen 2025: yellow too, four storeys, grey roof
  k56: { body: 'plain', col: '#e0c57e', line: '#eed8a0', base: 'stucco', h0: 4.2, st: 4.55, bay: 2.33, sill: 1, slope: '#868783', slopeSkin: 'bitumen', roof: '#8b8d89', cornice: 0.35 },
  // 58 (R) · 5 storeys, 22/25 m · block: bis 1900 · monument 09090442 · seen 2025: 1907 and 1908: beige, two bays, a high round gable in a red roof
  k58: { body: 'plain', col: '#d9c7a0', line: '#e9dcbd', base: 'stucco', h0: 4.6, st: 4.45, bay: 2.6, sill: 1, slope: '#c24a35', cornice: 0.6, bays: [{ u: 0.2, w: 3.8, d: 0.9, from: 0, to: 4 }, { u: 0.8, w: 3.8, d: 0.9, from: 0, to: 4 }], gables: [{ u: 0.5, w: 8, h: 4.4, d: 0.15, shape: 'round', style: null }], balc: [{ every: 7, off: 3, w: 2.4, from: 0, to: 3, d: 1.1, kind: 'solid', rail: '#e2d2ae' }] },
  // 57 (L) · 5 storeys, 20/22 m · block: 1901-1910 · seen 2025: cream white, eight axes, no bays, red roof
  k57: { body: 'stucco', col: '#e6dabb', line: '#f7f3e8', base: 'stucco', h0: 4.1, st: 3.8, bay: 2.32, sill: 2, slope: '#cb4231', cornice: 0.6, awn: '#6e2338', awnIf: k => k > 3 },
  // 60+62 (R) · 5 storeys, 22/22 m · block: bis 1900 · seen 2025: white, dark iron balconies, a small round gable, red awning
  k60: { body: 'stucco', col: '#f0eeea', line: '#f8f7f4', base: 'stucco', h0: 4.3, st: 4.35, bay: 2.4, sill: 2, cornice: 0.7, roof: '#85898a', balc: [{ every: 5, off: 2, w: 2, from: 0, to: 3, d: 1.3 }], gables: [{ u: 0.5, w: 5, h: 2.6, d: 0.12, shape: 'round', style: null }], awn: '#a51f2b', awnIf: k => k < 4 },
  // 59 (L) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: the light blue one, old brown red tiles, dark blue awnings
  k59: { body: 'stucco', col: '#a9c4dc', line: '#dbe6ee', base: 'stucco', baseCol: '#b9cddd', h0: 4.2, st: 4.22, bay: 2.33, sill: 2, slope: '#a5533f', cornice: 0.6, awn: '#22406e' },
  // 63+61 (L) · 5 storeys, 25/25 m · block: 1901-1910 · seen 2025: very long and cream, eleven axes, pink awnings over all shops
  k63: { body: 'stucco', col: '#e5d4aa', line: '#f6eedc', base: 'stucco', h0: 4.4, st: 4.2, bay: 2.3, sill: 2, cornice: 0.55, levels: [[0.84, 'stucco', '#e5d4aa'], [1, 'pan', '#cb4a33']], roof: '#55585b', awn: '#c2408a', balc: [{ every: 12, off: 0, w: 1.9, from: 0, to: 3, d: 1.1 }], open: 0, flower: 0 },
  // 65 (L) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: yellow cream with loggias in the middle, brown red roof
  k65: { body: 'plain', col: '#e6d594', line: '#f5edcf', base: 'stucco', h0: 4.2, st: 4.15, bay: 2.3, sill: 1, slope: '#9c4a3b', cornice: 0.5, balc: [{ every: 3, off: 1, w: 2, from: 0, to: 3, d: 0.8, kind: 'solid', rail: '#f2e9c6' }], awn: '#d8502c', awnIf: k => k < 3 },
  // 66 (R) · 11 storeys, 6/34 m · block: bis 1900 · Neukölln Arcaden · colour #618AC9 (OSM) · seen 2025: shopping centre of 2000: ribbons of glass and grey metal along the street, white with coloured fields to the south, a round glass head at the crossing (extras.js)
  k66: { body: 'ribbon', slope: '#8a9196', slopeSkin: 'seam', col: '#9aa3a7', line: '#c4c9ca', base: 'shop', baseCol: '#7d8488', h0: 4.6, st: 3.6, bay: 3.2, cornice: 0, roof: '#8d8f52', yard: '#9ba4a7', fine: 0, at: w => (w.x > 1594 && w.z > 4170 && w.dir !== 'W' ? { body: 'glass', col: '#a7b0b3' } : w.dir === 'S' || w.dir === 'W' ? { col: '#e5e3da', baseCol: '#5d7276' } : {}) },
  // 67 (L) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: cream, brown roof, one line of balconies
  k67: { body: 'stucco', col: '#dfcda6', line: '#f5ecd8', base: 'stucco', h0: 4.1, st: 4.1, bay: 2.28, sill: 1, slope: '#7d463c', cornice: 0.5, balc: [{ every: 6, off: 4, w: 1.9, from: 0, to: 3, d: 1.2 }], awn: '#2b2c2e', aus: [[0.4, 'HANDY', '#1f7a4a', '#f4f2ec']] },
  // 69 (L) · 5 storeys, 21/24 m · block: 1901-1910 · seen 2025: grey, two small gables over shallow bays
  k69: { body: 'stucco', col: '#d9d4c8', line: '#e8e4da', base: 'stucco', h0: 4.2, st: 4.2, bay: 2.26, sill: 2, slope: '#cd4a34', cornice: 0.6, bays: [{ u: 0.18, w: 3.4, d: 0.5, from: 0, to: 4 }, { u: 0.82, w: 3.4, d: 0.5, from: 0, to: 4 }], gables: [{ u: 0.18, w: 3.4, h: 2, d: 0.5 }, { u: 0.82, w: 3.4, h: 2, d: 0.5 }], ground: 'ssgsss' },
  // 71 (L) · 5 storeys, 20/25 m · block: 1901-1910 · seen 2025: corner at Fuldastraße, white, red roof, balconies up the front
  k71: { body: 'stucco', col: '#e4e0d2', line: '#f6f4ee', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.4, sill: 2, slope: '#d0432f', cornice: 0.65, balc: [{ every: 4, off: 1, w: 1.9, from: 0, to: 3, d: 1.2 }], awn: '#2f6f54', awnIf: k => k < 3, aus: [[0.75, 'JUWELIER', '#23211f', '#f0d58a']] },
  // Fuldastraße 1, Fuldastraße 2 (L) · 5 storeys, 20/24 m · block: 1901-1910 · seen 2025: long side to Fuldastraße, off white, red roof
  kx_3: { body: 'plain', col: '#e6e0d2', line: '#f0ebdf', base: 'stucco', h0: 4.1, st: 3.93, bay: 2.6, sill: 1, slope: '#cc4a35', cornice: 0.5, aus: [[0.3, 'BAR', '#2b1f33', '#ffd76a']] },
  // 75 (L) · 5 storeys, 20/23 m · block: 1901-1910 · seen 2025: round corner, pale and worn, an old grey roof
  k75: { body: 'plain', col: '#dcd8d0', line: '#e8e5de', base: 'stucco', h0: 4.2, st: 4.05, bay: 2.5, sill: 1, slope: '#8a8b88', slopeSkin: 'bitumen', cornice: 0.5, wear: 1.3 },
  // 76 (R) · 5 storeys, 13/23 m · block: 1901-1910 · seen 2025: dark brown department store of the seventies, stepped, long bands of windows
  k76: { body: 'ribbon', col: '#6f4d3f', line: '#8a6655', base: 'shop', baseCol: '#4d3a33', h0: 4.6, st: 4.0, bay: 3.4, cornice: 0.15, roof: '#a58d78', slope: '#8d7562', fine: 0 },
  // 78 (R) · 5 storeys, 20/23 m · block: 1901-1910 · seen 2025: stone coloured, balconies in pairs, dark roof, green awning
  k78: { body: 'stucco', col: '#cfc6b2', line: '#e0d8c6', base: 'stucco', h0: 4.2, st: 3.95, bay: 2.4, sill: 2, slope: '#575a5e', cornice: 0.6, balc: [{ every: 4, off: 1, w: 2, from: 0, to: 3, d: 1.3 }], awn: '#1f6b52', awnIf: k => k < 5 },
  // 79+77 (L) · 4 storeys, 3/3 m · block: 1901-1910 · Amtsgericht Neukölln · monument 09090493 · seen 2025: courthouse 1899 to 1901, cream plaster and sandstone, red roof. The survey has it 3 m high, eaves by hand
  k79: { body: 'court2', col: '#e7d8b2', line: '#cbb68c', base: 'foot', baseCol: '#b9a98a', h0: 4.4, st: 4.4, bay: 3.4, sill: 0, cornice: 0.6, pil: [2, 0.6, 0.16], yard: '#b08a6a', fine: 0 },
  // 80 (R) · 4 storeys, 20/21 m · block: 1901-1910 · seen 2025: white and pale blue, four high storeys, long balcony on the first floor
  k80: { body: 'stucco', col: '#dde5ea', line: '#f3f6f7', base: 'stucco', h0: 4.6, st: 4.95, bay: 2.52, sill: 2, slope: '#8f9395', slopeSkin: 'bitumen', cornice: 0.7, balc: [{ every: 40, off: 3, w: 9, from: 0, to: 0, d: 1.3 }, { every: 8, off: 3, w: 2.2, from: 1, to: 2, d: 1.2 }], aus: [[0.5, 'APOTHEKE', '#f2efe4', '#b3202a']] },
  // 82 (R) · 5 storeys, 19/23 m · block: 1901-1910 · seen 2025: corner at Boddinstraße, beige, red mansard, stacked balconies, a dark band over the shops
  k82: { body: 'plain', col: '#d6c6a6', line: '#e6d9bd', base: 'stucco', baseCol: '#6b4038', h0: 4.2, st: 3.75, bay: 2.4, sill: 1, slope: '#8f342c', cornice: 0.5, balc: [{ every: 5, off: 2, w: 2.1, from: 0, to: 3, d: 1.2, kind: 'solid', rail: '#dccdb0' }] },
  // 84 (R) · 6 storeys, 21/22 m · block: 1901-1910 · seen 2025: office house round the corner: white grid, six storeys, black ground floor, roof of grey sheet metal
  k84: { body: 'square', col: '#e9e8e4', line: '#f2f1ee', base: 'shop', baseCol: '#3f4245', h0: 4.6, st: 3.24, bay: 2.3, cornice: 0.15, slope: '#70757c', slopeSkin: 'seam', roof: '#70757c' },
  // 88 (R) · 5 storeys, 22/24 m · block: 1901-1910 · seen 2025: corner at Neckarstraße, cream, curved gables at both ends, dark balconies
  k88: { body: 'plain', col: '#e7dabc', line: '#f3ead3', base: 'stucco', h0: 4.4, st: 4.33, bay: 2.5, sill: 2, slope: '#77453b', roof: '#8a8d8c', cornice: 0.6, gables: [{ u: 0.12, w: 5, h: 2.4, d: 0.12, shape: 'round', style: null }, { u: 0.88, w: 5, h: 2.4, d: 0.12, shape: 'round', style: null }], balc: [{ every: 4, off: 2, w: 2, from: 0, to: 3, d: 1.3 }], aus: [[0.3, 'APOTHEKE', '#f2efe4', '#b3202a']] },
  // Erkstraße 1A (L) · 4 storeys, 16/21 m · 1877 · monument 09090464 · seen 2025: 1877, cream, four storeys round the corner of Erkstraße, dark red roof, blue awnings
  kx_4: { body: 'stucco', col: '#eee6d4', line: '#f7f1e4', base: 'stucco', h0: 4.1, st: 4.05, bay: 2.4, sill: 2, slope: '#8f4035', cornice: 0.8, awn: '#1f4a86', awnIf: k => k % 3 === 1, aus: [[0.7, 'DÖNER', '#b3202a', '#fff1d6']] },
  // 89 (L) · 5 storeys, 20/23 m · block: bis 1900 · seen 2025: white, smooth, six axes, green and dark awnings
  k89: { body: 'plain', col: '#f0efec', line: '#f6f5f2', base: 'stucco', h0: 4.0, st: 3.6, bay: 2.4, sill: 1, slope: '#85837d', slopeSkin: 'bitumen', cornice: 0.25, awn: '#1f5a4c', awnIf: k => k < 4, aus: [[0.6, 'OCAKBAŞI', '#7a1f1a', '#ffe9c9']] },
  // 91 (L) · 6 storeys, 20/24 m · block: bis 1900 · seen 2025: the bank, rebuilt: white wall at the left with one glass bay, glass on every floor at the right
  k91: { body: 'glass', col: '#e9e9e6', line: '#f2f2ef', base: 'shop', baseCol: '#dcdcd8', h0: 4.0, st: 3.2, bay: 1.6, cornice: 0.2, roof: '#80604f' },
  // 93 (L) · 5 storeys, 18/25 m · block: bis 1900 · seen 2025: cream and pink, a great triangular gable over the middle, balconies at the side
  k93: { body: 'plain', col: '#ecd3bf', line: '#f7ece0', base: 'stucco', h0: 4.1, st: 3.57, bay: 2.5, sill: 2, slope: '#7c4438', cornice: 0.5, gables: [{ u: 0.5, w: 11, h: 5.6, d: 0.14, shape: 'tri', style: 'plain' }], balc: [{ every: 8, off: 7, w: 2, from: 0, to: 3, d: 1.1, kind: 'solid', rail: '#f0dccb' }], awn: '#c9bfae', awnIf: k => k < 2, aus: [[0.4, 'APOTHEKE', '#f2efe4', '#b3202a']] },
  // 92 (R) · 6 storeys, 26/27 m · 1967 · seen 2025: 1967, new skin in the 2000s: blue grey metal over two storeys of glass along the street, white to the sides
  k92: { body: 'ribbon', col: '#b3bdc5', line: '#aebac4', base: 'shop', baseCol: '#7b858c', h0: 5, st: 4.3, bay: 4.2, cornice: 0, roof: '#6d7070', levels: [[0.38, 'glass', '#a7b2ba'], [1, 'ribbon', '#b3bdc5']], fine: 0, yard: '#e2e2de', at: w => ((w.dir === 'S' && w.x < 1815) || w.dir === 'W' || w.dir === 'N' ? { col: '#eaeae6', baseCol: '#c9cac7', levels: [[0.55, 'wall', '#eaeae6'], [1, 'ribbon', '#eaeae6']] } : {}) },
  // 95 (L) · 5 storeys, 18/26 m · 1953 · Cank Berlin · seen 2025: department store, today for events: closed walls of ochre ribs between golden glass bays, a slope of grey sheet metal on top (extras.js)
  k95: { body: 'gold', col: '#b59f5c', line: '#e6e2d6', base: 'shop', baseCol: '#b9b3a6', h0: 4.2, st: 3.5, cornice: 0, roof: '#74473c', slope: '#b7b1a4', slopeSkin: 'seam', fine: 0, yard: '#cfc9bc' },
  // 100 (R) · 5 storeys, 21/27 m · block: bis 1900 · monument 09090495 · seen 2025: 1904 and 1905 for a savings club: light stone, red roof, a dome at the corner
  k100: { body: 'blocks', col: '#d8cbb0', line: '#e8ddc6', base: 'stucco', h0: 4.4, st: 4.15, bay: 2.5, sill: 2, slope: '#a63f33', cornice: 0.7, balc: [{ every: 5, off: 2, w: 2, from: 0, to: 3, d: 1.2 }] },
  // 102 (R) · 3 storeys, 12/17 m · block: bis 1900 · seen 2025: three storeys, beige, red roof with white dormers
  k102: { body: 'plain', col: '#dccfae', line: '#ebe1c8', base: 'stucco', h0: 4.3, st: 4.05, bay: 2.35, sill: 1, slope: '#bd4634', dorm: 4, dormCol: '#d9d6cc', cornice: 0.5 },
  // 104 (R) · 5 storeys, 21/24 m · block: bis 1900 · seen 2025: ivory with a dark dome at the corner of Werbellinstraße, balconies up the front
  k104: { body: 'stucco', col: '#e4d8b8', line: '#f6f0e2', base: 'stucco', h0: 4.4, st: 4.2, bay: 2.45, sill: 2, slope: '#cc4a34', cornice: 0.75, balc: [{ every: 4, off: 1, w: 2, from: 0, to: 3, d: 1.3 }] },
  // 101 (L) · 7 storeys, 23/23 m · block: 1901-1910 · Kalle Neukölln · seen 2025: the old department store, turned inside out: a white grid, openings two storeys high, close slits over them
  k101: { body: 'kalle', col: '#eceae4', line: '#f5f4f0', base: 'shop', baseCol: '#e4e2db', h0: 5.2, cornice: 0, roof: '#9db0a8', levels: [[0.62, 'kalle', '#eceae4'], [1, 'slits', '#eceae4']], fine: 0, yard: '#dcdad4' },
  // 107 (L) · 4 storeys, 22/28 m · block: 1901-1910 · monument 09090473 · seen 2025: savings bank of 1915 to 1918: sandstone, tall windows, red roof
  k107: { body: 'stone', col: '#cdbb98', line: '#d9c9a9', base: 'vault', baseCol: '#b8a583', h0: 5.4, st: 4.6, bay: 3.0, cornice: 0.8, slope: '#cf4f36', pil: [1, 0.55, 0.14], age: 'old' },
  // 108 (R) · 5 storeys, 19/23 m · block: 1971-1980 · monument 09090496 · seen 2025: 1899, ivory stucco round the corner, balconies like belts, dark brown roof
  k108: { body: 'stucco', col: '#e8dfca', line: '#f4eddc', base: 'stucco', h0: 4.2, st: 3.65, bay: 2.5, sill: 2, slope: '#5c403a', roof: '#6d6a66', cornice: 0.75, balc: [{ every: 3, off: 1, w: 2.1, from: 0, to: 3, d: 1.2 }] },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = { k79: ['Amtsgericht Neukölln', 60, 'Courthouse of 1901, with a prison behind it'], k66: ['Neukölln Arcaden', 60, 'Shops, a cinema and a library under one roof'], k95: ['Former C&A', 40, 'A department store of 1953, now a place for events'], k107: ['Sparkasse', 35, 'A savings bank of the First World War'], k2: ['Rollkrug', 40, 'Named after an old inn at the gate of Rixdorf'] };
