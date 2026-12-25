// Berlin Life — kmallee/houses: how every house of Karl-Marx-Allee looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Alexanderstraße 9 (R) · 13 storeys, 55/59 m · 1964 · Haus des Lehrers · Hermann Henselmann · new_objectivity · monument 09011381
  kx_1: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.19, roof: '#828481' },
  // ? (R) · ? storeys, 3/8 m · block: ? · monument 09011381
  kx_2: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 1 (L) · 11 storeys, 39/41 m · block: ? · Haus der Statistik
  k1: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.40, roof: '#919692' },
  // 4+6+8+10 (R) · 10 storeys, 31/31 m · block: 1961-1970 · monument 09011369
  k4: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.98, roof: '#b3b1aa' },
  // 3 (L) · 6 storeys, 22/30 m · block: ? · Haus der Gesundheit · monument 09080428
  k3: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.50 },
  // 5+7+9+11 (L) · 10 storeys, 31/31 m · block: 1961-1970 · monument 09011369
  k5: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.96, roof: '#b3b1aa' },
  // 14+16+18+20 (R) · 10 storeys, 32/31 m · block: 1961-1970 · monument 09011369
  k14: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.99, roof: '#b3b1aa' },
  // 19+21+23+25 (L) · 10 storeys, 31/31 m · block: 1961-1970 · monument 09011369
  k19: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.94, roof: '#b3b1aa' },
  // 24+26+28+30 (R) · 10 storeys, 31/31 m · block: 1961-1970 · monument 09011369
  k24: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.98, roof: '#b3b1aa' },
  // 32 (R) · 2 storeys, 8/8 m · block: 1961-1970 · Camp4 · monument 09011369 09011370
  k32: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.30, roof: '#b3b1aa' },
  // 33 (L) · 2 storeys, 17/17 m · 1963 · Kino International · colour #f1f1e9 (OSM) · monument 09011369 09011370
  k33: { body: 'modern', col: '#f1f1e9', base: 'modern', h0: 4.6, st: 4.60, roof: '#f1f1e9' },
  // 34 (R) · 2 storeys, 10/11 m · block: 1961-1970 · Café Moskau · monument 09011369 09011370
  k34: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60, roof: '#b3b1aa' },
  // 35 (L) · 2 storeys, 8/8 m · block: 1961-1970 · monument 09011369 09011370
  k35: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // ? (R) · 1 storeys, 4/5 m · block: 1961-1970 · monument 09011369 09011370
  kx_3: { body: 'punch', col: '#cfc6b2', base: 'punch' },
  // 36 (R) · 2 storeys, 7/7 m · block: 1961-1970 · monument 09011369 09011370
  k36: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 38+40+42+44 (R) · 10 storeys, 31/31 m · block: 1961-1970 · monument 09011369
  k38: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.98 },
  // 45 (L) · 2 storeys, 10/11 m · block: 1961-1970 · Capitain Petzel · monument 09011369 09011370
  k45: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 46 (R) · 1 storeys, 8/7 m · block: 1961-1970 · nanobike Cube Store · monument 09011369 09011370
  k46: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // ? (R) · 2 storeys, 7/7 m · block: 1961-1970 · nanobike Cube Store · monument 09011369 09011370
  kx_4: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.80 },
  // 48+50+52 (R) · 8 storeys, 26/26 m · block: 1961-1970 · monument 09011369
  k48: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 3.00 },
  // 51+49+47 (L) · 8 storeys, 26/26 m · block: 1961-1970 · monument 09011369
  k51: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 3.04, roof: '#b3b1aa' },
  // Strausberger Platz 19 (R) · 13 storeys, 29/52 m · block: 1951-1960 · colour #b3b1aa (OSM) · monument 09085137 09085179
  kx_5: { body: 'fifties', col: '#b3b1aa', base: 'shop', h0: 4.6, st: 2.70 },
  // Strausberger Platz 1 (L) · 13 storeys, 28/53 m · block: 1951-1960 · Haus Berlin · colour #b3b1aa (OSM) · monument 09085137 09085179
  kx_6: { body: 'fifties', col: '#b3b1aa', base: 'shop', h0: 4.6, st: 2.70 },
  // Strausberger Platz 5, Strausberger Platz 4 (L) · 8 storeys, 31/31 m · block: 1951-1960 · monument 09085137 09085179
  kx_7: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.76, roof: '#b3b1aa' },
  // ? (L) · 8 storeys, 31/33 m · block: 1951-1960 · monument 09085137 09085179
  kx_8: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.74, roof: '#b3b1aa' },
  // Strausberger Platz 7 (L) · 8 storeys, 29/31 m · block: 1951-1960 · monument 09085137 09085179
  kx_9: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.46, roof: '#b3b1aa' },
  // Strausberger Platz 10 (R) · 10 storeys, 34/37 m · block: 1971-1980 · monument 09085137 09085179
  kx_10: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 3.26 },
  // Strausberger Platz 9 (L) · 10 storeys, 34/38 m · block: 1951-1960 · monument 09085137 09085179
  kx_11: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.31, roof: '#b3b1aa' },
  // 61+59 (L) · 9 storeys, 32/32 m · block: 1951-1960 · monument 09085137 09085172
  k61: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.45, roof: '#b3b1aa' },
  // 54+56+58+60+62+64+66+68 (R) · 9 storeys, 29/32 m · block: 1971-1980 · monument 09085137 09085172
  k54: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.06 },
  // 67+65+63 (L) · 8 storeys, 31/31 m · block: 1951-1960 · monument 09085137 09085172
  k67: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.79, roof: '#b3b1aa' },
  // Lebuser Straße 17 (L) · 8 storeys, 31/31 m · block: 1951-1960 · monument 09085137 09085172
  kx_12: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.74 },
  // Blumenstraße 49 (R) · 5 storeys, 22/22 m · block: 1981-1990
  kx_13: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.38 },
  // 69F+69E+69D+69C+69B+69A (L) · 10 storeys, 31/31 m · block: 1971-1980
  k69f: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.89, roof: '#96978f' },
  // 70A+70B+70C+70D+70E+70F+70G+70H+70I (R) · 10 storeys, 31/32 m · block: 1961-1970
  k70a: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.94 },
  // 72+74+76 (R) · 7 storeys, 8/29 m · block: 1951-1960 · monument 09085137 09085173
  k72: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 75+73+71 (L) · 8 storeys, 8/31 m · block: 1951-1960 · monument 09085137 09085173
  k75: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70, roof: '#a69f92' },
  // 78+80+82+84 (R) · 9 storeys, 10/37 m · block: 1951-1960 · monument 09085137 09085173
  k78: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 86+88+90 (R) · 7 storeys, 8/28 m · block: 1951-1960 · monument 09085137 09085173
  k86: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 91B+91A+91+89+87 (L) · 7 storeys, 8/32 m · block: 1951-1960 · monument 09085137 09085173
  k91b: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70, roof: '#a69f92' },
  // ? (L) · 1 storeys, 7/14 m · block: 1951-1960 · monument 09085137
  kx_14: { body: 'fifties', col: '#cfc6b2', base: 'fifties' },
  // 90A+90B+90C (R) · 8 storeys, 27/53 m · block: ?
  k90a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.21, roof: '#99948d' },
  // 93B+93A+93 (L) · 8 storeys, 29/29 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085174
  k93b: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.51, roof: '#9ca09b' },
  // 92+94+96+98+100 (R) · 7 storeys, 28/31 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085174
  k92: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.87 },
  // 103B+103A+103+101+99+97+95 (L) · 8 storeys, 30/31 m · block: 1951-1960 · stalinist_neoclassicism · colour #ffe0a0 (OSM) · monument 09085137 09085174
  k103b: { body: 'fifties', col: '#ffe0a0', base: 'shop', h0: 4.6, st: 3.61 },
  // 102+104 (R) · 5 storeys, 17/19 m · block: 1951-1960 · Laubenganghaus · Bauhaus · monument 09085137 09085177
  k102: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 105A+105 (L) · 8 storeys, 30/32 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085175
  k105a: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.57 },
  // 106 (R) · 8 storeys, 30/33 m · block: 1941-1950 · stalinist_neoclassicism · colour #ffe0a0 (OSM) · monument 09085137 09085175
  k106: { body: 'punch', col: '#ffe0a0', base: 'shop', h0: 4.6, st: 3.60 },
  // 109+107 (L) · 7 storeys, 24/27 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085175
  k109: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.32 },
  // 108+110 (R) · 7 storeys, 27/27 m · block: 1941-1950 · stalinist_neoclassicism · monument 09085137 09085175
  k108: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.77 },
  // 125+123+121+119+117+115+113+111 (L) · 9 storeys, 6/36 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085175
  k125: { body: 'fifties', col: '#cfc6b2', base: 'shop' },
  // 112+114+116+118 (R) · 9 storeys, 7/37 m · block: 1941-1950 · stalinist_neoclassicism · monument 09085137 09085175
  k112: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 120+122 (R) · 7 storeys, 29/32 m · block: 1941-1950 · stalinist_neoclassicism · monument 09085137 09085175
  k120: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.00 },
  // 129+127 (L) · 7 storeys, 3/3 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085175
  k129: { body: 'fifties', col: '#cfc6b2', base: 'shop' },
  // 124 (R) · 8 storeys, 30/32 m · block: 1941-1950 · stalinist_neoclassicism · monument 09085137 09085175
  k124: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.60 },
  // 131 (L) · 8 storeys, 28/32 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085175
  k131: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.30 },
  // 126+128 (R) · 5 storeys, 17/17 m · block: 1941-1950 · Laubenganghaus · Bauhaus · monument 09085137 09085177
  k126: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.05 },
  // ? (L) · ? storeys, 4/5 m · block: ? · monument 09085137
  kx_15: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 133 (L) · 9 storeys, 36/36 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085176
  k133: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.99 },
  // 132 (R) · 9 storeys, 32/35 m · block: 1901-1910 · stalinist_neoclassicism · monument 09085137 09085176
  k132: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 143+141+139+137+135 (L) · 8 storeys, 6/32 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085176
  k143: { body: 'fifties', col: '#cfc6b2', base: 'shop' },
  // Frankfurter Tor 1, Frankfurter Tor 2 (L) · 7 storeys, 43/47 m · block: 1951-1960 · Frankfurter Tor Nordturm · stalinist_neoclassicism · monument 09085137 09085171
  kx_16: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60, roof: '#a9b79c' },
  // ? (R) · 6 storeys, 27/28 m · block: 1901-1910 · Neon Wood
  kx_17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.54, sill: 2 },
  // Frankfurter Tor 9, Frankfurter Tor 8 (R) · 7 storeys, 30/52 m · block: 1901-1910 · Frankfurter Tor Südturm · stalinist_neoclassicism · monument 09085137 09085171
  kx_18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2, roof: '#a9b79c' },
  // Frankfurter Tor 6, Frankfurter Allee 2 (R) · 8 storeys, 10/37 m · block: 1951-1960 · stalinist_neoclassicism · monument 09085137 09085170
  kx_19: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // Frankfurter Tor 5, Frankfurter Tor 4 (L) · 7 storeys, 6/34 m · block: 1981-1990 · stalinist_neoclassicism · monument 09085137 09085170 09085171
  kx_20: { body: 'slab', col: '#cfc6b2', base: 'shop' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
