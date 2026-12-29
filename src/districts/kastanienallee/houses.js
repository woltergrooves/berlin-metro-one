// Berlin Life — kastanienallee/houses: how every house of Kastanienallee looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 1 (R) · 5 storeys, 22/25 m · block: bis 1900 · monument 09050455 09065052
  k1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 2 (R) · 5 storeys, 21/23 m · block: bis 1900 · monument 09065052
  k2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 3 (R) · 5 storeys, 21/26 m · block: bis 1900 · monument 09065052
  k3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 4 (R) · 5 storeys, 21/23 m · block: bis 1900 · monument 09065052
  k4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 5 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09065052
  k5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 103 (L) · 6 storeys, 26/26 m · block: bis 1900 · monument 09065052 09065116
  k103: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.36, sill: 2 },
  // 102 (L) · 7 storeys, 25/25 m · block: bis 1900 · monument 09065052
  k102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 6 (R) · 5 storeys, 21/25 m · block: ? · monument 09065052
  k6: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.20 },
  // 101 (L) · 5 storeys, 20/22 m · block: bis 1900
  k101: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 100 (L) · 5 storeys, 21/24 m · block: bis 1900
  k100: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 7 (R) · 2 storeys, 11/20 m · block: ? · monument 09065052 09065178
  k7: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 99B (L) · 6 storeys, 21/21 m · block: bis 1900
  k99b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 98A+98B (L) · 7 storeys, 25/25 m · block: bis 1900
  k98a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 10 (R) · 5 storeys, 23/24 m · block: bis 1900 · monument 09065052 09065066
  k10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.57, sill: 2 },
  // 97 (L) · 6 storeys, 21/21 m · block: bis 1900
  k97: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.24, sill: 2 },
  // 11 (R) · 6 storeys, 23/23 m · block: bis 1900 · monument 09065052
  k11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 95+96 (L) · 5 storeys, 21/22 m · block: bis 1900
  k95: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 12 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09065052
  k12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 13+14 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09065052
  k13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 94 (L) · 6 storeys, 22/22 m · block: bis 1900
  k94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // 15 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09065052
  k15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 93 (L) · 6 storeys, 22/22 m · block: bis 1900
  k93: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 16+17 (R) · 5 storeys, 20/22 m · block: bis 1900 · monument 09065052
  k16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 91+92 (L) · 6 storeys, 22/25 m · block: bis 1900 · monument 09065052
  k91: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.54, sill: 2 },
  // 18 (R) · 5 storeys, 20/22 m · block: bis 1900 · monument 09065052
  k18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 90 (L) · 6 storeys, 22/24 m · block: bis 1900 · monument 09065052
  k90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 19+20 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09065052
  k19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 89 (L) · 6 storeys, 23/23 m · block: bis 1900 · monument 09065052
  k89: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 88 (L) · 6 storeys, 26/26 m · block: bis 1900 · monument 09065052
  k88: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.26, sill: 2 },
  // 21 (R) · 4 storeys, 22/25 m · block: bis 1900 · monument 09065052
  k21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 87 (L) · 6 storeys, 24/24 m · block: bis 1900 · monument 09065052
  k87: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.92, sill: 2 },
  // 22 (R) · 5 storeys, 17/21 m · block: bis 1900 · monument 09065052 09065075
  k22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.02, sill: 2 },
  // 23 (R) · 5 storeys, 22/25 m · block: bis 1900 · monument 09065052
  k23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 86 (L) · 4 storeys, 18/22 m · block: bis 1900 · monument 09065052
  k86: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 85 (L) · 5 storeys, 20/22 m · block: bis 1900 · monument 09065052
  k85: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 24 (R) · 5 storeys, 20/23 m · block: bis 1900 · monument 09065052
  k24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 25 (R) · 6 storeys, 25/27 m · block: bis 1900 · monument 09065052
  k25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 84 (L) · 4 storeys, 19/22 m · block: bis 1900 · monument 09065052
  k84: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 26 (R) · 5 storeys, 23/25 m · block: bis 1900 · monument 09065052
  k26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 83 (L) · 4 storeys, 18/22 m · block: bis 1900 · monument 09065052 09065101
  k83: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.47, sill: 2 },
  // 27 (R) · 5 storeys, 18/20 m · block: bis 1900 · monument 09065052
  k27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 28 (R) · 5 storeys, 22/22 m · block: bis 1900
  k28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 82 (L) · 4 storeys, 18/18 m · block: bis 1900
  k82: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.33, sill: 2 },
  // 29+30 (R) · 5 storeys, 22/22 m · block: bis 1900
  k29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 81 (L) · 4 storeys, 17/20 m · block: bis 1900
  k81: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.27, sill: 2 },
  // 31 (R) · 5 storeys, 19/22 m · block: bis 1900
  k31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 80 (L) · 4 storeys, 17/20 m · block: bis 1900
  k80: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.17, sill: 2 },
  // 79 (L) · 4 storeys, 22/25 m · block: bis 1900
  k79: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 32 (R) · 5 storeys, 22/25 m · block: bis 1900
  k32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 78 (L) · 4 storeys, 17/20 m · block: bis 1900
  k78: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 77 (L) · 3 storeys, 11/15 m · block: bis 1900 · monument 09065095
  k77: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 76 (L) · 4 storeys, 18/22 m · block: bis 1900
  k76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 75 (L) · 5 storeys, 25/25 m · block: bis 1900
  k75: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 33+34+35 (R) · 5 storeys, 20/24 m · block: bis 1900
  k33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 74 (L) · 5 storeys, 21/21 m · block: bis 1900
  k74: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 73 (L) · 5 storeys, 20/23 m · block: bis 1900
  k73: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 72 (L) · 5 storeys, 19/21 m · block: bis 1900
  k72: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 71 (L) · 4 storeys, 23/24 m · block: bis 1900 · monument 09065084
  k71: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 70 (L) · 5 storeys, 19/23 m · block: bis 1900
  k70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // Schwedter Straße 245 (R) · 6 storeys, 19/22 m · block: bis 1900
  kx_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.94, sill: 2 },
  // Schwedter Straße 28 (L) · 5 storeys, 18/23 m · block: bis 1900
  kx_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 36A (R) · 5 storeys, 22/25 m · block: bis 1900
  k36a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 37 (R) · 5 storeys, 20/23 m · block: bis 1900
  k37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 38 (R) · 6 storeys, 23/26 m · block: bis 1900
  k38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.76, sill: 2 },
  // 39 (R) · 6 storeys, 24/26 m · block: bis 1900
  k39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.84, sill: 2 },
  // 69 (L) · 5 storeys, 20/21 m · block: bis 1900
  k69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 40 (R) · 6 storeys, 24/26 m · block: bis 1900
  k40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 68 (L) · 5 storeys, 18/20 m · block: bis 1900
  k68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // 67 (L) · 5 storeys, 18/20 m · block: bis 1900
  k67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 41 (R) · 6 storeys, 21/23 m · block: bis 1900
  k41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 66 (L) · 5 storeys, 19/19 m · block: bis 1900
  k66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.68, sill: 2 },
  // 42 (R) · 7 storeys, 22/23 m · block: bis 1900
  k42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.95, sill: 2 },
  // 65 (L) · 5 storeys, 19/21 m · block: bis 1900
  k65: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 43 (R) · 4 storeys, 20/22 m · block: bis 1900
  k43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 44 (R) · 5 storeys, 17/18 m · block: bis 1900
  k44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.13, sill: 2 },
  // 63+64+63A+64A (L) · ? storeys, 21/21 m · block: bis 1900
  k63: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 45 (R) · 6 storeys, 21/20 m · block: bis 1900
  k45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 46 (R) · 6 storeys, 18/21 m · block: bis 1900
  k46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 62 (L) · 4 storeys, 24/24 m · block: bis 1900
  k62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 47 (R) · 5 storeys, 18/18 m · block: bis 1900
  k47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 61 (L) · 6 storeys, 22/25 m · block: bis 1900
  k61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 48 (R) · 5 storeys, 19/22 m · block: bis 1900
  k48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 60 (L) · 5 storeys, 19/23 m · block: bis 1900
  k60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 49 (R) · 5 storeys, 20/24 m · block: bis 1900
  k49: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 50 (R) · 5 storeys, 21/21 m · block: bis 1900
  k50: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 59 (L) · 5 storeys, 22/22 m · block: bis 1900
  k59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 51 (R) · 5 storeys, 21/22 m · block: bis 1900
  k51: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 58 (L) · 5 storeys, 19/23 m · block: bis 1900
  k58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 52 (R) · 6 storeys, 16/20 m · block: bis 1900
  k52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 57 (L) · 6 storeys, 19/24 m · block: bis 1900
  k57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 53 (R) · 6 storeys, 19/23 m · block: bis 1900
  k53: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.94, sill: 2 },
  // 56 (L) · 6 storeys, 21/24 m · block: bis 1900
  k56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 54 (R) · 6 storeys, 22/22 m · block: bis 1900
  k54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 55 (L) · 7 storeys, 24/25 m · block: bis 1900
  k55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // Fehrbelliner Straße 19, Fehrbelliner Straße 20 (L) · 6 storeys, 17/21 m · block: bis 1900
  kx_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
