// Berlin Life — frankfurter/houses: how every house of Frankfurter Allee looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 2+4+6+8+10+12+14 (R) · 8 storeys, 10/37 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f2: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 16 (R) · 8 storeys, 29/32 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f16: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.43 },
  // 18 (R) · 7 storeys, 8/30 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f18: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 22 (R) · 7 storeys, 31/33 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f22: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 4.37 },
  // 24 (R) · 8 storeys, 30/30 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f24: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.59 },
  // 26 (R) · 7 storeys, 6/27 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  f26: { body: 'fifties', col: '#cfc6b2', base: 'fifties' },
  // Niederbarnimstraße 1 (R) · 8 storeys, 29/29 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  fx_1: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.46 },
  // Niederbarnimstraße 26 (R) · 5 storeys, 19/23 m · block: bis 1900
  fx_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 29 (L) · 5 storeys, 25/25 m · block: bis 1900
  f29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 28+30+32+34 (R) · 8 storeys, 26/26 m · block: bis 1900
  f28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.04, sill: 2 },
  // 31 (L) · 5 storeys, 24/24 m · block: bis 1900
  f31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 33 (L) · 5 storeys, 23/26 m · block: bis 1900
  f33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 37+35+31A (L) · ? storeys, 22/30 m · block: bis 1900
  f37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 36A+36B+36C (R) · 7 storeys, 22/22 m · block: bis 1900
  f36a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.97, sill: 2 },
  // 39 (L) · 5 storeys, 22/25 m · block: bis 1900
  f39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 40 (R) · 5 storeys, 23/32 m · block: bis 1900 · monument 09045075
  f40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 41 (L) · 5 storeys, 19/22 m · block: bis 1900
  f41: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 42 (R) · 5 storeys, 22/25 m · block: bis 1900
  f42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 43 (L) · 5 storeys, 23/23 m · block: bis 1900
  f43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.55, sill: 2 },
  // 44 (R) · 7 storeys, 19/19 m · block: 1981-1990
  f44: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 45 (L) · 5 storeys, 20/22 m · block: bis 1900
  f45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 47 (L) · 5 storeys, 20/22 m · block: bis 1900
  f47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 46A+46B+48 (R) · 6 storeys, 19/20 m · block: 1981-1990
  f46a: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.84 },
  // 49 (L) · 5 storeys, 22/22 m · block: bis 1900
  f49: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 50 (R) · 4 storeys, 16/19 m · block: 1981-1990
  f50: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.93 },
  // 51 (L) · 5 storeys, 20/25 m · block: bis 1900
  f51: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // Colbestraße 3 (R) · 5 storeys, 19/22 m · block: 1991-2000
  fx_3: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 52 (R) · 4 storeys, 16/20 m · block: 1991-2000
  f52: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.93 },
  // 53 (L) · 5 storeys, 23/23 m · block: bis 1900
  f53: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 54 (R) · 8 storeys, 20/26 m · block: 1991-2000
  f54: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 55 (L) · 5 storeys, 23/23 m · block: bis 1900
  f55: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 56 (R) · 8 storeys, 24/24 m · block: 1991-2000
  f56: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.83 },
  // 60 (R) · 5 storeys, 20/23 m · block: 1991-2000
  f60: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.88 },
  // 59+57 (L) · 6 storeys, 24/25 m · block: bis 1900
  f59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.92, sill: 2 },
  // 61 (L) · 5 storeys, 19/23 m · block: bis 1900
  f61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 62+64+68 (R) · 7 storeys, 22/23 m · block: bis 1900
  f62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.87, sill: 2 },
  // 63 (L) · 5 storeys, 20/24 m · block: bis 1900
  f63: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 65 (L) · 5 storeys, 20/22 m · block: bis 1900
  f65: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 70 (R) · 4 storeys, 21/21 m · block: bis 1900
  f70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 67 (L) · 5 storeys, 20/24 m · block: bis 1900
  f67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 69 (L) · 8 storeys, 29/29 m · block: 1991-2000 · Plaza Frankfurter Allee
  f69: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.53 },
  // 72+74+76 (R) · 7 storeys, 23/23 m · block: 1981-1990
  f72: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.00 },
  // 77A+77+75A+75+73D+73C+73B+73A+71B+71A+71 (L) · 7 storeys, 24/30 m · block: 1991-2000 · Plaza Frankfurter Allee
  f77a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 78 (R) · 5 storeys, 21/24 m · block: 1981-1990
  f78: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 80 (R) · 5 storeys, 20/22 m · block: 1981-1990
  f80: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.88 },
  // 82 (R) · 5 storeys, 21/23 m · block: 1981-1990 · monument 09045091 09045092
  f82: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.05 },
  // 84 (R) · 5 storeys, 22/28 m · block: 1981-1990 · monument 09045091 09045093
  f84: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.25 },
  // Finowstraße 39 (R) · 8 storeys, 24/26 m · block: 1981-1990
  fx_4: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.79 },
  // 87+85+83+81+79 (L) · 8 storeys, 25/25 m · block: 1981-1990
  f87: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.93 },
  // 86+86A+86B+86C (R) · 8 storeys, 25/26 m · block: 1981-1990 · colour #b3b1aa (OSM)
  f86: { body: 'slab', col: '#b3b1aa', base: 'shop', h0: 4.6, st: 2.97 },
  // Waldeyerstraße 12 (L) · 5 storeys, 19/22 m · block: 1981-1990
  fx_5: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.68 },
  // 90+92 (R) · 8 storeys, 26/26 m · block: 1901-1910
  f90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 89 (L) · 8 storeys, 25/25 m · block: 1981-1990
  f89: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.94 },
  // 91 (L) · 5 storeys, 22/22 m · block: 1981-1990
  f91: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.38 },
  // 94+94A (R) · 8 storeys, 25/25 m · block: 1901-1910
  f94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.97, sill: 2 },
  // 93 (L) · 5 storeys, 21/23 m · block: 1981-1990
  f93: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.07 },
  // 96 (R) · 5 storeys, 21/23 m · block: 1901-1910 · monument 09045097
  f96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 95+97 (L) · 8 storeys, 25/25 m · block: 1981-1990 · colour #dcc88e (OSM)
  f95: { body: 'slab', col: '#dcc88e', base: 'shop', h0: 4.6, st: 2.93 },
  // 98 (R) · 6 storeys, 0/25 m · block: 1901-1910
  f98: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 100 (R) · 7 storeys, 23/24 m · block: 1901-1910
  f100: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.02, sill: 2 },
  // 102 (R) · 5 storeys, 20/24 m · block: bis 1900
  f102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 111 (L) · 7 storeys, 18/30 m · block: ? · Ring-Center 1
  f111: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 104+106+106A (R) · 8 storeys, 25/26 m · block: bis 1900
  f104: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.93, sill: 2, roof: '#4a4a48' },
  // ? (L) · 1 storeys, 5/5 m · block: ? · Ladenzeile · colour #85552e (OSM) · monument 09010007
  fx_6: { body: 'modern', col: '#85552e', base: 'shop' },
  // 108 (R) · 5 storeys, 21/21 m · block: bis 1900
  f108: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 113 (L) · 5 storeys, 6/27 m · block: ? · Ring-Center Berlin II
  f113: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 115 (L) · 4 storeys, 24/24 m · block: ? · Ring-Center Berlin II
  f115: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // ? (L) · 1 storeys, 4/4 m · block: ? · Ring-Center Berlin II
  fx_7: { body: 'modern', col: '#cfc6b2', base: 'shop' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
