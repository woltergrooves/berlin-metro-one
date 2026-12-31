// Berlin Life — berliner/houses: how every house of Berliner Straße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Breite Straße 41 (L) · 4 storeys, 16/16 m · block: 2011-2015 · Fachärztezentrum Pankow
  bx_1: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.83 },
  // ? (L) · 4 storeys, 17/17 m · block: 2011-2015
  bx_2: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 1 (R) · 4 storeys, 16/21 m · block: bis 1900
  b1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.87, sill: 2 },
  // 2 (R) · 4 storeys, 16/20 m · block: bis 1900
  b2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.87, sill: 2 },
  // 3 (R) · 4 storeys, 14/15 m · block: bis 1900
  b3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.17, sill: 2 },
  // 4 (R) · 4 storeys, 14/15 m · block: bis 1900
  b4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 129 (L) · 6 storeys, 17/20 m · block: 2011-2015 · Reha Tagesklinik Pankow
  b129: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 5 (R) · 4 storeys, 16/16 m · block: bis 1900
  b5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 6 (R) · 4 storeys, 3/18 m · block: bis 1900
  b6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // ? (R) · 3 storeys, 14/16 m · block: bis 1900
  bx_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 8 (R) · 4 storeys, 17/19 m · block: bis 1900
  b8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 9 (R) · 1 storeys, 3/4 m · block: bis 1900 · Ramthun Polstermöbel
  b9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 10 (R) · 4 storeys, 16/19 m · block: bis 1900
  b10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 122 (L) · 4 storeys, 17/18 m · block: ?
  b122: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 11 (R) · 4 storeys, 16/18 m · block: bis 1900
  b11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 121+120 (L) · 4 storeys, 17/29 m · 1913 · Janusz-Korczak-Bibliothek · monument 09085259
  b121: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.27, sill: 2 },
  // 12 (R) · 4 storeys, 18/27 m · 1923 · monument 09085258
  b12: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.40 },
  // 13 (R) · 4 storeys, 18/19 m · block: bis 1900
  b13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 118+119 (L) · 4 storeys, 17/19 m · block: ?
  b118: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 117 (L) · 2 storeys, 10/11 m · block: ?
  b117: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 13A (R) · 4 storeys, 19/19 m · block: bis 1900
  b13a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 13B (R) · 4 storeys, 17/18 m · block: bis 1900
  b13b: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // ? (L) · 2 storeys, 8/13 m · 1905 · Schalthaus Berlin-Pankow · monument 09085341
  bx_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // Garbátyplatz 1, Garbátyplatz 2 (R) · 4 storeys, 17/17 m · block: bis 1900
  bx_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.23, sill: 2 },
  // ? (R) · 1 storeys, 7/7 m · block: ?
  bx_6: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // ? (R) · 1 storeys, 3/6 m · block: ? · U-Bahn Gleichrichterwerk Pankow
  bx_7: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // ? (R) · 1 storeys, 3/14 m · block: ? · U-Bahn Gleichrichterwerk Pankow
  bx_8: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // ? (R) · 1 storeys, 2/2 m · block: gemischte Baualtersklasse
  bx_9: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 15 (R) · 2 storeys, 13/14 m · block: gemischte Baualtersklasse
  b15: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // Kissingenstraße 1, Kissingenstraße 1A (L) · 4 storeys, 20/20 m · block: 1901-1910
  bx_10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 16 (R) · 4 storeys, 20/20 m · block: gemischte Baualtersklasse
  b16: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 17 (R) · 3 storeys, 10/12 m · block: gemischte Baualtersklasse
  b17: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.85 },
  // 114 (L) · 4 storeys, 15/18 m · block: 1901-1910
  b114: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 18 (R) · 4 storeys, 16/18 m · block: gemischte Baualtersklasse
  b18: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.63 },
  // 113 (L) · 5 storeys, 16/20 m · block: 1901-1910
  b113: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.88, sill: 2 },
  // 19 (R) · 4 storeys, 15/17 m · block: gemischte Baualtersklasse
  b19: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.33 },
  // 112A (L) · 6 storeys, 21/26 m · block: 1901-1910
  b112a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 19A (R) · 4 storeys, 14/17 m · block: gemischte Baualtersklasse
  b19a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 20 (R) · 4 storeys, 13/17 m · block: gemischte Baualtersklasse
  b20: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.87 },
  // 112 (L) · 5 storeys, 18/23 m · block: 1951-1960
  b112: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.45 },
  // 111 (L) · 4 storeys, 18/19 m · block: 1951-1960
  b111: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.30 },
  // 20A+20B (R) · 6 storeys, 17/20 m · block: gemischte Baualtersklasse
  b20a: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 22 (R) · 5 storeys, 16/20 m · block: 1951-1960
  b22: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 2.88 },
  // 23 (L) · 4 storeys, 18/21 m · block: 1951-1960
  b23: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 4.53 },
  // ? (R) · 1 storeys, 4/4 m · block: 1951-1960
  bx_11: { body: 'fifties', col: '#cfc6b2', base: 'fifties' },
  // 21A (R) · 2 storeys, 8/9 m · block: gemischte Baualtersklasse
  b21a: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.90 },
  // ? (L) · 3 storeys, 12/12 m · block: 1951-1960
  bx_12: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.55 },
  // 25A+25 (L) · 6 storeys, 17/21 m · block: 1951-1960
  b25a: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 2.70 },
  // ? (L) · 5 storeys, 20/20 m · block: 1951-1960
  bx_13: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.82 },
  // 27 (L) · 2 storeys, 7/7 m · block: 1951-1960
  b27: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 29 (R) · 4 storeys, 18/21 m · block: 1951-1960
  b29: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.33 },
  // 30 (R) · 5 storeys, 16/21 m · block: 1951-1960
  b30: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.98 },
  // 31 (R) · 4 storeys, 18/21 m · block: 1951-1960
  b31: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.30 },
  // 103 (L) · 4 storeys, 17/21 m · block: 1971-1980
  b103: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.20 },
  // 102 (L) · 4 storeys, 18/18 m · block: 1971-1980
  b102: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.43 },
  // 101A (L) · 4 storeys, 16/18 m · block: 1971-1980
  b101a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.93 },
  // 101 (L) · 4 storeys, 16/19 m · block: 1971-1980
  b101: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.93 },
  // 100H (L) · 4 storeys, 15/15 m · block: ?
  b100h: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.60 },
  // 37 (R) · 5 storeys, 18/22 m · block: gemischte Baualtersklasse
  b37: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.25 },
  // 38 (R) · 5 storeys, 19/20 m · block: gemischte Baualtersklasse
  b38: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.57 },
  // 39 (R) · 4 storeys, 19/19 m · block: gemischte Baualtersklasse
  b39: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 40 (R) · 4 storeys, 15/19 m · block: gemischte Baualtersklasse
  b40: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.43 },
  // 42 (R) · 6 storeys, 19/19 m · block: 1901-1910
  b42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2 },
  // 45 (R) · 4 storeys, 15/18 m · block: 1901-1910
  b45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.43, sill: 2 },
  // 97+98 (L) · 5 storeys, 16/20 m · block: 1971-1980
  b97: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.80 },
  // 46 (R) · 4 storeys, 15/18 m · block: 1901-1910
  b46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.33, sill: 2 },
  // Elsa-Brändström-Straße 1 (L) · 4 storeys, 15/19 m · block: 1971-1980
  bx_14: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.53 },
  // 47 (R) · 4 storeys, 15/19 m · block: 1901-1910
  b47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.33, sill: 2 },
  // 48 (R) · 4 storeys, 15/19 m · block: 1901-1910
  b48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.37, sill: 2 },
  // 94 (L) · 4 storeys, 16/20 m · block: 1921-1930
  b94: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.87 },
  // 49A+49 (R) · 4 storeys, 16/19 m · block: 1901-1910
  b49a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // ? (R) · 1 storeys, 5/7 m · block: ? · China Town · monument 09050594
  bx_15: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 93 (L) · 4 storeys, 16/20 m · block: 1921-1930
  b93: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.73 },
  // 92 (L) · 4 storeys, 17/19 m · block: 1921-1930
  b92: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.20 },
  // ? (L) · 1 storeys, 11/13 m · block: ? · Le Minh
  bx_16: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 53 (R) · 4 storeys, 18/18 m · block: 1951-1960
  b53: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 91 (L) · 4 storeys, 18/20 m · block: 1931-1940
  b91: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.53 },
  // 54+54A (R) · 6 storeys, 14/17 m · block: 1951-1960 · Haus Esplanade
  b54: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 2.70 },
  // 90 (L) · 4 storeys, 17/20 m · block: 1931-1940
  b90: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.10 },
  // 55+56+57 (R) · 4 storeys, 14/17 m · block: 1951-1960
  b55: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.07 },
  // 89 (L) · 4 storeys, 16/21 m · block: 1931-1940
  b89: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.73 },
  // 88 (L) · 4 storeys, 18/19 m · block: 1921-1930
  b88: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.33 },
  // 58+59+60 (R) · 6 storeys, 21/21 m · block: 1981-1990
  b58: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.36 },
  // 87 (L) · 4 storeys, 13/19 m · block: 1921-1930
  b87: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.93 },
  // 61+62+63 (R) · 6 storeys, 21/22 m · block: 1981-1990
  b61: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.24 },
  // 86 (L) · 4 storeys, 18/18 m · block: 1931-1940
  b86: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 85 (L) · 4 storeys, 16/19 m · block: 1931-1940
  b85: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.73 },
  // 84 (L) · 4 storeys, 18/19 m · block: 1931-1940
  b84: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.40 },
  // 64+65+66+67 (R) · 6 storeys, 21/21 m · block: 1981-1990
  b64: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.20 },
  // 83 (L) · 8 storeys, 25/25 m · block: 1931-1940
  b83: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.97 },
  // 68 (R) · 5 storeys, 16/19 m · block: 1981-1990
  b68: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.77 },
  // ? (L) · 3 storeys, 10/10 m · block: bis 1900 · monument 09050578
  bx_17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 69A (R) · 4 storeys, 18/18 m · block: 1981-1990
  b69a: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 4.40 },
  // 81 (L) · 2 storeys, 10/13 m · block: bis 1900 · monument 09050578
  b81: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 70 (R) · 3 storeys, 10/21 m · block: 1981-1990
  b70: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.75 },
  // 72 (R) · 5 storeys, 16/20 m · block: 1981-1990
  b72: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.90 },
  // 80 (L) · 5 storeys, 19/19 m · block: bis 1900 · monument 09050578
  b80: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 79 (L) · 5 storeys, 22/22 m · block: bis 1900
  b79: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2 },
  // 78 (L) · 5 storeys, 20/21 m · block: bis 1900
  b78: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 73+74 (R) · 5 storeys, 17/16 m · block: 1981-1990
  b73: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.00 },
  // 75 (R) · 4 storeys, 19/22 m · block: 1981-1990
  b75: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 4.60 },
  // 77 (L) · 4 storeys, 16/20 m · block: 1901-1910
  b77: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.97, sill: 2 },
  // Schönhauser Allee 96, Schönhauser Allee 97 (R) · 5 storeys, 21/24 m · block: 1901-1910
  bx_18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // ? (R) · 1 storeys, 4/4 m · block: ? · monument 09050083
  bx_19: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // Schönhauser Allee 98 (R) · 5 storeys, 21/23 m · block: 1901-1910
  bx_20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 76 (L) · 4 storeys, 19/20 m · block: 1901-1910
  b76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // Wisbyer Straße 74, Schönhauser Allee 91 (L) · 5 storeys, 19/23 m · block: 1901-1910
  bx_21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // Schönhauser Allee 92, Schonensche Straße 1 (L) · 5 storeys, 21/24 m · block: 1901-1910
  bx_22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
