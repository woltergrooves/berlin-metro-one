// Berlin Life — brunnenstrasse/houses: how every house of Brunnenstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 105 (L) · 1 storeys, 4/4 m · 1941 · colour #a2624c (OSM) · monument 09030345
  b105: { body: 'brickold', col: '#a2624c', base: 'shop' },
  // 104 (L) · 6 storeys, 18/18 m · block: 1981-1990
  b104: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 103 (L) · 6 storeys, 18/22 m · block: 1981-1990
  b103: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.72 },
  // Ramlerstraße 38 (L) · 6 storeys, 18/21 m · block: 1981-1990
  bx_1: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.70 },
  // 102 (L) · 7 storeys, 5/22 m · block: 1981-1990
  b102: { body: 'slab', col: '#cfc6b2', base: 'shop' },
  // 101 (L) · 7 storeys, 16/21 m · block: 1981-1990
  b101: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 100 (L) · 7 storeys, 22/22 m · block: 1981-1990
  b100: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.85 },
  // 99 (L) · 7 storeys, 21/21 m · block: 1981-1990
  b99: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.75 },
  // 97+98 (L) · 7 storeys, 21/21 m · block: 1981-1990
  b97: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 96 (L) · 7 storeys, 21/21 m · block: 1981-1990
  b96: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
  // 95 (L) · 7 storeys, 21/22 m · block: 1981-1990
  b95: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.72 },
  // 93+94 (L) · 7 storeys, 21/21 m · block: 1981-1990
  b93: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
  // 91+92 (L) · 7 storeys, 21/22 m · block: 1981-1990
  b91: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.75 },
  // 90 (L) · 7 storeys, 21/22 m · block: 1981-1990
  b90: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.75 },
  // 87 (L) · 1 storeys, 7/8 m · block: 1981-1990 · Lidl
  b87: { body: 'punch', col: '#cfc6b2', base: 'punch' },
  // 110C (R) · 13 storeys, 52/51 m · block: ?
  b110c: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.91 },
  // ? (R) · ? storeys, 3/3 m · block: ?
  bx_2: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 85 (L) · 3 storeys, 10/10 m · block: 1981-1990
  b85: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 84 (L) · 3 storeys, 13/13 m · block: 1981-1990
  b84: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.40 },
  // 111 (R) · 5 storeys, 20/25 m · block: ?
  b111: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.88 },
  // 83 (L) · 3 storeys, 11/17 m · block: 1981-1990
  b83: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.40 },
  // 111A (R) · 7 storeys, 20/23 m · block: 1991-2000
  b111a: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 111B+111C (R) · 7 storeys, 21/23 m · block: 1991-2000
  b111b: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 79 (L) · 4 storeys, 11/22 m · block: 1981-1990
  b79: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.70 },
  // 111D+111E (R) · 7 storeys, 21/24 m · block: 1991-2000
  b111d: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 78 (L) · 7 storeys, 21/21 m · block: 1981-1990
  b78: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.77 },
  // 111F+111G (R) · 7 storeys, 20/23 m · block: 1991-2000
  b111f: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 77 (L) · 7 storeys, 18/22 m · block: 1981-1990
  b77: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // Voltastraße 1 (R) · 7 storeys, 23/23 m · block: 1991-2000
  bx_4: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.13 },
  // Lortzingstraße 42 (L) · 7 storeys, 19/25 m · block: 1981-1990
  bx_5: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 112 (R) · 5 storeys, 19/22 m · block: 1981-1990
  b112: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.68 },
  // ? (L) · 1 storeys, 7/7 m · block: 1981-1990
  bx_6: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 113 (R) · 5 storeys, 20/21 m · block: 1981-1990
  b113: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.80 },
  // 114 (R) · 5 storeys, 20/21 m · block: 1981-1990
  b114: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.80 },
  // 115 (R) · 4 storeys, 19/24 m · block: 1981-1990 · monument 09030363
  b115: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // ? (L) · 1 storeys, 4/4 m · block: 1981-1990
  bx_7: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 116 (R) · 7 storeys, 21/21 m · block: 1981-1990
  b116: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.70 },
  // 117 (R) · 6 storeys, 22/25 m · block: 1981-1990
  b117: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.54 },
  // 70+71 (L) · 6 storeys, 8/23 m · block: 1981-1990
  b70: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 118 (R) · 7 storeys, 21/21 m · block: 1981-1990
  b118: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
  // 69 (L) · 7 storeys, 24/24 m · block: 1981-1990
  b69: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.17 },
  // Demminer Straße 32 (L) · 7 storeys, 23/34 m · block: ?
  bx_8: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.08 },
  // ? (L) · 1 storeys, 6/6 m · block: 1971-1980
  bx_9: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 120 (R) · 8 storeys, 21/21 m · block: 1981-1990
  b120: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 66 (L) · 1 storeys, 7/7 m · block: 1971-1980
  b66: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 121 (R) · 5 storeys, 18/18 m · block: 1981-1990
  b121: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.25 },
  // ? (L) · 1 storeys, 7/7 m · block: 1971-1980
  bx_10: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 122 (R) · 7 storeys, 22/22 m · block: 1981-1990
  b122: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.87 },
  // ? (L) · 1 storeys, 5/5 m · block: 1971-1980
  bx_11: { body: 'punch', col: '#cfc6b2', base: 'punch' },
  // 125 (R) · 7 storeys, 27/28 m · block: 1981-1990
  b125: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.67 },
  // ? (L) · 1 storeys, 4/4 m · block: 1971-1980
  bx_12: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 128 (R) · 7 storeys, 26/29 m · block: gemischte Baualtersklasse
  b128: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.62 },
  // Stralsunder Straße 61 (L) · 8 storeys, 22/32 m · block: 1981-1990
  bx_13: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 129 (R) · 6 storeys, 19/19 m · block: gemischte Baualtersklasse
  b129: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.86 },
  // 57 (L) · 8 storeys, 30/30 m · block: 1981-1990
  b57: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 3.69 },
  // 131+132 (R) · 6 storeys, 19/19 m · block: gemischte Baualtersklasse
  b131: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.86 },
  // 56 (L) · 8 storeys, 28/28 m · block: 1981-1990
  b56: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.36 },
  // 133 (R) · 6 storeys, 18/18 m · block: gemischte Baualtersklasse
  b133: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 55 (L) · 8 storeys, 29/29 m · block: 1981-1990
  b55: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.51 },
  // 134 (R) · 6 storeys, 20/20 m · block: gemischte Baualtersklasse
  b134: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.06 },
  // 54 (L) · 8 storeys, 29/29 m · block: 1981-1990
  b54: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.46 },
  // 135+136 (R) · 6 storeys, 20/23 m · block: gemischte Baualtersklasse
  b135: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.98 },
  // 53 (L) · 8 storeys, 26/27 m · block: 1981-1990
  b53: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.09 },
  // 49 (L) · ? storeys, 26/26 m · block: gemischte Baualtersklasse · monument 09040270
  b49: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 47 (L) · 4 storeys, 16/19 m · block: gemischte Baualtersklasse
  b47: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.73 },
  // 141 (R) · 6 storeys, 17/19 m · block: bis 1900
  b141: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2, roof: '#b3b1aa' },
  // 142 (R) · 5 storeys, 16/16 m · block: bis 1900
  b142: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.77, sill: 2 },
  // 143 (R) · 5 storeys, 16/17 m · block: bis 1900
  b143: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.75, sill: 2 },
  // 144 (R) · 5 storeys, 23/24 m · block: bis 1900
  b144: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2, roof: '#a85a48' },
  // 46 (L) · 7 storeys, 23/26 m · block: bis 1900
  b46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.03, sill: 2 },
  // 145 (R) · 6 storeys, 20/23 m · block: bis 1900
  b145: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2, roof: '#a85a48' },
  // 45 (L) · 5 storeys, 21/24 m · block: bis 1900
  b45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 44 (L) · 5 storeys, 20/24 m · block: bis 1900
  b44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // Rheinsberger Straße 9 (R) · 5 storeys, 21/24 m · block: bis 1900
  bx_14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2, roof: '#a85a48' },
  // Rheinsberger Straße 11 (L) · 5 storeys, 21/22 m · block: bis 1900
  bx_15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 146 (R) · 5 storeys, 18/22 m · block: bis 1900
  b146: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2, roof: '#a85a48' },
  // 43 (L) · 4 storeys, 20/23 m · block: bis 1900
  b43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 147 (R) · 4 storeys, 16/19 m · block: bis 1900
  b147: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 42 (L) · 6 storeys, 18/20 m · block: bis 1900
  b42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.74, sill: 2 },
  // 148 (R) · 4 storeys, 16/19 m · block: bis 1900
  b148: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 41 (L) · 4 storeys, 18/20 m · block: bis 1900
  b41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.43, sill: 2 },
  // 149+150 (R) · 5 storeys, 18/23 m · block: bis 1900
  b149: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 40 (L) · 6 storeys, 18/20 m · block: bis 1900
  b40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 151 (R) · 5 storeys, 20/25 m · block: bis 1900
  b151: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 39 (L) · 4 storeys, 16/20 m · block: bis 1900
  b39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.67, sill: 2 },
  // 152 (R) · 5 storeys, 22/22 m · block: bis 1900
  b152: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.43, sill: 2 },
  // 38 (L) · 4 storeys, 18/20 m · block: bis 1900
  b38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.33, sill: 2 },
  // 153 (R) · 5 storeys, 22/23 m · block: bis 1900
  b153: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 37 (L) · 4 storeys, 17/19 m · block: bis 1900
  b37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 36 (L) · 5 storeys, 18/20 m · block: bis 1900
  b36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 154 (R) · 4 storeys, 16/22 m · block: bis 1900
  b154: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 35 (L) · 5 storeys, 19/21 m · block: bis 1900
  b35: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 155 (R) · 4 storeys, 15/20 m · block: bis 1900
  b155: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 156 (R) · 4 storeys, 12/17 m · block: bis 1900 · monument 09011289
  b156: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 34 (L) · 4 storeys, 14/20 m · block: bis 1900 · monument 09011288
  b34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 157 (R) · 5 storeys, 19/22 m · block: bis 1900
  b157: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 33 (L) · 3 storeys, 12/17 m · block: bis 1900
  b33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 158 (R) · 5 storeys, 20/20 m · block: bis 1900
  b158: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // ? (L) · 4 storeys, 16/19 m · block: bis 1900
  bx_16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 159 (R) · 5 storeys, 19/21 m · block: bis 1900
  b159: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // Anklamer Straße 14B (L) · 6 storeys, 22/23 m · block: bis 1900
  bx_17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 160 (R) · 7 storeys, 22/26 m · block: bis 1900
  b160: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2, roof: '#b3b1aa' },
  // 161 (R) · 5 storeys, 20/23 m · block: bis 1900
  b161: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 30 (L) · 6 storeys, 17/20 m · block: bis 1900
  b30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 162 (R) · 4 storeys, 16/22 m · block: bis 1900
  b162: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 29 (L) · 6 storeys, 20/23 m · block: bis 1900
  b29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.06, sill: 2 },
  // 28 (L) · 6 storeys, 20/24 m · block: bis 1900
  b28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // 163 (R) · 4 storeys, 18/22 m · block: bis 1900
  b163: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 164 (R) · 5 storeys, 21/24 m · block: bis 1900
  b164: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 27 (L) · 5 storeys, 21/25 m · block: bis 1900
  b27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 25A (L) · ? storeys, 3/3 m · block: bis 1900
  b25a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 165 (R) · 6 storeys, 20/23 m · block: bis 1900
  b165: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.04, sill: 2 },
  // 166 (R) · 6 storeys, 20/23 m · block: bis 1900
  b166: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.02, sill: 2 },
  // 26 (L) · 5 storeys, 20/24 m · block: bis 1900
  b26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 167 (R) · 5 storeys, 18/20 m · block: bis 1900
  b167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 25+25A (L) · 6 storeys, 22/25 m · block: bis 1900
  b25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 168 (R) · 5 storeys, 19/21 m · block: bis 1900
  b168: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 169 (R) · 4 storeys, 17/19 m · block: bis 1900
  b169: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 170 (R) · 5 storeys, 19/20 m · block: bis 1900
  b170: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 24 (L) · 6 storeys, 22/24 m · block: bis 1900 · monument 09011303
  b24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 171 (R) · 5 storeys, 22/22 m · block: bis 1900
  b171: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 23 (L) · 4 storeys, 12/17 m · block: bis 1900
  b23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2, roof: '#524646' },
  // 22 (L) · 4 storeys, 13/17 m · block: bis 1900 · monument 09011302
  b22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.73, sill: 2, roof: '#c75d4d' },
  // 172 (R) · 5 storeys, 18/21 m · block: bis 1900
  b172: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 19+21 (L) · 5 storeys, 24/30 m · 1903 · Lachmann;Zauber · monument 09090038
  b19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 173 (R) · 5 storeys, 23/26 m · block: bis 1900
  b173: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.55, sill: 2 },
  // 175+176 (R) · 5 storeys, 19/22 m · block: bis 1900
  b175: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2, roof: '#4a4a48' },
  // 177 (R) · 6 storeys, 19/23 m · block: bis 1900
  b177: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.84, sill: 2 },
  // 178 (R) · 6 storeys, 23/24 m · block: bis 1900
  b178: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.64, sill: 2 },
  // 179 (R) · 5 storeys, 21/21 m · block: bis 1900
  b179: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 180 (R) · 5 storeys, 18/21 m · block: bis 1900
  b180: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 181 (R) · 6 storeys, 20/22 m · block: bis 1900 · monument 09080358
  b181: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 182 (R) · 6 storeys, 20/23 m · block: bis 1900
  b182: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 183 (R) · 5 storeys, 20/22 m · block: bis 1900
  b183: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 184 (R) · 5 storeys, 19/22 m · block: bis 1900
  b184: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 13 (L) · 5 storeys, 25/26 m · block: bis 1900
  b13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (L) · ? storeys, 3/3 m · block: bis 1900
  bx_18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 12 (L) · 7 storeys, 21/24 m · block: bis 1900
  b12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.72, sill: 2 },
  // 11 (L) · 6 storeys, 20/23 m · block: bis 1900
  b11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.04, sill: 2 },
  // 186 (R) · 5 storeys, 19/22 m · block: bis 1900
  b186: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 187 (R) · 5 storeys, 19/24 m · block: bis 1900
  b187: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 10 (L) · 5 storeys, 18/22 m · block: bis 1900
  b10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 188+189+190 (R) · 6 storeys, 25/27 m · block: bis 1900 · monument 09080366
  b188: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 9 (L) · 5 storeys, 18/19 m · block: bis 1900
  b9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 8 (L) · 5 storeys, 18/21 m · block: bis 1900
  b8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.25, sill: 2 },
  // 7 (L) · 5 storeys, 22/25 m · block: bis 1900
  b7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 191 (R) · 4 storeys, 20/20 m · block: bis 1900
  b191: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 6 (L) · 5 storeys, 19/23 m · block: bis 1900
  b6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 192+193 (R) · 7 storeys, 20/22 m · block: bis 1900
  b192: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 5 (L) · 5 storeys, 21/23 m · block: bis 1900 · monument 09011301
  b5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 194 (R) · 7 storeys, 23/27 m · block: bis 1900
  b194: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.05, sill: 2 },
  // 4 (L) · 5 storeys, 21/21 m · block: bis 1900
  b4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 195 (R) · 5 storeys, 23/27 m · block: bis 1900
  b195: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 3 (L) · 6 storeys, 21/22 m · block: bis 1900
  b3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // ? (R) · 5 storeys, 25/25 m · block: bis 1900
  bx_19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 2 (L) · ? storeys, 25/25 m · block: bis 1900
  b2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 1+2 (L) · 8 storeys, 23/27 m · block: bis 1900
  b1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 196 (R) · 5 storeys, 19/24 m · block: bis 1900
  b196: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
