// Berlin Life — bergmannstrasse/houses: how every house of Bergmannstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Mehringdamm 69 (L) · 5 storeys, 16/20 m · block: bis 1900
  bx_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.95, sill: 2 },
  // Mehringdamm 73 (R) · 5 storeys, 22/23 m · block: bis 1900 · monument 09030715 09030716
  bx_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 112 (L) · 6 storeys, 18/20 m · block: bis 1900
  b112: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 1 (R) · 4 storeys, 19/22 m · block: bis 1900 · colour #e5d2aa (OSM) · monument 09030715
  b1: { body: 'stucco', col: '#e5d2aa', base: 'stucco', h0: 4.6, st: 4.60, sill: 2, roof: '#8f7560' },
  // 111 (L) · 6 storeys, 18/22 m · block: bis 1900
  b111: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 110 (L) · 6 storeys, 20/24 m · block: bis 1900
  b110: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2, roof: '#8f7560' },
  // 2 (R) · 5 storeys, 21/23 m · block: bis 1900 · monument 09030715
  b2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 109 (L) · 5 storeys, 22/25 m · block: bis 1900
  b109: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2, roof: '#8f7560' },
  // 3 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09030715
  b3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 108 (L) · 5 storeys, 19/23 m · block: bis 1900 · colour #e4e1d8 (OSM)
  b108: { body: 'stucco', col: '#e4e1d8', base: 'stucco', h0: 4.6, st: 3.70, sill: 2, roof: '#8f7560' },
  // 4 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09030715
  b4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 107 (L) · 5 storeys, 21/26 m · block: bis 1900 · colour #e4e1d8 (OSM)
  b107: { body: 'stucco', col: '#e4e1d8', base: 'stucco', h0: 4.6, st: 4.20, sill: 2, roof: '#8f7560' },
  // 106 (L) · 5 storeys, 22/23 m · block: bis 1900 · colour #ffe0a0 (OSM)
  b106: { body: 'stucco', col: '#ffe0a0', base: 'stucco', h0: 4.6, st: 4.28, sill: 2, roof: '#8f7560' },
  // 105 (L) · 5 storeys, 18/24 m · block: bis 1900 · colour #ffe0a0 (OSM)
  b105: { body: 'stucco', col: '#ffe0a0', base: 'stucco', h0: 4.6, st: 3.48, sill: 2, roof: '#b3b1aa' },
  // 5 (R) · ? storeys, 16/16 m · block: bis 1900 · colour #ffe0a0 (OSM)
  b5: { body: 'stucco', col: '#ffe0a0', base: 'stucco', sill: 2 },
  // 5 (R) · 6 storeys, 22/22 m · block: bis 1900 · colour #ffe0a0 (OSM)
  b5_2: { body: 'stucco', col: '#ffe0a0', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 104 (L) · 5 storeys, 21/23 m · block: bis 1900 · colour #e4e1d8 (OSM)
  b104: { body: 'stucco', col: '#e4e1d8', base: 'stucco', h0: 4.6, st: 4.07, sill: 2, roof: '#b3b1aa' },
  // 103 (L) · 6 storeys, 23/24 m · block: bis 1900 · colour #ff9e6b (OSM)
  b103: { body: 'stucco', col: '#ff9e6b', base: 'stucco', h0: 4.6, st: 3.60, sill: 2, roof: '#b3b1aa' },
  // 102 (L) · 4 storeys, 23/24 m · block: bis 1900 · colour #90abd1 (OSM)
  b102: { body: 'stucco', col: '#90abd1', base: 'stucco', h0: 4.6, st: 4.60, sill: 2, roof: '#b3b1aa' },
  // 8 (R) · 5 storeys, 22/22 m · block: bis 1900 · monument 09030459 09030461
  b8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 101 (L) · 5 storeys, 20/23 m · block: bis 1900 · colour #ffffdc (OSM)
  b101: { body: 'stucco', col: '#ffffdc', base: 'stucco', h0: 4.6, st: 3.80, sill: 2, roof: '#8f7560' },
  // 9 (R) · 5 storeys, 21/21 m · block: bis 1900 · monument 09030459 09030462
  b9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 100 (L) · 5 storeys, 20/24 m · block: bis 1900 · colour #ffffdc (OSM)
  b100: { body: 'stucco', col: '#ffffdc', base: 'stucco', h0: 4.6, st: 3.90, sill: 2, roof: '#8f7560' },
  // 10 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030459
  b10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // Nostitzstraße 36 (L) · 5 storeys, 20/24 m · block: bis 1900 · colour #d2b48c (OSM)
  bx_3: { body: 'stucco', col: '#d2b48c', base: 'stucco', h0: 4.6, st: 3.93, sill: 2, roof: '#8f7560' },
  // 11 (R) · 5 storeys, 21/23 m · block: bis 1900
  b11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 99 (L) · 5 storeys, 19/21 m · block: bis 1900
  b99: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 98 (L) · 5 storeys, 21/24 m · block: bis 1900
  b98: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 12 (R) · 5 storeys, 21/23 m · block: bis 1900 · monument 09030459
  b12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 97 (L) · 5 storeys, 22/24 m · block: bis 1900
  b97: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 13 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09030459
  b13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 96 (L) · 6 storeys, 23/23 m · block: bis 1900
  b96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 14 (R) · 7 storeys, 19/24 m · block: bis 1900
  b14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 95 (L) · 5 storeys, 21/23 m · block: bis 1900
  b95: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 15 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09030459
  b15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 94 (L) · 5 storeys, 21/23 m · block: bis 1900
  b94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 16 (R) · 5 storeys, 21/23 m · block: bis 1900 · monument 09030459
  b16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 17 (R) · 5 storeys, 21/25 m · block: bis 1900 · monument 09030459
  b17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 93 (L) · 5 storeys, 21/23 m · block: bis 1900
  b93: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 18 (R) · 5 storeys, 22/24 m · block: bis 1900 · monument 09030459
  b18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.22, sill: 2 },
  // 92 (L) · 5 storeys, 22/22 m · block: bis 1900
  b92: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 19 (R) · 6 storeys, 22/25 m · block: bis 1900 · monument 09030459
  b19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // 91 (L) · 5 storeys, 22/24 m · block: bis 1900
  b91: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 90 (L) · 5 storeys, 22/24 m · block: bis 1900
  b90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 89 (L) · 5 storeys, 20/23 m · block: bis 1900
  b89: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 20 (R) · 5 storeys, 20/22 m · block: bis 1900
  b20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 88 (L) · 6 storeys, 23/25 m · block: bis 1900
  b88: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 21 (R) · 5 storeys, 20/22 m · block: bis 1900
  b21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 22 (R) · 5 storeys, 21/22 m · block: bis 1900
  b22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 23 (R) · 7 storeys, 23/26 m · block: bis 1900
  b23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // Friesenstraße 1 (R) · 7 storeys, 23/25 m · block: bis 1900
  bx_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.08, sill: 2 },
  // Marheinekeplatz 15 (L) · 2 storeys, 8/8 m · block: ? · Marheineke Markthalle
  bx_5: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.80 },
  // 25 (R) · 6 storeys, 24/24 m · block: bis 1900
  b25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.96, sill: 2 },
  // 26 (R) · 6 storeys, 24/24 m · block: bis 1900
  b26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 27 (R) · 6 storeys, 24/24 m · block: bis 1900
  b27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.86, sill: 2 },
  // 28+29 (R) · 3 storeys, 15/17 m · block: bis 1900 · monument 09031077
  b28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 1 storeys, 8/10 m · block: bis 1900 · monument 09031077
  bx_6: { body: 'stucco', col: '#a2624c', base: 'stucco', sill: 2 },
  // 30 (R) · 6 storeys, 25/28 m · block: bis 1900
  b30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 31 (R) · 6 storeys, 24/24 m · block: bis 1900
  b31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.86, sill: 2 },
  // 32 (R) · 6 storeys, 24/25 m · block: bis 1900
  b32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 39 (R) · 2 storeys, 10/11 m · block: bis 1900 · monument 09046149
  b39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 71+72 (L) · 5 storeys, 23/29 m · block: ?
  b71: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.50 },
  // ? (R) · 1 storeys, 3/6 m · block: bis 1900 · Fleur Wüst Berlin · monument 09046149
  bx_7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // Baerwaldstraße 36, Baerwaldstraße 37 (L) · 3 storeys, 16/16 m · block: ?
  bx_8: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 70 (L) · 5 storeys, 23/23 m · block: bis 1900
  b70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 69 (L) · 5 storeys, 21/24 m · block: bis 1900
  b69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // ? (R) · 1 storeys, 19/19 m · block: bis 1900 · monument 09046149
  bx_9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 68 (L) · 5 storeys, 21/24 m · block: bis 1900
  b68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 67 (L) · 5 storeys, 20/26 m · block: bis 1900
  b67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 66 (L) · 5 storeys, 21/24 m · block: bis 1900
  b66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 42 (R) · 1 storeys, 6/7 m · block: bis 1900 · monument 09046150
  b42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // ? (R) · 2 storeys, 7/9 m · block: bis 1900 · monument 09046150
  bx_10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 43 (R) · 2 storeys, 13/15 m · block: bis 1900 · monument 09046150
  b43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 60+64 (L) · 4 storeys, 22/32 m · block: bis 1900 · monument 09031078
  b60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 1 storeys, 4/12 m · block: bis 1900 · monument 09046150
  bx_11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 59 (L) · 5 storeys, 23/24 m · block: bis 1900
  b59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 58 (L) · 5 storeys, 22/25 m · block: bis 1900
  b58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 57 (L) · 5 storeys, 22/24 m · block: bis 1900
  b57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.45, sill: 2 },
  // ? (R) · 2 storeys, 10/11 m · block: bis 1900 · monument 09046151
  bx_12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 56 (L) · 5 storeys, 22/24 m · block: bis 1900
  b56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 55 (L) · 3 storeys, 7/14 m · block: bis 1900
  b55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // ? (L) · 1 storeys, 4/8 m · block: bis 1900
  bx_13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 54 (L) · 5 storeys, 20/24 m · block: bis 1900
  b54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 45+46+47 (R) · 2 storeys, 8/9 m · block: bis 1900 · monument 09046151
  b45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 53 (L) · 5 storeys, 22/26 m · block: bis 1900
  b53: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // 52 (L) · 5 storeys, 26/26 m · block: bis 1900
  b52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 1 storeys, 2/3 m · block: bis 1900 · monument 09046166
  bx_14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // Südstern 8 (R) · 2 storeys, 10/15 m · block: bis 1900 · monument 09046166
  bx_15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
