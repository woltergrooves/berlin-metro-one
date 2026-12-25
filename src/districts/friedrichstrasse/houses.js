// Berlin Life — friedrichstrasse/houses: how every house of Friedrichstraße looks, from Oranienburger Tor to Mehringplatz. The line above a house says what is known for certain (survey, monument office) and what was seen on the official oblique aerial view of 2025 (only looked at). How to describe a house: docs/STREETS.md. Own styles: marks.js.
const RED = '#a8503f', SLATE = '#4a4f57', ZINC = '#a3a9ab', GRAVEL = '#8c8b80', PLANT = '#79805a', BIT = '#8b8c88';
const old = (col, o) => ({ body: 'stucco', col, base: 'shop', h0: 4.6, sill: 2, slope: RED, roof: BIT, ...o }), flat = (col, o) => ({ body: 'punch', col, base: 'shop', h0: 4.2, cornice: 0.15, belt: 0.08, roof: GRAVEL, slope: ZINC, slopeSkin: 'seam', ...o });

export const LOOK = {
  // ── Oranienburger Tor to Johannisstraße ──
  // 115 (L) · 5 storeys, 21/23 m · before 1900 · seen 2025: grey-white stucco, strip of red mansard over the eaves, grey roof
  f115: old('#dbd9d2', { st: 4.1, bay: 2.6, slope: '#b0503f', roof: '#8e9190' }),
  // 114A (L) · 5 storeys, 21/24 m · before 1900 · seen 2025: cream-white, red tiles, 5 axes, large shop windows
  f114a: old('#e8e0cd', { st: 4.1, bay: 2.5, base: 'shop', slope: '#b4523f' }),
  // 120 (R) · 5 storeys, 24/28 m · before 1900 · seen 2025: white-cream, loggias on the left, bay with arched windows on the right, black shop foot, dark mansard with dormers
  f120: old('#e9e4d6', { st: 4.7, bay: 2.9, base: 'shop', baseCol: '#4a4846', slope: SLATE, dorm: 3.2, dormCol: '#6a6f74', bays: [{ u: 0.5, w: 3, d: 0.7, from: 1, to: 4, style: 'round' }], balc: [{ every: 3, off: 1, d: 1, from: 1, to: 3 }] }),
  // 114 (L, corner of Linienstraße) · 5 storeys, 21/24 m · before 1900 · seen 2025: cream-yellow, corner cut off, 9 axes, yellow shop frames, brown-red tiles
  f114: old('#e6dcb6', { st: 4.1, bay: 2.3, base: 'shop', baseCol: '#d7b85c', slope: '#886a61', line: '#efe7cb' }),
  // 121 (R) · 29 m · seen 2025: bronze glass front of 6 storeys, blue strip in the middle, orange band over the shop, red mansard above with a round hood
  f121: { body: 'night', col: '#6a594a', base: 'lobby', h0: 5, baseCol: '#5a4c40', cornice: 0.12, belt: 0.1, st: 3.7, levels: [[0.8, 'night', '#6a594a'], [1, 'punch', '#8d4338']], gables: [{ u: 0.5, w: 4.4, h: 2.8, shape: 'round', style: null, col: '#8b989a', roof: '#8b989a', deep: 5 }], roof: BIT, yard: '#d8d4c8', line: '#7a6858' },
  // 122/123 (R) · 5 storeys and one set back, 22/27 m · before 1900 · seen 2025: white, two bays of two axes with a balcony on top, 6 axes between them, long balcony with plants, blue awnings, dark red storey set back, planted roof
  f122: old('#ebeae6', { st: 3.9, bay: 2.4, base: 'shop', baseCol: '#5b5f66', awn: '#3f5f95', top: 'punch', topCol: '#7e3f39', roof: PLANT, slope: '#7e3f39', balc: [{ every: 1, off: 2, d: 0.9, from: 0, to: 0 }] }),
  // 124 (R) · 5 storeys, 23/27 m · before 1900 · seen 2025: white, 5 axes, dark grey mansard, light flat roof
  f124: old('#e8e9e8', { st: 4.6, bay: 2.4, base: 'shop', slope: '#50565e', roof: '#c3c6c4', dorm: 5 }),
  // 113A (L, corner of Oranienburger Straße) · 6 storeys, 23/26 m · before 1900 · seen 2025: white, arched windows on the first floor, red mansard storey with 3 tall windows, dark blue glass dome on the corner
  f113a: old('#eeebe4', { st: 3.7, bay: 2.9, base: 'vault', h0: 4.8, top: 'stripes', topCol: '#a04a3e', slope: '#a04a3e', roof: '#9da2a3', pil: [2, 0.5, 0.16], line: '#f3f0ea' }),
  // 125 (R) · 4 storeys and a frieze of small windows, 20/23 m · before 1900 · seen 2025: beige, 8 axes, bright red tiles with 4 skylights
  f125: old('#d9cda9', { st: 3.8, bay: 2.9, base: 'shop', slope: '#c0523f', levels: [[0.86, 'stucco', '#d9cda9'], [1, 'wall', '#d2c59f']], cornice: 0.65 }),
  // 113 (L) · 6 storeys, 23/25 m · before 1900 · Hotel Amo by Amano · seen 2025: plain light grey, 11 axes, shallow strips between them, red band under the eaves, grey-green roof
  f113: { body: 'punch', col: '#b9bcc0', base: 'shop', h0: 4.4, baseCol: '#a9adb2', st: 3.35, bay: 2.9, cornice: 0.25, belt: 0.15, sill: 1, pil: [1, 0.5, 0.12, 20.2], levels: [[0.84, 'punch', '#b9bcc0'], [1, 'punch', '#ab483c']], line: '#c4c7ca', slope: '#7f8a82', slopeSkin: 'seam', roof: '#7f8a82' },
  // 126 (R) · former Friedrichs-Gymnasium, 1848/49, 4 storeys, 19/25 m · monument · seen 2025: pale red brick, 9 axes, round arches in the top storey (the assembly hall), high dark red tile roof
  f126: { body: 'brickold', col: '#d8a795', base: 'brickold', h0: 4.4, st: 4.1, bay: 2.55, levels: [[0.64, 'punch', '#b57f6d'], [1, 'round', '#b57f6d']], baseCol: '#c79684', cornice: 0.6, line: '#c9998a', slope: '#8c6258', roof: '#8c6258', yard: '#c08a78' },
  // 112B (L) · 5 storeys, 23/25 m · before 1900 · seen 2025: behind a green net, two bays at the ends, 4 axes between, brown-red mansard · guess: sand-coloured stucco
  f112b: old('#d9cfb9', { st: 4.6, bay: 3.2, slope: '#7a635d', roof: '#4d4f54', bays: [{ u: 0.1, w: 3.1, d: 0.9, from: 1, to: 4 }, { u: 0.9, w: 3.1, d: 0.9, from: 1, to: 4 }] }),
  // 127 (R) · 5 storeys, 22/25 m · before 1900 · seen 2025: pale green-white stucco, 9 axes, two bays, brown-red mansard
  f127: old('#d3dbcc', { st: 4.4, bay: 2.55, slope: '#876860', line: '#e2e6da', bays: [{ u: 0.3, w: 2.8, d: 0.8, from: 1, to: 4, balcony: {} }], at: ({ dir, z }) => (dir === 'E' ? { base: z < -715 ? 'shop' : 'foot' } : null) }),
  // 112A (L) · „Zum Hufeisen“, about 1900, 5 storeys, 21/25 m · monument · seen 2025: behind a green net, wide bay in the middle, tall Art Nouveau gable, glass first floor, brown-red mansard · colour of the sandstone from the monument office
  f112a: { body: 'blocks', col: '#d9c9a2', base: 'shop', h0: 4.6, st: 4.05, bay: 2.9, sill: 2, line: '#cdbb90', cornice: 0.6, slope: '#7a635d', roof: '#4d4f54', levels: [[0.25, 'grid', '#d3c295'], [1, 'blocks', '#d9c9a2']], bays: [{ u: 0.63, w: 5.6, d: 1.1, from: 1, to: 4, style: 'bow' }], gables: [{ u: 0.63, w: 6.4, h: 5.6, shape: 'round', style: null, deep: 3 }] },
  // 128 (R) · 5 storeys, 25/26 m · before 1900 · seen 2025: pale grey, 8 axes, bays in the 2nd and 7th, mansard of lead and blue glass, planted roof
  f128: old('#d5d7da', { st: 4.2, bay: 2.9, base: 'shop', levels: [[0.8, 'stucco', '#d5d7da'], [1, 'glass', '#8fa3b3']], roof: PLANT, bays: [{ u: 0.19, w: 2.9, d: 0.8, from: 1, to: 3.98 }, { u: 0.81, w: 2.9, d: 0.8, from: 1, to: 3.98 }] }),
  // 129 (R, corner of Claire-Waldoff-Straße) · 8 storeys, 27 m · seen 2025: white block with a cut corner, dark strips of bay windows, stone foot with arches, grey roof
  f129: flat('#e9e8e3', { h0: 4.8, base: 'vault', baseCol: '#c2b49a', st: 3.15, bay: 2.7, roof: '#7f8587', cornice: 0.3, bays: [{ u: 0.3, w: 3.2, d: 0.8, from: 0, to: 6, style: 'night', col: '#5b5450' }, { u: 0.76, w: 3.2, d: 0.8, from: 0, to: 6, style: 'night', col: '#5b5450' }] }),
  // 108/109 (L) · ministry, 22/30 m · seen 2025: frame of sand-coloured stone with big fields of glass in three panes, two towers at the corners, pyramids of glass on the roof
  f108: { body: 'frame', col: '#ddd6c3', base: 'lobby', h0: 5, st: 4.2, bay: 5.4, cornice: 0.3, belt: 0.2, roof: '#7a7570', slope: '#7f9a94', slopeSkin: 'lattice', top: 'frame', topCol: '#ddd6c3', line: '#e4dece' },
  // ── Block of flats and arcades of the 1980s, north of the Friedrichstadt-Palast ──
  // 130A (R, two corners) · 7 to 8 storeys, 27/28 m · seen 2025: precast panels dressed up as a grand hotel: the north corner in dark brown strips with a glass edge, the south part grey-pink with loggias, two storeys of shops, dark red mansard
  f130a: { body: 'punch', col: '#cfc4bc', base: 'shop', h0: 4.4, baseCol: '#b6a896', st: 3.05, bay: 2.7, cornice: 0.35, belt: 0.25, slope: '#705450', roof: '#7f807a', dorm: 5, line: '#ddd3c8', yard: '#d9c9bb', at: ({ z, dir }) => (z < -590 ? { body: 'stripes', col: '#7d6a5f', line: '#8f7c70', pil: [1, 0.3, 0.16] } : dir === 'E' || dir === 'S' ? { levels: [[0.16, 'shop', '#b6a896'], [1, 'balcony', '#cfc4bc']], pil: [2, 0.5, 0.2] } : null) },
  // 130B (R) · 8 storeys, 25/26 m · seen 2025: the middle of the same block, plain grey-pink, two bays with bow roofs, a flat gable over the centre
  f130b: { body: 'punch', col: '#cdbfb8', base: 'shop', h0: 4.4, baseCol: '#b6a896', st: 3, bay: 2.7, cornice: 0.3, belt: 0.25, slope: '#705450', roof: '#7f807a', line: '#ddd3c8', yard: '#d9c9bb', gables: [{ u: 0.5, w: 13, h: 3.4, shape: 'round', deep: 3, style: null }], bays: [{ u: 0.12, w: 3, d: 0.9, from: 1, to: 6 }, { u: 0.88, w: 3, d: 0.9, from: 1, to: 6 }] },
  // 132 (R, corner of Reinhardtstraße) · 7 storeys, 25 m · before 1900 · seen 2025: grey-beige, 4 axes to the street, dark mansard, dark red shop foot, white roof with solar panels
  f132: old('#d2c8b4', { h0: 4.4, st: 3.5, bay: 2.35, base: 'shop', baseCol: '#6e3432', awn: '#7b2b30', levels: [[0.82, 'stucco', '#d2c8b4'], [1, 'punch', '#555a60']], roof: '#d9dad6' }),
  // 133 (R) · 5 storeys, 23/32 m · before 1900 · seen 2025: grey-rose stucco, 7 axes with hoods over the windows, balconies in the middle, two storeys of dark red mansard with deep openings
  f133: old('#d8c9be', { st: 4.6, bay: 2.7, base: 'shop', top: 'balcony', topCol: '#7a3a34', slope: '#705450', roof: PLANT, line: '#e2d6cc', balc: [{ every: 3, off: 1, d: 1, from: 0, to: 2 }] }),
  // 134 (R) · 7 storeys, 26 m · seen 2025: a frame of blue-grey steel, glass in the middle, metal panels on both sides, planted roof with a glass gable
  f134: { body: 'curtain', col: '#a9b8c2', base: 'lobby', h0: 5, st: 3.5, cornice: 0.12, belt: 0.1, roof: PLANT, line: '#93a6b3', slope: '#8aa0ab', slopeSkin: 'lattice', pil: [3, 0.3, 0.2], at: ({ dir, z }) => (dir === 'E' && z > -477 && z < -465 ? { body: 'glass', col: '#7f9ba0' } : null) },
  // 135 (R) · 6 storeys and two of glass, 23/26 m · seen 2025: white, two glass bays with a white grid at the ends, 7 axes between, sloping blue glass on top, planted roof
  f135: flat('#e7e8e8', { st: 3.4, bay: 2.6, roof: PLANT, slope: '#7f97a8', slopeSkin: 'lattice', top: 'glass', topCol: '#7f97a8', levels: [[0.82, 'punch', '#e7e8e8'], [1, 'glass', '#7d95a6']], at: ({ dir, l }) => (dir === 'E' && l < 6 ? { body: 'glass', col: '#e0e5e6', levels: null } : null) }),
  // 136 and Schiffbauerdamm 1 (R, on the river) · 7 storeys and two of glass, 26/33 m · seen 2025: cream stone with tall windows, round corners, red awnings, two storeys of glass set back
  f134_2: { body: 'stone', col: '#ddd4bf', base: 'arcade', h0: 5, st: 3.5, bay: 3.2, cornice: 0.3, belt: 0.2, roof: '#a5a398', slope: '#9aa5a8', slopeSkin: 'seam', top: 'glass', topCol: '#93a2a6', line: '#e4dcc9', awn: '#a53339', at: ({ dir, z, y0 }) => (y0 < 2 && dir === 'E' && z < -412 ? { body: 'curtain', col: '#a9a89f' } : null) },
  // 105/106 (L, on the river) · 9 storeys, 26/32 m · 1980s · Hotel Neuer Fritz · seen 2025: cream panels, corners cut round, two stacks of red-brown balconies, a big bay on the first floor, pale yellow storey set back, flat roof
  f105a: { body: 'punch', col: '#ece5d4', base: 'shop', h0: 4.4, st: 2.95, bay: 2.8, cornice: 0.2, belt: 0.3, roof: '#8b8780', slope: '#b7b1a3', slopeSkin: 'seam', top: 'punch', topCol: '#ead9ab', line: '#f0eadc', yard: '#ebe2cd', balc: [{ every: 4, off: 3, w: 0.95, d: 1.3, from: 1, kind: 'solid', rail: '#83463c' }], at: ({ dir, l, y0, z }) => (y0 < 2 && dir === 'W' && l < 9.4 && z > -410 && z < -398 ? { body: 'glass', h0: 4 } : null) },
  // ── From the Spree to the station ──
  // 103 (L, on the river) · Meliá Berlin, 9 storeys, 34/36 m · seen 2025: cream stone, a wide round corner towards the bridge, narrow tall windows, dark glass foot, two storeys stepped back
  f103: { body: 'stripes', col: '#ddd5c3', base: 'lobby', h0: 5, baseCol: '#4d5152', st: 3.35, bay: 2.9, cornice: 0.25, belt: 0.25, roof: '#9a988f', slope: '#a7a9a3', slopeSkin: 'seam', top: 'punch', topCol: '#c4c0b2', line: '#e3dccb', levels: [[1, 'stone', '#ddd5c3']] },
  // 140 (R) · Spreedreieck, 10 storeys, 44/48 m · seen 2025: two leaves of glass in dark bands with a close row of light grey fins, glass foot
  f140: { body: 'fins', col: '#a5a8a4', base: 'lobby', h0: 6, baseCol: '#5e6563', st: 3.9, cornice: 0.35, belt: 0.15, roof: '#8b8c84', line: '#b5b8b3', pil: [2, 0.16, 0.34] },
  // 101/102 (L) · Admiralspalast, 1910/11, Heinrich Schweitzer · monument, 20/29 m · giant Doric half columns of granite, tablets of relief between the windows · seen 2025: tall dark brown roof with 4 wide dormers · columns: extras.js
  f101: { body: 'great', col: '#cfc6b1', base: 'shop', h0: 5, baseCol: '#8b8478', st: 3.7, bay: 2.7, sill: 0, cornice: 1, belt: 0.35, line: '#d9d1bd', slope: '#5b5755', roof: '#5b5755', top: 'punch', topCol: '#cfc6b1', levels: [[1, 'stone', '#cfc6b1']] },
  // 100 (L) · 8 storeys, 28/32 m · seen 2025: cream-white grid in two parts, the northern one lower with 5 axes and steps at the top, the southern one with 7 axes, red awnings
  f100: { body: 'office', col: '#e4dfd2', base: 'shop', h0: 4.6, st: 3.4, bay: 2.95, cornice: 0.2, belt: 0.12, roof: '#8c8a82', slope: ZINC, slopeSkin: 'seam', top: 'office', topCol: '#b7bbb9', line: '#ebe6da', awn: '#b0323a' },
  // 142 (R) · Bahnhof Friedrichstraße, 1882, halls of 1919 to 1925 · monument · seen 2025: two halls side by side, roofs in strips of silver grey and rust brown, low gables to the street, dark brick below · seams and gables: extras.js
  f142: { body: 'round', col: '#7c5649', base: 'vault', h0: 5.6, baseCol: '#6b4d42', st: 5.4, bay: 4.6, cornice: 0.5, belt: 0.35, line: '#8c675a', slope: '#a9adac', slopeSkin: 'seam', roof: '#a2a5a4', roofSkin: 'seam', yard: '#7c5649' },
  // kiosks at the viaduct (L) · 3 to 9 m
  fx_2: flat('#a48f80', { base: 'shop', roof: '#8a8c89' }), fx_3: flat('#a48f80', { base: 'shop', roof: '#8a8c89' }),
  // 95 (L) · Internationales Handelszentrum, 1978, 94 m · seen 2025: dark brown grid of windows between two shafts without windows, almost white
  hiz: { body: 'wall', col: '#dfddd4', cornice: 0.2, roof: '#8d8b85', yard: '#dfddd4', line: '#e6e4dc', at: ({ dir, z }) => ((dir === 'E' || dir === 'W') && z > -50 && z < 1 ? { body: 'tower', col: '#6b6360', line: '#6b6360' } : null) },
  // 94/96 (L) · the foot of the Handelszentrum, 9 storeys, 33 m · seen 2025: two blocks of cream stone, the northern one (NH Collection) with six axes and a closed edge, the southern one with ribbons of windows and red awnings, between them a passage under glass, planted roofs
  f93: { body: 'ribbon', col: '#ddd4c3', base: 'arcade', h0: 5.2, st: 3.55, cornice: 0.3, belt: 0.2, roof: '#8f8468', line: '#e4dccd', yard: '#cfc8b9', top: 'wall', topCol: '#c9ccca', at: ({ z, y0, dir }) => (y0 > 2 ? null : z < -30 ? { body: 'grid', bay: 4 } : dir === 'W' && z > -30 && z < -14 ? { body: 'glass', col: '#8ea3a2' } : { awn: '#b0323a' }) },
  // 147 to 149 (R, between Georgenstraße and Dorotheenstraße) · 7 storeys, 30/34 m · seen 2025: three houses in one: red-brown stone at the station, two waves of dark green glass in the middle, grey-green stone in the south
  f147: { body: 'punch', col: '#9a6a58', base: 'arcade', h0: 5, st: 3.5, bay: 2.9, cornice: 0.2, belt: 0.15, roof: GRAVEL, line: '#a87a68', yard: '#cfc7b8', at: ({ z, dir, y0 }) => (y0 > 2 ? { topCol: '#9b9c93' } : dir === 'W' ? { body: 'office', col: '#cbc3b4' } : z > 17 ? { col: '#8f9388', line: '#9da197', bay: 2.4 } : dir === 'E' && z > -50 ? { body: 'glass', col: '#8fa59e', line: '#93a8a1', baseCol: '#6c7a76' } : null) },
  // 150 to 152 (R) · 8 storeys, 23/32 m · seen 2025: dark grey-brown stone, two halves of 9 axes, a slot of dark glass between them, a steep blue-grey roof of two storeys
  f150: { body: 'punch', col: '#7f766c', base: 'shop', h0: 5, st: 3.5, bay: 2.45, cornice: 0.25, belt: 0.15, roof: GRAVEL, slope: '#4c555e', slopeSkin: 'seam', top: 'glass', topCol: '#5d6a70', line: '#8b8278', at: ({ dir, l }) => (dir === 'E' && l < 11 ? { body: 'night', col: '#4a5254' } : null) },
  // 90/91 (L) · Dussmann das KulturKaufhaus, 8 storeys, 22/32 m · seen 2025: white stone frame with 10 wide axes, red panes on the lower floors, two storeys stepped back, red awnings
  f90: { body: 'frame', col: '#e8e4d8', base: 'arcade', h0: 5, st: 3.5, bay: 5, cornice: 0.25, belt: 0.2, roof: '#908c82', slope: '#a7acac', slopeSkin: 'seam', top: 'punch', topCol: '#e8e4d8', line: '#efebe0', awn: '#b0282f' },
  // ── Kronenstraße to Krausenstraße ──
  // 61 (L, corner of Kronenstraße) · 1909/10, Robert Leibnitz · monument, 22/30 m · seen 2025: cream stone piers with narrow shafts in front, 6 axes, dark metal bay in the middle, red tiles with grey dormers, glass dome on the corner
  f61: { body: 'pier', col: '#dccfae', base: 'shop', h0: 4.8, st: 3.5, bay: 4.3, sill: 0, pil: [1, 0.55, 0.38], cornice: 0.55, belt: 0.3, line: '#e4d9bd', slope: '#b14b3d', roof: '#8d8f8c', dorm: 4.7, dormCol: '#9ea3a5' },
  // 191 (R, corner of Leipziger Straße) · 1990s, 22/35 m · seen 2025: dark grey stone in a strict grid, three steps back, brown roof with two courts, a hedge at the edge
  f191: { body: 'square', col: '#5a5856', base: 'arcade', h0: 5.2, st: 3.45, bay: 2.75, cornice: 0.15, belt: 0.12, roof: '#8a857a', slope: '#83898a', slopeSkin: 'seam', top: 'ribbon', topCol: '#6b6a67', line: '#666462' },
  // 60 (L, corner of Leipziger Straße) · Atrium, 1990s, 8 storeys, 22/34 m · seen 2025: taupe stone, wide windows, a slot of glass near the corner, two steps back, a barrel of glass over the court
  f60: { body: 'frame', col: '#ada291', base: 'arcade', h0: 5, st: 3.5, bay: 6, cornice: 0.15, belt: 0.12, roof: '#76797e', slope: '#93a5aa', slopeSkin: 'lattice', top: 'frame', topCol: '#ada291', line: '#b8ad9c', at: ({ dir, l, y0 }) => (dir === 'W' && l < 5 && y0 < 2 ? { body: 'glass', col: '#7f9190' } : null) },
  // Leipziger Straße 26 (R) · 6 storeys, 22/27 m · seen 2025: narrow, grey-white, metal roof, scaffolding
  fx_7: { body: 'stripes', col: '#cfcfca', base: 'shop', h0: 4.8, st: 3.5, bay: 2.6, cornice: 0.4, slope: ZINC, slopeSkin: 'seam', roof: ZINC, dorm: 4 },
  // 58 (L, corner of Leipziger Straße) · Kaufhaus Moritz Mädler, 1909, Robert Leibnitz · monument, 24/28 m · arcade, above it arches over two storeys, figures of craftsmen on the piers · seen 2025: cream stone, 7 arches with green frames, silver mansard with 13 skylights
  f58: { body: 'pier', col: '#d8caa8', base: 'arcade', h0: 5, st: 3.6, bay: 4.15, sill: 0, cornice: 0.7, belt: 0.35, line: '#e1d5b8', levels: [[0.42, 'duo', '#d8caa8'], [1, 'pier', '#d8caa8']], pil: [1, 0.6, 0.34], slope: '#b0b5b8', slopeSkin: 'seam', roof: '#8d8f8c', top: 'pier', topCol: '#d8caa8' },
  // 194 to 199 (R) · Haus Friedrichstadt, 1935, Jürgen Bachmann · monument, 6 storeys, 21/27 m · steel frame, ribbons of windows and parapets, thin stone strips on every girder · seen 2025: warm grey-beige, 19 axes, hipped slate roof with 11 skylights
  f194: { body: 'pier', col: '#c0b49f', base: 'shop', h0: 4.8, baseCol: '#cfc5b2', st: 3.2, bay: 4.05, sill: 0, cornice: 0.4, belt: 0.5, line: '#cbc0ac', pil: [1, 0.22, 0.2], slope: '#474d55', roof: '#474d55' },
  // 56/57 (L) · 8 storeys, 25/26 m · 1980s · seen 2025: dark blue-grey panels in a light grey frame, a strip of glass for the stairs, loggias on both sides
  f56: { body: 'balcony', col: '#74808d', base: 'shop', h0: 4.4, baseCol: '#c9cac7', st: 2.95, bay: 3.1, cornice: 0.2, line: '#cfd1cf', pil: [2, 0.35, 0.2], roof: '#83888b', yard: '#c7c3b8', bays: [{ u: 0.5, w: 3, d: 0.35, from: 0, style: 'glass', col: '#8fa0a6' }] },
  // 55A (L, corner of Krausenstraße) · 6 storeys, 25/26 m · 1980s · seen 2025: cream stone, a bay, a top storey of green copper and glass, red awnings
  f55a: { body: 'punch', col: '#dccfb0', base: 'shop', h0: 4.6, st: 3.3, bay: 2.6, cornice: 0.3, sill: 1, awn: '#a53339', levels: [[0.82, 'punch', '#dccfb0'], [1, 'glass', '#7fa496']], roof: '#87a396', slope: '#87a396', slopeSkin: 'seam' },
  // 200 (R) · Philip-Johnson-Haus, 1990s, 30/34 m · seen 2025: light grey stone, tall bays of dark green glass standing out in between, a ring of glass set back, planted roof with two courts
  f200: { body: 'punch', col: '#bfbcb2', base: 'arcade', h0: 5, st: 3.6, bay: 2.4, cornice: 0.3, belt: 0.2, roof: '#8f8157', line: '#cbc8be', top: 'glass', topCol: '#7f918c', at: ({ l, y0, dir }) => (y0 < 2 && l > 6.4 && l < 7.8 && dir !== 'W' ? { body: 'night', col: '#78827f', baseCol: '#8b908c', line: '#a9aaa2' } : null) },
  // 50 to 55 (L, Krausenstraße to Schützenstraße) · 1990s, 22/30 m · seen 2025: white bands and ribbons of green glass, the southern corner curved, two steps back, brown roof
  f55_2: { body: 'green', col: '#e6e3da', base: 'arcade', h0: 5, st: 3.5, cornice: 0.2, belt: 0.15, roof: '#8a857a', slope: ZINC, slopeSkin: 'seam', top: 'green', topCol: '#dedbd2', line: '#eeebe3', yard: '#dcd8cd' },
  // 204 (R, triangle with Mauerstraße) · 7 storeys, 23/29 m · seen 2025: pale grey-lilac granite, ribbons of windows, zinc roof, round lanterns of glass on the corners
  f204: { body: 'ribbon', col: '#bab5b8', base: 'shop', h0: 4.8, st: 3.6, bay: 2.8, cornice: 0.2, belt: 0.15, roof: ZINC, roofSkin: 'seam', slope: ZINC, slopeSkin: 'seam', top: 'office', topCol: '#b2b0b2', line: '#c6c2c4' },
  // Mauerstraße 93 (R) · built about 1905 for a furniture dealer · monument, 19/25 m · front of thin piers, a long copper bay on the first floor · seen 2025: brown, red tiles
  fx_8: { body: 'pier', col: '#b09a82', base: 'shop', h0: 4.6, st: 3.6, bay: 3.7, sill: 0, pil: [1, 0.4, 0.2], cornice: 0.5, slope: '#a34f40', roof: '#8d8f8c', yard: '#d5cbb8' },
  // ── Checkpoint to Kochstraße ──
  // 206 (R, corner of Zimmerstraße) · core of 1732, 4 storeys since 1876 · monument, 22 m · seen 2025: pale yellow stucco, slender bay on the corner over three storeys, garlands under the eaves, grey roof
  f206: old('#e9deb0', { h0: 4.8, st: 4.2, bay: 2.85, base: 'shop', baseCol: '#d9cda2', line: '#f1ead0', cornice: 0.85, roof: '#8e9190', slope: '#8e9190', slopeSkin: 'seam' }),
  // 207/208 (R) · house of the International Building Exhibition 1987, 7 storeys, 25/27 m · seen 2025: white ribbons, a storey of glass, dark red foot, a slanting roof like a wing on ribs · the wing: extras.js
  f207: { body: 'ribbon', col: '#e6e5e0', base: 'lobby', h0: 5, baseCol: '#7b3a34', st: 3, bay: 2.9, cornice: 0.12, belt: 0.3, roof: '#8d8f8c', slope: '#9ea3a5', slopeSkin: 'seam', line: '#efeeea', levels: [[0.18, 'glass', '#a9afad'], [1, 'ribbon', '#e6e5e0']], yard: '#d9d7cf' },
  // 44 (L) · only the parts in the yard (the front belongs to the checkpoint) · seen 2025: pale green glass, white frame
  f44: flat('#dcded8', { base: 'punch', st: 3 }),
  // 209 (R, corner of Kochstraße) · 1906/07, Ludwig Engel · monument, 5 storeys, 22/29 m · stone piers, curved balconies, a mighty round bay over five axes on the corner · seen 2025: brown-grey sandstone, arched windows on the first floor, red tiles, a cone of metal on the corner
  f209: { body: 'pier', col: '#b3a289', base: 'foot', h0: 4.4, baseCol: '#a3937b', st: 4.4, bay: 3.6, sill: 0, cornice: 0.7, belt: 0.3, line: '#bfae95', pil: [1, 0.5, 0.25], levels: [[0.26, 'round', '#b3a289'], [1, 'pier', '#b3a289']], slope: '#a84f3f', roof: '#a84f3f', dorm: 5, balc: [{ every: 2, off: 0, d: 1.1, from: 1, to: 2 }] },
  // 43 (L, Rudi-Dutschke-Straße) · 1980 to 1987, Peter Eisenman with Jaquelin Robertson and Thomas Leeser · monument · seen 2025: a grid of white, grey and pink that is turned against the street (the corner itself belongs to the checkpoint)
  f43: { body: 'gate', col: '#e2e0da', base: 'gate', h0: 4.2, st: 3, bay: 2.4, cornice: 0.1, belt: 0.1, roof: '#9b9d9a', line: '#a9acab', yard: '#dcd9d0', at: ({ l }) => (l < 8 ? { col: '#cfa9a0', line: '#c79d94' } : null) },
  // Rudi-Dutschke-Straße 27/29 (L) · 8 storeys, 21/27 m · 1980s · seen 2025: grey, a red storey on top
  fx_9: flat('#b3b4b1', { st: 3, bay: 2.9, top: 'punch', topCol: '#a04a3e', slope: '#a04a3e', yard: '#d6d3ca' }),
  // 210 (R, corner of Kochstraße) · 1910/11, J. Colani · monument, 5 storeys, 23/27 m · steel frame dressed in tuff, arches over four storeys, four round bays, a low storey with Doric columns · seen 2025: dark grey-brown, turquoise roofs on the bays, slate with 3 bat-wing dormers
  f210: { body: 'arch4', col: '#a59a8a', base: 'shop', h0: 4.2, baseCol: '#8a7f71', sill: 0, cornice: 0.7, belt: 0.25, line: '#a59a8b', levels: [[0.82, 'arch4', '#a59a8a'], [1, 'dense', '#a59a8a']], slope: '#4d5259', roof: '#6b6e70', yard: '#dcdad0' },
  // 41/42 (L, corner of Rudi-Dutschke-Straße) · 9 storeys, 23/29 m · 1980s · seen 2025: tan-pink stone, 4 stacks of black glass bays, a white storey on top, a round tower of dark glass on the corner with a roof like a disc
  f41: { body: 'punch', col: '#cfae9b', base: 'shop', h0: 4.4, st: 2.9, bay: 2.15, cornice: 0.2, belt: 0.2, roof: '#9b9d9a', slope: '#dcdad3', slopeSkin: 'seam', top: 'punch', topCol: '#e8e6e0', line: '#d9bcaa', bays: [0.14, 0.38, 0.62, 0.86].map(u => ({ u, w: 2.7, d: 0.8, from: 0, to: 6, style: 'night', col: '#3a4042', cut: 0.15 })), at: ({ z, y0 }) => (y0 < 2 && z < 1417 ? { body: 'night', col: '#4b5355', line: '#8e9391' } : null) },
  // stairs and pavilions in the yard of 41 (L)
  fx_10: flat('#cbb8a8', { base: 'punch', st: 3 }),
  // 211/212 (R) · 7 storeys, 21/22 m · 1960s · seen 2025: pale yellow-green panels, loggias, yellow accents, flat brown roof
  f211: { body: 'panel', col: '#dddfc0', base: 'shop', h0: 4, st: 2.85, bay: 3, cornice: 0.1, belt: 0.3, roof: '#857f74', line: '#e8e9d3', yard: '#dcdcc6', balc: [{ every: 2, off: 0, w: 0.95, d: 1.1, kind: 'solid', rail: '#d9bd62' }] },
  // 40 (L) · 8 storeys, 26/28 m · 1980s · seen 2025: narrow, green glass
  f40: { body: 'glass', col: '#97a6a0', base: 'lobby', h0: 4.4, st: 3.1, cornice: 0.15, belt: 0.1, roof: '#7f8a86', slope: '#97a6a0', slopeSkin: 'seam', yard: '#c9ccc4' },
  // 39 (L) · 6 storeys, 22/26 m · 1980s · seen 2025: white bands, 5 groups of windows, a storey of glass set back, planted roof
  f39_2: { body: 'frame', col: '#e6e3dc', base: 'shop', h0: 4.8, st: 3.6, bay: 6.8, cornice: 0.15, belt: 0.2, roof: PLANT, line: '#eeebe4', levels: [[0.86, 'frame', '#e6e3dc'], [1, 'glass', '#90a19f']] },
  // 39 (L) · the wing behind it and the low halls
  f39: flat('#dedbd3', { base: 'punch', st: 3.4, roof: PLANT }),
  // 213 to 216 (R) · 7 storeys, 21/22 m · 1960s · seen 2025: the same row goes on: yellow-green panels, loggias, flat roof
  f213: { body: 'panel', col: '#e2e0c4', base: 'shop', h0: 4, st: 2.85, bay: 3.2, cornice: 0.1, belt: 0.3, roof: '#857f74', line: '#ebead6', yard: '#dcdcc6', balc: [{ every: 2, off: 1, w: 0.95, d: 1.1, kind: 'solid', rail: '#e3dcae' }] },
  // 217 (R) · 5 storeys and a mansard, 22/24 m · 1960s · seen 2025: light blue-grey, 6 axes, red mansard, grey roof
  f217: { body: 'stucco', col: '#cbd4d9', base: 'shop', h0: 4.4, st: 3.4, bay: 2.5, sill: 1, cornice: 0.35, levels: [[0.82, 'stucco', '#cbd4d9'], [1, 'punch', '#a04a3e']], roof: '#8e9190', slope: '#a04a3e', yard: '#d6d8d6' },
  // 34 (L) · built 1938 to 1942 as an office block of the regime, today the labour office · monument, 25/38 m · tuff over shell limestone, a middle part of eight storeys, heavy ledges · seen 2025: scaffolding, red tiles
  f34: { body: 'dense', col: '#c9bda2', base: 'foot', h0: 5.4, baseCol: '#b9b2a2', st: 3.7, bay: 2.7, sill: 1, cornice: 0.95, belt: 0.55, line: '#d3c8af', slope: '#a34f40', roof: '#8d8f8c', yard: '#d6ccb6', at: ({ dir, z, y0 }) => (dir === 'W' && z > 1520 && z < 1537 && y0 < 2 ? { body: 'stone', bay: 2.35, h0: 6.2, pil: [1, 0.5, 0.3] } : null) },
  // 218 (R) · 7 storeys, 27 m · 1960s · seen 2025: pink-beige, one stack of dark loggias in the middle, dark flat roof
  f218: { body: 'panel', col: '#dbc4b4', base: 'shop', h0: 4.2, st: 3.15, bay: 2.9, cornice: 0.12, belt: 0.25, roof: '#6f706d', line: '#e4d1c4', yard: '#ddd0c4', balc: [{ every: 6, off: 0, w: 0.95, d: 1.1, kind: 'solid', rail: '#6d6460' }] },
  // 219 (R) · police, 6 storeys, 25/34 m · 1960s · seen 2025: dark grey stone, 14 axes, a white storey with small windows set back
  f219: { body: 'punch', col: '#8f8b84', base: 'plinth', h0: 4.6, baseCol: '#7f7b74', st: 3.55, bay: 2.3, sill: 1, cornice: 0.3, belt: 0.2, roof: '#8c8b80', line: '#9d9992', top: 'gate', topCol: '#e4e2dc', yard: '#c9c5ba' },
  // 33 (L) · 1980 to 1987, Raimund Abraham · monument, 20/23 m · a heavy frame of concrete in front of the real wall, glass bricks, diagonal beams that hold the balconies, a slot in the middle · seen 2025: cream-grey, green flat roof · the frame: extras.js
  f33: { body: 'balcony', col: '#cfc9b9', base: 'lobby', h0: 4.4, st: 3, bay: 3.2, cornice: 0.15, belt: 0.2, roof: '#7f9a88', line: '#d9d3c4', yard: '#d2cdbf' },
  // 31 (L) · 1891 · monument, 4 storeys, 20/27 m · seen 2025: sandstone, two bays, two gables, slate mansard, a strip of blue glass on top
  f31: { body: 'blocks', col: '#d8c49b', base: 'vault', h0: 5, baseCol: '#c9b48b', st: 4.9, bay: 3.2, sill: 2, line: '#e0cfab', cornice: 0.75, belt: 0.35, slope: '#4d525a', roof: '#4d525a', dorm: 5, bays: [{ u: 0.2, w: 4, d: 1, from: 0, to: 2, balcony: {} }, { u: 0.8, w: 4, d: 1, from: 0, to: 2, balcony: {} }], gables: [{ u: 0.2, w: 6, h: 5.4, shape: 'round', deep: 4 }, { u: 0.8, w: 6, h: 5.4, shape: 'round', deep: 4 }] },
  // 30 (L, corner of Besselstraße) · 8 storeys, 28/31 m · 1980s · seen 2025: white, two dark storeys below, 8 axes, terraces with plants in the north, a taller corner in the south
  f30: { body: 'punch', col: '#e8e6e0', base: 'shop', h0: 4.4, baseCol: '#565a5c', st: 2.95, bay: 2.5, cornice: 0.2, belt: 0.15, roof: '#9b9d9a', slope: '#b6babb', slopeSkin: 'seam', line: '#f0eee9', levels: [[0.12, 'glass', '#565a5c'], [1, 'punch', '#e8e6e0']], balc: [{ every: 3, off: 1, d: 1.2, from: 2, kind: 'solid', rail: '#dcdad3' }] },
  // ── Puttkamerstraße to Mehringplatz ──
  // Puttkamerstraße 6/7 (R) · housing block by Werner Düttmann, 1973 to 1976 · monument, 7 storeys, 23 m · seen 2025: ochre-yellow plaster, balconies
  fx_11: { body: 'gate', col: '#e6c88a', base: 'shop', h0: 4.2, st: 3, bay: 2.9, cornice: 0.1, belt: 0.15, roof: '#8f8a7f', line: '#e0c07c', yard: '#d9bb7c', balc: [{ every: 3, off: 1, w: 0.98, d: 1.3, kind: 'solid', rail: '#93a4b5' }] },
  // 224 (R) · 5 storeys and a mansard, 24/27 m · seen 2025: grey, 6 axes, three round dormers · an old house between the new ones
  f224: old('#b5b7b6', { h0: 4.8, base: 'foot', st: 3.9, bay: 2.85, levels: [[0.8, 'stucco', '#b5b7b6'], [1, 'round', '#6d7378']], roof: '#7f8587', slope: '#6d7378', slopeSkin: 'seam', line: '#c2c4c3' }),
  // 225 (R) · Werner Düttmann, 1973 to 1976 · monument, 8 storeys, 26 m · seen 2025: ochre-yellow, stacks of blue-grey balconies, dark glass at the shops
  f225: { body: 'gate', col: '#e6c585', base: 'shop', h0: 4.2, st: 2.95, bay: 2.9, cornice: 0.1, belt: 0.15, roof: '#8f8a7f', line: '#e0bd78', yard: '#d9bb7c', balc: [{ every: 2, off: 0, w: 1, d: 1.4, kind: 'solid', rail: '#8fa1b3' }] },
  // 226 (R, corner of Hedemannstraße) · the same block, 8 storeys, 24/27 m
  f226: { body: 'gate', col: '#e8ca8f', base: 'shop', h0: 4.2, st: 2.95, bay: 2.9, cornice: 0.1, belt: 0.15, roof: '#8f8a7f', line: '#e2c384', yard: '#d9bb7c', balc: [{ every: 4, off: 1, w: 1, d: 1.4, kind: 'solid', rail: '#8fa1b3' }] },
  // 21 (L) · taz, the newspaper, 7 storeys, 26/29 m · seen 2025: dark green glass behind a net of blue-grey steel, planted roof · the net: extras.js
  f21: { body: 'night', col: '#6c7672', base: 'lobby', h0: 4.8, baseCol: '#5a605e', st: 3.6, bay: 1.8, cornice: 0.15, belt: 0.1, roof: PLANT, line: '#8296a3', yard: '#9aa19e' },
  // Hedemannstraße 14 (R) · 1914/15, Johannes Kraaz · monument, 5 storeys, 21/26 m · a front that curves in towards the street, big arches below, long iron balconies · seen 2025: pale grey-white, dark slate
  fx_12: { body: 'blocks', col: '#d9dad5', base: 'vault', h0: 5, baseCol: '#c6c3b8', st: 4, bay: 3, sill: 1, line: '#e2e3de', cornice: 0.6, slope: '#4a4f57', roof: '#4a4f57', dorm: 4, balc: [{ every: 1, d: 0.9, from: 3, to: 3 }] },
  // 231 (R) · 1990s, 5 storeys, 24/29 m · seen 2025: dark red-brown brick piers, 3 bays, black slate, a white line under the roof
  f231: { body: 'works', col: '#c69a8c', base: 'shop', h0: 4.8, baseCol: '#7e4f43', st: 3.8, bay: 3.2, levels: [[1, 'pier', '#7e4f43']], cornice: 0.3, belt: 0.2, line: '#e2ddd3', pil: [1, 0.6, 0.35], slope: '#35383d', roof: '#35383d', yard: '#b98f80' },
  // 232 (R) · 7 storeys, 20/23 m · 1990s · seen 2025: pale lilac-white, two fields of loggias with pale green parapets, the top storey set back, green-grey roof
  f232: { body: 'gate', col: '#e2dee2', base: 'gate', h0: 3.4, st: 2.75, bay: 2.65, cornice: 0.12, belt: 0.15, roof: '#8b978c', slope: '#8b978c', slopeSkin: 'seam', line: '#ebe8eb', yard: '#dcd9da', at: ({ dir }) => (dir === 'E' ? { balc: [{ every: 6, off: 2, w: 1.95, d: 1.2, kind: 'solid', rail: '#bdd2bd' }, { every: 6, off: 4, w: 1.95, d: 1.2, from: 9, kind: 'solid' }] } : null) },
  // 17 (L) · 1895/96, Kayser & von Großheim · monument, 4 storeys, 21/27 m · sandstone in the style of the Renaissance, arches as high as the ground floor, bays over two storeys, a balustrade above the cornice · seen 2025: rose-grey stone, hipped slate roof
  f17: { body: 'blocks', col: '#cfc0b4', base: 'vault', h0: 5.6, baseCol: '#bbaa9e', st: 4.8, bay: 3.1, sill: 2, line: '#d5c9be', cornice: 0.9, belt: 0.4, slope: '#4f545b', roof: '#4f545b', yard: '#e8e8e4', bays: [{ u: 0.2, w: 4, d: 1.1, from: 0, to: 2, balcony: {} }, { u: 0.8, w: 4, d: 1.1, from: 0, to: 2, balcony: {} }], balc: [{ every: 3, off: 1, w: 2, d: 0.9, from: 0, to: 1 }] },
  // 234 (R) · gate house, 7 storeys, 20/22 m · 1990s · seen 2025: cream, three slim towers with small square windows, dark gate
  f234: { body: 'gate', col: '#e8dfc8', base: 'lobby', h0: 5, baseCol: '#55534e', st: 2.7, bay: 2.1, cornice: 0.12, belt: 0.1, roof: '#9b9d9a', slope: '#a3a9ab', slopeSkin: 'seam', line: '#efe8d6', yard: '#e2dac6' },
  // 235 (R) · 6 storeys, 21/24 m · 1990s · seen 2025: white posts, dark bands, 9 windows a storey, grey roof, top storey set back
  f235: { body: 'tall', col: '#e4e2dc', base: 'shop', h0: 4.6, baseCol: '#6c6e6d', st: 4, bay: 1.95, levels: [[1, 'office', '#7f8383']], pil: [1, 0.4, 0.22], cornice: 0.2, belt: 0.15, line: '#eae8e2', roof: '#94979a', slope: '#94979a', slopeSkin: 'seam', yard: '#dcd9d0' },
  // 16 (L) · Ärztekammer, 7 storeys, 25/28 m · seen 2025: ochre plaster with 9 pairs of slits, one wide and one narrow, glass foot, a strip of blue glass at the northern edge
  f16: { body: 'slits', col: '#dfc391', base: 'lobby', h0: 5.4, baseCol: '#6e7775', st: 4.8, bay: 2.8, cornice: 0.12, belt: 0.12, roof: '#9a958a', slope: '#a3a9ab', slopeSkin: 'seam', top: 'glass', topCol: '#8ea0a8', line: '#dabb84', yard: '#dcd0b6' },
  // 236 (R) · 7 storeys, 24 m · 1990s · seen 2025: like 235, one window more in height
  f236: { body: 'office', col: '#8a8d8b', base: 'shop', h0: 4.6, baseCol: '#6c6e6d', st: 3.8, bay: 2, levels: [[1, 'office', '#8a8d8b']], pil: [1, 0.4, 0.22], cornice: 0.2, belt: 0.15, line: '#e6e4de', roof: '#94979a', yard: '#dcd9d0' },
  // 237 (R, corner of Rahel-Varnhagen-Promenade) · 6 to 7 storeys, 18/24 m · 1990s · seen 2025: white-grey plaster, two bays, red tiles with 3 white dormers, a strip of conservatories to the south
  f237: { body: 'stucco', col: '#dedcd6', base: 'shop', h0: 4.4, st: 3.1, bay: 2.7, sill: 1, cornice: 0.3, belt: 0.2, slope: '#ae5142', roof: '#9b9d9a', dorm: 5, dormCol: '#e8e6e0', yard: '#dcd9d0', line: '#e8e6e0', bays: [{ u: 0.25, w: 3, d: 0.8, from: 1, to: 4 }, { u: 0.75, w: 3, d: 0.8, from: 1, to: 4 }], at: ({ dir }) => (dir === 'S' ? { body: 'glass', col: '#c3cdca', base: 'lobby' } : null) },
  // 14 (L) · 6 storeys, 21 m · seen 2025: dark red-brown clinker, white French windows, long steel balconies
  f14: { body: 'clink', col: '#75463c', base: 'shop', h0: 4.2, baseCol: '#693f36', st: 3.25, bay: 2.7, cornice: 0.2, belt: 0.12, line: '#80504a', roof: '#8d8f8c', yard: '#8a5a4f', balc: [{ every: 1, d: 1.2, from: 0, rail: '#6d7376', col: '#9b9d9a' }] },
  // 13 (L) · school, 14 m · seen 2025: white, a small gabled house beside the gate, pink foot, green roofs
  f13: { body: 'office', col: '#e9e7e1', base: 'punch', h0: 4.2, baseCol: '#d3a59b', st: 3.3, bay: 2.9, cornice: 0.15, belt: 0.15, roof: '#7f8f6b', line: '#efede8', yard: '#e4e1d8' },
  // 12 (L) · 5 storeys, 21/27 m · before 1900 · seen 2025: light blue-white, two bays over three storeys, a pointed gable, 4 dormers, red tiles
  f12: old('#d5dfe5', { st: 4.05, bay: 3, slope: '#b0503f', dorm: 5, dormCol: '#dfe6ea', line: '#e6ecef', bays: [{ u: 0.18, w: 3.2, d: 0.9, from: 1, to: 4 }, { u: 0.82, w: 3.2, d: 0.9, from: 1, to: 4 }], gables: [{ u: 0.5, w: 5, h: 5.2, shape: 'tri', deep: 4 }] }),
  // 10 and 11 (L) · two houses, 5 storeys, 21/27 m · before 1900 · seen 2025: the northern one (11) pink with three fields of large windows and a row of small ones above, brown roof, the southern one (10) white with a lead roof and 7 dormers
  f10: old('#e9e7e1', { st: 4.1, bay: 2.7, slope: '#8b9196', slopeSkin: 'seam', roof: '#8b9196', dorm: 2.8, at: ({ z }) => (z < 1986 ? { body: 'pier', col: '#dcafa5', line: '#e5c3ba', base: 'shop', bay: 6.6, st: 4.1, sill: 0, levels: [[0.78, 'frame', '#dcafa5'], [1, 'dense', '#dcafa5']] } : null) }),
  // 9 (L) · 5 storeys, 20/21 m · before 1900 · seen 2025: pale yellow, 7 axes, dark roof, dark red awning
  f9: old('#ebdfb4', { st: 3.85, bay: 2.45, base: 'shop', awn: '#7d2f33', roof: '#5c5f62', slope: '#5c5f62', line: '#f1e8c8' }),
  // 245 (R) · shops at Mehringplatz, 1 storey, 5 m · 1960s
  f245: { body: 'shop', col: '#c9c4b8', base: 'shop', h0: 4, cornice: 0.5, belt: 0, roof: '#8d8a82', line: '#d6d2c7' },
  // 4 (L, Mehringplatz) · 18 storeys, 11/56 m · 1970s · seen 2025: white slab, two stacks of dark loggias, a foot of two storeys, turquoise awning
  f4: { body: 'panel', col: '#e4e1d8', base: 'shop', h0: 4.4, st: 2.85, bay: 3, cornice: 0.15, belt: 0.15, roof: '#8d8a82', slope: '#a3a9ab', slopeSkin: 'seam', top: 'panel', topCol: '#e4e1d8', line: '#eae7df', yard: '#ddd9ce', at: ({ dir, l, y0 }) => (dir === 'W' && y0 < 2 && l > 20 ? { awn: '#4fa3a0' } : null) },
};
for (const o of Object.values(LOOK)) if (!o.slope) { o.slope = o.roof || ZINC; o.slopeSkin = 'seam'; }
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  f126: ['Friedrichs-Gymnasium', 26, 'A grammar school of 1849. The round windows at the top were the assembly hall.'], f112a: ['Zum Hufeisen', 18, 'At the Horseshoe. The name stands in the gable, the horse is long gone.'], f101: ['Admiralspalast', 30, 'Opened in 1911 with baths and a skating rink, a theatre since 1922.'],
  f142: ['Bahnhof Friedrichstraße', 60, 'Trains on the viaduct, trains in the tunnels. From 1961 to 1990 it was also a border crossing between East and West.'], hiz: ['Internationales Handelszentrum', 60, 'Finished in 1978, for the foreign trade of the GDR.'], f93: ['Georgenstraße corner', 20],
  f140: ['Spreedreieck', 46, 'A triangle of land between the station and the river, and on it two leaves of glass.'], f90: ['Kulturkaufhaus Dussmann', 34, 'Books and records over several floors. People go in for one of them.'], f61: ['Friedrichstraße 61', 26, 'A shop that wanted to be a cathedral, by a man who really did build churches.'],
  f58: ['Kaufhaus Moritz Mädler', 24, 'One of the last old department stores of Leipziger Straße.'], f194: ['Haus Friedrichstadt', 44, 'Built in 1935, and more modern than it was supposed to be.'], f200: ['Philip-Johnson-Haus', 46], f209: ['Friedrichstraße 209', 24], f210: ['Friedrichstraße 210', 28], f33: ['Friedrichstraße 33', 22], f34: ['Agentur für Arbeit', 44], f21: ['taz', 26, 'A newspaper that belongs to its readers. They write in, often.'], f17: ['Friedrichstraße 17', 22, 'The last grand house of a whole row. It has kept its manners.'], f12: ['Friedrichstraße 12', 16],
};
