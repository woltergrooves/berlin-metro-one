// Berlin Life — turmstrasse/houses: how every house of Turmstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Beusselstraße 77 (R) · 7 storeys, 22/24 m · block: 1951-1960
  tx_1: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.92 },
  // 61 (R) · 6 storeys, 5/20 m · block: 1951-1960
  t61: { body: 'fifties', col: '#cfc6b2', base: 'shop' },
  // 60 (L) · 1 storeys, 5/6 m · block: bis 1900
  t60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 62 (R) · 5 storeys, 19/21 m · block: 1951-1960
  t62: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.63 },
  // 59 (L) · 1 storeys, 5/6 m · block: bis 1900
  t59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 63 (R) · 6 storeys, 21/22 m · block: 1951-1960
  t63: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.26 },
  // 57+58 (L) · 2 storeys, 8/8 m · block: bis 1900
  t57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 64 (R) · 5 storeys, 20/22 m · block: 1951-1960
  t64: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.82 },
  // 56 (L) · 2 storeys, 8/8 m · block: bis 1900
  t56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 65 (R) · 3 storeys, 8/23 m · block: 1951-1960 · Ärztehaus
  t65: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 55 (L) · 5 storeys, 22/22 m · block: bis 1900
  t55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 66 (R) · 5 storeys, 21/22 m · block: bis 1900
  t66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 54 (L) · 5 storeys, 20/22 m · block: bis 1900
  t54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 67 (R) · 6 storeys, 23/23 m · block: bis 1900
  t67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 53 (L) · 5 storeys, 20/23 m · block: bis 1900
  t53: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 68+68A+68B (R) · 8 storeys, 22/22 m · block: bis 1900
  t68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 52 (L) · 5 storeys, 19/19 m · block: bis 1900
  t52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 51 (L) · 5 storeys, 22/22 m · block: bis 1900
  t51: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 70 (R) · 6 storeys, 20/25 m · block: bis 1900
  t70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // 50 (L) · 2 storeys, 10/10 m · block: bis 1900
  t50: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 71 (R) · 5 storeys, 20/20 m · block: bis 1900
  t71: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 49 (L) · 5 storeys, 21/22 m · block: bis 1900
  t49: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 72+73 (R) · 6 storeys, 21/21 m · block: bis 1900
  t72: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.26, sill: 2 },
  // 48+48A+48B+48C+48D (L) · 5 storeys, 21/24 m · block: bis 1900
  t48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 74 (R) · 5 storeys, 21/22 m · block: bis 1900
  t74: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 47A (L) · 6 storeys, 20/22 m · block: bis 1900
  t47a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 47 (L) · 5 storeys, 20/23 m · block: bis 1900
  t47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 75 (R) · 5 storeys, 22/23 m · block: ? · monument 09050437
  t75: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.40 },
  // 46 (L) · 5 storeys, 20/23 m · block: bis 1900
  t46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 45 (L) · 5 storeys, 21/24 m · block: bis 1900
  t45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 44 (L) · 5 storeys, 23/26 m · block: bis 1900
  t44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 43 (L) · 1 storeys, 6/6 m · block: bis 1900 · Eurogida
  t43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 76 (R) · 6 storeys, 23/26 m · block: bis 1900 · monument 09050354
  t76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.64, sill: 2 },
  // 42 (L) · ? storeys, 10/10 m · block: bis 1900 · Bio Company
  t42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 42 (L) · 2 storeys, 13/13 m · block: bis 1900 · Bio Company
  t42_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 76A (R) · 6 storeys, 23/28 m · block: bis 1900 · monument 09050354
  t76a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 41 (L) · 3 storeys, 13/13 m · block: 1901-1910 · Bolu
  t41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 77 (R) · 6 storeys, 16/20 m · block: 1971-1980
  t77: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 77 (R) · ? storeys, 8/8 m · block: 1971-1980
  t77_2: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 78 (R) · 6 storeys, 21/25 m · block: 1971-1980
  t78: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 39 (L) · 4 storeys, 18/19 m · block: 1901-1910 · TSP Service Center
  t39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 38 (L) · 5 storeys, 23/27 m · block: 1901-1910 · monument 09050352
  t38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 79 (R) · 5 storeys, 22/22 m · block: 1971-1980
  t79: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.32 },
  // 80 (R) · 6 storeys, 22/24 m · block: 1971-1980
  t80: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.40 },
  // 37 (L) · 5 storeys, 20/21 m · block: 1901-1910
  t37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 36 (L) · 5 storeys, 22/22 m · block: 1901-1910
  t36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.45, sill: 2 },
  // 81 (R) · 5 storeys, 21/24 m · block: 1971-1980
  t81: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.07 },
  // 35A (L) · 5 storeys, 23/23 m · block: 1901-1910
  t35a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.53, sill: 2, roof: '#b3b1aa' },
  // 82 (R) · 5 storeys, 18/22 m · block: 1971-1980
  t82: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.45 },
  // 83 (R) · 6 storeys, 22/23 m · block: 1971-1980
  t83: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.52 },
  // 85 (R) · 3 storeys, 12/15 m · block: 1971-1980
  t85: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.90 },
  // ? (R) · 1 storeys, 6/6 m · block: ?
  tx_2: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 34 (L) · 7 storeys, 26/28 m · block: bis 1900
  t34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 33 (L) · 7 storeys, 21/28 m · block: bis 1900
  t33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.75, sill: 2 },
  // 33 (L) · ? storeys, 24/24 m · block: bis 1900
  t33_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 32 (L) · 7 storeys, 22/25 m · block: bis 1900
  t32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.98, sill: 2 },
  // 31 (L) · 5 storeys, 20/21 m · block: bis 1900
  t31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 29 (L) · 5 storeys, 23/28 m · block: 1981-1990
  t29: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.57 },
  // Stromstraße 10B (R) · 1 storeys, 4/4 m · block: ? · colour #708090 (OSM) · monument 09040275
  tx_5: { body: 'modern', col: '#708090', base: 'shop' },
  // 25 (L) · 2 storeys, 21/24 m · block: ?
  t25: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 25 (L) · ? storeys, 24/24 m · block: ? · monument 09050337
  t25_2: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 24 (L) · 6 storeys, 28/29 m · block: bis 1900
  t24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (L) · 4 storeys, 18/20 m · block: ? · monument 09050312
  tx_6: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 22 (L) · 3 storeys, 13/13 m · block: ? · Staatsanwaltschaft Berlin · monument 09050350
  t22: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.15 },
  // ? (L) · 4 storeys, 3/21 m · block: ? · monument 09050350
  tx_7: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // ? (R) · 1 storeys, 4/4 m · block: ? · monument 09040275
  tx_8: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 20 (L) · 6 storeys, 19/21 m · block: 1951-1960
  t20: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 2.84 },
  // 19 (L) · 6 storeys, 20/23 m · block: 1951-1960
  t19: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // 85B (R) · 2 storeys, 10/10 m · block: bis 1900 · Sporthalle des ASV
  t85b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 18 (L) · 6 storeys, 18/22 m · block: 1951-1960
  t18: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 17 (L) · 6 storeys, 19/20 m · block: 1951-1960
  t17: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.86 },
  // 86 (R) · 4 storeys, 23/24 m · block: bis 1900 · monument 09050353
  t86: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 2 storeys, 8/8 m · block: bis 1900 · monument 09050353
  tx_9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 15 (L) · 4 storeys, 18/23 m · block: bis 1900
  t15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 2 storeys, 9/9 m · block: bis 1900 · monument 09050353
  tx_10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 14 (L) · 5 storeys, 20/23 m · block: bis 1900
  t14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 13 (L) · 5 storeys, 21/24 m · block: bis 1900
  t13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 12 (L) · 5 storeys, 20/22 m · block: bis 1900
  t12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 11 (L) · 5 storeys, 20/22 m · block: bis 1900
  t11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 10 (L) · 5 storeys, 20/24 m · block: bis 1900
  t10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // Wilsnacker Straße 5 (R) · 2 storeys, 11/18 m · block: ? · monument 09050361
  tx_11: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 9 (L) · 5 storeys, 20/23 m · block: bis 1900
  t9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 7+8 (L) · 6 storeys, 20/20 m · block: bis 1900
  t7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 6 (L) · 6 storeys, 20/26 m · block: bis 1900
  t6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // Pritzwalker Straße 1 (L) · 7 storeys, 21/26 m · block: 1951-1960
  tx_12: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.75 },
  // 4 (L) · 6 storeys, 27/27 m · block: 1951-1960 · monument 09050349
  t4: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.48 },
  // 3 (L) · 6 storeys, 21/21 m · block: 1951-1960
  t3: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.32 },
  // 1+2 (L) · 8 storeys, 21/24 m · block: 1951-1960
  t1: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 2.70 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
