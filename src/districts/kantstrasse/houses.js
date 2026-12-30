// Berlin Life — kantstrasse/houses: how every house of Kantstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 56A (L) · 3 storeys, 12/13 m · block: 1981-1990 · monument 09096492
  k56a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 112+113+114 (R) · 7 storeys, 23/35 m · block: bis 1900 · Kant Center
  k112: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 55A+56 (L) · 6 storeys, 20/23 m · block: 1981-1990
  k55a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // 55 (L) · 5 storeys, 21/22 m · block: 1981-1990
  k55: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.03 },
  // 115 (R) · 6 storeys, 23/23 m · block: bis 1900
  k115: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 54 (L) · 6 storeys, 24/25 m · block: 1981-1990 · monument 09096234
  k54: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.94 },
  // 116 (R) · 5 storeys, 23/23 m · block: bis 1900
  k116: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 53 (L) · 6 storeys, 22/23 m · block: 1981-1990
  k53: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.42 },
  // 117+117A (R) · 5 storeys, 22/22 m · block: bis 1900
  k117: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 52 (L) · 7 storeys, 21/23 m · block: 1981-1990
  k52: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 118+119 (R) · 5 storeys, 22/24 m · block: bis 1900
  k118: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // 51 (L) · 5 storeys, 23/23 m · block: bis 1900
  k51: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 50 (L) · 8 storeys, 25/25 m · block: bis 1900
  k50: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 120+121 (R) · 6 storeys, 22/27 m · block: bis 1900
  k120: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.58, sill: 2 },
  // 122 (R) · 5 storeys, 23/26 m · block: bis 1900
  k122: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.57, sill: 2 },
  // 48 (L) · 6 storeys, 19/24 m · block: bis 1900
  k48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 123 (R) · 6 storeys, 20/20 m · block: bis 1900
  k123: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.14, sill: 2 },
  // 124+124A+124B (R) · 6 storeys, 21/25 m · block: bis 1900 · monument 09096236
  k124: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.22, sill: 2 },
  // 47 (L) · 5 storeys, 22/25 m · block: 1901-1910
  k47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 125 (R) · 5 storeys, 22/23 m · block: bis 1900 · monument 09096237
  k125: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 46 (L) · 5 storeys, 23/27 m · block: 1901-1910
  k46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 126 (R) · 8 storeys, 24/29 m · block: bis 1900 · Numa Stays · monument 09096238
  k126: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 44+45 (L) · 8 storeys, 20/28 m · block: 1901-1910
  k44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 43 (L) · 7 storeys, 24/26 m · block: 1901-1910
  k43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // 129+129A (R) · 8 storeys, 22/29 m · block: bis 1900
  k129: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // ? (R) · ? storeys, 11/13 m · block: bis 1900
  kx_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 41+42 (L) · 7 storeys, 23/23 m · block: 1901-1910
  k41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.05, sill: 2 },
  // 40 (L) · 7 storeys, 22/25 m · block: 1901-1910
  k40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2 },
  // 130 (R) · 6 storeys, 24/24 m · block: bis 1900
  k130: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // Leibnizstraße 70B (L) · 6 storeys, 4/20 m · block: 1901-1910
  kx_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 130B (R) · 6 storeys, 21/24 m · block: 1951-1960
  k130b: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 38 (L) · 7 storeys, 4/21 m · block: bis 1900
  k38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 131 (R) · 6 storeys, 20/21 m · block: 1951-1960
  k131: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.08 },
  // 37 (L) · 5 storeys, 26/26 m · block: bis 1900
  k37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 132 (R) · 6 storeys, 20/20 m · block: 1951-1960
  k132: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.12 },
  // 133 (R) · 5 storeys, 24/25 m · block: 1951-1960
  k133: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 36 (L) · 5 storeys, 22/27 m · block: bis 1900
  k36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.47, sill: 2 },
  // 134 (R) · 6 storeys, 25/25 m · block: 1951-1960
  k134: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.16 },
  // Wielandstraße 5A (L) · 8 storeys, 18/29 m · block: bis 1900
  kx_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 34 (L) · 5 storeys, 23/28 m · block: 1901-1910
  k34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.53, sill: 2 },
  // 134A+134B (R) · 6 storeys, 18/18 m · block: 1971-1980
  k134a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 33 (L) · 5 storeys, 23/27 m · block: 1901-1910
  k33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 32 (L) · 5 storeys, 24/28 m · block: 1901-1910
  k32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 135+136 (R) · 6 storeys, 3/20 m · block: 1971-1980 · monument 09096239
  k135: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 31 (L) · 5 storeys, 24/24 m · block: 1901-1910
  k31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 137 (R) · 8 storeys, 26/28 m · block: bis 1900 · Katharinenhof City West
  k137: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 137 (R) · ? storeys, 26/29 m · block: bis 1900 · Katharinenhof City West
  k137_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 30 (L) · 5 storeys, 22/25 m · block: bis 1900
  k30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 138 (R) · 5 storeys, 24/26 m · block: bis 1900
  k138: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 29 (L) · 6 storeys, 23/24 m · block: bis 1900
  k29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.72, sill: 2 },
  // 139 (R) · 6 storeys, 20/25 m · block: bis 1900
  k139: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.14, sill: 2 },
  // 28 (L) · 5 storeys, 23/28 m · block: bis 1900
  k28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 140 (R) · 5 storeys, 20/23 m · block: bis 1900
  k140: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 27 (L) · 5 storeys, 21/23 m · block: bis 1900
  k27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 141 (R) · 6 storeys, 23/25 m · block: bis 1900
  k141: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 26 (L) · 5 storeys, 20/23 m · block: bis 1900
  k26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 142 (R) · 6 storeys, 25/25 m · block: bis 1900
  k142: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.16, sill: 2 },
  // 25 (L) · 7 storeys, 20/22 m · block: bis 1900
  k25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 143 (R) · 2 storeys, 9/20 m · block: bis 1900
  k143: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 24 (L) · 6 storeys, 23/24 m · block: bis 1900
  k24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.74, sill: 2 },
  // 23 (L) · 5 storeys, 23/24 m · block: bis 1900
  k23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 144 (R) · 6 storeys, 26/26 m · block: bis 1900
  k144: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.26, sill: 2 },
  // 22 (L) · 6 storeys, 23/25 m · block: bis 1900
  k22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.76, sill: 2 },
  // 145 (R) · 5 storeys, 23/23 m · block: bis 1900
  k145: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // Savignyplatz 11 (R) · 5 storeys, 22/28 m · block: bis 1900
  kx_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // Savignyplatz 9, Savignyplatz 10 (L) · 7 storeys, 25/25 m · block: bis 1900 · monument 09096411
  kx_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // Savignyplatz 3 (L) · 5 storeys, 23/24 m · block: bis 1900
  kx_6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 146 (R) · 5 storeys, 24/24 m · block: bis 1900
  k146: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 21 (L) · 6 storeys, 23/24 m · block: bis 1900
  k21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 147 (R) · 6 storeys, 22/23 m · 1891 · C. Kaun
  k147: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // 148 (R) · 6 storeys, 24/24 m · block: bis 1900
  k148: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.86, sill: 2 },
  // 149 (R) · 6 storeys, 25/27 m · block: bis 1900
  k149: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.04, sill: 2 },
  // 17 (L) · 7 storeys, 21/21 m · block: bis 1900 · Living Berlin
  k17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.75, sill: 2 },
  // 150 (R) · 7 storeys, 23/24 m · block: bis 1900
  k150: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.05, sill: 2 },
  // 150A (R) · 8 storeys, 24/26 m · block: bis 1900
  k150a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.83, sill: 2 },
  // 151 (R) · 5 storeys, 18/18 m · block: bis 1900
  k151: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 152 (R) · 6 storeys, 20/21 m · block: bis 1900
  k152: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 153 (R) · 5 storeys, 21/25 m · block: bis 1900 · monument 09096244
  k153: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 154 (R) · 5 storeys, 22/23 m · block: bis 1900
  k154: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 14 (L) · 7 storeys, 23/23 m · block: 1981-1990
  k14: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.07 },
  // 154A (R) · 5 storeys, 22/24 m · block: bis 1900
  k154a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 13 (L) · 7 storeys, 26/28 m · block: 1981-1990 · monument 09096233
  k13: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.63 },
  // Fasanenstraße 81 (R) · 11 storeys, 11/43 m · block: ?
  kx_7: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 12 (L) · 6 storeys, 23/30 m · block: ? · Stage Theater des Westens · Bernhard Sehring · monument 09096231
  k12: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // Stadtbahnbogen 550, Stadtbahnbogen 551 (R) · 1 storeys, 7/7 m · block: ? · colour #EDB78B (OSM) · monument 09011323
  kx_8: { body: 'modern', col: '#EDB78B', base: 'shop', roof: '#685A57' },
  // 10 (L) · 9 storeys, 27/27 m · block: ? · Parkhaus am Zoo
  k10: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.85 },
  // 7 (L) · 1 storeys, 7/7 m · block: ? · HIT Ullrich · colour #d7cbbf (OSM) · monument 09011323
  k7: { body: 'modern', col: '#d7cbbf', base: 'shop' },
  // 160 (R) · 5 storeys, 15/15 m · block: ? · monument 09040517
  k160: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 6 (L) · 6 storeys, 25/29 m · 2018 · Zoom · colour #e4e1d8 (OSM)
  k6: { body: 'modern', col: '#e4e1d8', base: 'shop', h0: 4.6, st: 4.06 },
  // 162 (R) · 8 storeys, 29/31 m · block: bis 1900
  k162: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.54, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
