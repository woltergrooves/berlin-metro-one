// Berlin Life — breitespandau/houses: how every house of Breite Straße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 41 (R) · 3 storeys, 11/14 m · block: 1981-1990
  b41: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.35 },
  // 42 (R) · 3 storeys, 11/15 m · block: 1981-1990 · monument 09096870
  b42: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.05 },
  // 37 (L) · 5 storeys, 19/25 m · block: 1991-2000
  b37: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.60 },
  // Am Juliusturm 91, Havelstraße 2 (R) · 3 storeys, 9/9 m · block: 1981-1990
  bx_1: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // ? (R) · 1 storeys, 5/6 m · block: ? · monument 09096870
  bx_2: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 36 (L) · 4 storeys, 20/23 m · block: 1991-2000
  b36: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 43 (R) · 3 storeys, 9/15 m · block: bis 1900 · monument 09085482 09085483
  b43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 44 (R) · 3 storeys, 10/12 m · block: bis 1900 · monument 09085487 09085488
  b44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 35 (L) · 2 storeys, 8/13 m · block: 1991-2000 · monument 09085481
  b35: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // 45 (R) · 2 storeys, 9/9 m · block: bis 1900 · monument 09085487 09085489
  b45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 46 (R) · 2 storeys, 7/12 m · block: bis 1900 · monument 09085487
  b46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 33 (L) · 5 storeys, 6/20 m · block: 1991-2000 · monument 09085480
  b33: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 47 (R) · 2 storeys, 9/13 m · block: bis 1900
  b47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 48 (R) · 3 storeys, 10/14 m · block: ?
  b48: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 30 (L) · 5 storeys, 16/19 m · block: 1991-2000
  b30: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.83 },
  // 49 (R) · 3 storeys, 12/14 m · block: ?
  b49: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.90 },
  // 50 (R) · 5 storeys, 15/19 m · block: 1981-1990
  b50: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 25 (L) · 4 storeys, 17/22 m · block: ?
  b25: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.17 },
  // 51 (R) · 4 storeys, 12/18 m · block: 1981-1990
  b51: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 52+53 (R) · 4 storeys, 18/18 m · block: 1981-1990 · monument 09085670
  b52: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 4.33 },
  // Markt 6, Markt 7 (R) · 4 storeys, 16/18 m · block: 1981-1990 · Woolworth · monument 09085670
  bx_3: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.77 },
  // 23 (L) · 3 storeys, 13/15 m · block: bis 1900
  b23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 22 (L) · 4 storeys, 18/28 m · block: bis 1900 · monument 09085472 09085476
  b22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 21 (L) · 3 storeys, 12/20 m · block: bis 1900 · monument 09085472 09085475
  b21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 20 (L) · 2 storeys, 11/14 m · block: bis 1900 · monument 09085472 09085474
  b20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 55 (R) · 5 storeys, 20/20 m · block: bis 1900 · monument 09085669
  b55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 56+58 (R) · 4 storeys, 18/18 m · block: bis 1900
  b56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.33, sill: 2 },
  // 59 (R) · 3 storeys, 10/18 m · block: bis 1900
  b59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.85, sill: 2 },
  // 62 (R) · 3 storeys, 13/15 m · block: bis 1900
  b62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 13 (L) · 4 storeys, 13/17 m · block: 1981-1990
  b13: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.73 },
  // 12 (L) · 4 storeys, 13/17 m · block: 1981-1990
  b12: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.83 },
  // 63 (R) · 4 storeys, 15/15 m · block: bis 1900
  b63: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 11 (L) · 3 storeys, 12/16 m · block: 1981-1990
  b11: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.95 },
  // 64 (R) · 4 storeys, 16/18 m · block: bis 1900
  b64: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 10 (L) · 2 storeys, 6/12 m · block: 1981-1990 · monument 09085471
  b10: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 9 (L) · 2 storeys, 7/13 m · block: 1981-1990 · monument 09085470
  b9: { body: 'punch', col: '#cfc6b2', base: 'punch' },
  // 65 (R) · 4 storeys, 18/19 m · block: bis 1900
  b65: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.33, sill: 2 },
  // 6+8 (L) · 4 storeys, 11/20 m · block: 1981-1990
  b6: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 66 (R) · 4 storeys, 18/20 m · block: bis 1900
  b66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.33, sill: 2 },
  // 5 (L) · 5 storeys, 16/17 m · block: 1981-1990
  b5: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.88 },
  // 67 (R) · 5 storeys, 16/16 m · block: bis 1900
  b67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 2+4 (L) · 4 storeys, 14/21 m · block: 1981-1990
  b2: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.07 },
  // 1 (L) · 7 storeys, 20/23 m · block: 1981-1990
  b1: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
