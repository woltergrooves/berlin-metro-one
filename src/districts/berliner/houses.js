// Berlin Life — berliner/houses: how every house of Berliner Straße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
/** The side to the yard: the same wall without shops. */
const back = d => w => (w.dir === d && !w.front && w.l > 3 ? { base: null, sill: 0 } : {});
export const LOOK = {
  // Breite Straße 41 (L) · 4 storeys, 16/16 m · block: 2011-2015 · Fachärztezentrum Pankow ·· seen 2025: cream medical centre, windows in pairs, flat dark roof, a round corner
  bx_1: { body: 'karree', col: '#e9e4d4', line: '#d8d2c0', base: 'shop', h0: 4.2, st: 3.97, bay: 2.33, cornice: 0.2, belt: 0.15, roof: '#5f6264', at: w => (w.h < 5 ? { base: 'shop', h0: 3.1 } : {}) },
  // ? (L) · 4 storeys, 17/17 m · block: 2011-2015 ·· seen 2025: the pink joint between two new houses
  bx_2: { body: 'karree', col: '#c98d95', line: '#b87c85', base: 'shop', h0: 4.2, st: 4.13, bay: 3.00, cornice: 0.15, roof: '#8a8c8a' },
  // 1 (R) · 4 storeys, 16/21 m · block: bis 1900 ·· seen 2025: dusty pink, two flat bays with balconies, a curved gable between them, red tiles
  b1: { body: 'stucco', col: '#cf9c92', line: '#ddb5aa', base: 'stucco', h0: 4.2, st: 4.00, bay: 2.66, sill: 2, slope: '#b0503f', balc: [{ every: 7, w: 0.95, d: 1, kind: 'iron' }, { every: 9, off: 3, w: 1.6, d: 0.9, from: 1, to: 2, kind: 'iron' }], gables: [{ u: 0.3, w: 6.4, h: 2.9, shape: 'round', d: 0.2 }], ground: 'sswgwss', at: back('W') },
  // 2 (R) · 4 storeys, 16/20 m · block: bis 1900 ·· seen 2025: white with thin ochre bands, ochre shops, brown red tiles
  b2: { body: 'plain', col: '#e6e1d2', line: '#d2b67c', base: 'stucco', h0: 4.2, st: 4.00, bay: 2.62, sill: 2, baseCol: '#d3b06c', slope: '#8f4a3d', belt: 0.25, ground: 'sdsss', at: back('W') },
  // 3 (R) · 4 storeys, 14/15 m · block: bis 1900 ·· seen 2025: plain, off-white, one column of balconies at the left
  b3: { body: 'plain', col: '#dcdad2', line: '#e8e6de', base: 'stucco', h0: 4.1, st: 3.33, bay: 2.77, sill: 1, roof: '#7f8285', slope: '#7d8184', slopeSkin: 'bitumen', balc: [{ every: 9, off: 1, w: 1.2, d: 1, to: 1, kind: 'iron' }], ground: 'ssgsss', at: back('W') },
  // 4 (R) · 4 storeys, 14/15 m · block: bis 1900 ·· seen 2025: the richest front of the row: ochre fields, white frames
  b4: { body: 'stucco', col: '#d5a95d', line: '#ece2c8', base: 'stucco', h0: 4.0, st: 3.30, bay: 2.64, sill: 2, pil: [2, 0.4, 0.14], roof: '#7f8285', slope: '#7d8184', slopeSkin: 'bitumen', balc: [{ every: 9, off: 2, w: 1.7, d: 0.9, from: 0, to: 1, kind: 'iron' }], cornice: 0.7, ground: 'ssdsws' },
  // 129 (L) · 6 storeys, 17/20 m · block: 2011-2015 · Reha Tagesklinik Pankow ·· seen 2025: day clinic: pale stone, tall narrow frames that jump from storey to storey, a glass foot, solar panels
  b129: { body: 'reha', col: '#cfc6b0', line: '#bdb39c', base: 'lobby', h0: 3.6, st: 3.38, bay: 1.96, cornice: 0.2, belt: 0.3, roof: '#8a5a45', top: 'reha', topCol: '#cfc6b0' },
  // 5 (R) · 4 storeys, 16/16 m · block: bis 1900 ·· seen 2025: rose, white frames, iron balconies in the middle, a flat grey roof
  b5: { body: 'stucco', col: '#cfa3a4', line: '#e8dcd6', base: 'stucco', h0: 4.2, st: 3.87, bay: 2.57, sill: 2, roof: '#7f8285', slope: '#7d8184', slopeSkin: 'bitumen', balc: [{ every: 9, off: 3, w: 1.2, d: 0.95, to: 2, kind: 'iron' }], ground: 'sswdss' },
  // 6 (R) · 4 storeys, 3/18 m · block: bis 1900 ·· seen 2025: corner of Schulstraße: pale grey blue, orange red awnings, a grey polygon of a roof
  b6: { body: 'stucco', col: '#bccbd6', line: '#e6e9ea', base: 'stucco', h0: 3.2, st: 4.27, bay: 2.70, sill: 2, over: 1, roof: '#6b6f72', slope: '#7d8184', slopeSkin: 'bitumen', awn: '#c4553c', chim: 0, cornice: 0.2, ground: 'ssdsss' },
  // ? (R) · 3 storeys, 14/16 m · block: bis 1900 ·· seen 2025: stands alone: three storeys, bare grey ochre plaster, bright red tiles
  bx_3: { body: 'plain', col: '#a8977c', line: '#bba98c', base: 'stucco', h0: 4.0, st: 4.95, bay: 3.03, sill: 1, slope: '#bd5240', mend: 4, ground: 'wwdsws', baseCol: '#9a8a72', at: back('W') },
  // 8 (R) · 4 storeys, 17/19 m · block: bis 1900 ·· seen 2025: light blue, two columns of dark iron balconies, a brown steep roof
  b8: { body: 'stucco', col: '#bccddb', line: '#e4e9ec', base: 'stucco', h0: 4.3, st: 4.10, bay: 2.97, sill: 1, slope: '#75655d', slopeSkin: 'tile', balc: [{ every: 3, off: 1, w: 1.3, d: 1.1, to: 2, kind: 'iron', rail: '#2f3334' }], ground: 'wsdsw', at: back('W') },
  // 9 (R) · 1 storeys, 3/4 m · block: bis 1900 · Ramthun Polstermöbel ·· seen 2025: a low shop for upholstered furniture with a flat roof
  b9: { body: 'shop', col: '#d9d6cc', line: '#c9c5ba', base: null, h0: 3.4, st: 3.50, bay: 3.62, cornice: 0.3, roof: '#9a9c98', awn: '#b0322e', awnIf: k => k === 3, over: 1 },
  // 10 (R) · 4 storeys, 16/19 m · block: bis 1900 ·· seen 2025: old rose, smooth, white sashes
  b10: { body: 'plain', col: '#bd8480', line: '#d8b3ab', base: 'stucco', h0: 4.2, st: 4.00, bay: 2.54, sill: 1, slope: '#7d8184', slopeSkin: 'bitumen', roof: '#777b7e', ground: 'ssgsss', at: back('W') },
  // 122 (L) · 4 storeys, 17/18 m · block: ? ·· seen 2025: smooth cream, a red strip of tiles, a red awning over the bicycle shop
  b122: { body: 'plain', col: '#ebe2ca', line: '#f1ebda', base: 'stucco', h0: 4.0, st: 4.20, bay: 3.26, sill: 1, slope: '#bd5240', roof: '#85898a', awn: '#b8232c', awnIf: k => k === 2 || k === 3, ground: 'gwssssd' },
  // 11 (R) · 4 storeys, 16/18 m · block: bis 1900 ·· seen 2025: straw yellow, one column of balconies, snack bars below
  b11: { body: 'stucco', col: '#d8c698', line: '#ebe2c6', base: 'stucco', h0: 4.1, st: 3.63, bay: 2.86, sill: 1, slope: '#7d8184', slopeSkin: 'bitumen', roof: '#8a8e90', balc: [{ every: 9, off: 2, w: 1.2, d: 1, kind: 'iron' }], awn: '#7c5a3a', awnIf: k => k % 3 === 0, ground: 'sssdss' },
  // 121+120 (L) · 4 storeys, 17/29 m · 1913 · Janusz-Korczak-Bibliothek · monument 09085259 ·· seen 2025: white plaster, red brown windows, arches on the ground floor, a cellar with small windows, a slate roof with a row of round dormers; the round gable, the steps and the front garden are in extras.js
  b121: { body: 'waise', col: '#eeece6', line: '#f6f4ee', base: 'keller', h0: 2.2, bay: 3.30, st: 4.3, baseCol: '#d9d5ca', levels: [[0.33, 'waisebogen'], [1, 'waise']], cornice: 0.4, belt: 0.16, slope: '#4d5157', slopeSkin: 'bitumen', roof: '#4d5157', fine: 0, wear: 0, dirt: 0, yard: '#e6e3da', at: w => (w.front && w.h > 21 ? { eave: 17.6, levels: [[0.33, 'waise'], [0.85, 'waise'], [1, 'waiseklein']] } : w.h < 14 ? { cornice: 0.2 } : {}) },
  // 12 (R) · 4 storeys, 18/27 m · 1923 · monument 09085258 ·· seen 2025: former post office: ground floor of dark red brown stone, grey brown plaster above, the middle steps forward under a pointed gable, red tiles
  b12: { body: 'postamt', col: '#a1917f', line: '#b3a18d', base: 'postbogen', h0: 4.6, st: 4.40, bay: 2.73, baseCol: '#84564a', slope: '#b0503f', dorm: 6.5, dormCol: '#a34a3b', cornice: 0.5, belt: 0.3, age: 'old', chim: 2, awnAuto: 0, dish: 0, yard: '#a89a88', at: w => (w.front && w.y0 > 2 ? { top: 'postgross', topCol: '#96705f' } : {}) },
  // 13 (R) · 4 storeys, 18/19 m · block: bis 1900 ·· seen 2025: grey sandstone colours, iron balconies in both end axes, a dark storey of glass under a new zinc roof
  b13: { body: 'stucco', col: '#b5aa98', line: '#cfc6b5', base: 'stucco', h0: 4.4, st: 3.40, bay: 2.94, levels: [[0.77, 'stucco'], [1, 'dachband', '#5d5f63']], sill: 0, pil: [4, 0.5, 0.14, 14.6], slope: '#8f979d', slopeSkin: 'seam', roof: '#8f979d', balc: [{ every: 6, off: 0, w: 1, d: 1.1, to: 2, kind: 'iron' }], ground: 'sssgsss', at: back('W') },
  // 118+119 (L) · 4 storeys, 17/19 m · block: ? ·· seen 2025: corner of Hadlichstraße: pale salmon, a red strip of tiles, bays with balconies, a café on the terrace
  b118: { body: 'stucco', col: '#e6cfbb', line: '#f0e2d3', base: 'stucco', h0: 4.2, st: 4.13, bay: 2.88, eave: 16.4, sill: 1, slope: '#bd5240', roof: '#82868a', balc: [{ every: 4, off: 2, w: 1.2, d: 1.1, to: 2, kind: 'solid', rail: '#ecdccb' }], ground: 'sswdss' },
  // 117 (L) · 2 storeys, 10/11 m · block: ? ·· seen 2025: two storeys, cream, small gables in a grey roof
  b117: { body: 'plain', col: '#e2d8c0', line: '#eee6d3', base: 'plain', h0: 3.9, st: 5.50, bay: 2.50, sill: 1, slope: '#6f7579', slopeSkin: 'tile', cornice: 0.3 },
  // 13A (R) · 4 storeys, 19/19 m · block: bis 1900 ·· seen 2025: white grey, red strip of tiles, dark balconies in the middle
  b13a: { body: 'stucco', col: '#d9dadb', line: '#e9eae9', base: 'stucco', h0: 4.2, st: 3.80, bay: 2.44, eave: 15.6, sill: 2, slope: '#a94a3d', roof: '#7f8386', balc: [{ every: 9, off: 3, w: 1.6, d: 1, to: 2, kind: 'iron', rail: '#2c2f30' }], ground: 'ssgsss' },
  // 13B (R) · 4 storeys, 17/18 m · block: bis 1900 ·· seen 2025: white, two flat bays that end in balconies, red strip of tiles
  b13b: { body: 'stucco', col: '#e2e4e4', line: '#eff0ee', base: 'stucco', h0: 4.0, st: 3.60, bay: 2.54, sill: 2, slope: '#a94a3d', roof: '#7f8386', bays: [{ u: 0.27, w: 3.4, d: 0.7, from: 0, to: 2, bay: 1.7, balcony: {} }, { u: 0.73, w: 3.4, d: 0.7, from: 0, to: 2, bay: 1.7, balcony: {} }], ground: 'ssdsss' },
  // ? (L) · 2 storeys, 8/13 m · 1905 · Schalthaus Berlin-Pankow · monument 09085341 ·· not seen on the photo, estimated: switch house of the city power company, listed: brick, a gable to the street
  bx_4: { body: 'schalt', col: '#96604e', line: '#a9796a', base: null, h0: 0, bay: 3.33, st: 7.9, slope: '#a34a3b', cornice: 0.4, age: 'old', fine: 0 },
  // Garbátyplatz 1, Garbátyplatz 2 (R) · 4 storeys, 17/17 m · block: bis 1900 ·· seen 2025: the shopping centre at the station: a grey zinc box, upright fins, a long upper part set back
  bx_5: { body: 'fins', col: '#6f7376', line: '#565a5e', base: 'mall', h0: 4.6, st: 4.40, bay: 2.10, cornice: 0.3, belt: 0.3, roof: '#8b7d6f', yard: '#8a8e90', top: 'fins', topCol: '#7d8184', over: 1 },
  // ? (R) · 1 storeys, 7/7 m · block: ? ·· seen 2025: entrance to S and U station: pale concrete and glass, grass on the roof
  bx_6: { body: 'mall', col: '#cfd0cb', line: '#b9bbb7', base: null, h0: 0, bay: 2.20, st: 7, cornice: 0.25, roof: '#8d8f5e' },
  // ? (R) · 1 storeys, 3/6 m · block: ? · U-Bahn Gleichrichterwerk Pankow ·· seen 2025: substation of the U-Bahn: a low wall of pale stone under grass
  bx_7: { body: 'wall', col: '#bdb8ac', line: '#a9a498', base: null, h0: 0, st: 3.50, bay: 6.00, cornice: 0.2, roof: '#7f8a52' },
  // ? (R) · 1 storeys, 3/14 m · block: ? · U-Bahn Gleichrichterwerk Pankow ·· not seen on the photo, estimated: substation of the U-Bahn, the second half
  bx_8: { body: 'wall', col: '#b9b4a8', line: '#a9a498', base: null, h0: 0, st: 3.50, bay: 6.00, cornice: 0.2, roof: '#7a7c78' },
  // ? (R) · 1 storeys, 2/2 m · block: gemischte Baualtersklasse ·· not seen on the photo, estimated: substation of the U-Bahn, the steps
  bx_9: { body: 'wall', col: '#b3aea2', line: '#a9a498', base: null, h0: 0, st: 3.50, bay: 3.00, cornice: 0.15, roof: '#7a7c78' },
  // 15 (R) · 2 storeys, 13/14 m · block: gemischte Baualtersklasse ·· seen 2025: low house behind the pavement, a long grey roof, pale plaster
  b15: { body: 'plain', col: '#dcdcd4', line: '#c9c9c2', base: null, h0: 0, bay: 2.88, st: 3, slope: '#85807a', slopeSkin: 'bitumen', cornice: 0.2 },
  // Kissingenstraße 1, Kissingenstraße 1A (L) · 4 storeys, 20/20 m · block: 1901-1910 ·· seen 2025: the block at the crossing: cream white with yellow bays, brown grey steep roof
  bx_10: { body: 'stucco', col: '#ebe7da', line: '#f3efe4', base: 'stucco', h0: 4.2, st: 4.10, bay: 2.97, eave: 16.4, sill: 1, slope: '#7d7168', slopeSkin: 'tile', roof: '#74777a', at: w => (w.l > 20 && w.front ? { bays: [{ u: 0.16, w: 4.4, d: 0.7, from: 0, to: 3, bay: 2.2, col: '#e3bd62' }, { u: 0.66, w: 4.4, d: 0.7, from: 0, to: 3, bay: 2.2, col: '#e3bd62' }] } : {}), balc: [{ every: 4, off: 3, w: 1, d: 1, to: 2, kind: 'solid', rail: '#e3bd62' }], awn: '#3c4a68', awnIf: k => k === 2, ground: 'ssdssdsss' },
  // 16 (R) · 4 storeys, 20/20 m · block: gemischte Baualtersklasse ·· seen 2025: stands alone at the station: ochre yellow, white frames, red mansard with dormers, late shop and kebab below
  b16: { body: 'stucco', col: '#d8a850', line: '#ecdcb4', base: 'stucco', h0: 4.2, st: 3.15, bay: 2.71, eave: 16.8, sill: 2, slope: '#b0503f', dorm: 3.4, dormCol: '#b87062', roof: '#7f8386', yard: '#dc9f45', awn: '#2e3b52', awnIf: k => k > 2, ground: 'sssdsss' },
  // 17 (R) · 3 storeys, 10/12 m · block: gemischte Baualtersklasse ·· seen 2025: a leftover of the village: two low storeys, stained cream stucco, a white tin roof
  b17: { body: 'stucco', col: '#d3c8a6', line: '#e2d9bd', base: 'stucco', h0: 4.0, st: 3.15, bay: 2.77, sill: 2, slope: '#c9cac6', slopeSkin: 'seam', roof: '#cdceca', mend: 5, dirt: 1, ivy: [[0.5, 3, 0, 4.5]], ground: 'wwgsws', at: back('W') },
  // 114 (L) · 4 storeys, 15/18 m · block: 1901-1910 ·· seen 2025: white, brown grey steep roof, iron balconies at the right, a green awning over the café
  b114: { body: 'stucco', col: '#e3e8ea', line: '#f0f1ee', base: 'stucco', h0: 4.0, st: 3.50, bay: 2.75, sill: 2, slope: '#83766b', slopeSkin: 'tile', roof: '#7f8386', balc: [{ every: 9, off: 5, w: 1, d: 1.1, to: 2, kind: 'iron' }], awn: '#a9c25a', awnIf: k => k === 2 || k === 3, ground: 'sdsssg' },
  // 18 (R) · 4 storeys, 16/18 m · block: gemischte Baualtersklasse ·· seen 2025: never repaired: grey brown plaster without ornament, whitewashed ground floor, the way to the yard at the right
  b18: { body: 'plain', col: '#93897b', line: '#a59b8c', base: 'stucco', h0: 3.9, st: 3.87, bay: 2.60, sill: 1, baseCol: '#d5d9da', slope: '#a0523f', roof: '#8b8d8b', mend: 6, dirt: 1, wear: 0.6, ground: 'swdswg', at: back('W') },
  // 113 (L) · 5 storeys, 16/20 m · block: 1901-1910 ·· seen 2025: five low storeys in pale yellow, loggias at the left, bright red tiles
  b113: { body: 'fifties', col: '#ead9a4', line: '#dccb98', base: 'fifties', h0: 2.9, st: 3.32, bay: 2.62, slope: '#bd4a3f', cornice: 0.3, balc: [{ every: 9, off: 0, w: 1.3, d: 1.1, from: 0, kind: 'solid', rail: '#e3d5a8' }] },
  // 19 (R) · 4 storeys, 15/17 m · block: gemischte Baualtersklasse ·· seen 2025: the same grey brown, small balconies, whitewashed shops
  b19: { body: 'plain', col: '#8c8276', line: '#9f9586', base: 'stucco', h0: 3.8, st: 3.60, bay: 2.80, sill: 1, baseCol: '#cdd3d6', slope: '#94503f', roof: '#a3a5a2', mend: 5, dirt: 1, wear: 0.6, balc: [{ every: 9, off: 0, w: 1.1, d: 1, kind: 'iron' }], ground: 'sswdsss' },
  // 112A (L) · 6 storeys, 21/26 m · block: 1901-1910 ·· seen 2025: offices of the 1990s: white grey slabs, long windows, a tower of blue glass at the corner
  b112a: { body: 'buero', col: '#dcdedd', line: '#c8cccd', base: 'lobby', h0: 4.4, st: 3.32, bay: 2.53, cornice: 0.2, belt: 0.2, roof: '#9a8f82', baseCol: '#8f9698', yard: '#dcdedd' },
  // 19A (R) · 4 storeys, 14/17 m · block: gemischte Baualtersklasse ·· seen 2025: grey brown, a yellow board of the garage
  b19a: { body: 'plain', col: '#877d70', line: '#998f81', base: 'stucco', h0: 3.7, st: 3.50, bay: 2.80, sill: 1, baseCol: '#cdd3d6', slope: '#a5503f', roof: '#94968f', mend: 5, dirt: 1, wear: 0.6, ground: 'gswdss', aus: [[0.12, 'AUTO', '#d9b92e', '#20201e']] },
  // 20 (R) · 4 storeys, 13/17 m · block: gemischte Baualtersklasse ·· seen 2025: plain cream yellow of the 1950s, small windows, brown roof
  b20: { body: 'wohn', col: '#ddd0a2', line: '#cfc294', base: 'wohn', h0: 2.7, st: 2.62, bay: 2.71, slope: '#7a675b', slopeSkin: 'tile', cornice: 0.25, age: 'mid' },
  // 112 (L) · 5 storeys, 18/23 m · block: 1951-1960 ·· seen 2025: corner of Borkumstraße: cream, red tiles, a cut corner with round balconies
  b112: { body: 'stucco', col: '#e4d3b2', line: '#efe3cb', base: 'stucco', h0: 4.2, st: 3.53, bay: 2.57, eave: 18.2, sill: 1, slope: '#a94a3f', roof: '#7f8386', balc: [{ every: 6, off: 0, w: 1.1, d: 1.1, to: 3, kind: 'solid', rail: '#e6d8bc' }], awn: '#8c6a40', awnIf: k => k === 1, ground: 'ssdss' },
  // 111 (L) · 4 storeys, 18/19 m · block: 1951-1960 ·· seen 2025: grey brown stucco, a bay with a dark hood, half its ornaments left
  b111: { body: 'stucco', col: '#a3978a', line: '#c2b6a6', base: 'stucco', h0: 4.3, st: 4.40, bay: 3.33, sill: 2, slope: '#b56a5c', roof: '#7f8386', bays: [{ u: 0.34, w: 4, d: 0.9, from: 0, to: 3, bay: 2, roof: '#5b6064' }], balc: [{ every: 9, off: 4, w: 1.2, d: 1, to: 2, kind: 'iron' }], ground: 'ssdsgs' },
  // 20A+20B (R) · 6 storeys, 17/20 m · block: gemischte Baualtersklasse ·· seen 2025: new: six storeys, white frames, two glazed bays, a brown flat roof
  b20a: { body: 'rahmenglas', col: '#e3e6e6', line: '#cfd4d6', base: 'lobby', h0: 3.3, st: 3.38, bay: 2.71, cornice: 0.15, belt: 0.1, roof: '#b08a70', top: 'rahmenglas', topCol: '#c9ced0' },
  // 22 (R) · 5 storeys, 16/20 m · block: 1951-1960 ·· seen 2025: plain grey white, a red steep roof, evenly set small windows
  b22: { body: 'wohn', col: '#dcdcd4', line: '#cfcfc8', base: 'wohn', h0: 3, st: 3.28, bay: 2.74, slope: '#b0483d', cornice: 0.25, over: 1, balcAll: 1, stair: 3, age: 'mid' },
  // 23 (L) · 4 storeys, 18/21 m · block: 1951-1960 ·· seen 2025: sky blue stucco, white frames, balconies in the middle, a red roof with skylights
  b23: { body: 'stucco', col: '#9fbcd2', line: '#e4eaec', base: 'stucco', h0: 4.4, st: 3.45, bay: 2.75, sill: 2, slope: '#a5473c', roof: '#7f8386', balcAll: 1, balc: [{ every: 9, off: 2, w: 2.2, d: 1, to: 3, kind: 'iron' }], ground: 'ssgsss' },
  // ? (R) · 1 storeys, 4/4 m · block: 1951-1960 ·· not seen on the photo, estimated: a wing in the yard
  bx_11: { body: 'plain', col: '#d8d2c2', line: '#c9c3b3', base: null, h0: 0, bay: 3.00, st: 4, cornice: 0.2, roof: '#8a8c88' },
  // 21A (R) · 2 storeys, 8/9 m · block: gemischte Baualtersklasse ·· seen 2025: a hall in the yard: grey corrugated roof
  b21a: { body: 'works', col: '#cfc8b6', line: '#bdb6a4', base: 'works', h0: 4.2, st: 4.30, bay: 3.57, roof: '#8b8a7c', slope: '#8b8a7c', slopeSkin: 'seam', cornice: 0.2, yard: '#cfc8b6' },
  // ? (L) · 3 storeys, 12/12 m · block: 1951-1960 ·· not seen on the photo, estimated: a wing in the yard
  bx_12: { body: 'plain', col: '#d9cfbd', line: '#c9c0ae', base: 'plain', h0: 3.2, st: 3.30, bay: 2.88, slope: '#a04c40', cornice: 0.25 },
  // 25A+25 (L) · 6 storeys, 17/21 m · block: 1951-1960 ·· seen 2025: new: dark slate grey, long bands of windows, solar panels on a flat roof
  b25a: { body: 'schiefer', col: '#5a5f66', line: '#4b5057', base: 'schiefer', h0: 3.4, st: 3.45, bay: 2.61, cornice: 0.12, belt: 0.08, roof: '#8a6a55', top: 'schiefer', topCol: '#4b5057', at: w => (w.dir === 'E' && !w.front && w.x > 380 ? {} : { col: '#8f979b' }) },
  // ? (L) · 5 storeys, 20/20 m · block: 1951-1960 ·· seen 2025: the house behind it: apricot, a red strip of tiles
  bx_13: { body: 'plain', col: '#dcc0a0', line: '#e8d5bd', base: 'plain', h0: 3.4, st: 3.35, bay: 2.66, sill: 1, slope: '#a94a3f', roof: '#7f8386' },
  // 27 (L) · 2 storeys, 7/7 m · block: 1951-1960 ·· seen 2025: two storeys of the 1950s, white grey, a supermarket below, a youth club above, brown flat roof
  b27: { body: 'fifties', col: '#d5dadb', line: '#c3c8ca', base: 'shop', h0: 3.9, st: 3.50, bay: 2.52, cornice: 0.25, roof: '#9a8672', at: w => (w.dir === 'W' ? { base: 'fifties' } : {}) },
  // 29 (R) · 4 storeys, 18/21 m · block: 1951-1960 ·· seen 2025: dark grey stucco, bays at both ends, arches at the street
  b29: { body: 'stucco', col: '#978c80', line: '#b4a99b', base: 'stucco', h0: 4.4, st: 4.40, bay: 3.08, sill: 2, slope: '#a5473c', roof: '#878a8a', balc: [{ every: 2, off: 0, w: 1.1, d: 1, to: 2, kind: 'iron' }], ground: 'sgs', mend: 3, dirt: 1 },
  // 30 (R) · 5 storeys, 16/21 m · block: 1951-1960 ·· seen 2025: rebuilt after the war: pale blue, five low storeys, red tiles
  b30: { body: 'wohn', col: '#ccd8df', line: '#bfcbd2', base: 'shop', h0: 3.3, st: 3.30, bay: 2.74, slope: '#b4493e', cornice: 0.25, awn: '#8a3a30', awnIf: k => k === 1, age: 'mid' },
  // 31 (R) · 4 storeys, 18/21 m · block: 1951-1960 ·· seen 2025: corner of Masurenstraße: sand coloured stucco, red tiles, a cut corner
  b31: { body: 'stucco', col: '#d3bf98', line: '#e3d4b5', base: 'stucco', h0: 4.3, st: 4.40, bay: 2.64, eave: 17.4, sill: 2, slope: '#b0483d', roof: '#83878a', balc: [{ every: 9, off: 3, w: 1.2, d: 1, to: 1, kind: 'iron' }], ground: 'sswdsss' },
  // 103 (L) · 4 storeys, 17/21 m · block: 1971-1980 ·· seen 2025: corner of Binzstraße: white, orange red tiles, two flat bays that end in terraces
  b103: { body: 'stucco', col: '#e4e8ea', line: '#f0f2f1', base: 'stucco', h0: 4.2, st: 4.33, bay: 2.84, sill: 1, slope: '#c05a3c', roof: '#7f8386', bays: [{ u: 0.26, w: 5.4, d: 0.7, from: 0, to: 2, bay: 1.8, balcony: {} }, { u: 0.74, w: 5.4, d: 0.7, from: 0, to: 2, bay: 1.8, balcony: {} }], ground: 'sswdsssws' },
  // 102 (L) · 4 storeys, 18/18 m · block: 1971-1980 ·· seen 2025: white wings left and right, the middle salmon with balconies, dark grey steep roof
  b102: { body: 'stucco', col: '#e9e2d2', line: '#f2ede1', base: 'stucco', h0: 4.2, st: 3.73, bay: 2.59, eave: 15.4, sill: 2, slope: '#5f6266', slopeSkin: 'bitumen', roof: '#6f7376', balc: [{ every: 2, off: 2, w: 1.5, d: 1.1, to: 2, kind: 'solid', rail: '#e3dac6' }], ground: 'ssdssss' },
  // 101A (L) · 4 storeys, 16/18 m · block: 1971-1980 ·· seen 2025: salmon pink, white frames, a curved zinc dormer between two terraces in the red roof
  b101a: { body: 'stucco', col: '#dfa595', line: '#efd3c6', base: 'stucco', h0: 4.2, st: 4.07, bay: 2.78, sill: 2, slope: '#a5473c', roof: '#7f8386', ground: 'sswds' },
  // 101 (L) · 4 storeys, 16/19 m · block: 1971-1980 ·· seen 2025: cream, blue skylights in, solar panels over a red strip of tiles
  b101: { body: 'stucco', col: '#e8dfc6', line: '#f1ebd9', base: 'stucco', h0: 4.2, st: 4.07, bay: 2.76, sill: 2, slope: '#a5473c', roof: '#6f7376', balc: [{ every: 9, off: 4, w: 1, d: 1, to: 2, kind: 'iron' }], ground: 'wwdww' },
  // 100H (L) · 4 storeys, 15/15 m · block: ? ·· seen 2025: a long white home, windows in pairs, five low storeys, dark roof
  b100h: { body: 'wohn', col: '#e8eaea', line: '#d5d8d8', base: 'wohn', h0: 3, st: 3.10, bay: 3.33, cornice: 0.2, belt: 0.05, roof: '#6a6d70', yard: '#e2e4e4' },
  // 37 (R) · 5 storeys, 18/22 m · block: gemischte Baualtersklasse ·· seen 2025: grey brown plaster of the 1950s, red tiles, yellow and red balconies to the yard
  b37: { body: 'wohn', col: '#a79c8f', line: '#968b7f', base: 'wohn', h0: 3.2, st: 3.60, bay: 2.92, slope: '#8f463b', cornice: 0.25, chim: 2, at: w => (w.dir === 'W' ? { balcAll: 1, balc: [{ every: 4, off: 1, w: 1.2, d: 1.1, kind: 'solid', rail: '#d9b24a' }, { every: 4, off: 2, w: 0.9, d: 1.1, kind: 'solid', rail: '#b0483d' }] } : {}), age: 'mid' },
  // 38 (R) · 5 storeys, 19/20 m · block: gemischte Baualtersklasse ·· seen 2025: grey brown, narrow, a red strip under the roof
  b38: { body: 'plain', col: '#9a8f84', line: '#afa497', base: 'plain', h0: 3.5, st: 3.53, bay: 2.66, sill: 1, roof: '#94989a', topCol: '#a5473c', dirt: 1, at: back('W') },
  // 39 (R) · 4 storeys, 19/19 m · block: gemischte Baualtersklasse ·· seen 2025: white blue, two columns of small balconies, a new pale roof full of skylights
  b39: { body: 'stucco', col: '#dde4e8', line: '#ecefef', base: 'stucco', h0: 4.1, st: 3.68, bay: 1.94, sill: 1, roof: '#a3a8a8', balc: [{ every: 5, off: 1, w: 1.3, d: 1, from: 1, to: 3, kind: 'iron' }], ground: 'ssdssww', at: back('W') },
  // 40 (R) · 4 storeys, 15/19 m · block: gemischte Baualtersklasse ·· seen 2025: corner of Maximilianstraße: cream stucco, two pointed gables in the red roof, a round corner bay
  b40: { body: 'stucco', col: '#ddd0b4', line: '#ebe2cd', base: 'stucco', h0: 4.0, st: 3.67, bay: 2.64, sill: 2, slope: '#b0483d', roof: '#7f8386', gables: [{ u: 0.42, w: 4.6, h: 3.4, shape: 'tri', d: 0.3, style: null }, { u: 0.8, w: 4.6, h: 3.4, shape: 'tri', d: 0.3, style: null }], balc: [{ every: 9, off: 7, w: 1.2, d: 1, to: 2, kind: 'iron' }], turret: { x: 402, z: -4656.6, r: 2.3, from: -10, to: 110, y0: 4, y1: 15.6, hat: 'cone', h: 2.6, roof: '#a5473c', style: 'plain' }, ground: 'sssdwssss' },
  // 42 (R) · 6 storeys, 19/19 m · block: 1901-1910 ·· seen 2025: new: white, six storeys, upright pairs of dark windows, the top storey set back, brown gravel
  b42: { body: 'hoch', col: '#e6e8e8', line: '#d3d6d7', base: 'hoch', h0: 3.4, st: 3.20, bay: 2.78, eave: 16.2, slope: '#565c62', slopeSkin: 'seam', roof: '#7d4a40', cornice: 0.15, belt: 0.1 },
  // 45 (R) · 4 storeys, 15/18 m · block: 1901-1910 ·· seen 2025: grey white stucco, five wide skylights in a red strip of tiles, two flat bays with a balcony on top
  b45: { body: 'stucco', col: '#cfd2d2', line: '#e3e5e3', base: 'stucco', h0: 4.1, st: 3.63, bay: 2.93, sill: 2, slope: '#a5473c', roof: '#94999c', bays: [{ u: 0.3, w: 3.4, d: 0.6, from: 0, to: 2, bay: 1.7, balcony: {} }, { u: 0.74, w: 3.4, d: 0.6, from: 0, to: 2, bay: 1.7, balcony: {} }], balc: [{ every: 6, off: 0, w: 1, d: 0.8, to: 2, kind: 'iron' }], ground: 'sswgsss' },
  // 97+98 (L) · 5 storeys, 16/20 m · block: 1971-1980 ·· seen 2025: rebuilt: white, a red steep roof, white balconies in groups, a terracotta foot
  b97: { body: 'wohn', col: '#efeee8', line: '#dedcd4', base: 'wohn', h0: 2.7, st: 3.28, bay: 2.89, baseCol: '#d8b5a2', slope: '#b4493e', cornice: 0.25, balc: [{ every: 4, off: 0, w: 1.5, d: 1.1, kind: 'solid', rail: '#f2f1ec' }] },
  // 46 (R) · 4 storeys, 15/18 m · block: 1901-1910 ·· seen 2025: light plaster, a flat bay with a balcony on top, small iron balconies, brown red tiles
  b46: { body: 'stucco', col: '#dbdcd6', line: '#e8e9e3', base: 'stucco', h0: 4.1, st: 3.50, bay: 2.84, sill: 1, slope: '#8f5547', roof: '#8d8f8d', bays: [{ u: 0.7, w: 3.4, d: 0.6, from: 0, to: 2, bay: 1.7, balcony: {} }], balc: [{ every: 5, off: 1, w: 1, d: 0.9, to: 2, kind: 'iron' }], ground: 'wsdwsws', at: back('W') },
  // Elsa-Brändström-Straße 1 (L) · 4 storeys, 15/19 m · block: 1971-1980 ·· seen 2025: corner of Elsa-Brändström-Straße, the end of the same white row, a blue awning over the ice cream
  bx_14: { body: 'wohn', col: '#efeee8', line: '#dedcd4', base: 'shop', h0: 3.6, st: 3.87, bay: 2.96, slope: '#b4493e', cornice: 0.25, balc: [{ every: 3, off: 0, w: 1.3, d: 1.1, kind: 'solid', rail: '#f2f1ec' }], awn: '#2f5f9e', awnIf: k => k === 0 },
  // 47 (R) · 4 storeys, 15/19 m · block: 1901-1910 ·· seen 2025: one plain white front with 48, long red steep roof, chimneys, balconies in columns
  b47: { body: 'plain', col: '#e2e4e0', line: '#d3d5d0', base: 'stucco', h0: 3.9, st: 3.57, bay: 1.95, sill: 1, slope: '#b4433a', chim: 3, balc: [{ every: 6, off: 2, w: 1.9, d: 1, to: 2, kind: 'iron' }], ground: 'ssdsssss' },
  // 48 (R) · 4 storeys, 15/19 m · block: 1901-1910 ·· seen 2025: the other half of the white front
  b48: { body: 'plain', col: '#dfe1dc', line: '#d3d5d0', base: 'stucco', h0: 3.9, st: 3.57, bay: 1.87, sill: 1, slope: '#b4433a', chim: 2, balc: [{ every: 5, off: 2, w: 1.9, d: 1, to: 2, kind: 'iron' }], ground: 'swdsws' },
  // 94 (L) · 4 storeys, 16/20 m · block: 1921-1930 ·· seen 2025: corner of Elsa-Brändström-Straße: white, curved gables, balconies at the corner, red awnings
  b94: { body: 'stucco', col: '#eceae4', line: '#f6f4ee', base: 'stucco', h0: 4.2, st: 4.13, bay: 2.89, eave: 16.6, sill: 2, slope: '#a9483e', roof: '#6d7073', bays: [{ u: 0.5, w: 3.4, d: 0.6, from: 0, to: 3, bay: 1.7 }], gables: [{ u: 0.5, w: 4.2, h: 2.2, shape: 'round', d: 0.4, style: null }], balc: [{ every: 3, off: 0, w: 1.1, d: 1.1, to: 2, kind: 'iron' }], awn: '#b02c34', awnIf: k => k % 2 === 1, ground: 'ssdss' },
  // 49A+49 (R) · 4 storeys, 16/19 m · block: 1901-1910 ·· seen 2025: the point between Berliner and Mühlenstraße: white, red mansard, balconies, a bay
  b49a: { body: 'stucco', col: '#e7e6df', line: '#f1f0ea', base: 'stucco', h0: 4.2, st: 3.93, bay: 2.85, sill: 2, slope: '#a5473c', roof: '#54585b', bays: [{ u: 0.3, w: 3.6, d: 0.8, from: 0, to: 3, bay: 1.8, balcony: {} }], balc: [{ every: 6, off: 1, w: 1.2, d: 1, to: 2, kind: 'iron' }], awn: '#4c5a4a', awnIf: k => k % 4 === 1, ground: 'ssdsssgsssdss' },
  // ? (R) · 1 storeys, 5/7 m · block: ? · China Town · monument 09050594 ·· seen 2025: waiting hall with a newspaper stall and a public lavatory, about 1914, by Carl Fenten, listed, a Chinese restaurant now: low, cream, a big brown red roof with a lantern
  bx_15: { body: 'pavillon', col: '#d9c9a4', line: '#e8dcc0', base: null, h0: 0, bay: 2.00, st: 5, cornice: 0.1, slope: '#80503f', slopeSkin: 'tile', roof: '#80503f', age: 'old', fine: 0 },
  // 93 (L) · 4 storeys, 16/20 m · block: 1921-1930 ·· seen 2025: white, a bay with a dark round hood, a long red awning
  b93: { body: 'stucco', col: '#eeece4', line: '#f7f5ee', base: 'stucco', h0: 4.2, st: 3.87, bay: 2.77, sill: 2, slope: '#b8493d', roof: '#6d7073', bays: [{ u: 0.5, w: 4.2, d: 0.9, from: 0, to: 3, bay: 2.1, roof: '#4e5256' }], balc: [{ every: 5, off: 1, w: 1.1, d: 1, to: 2, kind: 'iron' }], awn: '#a82a38', ground: 'sssdsss' },
  // 92 (L) · 4 storeys, 17/19 m · block: 1921-1930 ·· seen 2025: corner of Vinetastraße: beige, dark red mansard with dormers, three columns of balconies, green awnings
  b92: { body: 'stucco', col: '#dcc6ac', line: '#ebdcc8', base: 'stucco', h0: 4.2, st: 4.27, bay: 2.96, eave: 16.6, sill: 1, slope: '#8f3f3b', dorm: 5, dormCol: '#5b5a5a', roof: '#6d7073', balc: [{ every: 3, off: 1, w: 1.2, d: 1.1, to: 2, kind: 'solid', rail: '#e6d6c0' }], awn: '#3c8a58', awnIf: k => k % 3 !== 0, ground: 'sssds' },
  // ? (L) · 1 storeys, 11/13 m · block: ? · Le Minh ·· seen 2025: a white snack stall in the middle of Vinetastraße (the survey has measured the trees above it)
  bx_16: { body: 'shop', col: '#e2ddd0', line: '#cbc6ba', base: null, h0: 0, st: 3.50, bay: 3.50, eave: 3.2, slope: '#a34a3b', roof: '#a34a3b', cornice: 0.3, awn: '#d8d4c8', fine: 0 },
  // 53 (R) · 4 storeys, 18/18 m · block: 1951-1960 ·· seen 2025: corner of Brennerstraße: white, red strip of tiles, a corner bay with a zinc cap
  b53: { body: 'stucco', col: '#e3e4e0', line: '#efefea', base: 'stucco', h0: 4.2, st: 3.67, bay: 2.79, eave: 15.2, sill: 2, slope: '#a5473c', roof: '#8d9294', balc: [{ every: 5, off: 2, w: 1.4, d: 1, to: 2, kind: 'iron' }], turret: { x: 414.6, z: -4351.2, r: 2.2, from: 70, to: 210, y0: 4.2, y1: 16, hat: 'bell', h: 2.6, roof: '#9aa3a8', style: 'plain' }, ground: 'sssdssssgss' },
  // 91 (L) · 4 storeys, 18/20 m · block: 1931-1940 ·· seen 2025: corner of Vinetastraße: sand and rose, a cut corner full of balconies, red tiles, a pharmacy below
  b91: { body: 'stucco', col: '#dcc3a8', line: '#ebdac6', base: 'stucco', h0: 4.2, st: 4.27, bay: 2.42, eave: 16.8, sill: 1, slope: '#b4493e', roof: '#6d7073', balc: [{ every: 3, off: 1, w: 1.2, d: 1.1, to: 2, kind: 'solid', rail: '#e8d8c4' }], ground: 'sssds', at: w => (w.l > 6 && w.l < 7.6 ? { balc: [{ every: 1, off: 0, w: 1.9, d: 1.2, to: 2, kind: 'solid', rail: '#e8d8c4' }], bay: 3.5 } : {}) },
  // 54+54A (R) · 6 storeys, 14/17 m · block: 1951-1960 · Haus Esplanade ·· seen 2025: new, in the gap: dark frames, glass and long balconies
  b54: { body: 'rahmenglas', col: '#6d6f72', line: '#5b5d60', base: 'rahmenglas', h0: 3.2, st: 3.67, bay: 2.92, cornice: 0.12, belt: 0.1, roof: '#a39a8c', top: 'rahmenglas', topCol: '#7d8083', balc: [{ every: 1, w: 1, d: 0.9, kind: 'glass' }] },
  // 90 (L) · 4 storeys, 17/20 m · block: 1931-1940 ·· seen 2025: beige, two bays with balconies between them, brown grey steep roof
  b90: { body: 'stucco', col: '#dfccae', line: '#ece0ca', base: 'stucco', h0: 4.1, st: 3.87, bay: 2.65, sill: 1, slope: '#80746b', slopeSkin: 'tile', roof: '#74777a', bays: [{ u: 0.24, w: 3.4, d: 0.7, from: 0, to: 3, bay: 1.7 }, { u: 0.76, w: 3.4, d: 0.7, from: 0, to: 3, bay: 1.7 }], balc: [{ every: 9, off: 3, w: 1.4, d: 1, to: 2, kind: 'iron' }], ground: 'sswdwss', at: back('E') },
  // 55+56+57 (R) · 4 storeys, 14/17 m · block: 1951-1960 ·· seen 2025: flats of the 1950s: off-white, five low storeys, small windows, the stairs stand forward, long red roof
  b55: { body: 'wohn', col: '#dfe0da', line: '#cfd0ca', base: 'wohn', h0: 2.8, st: 2.72, bay: 2.70, slope: '#b4433a', cornice: 0.2, chim: 4, stair: null, at: w => (w.front && w.l < 3.5 ? { col: '#cad6dc', bay: 3 } : {}), age: 'mid' },
  // 89 (L) · 4 storeys, 16/21 m · block: 1931-1940 ·· seen 2025: corner of Westerlandstraße: white, three bays under pointed hoods, brown grey roof
  b89: { body: 'stucco', col: '#ebe7dc', line: '#f4f1e8', base: 'stucco', h0: 4.1, st: 3.83, bay: 2.90, sill: 1, slope: '#8a7d73', slopeSkin: 'tile', roof: '#74777a', at: w => (w.front && w.l > 10 ? { bays: (w.l > 20 ? [0.16, 0.5, 0.84] : [0.5]).map(u => ({ u, w: 3.6, d: 0.7, from: 0, to: 3, bay: 1.8 })), gables: (w.l > 20 ? [0.16, 0.5, 0.84] : [0.5]).map(u => ({ u, w: 3.8, h: 2, shape: 'tri', d: 0.75, style: null, roof: '#8a7d73' })) } : {}), ground: 'ssdsssds' },
  // 88 (L) · 4 storeys, 18/19 m · block: 1921-1930 ·· seen 2025: corner of Westerlandstraße: smooth white front of the 1920s, long red strip of tiles
  b88: { body: 'plain', col: '#e9e7df', line: '#f2f0e9', base: 'stucco', h0: 4.0, st: 3.73, bay: 2.77, eave: 15.2, sill: 1, slope: '#b4433a', roof: '#8d9294', balc: [{ every: 20, off: 11, w: 1.2, d: 1, to: 2, kind: 'iron' }], ground: 'sswdsssdsssw' },
  // 58+59+60 (R) · 6 storeys, 21/21 m · block: 1981-1990 ·· seen 2025: slab of the 1980s: grey white panels, small windows, a dark storey under the roof
  b58: { body: 'wbs', col: '#dfe2e2', line: '#c7cbcc', base: 'wbs', h0: 2.9, st: 2.93, bay: 2.59, levels: [[0.83, 'wbs'], [1, 'wbsdach', '#4a4d52']], cornice: 0.15, belt: 0.04, roof: '#84908a', stair: 3, yard: '#e8e9e6' },
  // 87 (L) · 4 storeys, 13/19 m · block: 1921-1930 ·· seen 2025: corner of Hallandstraße: warm white, a rounded corner with a zinc cap, a terrace in the roof, balconies in the middle
  b87: { body: 'stucco', col: '#ebe3d6', line: '#f4eee4', base: 'stucco', h0: 4.2, st: 3.07, bay: 2.79, sill: 1, slope: '#6d7276', slopeSkin: 'seam', roof: '#6d7073', balc: [{ every: 9, off: 2, w: 1.8, d: 1.1, to: 2, kind: 'iron' }], turret: { x: 523.4, z: -4204.8, r: 3, from: -90, to: 30, y0: 4.2, y1: 14.6, hat: 'cone', h: 2.4, roof: '#9fb0ba', style: 'plain' }, ground: 'ssdsss' },
  // 61+62+63 (R) · 6 storeys, 21/22 m · block: 1981-1990 ·· seen 2025: the middle of the slab
  b61: { body: 'wbs', col: '#dfe2e2', line: '#c7cbcc', base: 'wbs', h0: 2.9, st: 2.98, bay: 2.59, levels: [[0.83, 'wbs'], [1, 'wbsdach', '#4a4d52']], cornice: 0.15, belt: 0.04, roof: '#84908a', stair: 3, yard: '#e8e9e6' },
  // 86 (L) · 4 storeys, 18/18 m · block: 1931-1940 ·· seen 2025: corner of Hallandstraße: cream, red strip of tiles, a bar at the corner
  b86: { body: 'plain', col: '#e8dfc9', line: '#f1eadb', base: 'stucco', h0: 4.1, st: 3.83, bay: 3.10, eave: 15.6, sill: 1, slope: '#b0483d', roof: '#74777a', awn: '#7c2f2c', awnIf: k => k < 2, ground: 'sswdwsws' },
  // 85 (L) · 4 storeys, 16/19 m · block: 1931-1940 ·· seen 2025: the same family, a little whiter, balconies in one column
  b85: { body: 'plain', col: '#ebe5d6', line: '#f3eee2', base: 'stucco', h0: 4.1, st: 3.90, bay: 3.03, sill: 1, roof: '#74777a', slope: '#b0483d', topCol: '#b0483d', balc: [{ every: 9, off: 4, w: 1.2, d: 1.1, to: 2, kind: 'solid', rail: '#e9e2d2' }], ground: 'swdssw' },
  // 84 (L) · 4 storeys, 18/19 m · block: 1931-1940 ·· seen 2025: cream, balconies, a grey dormer in the red strip
  b84: { body: 'plain', col: '#e6dcc2', line: '#f0e8d5', base: 'stucco', h0: 4.1, st: 3.77, bay: 3.07, eave: 15.4, sill: 1, slope: '#b0483d', roof: '#74777a', balc: [{ every: 3, off: 1, w: 1.1, d: 1, to: 2, kind: 'iron' }], gables: [{ u: 0.5, w: 4.4, h: 2, shape: 'box', d: 0.1, col: '#8d9294' }], ground: 'ssdsss' },
  // 64+65+66+67 (R) · 6 storeys, 21/21 m · block: 1981-1990 ·· seen 2025: the end of the slab, red stairwells to the yard
  b64: { body: 'wbs', col: '#dfe2e2', line: '#c7cbcc', base: 'wbs', h0: 2.9, st: 2.95, bay: 2.66, levels: [[0.83, 'wbs'], [1, 'wbsdach', '#4a4d52']], cornice: 0.15, belt: 0.04, roof: '#84908a', stair: 3, yard: '#e8e9e6', at: w => (!w.front && w.l < 4 ? { body: 'wall', base: null, levels: null, col: '#93303a' } : {}) },
  // 83 (L) · 8 storeys, 25/25 m · block: 1931-1940 ·· seen 2025: office tower: white, long windows, the narrow side to the street, aerials on the roof, a way in under it
  b83: { body: 'buero', col: '#e6e7e5', line: '#d2d5d5', base: 'lobby', h0: 4.2, st: 3.03, bay: 2.73, cornice: 0.2, belt: 0.15, roof: '#9a8f82', yard: '#e0e1de' },
  // 68 (R) · 5 storeys, 16/19 m · block: 1981-1990 ·· seen 2025: plain yellow, five low storeys, a brown tiled roof
  b68: { body: 'wohn', col: '#ddd08e', line: '#cfc283', base: 'wohn', h0: 2.9, st: 3.20, bay: 2.60, slope: '#7a6258', slopeSkin: 'tile', cornice: 0.25, yard: '#ddd08e', age: 'mid' },
  // ? (L) · 3 storeys, 10/10 m · block: bis 1900 · monument 09050578 ·· seen 2025: new building of the brewery yard: a narrow head of pale stone, few openings
  bx_17: { body: 'travertin', col: '#d9cbb2', line: '#c9bba2', base: 'travertin', h0: 3.4, bay: 3.00, cornice: 0.1, belt: 0.05, roof: '#7d5a4c', yard: '#d9cbb2', at: () => ({ base: null, st: 3.4 }) },
  // 69A (R) · 4 storeys, 18/18 m · block: 1981-1990 ·· seen 2025: raw brick with white round-headed windows, a flat pale roof
  b69a: { body: 'ziegelrund', col: '#8a5a4c', line: '#e6e0d2', base: 'ziegelrund', h0: 4.2, st: 3.40, bay: 2.80, baseCol: '#80543f', cornice: 0.5, belt: 0.25, roof: '#cbb294', age: 'old', chim: 4, awnAuto: 0 },
  // 81 (L) · 2 storeys, 10/13 m · block: bis 1900 · monument 09050578 ·· seen 2025: the old restaurant of the Willner brewery stands alone in its beer garden: yellow brick, a grey metal roof
  b81: { body: 'willner', col: '#c9a468', line: '#dcc08c', base: 'willner', h0: 4.4, st: 6.00, bay: 2.85, slope: '#8d989c', slopeSkin: 'seam', roof: '#8d989c', cornice: 0.5, belt: 0.25, age: 'old', fine: 0, over: 2, yard: '#c9a468' },
  // 70 (R) · 3 storeys, 10/21 m · block: 1981-1990 ·· seen 2025: white, a bay with a balcony on top in the middle, bright red tiles
  b70: { body: 'stucco', col: '#dfe4e6', line: '#eceeed', base: 'stucco', h0: 4.1, bay: 3.00, sill: 1, slope: '#c04a3e', at: w => (w.front && w.h < 11 ? { col: '#eceeed', st: 3 } : {}), balc: [{ every: 9, off: 8, w: 1 }], ground: 'wwdww' },
  // 72 (R) · 5 storeys, 16/20 m · block: 1981-1990 ·· seen 2025: white, five low storeys, brown grey tiled roof
  b72: { body: 'wohn', col: '#e2e3dd', line: '#d3d4ce', base: 'wohn', h0: 2.9, st: 3.32, bay: 2.60, slope: '#75675f', slopeSkin: 'tile', cornice: 0.25, age: 'mid' },
  // 80 (L) · 5 storeys, 19/19 m · block: bis 1900 · monument 09050578 ·· seen 2025: new building of the brewery yard: beige, a grid of tall windows in groups
  b80: { body: 'raster', col: '#d8cbb4', line: '#c8bba4', base: 'raster', h0: 4.2, st: 3.70, bay: 3.65, cornice: 0.15, belt: 0.12, roof: '#7d5f50', yard: '#d8cbb4' },
  // 79 (L) · 5 storeys, 22/22 m · block: bis 1900 ·· seen 2025: smooth, cream white, five storeys, flat grey roof
  b79: { body: 'plain', col: '#ece6d6', line: '#f4f0e4', base: 'stucco', h0: 4.3, st: 4.33, bay: 3.00, sill: 1, roof: '#85898a', ground: 'ssgsss' },
  // 78 (L) · 5 storeys, 20/21 m · block: bis 1900 ·· seen 2025: corner of Thulestraße: cream over a foot of rose, red strip of tiles
  b78: { body: 'plain', col: '#eae0cc', line: '#f3ecdd', base: 'plain', h0: 4, st: 3.55, bay: 3.03, eave: 18.2, baseCol: '#d9b3a0', sill: 1, slope: '#b0483d', roof: '#7d8184', at: back('E') },
  // 73+74 (R) · 5 storeys, 17/16 m · block: 1981-1990 ·· seen 2025: flats of the 1980s that stand back behind trees: grey plaster, long and flat
  b73: { body: 'wohn', col: '#c9c8c0', line: '#b8b7af', base: 'wohn', h0: 3.3, st: 3.33, bay: 2.99, cornice: 0.2, belt: 0.04, roof: '#a3a5a2', chim: 5, yard: '#c9c8c0' },
  // 75 (R) · 4 storeys, 19/22 m · block: 1981-1990 ·· seen 2025: grey white without ornament, loggias at the left, brown steep roof
  b75: { body: 'plain', col: '#d0d5d7', line: '#dfe2e2', base: 'plain', h0: 3.6, st: 3.75, bay: 2.91, sill: 1, slope: '#6f5d57', slopeSkin: 'tile', roof: '#6f5d57', balc: [{ every: 9, off: 0, w: 1.2, d: 1.1, kind: 'iron' }] },
  // 77 (L) · 4 storeys, 16/20 m · block: 1901-1910 ·· seen 2025: corner of Thulestraße: cream, a dormer like a hood, a turret with a copper cap
  b77: { body: 'stucco', col: '#e6dcc6', line: '#f1eadb', base: 'stucco', h0: 4.1, st: 4.03, bay: 2.72, sill: 2, slope: '#a9483e', roof: '#74777a', gables: [{ u: 0.62, w: 4.4, h: 2.4, shape: 'round', d: 0.3, style: null }], bays: [{ u: 0.62, w: 3.8, d: 0.7, from: 0, to: 3, bay: 1.9 }], turret: { x: 543.6, z: -3942.4, r: 2.3, from: 180, to: 300, y0: 4.1, y1: 17.6, hat: 'bell', h: 3.4, roof: '#8a8272', style: 'plain' }, ground: 'swdss' },
  // Schönhauser Allee 96, Schönhauser Allee 97 (R) · 5 storeys, 21/24 m · block: 1901-1910 ·· seen 2025: Schönhauser Allee 96 and 97: white, five storeys, a dark red mansard
  bx_18: { body: 'stucco', col: '#dcdfdf', line: '#ebecea', base: 'stucco', h0: 4.4, st: 4.05, bay: 2.77, sill: 2, slope: '#97413a', roof: '#8a8e90', balc: [{ every: 4, off: 1, w: 1.2, d: 1, to: 3, kind: 'iron' }], ground: 'ssdsss' },
  // ? (R) · 1 storeys, 4/4 m · block: ? · monument 09050083 ·· not seen on the photo, estimated: rectifier under the elevated railway: a box of red brown brick
  bx_19: { body: 'wall', col: '#7d5548', line: '#92695b', base: null, h0: 0, st: 3.50, bay: 5.00, cornice: 0.3, roof: '#6d6a66' },
  // Schönhauser Allee 98 (R) · 5 storeys, 21/23 m · block: 1901-1910 ·· seen 2025: Schönhauser Allee 98: white, two white dormers in the red roof, dark balconies
  bx_20: { body: 'stucco', col: '#d9dad6', line: '#e9e9e4', base: 'stucco', h0: 4.4, st: 4.07, bay: 3.12, sill: 2, slope: '#97413a', roof: '#a3a7a7', dorm: 9, dormCol: '#e3e3de', balc: [{ every: 2, w: 1.2, d: 1, to: 3, kind: 'iron' }], ground: 'ssdss' },
  // 76 (L) · 4 storeys, 19/20 m · block: 1901-1910 ·· seen 2025: corner of Schonensche Straße: cream, a wine red storey in the roof with a terrace
  b76: { body: 'stucco', col: '#ece4d0', line: '#f5efe0', base: 'stucco', h0: 4.2, st: 3.65, bay: 3.02, sill: 1, slope: '#7f3440', slopeSkin: 'seam', roof: '#6b4a44', balc: [{ every: 2, off: 0, w: 1.2, d: 1, to: 3, kind: 'iron' }], ground: 'ssdss' },
  // Wisbyer Straße 74, Schönhauser Allee 91 (L) · 5 storeys, 19/23 m · block: 1901-1910 ·· seen 2025: Schönhauser Allee 91, corner of Wisbyer Straße: cream, red mansard, yellow awnings, loggias in the middle
  bx_21: { body: 'stucco', col: '#ebe3cf', line: '#f4eee0', base: 'stucco', h0: 4.4, st: 3.65, bay: 2.86, sill: 2, slope: '#b4433a', roof: '#74777a', over: 1, balcAll: 1, balc: [{ every: 5, off: 2, w: 1.1, d: 1.1, to: 3, kind: 'iron' }], awn: '#d8b02e', awnIf: k => k > 4, ground: 'sssdssss' },
  // Schönhauser Allee 92, Schonensche Straße 1 (L) · 5 storeys, 21/24 m · block: 1901-1910 ·· seen 2025: Schönhauser Allee 92: white, a pointed gable in the red roof, bays
  bx_22: { body: 'stucco', col: '#eae8df', line: '#f5f3ec', base: 'stucco', h0: 4.4, st: 4.00, bay: 2.88, eave: 20.2, sill: 2, slope: '#b4433a', roof: '#8d7a6d', bays: [{ u: 0.5, w: 3.8, d: 0.8, from: 0, to: 4, bay: 1.9 }], gables: [{ u: 0.5, w: 5, h: 3.4, shape: 'tri', d: 0.5, style: null }], ground: 'ssds' },
};
/** [name, near, one short line] for the board of sights. */
export const SIGHTS = { b121: ['Former Jewish orphanage', 45, 'Built in 1913 by Alexander Beer. A library and a place to remember.'], b12: ['Former post office Pankow', 40, 'Red tiles, a pointed gable, finished in 1923.'], b81: ['Willner brewery', 40, 'Wheat beer was brewed here from the 1880s.'], bx_15: ['Waiting hall of 1914', 25, 'A shelter for people who had missed the tram.'] };
