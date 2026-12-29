// Berlin Life — sonnenallee/houses: how every house of Sonnenallee looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 3+1 (L) · 5 storeys, 23/24 m · block: bis 1900
  s3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 6 (R) · 7 storeys, 23/25 m · block: bis 1900
  s6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // 5 (L) · 1 storeys, 5/8 m · block: bis 1900
  s5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 7 (L) · 5 storeys, 24/24 m · block: bis 1900
  s7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // ? (R) · 1 storeys, 4/4 m · block: bis 1900
  sx_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 12 (R) · 5 storeys, 18/22 m · block: bis 1900
  s12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 14 (R) · 5 storeys, 19/22 m · block: bis 1900
  s14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 13 (L) · 5 storeys, 19/22 m · block: gemischte Baualtersklasse
  s13: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // 16 (R) · 5 storeys, 23/23 m · block: bis 1900
  s16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 15 (L) · 5 storeys, 19/22 m · block: gemischte Baualtersklasse
  s15: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.68 },
  // 18 (R) · 5 storeys, 20/23 m · block: bis 1900
  s18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 20 (R) · 5 storeys, 22/22 m · block: bis 1900
  s20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 23+21A+21 (L) · 5 storeys, 17/17 m · 1955 · Helmut Ollk · monument 09090529
  s23: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.07 },
  // 22 (R) · 5 storeys, 21/23 m · block: bis 1900
  s22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.18, sill: 2 },
  // 24 (R) · 5 storeys, 22/22 m · block: bis 1900
  s24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.35, sill: 2 },
  // 26 (R) · 5 storeys, 20/22 m · block: bis 1900
  s26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 25 (L) · 5 storeys, 23/23 m · block: bis 1900
  s25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 27 (L) · 5 storeys, 23/26 m · block: bis 1900
  s27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 28 (R) · 5 storeys, 19/23 m · block: bis 1900
  s28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 29 (L) · 5 storeys, 24/24 m · block: bis 1900
  s29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 30 (R) · 5 storeys, 21/24 m · block: bis 1900
  s30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 33+31 (L) · 5 storeys, 22/22 m · block: bis 1900
  s33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.45, sill: 2 },
  // 32 (R) · 5 storeys, 20/23 m · block: bis 1900
  s32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 34 (R) · 5 storeys, 20/24 m · block: bis 1900
  s34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 35 (L) · 5 storeys, 21/21 m · block: 1901-1910
  s35: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 36 (R) · 5 storeys, 21/25 m · block: bis 1900
  s36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 37 (L) · 5 storeys, 21/24 m · block: 1901-1910
  s37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 38 (R) · 5 storeys, 20/24 m · block: bis 1900
  s38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 39 (L) · 5 storeys, 20/25 m · block: 1901-1910
  s39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 40 (R) · 5 storeys, 22/23 m · block: bis 1900
  s40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.45, sill: 2 },
  // 42 (R) · 5 storeys, 22/24 m · block: bis 1900
  s42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 43 (L) · 5 storeys, 21/23 m · block: 1901-1910
  s43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 44 (R) · 5 storeys, 19/23 m · block: bis 1900
  s44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 45 (L) · 5 storeys, 19/22 m · block: 1901-1910
  s45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 46 (R) · 5 storeys, 20/22 m · block: bis 1900
  s46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 48 (R) · 6 storeys, 4/22 m · block: bis 1900
  s48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 47 (L) · 5 storeys, 22/24 m · block: 1901-1910
  s47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 50 (R) · 5 storeys, 21/23 m · block: bis 1900
  s50: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 51 (L) · 5 storeys, 21/25 m · block: 1901-1910
  s51: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 52 (R) · 5 storeys, 20/22 m · block: bis 1900
  s52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 54 (R) · 5 storeys, 20/24 m · block: bis 1900
  s54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 55 (L) · 5 storeys, 19/23 m · block: 1901-1910
  s55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 56+58 (R) · 5 storeys, 24/24 m · block: bis 1900
  s56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 57 (L) · 1 storeys, 6/6 m · block: 1901-1910
  s57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 60 (R) · 5 storeys, 6/23 m · block: 1901-1910
  s60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 59 (L) · 6 storeys, 19/22 m · block: 1901-1910
  s59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 61 (L) · 5 storeys, 21/23 m · block: 1901-1910
  s61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 62 (R) · 5 storeys, 18/23 m · block: 1901-1910
  s62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.25, sill: 2 },
  // 63 (L) · 5 storeys, 21/24 m · block: 1901-1910
  s63: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 64 (R) · 5 storeys, 21/24 m · block: 1901-1910
  s64: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 65 (L) · 5 storeys, 21/25 m · block: 1901-1910
  s65: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 66 (R) · 5 storeys, 20/24 m · block: 1901-1910
  s66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 67 (L) · 5 storeys, 20/24 m · block: 1901-1910
  s67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 68 (R) · 2 storeys, 22/23 m · block: 1901-1910
  s68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 69 (L) · 6 storeys, 21/24 m · block: 1901-1910
  s69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.36, sill: 2 },
  // 70 (R) · 5 storeys, 23/23 m · block: 1901-1910 · monument 09090530
  s70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.55, sill: 2 },
  // 71 (L) · 5 storeys, 20/24 m · block: 1901-1910
  s71: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 72 (R) · 5 storeys, 20/25 m · block: 1901-1910
  s72: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 73 (L) · 5 storeys, 3/22 m · 1900
  s73: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 74 (R) · 5 storeys, 19/23 m · block: 1901-1910
  s74: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 75 (L) · 6 storeys, 20/24 m · block: 1901-1910
  s75: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 76 (R) · 6 storeys, 24/27 m · block: 1901-1910
  s76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 77 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s77: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 78 (R) · 6 storeys, 22/24 m · block: 1901-1910
  s78: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 80 (R) · 5 storeys, 19/22 m · block: 1901-1910
  s80: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 79 (L) · 6 storeys, 24/30 m · block: 1901-1910 · monument 09090531
  s79: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 82 (R) · 5 storeys, 19/22 m · block: 1901-1910
  s82: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 84 (R) · 5 storeys, 20/23 m · block: 1901-1910
  s84: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 83 (L) · 5 storeys, 19/22 m · block: 1901-1910
  s83: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 85 (L) · 6 storeys, 19/22 m · block: 1901-1910
  s85: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.94, sill: 2 },
  // 86+88 (R) · 7 storeys, 22/22 m · block: 1901-1910
  s86: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.93, sill: 2 },
  // 87 (L) · 5 storeys, 3/23 m · block: 1901-1910
  s87: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 90 (R) · 7 storeys, 19/23 m · block: 1901-1910 · Alkis Supermarkt
  s90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 92 (R) · 5 storeys, 20/25 m · block: 1901-1910
  s92: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 91 (L) · 5 storeys, 23/23 m · block: 1901-1910
  s91: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 94 (R) · 6 storeys, 21/24 m · block: 1901-1910
  s94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 93 (L) · 5 storeys, 19/22 m · block: 1901-1910
  s93: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 96 (R) · 5 storeys, 21/23 m · block: 1901-1910
  s96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 95 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s95: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 98 (R) · 5 storeys, 22/22 m · block: 1901-1910
  s98: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 97 (L) · 5 storeys, 24/24 m · block: 1901-1910
  s97: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 100 (R) · 6 storeys, 16/18 m · block: 1901-1910
  s100: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 99 (L) · 5 storeys, 21/24 m · 1900
  s99: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.05, sill: 2 },
  // 102 (R) · 5 storeys, 20/28 m · block: 1901-1910
  s102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.98, sill: 2 },
  // 101 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s101: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 103 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s103: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 104+106 (R) · 5 storeys, 23/23 m · block: 1901-1910
  s104: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 105 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s105: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // Erkstraße 14 (R) · 5 storeys, 19/20 m · block: gemischte Baualtersklasse
  sx_2: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.57 },
  // 107 (L) · 5 storeys, 24/30 m · 1901 · Polizeiabschnitt 54 · monument 09090532
  s107: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 110 (R) · 5 storeys, 23/23 m · block: gemischte Baualtersklasse
  s110: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.53 },
  // 112 (R) · 5 storeys, 19/23 m · block: gemischte Baualtersklasse
  s112: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // 114+116 (R) · 5 storeys, 24/25 m · 1903
  s114: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 118+120 (R) · 5 storeys, 21/25 m · block: gemischte Baualtersklasse
  s118: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.07 },
  // 122 (R) · 5 storeys, 24/25 m · block: gemischte Baualtersklasse
  s122: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 124 (R) · 5 storeys, 23/26 m · block: gemischte Baualtersklasse
  s124: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.57 },
  // 125 (L) · 5 storeys, 19/27 m · block: 1901-1910 · monument 09090440
  s125: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 126 (R) · 5 storeys, 21/28 m · block: 1901-1910
  s126: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 128 (R) · 5 storeys, 23/25 m · block: 1901-1910
  s128: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 130+132 (R) · 5 storeys, 21/27 m · block: 1901-1910 · monument 09090533
  s130: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 133+131+129+127 (L) · 5 storeys, 19/23 m · block: 1901-1910 · monument 09090440
  s133: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 134 (R) · 5 storeys, 18/23 m · block: bis 1900
  s134: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 135 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s135: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 136 (R) · 5 storeys, 18/22 m · block: bis 1900
  s136: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 137 (L) · 5 storeys, 21/24 m · block: 1901-1910
  s137: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.03, sill: 2 },
  // 138 (R) · 5 storeys, 18/21 m · block: bis 1900
  s138: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 139 (L) · 5 storeys, 20/23 m · block: 1901-1910
  s139: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 140 (R) · 5 storeys, 22/22 m · block: bis 1900
  s140: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.35, sill: 2 },
  // 141 (L) · 6 storeys, 23/23 m · block: 1901-1910
  s141: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.62, sill: 2 },
  // 142 (R) · 5 storeys, 20/23 m · block: bis 1900
  s142: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 144 (R) · 5 storeys, 20/24 m · block: 1901-1910
  s144: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 145 (L) · 5 storeys, 19/24 m · block: 1901-1910
  s145: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 146 (R) · 5 storeys, 22/24 m · block: 1901-1910
  s146: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.28, sill: 2 },
  // 149 (L) · 5 storeys, 19/23 m · block: 1901-1910
  s149: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.68, sill: 2 },
  // 147 (L) · 5 storeys, 19/23 m · block: 1901-1910
  s147: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
