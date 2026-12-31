// Berlin Life — muellerstrasse/houses: how every house of Müllerstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 121 (R) · 5 storeys, 19/23 m · block: 1941-1950
  m121: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 122 (R) · 6 storeys, 20/23 m · block: 1941-1950
  m122: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.00 },
  // 58 (L) · 5 storeys, 18/25 m · block: 1901-1910 · monument 09030403
  m58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 122A (R) · 6 storeys, 20/24 m · block: 1941-1950
  m122a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.04 },
  // 122B (R) · 6 storeys, 20/24 m · block: 1941-1950
  m122b: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.04 },
  // 122C (R) · 6 storeys, 20/23 m · block: 1941-1950
  m122c: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.00 },
  // 56+57+57A (L) · 4 storeys, 18/25 m · block: 1901-1910 · monument 09030304
  m56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 55A (L) · 6 storeys, 20/22 m · block: 1901-1910
  m55a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.08, sill: 2 },
  // 123 (R) · 3 storeys, 13/14 m · block: 1941-1950 · Müllerhalle
  m123: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 54+55 (L) · 5 storeys, 19/23 m · block: 1901-1910
  m54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 126 (R) · 5 storeys, 19/25 m · block: 1971-1980
  m126: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 53 (L) · 6 storeys, 20/24 m · block: 1921-1930
  m53: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 126A (R) · 5 storeys, 21/21 m · block: 1971-1980
  m126a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.18 },
  // 52 (L) · 5 storeys, 23/27 m · block: 1921-1930
  m52: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.57 },
  // 127 (R) · 2 storeys, 12/12 m · block: 1971-1980
  m127: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 51A (L) · 5 storeys, 16/19 m · block: 1921-1930
  m51a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.88 },
  // 127A (R) · 7 storeys, 20/23 m · block: 1971-1980
  m127a: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.70 },
  // 51 (L) · 6 storeys, 20/20 m · block: 1921-1930
  m51: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 128 (R) · 8 storeys, 5/27 m · block: 1971-1980
  m128: { body: 'slab', col: '#cfc6b2', base: 'shop' },
  // 50 (L) · 3 storeys, 13/15 m · block: 1921-1930
  m50: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 4.30 },
  // 128A (R) · 7 storeys, 24/24 m · block: 1971-1980
  m128a: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.17 },
  // 49B (L) · 5 storeys, 21/23 m · block: 1921-1930
  m49b: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 4.00 },
  // 129 (R) · 5 storeys, 19/22 m · block: 1971-1980
  m129: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.65 },
  // 49 (L) · 2 storeys, 8/13 m · block: 1921-1930 · monument 09030303
  m49: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.00 },
  // 130 (R) · 5 storeys, 22/22 m · block: 1971-1980
  m130: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.35 },
  // ? (L) · 1 storeys, 4/4 m · block: 1921-1930 · monument 09030303
  mx_1: { body: 'punch', col: '#cfc6b2', base: 'punch' },
  // 131 (R) · 5 storeys, 21/24 m · block: 1901-1910
  m131: { body: 'stucco', col: '#a2624c', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 47A (L) · 5 storeys, 19/22 m · block: 1921-1930
  m47a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.57 },
  // 131A (R) · 5 storeys, 22/23 m · block: 1901-1910
  m131a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 46 (L) · 6 storeys, 22/22 m · block: 1921-1930 · Parkgarage Schillerpark Center
  m46: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.56 },
  // 132 (R) · 5 storeys, 21/24 m · block: 1901-1910
  m132: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 133 (R) · 5 storeys, 21/21 m · block: 1901-1910
  m133: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 133A (R) · 5 storeys, 21/23 m · block: 1901-1910
  m133a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 133B (R) · 5 storeys, 20/23 m · block: 1901-1910
  m133b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // ? (L) · 1 storeys, 6/9 m · block: ? · monument 09030399
  mx_2: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 134 (R) · 5 storeys, 19/23 m · block: 1901-1910
  m134: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 134A (R) · 5 storeys, 20/23 m · block: 1901-1910
  m134a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // ? (L) · 1 storeys, 4/5 m · block: ?
  mx_3: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 135 (R) · 5 storeys, 21/24 m · block: 1901-1910
  m135: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // ? (L) · 1 storeys, 4/5 m · block: ?
  mx_4: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // Seestraße 94 (R) · 6 storeys, 22/28 m · block: 1901-1910 · Cineplex Alhambra
  mx_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // ? (L) · 1 storeys, 4/5 m · block: ?
  mx_6: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // Seestraße 93A (L) · 1 storeys, 4/6 m · block: ?
  mx_7: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 41+41A (L) · 1 storeys, 4/14 m · block: bis 1900
  m41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 137 (R) · 5 storeys, 21/25 m · block: bis 1900
  m137: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // ? (L) · 1 storeys, 4/15 m · block: bis 1900
  mx_8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 40B (L) · 4 storeys, 15/19 m · block: bis 1900
  m40b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 138 (R) · 5 storeys, 21/24 m · block: bis 1900
  m138: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 40 (L) · 6 storeys, 6/28 m · block: bis 1900
  m40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 138A (R) · 5 storeys, 21/24 m · block: bis 1900
  m138a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 138B (R) · 3 storeys, 12/12 m · block: bis 1900
  m138b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 39 (L) · 5 storeys, 22/25 m · block: bis 1900
  m39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // 138C (R) · 5 storeys, 22/22 m · block: bis 1900
  m138c: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 138D (R) · 5 storeys, 19/21 m · block: bis 1900
  m138d: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 38 (L) · 5 storeys, 18/22 m · block: bis 1900
  m38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 139 (R) · 5 storeys, 20/24 m · block: bis 1900
  m139: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 37 (L) · 5 storeys, 20/26 m · block: 1981-1990
  m37: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.88 },
  // 141 (R) · 5 storeys, 19/20 m · block: 1901-1910 · Cittipoint
  m141: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 36 (L) · 6 storeys, 25/27 m · block: 1981-1990
  m36: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.16 },
  // 142 (R) · 5 storeys, 23/26 m · block: 1901-1910
  m142: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.55, sill: 2 },
  // 143 (R) · 3 storeys, 20/21 m · block: 1901-1910
  m143: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 35 (L) · 4 storeys, 18/18 m · block: 1981-1990
  m35: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.47 },
  // 34A (L) · ? storeys, 20/20 m · block: 1981-1990
  m34a: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 34 (L) · 7 storeys, 22/25 m · block: bis 1900
  m34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.83, sill: 2 },
  // 144 (R) · 5 storeys, 23/25 m · block: 1901-1910
  m144: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 145 (R) · 6 storeys, 22/25 m · block: 1901-1910
  m145: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 32A+33 (L) · 7 storeys, 8/26 m · block: bis 1900
  m32a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 145A (R) · 5 storeys, 20/20 m · block: 1901-1910
  m145a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 32 (L) · 5 storeys, 18/18 m · block: bis 1900
  m32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.48, sill: 2 },
  // 31 (L) · 5 storeys, 20/21 m · block: bis 1900
  m31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 30A (L) · ? storeys, 3/3 m · block: bis 1900
  m30a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 30A (L) · 5 storeys, 15/25 m · block: bis 1900
  m30a_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 30 (L) · 5 storeys, 22/23 m · block: bis 1900
  m30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // 29 (L) · 5 storeys, 19/24 m · block: bis 1900
  m29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 28 (L) · 5 storeys, 20/25 m · block: bis 1900
  m28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // ? (R) · 1 storeys, 4/4 m · block: 1901-1910 · The Noir · monument 09030306
  mx_9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 150 (R) · 2 storeys, 9/10 m · block: 1901-1910
  m150: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 151 (R) · 5 storeys, 23/25 m · block: 1901-1910
  m151: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 152 (R) · 5 storeys, 22/23 m · block: 1901-1910
  m152: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // ? (L) · 1 storeys, 3/3 m · block: ?
  mx_10: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 153 (R) · 5 storeys, 22/31 m · block: 1901-1910
  m153: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 153A+154 (R) · 5 storeys, 23/23 m · block: 1901-1910
  m153a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 25 (L) · 4 storeys, 17/17 m · block: 1961-1970
  m25: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.20 },
  // 155 (R) · 5 storeys, 21/21 m · block: 1901-1910
  m155: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 156 (R) · 2 storeys, 3/8 m · block: 1901-1910
  m156: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 156A (R) · 5 storeys, 22/24 m · block: 1901-1910
  m156a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.47, sill: 2 },
  // 156B (R) · 6 storeys, 8/23 m · block: 1901-1910
  m156b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 156C (R) · 5 storeys, 20/24 m · block: 1901-1910
  m156c: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 23 (L) · 6 storeys, 21/21 m · block: 1981-1990
  m23: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.30 },
  // 156D (R) · 5 storeys, 16/16 m · block: 1901-1910
  m156d: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.98, sill: 2 },
  // 156D+157 (R) · 5 storeys, 21/21 m · block: 1901-1910
  m156d_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 22A (L) · 5 storeys, 19/22 m · block: 1981-1990
  m22a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.60 },
  // 22 (L) · 6 storeys, 22/25 m · block: 1981-1990
  m22: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // Gerichtstraße 46 (L) · 5 storeys, 19/20 m · block: 1981-1990
  mx_11: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 158 (R) · 3 storeys, 16/17 m · block: bis 1900 · monument 09030307
  m158: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 4 storeys, 20/23 m · block: bis 1900 · monument 09030307
  mx_12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 159A (R) · 6 storeys, 23/23 m · block: bis 1900
  m159a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.68, sill: 2 },
  // 160 (R) · 5 storeys, 22/22 m · block: bis 1900
  m160: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 161 (R) · 5 storeys, 32/34 m · block: bis 1900 · St. Joseph · Wilhelm Rincklake, Wilhelm Frydag · neo-romanesque · monument 09030407
  m161: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 162 (R) · 5 storeys, 22/22 m · block: bis 1900
  m162: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 162A (R) · 2 storeys, 9/8 m · block: bis 1900
  m162a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 163 (R) · 6 storeys, 24/24 m · block: bis 1900 · monument 09030408
  m163: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 163A (R) · 6 storeys, 20/25 m · block: bis 1900
  m163a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.18, sill: 2 },
  // 15+16 (L) · 6 storeys, 17/25 m · block: 1901-1910
  m15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 163B (R) · 5 storeys, 20/20 m · block: bis 1900
  m163b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 164 (R) · 5 storeys, 18/18 m · block: bis 1900
  m164: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // 165 (R) · 5 storeys, 17/19 m · block: bis 1900
  m165: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.13, sill: 2 },
  // 165A (R) · 7 storeys, 21/24 m · block: bis 1900
  m165a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 166 (R) · 7 storeys, 22/23 m · block: bis 1900
  m166: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.88, sill: 2 },
  // 166A (R) · 7 storeys, 20/24 m · block: bis 1900
  m166a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 167 (R) · 5 storeys, 22/24 m · block: bis 1900
  m167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 12 (L) · ? storeys, 37/37 m · block: 1901-1910
  m12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 170 (R) · 8 storeys, 28/30 m · block: bis 1900
  m170: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 170A (R) · 5 storeys, 21/23 m · block: bis 1900
  m170a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 171+172 (R) · 5 storeys, 22/26 m · block: bis 1900
  m171: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 7 (L) · 6 storeys, 22/31 m · block: bis 1900 · Bayer AG
  m7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // 173 (R) · 5 storeys, 22/26 m · block: bis 1900
  m173: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 174 (R) · 6 storeys, 22/22 m · block: bis 1900
  m174: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.58, sill: 2 },
  // 6 (L) · 5 storeys, 21/25 m · block: bis 1900
  m6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 178+179A+179B+180 (R) · 2 storeys, 24/24 m · block: ? · Bayer AG Berlin · colour #c9c7c0 (OSM)
  m178: { body: 'modern', col: '#c9c7c0', base: 'shop', h0: 4.6, st: 4.60, roof: '#e4e1d8' },
  // Reinickendorfer Straße 123 (L) · 1 storeys, 7/9 m · block: ? · Fritz Bornemann · monument 09020006
  mx_13: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // Sellerstraße 31 (R) · 6 storeys, 5/33 m · block: ? · colour #beb8a6 (OSM)
  mx_14: { body: 'modern', col: '#beb8a6', base: 'modern' },
  // Schulzendorfer Straße 1 (L) · 7 storeys, 5/27 m · block: 1971-1980 · colour #ffffff (OSM)
  mx_15: { body: 'slab', col: '#ffffff', base: 'shop' },
  // 3 (L) · 7 storeys, 21/22 m · block: 1971-1980
  m3: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
  // 3A (L) · 7 storeys, 21/21 m · block: 1971-1980
  m3a: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.78 },
  // 1 (L) · 7 storeys, 21/22 m · block: 1971-1980
  m1: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
