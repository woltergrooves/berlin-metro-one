// Berlin Life — kudamm/houses: how every house of Kurfürstendamm looks, from Halensee to Breitscheidplatz. The line above a house: what is known for certain (survey, monument office, OpenStreetMap), then what the official
// oblique aerial view of 2025 shows (only looked at). How to describe a house: docs/STREETS.md. Own styles (fins, ribs, keys, comb): marks.js. Fronts behind a low strip of shops: over() in extras.js.
const RED = '#a94a3e', GREY = '#646a69', MOSS = '#5f5b39';
export const LOOK = {
  // ── Halensee, from the west ──
  // Halenseestraße 2 (L) · 4 st, 16/21 m · block: 1931-1940 · seen 2025: cream plaster, small windows, long red tile roof, brown plinth
  kx_1: { body: 'punch', col: '#ddd3ba', bay: 2.7, base: 'punch', h0: 4, st: 3.9, baseCol: '#cdb9a4', sill: 1, cornice: 0.35, slope: RED },
  // 124A (L) · 4 st, 16/20 m · block: 1931-1940 · seen 2025: the same block, one storey higher at the back, bays at the end
  k124a: { body: 'punch', col: '#ddd3ba', bay: 2.8, base: 'punch', h0: 4, st: 3.9, baseCol: '#cdb9a4', sill: 1, cornice: 0.35, slope: RED },
  // 124 (L) · 7 st, 6/23 m · block: 1931-1940 · seen 2025: grey-white concrete, dark window bands, a low row of shops in front, aerials on the roof
  k124: { body: 'ribbon', col: '#c8c9c5', st: 3, base: 'shop', h0: 5, cornice: 0.2, roof: GREY, yard: '#cfd0cc' },
  // 125A (R) · 8 st, 26/27 m · block: 1921-1930 · seen 2025: tall dark slab with a white frame and an oval opening on the roof
  k125a: { body: 'ribbon', col: '#b9bcbd', st: 3.1, base: 'punch', h0: 4.4, cornice: 0.2, roof: '#2e3032', yard: '#d4d5d2', at: ({ dir }) => (dir === 'W' ? { body: 'grid', col: '#8d9296' } : null) },
  // 126+126A+127 (R) · 8 st, 27/27 m · block: ? · seen 2025: white with bays of dark blue glass, a round glass end to the east, planted roof with curved ridges
  k126: { body: 'punch', col: '#d9dad7', bay: 2.7, st: 3.1, base: 'shop', h0: 4.8, cornice: 0.3, roof: MOSS, at: ({ l, x }) => (x > -8305 || l < 4.6 ? { body: 'night', col: '#c7ccce' } : null) },
  // 123 (L) · 5 st, 18/21 m · block: 1931-1940 · seen 2025: ochre stone with two shell gables over the bays, rose plaster between them, brown tiles, a corner bay
  k123: { body: 'blocks', col: '#d2bc91', base: 'shop', h0: 4.6, st: 3.45, sill: 2, cornice: 0.6, line: '#dccaa2', slope: '#8a493b', dorm: 3.4, dormCol: '#6f757a', bays: [{ u: 0.3, w: 4.6, d: 1.1, to: 3 }, { u: 0.72, w: 4.6, d: 1.1, to: 3 }], gables: [{ u: 0.3, w: 5.6, h: 4, shape: 'round', style: null }, { u: 0.72, w: 5.6, h: 4, shape: 'round', style: null }], balc: [{ every: 4, w: 2, from: 1, to: 2, off: 1 }] },
  // Nedlitzer Straße 2 (L) · 5 st, 18/18 m · block: 1951-1960 · seen 2025: the end of a row: cream, one line of small windows, solar panels on a grey roof
  kx_2: { body: 'punch', col: '#e4dcc6', bay: 2.8, st: 3.3, base: 'punch', h0: 3.6, baseCol: '#cfa79c', cornice: 0.15, roof: GREY, at: ({ dir }) => (dir === 'S' ? { bay: 12 } : null) },
  // Storkwinkel 4 (R) · 5 st, 18/19 m · block: bis 1900 · seen 2025: pale plaster, tiles in red and brown
  kx_3: { body: 'stucco', col: '#d8d1c1', base: 'stucco', h0: 4.2, st: 3.35, sill: 1, cornice: 0.4, slope: RED, roof: GREY, balc: [{ every: 3, off: 1, to: 2 }] },
  // Storkwinkel 2 (R) · 5 st, 18/19 m · block: bis 1900 · seen 2025: pale plaster, blank white side to the petrol station
  kx_4: { body: 'stucco', col: '#e0dbce', base: 'shop', h0: 4.2, st: 3.4, sill: 1, cornice: 0.4, slope: '#7a4a3e', roof: GREY },
  // Schwarzbacher Straße 2 (R) · 4 st, 15/19 m · block: bis 1900 · seen 2025: pale plaster in the side street, orange tiles between grey roofs, one bay
  kx_5: { body: 'stucco', col: '#ddd6c8', base: 'stucco', h0: 4, st: 3.6, sill: 1, cornice: 0.4, slope: RED, dorm: 3.4 },
  // 128 (R) · 1 st, 4/4 m · block: bis 1900 · seen 2025: petrol station: white, low, planted roof
  k128: { body: 'lobby', col: '#dfe0dc', st: 6, cornice: 0.3, belt: 0.1, roof: MOSS },
  // 122 (L) · 4 st, 14/14 m · block: 1951-1960 · seen 2025: a curved row of flats, cream, rose balconies, solar panels
  k122: { body: 'punch', col: '#e6dfcf', bay: 3, st: 3.4, base: 'shop', h0: 3.8, cornice: 0.15, roof: GREY, balc: [{ every: 2, w: 1, kind: 'solid', rail: '#b98287' }] },
  // 121A (L) · 4 st, 14/14 m · block: 1951-1960 · seen 2025: the same row
  k121a: { body: 'punch', col: '#e6dfcf', bay: 3, st: 3.4, base: 'shop', h0: 3.8, cornice: 0.15, roof: GREY },
  // 121 (L) · 4 st, 14/14 m · block: 1951-1960 · seen 2025: the same row
  k121: { body: 'punch', col: '#e6dfcf', bay: 2.8, st: 3.4, base: 'shop', h0: 3.8, cornice: 0.15, roof: GREY, balc: [{ every: 5, off: 0, w: 2, kind: 'solid', rail: '#b98287' }, { every: 5, off: 3, w: 2, kind: 'solid', rail: '#b98287' }] },
  // 120A (L) · 4 st, 14/14 m · block: 1951-1960 · seen 2025: the same row
  k120a: { body: 'punch', col: '#e6dfcf', bay: 3.2, st: 3.4, base: 'shop', h0: 3.8, cornice: 0.15, roof: GREY, balc: [{ every: 3, off: 1, w: 2, kind: 'solid', rail: '#b98287' }] },
  // 120 (L) · 8 st, 26/26 m · block: 1951-1960 · seen 2025: white tower of flats, a stack of rose balconies
  k120: { body: 'punch', col: '#e8e4da', bay: 2.9, st: 3, base: 'shop', h0: 4.4, cornice: 0.15, roof: '#5e6463', balc: [{ every: 4, off: 1, w: 2, kind: 'solid', rail: '#b98287' }] },
  // 119 (L) · 6 st, 22/33 m · block: 1951-1960 · seen 2025: white bands, round ends, a glass storey under a planted roof, white sunshades of steel
  k119: { body: 'ribbon', col: '#dfe2e3', bay: 2.8, st: 3.35, base: 'lobby', h0: 4.6, cornice: 0.5, line: '#e7eaeb', top: 'glass', topCol: '#a9bcc0', roof: '#544a3f', yard: '#dfe2e3', skin: 'ribbon' },
  // Bornstedter Straße 20 (L) · 1 st, 13/20 m · block: ? · seen 2025: a dark hut on the railway land
  kx_6: { body: 'brickold', col: '#a98f82', slope: '#5a5a58' },
  // 129A (R) · 7 st, 11/21 m · block: ? · Bauhaus · seen 2025: DIY store: a hall of glass to the street, flat white edge, dotted metal sheet on the sides
  k129a: { body: 'seam', col: '#a9adab', st: 6, cornice: 0.5, line: '#e4e4df', roof: '#5b492e', yard: '#a9adab', skin: 'seam', top: 'seam', at: ({ dir, z }) => (dir === 'N' && z < 2400 ? { body: 'wide', bay: 6, st: 9.5, base: 'lobby', h0: 6, col: '#c9cdcb' } : null) },
  // ? (L) · 1 st, 11/21 m · block: ? · seen 2025: old signal box: red brick, red tiles
  kx_7: { body: 'works', col: '#c08370', st: 3.6, cornice: 0.3, slope: RED },
  // ? (L) · 1 st, 9/9 m · block: ? · Oriental Snack · seen 2025: snack bar on the bridge, white, flat
  kx_8: { body: 'lobby', col: '#d9d6cc', st: 3.4, cornice: 0.2, roof: '#484949' },
  // 118 (L) · 7 st, 25/25 m · block: bis 1900 · seen 2025: white tower, dark balconies on the corner
  k118: { body: 'punch', col: '#e4e6e6', bay: 2.8, st: 3.1, base: 'punch', h0: 3.6, cornice: 0.15, roof: GREY, balc: [{ every: 3, off: 1, kind: 'solid', rail: '#6f7a86' }] },
  // 117 (L) · 8 st, 28/28 m · block: bis 1900 · seen 2025: cream, set back between the towers, reddish roof
  k117: { body: 'punch', col: '#e6ddd0', bay: 2.7, st: 3.3, base: 'punch', h0: 3.8, cornice: 0.15, roof: '#5b3532' },
  // 116 (L) · 8 st, 28/29 m · block: bis 1900 · seen 2025: white, eight storeys, wide balconies in pairs
  k116: { body: 'punch', col: '#e3e1db', bay: 3, st: 3.3, base: 'shop', h0: 4.4, cornice: 0.2, roof: GREY, balc: [{ every: 4, off: 0, w: 2, kind: 'solid', rail: '#d3d1ca' }, { every: 8, off: 2, w: 2, kind: 'solid', rail: '#4e5358' }] },
  // ── Henriettenplatz to Joachim-Friedrich-Straße ──
  // 129D+129E (R) · ? st, 35/36 m · block: gemischte Baualtersklasse · seen 2025: station square: pale stone with tall double windows, eight storeys on round columns, courtyard gardens on the roof
  k129d: { body: 'square', col: '#d8cfc0', bay: 2.7, st: 3.35, base: 'arcade', h0: 8.6, cornice: 0.35, line: '#cfc5b4', roof: '#513b34', slope: '#8d8f8c', slopeSkin: 'seam', skin: 'square', top: 'square', topCol: '#d8cfc0', at: ({ z }) => (z > 2360 ? { base: 'shop', h0: 5 } : null) },
  // 115B (L) · 9 st, 26/28 m · block: 1931-1940 · Hinrich Baller · seen 2025: Hinrich Baller's corner: curved balconies of green glass, white concrete, a roof like folded leaves
  k115b: { body: 'balcony', col: '#e4e7e1', bay: 2.4, st: 2.95, base: 'shop', h0: 4.6, cornice: 0.5, line: '#dfe5de', slope: '#8b9a9c', slopeSkin: 'seam', roof: '#5c6667', dorm: 0, balc: [{ every: 1, d: 1.5, kind: 'glass', rail: '#93bcae', to: 6 }] },
  // 115 (L) · 6 st, 20/24 m · block: 1931-1940 · seen 2025: rounded corner, rose and white, balconies like ribbons
  k115: { body: 'punch', col: '#ead9d0', bay: 2.6, st: 3.1, base: 'shop', h0: 4.8, cornice: 0.3, line: '#efe9e2', slope: GREY, slopeSkin: 'seam', dorm: 0, balc: [{ every: 5, off: 0, w: 4, kind: 'solid', rail: '#efe6de' }] },
  // 114 (L) · 6 st, 25/25 m · block: 1931-1940 · seen 2025: pale blue, balconies across the whole front
  k114: { body: 'balcony', col: '#cbd8e4', bay: 3.4, st: 3.35, base: 'shop', h0: 5, cornice: 0.25, roof: GREY, balc: [{ every: 5, off: 0, w: 4, kind: 'solid', rail: '#dbe4ec' }] },
  // 112+113 (L) · 7 st, 28/28 m · block: 1931-1940 · seen 2025: a grid of concrete with deep square windows, fourteen axes, a dark band under the roof, red awnings
  k112: { body: 'square', col: '#d5d1c8', bay: 2.42, st: 3.4, base: 'shop', h0: 4.8, levels: [[0.9, 'square', '#d5d1c8'], [1, 'blind', '#4c4c4e']], cornice: 0.2, roof: '#52463a', awn: '#8f3236' },
  // 130 (R) · 5 st, 26/35 m · block: 1901-1910 · seen 2025: white stucco, slate storey under the roof with metal gables, a dark ball of a dome on the corner turret
  k130: { body: 'stucco', col: '#e6e2d8', base: 'shop', h0: 5.2, st: 4.05, sill: 2, line: '#eeebe2', levels: [[0.79, 'stucco', '#e6e2d8'], [1, 'punch', '#606a73']], cornice: 0.55, slope: '#5b656e', slopeSkin: 'seam', roof: MOSS, dorm: 0, top: 'punch', topCol: '#606a73', balc: [{ every: 3, off: 1, from: 0, to: 3 }] },
  // 111 (L) · 7 st, 28/31 m · block: 1931-1940 · seen 2025: light stone with tall glazed bays in pairs, glass storey set back, planted roof
  k111: { body: 'grid', col: '#dacfbd', bay: 4.35, st: 4, base: 'shop', h0: 5.6, cornice: 0.3, top: 'glass', topCol: '#aab3b2', slope: '#9aa1a0', slopeSkin: 'seam', dorm: 0, roof: '#584d34', yard: '#d8cfbf' },
  // 131 (R) · 6 st, 26/27 m · block: 1901-1910 · seen 2025: white stucco, a pointed red gable over the bay
  k131: { body: 'stucco', col: '#e2e2dd', base: 'shop', h0: 5, st: 4.2, sill: 2, cornice: 0.5, slope: RED, roof: GREY, gables: [{ u: 0.5, w: 4.4, h: 3.6 }], balc: [{ every: 2, w: 1 }] },
  // 132 (R) · 5 st, 22/22 m · block: 1901-1910 · seen 2025: grey-beige, deep loggias, a red strip of tiles
  k132: { body: 'stucco', col: '#cec8bc', base: 'shop', h0: 4.8, st: 4.2, sill: 2, cornice: 0.5, roof: '#6a6e6b', balc: [{ every: 2, off: 1 }] },
  // 132A (R) · 6 st, 23/24 m · block: 1901-1910 · seen 2025: warm cream, two box bays with flat grey tops, red mansard
  k132a: { body: 'stucco', col: '#e0d1ae', base: 'shop', h0: 4.8, st: 4.4, sill: 2, line: '#e9dcbf', cornice: 0.6, slope: '#a8544b', roof: '#6f514f', dorm: 0, balc: [{ every: 2, off: 0, from: 1 }] },
  // 109+110 (L) · 7 st, 27/27 m · block: 1911-1920 · seen 2025: white slab over a long low shop, balconies as bands from end to end, stepped at the side
  k109: { body: 'balcony', col: '#e4e3de', bay: 3.4, st: 3.1, base: 'shop', h0: 4.8, cornice: 0.15, roof: '#494b4d', slope: '#494b4d', slopeSkin: 'bitumen', dorm: 0, balc: [{ every: 1, w: 1.06, kind: 'solid', rail: '#ecebe6', d: 1.2 }] },
  // 133 (R) · 6 st, 18/25 m · block: 1901-1910 · seen 2025: beige stucco, dark mansard, loggias
  k133: { body: 'stucco', col: '#cfc3a8', base: 'shop', h0: 4.8, st: 3.6, sill: 2, cornice: 0.55, slope: '#43474c', roof: '#545758', top: 'punch', topCol: '#4c5055' },
  // 107+108 (L) · 1 st, 6/6 m · block: 1911-1920 · seen 2025: a single storey of shops, planted roof the colour of rust
  k107: { body: 'shop', col: '#cfcdc6', st: 5.9, cornice: 0.3, roof: '#5d3224', yard: '#b9b6ae' },
  // 134 (R) · 6 st, 21/27 m · block: 1901-1910 · seen 2025: light ochre stucco, dark roof with small pointed dormers
  k134: { body: 'stucco', col: '#dacba6', base: 'shop', h0: 4.8, st: 4.1, sill: 2, cornice: 0.55, slope: '#4a4d51', roof: MOSS, dorm: 2.8, dormCol: '#5d6164', top: 'stucco' },
  // 135 (R) · 8 st, 9/29 m · block: 1901-1910 · seen 2025: a low corner of shops with a planted roof, behind it eight white storeys with grey bands
  k135: { body: 'ribbon', col: '#e0e2e2', bay: 3, st: 3.2, base: 'shop', h0: 5, cornice: 0.25, roof: '#5c3725', slope: GREY, slopeSkin: 'bitumen', dorm: 0 },
  // 106 (L) · 5 st, 10/27 m · block: 1911-1920 · seen 2025: white piers with dark blue strips of glass between them, round corner; the plain old wing at the side
  k106: { body: 'slot', col: '#e4e6e6', bay: 1.75, st: 3.65, base: 'shop', h0: 5, cornice: 0.4, roof: '#5c6264', slope: '#8b9498', slopeSkin: 'seam', dorm: 0, top: 'slot', topCol: '#e4e6e6', yard: '#e2dfd6' },
  // 136 (R) · 6 st, 21/26 m · block: 1901-1910 · seen 2025: white stucco, round corner, flat grey roof with a storey set back, bays and loggias
  k136: { body: 'stucco', col: '#ebe7dd', base: 'shop', h0: 5, st: 4.1, sill: 2, line: '#f0ede5', cornice: 0.6, roof: '#666a66', slope: '#9aa09b', slopeSkin: 'seam', dorm: 0, top: 'stucco', topCol: '#ebe7dd', balc: [{ every: 3, off: 1 }] },
  // 105 (L) · 6 st, 23/27 m · block: 1901-1910 · seen 2025: very pale blue, fresh orange tiles, two bays, wide loggias between them
  k105: { body: 'stucco', col: '#d6dee6', base: 'shop', h0: 4.8, st: 4.3, sill: 2, line: '#e6eaee', cornice: 0.6, slope: '#c0594a', roof: '#666c69', dorm: 0, top: 'stucco', topCol: '#d6dee6', balc: [{ every: 2, off: 0 }] },
  // 137 (R) · 5 st, 24/24 m · 2015 · KARIMI.legal Rechtsanwaltsgesellschaft mbH · seen 2025: white, two flat bays, smooth since 2015, grey-green flat roof
  k137: { body: 'stucco', col: '#ece9e0', base: 'shop', h0: 5, st: 3.85, sill: 1, cornice: 0.5, roof: '#666b62', slope: GREY, slopeSkin: 'seam', dorm: 0, top: 'stucco', topCol: '#ece9e0', balc: [{ every: 2, off: 1, from: 1 }] },
  // 138 (R) · 7 st, 24/25 m · block: 1901-1910 · seen 2025: narrow, brown-red, dark loggias across the front, planted roof with a round dormer
  k138: { body: 'stucco', col: '#b07f70', base: 'shop', h0: 4.8, st: 3.85, sill: 1, line: '#c39a8b', cornice: 0.5, slope: '#7c5a45', dorm: 0, gables: [{ u: 0.5, w: 3.4, h: 2.3, shape: 'round' }], balc: [{ every: 2, off: 0, w: 1.6, from: 0, to: 3 }] },
  // 103+104 (L) · 6 st, 22/25 m · block: 1901-1910 · seen 2025: taupe, groups of white windows between broad piers, terraces at the top
  k103: { body: 'office', col: '#ada096', bay: 2.35, st: 3.45, base: 'shop', h0: 4.8, line: '#c4b9af', cornice: 0.3, roof: '#616a66', slope: '#c0594a', dorm: 0, pil: [4, 1, 0.22], top: 'glass', topCol: '#a4aeac' },
  // 139 (R) · 6 st, 22/26 m · block: 1901-1910 · seen 2025: white corner house, steep brown-red mansard, a curved dormer, light tin on top
  k139: { body: 'stucco', col: '#e6e3da', base: 'shop', h0: 4.8, st: 4.3, sill: 2, line: '#efece5', cornice: 0.7, slope: '#8b4438', roof: '#7c7f7f', dorm: 0, top: 'punch', topCol: '#8b4438', balc: [{ every: 3, off: 1 }] },
  // 102 (L) · 7 st, 27/35 m · block: 1901-1910 · ABC Haus · seen 2025: bands of glass behind blades of grey metal, one storey set back, planted roof
  k102: { body: 'ribbon', col: '#a7afb1', bay: 2.6, st: 3.3, base: 'lobby', h0: 5, cornice: 0.25, line: '#8e979a', top: 'glass', topCol: '#a8b4b6', roof: '#4f4338', slope: '#8f989b', slopeSkin: 'seam', dorm: 0, balc: [{ every: 1, w: 1.08, d: 0.8, kind: 'solid', h: 0.35, rail: '#b9c1c3' }] },
  // 101 (L) · 8 st, 25/32 m · block: 1901-1910 · seen 2025: corner of pale stone, small square windows, eight storeys, a blue rail along the edge
  k101: { body: 'square', col: '#dddad2', bay: 2.3, st: 3.3, base: 'shop', h0: 4.8, cornice: 0.3, line: '#d3cfc5', roof: '#5b5138', slope: '#97938a', slopeSkin: 'seam', dorm: 0 },
  // ── Joachim-Friedrich-Straße to Lehniner Platz ──
  // 100A+100 (L) · 8 st, 24/27 m · block: 1901-1910 · Pro Seniore Residenz Kurfürstendamm · seen 2025: long white house, French windows in pairs, beige shops, two flat roofs with red plants, green awnings
  k100a: { body: 'punch', col: '#e9e7e1', bay: 2.55, st: 3.2, base: 'shop', h0: 4.8, baseCol: '#cdbd9e', sill: 1, cornice: 0.35, roof: '#5b2e25', slope: GREY, dorm: 0, top: 'punch', topCol: '#e9e7e1', awn: '#2a5b52', awnIf: k => k > 5 && k < 10, balc: [{ every: 4, off: 1, w: 0.7, d: 0.35 }] },
  // 142+143+146+147 (R) · 2 st, 21/32 m · block: 1971-1980 · seen 2025: stepped grey towers, dark balconies, a white terrace band over two storeys of shops
  k142: { body: 'balcony', col: '#dcdfe0', bay: 3.5, st: 3.15, base: 'shop', h0: 5, cornice: 0.35, line: '#eceeee', roof: '#3a3b3e', slope: '#3a3b3e', slopeSkin: 'bitumen', dorm: 0, top: 'balcony', topCol: '#dcdfe0', yard: '#cfd2d2' },
  // 97+98 (L) · 6 st, 25/25 m · block: 1901-1910 · seen 2025: pale yellow, simplified after the war, loggias in the middle, a dark blue awning
  k97: { body: 'stucco', col: '#ecdfb6', base: 'shop', h0: 4.8, st: 3.5, sill: 1, cornice: 0.35, roof: '#666e6c', slope: '#9ba6a3', slopeSkin: 'seam', dorm: 0, awn: '#2f4a80', top: 'stucco', topCol: '#ecdfb6', balc: [{ every: 6, off: 3, w: 2, kind: 'solid', rail: '#e3d5ab' }] },
  // 96 (L) · 6 st, 25/26 m · block: 1901-1910 · seen 2025: white-cream, arched loggias in the middle, terrace storey, dark roof
  k96: { body: 'stucco', col: '#ece7da', base: 'shop', h0: 4.8, st: 4, sill: 2, line: '#f1ede3', cornice: 0.6, roof: '#414447', slope: '#414447', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#c9c6bc', balc: [{ every: 2, off: 1 }] },
  // 94+95 (L) · 6 st, 23/24 m · block: 1911-1920 · seen 2025: white bands and dark windows, a blank white end, balconies to the right
  k94: { body: 'ribbon', col: '#e0e1dd', bay: 2.9, st: 3.05, base: 'shop', h0: 4.8, cornice: 0.2, roof: '#5e675f', slope: '#5e675f', dorm: 0, slopeSkin: 'bitumen', balc: [{ every: 3, off: 2, kind: 'solid', rail: '#d2d4d1' }] },
  // 93 (L) · 7 st, 23/29 m · block: 1911-1920 · seen 2025: light grey, seven rows of balconies over a low front
  k93: { body: 'balcony', col: '#cdd2d4', bay: 3.4, st: 3.1, base: 'shop', h0: 4, cornice: 0.2, roof: '#757877', slope: '#757877', slopeSkin: 'bitumen', dorm: 0, top: 'balcony', topCol: '#cdd2d4', balc: [{ every: 1, w: 1.05, kind: 'solid', rail: '#d9dddf', d: 1.1 }] },
  // 150 (R) · 6 st, 23/24 m · block: 1961-1970 · seen 2025: corner with a silver dome on a round turret, cream front, flat bay, dark slate
  k150: { body: 'stucco', col: '#e2dbca', base: 'shop', h0: 5.2, st: 4.4, sill: 2, line: '#eae4d6', cornice: 0.75, pil: [2, 0.6, 0.24], slope: '#444a50', slopeSkin: 'seam', roof: '#473930', dorm: 0, top: 'punch', topCol: '#50565c' },
  // 151 (R) · 7 st, 25/25 m · block: 1961-1970 · seen 2025: dark glass and grey bands above an open floor, solar panels
  k151: { body: 'ribbon', col: '#7b8184', bay: 3.1, st: 3.15, base: 'shop', h0: 4.8, cornice: 0.2, roof: '#282b30', top: 'ribbon', topCol: '#7b8184' },
  // 91+92 (L) · 7 st, 5/27 m · block: gemischte Baualtersklasse · seen 2025: white-grey, five rows of dark balconies in one long line, low shops to the side
  k91: { body: 'balcony', col: '#d6d8d4', bay: 3.3, st: 3.15, base: 'shop', h0: 4.6, cornice: 0.2, roof: '#585c5b', dorm: 0, top: 'balcony', topCol: '#d6d8d4', balc: [{ every: 1, w: 1.05, kind: 'solid', rail: '#dcdedb', d: 1.2 }] },
  // 152 (R) · 7 st, 23/26 m · block: 1961-1970 · seen 2025: brown brick next to a white corner tower with a slit of windows and balconies round the side
  k152: { body: 'office', col: '#8d6352', bay: 2.6, st: 3.4, base: 'shop', h0: 4.8, cornice: 0.2, roof: '#8b8983', at: ({ x, dir }) => (x > -7313 ? { body: dir === 'E' ? 'balcony' : 'punch', col: '#e5e3dd', bay: dir === 'E' ? 3.4 : 8 } : null) },
  // 90 (L) · 6 st, 20/20 m · block: gemischte Baualtersklasse · seen 2025: white, wide balconies turned to the corner, low restaurant in front
  k90: { body: 'balcony', col: '#eceae4', bay: 3.2, st: 3.1, base: 'shop', h0: 4.4, cornice: 0.2, roof: '#918f8b', top: 'balcony', topCol: '#eceae4' },
  // Lehniner Platz 1 (L) · 1 st, 5/5 m · block: ? · Tukan the House of Coffee & Kitchen · seen 2025: pavilion of glass, planted roof, dark blue awnings
  kx_9: { body: 'lobby', col: '#b9b4a8', st: 4.6, cornice: 0.5, line: '#6a5c50', belt: 0.1, roof: '#664733', awn: '#33475f' },
  // 156 (R) · 2 st, 12/14 m · block: 1921-1930 · Tanzschule Agens Pro-Am · seen 2025: dark clinker, one long band of windows, rounded corners, grey flat roof
  k156: { body: 'ribbon', col: '#7a5546', bay: 2.6, st: 5, base: 'shop', h0: 5.2, baseCol: '#6a4a3e', line: '#8a6554', cornice: 0.35, roof: '#494b4e', slope: '#6f7276', slopeSkin: 'seam', dorm: 0, top: 'ribbon', topCol: '#7a5546', yard: '#7a5546' },
  // Damaschkestraße 4 (L) · 5 st, 23/23 m · block: 1901-1910 · seen 2025: rose plaster, white frames, balconies, red patches of tile between flat roofs
  kx_10: { body: 'stucco', col: '#ecc6b8', base: 'shop', h0: 4.8, st: 3.65, sill: 1, line: '#f2ddd3', cornice: 0.4, roof: '#61655e', balc: [{ every: 4, off: 1, w: 1 }] },
  // 75+76 (L) · 7 st, 26/27 m · block: 1901-1910 · seen 2025: to the west rose plaster over turquoise shop glass, to the corner grey-brown stone with white bands of windows, terraces on top
  k75: { body: 'office', col: '#a99c90', bay: 2.3, st: 3.05, base: 'shop', h0: 4.8, line: '#c6bcb2', cornice: 0.2, roof: GREY, slope: '#a3adb0', slopeSkin: 'seam', dorm: 0, at: ({ x }) => (x < -7186 ? { body: 'punch', col: '#e6c8bd', line: '#efdcd4', bay: 2.6 } : null) },
  // Dahlmannstraße 17 (L) · 8 st, 3/25 m · block: ? · seen 2025: white corner with balconies and rose fields
  kx_11: { body: 'balcony', col: '#ebe8e1', bay: 3, st: 3.1, base: 'shop', h0: 4.6, cornice: 0.2, roof: GREY, slope: '#b3564b', dorm: 0, balc: [{ every: 2, off: 1, kind: 'solid', rail: '#dfc0b7' }] },
  // ── Lehniner Platz to Adenauerplatz ──
  // 157+158 (R) · 6 st, 27/27 m · block: 1901-1910 · seen 2025: grey-beige stucco, round gables, loggias, red tiled storey under a flat roof
  k157: { body: 'stucco', col: '#d3cbba', base: 'shop', h0: 5, st: 4.35, sill: 2, line: '#ddd6c7', cornice: 0.7, levels: [[0.8, 'stucco', '#d3cbba'], [1, 'punch', '#b05648']], roof: '#5d6260', slope: RED, dorm: 0, gables: [{ u: 0.5, w: 7, h: 2.4, shape: 'round' }], balc: [{ every: 4, off: 1, w: 2, to: 2 }] },
  // 159 (R) · 6 st, 25/28 m · block: 1901-1910 · seen 2025: sand-coloured, the richest stucco of the row, a barrel of glass in the roof
  k159: { body: 'stucco', col: '#d6c49b', base: 'shop', h0: 5, st: 3.95, sill: 2, line: '#dfd0ab', cornice: 0.7, slope: '#b05648', roof: '#524337', dorm: 0, top: 'punch', topCol: '#b05648', balc: [{ every: 2, off: 1 }] },
  // 74+74A (L) · 8 st, 22/27 m · block: 1971-1980 · seen 2025: white with three tall bays of blue glass, terraces and solar panels
  k74: { body: 'punch', col: '#e9ebea', bay: 2.7, st: 3.05, base: 'shop', h0: 4.6, cornice: 0.2, roof: '#928f83', slope: '#a3adb1', slopeSkin: 'seam', dorm: 0, top: 'glass', topCol: '#86a9ba', yard: '#e4e3dc', at: ({ x, l }) => (Math.abs(x + 7112) < 2 || Math.abs(x + 7088) < 2 || l < 4 ? { body: 'night', col: '#6f9db3' } : null) },
  // 160 (R) · 6 st, 23/29 m · block: 1901-1910 · seen 2025: white hotel corner, red roof with pointed gables, dark arcades of loggias
  k160: { body: 'stucco', col: '#e8e7e2', base: 'shop', h0: 5, st: 4.5, sill: 2, line: '#f0efeb', cornice: 0.7, slope: '#ad4d3f', roof: '#5c5f62', dorm: 3.2, dormCol: '#e4e3de', top: 'punch', topCol: '#ad4d3f', balc: [{ every: 2, off: 1, from: 1, to: 2 }] },
  // 73 (L) · 7 st, 22/26 m · block: 1971-1980 · seen 2025: white, stepped back towards the corner, brown balconies
  k73: { body: 'balcony', col: '#e6e4de', bay: 3.4, st: 3.2, base: 'shop', h0: 4.6, cornice: 0.25, roof: '#54473d', slope: '#7f6c5c', dorm: 0, top: 'balcony', topCol: '#e6e4de', balc: [{ every: 3, off: 0, w: 2, kind: 'solid', rail: '#b7a390', d: 1.3 }] },
  // Waitzstraße 14 (L) · 6 st, 21/21 m · block: 1971-1980 · seen 2025: grey slab of the 1970s in the side street
  kx_12: { body: 'balcony', col: '#cfd0cc', bay: 3.3, st: 3.1, base: 'shop', h0: 4.8, cornice: 0.2, roof: '#5e605f', balc: [{ every: 2, kind: 'solid', rail: '#dcdcd8' }] },
  // 161+162+163 (R) · 8 storeys · block: 1971-1980 · seen 2025: one house for three numbers: yellow parapets, dark windows, pale blue stair towers, a white shelf over the shops
  k161: { body: 'ribbon', col: '#d9d39f', bay: 3, st: 3.15, base: 'shop', h0: 4, baseCol: '#8b8f93', line: '#e4e4de', cornice: 0.5, roof: '#6c6d6c', slope: '#6c6d6c', slopeSkin: 'bitumen', dorm: 0, top: 'ribbon', topCol: '#d9d39f', yard: '#dcd8b4' },
  // 72 (L) · 5 st, 25/30 m · block: 1971-1980 · seen 2025: white corner, red mansard with a row of glass dormers, dark flat roof
  k72: { body: 'stucco', col: '#ecebe6', base: 'shop', h0: 5, st: 4.9, sill: 1, cornice: 0.45, slope: '#c0503f', roof: '#31353d', dorm: 3, dormCol: '#8f9aa0', top: 'punch', topCol: '#c0503f', balc: [{ every: 5, off: 2, from: 1, to: 2 }] },
  // 71 (L) · 7 st, 24/31 m · block: 1971-1980 · seen 2025: light stone on columns, red mansard, a pyramid of glass on the roof
  k71: { body: 'square', col: '#d0cabd', bay: 2.75, st: 3.7, base: 'arcade', h0: 5.6, line: '#d9d4c9', cornice: 0.4, slope: '#bf4e3d', roof: '#5d6061', dorm: 3.6, dormCol: '#9aa1a3', top: 'punch', topCol: '#bf4e3d' },
  // 70 (L) · 8 st, 29/33 m · block: ? · Handtuchhaus · Helmut Jahn · seen 2025: the towel: seven metres of building, steel and glass, leaning out over the street
  k70: { body: 'night', col: '#aeb6b8', st: 3.55, base: 'lobby', h0: 5, cornice: 0.2, roof: '#5d6060', slope: '#8d9192', slopeSkin: 'seam', dorm: 0, top: 'night', topCol: '#aeb6b8', at: ({ dir, l }) => (dir === 'E' ? { body: 'glass', col: '#d9dddd' } : null) },
  // ── Adenauerplatz to Olivaer Platz ──
  // 165 (R) · 8 st, 26/29 m · block: 1901-1910 · seen 2025: white corner, windows like portholes with round edges, dark bands round the bend, big letters on the roof
  k165: { body: 'square', col: '#e2e5e6', bay: 2.45, st: 3.05, base: 'shop', h0: 4.8, cornice: 0.25, roof: '#5e605f', slope: '#5e605f', slopeSkin: 'bitumen', dorm: 0, top: 'square', topCol: '#e2e5e6', at: ({ dir, l }) => (l < 5 || dir === 'W' ? { body: 'ribbon', col: '#d9dcdd' } : null) },
  // 69 (L) · 6 st, 23/31 m · 1910 · Otto Schnock · seen 2025: rose-beige stucco with garlands, dark red loggias, a steep midnight-blue roof with bands of blue windows, a pointed hood on the corner
  k69: { body: 'stucco', col: '#e4d2be', base: 'shop', h0: 5, st: 4.55, sill: 2, line: '#ece0d1', cornice: 0.8, slope: '#3b414d', slopeSkin: 'pan', roof: '#6a5a4f', dorm: 0, top: 'punch', topCol: '#48505f', yard: '#d8c3a2', balc: [{ every: 6, off: 2, w: 2, rail: '#3a3030' }] },
  // 166 (R) · 8 st, 25/28 m · block: 1901-1910 · seen 2025: white, box bays, two storeys set back
  k166: { body: 'punch', col: '#dfe1df', bay: 2.7, st: 3.25, base: 'shop', h0: 4.8, cornice: 0.25, roof: '#5e605f', slope: '#5e605f', slopeSkin: 'bitumen', dorm: 0, top: 'punch', topCol: '#dfe1df', balc: [{ every: 3, off: 1, kind: 'solid', rail: '#cdd0cf' }] },
  // 167+168 (R) · 7 st, 28/30 m · block: 1901-1910 · seen 2025: white, eight storeys, dark balconies between broad piers, brown planted roof
  k167: { body: 'punch', col: '#e7e6e1', bay: 2.8, st: 3.3, base: 'shop', h0: 4.8, cornice: 0.2, roof: '#513c32', slope: '#513c32', slopeSkin: 'bitumen', dorm: 0, top: 'punch', topCol: '#e7e6e1', yard: '#cfd9df', balc: [{ every: 2, off: 0, kind: 'solid', rail: '#5a5f63' }] },
  // 68 (L) · 6 st, 15/30 m · block: 1901-1910 · seen 2025: stone front of the empire time with a row of half columns; a great slope of green glass where the roof was
  k68: { body: 'blocks', col: '#d9d1bd', base: 'foot', h0: 5.2, st: 4.9, sill: 2, line: '#e2dccb', cornice: 0.8, slope: '#5f9488', slopeSkin: 'lattice', roof: '#5d5141', dorm: 0, top: 'glass', topCol: '#6f9d92' },
  // 169+170 (R) · 6 st, 24/31 m · block: 1901-1910 · seen 2025: white with a double curved gable, long balconies, red roof full of solar panels
  k169: { body: 'stucco', col: '#e9e5db', base: 'shop', h0: 5, st: 4.6, sill: 2, line: '#f0ede5', cornice: 0.7, slope: '#b34b41', roof: '#5d513e', dorm: 0, top: 'punch', topCol: '#b34b41', balc: [{ every: 2, off: 0, w: 1.3 }] },
  // 67 (L) · 8 st, 25/30 m · 1956 · Haus Dorette · Franz-Heinrich Sobotka · modern · seen 2025: bands of two greys, a tower of stone ribs over the entrance that climbs past the roof, terrace on top
  k67: { body: 'ribbon', col: '#cbc5b8', bay: 2.7, st: 2.95, base: 'shop', h0: 4.4, line: '#ddd7ca', cornice: 0.35, roof: '#5d6160', slope: '#5d6160', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#c9c9c1', at: ({ x, dir }) => (dir === 'S' && x > -6794.6 && x < -6789 ? { body: 'ribs', base: 'ribs', col: '#ddd6c6' } : null) },
  // 171+172 (R) · 5 st, 24/30 m · block: 1901-1910 · seen 2025: beige stucco, two square bays, red pyramids on the roof
  k171: { body: 'stucco', col: '#d8cfbd', base: 'shop', h0: 5, st: 4.7, sill: 2, line: '#e2dacb', cornice: 0.7, slope: '#a54a3f', dorm: 3.4, dormCol: '#a54a3f', top: 'stucco', topCol: '#d8cfbd', balc: [{ every: 2, off: 1, from: 1, to: 3 }] },
  // 173+174 (R) · 6 st, 24/28 m · block: 1901-1910 · seen 2025: light stucco, two tall box bays with dark flat tops, red tiles
  k173: { body: 'stucco', col: '#dedad1', base: 'shop', h0: 4.8, st: 3.95, sill: 2, line: '#e8e5de', cornice: 0.6, slope: '#a1463b', roof: '#3b3b3b', dorm: 0, balc: [{ every: 2, off: 0, from: 1, to: 3 }] },
  // 66 (L) · 5 st, 23/32 m · block: 1901-1910 · seen 2025: white-grey, four giant pilasters under a wide triangle, little helmets on the corner bays, red tiles
  k66: { body: 'stucco', col: '#e3e2dd', base: 'shop', h0: 4.8, st: 4.5, sill: 2, line: '#eceae5', cornice: 0.7, slope: '#b2493c', dorm: 0, top: 'punch', topCol: '#b2493c', balc: [{ every: 4, off: 1, from: 1, to: 2 }], at: ({ x, l }) => (Math.abs(x + 6731) < 3 && l > 8 ? { pil: [1, 0.9, 0.42], balc: null } : null) },
  // 175+176 (R) · 6 st, 25/29 m · block: 1901-1910 · seen 2025: pale grey, dark slate, two white curved gables
  k175: { body: 'stucco', col: '#dadcda', base: 'shop', h0: 4.8, st: 4, sill: 2, line: '#e6e7e5', cornice: 0.6, slope: '#4a4e55', roof: '#47494c', dorm: 3, dormCol: '#4a4e55', top: 'stucco', topCol: '#dadcda', balc: [{ every: 2, off: 1, from: 1, to: 3 }] },
  // 64+65 (L) · 7 st, 28/28 m · 1955 · ECO-Haus · Herbert Schiller · modern · OSM #dfd5cb · seen 2025: travertine frames, nine fields of four windows each, green glass, a terrace storey under a wide roof
  k64: { body: 'ribbon', col: '#d8cdb9', bay: 5.66, st: 3.55, base: 'shop', h0: 4.2, line: '#e2d9c8', cornice: 0.4, roof: GREY, slope: '#5e6664', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#d9cdb8', pil: [1, 0.55, 0.4] },
  // 177 (R) · 6 st, 27/28 m · block: 1901-1910 · seen 2025: white-grey, a strip of red tiles, two white stepped gables on the bays
  k177: { body: 'stucco', col: '#dfdfdb', base: 'shop', h0: 5, st: 4.35, sill: 2, line: '#e9e9e6', cornice: 0.6, levels: [[0.8, 'stucco', '#dfdfdb'], [1, 'punch', '#a5483d']], roof: '#4c4f51', slope: '#a5483d', dorm: 0, top: 'punch', topCol: '#a5483d', balc: [{ every: 2, off: 1, from: 1, to: 3 }] },
  // 178 (R) · 7 st, 25/30 m · block: 1901-1910 · Bayer-Haus · seen 2025: long office house: narrow stone fins from the second floor to the roof; in 2025 the roof was being renewed under scaffolding
  k178: { body: 'slot', col: '#b3aa9b', bay: 1.7, st: 3.4, base: 'shop', h0: 5, line: '#c0b8a9', cornice: 0.5, slope: '#b4bcba', slopeSkin: 'seam', dorm: 0 },
  // 63 (L) · 8 st, 28/28 m · block: 1901-1910 · seen 2025: pale stone, small windows in pairs, seven storeys
  k63: { body: 'square', col: '#cfc8ba', bay: 2.05, st: 3.2, base: 'shop', h0: 4.8, line: '#d9d3c7', cornice: 0.25, roof: '#5c5249', slope: '#5c5249', slopeSkin: 'bitumen', dorm: 0 },
  // Giesebrechtstraße 9 (L) · ? st, 25/32 m · block: 1901-1910 · seen 2025: the same stone round the corner, terraces, and a green glass lantern with eight sides on the roof
  kx_13: { body: 'square', col: '#cfc8ba', bay: 2.05, st: 3.2, base: 'shop', h0: 4.8, line: '#d9d3c7', cornice: 0.25, roof: '#867f73', slope: '#5c5249', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#8fb8ae' },
  // 178 (R) · 7 st, 25/27 m · block: 1901-1910 · Bayer-Haus · seen 2025: the same house, eastern half
  k178_2: { body: 'slot', col: '#b3aa9b', bay: 1.7, st: 3.4, base: 'shop', h0: 5, line: '#c0b8a9', cornice: 0.5, slope: '#b4bcba', slopeSkin: 'seam', roof: '#707574', dorm: 0 },
  // 180 (R) · 7 st, 27/29 m · block: 1901-1910 · seen 2025: a front that follows the bend of the square, bands of light panels and dark glass, one tall dark stair window
  k180: { body: 'ribbon', col: '#c5c8c8', bay: 2.5, st: 3.2, base: 'shop', h0: 4.8, line: '#d3d6d6', cornice: 0.3, slope: '#5e6668', slopeSkin: 'bitumen', dorm: 0, at: ({ x }) => (x > -6575 && x < -6571 ? { body: 'night', col: '#5f6d70' } : null) },
  // 62 (L) · 6 st, 27/27 m · block: 1901-1910 · seen 2025: the white palace on Olivaer Platz: a grey onion over the middle, two turrets, half-round gables, fresh red tiles
  k62: { body: 'stucco', col: '#ecebe6', base: 'shop', h0: 5, st: 4.4, sill: 2, line: '#f4f3ef', cornice: 0.8, slope: '#c4503f', roof: '#70746c', dorm: 3.2, dormCol: '#d9d9d5', balc: [{ every: 3, off: 1, from: 1, to: 3 }] },
  // 61 (L) · 6 st, 27/27 m · block: 1901-1910 · seen 2025: beige corner house, loggias, red tiles, a small stone turret, awnings to the square
  k61: { body: 'stucco', col: '#ddcfb6', base: 'shop', h0: 5, st: 4.3, sill: 2, line: '#e6dbc7', cornice: 0.7, slope: '#b95a47', roof: '#5d6260', dorm: 3.4, dormCol: '#8f959a', awn: '#5b6063', balc: [{ every: 4, off: 1, w: 2 }] },
  // ── Olivaer Platz to Schlüterstraße: the great houses of 1900 to 1910 ──
  // 182+183 (R) · 10 st, 37/40 m · block: 1901-1910 · seen 2025: a slab ten storeys high and one house wide: dark glass to the front, rose-grey sides; a low grey filling beside it
  k182: { body: 'night', col: '#5b646b', st: 3.45, bay: 1.7, base: 'lobby', h0: 5, cornice: 0.2, line: '#9b918c', roof: '#2c313d', slope: '#2c313d', slopeSkin: 'bitumen', dorm: 0, yard: '#cdb9ae', at: ({ x, dir }) => (dir === 'W' || dir === 'E' ? { body: 'blind', base: null, col: '#cdb9ae' } : x > -6473 ? { body: 'punch', col: '#c6c9c8', st: 3.2, line: '#c6c9c8', bay: 2.4 } : null) },
  // 59+60 (L) · 6 st, 23/36 m · 1907 · Hans Toebelmann, Henry Gross · seen 2025: the Leibnizstraße side of the house with the dome: warm stone, brown mansard, copper along the ridge
  k59: { body: 'blocks', col: '#ddd0b6', base: 'shop', h0: 5, st: 4.5, sill: 2, line: '#e6dbc5', cornice: 0.8, slope: '#7b4a42', roof: '#666865', dorm: 3, dormCol: '#7b4a42', top: 'blocks', topCol: '#ddd0b6', balc: [{ every: 4, off: 1, to: 2 }] },
  // 184 (R) · 5 st, 18/26 m · block: 1901-1910 · Willibald Kübler · seen 2025: white-grey, a triangle gable with a coat of arms in the red roof, two bays
  k184: { body: 'stucco', col: '#dfdcd3', base: 'shop', h0: 5, st: 4.3, sill: 2, line: '#e9e7e0', cornice: 0.7, slope: '#a84a3e', dorm: 0, top: 'stucco', topCol: '#dfdcd3', balc: [{ every: 2, off: 1, from: 1 }] },
  // 58 (L) · 6 st, 23/30 m · 1908 · Hans Toebelmann, Henry Gross · seen 2025: travertine shops of two storeys, smooth stone above, a bay with a pale green half roof, brown tiles
  k58: { body: 'blocks', col: '#ddd4c0', base: 'hall', h0: 8.6, st: 4.55, baseCol: '#c9bc9f', sill: 1, line: '#e4dccb', cornice: 0.6, slope: '#7d4138', roof: '#666864', dorm: 3, dormCol: '#7d4138', top: 'blocks', topCol: '#ddd4c0', balc: [{ every: 3, off: 1 }] },
  // 57 (L) · 6 st, 26/26 m · 1908 · Hans Toebelmann, Henry Gross · seen 2025: the same group: long balconies, a high brown roof
  k57: { body: 'blocks', col: '#e0d8c6', base: 'hall', h0: 8.6, st: 4.2, baseCol: '#c9bc9f', sill: 1, line: '#e8e1d2', cornice: 0.6, slope: '#7d4138', roof: '#666864', dorm: 3, dormCol: '#7d4138', top: 'blocks', topCol: '#e0d8c6', balc: [{ every: 5, off: 1, w: 3 }] },
  // 185 (R) · 6 st, 24/31 m · 1903 · neo-baroque · seen 2025: pale stucco, a roof of light zinc with many small dormers, a round tower with a grey dome, two arched gables
  k185: { body: 'stucco', col: '#e2e1db', base: 'shop', h0: 5.2, st: 4.65, sill: 2, line: '#ecebe6', cornice: 0.8, slope: '#9ea6ae', slopeSkin: 'seam', roof: '#6c7174', dorm: 2.6, dormCol: '#8f979f', top: 'stucco', topCol: '#e2e1db', balc: [{ every: 3, off: 1, from: 1 }] },
  // 56 (L) · 6 st, 27/29 m · 1908 · Hans Toebelmann, Henry Gross · seen 2025: the eastern corner of the group: a dark round turret and a gable, awnings from the time of the 1940s shops
  k56: { body: 'blocks', col: '#e0d8c6', base: 'hall', h0: 8.6, st: 4.6, baseCol: '#c9bc9f', sill: 1, line: '#e8e1d2', cornice: 0.7, slope: '#7d4138', roof: '#666864', dorm: 3, dormCol: '#7d4138', top: 'blocks', topCol: '#e0d8c6', balc: [{ every: 3, off: 1, from: 1 }] },
  // 186+187 (R) · 6 st, 23/26 m · block: gemischte Baualtersklasse · Julius Schossow · seen 2025: warm white, red roof with white dormers, curved gables, a corner tower with a cage of iron for a dome
  k186: { body: 'stucco', col: '#e0dbce', base: 'shop', h0: 5, st: 4.35, sill: 2, line: '#eae6db', cornice: 0.75, slope: '#b8493c', roof: '#545758', dorm: 3, dormCol: '#e4e1d8', top: 'stucco', topCol: '#e0dbce', balc: [{ every: 3, off: 1 }] },
  // 54+55 (L) · 6 st, 25/29 m · 1905 · seen 2025: sand stucco, blue slate, dormers of curved glass, a modern drum of metal on the old corner
  k54: { body: 'stucco', col: '#e2d8c4', base: 'shop', h0: 5.2, st: 4.35, sill: 2, line: '#ebe3d3', cornice: 0.7, slope: '#40597a', roof: '#686b6c', dorm: 4, dormCol: '#9fb0b8', top: 'stucco', topCol: '#e2d8c4', balc: [{ every: 5, off: 1, w: 3, kind: 'solid', rail: '#d8cdb8', from: 1 }] },
  // 53 (L) · 6 st, 25/29 m · 1905 · Ludwig Engel · seen 2025: narrow and light, balconies one above the other, blue slate with one round dormer
  k53: { body: 'stucco', col: '#e9e2d2', base: 'shop', h0: 5.2, st: 4, sill: 2, line: '#f0ebdf', cornice: 0.7, slope: '#40597a', roof: '#686b6c', dorm: 0, top: 'stucco', topCol: '#e9e2d2', gables: [{ u: 0.5, w: 4, h: 2.4, shape: 'round' }], balc: [{ every: 1 }] },
  // 188+189 (R) · 5 st, 24/29 m · 1906 · Joseph Bering, Helmut von Lülsdorff · neo-baroque · seen 2025: the splendid one: white-grey baroque, pilasters under a shell gable, slate, a dome with a white lantern
  k188: { body: 'stucco', col: '#d9d9d3', base: 'shop', h0: 5.4, st: 4.75, sill: 2, line: '#e6e6e1', cornice: 0.9, slope: '#474d59', roof: '#545758', dorm: 3.4, dormCol: '#5b626e', top: 'stucco', topCol: '#d9d9d3', balc: [{ every: 3, off: 1, from: 1 }], at: ({ l, x }) => (l > 6 && Math.abs(x + 6298) < 3 ? { pil: [1, 0.7, 0.36], balc: null } : null) },
  // ── Schlüterstraße to Knesebeckstraße ──
  // 190+191+192 (R) · 6 st, 23/28 m · 1905 · Hans Finder · neo-baroque · seen 2025: light stucco, steep brown-red roofs like tents over the bays, a green copper dome on the corner tower
  k190: { body: 'stucco', col: '#e2dccb', base: 'shop', h0: 5.2, st: 4.45, sill: 2, line: '#ece7da', cornice: 0.8, slope: '#7f453b', dorm: 3.2, dormCol: '#8ea3ac', top: 'stucco', topCol: '#e2dccb', balc: [{ every: 3, off: 1, from: 1 }] },
  // 51 (L) · 1902-1904 · Ludwig Bosse · seen 2025: on George-Grosz-Platz: smooth plaster since the 1950s, brown tiles, a grey bell of a dome on the corner
  k51: { body: 'stucco', col: '#dfd9cb', base: 'shop', h0: 5.2, st: 4.6, sill: 1, cornice: 0.5, slope: '#7a5148', dorm: 3.4, dormCol: '#7a5148', balc: [{ every: 4, off: 1 }] },
  // 50+50A (L) · 5 st, 16/25 m · 1901 · Heinrich Munk · neo-baroque · seen 2025: cream palace with columns and deep loggias, a round corner tower that lost its hat and grew a garden
  k50: { body: 'stucco', col: '#ebe4d2', base: 'shop', h0: 5.4, st: 5, sill: 2, line: '#f2ecde', cornice: 0.9, roof: '#33353a', slope: '#4d5158', slopeSkin: 'seam', dorm: 0, top: 'stucco', topCol: '#ebe4d2', pil: [3, 0.8, 0.35], balc: [{ every: 3, off: 1 }], awn: '#cfa646', awnIf: k => k % 5 === 2 },
  // 48+49 (L) · 5 st, 24/27 m · 1901 · Heinrich Munk, Hermann Muthesius · neo-baroque · seen 2025: the cream palace next door: giant half columns, two deep bays under heavy gables, blue-grey slate
  k48: { body: 'stucco', col: '#e9dfc8', base: 'hall', h0: 8.4, st: 4.7, baseCol: '#d4c5a4', sill: 2, line: '#f1e9d8', cornice: 1, slope: '#4c5a69', slopeSkin: 'seam', roof: '#525758', dorm: 3, dormCol: '#e4dcc8', top: 'stucco', topCol: '#e9dfc8', bays: [{ u: 0.2, w: 5, d: 1.5, to: 3 }, { u: 0.8, w: 5, d: 1.5, to: 3 }], gables: [{ u: 0.2, w: 6, h: 4.6, shape: 'round' }, { u: 0.8, w: 6, h: 4.6, shape: 'round' }], balc: [{ every: 4, off: 2, w: 1.6 }] },
  // 47 (L) · 7 st, 19/27 m · block: 1901-1910 · OSM #E3DBCF · seen 2025: rose-beige slabs, dark windows set deep in pairs, a slanting copper edge on the roof
  k47: { body: 'square', col: '#e3d8cb', bay: 2.35, st: 3.1, base: 'shop', h0: 4.8, line: '#d3c5b6', cornice: 0.2, roof: '#5b4e46', slope: '#8d5b46', slopeSkin: 'seam', dorm: 0, top: 'square', topCol: '#e3d8cb', yard: '#e3d8cb' },
  // 46 (L) · 7 st, 26/26 m · block: 1901-1910 · OSM #FFFFFF · seen 2025: bands of rose granite round the corner, black glass, a glass storey, and a white disc on top like a hat
  k46: { body: 'ribbon', col: '#d8c6b9', bay: 2.8, st: 3.5, base: 'shop', h0: 5, line: '#e3d5ca', cornice: 0.35, roof: '#5e6262', slope: '#cfd6d8', slopeSkin: 'lattice', dorm: 0, top: 'glass', topCol: '#d4c7bc', balc: [{ every: 1, w: 1.08, d: 0.45, kind: 'solid', h: 0.3, rail: '#e3d5ca', to: 5 }] },
  // Bleibtreustraße 36, Bleibtreustraße 36A (R) · 7 st, 22/22 m · block: gemischte Baualtersklasse · seen 2025: white side house with balconies in waves
  kx_16: { body: 'balcony', col: '#e6e5e0', bay: 3, st: 3, base: 'shop', h0: 4.4, cornice: 0.2, roof: '#343639', balc: [{ every: 2, kind: 'solid', rail: '#ecebe7' }] },
  // 197 (R) · 8 st, 25/26 m · block: gemischte Baualtersklasse · seen 2025: white, tall black slits, a white fin at the corner, dark terraces above
  k197: { body: 'slot', col: '#eaeae5', bay: 2.3, st: 3.35, base: 'shop', h0: 5, cornice: 0.25, roof: '#343639', slope: '#343639', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#b9c1c4' },
  // 45 (L) · 6 st, 21/25 m · block: 1901-1910 · OSM #B1C3B1 · seen 2025: grey-green bands cut by slanting white fins, a storey set back
  k45: { body: 'ribbon', col: '#b4c0b6', bay: 3.1, st: 3.3, base: 'shop', h0: 4.8, line: '#dfe3df', cornice: 0.25, roof: '#5e6564', slope: '#AFB7BB', slopeSkin: 'seam', dorm: 0, top: 'glass', topCol: '#aeb8b8', pil: [3, 0.45, 0.9] },
  // 199 (R) · 6 st, 24/26 m · block: gemischte Baualtersklasse · Leinehaus · seen 2025: brown-grey stone, flat windows, a barrel of zinc for a roof
  k199: { body: 'office', col: '#c4b7a2', bay: 3.4, st: 3.75, base: 'shop', h0: 5, line: '#d0c5b2', cornice: 0.35, roof: '#7a7e81', slope: '#b4bbc2', slopeSkin: 'seam', dorm: 0 },
  // 44 (L) · 7 st, 22/25 m · block: 1901-1910 · OSM #453C36 · seen 2025: narrow and almost black, thin balconies across the whole front
  k44: { body: 'balcony', col: '#5b514a', bay: 3.2, st: 2.95, base: 'shop', h0: 4.6, line: '#6d625a', cornice: 0.2, roof: '#808587', top: 'glass', topCol: '#6b625c', balc: [{ every: 1, w: 1.05, d: 0.7, rail: '#2c2927' }] },
  // 200 (R) · 6 st, 26/26 m · block: gemischte Baualtersklasse · Lucullus-Haus · seen 2025: icy white stucco, ten windows wide, two bays with columns, loggias at both ends, a big plain grey roof
  k200: { body: 'stucco', col: '#dde4ea', base: 'shop', h0: 5, st: 4.2, sill: 2, line: '#eaeff3', cornice: 0.7, roof: '#5c5f61', slope: '#5c5f61', slopeSkin: 'bitumen', dorm: 0, top: 'stucco', topCol: '#dde4ea', balc: [{ every: 3, off: 0, from: 1 }] },
  // 43 (L) · 7 st, 23/26 m · block: 1901-1910 · OSM #D7D7C6 · seen 2025: grey-white, small windows in long rows, a dark storey under the roof
  k43: { body: 'office', col: '#dbdbcf', bay: 1.75, st: 3.55, base: 'shop', h0: 5, line: '#e3e3da', cornice: 0.2, roof: '#4f4849', slope: '#323235', slopeSkin: 'bitumen', dorm: 0, top: 'ribbon', topCol: '#4b4c50' },
  // 201 (R) · 6 st, 26/26 m · block: gemischte Baualtersklasse · seen 2025: a small neoclassical house: white below, a dark studio storey above, a little triangle in the middle
  k201: { body: 'stucco', col: '#e2dfd5', base: 'shop', h0: 5, st: 4.2, sill: 2, line: '#ece9e1', cornice: 0.6, levels: [[0.8, 'stucco', '#e2dfd5'], [1, 'punch', '#595d63']], roof: '#5c5f61', slope: '#595d63', dorm: 0, bays: [{ u: 0.5, w: 5, d: 0.9, to: 2, balcony: {} }], gables: [{ u: 0.5, w: 5.4, h: 2 }] },
  // 202 (R) · 7 st, 23/34 m · block: gemischte Baualtersklasse · seen 2025: long grey slab with bands, a deep row of balconies under the roof, arcades down the side street
  k202: { body: 'ribbon', col: '#a6aaab', bay: 3, st: 3.35, base: 'arcade', h0: 4.8, line: '#c6cacb', cornice: 0.3, roof: '#585b5c', slope: '#585b5c', slopeSkin: 'bitumen', dorm: 0, top: 'ribbon', topCol: '#a6aaab', yard: '#c5b9a6' },
  // 42 (L) · 6 st, 23/23 m · block: 1901-1910 · OSM #FFFFFF · seen 2025: rose-white, short dark windows that jump from floor to floor, green-grey roof
  k42: { body: 'ribbon', col: '#ebe0d9', bay: 4.7, st: 3.6, base: 'shop', h0: 4.8, line: '#f0e8e2', cornice: 0.2, slope: '#666e5c', slopeSkin: 'bitumen', dorm: 0 },
  // 40+41 (L) · 7 st, 29/30 m · block: 1901-1910 · seen 2025: white frames round a grid of blue-black glass, seven storeys, white fins at the corner
  k40: { body: 'grid', col: '#e6e6e2', bay: 2.9, st: 3.45, base: 'shop', h0: 4, line: '#eeeeea', cornice: 0.25, roof: '#8b8b82', slope: '#8b8b82', slopeSkin: 'bitumen', dorm: 0, top: 'grid', topCol: '#e6e6e2' },
  // 203+204+205 (R) · 7 st, 26/30 m · block: bis 1900 · seen 2025: six long grey bands, dark windows, a white blade at the corner
  k203: { body: 'ribbon', col: '#adb1b2', bay: 3.1, st: 3.5, base: 'shop', h0: 5, line: '#c9cdcd', cornice: 0.25, roof: '#5d605f', slope: '#5d605f', slopeSkin: 'bitumen', dorm: 0, top: 'ribbon', topCol: '#adb1b2', balc: [{ every: 1, w: 1.08, d: 0.4, kind: 'solid', h: 0.25, rail: '#c9cdcd' }] },
  // ── Knesebeckstraße to Fasanenstraße ──
  // 38+39 (L) · 8 st, 31/32 m · block: 1901-1910 · seen 2025: sand-coloured stone, tall windows in pairs, an oval crown of glass over the round corner
  k38: { body: 'punch', col: '#dcd3c0', bay: 2.1, st: 3.55, base: 'shop', h0: 5, line: '#e4dccc', cornice: 0.35, roof: '#5c5b32', slope: '#a49a89', slopeSkin: 'seam', dorm: 0, top: 'grid', topCol: '#dcd3c0' },
  // 37 (L) · 6 st, 22/22 m · 1904 · Kurt Berndt · seen 2025: Art Nouveau in lilac-white: two bays down to the pavement, carved piers, balconies between them, red tiles
  k37: { body: 'stucco', col: '#e6e3ea', base: 'shop', h0: 5, st: 4.2, sill: 2, line: '#f0eef2', cornice: 0.7, roof: '#7f3b31', pil: [2, 0.5, 0.26], balc: [{ every: 2, off: 0, from: 1 }] },
  // 36 (L) · 6 st, 24/27 m · block: 1901-1910 · seen 2025: broad white house, two bay towers with grey pyramid helmets, round balconies, red tiles
  k36: { body: 'stucco', col: '#ebe8e1', base: 'shop', h0: 5, st: 4.7, sill: 1, line: '#f3f1ec', cornice: 0.6, slope: '#b04a3d', roof: '#61655e', dorm: 3, dormCol: '#b04a3d', balc: [{ every: 2, off: 1, kind: 'solid', rail: '#efece6' }] },
  // 35 (L) · 5 st, 24/27 m · block: 1901-1910 · seen 2025: white stucco wing, a bay of red brick with stone frames in the middle, brick again to the right, flat grey eaves
  k35: { body: 'stucco', col: '#e6dccd', base: 'shop', h0: 5, st: 4.6, sill: 2, line: '#eee6da', cornice: 0.55, roof: '#596060', slope: '#596060', slopeSkin: 'bitumen', dorm: 0, top: 'stucco', topCol: '#e6dccd', balc: [{ every: 3, off: 1 }], at: ({ x }) => (Math.abs(x + 5776) < 4 ? { body: 'brickold', col: '#c08a78', line: '#e6dccd', balc: null } : x > -5771 ? { col: '#cf9f8b' } : null) },
  // 210 (R) · 7 st, 28/30 m · block: bis 1900 · seen 2025: dark glass from side to side, narrow balconies with slabs of pale blue marble in the middle
  k210: { body: 'grid', col: '#8f979b', bay: 2.7, st: 3.75, base: 'shop', h0: 5, line: '#d3dade', cornice: 0.25, roof: '#513c2e', slope: '#d3dade', slopeSkin: 'seam', dorm: 0, top: 'glass', topCol: '#c9d0d3', balc: [{ every: 6, off: 2, w: 3, d: 0.8, kind: 'solid', rail: '#d5dde3', h: 0.9 }] },
  // 34 (L) · 7 st, 18/28 m · block: 1901-1910 · seen 2025: slate-grey panels, square windows, seven storeys, planted roof
  k34: { body: 'grid', col: '#6d757a', bay: 3.4, st: 3.35, base: 'lobby', h0: 5, line: '#7b8489', cornice: 0.2, roof: '#525132', slope: '#6d757a', slopeSkin: 'seam', dorm: 0, top: 'grid', topCol: '#6d757a' },
  // 33 (L) · 7 st, 26/26 m · 1954 · Paul Schwebes · modern · seen 2025: white stripes and black stripes swinging round the corner, a thin shelf over the shops, a dark attic
  k33: { body: 'keys', col: '#eceeec', bay: 2.3, st: 3.3, base: 'shop', h0: 5, line: '#f2f3f1', levels: [[0.86, 'keys', '#eceeec'], [1, 'ribbon', '#cdbfae']], cornice: 0.3, belt: 0.9, roof: '#31353d', slope: '#31353d', slopeSkin: 'bitumen', dorm: 0 },
  // 211 (R) · 5 st, 24/24 m · block: bis 1900 · Maison de France · new_objectivity · OSM #e4e1d8 · seen 2025: the French house: smooth white plaster, plain double windows, a roof edge like a lid, shell limestone below
  k211: { body: 'punch', col: '#efede6', bay: 3.7, st: 4.7, base: 'shop', h0: 5.2, baseCol: '#c9c0ab', line: '#f2f0ea', sill: 0, cornice: 1, belt: 0.9, roof: '#6b6e69', slope: '#6b6e69', slopeSkin: 'bitumen', dorm: 0 },
  // 212 (R) · 6 st, 26/27 m · block: bis 1900 · seen 2025: plain today, grey-beige, balconies to the little square
  k212: { body: 'stucco', col: '#dbd5c8', base: 'shop', h0: 5, st: 4.25, sill: 1, cornice: 0.5, roof: '#595d5c', slope: '#5a5f64', dorm: 3, dormCol: '#5a5f64', balc: [{ every: 3, off: 1 }], awn: '#e7e3da', awnIf: k => k < 3 },
  // 213 (R) · 6 st, 23/28 m · block: bis 1900 · seen 2025: white-grey baroque that turns the corner with a half-round bay, giant columns on the upper floors, a portico, slate with round dormers
  k213: { body: 'stucco', col: '#e0ddd1', base: 'shop', h0: 5.2, st: 4.55, sill: 2, line: '#eae7dd', cornice: 0.9, slope: '#4f555c', roof: '#5c6060', dorm: 2.7, dormCol: '#6d747b', top: 'punch', topCol: '#4f555c', pil: [2, 0.6, 0.28], balc: [{ every: 4, off: 1, from: 1, to: 2 }] },
  // 30 (L) · 8 st, 23/27 m · block: bis 1900 · seen 2025: lilac-grey stucco with two flat bays and garlands, metal roof
  k30: { body: 'stucco', col: '#dcdde2', base: 'shop', h0: 5, st: 4.6, sill: 2, line: '#e9e9ed', cornice: 0.7, slope: '#8f979d', slopeSkin: 'seam', roof: '#7a7569', dorm: 3, dormCol: '#8f979d', top: 'punch', topCol: '#8f979d', bays: [{ u: 0.3, w: 3.4, d: 0.8, to: 3 }], balc: [{ every: 2, off: 0, from: 1 }] },
  // 214 (R) · 6 st, 24/26 m · block: bis 1900 · seen 2025: grey-beige, two bays with balconies, a dark mansard with a dormer at every window
  k214: { body: 'stucco', col: '#ddd7c9', base: 'shop', h0: 5, st: 4.65, sill: 2, line: '#e7e2d6', cornice: 0.7, slope: '#4a4f57', roof: '#585c5c', dorm: 2.4, dormCol: '#6d757c', top: 'stucco', topCol: '#ddd7c9', balc: [{ every: 2, off: 1, from: 1 }] },
  // 29 (L) · 5 st, 25/26 m · 1897 · Ferdinand Döbler · neo-baroque · seen 2025: the best kept front on this side: white baroque, two bays, a great gable in three waves with a mask in it, slate
  k29: { body: 'stucco', col: '#edeae2', base: 'shop', h0: 8, st: 4.4, sill: 2, line: '#f5f3ee', cornice: 0.9, slope: '#454b55', roof: '#5b5e60', dorm: 3, dormCol: '#565d68', top: 'stucco', topCol: '#edeae2', balc: [{ every: 2, off: 1 }] },
  // 215 (R) · 6 st, 24/26 m · block: bis 1900 · seen 2025: flat front in warm grey, a curved gable, slate
  k215: { body: 'stucco', col: '#d9d3c5', base: 'shop', h0: 5, st: 4.75, sill: 2, line: '#e4dfd3', cornice: 0.7, slope: '#4a4f57', roof: '#585c5c', dorm: 3, dormCol: '#6d757c', bays: [{ u: 0.5, w: 4.4, d: 0.9, to: 3, balcony: {} }], gables: [{ u: 0.5, w: 5.4, h: 3.6, shape: 'round' }], balc: [{ every: 5, off: 0 }, { every: 5, off: 4 }] },
  // 28 (L) · 7 st, 22/28 m · block: bis 1900 · seen 2025: clean white, balconies between two bays, a tall roof of pale blue-grey zinc with two rows of windows
  k28: { body: 'stucco', col: '#eceae3', base: 'shop', h0: 5, st: 4.3, sill: 1, line: '#f4f2ed', cornice: 0.6, slope: '#a5b9c4', slopeSkin: 'seam', roof: '#6d7a81', dorm: 3, dormCol: '#a5b9c4', top: 'punch', topCol: '#a5b9c4', balc: [{ every: 2, off: 1 }] },
  // 216 (R) · 6 st, 23/26 m · block: bis 1900 · seen 2025: corner in rich grey stucco, three waves of gables along the slate roof, bays with giants under them
  k216: { body: 'stucco', col: '#d8d4c8', base: 'shop', h0: 5, st: 4.5, sill: 2, line: '#e4e0d6', cornice: 0.8, slope: '#4a4f57', roof: '#54585a', dorm: 2.6, dormCol: '#8d969c', top: 'stucco', topCol: '#d8d4c8', bays: [{ u: 0.22, w: 4.4, d: 1, to: 3, balcony: {} }, { u: 0.72, w: 4.4, d: 1, to: 3, balcony: {} }], gables: [{ u: 0.22, w: 6, h: 3.4, shape: 'round' }, { u: 0.72, w: 6, h: 3.4, shape: 'round' }], balc: [{ every: 6, off: 3 }] },
  // ── Fasanenstraße to Joachimsthaler Straße ──
  // 27 (L) · 12 st, 27/27 m · block: bis 1900 · Hotel Bristol Berlin · seen 2025: the hotel of the 1950s: cream plaster in one long curve, brown square windows close together, a dark roof garden, green awnings over the terrace
  k27: { body: 'square', col: '#e4dcc9', bay: 2.35, st: 3.2, base: 'shop', h0: 4.8, line: '#ece5d6', cornice: 0.35, roof: '#32353a', awn: '#8d9f7c' },
  // 217 (R) · 6 st, 22/31 m · block: bis 1900 · seen 2025: corner like a castle: steep brown-red roof, a gable with beams over the cut corner, small towers beside it, arches of loggias
  k217: { body: 'stucco', col: '#d6cab0', base: 'shop', h0: 5.2, st: 4.45, sill: 2, line: '#e0d6c0', cornice: 0.7, slope: '#8c4438', roof: '#5b5e5d', dorm: 3.2, dormCol: '#8c4438', top: 'punch', topCol: '#8c4438', balc: [{ every: 3, off: 1, from: 1 }] },
  // 218 (R) · 6 st, 27/27 m · block: bis 1900 · seen 2025: half of a pair: grey-beige, round-arched loggias, a bay, dark mansard
  k218: { body: 'stucco', col: '#d3cbbb', base: 'foot', h0: 5.4, st: 4.35, sill: 2, line: '#ded7c9', cornice: 0.7, slope: '#464b54', roof: '#585c5c', dorm: 2.8, dormCol: '#464b54', levels: [[0.82, 'stucco', '#d3cbbb'], [1, 'punch', '#4c515a']], top: 'stucco', topCol: '#d3cbbb', balc: [{ every: 2, off: 1, from: 0, to: 3 }] },
  // 219 (R) · 6 st, 28/28 m · block: bis 1900 · seen 2025: the other half, smoother: high shop windows, reliefs on the bay, a small gable
  k219: { body: 'stucco', col: '#dcd6c8', base: 'hall', h0: 8.6, st: 4.4, sill: 1, line: '#e5e0d4', cornice: 0.7, slope: '#464b54', roof: '#585c5c', dorm: 2.8, dormCol: '#464b54', levels: [[0.78, 'stucco', '#dcd6c8'], [1, 'punch', '#4c515a']], top: 'stucco', topCol: '#dcd6c8', balc: [{ every: 2, off: 0, from: 0, to: 2 }] },
  // 26A (L) · 6 st, 28/28 m · block: ? · seen 2025: white corner house, arches on the first floor, stacked balconies, a black mansard with grey awnings on the dormers
  k26a: { body: 'stucco', col: '#efece5', base: 'shop', h0: 5, st: 4.6, sill: 1, line: '#f5f3ee', cornice: 0.6, levels: [[0.78, 'stucco', '#efece5'], [1, 'punch', '#464b52']], roof: '#515558', balc: [{ every: 4, off: 1, from: 1, to: 2 }] },
  // 220 (R) · 6 st, 27/28 m · block: bis 1900 · seen 2025: smooth white, small plain windows, a glass bay round the corner under a silver ball of triangles
  k220: { body: 'punch', col: '#e8e8e3', bay: 2.9, st: 4.4, base: 'shop', h0: 5, line: '#eeeeea', cornice: 0.4, roof: '#52575f', slope: '#7c8490', slopeSkin: 'seam', dorm: 0, top: 'punch', topCol: '#e8e8e3', at: ({ l, x }) => (l < 6 && x > -5424 ? { body: 'night', col: '#b9c0c4' } : null) },
  // 26 (L) · 7 st, 24/28 m · 1913 · Haus Wien · Nentwich & Simon · neoclassicism · seen 2025: a temple for the cinema of 1913: giant Ionic columns under a triangle of stone, orange tiles round a red court, a white house squeezed in beside it
  k26: { body: 'blocks', col: '#c6bda9', base: 'foot', h0: 5.4, st: 6, bay: 4, sill: 0, line: '#d0c8b5', cornice: 0.7, slope: '#cc7a52', roof: '#c2704c', roofSkin: 'pan', dorm: 0, top: 'blind', topCol: '#c6bda9', at: ({ x }) => (x > -5432.6 ? { body: 'punch', col: '#e9e8e4', line: '#efeeea', bay: 2.6, st: 3.7, top: 'punch', topCol: '#e9e8e4' } : null) },
  // 25 (L) · 7 st, 28/33 m · block: ? · Alfred Messel, Paul Baumgarten · seen 2025: grey sandstone of 1892, bays with stone gables, and on top two storeys of glass with white masts from the 1950s
  k25: { body: 'blocks', col: '#c3bcae', base: 'foot', h0: 5, st: 4.1, sill: 2, line: '#cfc9bc', cornice: 0.7, roof: '#5d6262', slope: '#5d6262', slopeSkin: 'bitumen', dorm: 0, top: 'grid', topCol: '#e2e4e2', balc: [{ every: 2, off: 1, rail: '#c3bcae', kind: 'solid' }] },
  // 224 (R) · 6 st, 22/24 m · block: gemischte Baualtersklasse · bauhaus · seen 2025: cream plaster of 1950, windows in calm rows, a balcony that runs round the corner over the shops, a turquoise awning
  k224: { body: 'office', col: '#efe9da', bay: 3.4, st: 3.55, base: 'shop', h0: 4.6, line: '#f4f0e6', cornice: 0.3, belt: 1.2, roof: '#5c605d', slope: '#5c605d', slopeSkin: 'bitumen', dorm: 0, awn: '#3f8f8a', awnIf: k => k < 2 },
  // 24 (L) · 8 st, 22/33 m · block: ? · Lindner Hotel Berlin Am Ku'damm · seen 2025: travertine grid of 1960, dark panes and dark panels, a glass storey on top
  k24: { body: 'grid', col: '#d6cebd', bay: 2.55, st: 3.5, base: 'shop', h0: 4.8, line: '#ded7c8', cornice: 0.25, roof: '#666a6c', slope: '#666a6c', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#b9c2c4' },
  // 225+226 (R) · 5 st, 25/25 m · block: gemischte Baualtersklasse · seen 2025: one smooth white front with a slight bend, travertine round two floors of shops, a black flat roof
  k225: { body: 'punch', col: '#eceeed', bay: 3.05, st: 4.4, base: 'shop', h0: 5, baseCol: '#cbbf9f', levels: [[0.2, 'wide', '#cbbf9f'], [1, 'punch', '#eceeed']], line: '#e4e2da', sill: 1, cornice: 0.3, roof: '#28282c', slope: '#28282c', slopeSkin: 'bitumen', dorm: 0, yard: '#e6e2d6' },
  // 21+22+23 (L) · ? st, 28/34 m · block: ? · Kranzler Eck Berlin · seen 2025: the lower glass of the wedge, a passage under a glass sail, an office house of steel behind
  k21: { body: 'glass', col: '#8fb0b0', bay: 1.6, st: 3.55, base: 'lobby', h0: 4.8, line: '#9fb4b4', cornice: 0.15, belt: 0.1, roof: '#5b4235', slope: '#8fb3af', slopeSkin: 'lattice', dorm: 0, top: 'glass', topCol: '#8fb0b0', yard: '#8fb0b0', skin: 'glass' },
  // 21+22 (L) · 17 st, 29/61 m · block: ? · Kranzler Eck Berlin · seen 2025: the wedge itself: sixteen storeys of green glass, sharp as a ship
  k21_2: { body: 'glass', col: '#8db2b1', bay: 1.6, st: 3.5, base: 'lobby', h0: 4.8, line: '#9fb4b4', cornice: 0.15, belt: 0.1, roof: '#6c6f71', slope: '#8fb3af', slopeSkin: 'lattice', dorm: 0, top: 'glass', topCol: '#8db2b1', yard: '#8db2b1', skin: 'glass' },
  // 19+20 (L) · 2 st, 10/16 m · block: ? · seen 2025: two low storeys in travertine and white, glass above glass, red and white awnings, a lawn of green triangles on the roof
  k19: { body: 'grid', col: '#e6dfcf', bay: 3.6, st: 4.4, base: 'shop', h0: 4.6, line: '#efeae0', cornice: 0.8, belt: 1.1, roof: '#796e5c', slope: '#5d6262', slopeSkin: 'bitumen', dorm: 0, top: 'glass', topCol: '#d8d2c4', yard: '#e6dfcf' },
  // ── Joachimsthaler Straße to Breitscheidplatz ──
  // 227+228 (R) · ? st, 23/42 m · block: bis 1900 · seen 2025: bronze-black fins round the bend, two storeys of shops, a terrace, the top steps back three times
  k227: { body: 'fins', col: '#776c63', st: 3.9, base: 'lobby', h0: 5.2, baseCol: '#4a443f', line: '#6b625a', cornice: 0.5, roof: '#6a5d54', slope: '#7d7a76', slopeSkin: 'seam', dorm: 0, skin: 'fins', top: 'fins', topCol: '#776c63' },
  // 227+228 (R) · 12 st, 48/50 m · block: bis 1900 · seen 2025: the tower of the same house, blank to the east
  k227_2: { body: 'fins', col: '#776c63', st: 3.9, base: 'lobby', h0: 5.2, baseCol: '#4a443f', line: '#6b625a', cornice: 0.5, roof: '#323031', slope: '#7d7a76', slopeSkin: 'seam', dorm: 0, skin: 'fins', blank: 'E', top: 'fins', topCol: '#776c63', yard: '#dadcdc' },
  // 17 (L) · 5 st, 22/22 m · block: bis 1900 · Hotel Boulevard Berlin · seen 2025: white hotel, round corner, brown stone round two floors of shops, flat beige roof
  k17: { body: 'punch', col: '#edece7', bay: 2.9, st: 4.1, base: 'shop', h0: 5, baseCol: '#8b7160', levels: [[0.2, 'wide', '#9a806c'], [1, 'punch', '#edece7']], line: '#f2f1ed', sill: 1, cornice: 0.5, roof: '#766f63', yard: '#e4dccb' },
  // 16 (L) · 7 st, 26/28 m · block: bis 1900 · seen 2025: narrow, grey bands, terraces set back, a small steel dome
  k16: { body: 'ribbon', col: '#aeb1ae', bay: 2.4, st: 3.35, base: 'shop', h0: 5, line: '#bcc0bd', cornice: 0.3, roof: '#7a776f', slope: '#7a776f', slopeSkin: 'bitumen', dorm: 0, top: 'ribbon', topCol: '#c9cac5' },
  // 15 (L) · 5 st, 21/26 m · 1889 · neo-baroque · seen 2025: the oldest front here, 1889: honey-coloured, a rusticated base, giant Ionic columns in the middle, iron balconies, dark slate
  k15: { body: 'blocks', col: '#dcb67c', base: 'vault', h0: 5.6, st: 4.1, baseCol: '#cfa86f', sill: 2, line: '#e6c794', cornice: 0.95, slope: '#474d57', roof: '#484b4f', dorm: 3.2, dormCol: '#5b626c', top: 'blocks', topCol: '#dcb67c', balc: [{ every: 3, off: 0 }] },
  // 231 (R) · 7 st, 23/23 m · block: bis 1900 · Galeria · seen 2025: department store of pale stone with five tall bays of slanting glass, a glass roof on steel arms above
  k231: { body: 'blind', col: '#d8d2c6', st: 5.4, base: 'shop', h0: 5.2, line: '#c9c3b7', cornice: 0.3, roof: '#3f4142', yard: '#d5d5d1', at: ({ l }) => (l > 7.4 && l < 10 ? { body: 'glass', col: '#8fa6aa', bay: 1.5, st: 4.4 } : null) },
  // 14 (L) · 7 st, 32/34 m · block: bis 1900 · seen 2025: new since 2021: warm white stone, a strict grid of tall windows, two storeys set back above a rusty planted roof
  k14: { body: 'square', col: '#e6ddcc', bay: 2.35, st: 3.75, base: 'shop', h0: 5.6, line: '#ece5d7', cornice: 0.35, roof: '#5b3b30', slope: '#5b3b30', slopeSkin: 'bitumen', dorm: 0, top: 'square', topCol: '#e6ddcc', yard: '#e2dacb', skin: 'square', at: ({ x, front }) => (front && x > -5150 ? { body: 'grid', col: '#8c8b86', line: '#a3a29c', bay: 3 } : null) },
  // 234 (R) · 5 st, 22/28 m · block: bis 1900 · seen 2025: dark sandstone, a bay with an open arbour in the middle, a steep roof of green glazed tiles
  k234: { body: 'blocks', col: '#b9a78b', base: 'shop', h0: 5.6, st: 4.3, sill: 2, line: '#c5b59b', cornice: 0.8, slope: '#4c6b4e', roof: '#5d605f', dorm: 3.4, dormCol: '#4c6b4e', top: 'blocks', topCol: '#b9a78b' },
  // 12 (L) · 7 st, 25/32 m · block: bis 1900 · seen 2025: its dark neighbour: black metal and deep glass behind a thin stone frame
  k12: { body: 'grid', col: '#8c8b86', bay: 3.2, st: 3.95, base: 'shop', h0: 5.6, line: '#a3a29c', cornice: 0.35, roof: '#5b5138', slope: '#5b5138', slopeSkin: 'bitumen', dorm: 0, top: 'square', topCol: '#d8d0c0', yard: '#d8d0c0', skin: 'square' },
  // Kurfürstendamm 12 to 14, eastern part · 2021 · seen 2025: the pale third of the group, towards the church square: broad openings in light stone, terraces with green edges
  k11: { body: 'grid', col: '#e4dccb', bay: 3.9, st: 3.9, base: 'arcade', h0: 5.6, line: '#ece5d7', cornice: 0.3, roof: '#545b41', slope: '#5b5c5a', slopeSkin: 'bitumen', dorm: 0, top: 'grid', topCol: '#e4dccb', yard: '#e4dccb', skin: 'grid' },
  // 235 (R) · 2 st, 27/29 m · block: bis 1900 · seen 2025: an arch of glass between white piers, bottle-green metal, green roof tiles
  k235: { body: 'grid', col: '#6c8570', bay: 4.2, st: 4.1, base: 'shop', h0: 6, line: '#e3e4de', baseCol: '#e3e4de', cornice: 0.4, roof: '#5c3f36', slope: '#4c6b4e', dorm: 0, pil: [2, 1.1, 0.6] },
  // 236 (R) · 6 st, 24/32 m · block: bis 1900 · Marmorhaus · Hugo Pál · seen 2025: white Silesian marble, a bay without a single window, pilasters, a roof that is all glass
  k236: { body: 'blocks', col: '#e2e1dc', base: 'shop', h0: 5.6, st: 4.2, sill: 1, line: '#eceae6', cornice: 0.8, slope: '#4d7480', slopeSkin: 'lattice', roof: '#5d605f', dorm: 0, at: ({ x, dir, l }) => (dir === 'N' && Math.abs(x + 5067) < 2 && l > 7 ? { body: 'blind' } : null) },
  // 237 (R) · 6 st, 24/33 m · block: bis 1900 · seen 2025: shell limestone in one round sweep: arches of two storeys, three rows of windows above, a drum of glass with a grey lid
  k237: { body: 'dense', col: '#c2b79f', bay: 1.75, st: 3.6, base: 'arcs', h0: 12.4, line: '#cdc3ad', cornice: 0.8, belt: 0.45, slope: '#5a6069', slopeSkin: 'seam', roof: '#706156', dorm: 0, top: 'dense', topCol: '#c2b79f', yard: '#e6e6e2' },
  // ── Breitscheidplatz ──
  // Breitscheidplatz None (L) · 5 st, 5/21 m · 1961 · Neue Kaiser-Wilhelm-Gedächtniskirche · Egon Eiermann · OSM #D0D1D6 · seen 2025: the low hall beside the octagon: a honeycomb of concrete and coloured glass, dark flat roof
  kx_17: { body: 'comb', col: '#8b9092', cornice: 0.35, line: '#6f7476', roof: '#33353a' },
  // Tauentzienstraße 13 (R) · 6 st, 27/27 m · 1955 · seen 2025: a white quarter circle of 1955: thin floors, glass between them, a black band under the roof
  kx_21: { body: 'ribbon', col: '#e6e9e9', bay: 4.4, st: 4.3, base: 'lobby', h0: 5.2, line: '#f0f2f2', levels: [[0.84, 'ribbon', '#e6e9e9'], [1, 'blind', '#26282b']], cornice: 0.3, belt: 1.4, roof: '#494b4d', slope: '#494b4d', slopeSkin: 'bitumen', dorm: 0, balc: [{ every: 1, w: 1.1, d: 0.5, kind: 'solid', h: 0.3, rail: '#f0f2f2', to: 3 }] },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. Near the memorial on Breitscheidplatz only what the house is. */
export const SIGHTS = {
  k19: ['Café Kranzler', 34, 'A red and white hat on a corner since 1958. West Berlin met underneath.'], k21_2: ['Neues Kranzler Eck', 34, 'Helmut Jahn’s wedge of glass, between two houses of the fifties.'], k227: ['Ku’damm-Eck', 34, 'The round front on Joachimsthaler Platz, from 2001.'],
  k15: ['Kurfürstendamm 15', 18, 'Built in 1889. The oldest face on this stretch.'], k26: ['Haus Wien', 18, 'A temple. The gods were on the screen.'], k25: ['Hotel Zoo', 16, 'The front is from 1892, the two glass floors on top are from the fifties.'], k27: ['Hotel Bristol', 34, 'Older taxi drivers still say Kempinski.'],
  k225: ['Astor Film Lounge', 20, 'A cinema you enter through a snail shell of travertine.'], k217: ['Kurfürstendamm 217', 20, 'Beams in the gable, as if a castle had moved into town.'], k213: ['Kurfürstendamm 213', 20], k211: ['Maison de France', 26, 'White, calm and French since 1950.'], k33: ['Haus Königstadt', 24, 'Black and white stripes that take the corner without braking.'],
  k36: ['Kurfürstendamm 36', 16], k50: ['Kurfürstendamm 50', 22, 'The round tower lost its hat. Now it has a garden.'], k48: ['Kurfürstendamm 48', 18], k188: ['Kurfürstendamm 188', 26, 'The dome was built again in the 1980s. You can see it from three corners.'], k185: ['Kurfürstendamm 185', 22],
  k62: ['Kurfürstendamm 62', 30, 'An onion in the middle and a pepper pot on either side.'], k64: ['ECO-Haus', 26, 'In 1955 about a thousand people made clothes here.'], k67: ['Dorette-Haus', 24, 'Named after a dress.'], k69: ['Kurfürstendamm 69', 26], k70: ['Handtuchhaus', 18, 'Helmut Jahn got a plot as wide as a towel, and leaned out.'],
  k156: ['Universum am Lehniner Platz', 34, 'Part of Erich Mendelsohn’s block of the late 1920s.'], k115b: ['Kurfürstendamm 115', 20, 'Hinrich Baller does not like straight balconies.'], k106: ['VW-Porsche-Haus', 24, 'A house of 1906, made over for a car dealer in 1956.'], k123: ['Kurfürstendamm 123', 24, 'August Aschinger had it built in 1903. His garden restaurant lay in front.'],
  k236: ['Marmorhaus', 18, 'A cinema from 1913 until 2001, in white Silesian marble.'], k237: ['Haus Kaisereck', 26, 'By Johann Emil Schaudt, who also designed the KaDeWe.'], k234: ['Hofkonditorei Schilling', 16, 'A coffee house from 1902 until 1993.'], kx_21: ['Ehemaliges DEFAKA', 26, 'A department store of 1955 by Paul Schwebes.'],
};
