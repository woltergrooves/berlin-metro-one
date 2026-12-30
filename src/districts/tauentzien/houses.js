// Berlin Life — tauentzien/houses: how every house of Tauentzienstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 13A (R) · 6 storeys, 24/27 m · block: bis 1900 · monument 09040104
  t13a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.96, sill: 2 },
  // 14 (R) · 6 storeys, 24/28 m · block: bis 1900
  t14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 15 (R) · 7 storeys, 23/31 m · block: bis 1900
  t15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.03, sill: 2 },
  // 9 (L) · 22 storeys, 18/91 m · 1965 · Europa-Center · monument 09040104 09096462
  t9: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // ? (R) · 1 storeys, 4/4 m · block: ?
  tx_2: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 16 (R) · 6 storeys, 24/24 m · 1950 · monument 09096465
  t16: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.96 },
  // 17 (R) · 6 storeys, 27/27 m · block: gemischte Baualtersklasse
  t17: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.46 },
  // 8 (L) · 6 storeys, 23/24 m · block: 1961-1970
  t8: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.72 },
  // 18 (R) · 6 storeys, 24/26 m · block: gemischte Baualtersklasse
  t18: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.80 },
  // 7B+7C (L) · 9 storeys, 25/30 m · block: 1961-1970
  t7b: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 18A (R) · 6 storeys, 23/23 m · 1954 · monument 09096466
  t18a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.64 },
  // 7A (L) · 7 storeys, 23/30 m · block: 1971-1980
  t7a: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.07 },
  // 19+19A (R) · 8 storeys, 22/36 m · block: 1981-1990
  t19: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 7 (L) · 6 storeys, 26/26 m · block: 1971-1980
  t7: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.28 },
  // 6 (L) · 6 storeys, 23/23 m · block: 1971-1980 · monument 09066704
  t6: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // 20 (R) · 3 storeys, 13/15 m · block: 1981-1990
  t20: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.10 },
  // 5 (L) · 7 storeys, 23/30 m · block: 1971-1980
  t5: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.12 },
  // 4 (L) · 6 storeys, 23/25 m · block: 1971-1980
  t4: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.76 },
  // 2+3 (L) · 7 storeys, 28/28 m · block: 1971-1980
  t2: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.83 },
  // 1 (L) · 6 storeys, 23/26 m · 1952 · monument 09066703
  t1: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.66 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
