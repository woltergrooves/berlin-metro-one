// Berlin Life — danziger/houses: how every house of Danziger Straße looks, from Schönhauser Allee to Greifswalder Straße. The line above a house: number, side (L north, R south), then what the official oblique aerial view of 2025 shows (only looked at). How to describe a house: docs/STREETS.md.
//   H(storeys above the ground floor, window axes, length of the front, eaves, height of the ground floor, look) · old: stucco · put: plaster without ornament · B: columns of balconies, one for each axis in the list
const RED = '#a8503c', DARK = '#4c4e54', GREY = '#7d8083', WHITE = '#efeeea', IRON = '#2f3134';
const FLAT = new Set([DARK, GREY, '#3f4147', '#5c6068', '#5f636b', '#8b8076', '#7c7068']);
const H = (n, ax, l, y, h0, o) => ({ h0, st: +((y - h0) / n).toFixed(2), bay: +(l / ax).toFixed(2), ...(FLAT.has(o.slope) ? { slopeSkin: 'bitumen' } : {}), ...o });
const old = (col, line, o = {}) => ({ roof: '#858580', body: 'stucco', col, line, base: 'stucco', sill: 2, cornice: 0.6, slope: RED, ...o }), put = (col, line, o = {}) => ({ roof: '#858580', body: 'plain', col, line, base: 'stucco', sill: 1, cornice: 0.35, slope: RED, ...o });
const B = (at, w = 1.8, from = 0, to = 3, o = {}) => at.map(off => ({ every: 99, off, w, d: 1.1, from, to, rail: IRON, ...o })), SOLID = rail => ({ kind: 'solid', rail }), LOG = (n, col, o = {}) => B([0, n - 1], 1, 0, 9, { kind: 'loggia', rail: col, ...o });
/** Another look for the cut corner of a house (short walls to the road). */
const cut = o => ({ l, front }) => (front && l < 5.3 ? o : {});

