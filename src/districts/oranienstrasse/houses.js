// Berlin Life — oranienstrasse/houses: how every house of Oranienstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Lindenstraße 36 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  ox_1: { body: 'iba', col: '#8e675d', line: '#a07d73', base: 'shop', baseCol: '#856058', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#ecebe6', sill: 0 }) },
  // Lindenstraße 37 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  ox_2: { body: 'iba', col: '#876158', line: '#a07d73', base: 'shop', baseCol: '#7d5951', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#ecebe6', sill: 0 }) },
  // 99+100 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  o99: { body: 'iba', col: '#896359', line: '#a07d73', base: 'shop', baseCol: '#896359', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#ecebe6', sill: 0 }), balc: [{ every: 4, off: 1, w: 1.5, d: 1, kind: 'iron', rail: '#e6e6e0' }] },
  // 101 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  o101: { body: 'iba', col: '#906d61', line: '#a98a7e', base: 'shop', baseCol: '#856058', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#ecebe6', sill: 0 }) },
  // 104 (R) · 6 storeys, 20/20 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  o104: { body: 'iba', col: '#855e55', line: '#a07d73', base: 'shop', baseCol: '#7a564e', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#ecebe6', sill: 0 }), balc: [{ every: 3, off: 1, w: 1.4, d: 1, kind: 'iron', rail: '#e6e6e0' }] },
  // 105 (R) · 7 storeys, 20/22 m · block: 1981-1990 · monument 09097791 ·· Wohnanlage Ritterstraße-Nord, building exhibition of 1987 (IBA), listed · seen 2025: red brown brick to the street, white terraces above and behind
  o105: { body: 'iba', col: '#dcd8cc', line: '#e6e3d8', base: 'shop', baseCol: '#8b5042', h0: 4.0, st: 3.05, cornice: 0.15, belt: 0.12, roof: '#8f8a80', at: w => (w.front || (w.dir === 'E' && w.l > 9) ? {} : { body: 'plain', base: null, col: '#e4e0d4', sill: 0 }), balc: [{ every: 2, w: 0.9, d: 0.9, kind: 'solid', rail: '#e6e3da' }] },
  // 106 (R) · 6 storeys, 22/27 m · block: 1981-1990 · monument 09031217 ·· Reichsschuldenverwaltung, 1919 to 1924, German Bestelmeyer, listed · seen 2025: dark red clinker, close upright ribs, one long bow round the corner, slate with rows of white dormers
  o106: { body: 'bestel', col: '#8c7770', line: '#9a867f', base: 'bestel', baseCol: '#8c7770', h0: 4.6, st: 4.05, cornice: 0.5, belt: 0.16, pil: [1, 0.42, 0.32], slope: '#4b4f57', slopeSkin: 'bitumen', dorm: 3.4, dormCol: '#d6d8d6', roof: '#54575d', at: w => (w.front || w.dir === 'E' || w.l < 3 ? {} : { body: 'punch', base: null, col: '#dbd6c9', pil: null }) },
  // ? (L) · 5 storeys, 24/25 m · block: gemischte Baualtersklasse · monument 09011328 ·· Bundesdruckerei, the older wings behind the trees · seen 2025: cream plaster, windows in pairs, grey roof
  ox_3: { body: 'punch', col: '#d8ccae', line: '#e3dac2', base: 'plinth', baseCol: '#a88f74', h0: 4.2, st: 3.75, bay: 2.9, cornice: 0.35, belt: 0.12, slope: '#6d7274', slopeSkin: 'seam', roof: '#878b89' },
  // 91 (L) · 5 storeys, 22/22 m · block: gemischte Baualtersklasse · monument 09011328 ·· Bundesdruckerei, building of 1957/58, listed ensemble · seen 2025: cream stone, a close grid of windows, the left part on pillars
  o91: { body: 'raster', col: '#d6cbae', line: '#e2d9c0', base: 'raster', baseCol: '#cbbf9f', h0: 4.4, st: 3.8, cornice: 0.2, belt: 0.1, roof: '#8f8f8a', at: w => (w.front && w.l > 20 ? { base: 'arcade', baseCol: '#c2b697' } : {}) },
  // 110 (R) · 6 storeys, 18/18 m · block: 1961-1970 ·· corner of Alte Jakobstraße · seen 2025: red brick with short bands of windows, the stairs dark in the middle, white at the back
  o110: { body: 'klinker', col: '#98807a', line: '#a39590', base: 'shop', baseCol: '#98807a', h0: 4, st: 3.55, cornice: 0.2, belt: 0.1, roof: '#8b7f72', at: w => (w.front ? (w.x < -466 && w.x > -473 ? { col: '#504b4a', body: 'glass' } : {}) : w.dir === 'S' ? { body: 'balcony', col: '#edecea', base: null } : { body: 'wall', base: null, col: '#e6e5e2' }) },
  // 114+115 (R) · 6 storeys, 20/20 m · block: 1961-1970 ·· seen 2025: the third of the row
  o114: { body: 'platte', col: '#dccfa8', line: '#c9b98c', base: 'platte', baseCol: '#a98c66', h0: 3.4, st: 3.35, cornice: 0.12, belt: 0.05, roof: '#8f979b', at: w => (w.l < 4.5 ? { body: 'platte', base: null, col: '#8d5143' } : {}) },
  // 119+120 (R) · 6 storeys, 20/20 m · block: 1961-1970 ·· seen 2025: the twin of 124, solar panels on the roof
  o119: { body: 'platte', col: '#d9c28c', line: '#c9b98c', base: 'platte', baseCol: '#a5835c', h0: 3.4, st: 3.35, cornice: 0.12, belt: 0.05, roof: '#39455c', at: w => (w.l < 4.5 ? { body: 'platte', base: null, col: '#7f4338' } : {}) },
  // 124+125 (R) · 6 storeys, 20/20 m · block: 1961-1970 ·· seen 2025: slab of the 1960s, sand yellow with red brown strips
  o124: { body: 'platte', col: '#dbc896', line: '#c9b98c', base: 'platte', baseCol: '#a98c66', h0: 3.4, st: 3.35, cornice: 0.12, belt: 0.05, roof: '#8f979b', at: w => (w.l < 4.5 ? { body: 'platte', base: null, col: '#87493d' } : w.front ? {} : { balc: [{ every: 3, off: 1, w: 1.6, d: 1.1, kind: 'solid', rail: '#d9d2bf' }] }) },
  // 130+131 (R) · 3 storeys, 10/13 m · block: 1971-1980 ·· seen 2025: the same row west of the church
  o130: { body: 'platte', col: '#dfddd4', line: '#6d6f73', base: 'platte', baseCol: '#8b6a5e', h0: 3.4, st: 3.3, bay: 3, cornice: 0.2, belt: 0.04, slope: '#6d7076', slopeSkin: 'tile' },
  // 132 (R) · 2 storeys, 10/14 m · block: 1971-1980 · monument 09031218 ·· St. Jacobi, parsonage, 1844/45, Friedrich August Stüler, listed: raw brick, round windows, low roof
  o132: { body: 'jacobi', col: '#9d8071', line: '#b19786', base: 'jacobi', baseCol: '#9d8071', h0: 5, st: 5, bay: 3, cornice: 0.5, belt: 0.14, slope: '#726d6b', slopeSkin: 'tile', age: 'old', fine: 0 },
  // 72 (L) · 7 storeys, 23/23 m · block: 1961-1970 ·· seen 2025: 7 storeys with the narrow side to the street, white, long loggias
  o72: { body: 'platte', col: '#e4e4df', line: '#d2d3d0', base: 'shop', h0: 3.6, st: 3.25, cornice: 0.12, roof: '#949b9e', at: w => (w.dir === 'S' ? {} : { body: 'balcony' }) },
  // 134 (R) · 2 storeys, 10/13 m · block: 1971-1980 · monument 09031218 ·· St. Jacobi, school house, the twin on the other side of the yard, listed
  o134: { body: 'jacobi', col: '#9d8071', line: '#b19786', base: 'jacobi', baseCol: '#9d8071', h0: 5, st: 5, bay: 3.05, cornice: 0.5, belt: 0.14, slope: '#726d6b', slopeSkin: 'tile', age: 'old', fine: 0 },
  // 135+136 (R) · 3 storeys, 10/14 m · block: 1971-1980 ·· seen 2025: low row of the 1970s, white pieces between dark brick, grey pitched roof
  o135: { body: 'platte', col: '#e3e3dd', line: '#6d6f73', base: 'platte', baseCol: '#e3e3dd', h0: 3.4, st: 3.3, bay: 3.2, cornice: 0.2, belt: 0.04, slope: '#676a71', slopeSkin: 'tile', at: w => (w.l < 2.6 ? { body: 'wall', base: null, col: '#7b5a50' } : {}) },
  // Lobeckstraße 42, Lobeckstraße 43 (R) · 6 storeys, 20/20 m · block: 1971-1980 ·· Lobeckstraße 42 · seen 2025: dark brick to the street, white balconies to the west
  ox_4: { body: 'klinker', col: '#857670', line: '#94857f', base: null, st: 3.35, cornice: 0.15, roof: '#8a908c', at: w => (w.dir === 'N' ? {} : { body: 'balcony', col: '#ececeb' }) },
  // 68 (L) · 6 storeys, 19/19 m · block: 1961-1970 ·· seen 2025: the same family, the end of the row steps back from the street
  o68: { body: 'platte', col: '#dfe1df', line: '#d2d3d0', base: 'platte', h0: 2.9, st: 2.7, cornice: 0.12, belt: 0.05, roof: '#8f979b', at: w => (w.l < 4.5 ? { body: 'wall', base: null, col: '#7b5a50' } : {}) },
  // 138 (R) · 1 storeys, 5/5 m · block: ? ·· petrol station · seen 2025: low white box with a green roof beside the pumps
  o138: { body: 'shop', col: '#e2e1db', cornice: 0.3, roof: '#7d8a52', line: '#d3d2cc' },
  // 66+67 (L) · 6 storeys, 20/20 m · block: 1961-1970 ·· seen 2025: slab of the 1960s, white with strips of dark brick at the stairs
  o66: { body: 'platte', col: '#e2e3e0', line: '#d2d3d0', base: 'platte', baseCol: '#8b6a5e', h0: 2.9, st: 2.9, cornice: 0.12, belt: 0.05, roof: '#8f979b', balc: [{ every: 5, off: 1, w: 1.7, d: 1.1, kind: 'solid', rail: '#d5c4b4' }] },
  // 140+141+142 (R) · 5 storeys, 23/28 m · block: ? · Elsnerhaus · monument 09031219 ·· Elsner-Haus, 1912 to 1914, Paul Karchow, listed: front of shell limestone, a row of arches at the street, bows in the second and third storey, white windows with small panes, red roof
  o140: { body: 'elsner', col: '#c8c2b3', line: '#d3cdbf', base: 'vault', baseCol: '#b9b3a4', h0: 5.6, st: 4.25, belt: 0.3, cornice: 0.7, slope: '#b03a32', roof: '#93423a', dorm: 5, dormCol: '#e3e2dc', bays: [{ u: 0.14, w: 5, d: 0.9, cut: 1.1, from: 1, to: 3, bay: 2.8 }, { u: 0.38, w: 5, d: 0.9, cut: 1.1, from: 1, to: 3, bay: 2.8 }, { u: 0.62, w: 5, d: 0.9, cut: 1.1, from: 1, to: 3, bay: 2.8 }, { u: 0.86, w: 5, d: 0.9, cut: 1.1, from: 1, to: 3, bay: 2.8 }], age: 'new', at: w => (w.front ? {} : { body: 'yard', base: null, col: '#e6e2d4', cornice: 0.2 }) },
  // Prinzenstraße 84 (R) · 7 storeys, 24/27 m · block: ? ·· Aufbau Haus at Moritzplatz (Prinzenstraße 84) · seen 2025: a frame of raw concrete, long glass between, shops behind the pillars, green roof
  ox_5: { body: 'aufbau', col: '#bfc0bb', line: '#cfd0cb', base: 'arcade', baseCol: '#a9aaa5', h0: 5, st: 3.8, cornice: 0.25, belt: 0.35, roof: '#7c6a55', pil: [2, 0.4, 0.45] },
  // 58 (L) · 4 storeys, 17/21 m · block: bis 1900 ·· Moritzplatz · seen 2025: 4 storeys, cream, red roof with skylights
  o58: { body: 'plain', col: '#e4dcc6', line: '#eee8d6', base: 'stucco', h0: 4.2, st: 4.3, bay: 2.1, sill: 1, slope: '#b53a33', cornice: 0.4 },
  // 57 (L) · 7 storeys, 19/23 m · block: bis 1900 ·· corner of Moritzplatz · seen 2025: new, white, round corner, French windows, zinc roof, blue awnings
  o57: { body: 'modern', col: '#e9eae8', line: '#d5d8d8', base: 'shop', h0: 4.2, st: 3.7, bay: 2.35, cornice: 0.25, slope: '#a3abaf', slopeSkin: 'seam', roof: '#9fa6a8', awn: '#1f5fb0' },
  // 52+53+54+55 (L) · 7 storeys, 20/24 m · block: bis 1900 ·· seen 2025: housing of the 1980s or 90s, ochre pieces of 13 m with round stair windows and white balconies, green grey glass between them
  o52: { body: 'ocker', col: '#dec08c', line: '#c5c9c6', base: 'shop', baseCol: '#cfb27e', h0: 4.2, st: 3.2, cornice: 0.2, slope: '#9ea6a8', slopeSkin: 'seam', roof: '#8d8f8c', balc: [{ every: 2, w: 0.72, d: 0.7, kind: 'iron', rail: '#e9e8e2' }], awn: '#9c2f3a', awnIf: k => k % 5 === 2 },
  // 52+53+54+55 (L) · ? storeys, 20/24 m · block: bis 1900 ·· the middle of the same block
  o52_2: { body: 'ocker', col: '#dec08c', line: '#c5c9c6', base: 'shop', baseCol: '#cfb27e', h0: 4.2, st: 3.2, cornice: 0.2, slope: '#9ea6a8', slopeSkin: 'seam', roof: '#8d8f8c', balc: [{ every: 2, w: 0.72, d: 0.7, kind: 'iron', rail: '#e9e8e2' }], at: w => (w.front && w.l < 8 ? { body: 'gruenglas', col: '#a9b8a8', baseCol: '#8c9a90', balc: null, st: 3.2 } : {}) },
  // Prinzessinnenstraße 17, Prinzessinnenstraße 18 (R) · 6 storeys, 22/22 m · block: 1951-1960 ·· Prinzessinnenstraße, office block of the 1950s · seen 2025: pale frame of concrete with deep panes, red gravel roof
  ox_6: { body: 'grid', col: '#c9c8c2', line: '#d6d5cf', base: 'lobby', h0: 4.4, st: 3.5, bay: 3.2, cornice: 0.15, roof: '#8a4a40' },
  // 49 (L) · 5 storeys, 20/23 m · block: bis 1900 ·· seen 2025: lilac white, one Erker with a stepped gable over it, rust red roof
  o49: { body: 'plain', col: '#d9d7df', line: '#e8e6ec', base: 'stucco', baseCol: '#5d5257', h0: 4.1, st: 3.85, bay: 1.9, sill: 1, slope: '#9a4a3b', slopeSkin: 'tile', cornice: 0.4, bays: [{ u: 0.68, w: 2.6, d: 0.8, cut: 0.3, from: 0, to: 3 }], gables: [{ u: 0.68, w: 3, h: 3.2, d: -0.4, shape: 'step', style: null }], ground: 'sssds', awn: '#34383c', awnIf: k => k > 3 },
  // Luckauer Straße 17 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 ·· corner of Luckauer Straße · seen 2025: cream white, big shop windows on the first floor, crimson roof, zinc hat over the corner
  ox_7: { body: 'plain', levels: [[0.25, 'schau1', '#e6e1d2'], [1, 'eng22', '#ebe6d8']], col: '#ebe6d8', line: '#f2eee2', base: 'stucco', baseCol: '#8d3a3c', h0: 4.2, st: 3.75, slope: '#a8293a', cornice: 0.5, ground: 'ssdss', awn: '#a8283c', awnIf: k => k > 1 },
  // 155+158 (R) · 6 storeys, 25/26 m · block: gemischte Baualtersklasse ·· seen 2025: white ribs of plaster and long bands of glass, the top storey dark and set back, a brick foot, the pointed end with round holes
  o155: { body: 'band155', levels: [[0.8, 'band155', '#e1e3e2'], [1, 'glass', '#4a4f52']], col: '#e1e3e2', line: '#d5d8d7', base: 'shop', baseCol: '#877670', h0: 4.6, st: 3.4, cornice: 0.2, belt: 0.25, roof: '#77797a', at: w => (w.front && w.x < 268 ? { levels: [[0.42, 'loecher', '#e1e3e2'], [1, 'band155', '#e1e3e2']], base: 'shop' } : {}) },
  // Prinzessinnenstraße 8, Prinzessinnenstraße 14 (R) · ? storeys, 18/18 m · block: gemischte Baualtersklasse ·· garage and courtyard of the same block
  ox_8: { body: 'office', col: '#d9d9d4', fine: 0 },
  // 159 (R) · 5 storeys, 18/23 m · block: gemischte Baualtersklasse · monument 09030761 09030779 ·· 1912/13, Siegfried Weile, rebuilt 1961/62, listed: plain business front · seen 2025: brown grey, wide windows, balconies, a yellow strip over the shops
  o159: { body: 'kontor', col: '#8f8678', line: '#a59c8c', base: 'shop', baseCol: '#c9a548', h0: 4.2, st: 3.5, bay: 3.93, belt: 0.3, cornice: 0.45, slope: '#84463d', slopeSkin: 'tile', age: 'old', ground: 'sgs', mend: 0, balc: [{ every: 1, off: 1, w: 0.7, d: 0.8, kind: 'solid', rail: '#a59c8c', from: 1, to: 3 }] },
  // 47A (L) · 5 storeys, 21/25 m · block: 1901-1910 · monument 09030761 ·· corner of Luckauer Straße · seen 2025: cream, the corner axis forward, brown roof, green awnings
  o47a: { body: 'plain', col: '#ebe3cc', line: '#f2ecd9', base: 'stucco', baseCol: '#c9a94e', h0: 4.2, st: 4.05, bay: 2.17, sill: 1, slope: '#5e4a44', slopeSkin: 'bitumen', cornice: 0.45, bays: [{ u: 0.12, w: 3.8, d: 0.25, cut: 0.01 }], ground: 'ssssdsss', awn: '#1f7f5c', awnIf: k => k > 1, aus: [[0.06, 'FISCH', '#27407c', '#f4eed8']] },
  // 160 (R) · 4 storeys, 18/22 m · block: gemischte Baualtersklasse · monument 09030761 ·· seen 2025: ochre stucco with hoods, 4 storeys, three round zinc dormers in a dark roof
  o160: { body: 'stucco', col: '#e0c18c', line: '#eed7ac', base: 'stucco', baseCol: '#c0a272', h0: 4.2, st: 4.25, bay: 2.05, sill: 2, slope: '#45464b', slopeSkin: 'bitumen', cornice: 0.65, dorm: 4.4, dormCol: '#cfd4d5', ground: 'ssssdss' },
  // 47 (L) · 5 storeys, 20/24 m · block: 1901-1910 · monument 09030761 ·· seen 2025: rosy white, 5 axes, red tiles, black awning
  o47: { body: 'plain', col: '#ece5e1', line: '#f3eae5', base: 'stucco', baseCol: '#c9b5ae', h0: 4.1, st: 3.85, bay: 1.96, sill: 1, slope: '#ae3f30', cornice: 0.4, ground: 'sssd', awn: '#2b2d30', aus: [[0.6, 'INTERNET', '#27407c', '#f4eed8']] },
  // 46 (L) · 4 storeys, 13/17 m · block: 1901-1910 · monument 09030761 ·· seen 2025: only 5 metres wide and a head smaller than its neighbours, stucco kept, round door
  o46: { body: 'stucco', col: '#d8c7a8', line: '#ece0c6', base: 'stucco', baseCol: '#b7a688', h0: 3.9, st: 3.15, bay: 1.73, sill: 2, slope: '#b9503a', cornice: 0.6, ground: 'sg' },
  // 161 (R) · 5 storeys, 17/24 m · block: gemischte Baualtersklasse · monument 09030761 09030780 ·· Haus Stiller, 1910 to 1912, Oskar Kaufmann, listed: three axes, piers of shell limestone from top to bottom, the last storey set back · seen 2025: dark, steep roof with long skylights
  o161: { body: 'stiller', col: '#beb6a5', line: '#ccc4b3', base: 'shop', baseCol: '#a39b8a', h0: 4.6, st: 4.2, bay: 4.6, belt: 0.16, cornice: 0.35, pil: [1, 1.0, 0.42], slope: '#3c3e44', slopeSkin: 'bitumen', age: 'old', fine: 1, mend: 0, open: 0, flower: 0, life: 0, balc: [{ w: 0.74, d: 0.35, kind: 'solid', rail: '#c6beac' }] },
  // 45 (L) · 5 storeys, 20/23 m · block: 1901-1910 · monument 09030761 ·· seen 2025: sky blue, windows in pairs, gate in the middle, red tiles, wine red awning
  o45: { body: 'plain', col: '#b3c8d4', line: '#cddbe2', base: 'stucco', baseCol: '#93a6b2', h0: 4.1, st: 3.7, bay: 1.88, sill: 1, slope: '#bb4231', cornice: 0.4, ground: 'sssgsss', awn: '#7c2132', awnIf: k => k > 3, wear: 1.3, aus: [[0.18, 'ANTIQUARIAT', '#3a2c20', '#f0d9a8']] },
  // 162 (R) · 5 storeys, 20/24 m · block: gemischte Baualtersklasse · monument 09030761 ·· seen 2025: yellow stucco with hoods, 6 axes, red tiles, the old inn on the ground floor
  o162: { body: 'stucco', col: '#e3cd8c', line: '#f1e2b4', base: 'stucco', baseCol: '#8a6a4a', h0: 4.3, st: 3.85, bay: 2.28, sill: 2, slope: '#a8322d', cornice: 0.7, ground: 'ssgsss', aus: [[0.3, 'WIRTSHAUS', '#3a2c20', '#f0d9a8']] },
  // 44 (L) · 5 storeys, 19/24 m · block: 1901-1910 · monument 09030761 ·· seen 2025: grey cream stucco with piers, 9 axes, brown tiles with two gabled dormers, yellow awning
  o44: { body: 'stucco', col: '#d5cdb8', line: '#e8e2d0', base: 'stucco', h0: 4.1, st: 3.7, bay: 1.83, sill: 2, slope: '#80594c', slopeSkin: 'tile', cornice: 0.7, pil: [1, 0.18, 0.06], gables: [{ u: 0.14, w: 1.7, h: 2.2, d: -1.2, deep: 3, style: null, roof: '#69493f' }, { u: 0.84, w: 1.7, h: 2.2, d: -1.2, deep: 3, style: null, roof: '#69493f' }], ground: 'sssssdsss', awn: '#e0b43a', awnIf: k => k < 3, aus: [[0.7, 'COPY', '#e87b1f', '#1a1a1a']] },
  // 163 (R) · 5 storeys, 20/24 m · block: gemischte Baualtersklasse · monument 09030761 ·· seen 2025: lilac grey stucco with hoods, 7 axes, red brown tiles, wine red awning
  o163: { body: 'stucco', col: '#bdb2b2', line: '#d8cfcd', base: 'stucco', h0: 4.2, st: 3.8, bay: 1.99, sill: 2, slope: '#8f3a31', cornice: 0.7, ground: 'sssgsss', awn: '#7c2132', awnIf: k => k > 2, aus: [[0.7, 'KNEIPE', '#23211f', '#ffd76a']] },
  // 43 (L) · 5 storeys, 18/23 m · block: 1901-1910 · monument 09030761 ·· seen 2025: apricot cream, 7 axes, red tiles, a row of tall shop windows
  o43: { body: 'plain', col: '#ecd2a6', line: '#f3e0be', base: 'stucco', baseCol: '#c7a477', h0: 4.0, st: 3.45, bay: 1.95, sill: 1, slope: '#b7402f', cornice: 0.4, ground: 'sssssdg' },
  // 42 (L) · 4 storeys, 19/23 m · block: 1901-1910 · monument 09030761 ·· corner of Oranienplatz 1 · seen 2025: pale blue and smooth, small windows under the eaves, a flat zinc hat over the corner
  o42: { body: 'plain', col: '#dfe7ea', line: '#ecf1f2', base: 'stucco', baseCol: '#c3cbce', h0: 4.1, st: 3.7, bay: 2.05, sill: 1, slope: '#6b6f73', slopeSkin: 'bitumen', cornice: 0.4, awn: '#3a4550', awnIf: k => k > 2, aus: [[0.2, 'KAFFEE', '#2f3a48', '#f4eed8']] },
  // 40 (L) · 5 storeys, 21/27 m · block: bis 1900 · monument 09030761 09030778 ·· department store of 1912/13, the hotel now: the front belongs to kreuzberg, this is its light well
  o40: { body: 'court', col: '#e8e6de', fine: 0 },
  // 166 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 09030781 ·· 1889/90, Siegfried Weile, listed: rich late baroque front in grey, big windows in the lower storeys, an Erker above, the left axis forward
  o166: { body: 'old', levels: [[0.27, 'schau1', '#aba8a2'], [0.52, 'old', '#b8b4ab'], [1, 'old', '#b8b4ab']], col: '#b8b4ab', line: '#cfccc3', base: 'stucco', baseCol: '#9c9993', h0: 4.3, st: 3.65, slope: '#6d5a52', slopeSkin: 'tile', cornice: 0.8, sill: 1, age: 'old', ground: 'gssss', bays: [{ u: 0.1, w: 2.7, d: 0.35, cut: 0.01, style: 'old' }, { u: 0.58, w: 5.2, d: 0.9, from: 2, to: 3, style: 'old', balcony: {} }], gables: [{ u: 0.58, w: 4.6, h: 2.6, d: 0.1, shape: 'round', style: null }] },
  // 39 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 ·· seen 2025: smooth cream front, wide dark windows on the first floor, bright red tiles
  o39: { body: 'plain', levels: [[0.25, 'schau1', '#e2d8bd'], [1, 'eng', '#e6dcc0']], col: '#e6dcc0', line: '#efe7d0', base: 'stucco', baseCol: '#cdbf9f', h0: 4.2, st: 3.6, slope: '#d6502f', cornice: 0.4, ground: 'ssgss', awn: '#2c4a38', awnIf: k => k < 2, aus: [[0.75, 'BAR', '#23211f', '#ffd76a']] },
  // 167 (R) · 5 storeys, 16/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: straw yellow, 8 axes, low storeys, brown tiles
  o167: { body: 'stucco', col: '#dacb98', line: '#eadfb8', base: 'stucco', h0: 4.0, st: 3.12, bay: 1.92, sill: 1, slope: '#88544a', slopeSkin: 'tile', cornice: 0.5, ground: 'ssssdsss', awn: '#3c4a3e', awnIf: k => k < 2, aus: [[0.15, 'BACKSHOP', '#c96a1f', '#fff1d6']] },
  // 38 (L) · 5 storeys, 19/22 m · block: bis 1900 ·· seen 2025: cream above, a grey storey below, big skylights, yellow awning
  o38: { body: 'plain', levels: [[0.25, 'eng', '#c6bfae'], [1, 'eng', '#ece3c9']], col: '#ece3c9', line: '#f1ead6', base: 'stucco', baseCol: '#b9b2a2', h0: 4.2, st: 3.6, slope: '#a83a2c', cornice: 0.35, ground: 'sssssgsss', awn: '#e2b12c', awnIf: k => k > 1 && k < 5, aus: [[0.3, 'PIZZA', '#b3202a', '#fff1d6']] },
  // 168 (R) · 5 storeys, 18/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: white stucco with hoods, 8 axes, brown tiles
  o168: { body: 'stucco', col: '#e2dacb', line: '#f0eadd', base: 'stucco', baseCol: '#c7bba6', h0: 4.0, st: 3.5, bay: 2.0, sill: 2, slope: '#8d564b', slopeSkin: 'tile', cornice: 0.55, ground: 'sssgsss', aus: [[0.7, 'KÖFTECI', '#7a1f1a', '#ffe9c9']] },
  // 37 (L) · 5 storeys, 19/23 m · block: bis 1900 ·· seen 2025: pale yellow, wide dark windows on the first floor, brown tiles, orange board, black awnings
  o37: { body: 'plain', levels: [[0.25, 'schau1', '#ead9ac'], [1, 'eng22', '#ecdcb0']], col: '#ecdcb0', line: '#f2e6c4', base: 'stucco', h0: 4.2, st: 3.6, slope: '#875044', slopeSkin: 'tile', cornice: 0.35, ground: 'ssdss', awn: '#2b2d30', aus: [[0.85, 'FRÜHSTÜCK', '#d4622a', '#fff1d6']] },
  // 169 (R) · 6 storeys, 19/22 m · block: bis 1900 · monument 09030761 ·· seen 2025: white stucco, 9 axes, five storeys over the shops, dark strip under the red roof, wine red awnings
  o169: { body: 'stucco', col: '#e6e4df', line: '#f4f3ef', base: 'stucco', baseCol: '#8f8a86', h0: 4.0, st: 3.08, bay: 1.79, sill: 2, slope: '#b03a34', cornice: 0.55, ground: 'sssdssss', awn: '#7c2132', awnIf: k => k < 4, aus: [[0.8, 'VINTAGE', '#c9a23a', '#1a1a1a']] },
  // 36 (L) · 4 storeys, 17/21 m · block: bis 1900 ·· seen 2025: white stucco, 4 storeys, tall windows, orange tiles, gate, dark awning
  o36: { body: 'stucco', col: '#e2e1da', line: '#efeee8', base: 'stucco', h0: 4.3, st: 4.25, bay: 2.3, sill: 2, slope: '#cb5a3c', cornice: 0.7, ground: 'ssgs', awn: '#3d4146', awnIf: () => 1, balc: [{ every: 3, off: 1, w: 0.8, d: 0.35, from: 0, to: 0 }], aus: [[0.8, 'SPÄTKAUF', '#23211f', '#ffd76a']] },
  // 170 (R) · 3 storeys, 13/17 m · block: bis 1900 · monument 09030761 ·· seen 2025: 3 storeys, dark red, three white dormers, brown tiles
  o170: { body: 'plain', col: '#a5766a', line: '#b99184', base: 'stucco', baseCol: '#86625a', h0: 4.2, st: 4.5, bay: 2.3, sill: 1, slope: '#81463e', slopeSkin: 'tile', cornice: 0.45, dorm: 4.4, dormCol: '#e3e5e4', ground: 'ssgss', awn: '#2b2d30', awnIf: k => k > 2, aus: [[0.3, 'TACOS', '#c23a8a', '#fff3c9']] },
  // 35 (L) · 5 storeys, 19/23 m · block: bis 1900 ·· seen 2025: cream, 7 axes, three round zinc dormers in red tiles, yellow awning, red shop
  o35: { body: 'plain', col: '#ecdfb8', line: '#f3eacb', base: 'stucco', baseCol: '#a8463c', h0: 4.1, st: 3.6, bay: 1.93, sill: 1, slope: '#b23c2e', cornice: 0.4, dorm: 4.2, dormCol: '#9aa3a8', ground: 'ssssgs', awn: '#dcc22f', awnIf: k => k < 3 },
  // 171 (R) · 5 storeys, 15/19 m · block: bis 1900 · monument 09030761 ·· seen 2025: sand coloured, no stucco left, 7 axes, low storeys, grey roof
  o171: { body: 'plain', col: '#cbbda4', line: '#d8ccb6', base: 'stucco', baseCol: '#b1a48d', h0: 3.8, st: 2.8, bay: 2.1, sill: 1, slope: '#77777a', slopeSkin: 'bitumen', cornice: 0.35, ground: 'sssdsss', aus: [[0.5, 'RAHMEN', '#f2efe4', '#3a2c20']] },
  // 34 (L) · 4 storeys, 20/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: white bands and orange bands with the windows in them, zinc roof with dormers, a terrace on top
  o34: { body: 'wall', col: '#eceae3', line: '#f2f0ea', base: 'stucco', baseCol: '#55504b', h0: 4.2, st: 3.9, bay: 1.93, slope: '#7f8689', slopeSkin: 'seam', cornice: 0.3, belt: 0.3, dorm: 3.4, dormCol: '#8f979a', age: 'old', mend: 0, ground: 'sssssgs', awn: '#3a3d40', aus: [[0.4, 'BAR', '#1f1f1f', '#e8b36a']] },
  // 172 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: pale grey with heavy white hoods, 8 axes, slate grey roof
  o172: { body: 'stucco', col: '#cdc5ba', line: '#ebe5da', base: 'stucco', h0: 4.1, st: 3.75, bay: 1.75, sill: 2, slope: '#6d6d70', slopeSkin: 'bitumen', cornice: 0.8, aus: [[0.4, 'KEBAB', '#24573f', '#f4eed8']] },
  // 33 (L) · 5 storeys, 17/21 m · block: bis 1900 · Brillenwerkstatt · monument 09030761 ·· seen 2025: cream and ochre stucco with hoods, 9 axes, orange tiles
  o33: { body: 'stucco', col: '#dfc88e', line: '#f0dfb2', base: 'stucco', baseCol: '#8f8271', h0: 4.0, st: 3.3, bay: 1.87, sill: 2, slope: '#cc4c33', cornice: 0.65, belt: 0.28, ground: 'ssssgsss', aus: [[0.2, 'BRILLEN', '#24573f', '#f4eed8']] },
  // 173 (R) · 5 storeys, 18/24 m · block: bis 1900 · monument 09030761 ·· seen 2025: lilac grey stucco, the ends forward, orange red tiles in the middle, a paint shop
  o173: { body: 'stucco', col: '#c9bdbd', line: '#ddd3d1', base: 'stucco', h0: 4.1, st: 3.55, bay: 1.95, sill: 2, slope: '#cb5136', cornice: 0.7, aus: [[0.55, 'FARBEN', '#e8c522', '#b3202a']] },
  // 32 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761 ·· seen 2025: white, the middle a little forward, pale red roof, green ground floor, red awnings
  o32: { body: 'plain', col: '#edece6', line: '#f3f2ec', base: 'stucco', baseCol: '#93ab99', h0: 4.0, st: 3.5, bay: 2.06, sill: 1, slope: '#c0625a', cornice: 0.4, bays: [{ u: 0.5, w: 4.2, d: 0.2, cut: 0.01, bay: 2.1 }], ground: 'sssdgsss', awn: '#c23a34', awnIf: k => k > 4, aus: [[0.15, 'BÜCHER', '#24573f', '#f4eed8']] },
  // 174 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761 09030782 ·· 1847, Samuel David Rutzer, one of the oldest houses here: the ends forward and half a storey higher · seen 2025: ochre, grey over the ends, brown tiles in the middle, round gateway at the right
  o174: { body: 'stucco', col: '#dcc08c', line: '#ead4a8', base: 'stucco', baseCol: '#c8ab78', h0: 4.1, st: 4.05, bay: 1.95, sill: 2, slope: '#844e44', slopeSkin: 'tile', cornice: 0.5, ground: 'sss', aus: [[0.5, 'BAR', '#2b1f33', '#ffd76a']] },
  // ? (R) · 1 storeys, 5/4 m · block: bis 1900 ·· the low art space SOX stands in the gap, its window is in the shop row
  ox_9: { body: 'plain', col: '#8f8b86', fine: 0 },
  // 31 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761 ·· seen 2025: cream, brown tiles, black awnings
  o31: { body: 'plain', col: '#e8dcba', line: '#f0e7cc', base: 'stucco', h0: 4.1, st: 3.5, bay: 1.75, sill: 1, slope: '#845d52', slopeSkin: 'tile', cornice: 0.4, ground: 'sssgsss', awn: '#2b2d30', aus: [[0.3, 'BIBIMBAP', '#8a2430', '#ffe9c9']] },
  // 30 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o30: { body: 'stucco', col: '#d9b5a5', line: '#ead9c8', base: 'stucco', h0: 4.1, st: 3.6, bay: 2.5, sill: 1, slope: '#9d4a37', aus: [[0.3, 'BAR'], [0.75, 'KIOSK', '#e8c522', '#1a1a1a']] },
  // 176 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761 09030783
  o176: { body: 'stucco', col: '#e2cb95', line: '#efe4c8', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.6, sill: 1, slope: '#a8472f', aus: [[0.7, 'KAFFEE']] },
  // 29 (L) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o29: { body: 'plain', col: '#9c7157', line: '#c9a27f', base: 'stucco', baseCol: '#c8a27c', h0: 4.2, st: 3.8, bay: 2.75, sill: 1, slope: '#77787a', slopeSkin: 'bitumen', cornice: 0.35, awn: '#5a3a6c', awnIf: k => k < 2, bays: [{ u: 0.88, w: 3.4, d: 0.25, cut: 0.01, col: '#c9a582' }], aus: [[0.35, 'TICKETS', '#f2efe4', '#b3202a'], [0.62, 'BLUMEN', '#24573f', '#f4eed8']] },
  // 177 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o177: { body: 'stucco', col: '#dbb394', line: '#ebc9a6', base: 'stucco', baseCol: '#d8ad8a', h0: 4.1, st: 3.4, bay: 2.6, sill: 1, slope: '#a8402f', bays: [{ u: 0.88, w: 3.6, d: 0.22, cut: 0.01 }], awn: '#971f2e', awnIf: k => k < 4, aus: [[0.7, 'OCAKBAŞI', '#7a1f1a', '#ffe9c9']] },
  // 28 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o28: { body: 'plain', col: '#e9dfc2', line: '#efe8d4', base: 'stucco', h0: 4.1, st: 3.7, bay: 2.75, sill: 1, slope: '#7d7e7f', slopeSkin: 'bitumen', cornice: 0.3, ivy: [[0.6, 4.4, 2.8, 12.5], [9, 13, 3, 11]], aus: [[0.72, 'BÄCKEREI', '#7a4a22', '#fff1d6']] },
  // 178 (R) · 4 storeys, 16/22 m · block: bis 1900
  o178: { body: 'plain', col: '#dcd6cc', line: '#e6e1d6', base: 'stucco', h0: 4.1, st: 4.1, bay: 2.35, sill: 1, slope: '#a33c2e', cornice: 0.35, ground: 'ssssg', aus: [[0.35, 'BAR', '#2b1f33', '#ffd76a']] },
  // 179 (R) · 5 storeys, 19/22 m · block: bis 1900
  o179: { body: 'plain', col: '#e6e3da', line: '#eeebe2', base: 'stucco', h0: 4.1, st: 3.7, bay: 2.35, sill: 1, slope: '#4a4b50', cornice: 0.35, ground: 'ssdsss', aus: [[0.75, 'FRISEUR', '#f2efe4', '#1f3f63']] },
  // 27 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o27: { body: 'plain', col: '#eae4cf', line: '#f0ead8', base: 'stucco', h0: 4.1, st: 3.7, bay: 3.6, sill: 1, slope: '#808080', slopeSkin: 'bitumen', cornice: 0.3, awn: '#96202f', ground: 'sssg', doorCol: '#9fd0a4', pass: 0 },
  // 180 (R) · 4 storeys, 15/21 m · block: bis 1900
  o180: { body: 'plain', col: '#e2c69c', line: '#efd3a2', base: 'stucco', baseCol: '#dbbb8c', h0: 4.0, st: 3.7, bay: 2.3, sill: 2, slope: '#47484d', cornice: 0.4, dorm: 5, dormCol: '#6b6e72', ground: 'sssssg' },
  // 26 (L) · 4 storeys, 19/23 m · block: bis 1900 · Berliner Blindenanstalt · monument 09030761 09030762 · seen 2025: two axes, three in the part that stands forward, two axes; windows in pairs, in the wings threes on top
  o26: { body: 'blind2', levels: [[0.667, 'blind2'], [1, 'blind3t']], frame: 'white', col: '#c3a271', line: '#b2946a', base: 'vault', baseCol: '#b09064', h0: 4.8, sill: 1, st: 4.73, bay: 4.49, belt: 0.24, cornice: 0.5, age: 'old', ground: 'wsssdssw', slope: '#4b4c50', slopeSkin: 'bitumen', bays: [{ u: 0.5, w: 13.46, d: 0.4, cut: 0.01, bay: 4.49, col: '#c9a978', style: 'blind2' }], pil: [1, 0.6, 0.12], mend: 1, flower: 0, open: 0.02 },
  // 181 (R) · 5 storeys, 19/23 m · block: bis 1900
  o181: { body: 'plain', col: '#c9bd9e', line: '#cdbf96', base: 'stucco', h0: 4.1, st: 3.75, bay: 2.05, sill: 1, slope: '#3f4145', cornice: 0.35, ground: 'gsss' },
  // 182 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09030761
  o182: { body: 'stucco', col: '#dcd9d2', line: '#eae7de', base: 'stucco', h0: 4.3, st: 4.1, bay: 2.5, sill: 2, slope: '#4c4e52', cornice: 0.7, ground: 'gsssss', aus: [[0.6, 'FOTO', '#e8c522', '#1a1a1a']] },
  // 25 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 09030777 · seen 2025: round Erker over the gate, three wide axes of three storeys, a row of small windows over a ledge, red mansard with a green eyebrow
  o25: { body: 'kontor', levels: [[0.79, 'kontor'], [1, 'mezz25']], at: ({ l, front }) => (front && l < 7 ? { levels: [[0.79, 'kontorR'], [1, 'mezz25']] } : {}), eave: 18.85, frame: 'white', col: '#dedcd2', line: '#eceae0', base: 'shop', baseCol: '#cfccc2', h0: 4.4, st: 3.8, belt: 0.24, cornice: 0.7, age: 'old', ground: 'gsss', slope: '#b64a35', slopeSkin: 'pan', bays: [{ u: 0.165, w: 3.7, d: 0.95, cut: 0.9, style: 'erkerglass', from: 0 }], gables: [{ u: 0.62, w: 5, h: 2.1, d: -1.2, shape: 'round', col: '#9fbf9a', style: null, roof: '#86a884' }], mend: 0, flower: 0, open: 0.02, dirt: 1 },
  // 183 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030761 09030763
  o183: { body: 'stucco', col: '#dfc294', line: '#edd3a4', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.45, sill: 1, slope: '#5f342c', cornice: 0.6, bays: [{ u: 0.5, w: 4.6, d: 0.6, from: 0, to: 3, balcony: {} }], balc: [{ every: 5, off: 2, w: 1.8, from: 1, to: 1, d: 1.35 }], ground: 'sgssss', aus: [[0.75, 'BAR', '#23211f', '#f3e7c6']] },
  // 24 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o24: { body: 'plain', col: '#e8e5da', line: '#efece2', base: 'stucco', h0: 4.2, st: 3.7, bay: 2.4, sill: 1, slope: '#6a7075', slopeSkin: 'bitumen', cornice: 0.35, ground: 'sssgsss', awn: '#2e3032', awnIf: k => k > 4 },
  // 184 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o184: { body: 'stucco', col: '#e6cf9c', line: '#f0dca6', base: 'stucco', h0: 4.1, st: 3.75, bay: 2.15, sill: 2, slope: '#a83a2c', cornice: 0.6, ground: 'dsssss' },
  // 23A (L) · 5 storeys, 18/23 m · block: bis 1900 · monument 09030761
  o23a: { body: 'stucco', col: '#dcb97c', line: '#ecd3a0', base: 'stucco', h0: 4.1, st: 3.55, bay: 2.4, sill: 2, slope: '#7d3b30', ground: 'dssss', awn: '#d8d2c2', awnIf: k => k > 2 },
  // 185 (R) · 5 storeys, 19/24 m · block: bis 1900 · monument 09030761
  o185: { body: 'plain', col: '#dcbd88', line: '#e7c684', base: 'stucco', baseCol: '#cdb285', h0: 4.2, st: 3.65, bay: 2.45, slope: '#7a3429', cornice: 0.5, pil: [1, 0.22, 0.07], ground: 'sssgssssd', bays: [{ u: 0.12, w: 4.6, d: 0.3, cut: 0.01, bay: 2.3 }], balc: [{ every: 40, off: 0, w: 1.9, from: 1, to: 1, d: 1.35 }], aus: [[0.3, 'BIER', '#24573f', '#f4eed8']] },
  // 23 (L) · 5 storeys, 21/25 m · block: bis 1900 · monument 09030761
  o23: { body: 'stucco', col: '#e4d5aa', line: '#efe2bd', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.4, sill: 2, slope: '#b0402c', ground: 'gssws', awn: '#c98d87', awnIf: k => k > 2, gables: [{ u: 0.18, w: 3, h: 1.3, d: 0.1, style: null }] },
  // 22 (L) · 5 storeys, 18/25 m · block: bis 1900 · monument 09030761
  o22: { body: 'plain', col: '#c4906f', line: '#d9ab86', base: 'stucco', baseCol: '#c99a78', h0: 4.2, st: 4.4, bay: 2.3, sill: 1, slope: '#a83e2e', cornice: 0.4, ground: 'sssgsss', awn: '#a02438', awnIf: k => k < 3, aus: [[0.8, 'COMICS', '#e7c425', '#1a1a1a']] },
  // 186 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o186: { body: 'plain', col: '#dfcab6', line: '#ecd8c0', base: 'stucco', h0: 4.2, st: 4.05, bay: 2.1, sill: 2, slope: '#5d3a30', cornice: 0.5, dorm: 6, dormCol: '#8c8f90', bays: [{ u: 0.115, w: 3.7, d: 0.22, cut: 0.01 }, { u: 0.8, w: 3.7, d: 0.22, cut: 0.01 }], ground: 'sssgssss', aus: [[0.65, 'BAKLAVA', '#23524c', '#f6e7cf']] },
  // 21 (L) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761
  o21: { body: 'stucco', col: '#dcceaa', line: '#eee2c0', base: 'stucco', h0: 4.3, st: 4.2, bay: 2.4, sill: 2, slope: '#cf5a34', cornice: 0.7, ground: 'ssgsswss', aus: [[0.85, 'BÜCHER', '#23211f', '#f3e7c6']] },
  // 187 (R) · 5 storeys, 17/21 m · block: bis 1900 · monument 09030761
  o187: { body: 'stucco', col: '#e5d1a6', line: '#f0dfb6', base: 'stucco', h0: 4.0, st: 3.2, bay: 2.15, sill: 1, slope: '#93372b', cornice: 0.55, dorm: 8, dormCol: '#c9c6bc', ground: 'sssdsss', aus: [[0.2, 'ROSES', '#5a1836', '#ffb8d2']] },
  // 20 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o20: { body: 'stucco', col: '#e9e4d4', line: '#f3efe2', base: 'stucco', h0: 4.1, st: 3.8, bay: 2.1, sill: 2, slope: '#6d747a', slopeSkin: 'bitumen', cornice: 0.65, ivy: [[9, 12.5, 2.8, 6]] },
  // 188 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o188: { body: 'stucco', col: '#dfe2e4', line: '#eef0f0', base: 'stucco', h0: 4.2, st: 3.8, bay: 2.6, sill: 2, slope: '#3f4146', cornice: 0.7, ground: 'ssgsss' },
  // 19A (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o19a: { body: 'plain', col: '#bf6a54', line: '#d98d70', base: 'stucco', baseCol: '#c97a62', h0: 4.1, st: 3.75, bay: 2.55, sill: 1, slope: '#d25c36', cornice: 0.4, ivy: [[0, 3, 2.6, 9.5], [2.5, 11, 3, 5.4]], awn: '#1f5a45', ground: 'sdsss', aus: [[0.1, 'BAR', '#23211f', '#f0c0a0']] },
  // 189 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o189: { body: 'plain', col: '#d8ccb8', line: '#e4dac8', base: 'stucco', h0: 4.1, st: 3.4, bay: 2.0, sill: 1, slope: '#94382c', cornice: 0.5, ground: 'sdssss', wear: 1.3 },
  // 19 (L) · 5 storeys, 20/22 m · block: bis 1900 · monument 09030761
  o19: { body: 'stucco', col: '#e5dbb9', line: '#f1ead2', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.2, sill: 2, cornice: 0.7, ground: 'sssgss', awn: '#3f4246', awnIf: k => k < 3 },
  // 190 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o190: { body: 'stucco', col: '#d9bd88', line: '#eadcb8', base: 'stucco', baseCol: '#57534f', h0: 4.3, st: 3.75, bay: 2.25, sill: 2, slope: '#8d3a2e', cornice: 0.65, ground: 'sssgss', pass: 0, doorCol: '#6a6a6a', wear: 1.4 },
  // 18 (L) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o18: { body: 'stucco', col: '#dfae86', line: '#efc79c', base: 'stucco', baseCol: '#d9a57c', h0: 4.0, st: 3.0, bay: 2.5, sill: 1, slope: '#b8583f', awn: '#12806a', aus: [[0.3, 'CAFÉ', '#12806a', '#f4eed8']] },
  // 17 (L) · 5 storeys, 17/19 m · block: bis 1900 · monument 09030761
  o17: { body: 'plain', col: '#6c7890', line: '#8a94a6', base: 'stucco', baseCol: '#8d93a0', h0: 4.0, st: 3.3, bay: 2.3, sill: 1, slope: '#6a6f72', slopeSkin: 'bitumen', cornice: 0.4, awn: '#a03450', awnIf: k => k < 4 },
  // 192 (R) · 4 storeys, 16/19 m · block: bis 1900 · monument 09030761 ·· only the back of it is ours, the front belongs to kreuzberg
  o192: { body: 'plain', col: '#e3e6ea', h0: 4, st: 3.7, slope: '#7a3429', fine: 0 },
  // 194 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761 ·· corner of Mariannenstraße · seen 2025: blunt corner with rich stucco, brown tiles
  o194: { body: 'stucco', col: '#cbb798', line: '#e0cfb2', base: 'stucco', baseCol: '#9d8c74', h0: 4.2, st: 3.8, bay: 2.1, sill: 2, slope: '#875f55', slopeSkin: 'tile', cornice: 0.75, aus: [[0.6, 'KAKAO', '#4a2a1c', '#f3d9a8']] },
  // 14 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 ·· seen 2025: cream, red tiles, bookshop with a red awning
  o14: { body: 'stucco', col: '#ebe3cb', line: '#f3eedd', base: 'stucco', h0: 4.1, st: 3.45, bay: 1.85, sill: 2, slope: '#bd4a35', cornice: 0.55, ground: 'gsssss', awn: '#c2242e', awnIf: k => k > 2, aus: [[0.6, 'BÜCHER', '#23211f', '#f3e7c6']] },
  // 13 (L) · 5 storeys, 18/23 m · block: bis 1900 · monument 09030761 ·· seen 2025: ochre with stucco, red tiles
  o13: { body: 'stucco', col: '#e4ca98', line: '#f0dfb8', base: 'stucco', h0: 4.1, st: 3.45, bay: 2.0, sill: 2, slope: '#b5442f', cornice: 0.6, ground: 'sssgss', awn: '#3b3f44' },
  // 197 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: grey brown stucco with hoods, weathered tiles
  o197: { body: 'stucco', col: '#a99a8c', line: '#c4b5a5', base: 'stucco', h0: 4.2, st: 3.6, bay: 1.95, sill: 2, slope: '#98756b', slopeSkin: 'tile', cornice: 0.6, ground: 'sssgss' },
  // 12 (L) · 5 storeys, 3/3 m · block: bis 1900 · monument 09030761 ·· seen 2025: blunt corner, apricot, 5 storeys, red tiles, zinc over the corner bay
  o12: { body: 'stucco', col: '#e6bf9f', line: '#f0d6b8', base: 'stucco', baseCol: '#c9a78c', h0: 4.1, st: 3.55, bay: 2.2, sill: 1, slope: '#b8432f', cornice: 0.55, ground: 'ssssgss', awn: '#3b3f44', awnIf: k => k < 3, aus: [[0.85, 'KNEIPE', '#3a2c20', '#f0d9a8']] },
  // 198 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761 ·· the point of Heinrichplatz · seen 2025: white and smooth, dark windows, one tent of zinc over the corner, much written on the ground floor
  o198: { body: 'dunkel', col: '#e4e6ea', line: '#eef0f2', base: 'stucco', baseCol: '#6b6460', h0: 4.2, st: 3.8, bay: 2.2, slope: '#80827e', slopeSkin: 'bitumen', cornice: 0.4, age: 'old', wear: 1.6, aus: [[0.2, 'SKATE', '#1a1a1a', '#f2efe4']] },
  // 199 (R) · 4 storeys, 15/19 m · block: bis 1900 · monument 09030761 ·· seen 2025: ochre stucco, 4 storeys, 6 axes, round gateway in the middle
  o199: { body: 'stucco', col: '#dfc18a', line: '#ecd5a6', base: 'stucco', baseCol: '#c6a670', h0: 4.0, st: 3.7, bay: 2.42, sill: 2, slope: '#6d443e', slopeSkin: 'tile', cornice: 0.6, ground: 'sssgss', awn: '#2f3234', awnIf: k => k < 2, aus: [[0.9, 'CAFÉ', '#2f3a30', '#f4eed8']] },
  // 10+11 (L) · 5 storeys, 19/22 m · block: bis 1900 ·· seen 2025: long pale front of about 14 axes, two narrow Erker, dark roof
  o10: { body: 'plain', col: '#dcdacf', line: '#e6e4da', base: 'stucco', baseCol: '#c4c0b4', h0: 4.0, st: 3.7, bay: 1.96, sill: 1, slope: '#4d4e52', slopeSkin: 'bitumen', cornice: 0.35, ground: 'sssdssssgssss', bays: [{ u: 0.18, w: 1.9, d: 0.6, cut: 0.12, from: 0, to: 3 }, { u: 0.79, w: 1.9, d: 0.6, cut: 0.12, from: 0, to: 3 }], awn: '#5f7442', awnIf: k => k > 9 || k === 1, aus: [[0.88, 'LOTTO', '#e8c522', '#1a1a1a']] },
  // 200 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761 ·· seen 2025: greenish cream stucco with hoods, 4 storeys, brown tiles
  o200: { body: 'stucco', col: '#d8d3ab', line: '#e9e5c6', base: 'stucco', h0: 4.3, st: 4.3, bay: 2.05, sill: 2, slope: '#70453e', slopeSkin: 'tile', cornice: 0.6, ground: 'gssssss', aus: [[0.7, 'WEIN', '#5a1836', '#f3e7c6']] },
  // 201 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761 ·· seen 2025: cream, 4 storeys, 6 axes, four zinc dormers, red ground floor
  o201: { body: 'plain', col: '#e5d9b2', line: '#efe6c6', base: 'stucco', baseCol: '#a65248', h0: 4.2, st: 4.1, bay: 2.38, sill: 1, slope: '#6c4039', slopeSkin: 'tile', cornice: 0.4, dorm: 3.3, dormCol: '#c3c8ca', ground: 'sssgss', aus: [[0.3, 'RAMEN', '#1f1f1f', '#f2efe4']] },
  // 9 (L) · 5 storeys, 17/21 m · block: bis 1900 ·· seen 2025: smooth white front, 8 axes, red tiles, one dormer with a gable
  o9: { body: 'plain', col: '#eceae3', line: '#f2f0ea', base: 'stucco', baseCol: '#bfbbb2', h0: 3.9, st: 3.0, bay: 1.88, sill: 1, slope: '#bb4633', cornice: 0.35, ground: 'dssssss', awn: '#4d5257', gables: [{ u: 0.53, w: 1.7, h: 1.7, d: -1.4, deep: 3, style: null, roof: '#a83e2d' }] },
  // 202 (R) · 3 storeys, 14/17 m · block: bis 1900 · monument 09030761 ·· seen 2025: low, 3 storeys, white and smooth, 6 axes, brown tiles, blue awning
  o202: { body: 'plain', col: '#eceae2', line: '#f2f0e9', base: 'stucco', baseCol: '#c9c5ba', h0: 4.4, st: 4.7, bay: 2.6, sill: 1, slope: '#814f46', slopeSkin: 'tile', cornice: 0.4, ground: 'sssdss', awn: '#27407c', awnIf: k => k < 3, aus: [[0.18, 'SPÄTI', '#27407c', '#f4eed8']] },
  // 8 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761 09030776 ·· seen 2025: smooth white front over a ground floor painted red and orange, gate at the right
  o8: { body: 'plain', col: '#eae8df', line: '#f0eee6', base: 'stucco', baseCol: '#b5583f', h0: 3.9, st: 3.25, bay: 2.0, sill: 1, slope: '#76706a', slopeSkin: 'bitumen', cornice: 0.3, ground: 'ssdssg', wear: 1.3, dish: 0.12 },
  // 203 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 ·· seen 2025: straw yellow stucco with hoods, brown tiles, long wine red shop front
  o203: { body: 'stucco', col: '#e0d3a4', line: '#efe6c4', base: 'stucco', baseCol: '#c6b68c', h0: 4.2, st: 3.8, bay: 1.95, sill: 2, slope: '#73463f', slopeSkin: 'tile', cornice: 0.65, ground: 'sdsssgss', awn: '#7a2430' },
  // 7 (L) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761 ·· seen 2025: bluish white, creepers between the windows, four round zinc dormers, blue shops
  o7: { body: 'plain', col: '#e2e6ea', line: '#edf0f2', base: 'stucco', baseCol: '#5f7fae', h0: 3.9, st: 3.45, bay: 2.0, sill: 1, slope: '#6f6e6c', slopeSkin: 'bitumen', cornice: 0.4, dorm: 4, dormCol: '#a9b0b3', ground: 'sssssdg', ivy: [[0.3, 1.8, 2.8, 8.6], [5.6, 7.2, 3.2, 9.8], [9.8, 11, 3.2, 8.4], [13.2, 15.4, 3, 9]], flower: 0.2, aus: [[0.2, 'APOTHEKE', '#b3202a', '#f4f2ec']] },
  // 204 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030761 ·· seen 2025: pale stucco with hoods, dark roof, the last house before Görlitzer Bahnhof
  o204: { body: 'stucco', col: '#dcdcd4', line: '#eae9e2', base: 'stucco', baseCol: '#b5aea2', h0: 4.2, st: 3.85, bay: 2.0, sill: 2, slope: '#55565b', slopeSkin: 'bitumen', cornice: 0.65, ground: 'ssssdss', awn: '#7a2430', awnIf: k => k > 4 },
  // 6 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761 09030775 ·· front of 1929 by Martin Punitzer on a house of 1875 · seen 2025: windows tied into bands of red brick on white, gate at the left, yellow awning
  o6: { body: 'wall', col: '#e9e6dc', line: '#efece3', base: 'stucco', baseCol: '#7d5346', h0: 4.2, st: 3.8, bay: 2.14, slope: '#d2553a', cornice: 0.25, belt: 0.16, age: 'old', ground: 'gssssss', awn: '#e0a91f', awnIf: k => k > 3, mend: 0, aus: [[0.75, 'POMMES', '#e0a91f', '#1a1a1a']] },
  // 5 (L) · 5 storeys, 20/24 m · block: bis 1900 ·· seen 2025: white, thin piers between the axes, solar panels, gate at the right
  o5: { body: 'plain', col: '#e4e3da', line: '#efeee6', base: 'stucco', baseCol: '#a99f8f', h0: 4.1, st: 3.65, bay: 2.2, sill: 1, slope: '#a33d2f', cornice: 0.5, pil: [1, 0.2, 0.07], ground: 'sssssg', aus: [[0.3, 'REISEN', '#b3202a', '#f4f2ec']] },
  // 4 (L) · 5 storeys, 20/24 m · block: bis 1900 ·· seen 2025: pale yellow, thin ledges at every storey, solar panels, salmon awning
  o4: { body: 'stucco', col: '#e9dcb4', line: '#f2e8c9', base: 'stucco', h0: 4.2, st: 3.72, bay: 2.05, sill: 1, slope: '#a5402f', cornice: 0.55, ground: 'gssssss', awn: '#d9705c', awnIf: k => k > 1 },
  // 3 (L) · 5 storeys, 19/24 m · block: bis 1900 ·· seen 2025: pale grey with thin piers, record shop under one long black board
  o3: { body: 'plain', col: '#dcdbd8', line: '#e9e8e4', base: 'stucco', baseCol: '#3a3a3b', h0: 4.3, st: 3.62, bay: 2.05, sill: 1, slope: '#a94232', cornice: 0.5, pil: [1, 0.22, 0.07], ground: 'sssssdg', wear: 1.4 },
  // 2A (L) · 5 storeys, 20/23 m · block: bis 1900 ·· seen 2025: grey, last house before the green corner, round heads on the top storey, wine red awning
  o2a: { body: 'plain', levels: [[0.74, 'eng', '#c3c4c0'], [1, 'engrund', '#c3c4c0']], col: '#c3c4c0', line: '#d6d6d1', base: 'stucco', baseCol: '#8f5a50', h0: 4.2, st: 4.0, sill: 1, slope: '#85837c', slopeSkin: 'bitumen', cornice: 0.55, ground: 'sssds', awn: '#8d1f36', awnIf: () => 1, aus: [[0.8, 'GRILL', '#7a1f1a', '#ffe9c9']], at: w => (w.front || w.dir !== 'E' ? {} : { body: 'wall', levels: null, base: null, cornice: 0, sill: 0, col: '#b9b3a6' }) },
  // Audre-Lorde-Straße 78 (L) · 5 storeys, 20/26 m · block: bis 1900 ·· seen 2025: red roof, front to Audre-Lorde-Straße, a bare fire wall to the green corner
  ox_10: { body: 'stucco', col: '#cfcac0', line: '#dedad0', base: 'stucco', h0: 4.2, st: 4.05, bay: 2.1, sill: 2, slope: '#b8432f', at: w => (w.dir === 'E' ? {} : { body: 'wall', base: null, cornice: 0, sill: 0, col: '#c9bda6' }) },
  // Skalitzer Straße 107, Audre-Lorde-Straße 79 (L) · 5 storeys, 19/23 m · block: bis 1900 ·· corner of Skalitzer Straße · seen 2025: light blue, 11 axes to the viaduct, orange ground floor, grey roof
  ox_11: { body: 'plain', col: '#b9d0e2', line: '#d5e2ec', base: 'stucco', baseCol: '#cf8a4e', h0: 4.2, st: 3.7, bay: 2.1, sill: 1, slope: '#75726e', slopeSkin: 'bitumen', cornice: 0.5, awn: '#b3202a', awnIf: k => k % 3 === 1 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  o190: ['SO36', 40, 'Concert hall and club since the end of the seventies, named after the old postal district'], o161: ['Haus Stiller', 30, 'Oskar Kaufmann built it for shoes. Later it was a cinema'], o106: ['Reichsschuldenverwaltung', 60, 'The debts of a whole state, kept behind clinker since 1924'],
  o140: ['Elsner-Haus', 45, 'A printer’s house of 1914. The Café Eden was in here too'], ox_5: ['Aufbau Haus', 50, 'Books, theatre, art materials and a roof garden at Moritzplatz'], o6: ['Oranienstraße 6', 30, 'White wall, brick bands: a face of 1929 on a house of 1875'], o132: ['St. Jacobi', 50, 'Stüler’s brick church of 1845 stands behind the yard'],
};
