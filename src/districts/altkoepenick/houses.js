// Berlin Life — altkoepenick/houses: how every house of Alt-Köpenick looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // ? (L) · 1 storeys, 4/7 m · block: ? · monument 09095582
  ax_1: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // Freiheit 17 (L) · 3 storeys, 15/15 m · 1894 · monument 09095582
  ax_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 4 (R) · 4 storeys, 14/19 m · 1888 · monument 09095582
  a4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.23, sill: 2 },
  // Freiheit 1 (L) · 4 storeys, 18/23 m · 1906 · monument 09095582 09095648
  ax_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 6 (R) · 3 storeys, 9/14 m · 1864 · monument 09095582
  a6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 8 (R) · 2 storeys, 9/11 m · block: bis 1900 · monument 09095582
  a8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 10 (R) · 2 storeys, 11/14 m · 1711 · colour #e4e1d8 (OSM) · monument 09095582 09095631
  a10: { body: 'stucco', col: '#e4e1d8', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (L) · 1 storeys, 9/46 m · 1841 · Stadtkirche St. Laurentius · monument 09095582 09095584
  ax_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // ? (R) · 2 storeys, 10/10 m · block: bis 1900 · monument 09095582
  ax_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 12 (R) · 2 storeys, 7/11 m · block: bis 1900 · monument 09095582
  a12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 14 (R) · 2 storeys, 8/11 m · 1726 · monument 09095582
  a14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // Laurenzstraße 1 (L) · 2 storeys, 8/10 m · 1852 · monument 09095582 09095633
  ax_6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // ? (L) · 1 storeys, 4/6 m · block: 1901-1910 · monument 09095582 09095634
  ax_7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // ? (R) · 1 storeys, 6/7 m · block: bis 1900 · monument 09095582
  ax_8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 15 (L) · 2 storeys, 10/14 m · 1770 · monument 09095582 09095634
  a15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 16 (R) · 5 storeys, 18/20 m · 1907 · monument 09095582
  a16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.48, sill: 2 },
  // 18 (R) · 4 storeys, 16/19 m · 1906 · monument 09095582
  a18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 19 (L) · 4 storeys, 13/16 m · block: 1901-1910 · colour #708090 (OSM) · monument 09095582
  a19: { body: 'stucco', col: '#708090', base: 'stucco', h0: 4.6, st: 2.77, sill: 2 },
  // 20 (R) · 4 storeys, 20/20 m · 1906 · monument 09095582
  a20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 22 (R) · 3 storeys, 10/15 m · 1825 · monument 09095582
  a22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 23+21 (L) · 5 storeys, 16/24 m · 1904 · Rathaus Köpenick · colour #8f7560 (OSM) · monument 09095582 09095583
  a23: { body: 'stucco', col: '#8f7560', base: 'stucco', h0: 4.6, st: 2.88, sill: 2, roof: '#4a4a48' },
  // 32 (R) · 4 storeys, 19/19 m · 1888 · monument 09095582
  a32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 31+33 (L) · 4 storeys, 21/22 m · 1888 · monument 09095582
  a31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 34 (R) · 4 storeys, 16/20 m · 1904 · monument 09095582
  a34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.67, sill: 2 },
  // 36 (R) · 2 storeys, 7/13 m · 1736 · monument 09095582 09095638
  a36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2, roof: '#a85a48' },
  // 38 (R) · 2 storeys, 8/12 m · 1718 · colour #BCB08B (OSM) · monument 09095582 09095639
  a38: { body: 'stucco', col: '#BCB08B', base: 'stucco', h0: 4.6, st: 3.60, sill: 2, roof: '#a85a48' },
  // 39 (L) · 3 storeys, 13/17 m · block: ? · monument 09095582
  a39: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.05, roof: '#a85a48' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