export const LOOK = {
  // ── Schönhauser Allee to Lychener Straße and Knaackstraße ──
  // 3 (L) · seen 2025: cream yellow, smooth, ten axes, black flat roof, red, green and pink awnings in a row, small French balconies
  d3: H(4, 10, 24.9, 21.1, 4.1, put('#e6dcb2', '#efe8cc', { slope: DARK, roof: '#5b5c5f', balc: B([2, 7], 0.8, 0, 3, { d: 0.28 }), awn: '#a8343c', awnIf: k => k < 5, ground: 'sssgssssds', aus: [[0.2, 'KEBAB', '#971f2e', '#ffe9c9'], [0.8, 'SPÄTI', '#e8c522', '#1a1a1a']] })),
  // 4 (R) · seen 2025: orange plaster, bright red roof with skylights
  d4: H(4, 6, 11.9, 22.4, 4.4, put('#d7a272', '#e6bd92', { slope: '#b5483a', baseCol: '#6f5a48', cornice: 0.5, ground: 'ssdss', aus: [[0.7, 'KIOSK', '#27407c', '#f4eed8']] })),
  // 5 (L) · seen 2025: a gap filled after the war: six storeys, slate grey, white bands of windows in the middle, orange panels
  d5: H(5, 5, 15.1, 20.8, 4, { body: 'luecke', col: '#8b9098', line: '#a3a7ac', base: 'shop', baseCol: '#6f747b', cornice: 0.12, belt: 0.12, roof: '#85776c', age: 'mid', awn: '#a83038', awnIf: k => k > 1, aus: [[0.3, 'APOTHEKE', '#f2efe4', '#b3202a'], [0.75, 'ÄRZTE', '#f2efe4', '#1f3f63']] }),
  // 6 (R) · seen 2025: cream, twelve axes, two columns of iron balconies, a dark glazed storey set back, garden on the roof
  d6: H(4, 12, 29.7, 23, 4.3, put('#e2d8be', '#ece5d0', { slope: '#3f4147', top: 'glass', topCol: '#4b4f52', balc: B([3.5, 7.5], 2, 1, 3), ground: 'sssssgssssds', awn: '#a04868', awnIf: k => k < 2, aus: [[0.35, 'MODE', '#5a1836', '#ffb8d2']] })),
  // 7 (L) · seen 2025: white, six axes, on top a grey storey with small balconies and a roof of zinc, a low bay at the left, green awning
  d7: H(4, 6, 14.8, 20.2, 4.1, put('#eceeef', '#f3f3f1', { levels: [[0.75, 'plain', '#eceeef'], [1, 'plain', '#b4b6b1']], slope: '#a9adad', slopeSkin: 'seam', balc: B([0, 2, 4], 1.5, 3, 3, { d: 0.6 }), bays: [{ u: 0.17, w: 3.2, d: 0.75, cut: 0.05, from: 0, to: 1, balcony: {} }], awn: '#1f6a55', awnIf: k => k > 1 && k < 4, ground: 'sssssd', aus: [[0.55, 'PIZZA', '#24573f', '#f4eed8']] })),
  // 8 (R) · seen 2025: pale lilac white, six storeys, six axes, a loggia under the black roof
  d8: H(5, 6, 13.3, 22.6, 4, put('#dedde2', '#e9e8ea', { slope: '#3f4147', ground: 'sssdss', aus: [[0.3, 'BARBER', '#1f1f1f', '#f2efe4']] })),
  // 9 (L), corner Lychener Straße · seen 2025: warm orange to the corner and round it, eight axes, red tiles, long awning in the side street
  d9: H(4, 8, 18, 19.6, 4, put('#dbad7c', '#e6c193', { slope: '#b04a3a', cornice: 0.4, baseCol: '#cf9a68', awn: '#c9d2cf', awnIf: (k, n) => k > n - 3, aus: [[0.3, 'BIER', '#24573f', '#f4eed8']] })),
  // 10 (R), corner Knaackstraße · seen 2025: pale lilac white, six storeys, cut corner with balconies, blue shop at the corner, terraces on the roof
  d10: H(5, 8, 19.3, 23.8, 4, put('#dedcd6', '#e9e7e2', { roof: '#8f908d', at: cut({ baseCol: '#76aabc' }), ground: 'sssssdss', aus: [[0.25, 'RAMEN', '#1f1f1f', '#f2efe4'], [0.8, 'KLEIDUNG', '#c8692a', '#fff6e4']] })),
  // ── Knaackstraße and Lychener Straße to Hagenauer Straße and Schliemannstraße ──
  // 11, 13 (L), corner Lychener Straße · seen 2025: cream, two flat bays with white balconies between them, red roof, long dark awnings with tables
  d13: H(4, 14, 34.3, 18.7, 4, put('#ebe2c9', '#f1ead7', { slope: '#ae4a3a', bays: [{ u: 0.19, w: 5, d: 0.5, cut: 0.05, to: 3, balcony: {} }, { u: 0.55, w: 5, d: 0.5, cut: 0.05, to: 3, balcony: {} }], balc: [...B([4.6], 2, 0, 3, SOLID('#e2d8c0')), ...B([11.3], 2, 1, 2, SOLID('#e2d8c0'))], awn: '#2b2d31', awnIf: k => k < 7, ground: 'sssssssdssgsss', aus: [[0.3, 'PIZZA', '#8a2430', '#fff1d6'], [0.7, 'BÄCKEREI', '#7a4a22', '#fff1d6']] })),
  // 12, 14 (R), corner Knaackstraße · seen 2025: brick red plaster, white windows, six storeys, flat gravel roof (scaffold at the corner, left out)
  d12: H(5, 15, 35.5, 22, 3.9, put('#ae7d72', '#c9a196', { roof: '#b9aea0', frame: 'white', cornice: 0.45, balc: B([4.5], 2.6, 1, 3), baseCol: '#93695f', ground: 'ssssgssssdsssss', aus: [[0.6, 'ASIA', '#1f1f1f', '#f2efe4'], [0.85, 'PIZZA', '#24573f', '#f4eed8']] })),
  // 15 (L) · seen 2025: nearly white, balconies in the middle, small windows under the eaves, flat green roof
  d15: H(4, 7, 18.2, 21.7, 4.1, put('#efe9da', '#f3efe4', { roof: '#93a097', balc: B([3], 2.8, 0, 2, SOLID('#e9e2d0')), ground: 'sssgsss', aus: [[0.75, 'SCHNEIDEREI', '#f2efe4', '#3a2c20']] })),
  // 16 (R) · seen 2025: one of the few with its stucco: ochre and cream, nine narrow axes, a close row of windows under a flat roof
  d16: H(4, 9, 19.2, 22.4, 4.2, old('#decb9f', '#efe4c8', { cornice: 0.8, roof: '#77777a', balc: B([1.5, 6.5], 2, 1, 3), ground: 'sssgssss', aus: [[0.3, 'RISTORANTE', '#5a1836', '#f3e7c6']] })),
  // 17 (L) · seen 2025: sand yellow, two bays with balconies between them, a terrace behind a white fence on the roof
  d17: H(4, 7, 18.3, 22.5, 4.2, put('#dfcda2', '#ebdfbf', { roof: '#77777a', bays: [{ u: 0.36, w: 2.7, d: 0.8, cut: 0.05, to: 3, balcony: {} }, { u: 0.73, w: 2.7, d: 0.8, cut: 0.05, to: 3, balcony: {} }], balc: B([3.3], 1.4, 0, 2), ground: 'ssdsss', aus: [[0.5, 'STEAKS', '#23211f', '#f3e7c6']] })),
  // 18 (R) · seen 2025: pale mint, eight axes, two columns of iron balconies, red roof
  d18: H(4, 8, 19, 22, 4.2, put('#dae2d6', '#e8ece2', { slope: '#b3453a', at: ({ x }) => (x > 556 ? { balc: B([1], 2, 0, 3) } : { balc: B([1.8], 2, 0, 3) }), aus: [[0.35, 'SHISHA', '#23524c', '#f6e7cf']] })),
  // 19 (L) · seen 2025: off white, two columns of pale balconies, slits under a bright red strip of roof, wine red awning
  d19: H(4, 7, 17.8, 22.6, 4.2, put('#ece7da', '#f2eee4', { slope: '#bb5440', roof: '#93a097', balc: B([1.4, 4.6], 1.9, 0, 3, SOLID('#e2dbc8')), awn: '#702a34', awnIf: k => k < 3, ground: 'sssdsss', aus: [[0.7, 'PAKETE', '#e8c522', '#b3202a']] })),
  // 20 (R), corner Hagenauer Straße · seen 2025: grey white above, dusky below, dark glazed storey on top, balconies on the corner, blue grey awning
  d20: H(4, 9, 21.8, 22, 4.2, put('#dcd7d0', '#e8e4dd', { levels: [[0.5, 'plain', '#c6b8ad'], [1, 'plain', '#dcd7d0']], baseCol: '#b3a59b', slope: '#5c6068', top: 'glass', topCol: '#4b4f52', balc: B([3, 7], 1.1, 0, 3), awn: '#8496a6', awnIf: k => k < 4, ground: 'sssssgsss', aus: [[0.75, 'SUSHI', '#1f1f1f', '#f2efe4']] })),
  // 21 (L), corner Schliemannstraße · seen 2025: light stucco front with iron balconies, brick red corner and side, round dormers of zinc
  d21: H(4, 5, 10.8, 19.5, 4.1, old('#e2dfd2', '#efece2', { slope: '#94403a', dorm: 5.4, dormCol: '#9aa0a3', balc: B([2], 2.2, 0, 2), at: ({ l, front }) => (l < 3.5 ? { col: '#b57263', line: '#d9b9ab' } : front ? {} : { body: 'plain', col: '#a8685c', line: '#c08a7c', sill: 1 }), awn: '#5d8a4a', awnIf: k => k < 2, aus: [[0.3, 'BIO', '#3f7a35', '#f4eed8']] })),
  // ── Hagenauer Straße and Schliemannstraße to Husemannstraße and Dunckerstraße ──
  // 22 (R), corner Hagenauer Straße · seen 2025: sandy brown, a glazed storey set back, small round balconies up the corner under a flat hat
  d22: H(4, 11, 27.1, 23, 4.3, put('#cbb9a0', '#d9cab4', { roof: '#a19b90', slope: DARK, top: 'glass', topCol: '#565a5c', balc: B([1.6, 6.4], 1.5, 0, 3), ground: 'ssdssssgsss', aus: [[0.15, 'FOTO', '#1f1f1f', '#f2efe4'], [0.85, 'BLUMEN', '#24573f', '#f4eed8']] })),
  // 23 (L), corner Schliemannstraße · seen 2025: grey white stucco with small gables over the windows, two columns of iron balconies, wine red roof with skylights
  d23: H(4, 10, 27.2, 19.8, 4.1, old('#dcd9cf', '#ebe8df', { slope: '#9a4244', balc: B([2.5, 6.5], 1.8, 0, 2), ground: 'ssssdsssss', awn: '#2b2d31', awnIf: k => k < 2, aus: [[0.35, 'KONDITOREI', '#5a2a3a', '#ffe3d0'], [0.75, 'REINIGUNG', '#f2efe4', '#1f3f63']] })),
  // 24 (R) · seen 2025: the dark one: slate black plaster, white windows, red roof set back, light blue awning
  d24: H(4, 7, 14.8, 21.2, 4.1, put('#5d6069', '#7c7f87', { frame: 'white', slope: '#b04a36', roof: '#8d8d88', cornice: 0.25, baseCol: '#4d5058', awn: '#9db8c9', awnIf: k => k < 3, aus: [[0.3, 'FISCH', '#27407c', '#f4eed8']] })),
  // 25 (L) · seen 2025: cream, six axes, a high steep roof of old orange tiles, pink awning
  d25: H(4, 6, 13.9, 20.2, 4.1, put('#e8e1cf', '#f0ebdd', { slope: '#9c5540', balc: B([1, 4], 1.2, 1, 2), awn: '#b8707a', awnIf: k => k > 3, ground: 'ssgsss', aus: [[0.4, 'KAFFEE', '#4a2a1c', '#f3d9a8']] })),
  // 26 (R) · seen 2025: white, eight axes, brown roof, balconies on three floors
  d26: H(4, 8, 17.1, 19.4, 4.1, put('#e9e7e2', '#f1efea', { slope: '#75534a', balc: B([1], 1.3, 1, 3), aus: [[0.5, 'VISA', '#27407c', '#f4eed8']] })),
  // 27 (L) · seen 2025: cream with apricot frames round the windows, a pink shop, a white pergola on the roof
  d27: H(4, 7, 15.4, 22.1, 4.1, put('#e8dec8', '#dfb898', { roof: '#77777a', baseCol: '#c07890', sill: 2, balc: B([1.2, 5], 1.2, 0, 2), ground: 'sssdsss', aus: [[0.7, 'EIS', '#c85a8a', '#fff3e4']] })),
  // 28 (R) · seen 2025: grey white, six axes, two columns of iron balconies, plain brown grey roof
  d28: H(4, 6, 14.4, 19.8, 4.1, put('#dad6cd', '#e6e2da', { slope: '#8b8076', balc: B([1.4, 4], 1.1, 0, 3), ground: 'sssgss' })),
  // 29 (L) · seen 2025: off white, broad pale balconies in the middle, red roof, one wine red awning along the whole front
  d29: H(4, 7, 17, 20.2, 4.1, put('#ece8dc', '#f2efe6', { slope: '#b5483a', balc: B([3], 2.4, 0, 2, SOLID('#e0d3bb')), awn: '#8a3040', ground: 'ssssssd', aus: [[0.3, 'BAR', '#8a2430', '#f4eed8']] })),
  // 30 (R), corner Husemannstraße · seen 2025: white, slate roof with white dormers and a red terrace, iron balconies, cut corner
  d30: H(4, 7, 17.9, 22.6, 4.2, put('#eaedec', '#f2f3f0', { slope: '#3f4147', dorm: 7, dormCol: '#eceae4', balc: B([4], 1.9, 0, 3), ground: 'ssgsssd', aus: [[0.5, 'FAHRRAD', '#1f6a55', '#f4eed8']] })),
  // 31 (L) · seen 2025: pale yellow, red roof, two columns of balconies with flowers
  d31: H(4, 7, 16.7, 19, 4, put('#e6dab6', '#efe6ca', { slope: '#b04a3a', balc: B([2, 4.8], 1.2, 0, 3), life: 1, ground: 'sssgsss', aus: [[0.3, 'PLATTEN', '#1f1f1f', '#e8c522'], [0.75, 'FRISEUR', '#f2efe4', '#1f3f63']] })),
  // 33 (L) · seen 2025: lilac grey with pale window frames, dark roof with skylights
  d33: H(4, 7, 16.1, 17.6, 3.9, put('#a19aab', '#b9b3bf', { frame: 'white', slope: '#4d4a50', slopeSkin: 'bitumen', topCol: '#5a565c', balc: B([3], 2, 0, 2), baseCol: '#8b8594', ground: 'sssdsss', aus: [[0.3, 'BURRITOS', '#c8692a', '#fff1d6'], [0.75, 'REISEN', '#27407c', '#f4eed8']] })),
  // 35 (L), corner Dunckerstraße · seen 2025: white, slate roof, two columns of iron balconies and more round the corner, a pointed skylight
  d35: H(4, 9, 22.8, 20.4, 4, put('#eceeee', '#f3f3f1', { slope: '#5c6068', balc: B([1], 1.3, 0, 3), baseCol: '#a8aaa9', awn: '#a8343c', awnIf: k => k < 1, aus: [[0.5, 'SCHUHE', '#f2efe4', '#3a2c20'], [0.8, 'FALAFEL', '#23524c', '#f6e7cf']] })),
  // ── Husemannstraße and Dunckerstraße to Kollwitzstraße and Senefelderstraße ──
  // 36 (R), corner Husemannstraße · seen 2025: grey white, eight axes, brown roof, narrow columns of iron balconies, cut corner
  d36: H(4, 8, 19.1, 21.4, 4.2, put('#ddd9d5', '#e8e5e0', { slope: '#82574c', balc: B([0.9, 4.1], 1.1, 0, 3), awn: '#2b2d31', awnIf: k => k < 3, ground: 'sssgssss', aus: [[0.75, 'SPORTSBAR', '#24573f', '#f4eed8']] })),
  // 38 (R) · seen 2025: pale blue stucco with small roofs over the windows, balconies in the middle, bright red strip of roof
  d38: H(4, 7, 14.1, 20.3, 4.1, old('#dde4e8', '#eff1f1', { slope: '#b3453a', balc: [...B([3], 2, 0, 1), ...B([3], 2, 3, 3)], awn: '#b98a3a', awnIf: k => k < 2, aus: [[0.7, 'MODE', '#f2efe4', '#7a2430']] })),
  // 40 (R) · seen 2025: grey rose, eight axes, balconies in the middle, four round white dormers in a mauve roof
  d40: H(4, 8, 17.2, 20.2, 4.1, put('#e2dbd7', '#ece7e2', { slope: '#7d625f', balc: B([3.5], 2, 1, 3), awn: '#2f6a50', awnIf: k => k < 3, ground: 'sssdssss', aus: [[0.2, 'BÄCKEREI', '#24573f', '#f4eed8'], [0.8, 'WASCHSALON', '#27407c', '#f4eed8']] })),
  // 41 (L), corner Dunckerstraße · seen 2025: long white house, plain eaves, flat dark roof, iron balconies at one end, white ones at the other, balconies up the corner
  d41: H(4, 12, 30.7, 21.4, 4.2, put('#eeedea', '#f4f3f0', { roof: '#6e6f70', at: ({ x, l }) => (l > 8 && l < 11.2 && x < 787 ? { balc: B([2.3], 1.3, 0, 3) } : x > 794 ? { balc: B([1.7], 2, 0, 3, SOLID('#f0efec')) } : {}), awn: '#2b2d31', awnIf: (k, n) => k > n - 3, aus: [[0.3, 'SPÄTI', '#a8343c', '#f4eed8']] })),
  // 42 (R) · seen 2025: pale green with a flat centre under a small gable, four square dormers in a red roof
  d42: H(4, 7, 16.8, 21, 4.2, old('#c0cc9e', '#dfe4c8', { slope: '#9c4a3e', dorm: 3.3, dormCol: '#d8d4c8', gables: [{ u: 0.5, w: 4.4, h: 1.2, d: 0.2, style: null }], bays: [{ u: 0.5, w: 4.2, d: 0.2, cut: 0.01 }], balc: B([0.8, 4.4], 1.1, 0, 3), ground: 'sssdss', aus: [[0.4, 'PHO', '#5a1836', '#f3e7c6']] })),
  // 43 (L) · seen 2025: never painted again: grey brown plaster, broad white balconies, red strip of roof
  d43: H(4, 7, 14.3, 22.8, 4.3, put('#a99d8a', '#bbb09c', { slope: '#a04c3e', cornice: 0.25, dirt: 1.6, mend: 3, balc: B([3], 3, 1, 3, SOLID('#e9e7e1')), awn: '#a8303a', awnIf: k => k < 2, ground: 'ssssgss', aus: [[0.25, 'GYROS', '#27407c', '#f4eed8']] })),
  // 44 (R) · seen 2025: blue above, brown grey below, balconies in the middle, terrace behind a red roof
  d44: H(4, 8, 16.2, 19.8, 4.1, put('#87a0ab', '#a3b8c0', { levels: [[0.25, 'plain', '#8f847c'], [1, 'plain', '#87a0ab']], frame: 'white', baseCol: '#7d726a', slope: '#87503f', balc: B([3.5], 2, 1, 3), ground: 'ssssdsss', awn: '#2b2d31', awnIf: k => k > 4, aus: [[0.3, 'SPÄTI', '#e8c522', '#1a1a1a']] })),
  // 45 (L) · seen 2025: coral red with white windows and a white cornice, black awnings, black balconies
  d45: H(4, 8, 19, 22.4, 4.2, put('#c2766c', '#e4cfc4', { frame: 'white', slope: '#a8553f', cornice: 0.6, sill: 2, balc: [...B([1.5], 2, 0, 2), ...B([5.6], 2, 1, 1)], awn: '#2b2d31', awnIf: k => k < 4, ground: 'ssssdsss', aus: [[0.4, 'ANTIK', '#4a2a1c', '#f3d9a8']] })),
  // 46 (R) · seen 2025: white, big black balconies in two columns, frames above the upper ones, red roof
  d46: H(4, 7, 16.6, 21.8, 4.2, put('#e8e6e7', '#f0eeec', { slope: '#ad4238', balc: B([1.2, 4.8], 2, 0, 3, SOLID('#2c2e31')), ground: 'ssssssg', aus: [[0.35, 'ELEKTRO', '#e8c522', '#1a1a1a']] })),
  // 47 (L) · seen 2025: cream, two columns of deep balconies, roof of old orange tiles, painted over by sprayers at the foot
  d47: H(4, 8, 20.2, 20.4, 4, put('#ebdfc0', '#f1e8d0', { slope: '#a8623f', balc: B([1.5, 5.8], 2, 0, 3, SOLID('#e0d2b0')), baseCol: '#a9b7bb', wear: 1.6, ground: 'wwsgswww' })),
  // 48 (R) · seen 2025: white, two columns of balconies, dark roof with skylights
  d48: H(4, 7, 17, 20.4, 4.1, put('#e6e5e4', '#efeeea', { slope: '#5a4d49', slopeSkin: 'bitumen', balc: B([1.2, 4.8], 1.9, 0, 2), ground: 'ssssdss', aus: [[0.4, 'FAHRSCHULE', '#3f7a35', '#f4eed8']] })),
  // 49 (L) · seen 2025: the yellow twin of 47, the same balconies, the same roof
  d49: H(4, 8, 19.9, 20.4, 4, put('#dcc57f', '#e8d8a4', { slope: '#a8623f', balc: B([1.5, 5.8], 2, 0, 3, SOLID('#d9bd77')), baseCol: '#d9d5c6', ground: 'sssgwwww', aus: [[0.2, 'RÄDER', '#1f1f1f', '#e8c522']] })),
  // 50 (R) · listed school of 1893 and 1894 · seen 2025: red brick, three high storeys, slate roof with skylights, at the right end a gable with arched windows over the gateway
  d50: { body: 'schule', col: '#9a7a6c', line: '#b08d80', base: 'schulfuss', baseCol: '#8a695d', h0: 4.7, st: 5.5, bay: 2.45, cornice: 0.4, slope: '#5f636b', slopeSkin: 'bitumen', dorm: 0, age: 'old', open: 0.02, flower: 0, mend: 0, at: ({ l, front }) => (front && l < 4 ? { body: 'schulbogen', base: 'schule', cornice: 0 } : {}), aus: [] },
  // 51 (L) · seen 2025: cream, two columns of balconies full of plants, terraces cut into the red roof
  d51: H(4, 8, 18.7, 21.8, 4, put('#e9e2ca', '#f0ebd8', { slope: '#99504a', dorm: 8, dormCol: '#6f4a46', balc: B([1.5, 5.5], 2, 0, 3, SOLID('#b9a27e')), life: 1, flower: 0.2, ground: 'ssdsswws' })),
  // 52 (R) · seen 2025: greige, red roof, three narrow columns of iron balconies
  d52: H(4, 8, 18.5, 20.7, 4.1, put('#d7d1c5', '#e3ded3', { slope: '#a84238', balc: B([1, 3.6, 6.2], 1.2, 0, 3), ground: 'sssssgss', aus: [[0.3, 'PLAKATE', '#a8343c', '#f4eed8']] })),
  // 53 (L) · seen 2025: white, red roof, two columns of white balconies, dark awning with tables
  d53: H(4, 7, 19.1, 22.6, 4.2, put('#eeedeb', '#f4f3f1', { slope: '#ad4a3c', balc: B([1.2, 4.8], 1.8, 0, 3, SOLID('#e6e5e1')), awn: '#3c3e42', awnIf: k => k < 2, ground: 'ssssdss', aus: [[0.2, 'CAFÉ', '#2f3a30', '#f4eed8']] })),
  // 54, 56 (R), corner Kollwitzstraße · seen 2025: long white house, three flat sand coloured bays with a balcony on top, dark red roof, a white round gable at the corner
  d54: H(4, 17, 41.6, 22.6, 4.2, put('#e9e8e4', '#f1efeb', { slope: '#75403a', dorm: 6.8, dormCol: '#6b4a45', bays: [0.14, 0.5, 0.86].map(u => ({ u, w: 4.4, d: 0.35, cut: 0.01, to: 3, col: '#cfc3b2', balcony: {} })), ground: 'ssssgsssdssssssgs', awn: '#27304c', awnIf: k => k > 8 && k < 12, aus: [[0.12, 'KNEIPE', '#24573f', '#f4eed8'], [0.65, 'FRISEUR', '#f2efe4', '#1f3f63'], [0.88, 'ANWALT', '#f2efe4', '#3a2c20']] })),
  // 55 (L) · seen 2025: cream centre, orange sides with balconies, two curved gables of zinc before a steep black roof
  d55: H(4, 7, 18.2, 22.2, 4.2, put('#e4d6b8', '#efe6d0', { slope: '#3f4147', cornice: 0.5, balc: B([1.1, 5], 1.7, 0, 3, SOLID('#d8a873')), bays: [{ u: 0.44, w: 2.5, d: 0.8, cut: 0.05, to: 4 }], gables: [{ u: 0.2, w: 4.6, h: 1.5, shape: 'round', style: null, col: '#dcc4a0' }, { u: 0.75, w: 4.6, h: 1.5, shape: 'round', style: null, col: '#dcc4a0' }], ground: 'ssgssss', aus: [[0.7, 'GLASEREI', '#27407c', '#f4eed8']] })),
  // 57 (L), corner Senefelderstraße · listed, 1893 and 1894 · seen 2025: the show house of the street: white stucco, red fields in the upper floors, two bays, a corner tower with a black cap, slate roof
  d57: H(4, 11, 25.1, 22.2, 4.6, old('#e6dfcf', '#efe9dc', { levels: [[0.5, 'stucco', '#e6dfcf'], [1, 'stucco', '#a85c4e']], cornice: 0.95, belt: 0.35, slope: '#5c6068', roof: '#93a097', bays: [{ u: 0.23, w: 4.4, d: 0.8, cut: 0.6, to: 3, col: '#e6dfcf', balcony: {} }, { u: 0.72, w: 4.4, d: 0.8, cut: 0.6, to: 3, col: '#e6dfcf', balcony: {} }], balc: [...B([4.8], 4, 0, 0, { d: 1 }), ...B([4.8], 2, 1, 2, { d: 0.9 })], gables: [{ u: 0.9, w: 3.4, h: 2.4, d: 0.12, shape: 'round', style: null, col: '#e6dfcf' }], wear: 0.3, ground: 'sssssgsssss', awn: '#c99a96', awnIf: k => k === 1 || k === 2, aus: [[0.2, 'ZAHNARZT', '#f2efe4', '#1f3f63']] })),
  // ── Kollwitzstraße and Senefelderstraße to Prenzlauer Allee ──
  // 58, 60 (R), corner Kollwitzstraße · seen 2025: pale grey, red roof, iron balconies, cut corner with balconies
  d58: H(4, 9, 21.7, 20.2, 4.1, put('#dddcdb', '#e8e7e4', { slope: '#ad4238', balc: [...B([1.6], 2.2, 0, 2), ...B([5.4], 1.1, 0, 2)], ground: 'ssssdssss', aus: [[0.3, 'BAR', '#2b1f33', '#ffd76a'], [0.8, 'FALAFEL', '#23524c', '#f6e7cf']] })),
  // 59 (L), corner Senefelderstraße · seen 2025: white, wine red roof, balconies in three columns, a small grey tent over the cut corner, green awning
  d59: H(4, 10, 26.2, 22.4, 4.1, put('#eeede9', '#f4f3f0', { slope: '#983f44', balc: B([1.7, 4.7, 8.2], 1.7, 0, 3, SOLID('#dedbd2')), awn: '#2f7a5c', awnIf: k => k < 1, ground: 'ssssssgsss', aus: [[0.25, 'BLUMEN', '#24573f', '#f4eed8'], [0.8, 'KAFFEE', '#4a2a1c', '#f3d9a8']] })),
  // 61 (L) · seen 2025: pale blue grey, a slim bay with balconies on its right, flat roof
  d61: H(4, 7, 17.8, 22, 4.1, put('#d2d6da', '#e2e4e4', { roof: '#7f8a84', bays: [{ u: 0.6, w: 2.4, d: 0.8, cut: 0.05, to: 4 }], balc: [...B([1.2], 1.8, 0, 3, SOLID('#a9adb0')), ...B([5.2], 1.4, 0, 3, SOLID('#e2e2df'))], ground: 'sssdsss', aus: [[0.7, 'KEBAB', '#e8c522', '#b3202a']] })),
  // 62, 64 (R) · seen 2025: an office house after 1990: sandstone and long bands of glass round the corner, a tube of glass for the stairs, fins along the roof
  d62: { body: 'band', col: '#cbbba2', line: '#d6c8b2', base: 'lobby', baseCol: '#8d8478', h0: 4.2, st: 3.15, bay: 4.6, cornice: 0.15, belt: 0.15, roof: '#a39a8b', slope: '#a39a8b', slopeSkin: 'gravel', at: ({ x, front }) => (front && x < 995 ? { body: 'sand', bay: 2.3 } : {}), age: 'new', aus: [[0.7, 'NOTAR', '#f2efe4', '#1f3f63']] },
  // 63 (L) · seen 2025: white, brown red roof, two columns of dark balconies, black awnings over the whole front
  d63: H(4, 6, 15.1, 19.2, 4, put('#ebe9e2', '#f2f0ea', { slope: '#8a5047', balc: B([1, 4.2], 1.7, 0, 3), awn: '#1f2023', ground: 'sssssd', aus: [[0.3, 'PIZZA', '#1f1f1f', '#e8c522']] })),
  // 65 (L) · seen 2025: grey green, a rose coloured bay with a balcony on it, a huge red roof
  d65: H(4, 6, 15.7, 21, 4.1, put('#d5d9cb', '#e3e5da', { slope: '#a5453f', bays: [{ u: 0.48, w: 3.2, d: 0.9, cut: 0.1, to: 3, col: '#d6bcb0', balcony: {} }], ground: 'ssssgs', aus: [[0.3, 'DONUTS', '#c85a8a', '#fff3e4'], [0.8, 'NÄGEL', '#f2efe4', '#7a2a5a']] })),
  // 67 (L) · newer than the survey, which still has a gap here: the front stands in extras.js, this is the piece at the back
  d67: { body: 'plain', col: '#e6dcc8', base: null, st: 3.2, cornice: 0.1, roof: '#6d7f92', slope: '#6d7f92', fine: 0 }, d67_2: { body: 'plain', col: '#e6dcc8', base: null, st: 3.2, cornice: 0.1, roof: '#8f908d', slope: '#8f908d', fine: 0 },
  // 68 (R), corner Rykestraße · seen 2025: yellow with orange strips, coral corner, dark red shop at the corner, brown tiles
  d68: H(4, 8, 18.8, 19, 4, put('#dec27a', '#e9d59c', { slope: '#84503f', at: cut({ col: '#b8675d', line: '#cc8a7e' }), baseCol: '#a08a5e', ground: 'ssgsssss', awn: '#8a2f34', awnIf: k => k > 3, aus: [[0.7, 'BIER', '#8a2430', '#f4eed8']] })),
  // 69 (L) · seen 2025: pale blue, eight axes, two columns of iron balconies, terrace on the roof
  d69: H(4, 8, 19.2, 23.6, 4.2, put('#cbd2d8', '#dee2e3', { roof: '#77777a', balc: B([1.3, 5.6], 1.9, 0, 3), ground: 'ssssdsss', aus: [[0.3, 'FITNESS', '#3f7a35', '#f4eed8']] })),
  // 70 (R) · seen 2025: yellow grey with arched windows, a coral bay in the middle, black balconies on both sides of it, flat roof
  d70: H(4, 6, 12.6, 22, 4.2, { ...put('#d8cda8', '#e6dec2'), body: 'bogen', sill: 0, roof: '#8f9a92', bays: [{ u: 0.47, w: 4, d: 0.5, cut: 0.05, to: 4, col: '#b06a62' }], balc: B([0.6, 4.6], 1.1, 0, 3), ground: 'sgsss', aus: [[0.8, 'AN & VERKAUF', '#e8c522', '#1a1a1a']] }),
  // 71 (L), corner Prenzlauer Allee · seen 2025: yellow with a coral bay and a coral corner, coral balconies, old brown tiles, pink awnings and tables
  d71: H(4, 9, 24.2, 22, 4.1, put('#d9b973', '#e7cf98', { slope: '#7d4a40', bays: [{ u: 0.4, w: 4, d: 0.7, cut: 0.05, to: 4, col: '#b8675d' }], balc: B([1.9, 5], 1.4, 0, 3, SOLID('#b8675d')), at: ({ x, l, front }) => (front && l < 5.3 && x > 1110 ? { col: '#b8675d', line: '#cc8a7e' } : {}), awn: '#c08088', ground: 'ssssssdss', aus: [[0.4, 'BÄCKEREI', '#a8343c', '#fff1d6'], [0.85, 'SPÄTI', '#27407c', '#f4eed8']] })),
  // 72 (R), corner Prenzlauer Allee · seen 2025: dusky rose brown, bright red tiles, two columns of pale balconies, balconies on the cut corner
  d72: H(4, 9, 21.1, 19.6, 4, put('#a98a80', '#bda196', { frame: 'white', slope: '#ba4a3e', balc: B([1.4], 1.7, 0, 3, SOLID('#cdbdb4')), baseCol: '#947770', aus: [[0.3, 'TAVERNA', '#27407c', '#f4eed8'], [0.75, 'DÖNER', '#971f2e', '#ffe9c9']] })),
  // ── Prenzlauer Allee to Winsstraße ──
  // 73, 75 (L) · old hospital site · seen 2025: flats behind a grid of white concrete, deep loggias with dark parapets and green glass, some two storeys high, red gravel on the roof
  d75: { body: 'raster', col: '#dcdad2', line: '#e6e4dc', base: 'raster', h0: 4.2, st: 3.65, bay: 6.4, cornice: 0.1, belt: 0.1, roof: '#8a6058', roofSkin: 'gravel', slope: '#8a6058', slopeSkin: 'gravel', at: ({ front }) => (front ? {} : { body: 'streu', base: null, bay: 3.2 }), age: 'new' },
  // 76 to 80C (R), corner Prenzlauer Allee · seen 2025: one long block of the GDR years, six storeys, house by house white, cream and pale blue, loggias over each door, small round dormers, ochre at the corner
  d76: { body: 'platte', col: '#d9dde0', line: '#cfd2d2', base: 'platte', baseCol: '#a9aaa6', h0: 3.8, st: 3.6, bay: 2.29, cornice: 0.25, belt: 0.1, slope: '#75564e', roof: '#7d7e7e', age: 'mid', stair: null, balc: [{ every: 6, off: 2.5, w: 0.96, from: 0, to: 4, kind: 'loggia', rail: '#8d8f90' }], at: ({ front, l }) => (front && l > 90 ? {} : { balc: null, col: '#d8b26a', base: 'shop', baseCol: '#8f8474' }), aus: [[0.96, 'KIOSK', '#a8343c', '#f4eed8']] },
  // 81 (L), corner Diesterwegstraße · 1930s · seen 2025: white plaster, small windows, loggias in the middle, iron balconies at the left end, a big hipped roof of red tiles
  d81: { body: 'klein', col: '#e7e4da', line: '#d5d0c2', base: 'klein', baseCol: '#cdc7b8', h0: 3.9, st: 3.36, bay: 2.4, cornice: 0.35, slope: '#ad5140', age: 'mid', stair: null, balc: [...B([1, 3], 1.1, 0, 4), ...B([7, 8.2], 0.9, 1, 4, { kind: 'loggia', rail: '#d5d0c2' })], ground: '' },
  // 82 (R) · seen 2025: white, one great curved gable with three small windows, loggias at the left end, brown red roof
  d82: H(4, 10, 25.2, 20, 4, put('#e7e8e5', '#f0f0ec', { slope: '#87493f', gables: [{ u: 0.58, w: 10.5, h: 4.4, d: 0.15, shape: 'round' }], balc: [...B([0], 1, 0, 3, { kind: 'loggia', rail: '#dcdcd6' }), ...B([2.6], 1.4, 0, 2)], bays: [{ u: 0.27, w: 3, d: 0.6, cut: 0.05, to: 3 }], ground: 'swwwgwwwss' })),
  // 84 (R) · seen 2025: white, loggias at both ends, a flat bay in the middle, a hipped red roof between two lower wings, green flat roof
  d84: H(4, 10, 25.7, 18.8, 3.9, put('#e4e8ea', '#eef0ee', { slope: '#9c463c', roof: '#93a08c', bays: [{ u: 0.5, w: 4.6, d: 0.35, cut: 0.05, to: 4 }], balc: [...LOG(10, '#dfe2e2'), ...B([1.9, 7.1], 1.5, 0, 3)], ground: 'wwwwgwwwww' })),
  // 86 (R) · seen 2025: grey yellow, loggias at both ends, two bays with balconies on them, small windows between, brown red roof with skylights
  d86: H(4, 10, 25.5, 18.8, 3.9, put('#d6ccab', '#e3dbc0', { slope: '#8f5444', bays: [{ u: 0.2, w: 4.2, d: 0.7, cut: 0.1, to: 3, balcony: {} }, { u: 0.8, w: 4.2, d: 0.7, cut: 0.1, to: 3, balcony: {} }], balc: [...LOG(10, '#cfc4a0'), ...B([4.5], 1.8, 1, 1)], ground: 'wwwwgwwwww', aus: [[0.3, 'PENSION', '#1f3f63', '#f4eed8']] })),
  // 88 (R) · seen 2025: cool grey, loggias at the ends, balconies with glass, almost black roof with rows of blue skylights
  d88: H(4, 10, 25.8, 19, 3.9, put('#cdcecb', '#dcdcd8', { slope: '#3f4147', bays: [{ u: 0.73, w: 4, d: 0.5, cut: 0.1, to: 3 }], balc: [...LOG(10, '#c2c3c0'), ...B([2.4], 2, 0, 3, { kind: 'glass', rail: '#7d898c' })], ground: 'wwwwgwssww', aus: [[0.65, 'TANZ', '#7a2a5a', '#fff3e4']] })),
  // 90 (R) · seen 2025: brick red plaster with pale frames, two bays that end in balconies, loggias at the ends
  d90: H(4, 10, 25.2, 21.9, 4, put('#ae877d', '#cbb0a6', { frame: 'white', slope: '#8f463b', bays: [{ u: 0.19, w: 4, d: 0.7, cut: 0.1, to: 3, balcony: {} }, { u: 0.8, w: 4, d: 0.7, cut: 0.1, to: 3, balcony: {} }], balc: LOG(10, '#95604f'), ground: 'wwwwgwwwww' })),
  // 92 (R) · seen 2025: white, a flat bay under a round stone hood, narrow balconies on both sides
  d92: H(4, 7, 18.5, 21.9, 4, put('#e6e8e6', '#efefeb', { slope: '#74443a', bays: [{ u: 0.63, w: 3.8, d: 0.5, cut: 0.05, to: 4 }], gables: [{ u: 0.63, w: 3.9, h: 1, d: 0.6, shape: 'round', style: null, col: '#c9c4b4' }], balc: B([0.7, 2.5, 5.9], 1.1, 0, 3), ground: 'wwdwwww' })),
  // 94 (R) · seen 2025: white, a square bay at the left, balconies, four dormers in a black roof
  d94: H(4, 7, 18.6, 21.8, 4, put('#e4e8ea', '#eeefec', { slope: '#3f4147', dorm: 3.7, dormCol: '#cdd0cf', bays: [{ u: 0.3, w: 3.2, d: 0.9, cut: 0.05, to: 4 }], balc: B([0.4, 3.4, 5.4], 1.1, 0, 3), ground: 'wwwgwww' })),
  // 96 (R), corner Winsstraße · seen 2025: pale blue, a grey bay with balconies beside it, brown red roof
  d96: H(4, 13, 32.9, 21.2, 4, put('#cdd8e0', '#e0e6e8', { slope: '#8c463b', bays: [{ u: 0.6, w: 4.8, d: 0.6, cut: 0.1, to: 4, col: '#9a9da1' }], balc: [...B([1.6, 5.6], 1.8, 0, 3), ...B([10.6, 12], 1.2, 0, 3, { kind: 'loggia', rail: '#c3ced6' })], ground: 'sssswwwgwwwss', aus: [[0.1, 'COPYSHOP', '#e8c522', '#1a1a1a'], [0.3, 'TATTOO', '#1f1f1f', '#f2efe4']] })),
  // ── Winsstraße to the arena of the park ──
  // 98A, 98B (R), corner Winsstraße · seen 2025: grey cream, six storeys, broad plain windows, three white triangles before a red roof, cut corner
  d98a: H(5, 9, 33.6, 21.4, 3.9, put('#d5d0c3', '#e2ddd1', { body: 'breit', slope: '#a0423a', cornice: 0.25, age: 'mid', stair: 2, gables: [0.07, 0.42, 0.75].map(u => ({ u, w: 3.8, h: 1.6, d: 0.1, style: null, col: '#e8e6e0' })), ground: 'wwwdwwwwww' })),
  // 100 (R) · seen 2025: grey white, a high curved gable with a round window, black roof, loggias at both ends
  d100: H(4, 10, 25.8, 20, 4, put('#e0dfd8', '#ebeae4', { slope: '#3f4147', gables: [{ u: 0.5, w: 8.4, h: 4.6, d: 0.15, shape: 'round', style: null }], bays: [{ u: 0.5, w: 4.4, d: 0.4, cut: 0.05, to: 4 }], balc: [...LOG(10, '#d3d2ca'), ...B([1.9, 7.1], 1.3, 0, 3)], ground: 'wwwwgwwwww' })),
  // 102 (R) · seen 2025: grey green, loggias at both ends, two bays with balconies on them, dark red roof
  d102: H(4, 10, 26.2, 18.8, 3.9, put('#ced1c0', '#dcded0', { slope: '#7a4239', bays: [{ u: 0.2, w: 4, d: 0.6, cut: 0.1, to: 3, balcony: {} }, { u: 0.78, w: 4, d: 0.6, cut: 0.1, to: 3, balcony: {} }], balc: LOG(10, '#c2c6b2'), ground: 'sswwgwwwww', aus: [[0.12, 'KNEIPE', '#24573f', '#f4eed8']] })),
  // 104 (R) · seen 2025: bluish white, loggias at both ends, a broad balcony at the left, brown roof
  d104: H(4, 10, 25.8, 19, 3.9, put('#dde2e6', '#e9ebea', { slope: '#6c443b', bays: [{ u: 0.78, w: 4.2, d: 0.6, cut: 0.1, to: 3, balcony: {} }], balc: [...LOG(10, '#d0d5d8'), ...B([2.4], 2.2, 0, 3)], ground: 'wwwwgwwwww', aus: [[0.7, 'PRAXIS', '#f2efe4', '#1f3f63']] })),
  // ── Ernst-Thälmann-Park ──
  // 101 (L) · house of the former gas works, a house of culture today · seen 2025: yellow brick, two wings with stepped white edges, brown hipped roof, a small gable over the middle
  d101: { body: 'gelb', col: '#cbbc98', line: '#d9cba8', base: null, st: 5.6, cornice: 0.5, slope: '#7c665a', slopeSkin: 'pan', roof: '#7c665a', yard: '#cbbc98', over: 2, age: 'old', open: 0.02, flower: 0, chim: 2, aus: [] },
  // behind it · seen 2025: the hall for concerts: a low eight sided building of brown brick with a flat roof
  d101w: { body: 'wabe', col: '#8c6a58', line: '#6f665c', base: null, st: 6.8, cornice: 0.4, roof: '#6f6b64', slope: '#6f6b64', slopeSkin: 'bitumen', yard: '#8c6a58', over: 2, age: 'mid' }, d101r: { body: 'gelb', col: '#9a7a6c', line: '#b08d80', base: null, st: 4.2, slope: '#a5533f', yard: '#9a7a6c', over: 2, age: 'old', fine: 0 }, d101s: { body: 'gelb', col: '#9a7a6c', line: '#b08d80', base: null, st: 5, cornice: 0.3, slope: '#8d8e8c', slopeSkin: 'seam', yard: '#9a7a6c', over: 2, age: 'old', open: 0, flower: 0 },
  // ── Greifswalder Straße ──
  // 118 (R), corner · seen 2025: grey brown plaster, bare wall at the cut corner, dark brown roof
  d118: H(4, 14, 36, 23.8, 4.3, put('#c8c0b2', '#d6cfc2', { slope: '#6f4a42', balc: B([3, 9.5], 1.8, 0, 2), ground: 'sssswgwwsssdss', aus: [[0.75, 'BLUMEN', '#24573f', '#f4eed8'], [0.35, 'GEWÜRZE', '#8a2430', '#ffd76a']] })),
  // 119, 121 (L), corner · seen 2025: rose, two ochre bays, a broad gable at the corner, raspberry red tiles, awnings over the tables
  d121: H(4, 14, 36.9, 22.7, 4.1, put('#dfb8ac', '#ecd0c5', { slope: '#a63d44', bays: [{ u: 0.17, w: 4, d: 0.7, cut: 0.05, to: 4, col: '#d3b587' }, { u: 0.53, w: 4, d: 0.7, cut: 0.05, to: 4, col: '#d3b587' }], gables: [{ u: 0.12, w: 8, h: 4.6, d: 0.05 }], balc: [...B([4.4], 2, 0, 3), ...B([10.6], 2, 0, 3)], awn: '#3f6f60', awnIf: k => k > 3 && k < 11, ground: 'ssssssssgsssss', aus: [[0.2, 'BANK', '#b3202a', '#ffffff'], [0.7, 'BISTRO', '#24573f', '#f4eed8']] })),
  // 120 (R), corner · seen 2025: pale grey stucco, red roof, wine red awning
  d120: H(4, 7, 17, 20.6, 4.2, old('#dbd9d1', '#e9e7e0', { slope: '#a8463e', balc: B([2.8], 1.8, 0, 2), awn: '#8a3040', awnIf: k => k < 3, aus: [[0.6, 'KNEIPE', '#24573f', '#f4eed8']] })),
  // 123 (L) · seen 2025: grey stucco, a slim bay, roof of grey brown sheets
  d123: H(4, 8, 18.4, 17.8, 3.9, old('#d0cec8', '#e0ded8', { slope: '#7c7068', bays: [{ u: 0.55, w: 2.6, d: 0.8, cut: 0.1, to: 3, balcony: {} }], balc: B([1.6], 1.8, 0, 2), awn: '#7a2a34', awnIf: k => k > 4, aus: [[0.3, 'BÄCKEREI', '#7a4a22', '#fff1d6']] })),
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = { d50: ['Danziger 50', 40, 'Listed school of red brick, built in 1893 and 1894'], d101: ['Danziger 101', 45, 'House of culture in the park'], d57: ['Danziger Straße 57', 30, 'Listed house of 1893 and 1894, built by its owner'] };
