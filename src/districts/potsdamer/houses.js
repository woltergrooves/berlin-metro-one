// Berlin Life — potsdamer/houses: how every house of Potsdamer Straße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // 57 (L) · 8 storeys, 23/25 m · block: 1981-1990
  p57: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.70 },
  // 60+62+64 (R) · 7 storeys, 32/33 m · block: bis 1900
  p60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.58, sill: 2 },
  // 66 (R) · 7 storeys, 24/27 m · block: bis 1900
  p66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.17, sill: 2 },
  // 59 (L) · 8 storeys, 23/26 m · block: 1981-1990
  p59: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.70 },
  // 68 (R) · 5 storeys, 24/28 m · block: bis 1900
  p68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 70 (R) · 5 storeys, 23/27 m · block: bis 1900
  p70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 72 (R) · 7 storeys, 26/28 m · block: bis 1900
  p72: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 74 (R) · 7 storeys, 23/27 m · block: bis 1900
  p74: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.13, sill: 2 },
  // 61+63+65 (L) · 15 storeys, 12/57 m · block: bis 1900
  p61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 76 (R) · 6 storeys, 27/27 m · block: bis 1900
  p76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.42, sill: 2 },
  // 78 (R) · 7 storeys, 20/26 m · block: bis 1900
  p78: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 80 (R) · 6 storeys, 20/23 m · block: bis 1900
  p80: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 82 (R) · 6 storeys, 22/24 m · block: bis 1900
  p82: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 67 (L) · 4 storeys, 20/22 m · block: bis 1900
  p67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 84 (R) · 5 storeys, 18/18 m · block: bis 1900
  p84: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 69 (L) · 5 storeys, 19/25 m · block: bis 1900
  p69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 86 (R) · 6 storeys, 18/22 m · block: bis 1900
  p86: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.78, sill: 2 },
  // 71 (L) · 5 storeys, 20/23 m · block: bis 1900
  p71: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 88 (R) · 8 storeys, 27/30 m · block: bis 1900
  p88: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.14, sill: 2 },
  // 88 (R) · 1 storeys, 29/29 m · block: bis 1900
  p88_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 73 (L) · 4 storeys, 17/24 m · block: bis 1900 · colour #E9ECFC (OSM) · monument 09050410
  p73: { body: 'stucco', col: '#E9ECFC', base: 'stucco', h0: 4.6, st: 4.17, sill: 2, roof: '#CD8579' },
  // 90 (R) · 6 storeys, 24/24 m · block: bis 1900
  p90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 75 (L) · 4 storeys, 17/20 m · block: bis 1900
  p75: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.23, sill: 2, roof: '#BC5D4E' },
  // 92 (R) · 6 storeys, 21/21 m · block: bis 1900
  p92: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.24, sill: 2 },
  // 79+77 (L) · 7 storeys, 26/26 m · block: bis 1900
  p79: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.62, sill: 2 },
  // ? (R) · 3 storeys, 4/18 m · block: bis 1900 · St. Jakob von Sarug
  px_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 83+81 (L) · 7 storeys, 27/27 m · block: bis 1900
  p83: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 94 (R) · 5 storeys, 18/18 m · block: bis 1900
  p94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.23, sill: 2 },
  // 85 (L) · 10 storeys, 38/48 m · block: bis 1900
  p85: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 96 (R) · 5 storeys, 22/23 m · block: bis 1900
  p96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 87 (L) · 5 storeys, 22/27 m · block: bis 1900 · monument 09050314
  p87: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.45, sill: 2 },
  // ? (R) · 4 storeys, 10/26 m · block: bis 1900
  px_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 89 (L) · 5 storeys, 25/25 m · block: bis 1900
  p89: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 98 (R) · 4 storeys, 18/25 m · block: bis 1900
  p98: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 91 (L) · 5 storeys, 20/22 m · block: bis 1900 · monument 09050412
  p91: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 100 (R) · 5 storeys, 26/27 m · block: bis 1900
  p100: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 93 (L) · 4 storeys, 23/23 m · block: bis 1900 · colour #99574D (OSM)
  p93: { body: 'stucco', col: '#99574D', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 102 (R) · 5 storeys, 24/28 m · block: bis 1900
  p102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 95 (L) · 7 storeys, 16/21 m · block: bis 1900 · colour #C7C4C1 (OSM)
  p95: { body: 'stucco', col: '#C7C4C1', base: 'stucco', h0: 4.6, st: 2.70, sill: 2, roof: '#D4D7DD' },
  // ? (R) · 1 storeys, 23/23 m · block: bis 1900
  px_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 97 (L) · 4 storeys, 18/21 m · block: bis 1900 · colour #D5B89A (OSM) · monument 09050280
  p97: { body: 'stucco', col: '#D5B89A', base: 'stucco', h0: 4.6, st: 4.50, sill: 2, roof: '#EFBDA9' },
  // 104+106 (R) · 7 storeys, 23/23 m · block: bis 1900
  p104: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.08, sill: 2 },
  // 99 (L) · 5 storeys, 20/23 m · block: bis 1900 · colour #EFEFF0 (OSM)
  p99: { body: 'stucco', col: '#EFEFF0', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 101 (L) · 7 storeys, 21/25 m · block: bis 1900
  p101: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.72, sill: 2 },
  // Pohlstraße 65 (R) · 4 storeys, 3/17 m · block: bis 1900
  px_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 103 (L) · 5 storeys, 23/25 m · block: bis 1900 · monument 09050209 09050210
  p103: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 112 (R) · 4 storeys, 16/21 m · block: bis 1900
  p112: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 114 (R) · 4 storeys, 19/20 m · block: bis 1900
  p114: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 105 (L) · 5 storeys, 23/25 m · block: bis 1900 · monument 09050209 09050211
  p105: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.53, sill: 2 },
  // 116 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09050281
  p116: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.18, sill: 2 },
  // 107 (L) · 4 storeys, 17/19 m · block: bis 1900 · monument 09050209
  p107: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 118 (R) · 5 storeys, 24/24 m · block: bis 1900
  p118: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 109 (L) · ? storeys, 23/23 m · block: bis 1900 · colour #856f5f (OSM)
  p109: { body: 'stucco', col: '#856f5f', base: 'stucco', sill: 2, roof: '#856f5f' },
  // 120+122 (R) · 2 storeys, 10/12 m · block: bis 1900
  p120: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 109 (L) · 7 storeys, 19/24 m · block: bis 1900 · colour #856f5f (OSM)
  p109_2: { body: 'stucco', col: '#856f5f', base: 'stucco', h0: 4.6, st: 2.70, sill: 2, roof: '#856f5f' },
  // 113+111 (L) · 6 storeys, 5/24 m · block: 1901-1910 · colour #EB1E2C (OSM)
  p113: { body: 'stucco', col: '#EB1E2C', base: 'stucco', sill: 2, roof: '#7F7F7F' },
  // ? (L) · ? storeys, 20/20 m · block: 1901-1910 · colour #DDD5C0 (OSM)
  px_5: { body: 'stucco', col: '#DDD5C0', base: 'stucco', sill: 2, roof: '#7F7F7F' },
  // 124+126 (R) · 7 storeys, 12/27 m · block: 1981-1990
  p124: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 128 (R) · 6 storeys, 20/20 m · block: 1981-1990
  p128: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // 115 (L) · 7 storeys, 21/22 m · block: 1901-1910
  p115: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.73, sill: 2 },
  // 130 (R) · 6 storeys, 22/22 m · block: 1981-1990
  p130: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.40 },
  // 119+117 (L) · ? storeys, 6/6 m · block: 1901-1910
  p119: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 132 (R) · 4 storeys, 14/21 m · block: 1981-1990
  p132: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.03 },
  // 119+117 (L) · 8 storeys, 23/27 m · block: 1901-1910
  p119_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 136 (R) · 8 storeys, 24/28 m · block: 1981-1990
  p136: { body: 'slab', col: '#cfc6b2', base: 'slab', h0: 4.6, st: 2.84 },
  // 121 (L) · 5 storeys, 22/26 m · block: 1901-1910
  p121: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 138 (R) · 8 storeys, 27/27 m · block: 1981-1990
  p138: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.19 },
  // 125 (L) · 6 storeys, 34/35 m · block: 1901-1910
  p125: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 140 (R) · 10 storeys, 25/38 m · block: 1981-1990 · colour #bbb9b3 (OSM) · monument 09066659
  p140: { body: 'slab', col: '#bbb9b3', base: 'shop', h0: 4.6, st: 2.70, roof: '#5b656e' },
  // ? (L) · 1 storeys, 10/14 m · block: ? · monument 09040456 09066412
  px_6: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 142 (R) · 5 storeys, 24/26 m · block: 1981-1990
  p142: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 129 (L) · ? storeys, 23/26 m · block: 1971-1980
  p129: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 129 (L) · 7 storeys, 25/26 m · block: 1971-1980
  p129_2: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.47 },
  // 144 (R) · 5 storeys, 21/28 m · block: 1981-1990 · monument 09066661
  p144: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.07 },
  // 131 (L) · 5 storeys, 22/25 m · block: 1971-1980 · monument 09066657
  p131: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.38 },
  // 146 (R) · 6 storeys, 23/28 m · block: 1981-1990
  p146: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.74 },
  // 148 (R) · 6 storeys, 20/20 m · block: 1981-1990
  p148: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.00 },
  // 137+133 (L) · 7 storeys, 27/27 m · block: 1971-1980
  p137: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.72 },
  // 150 (R) · 5 storeys, 23/25 m · block: 1981-1990
  p150: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 139 (L) · 5 storeys, 21/23 m · block: 1971-1980
  p139: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.18 },
  // 141 (L) · 5 storeys, 22/26 m · block: 1971-1980 · monument 09066660
  p141: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.32 },
  // 152+154 (R) · 8 storeys, 7/26 m · block: 1981-1990
  p152: { body: 'slab', col: '#cfc6b2', base: 'shop' },
  // 143 (L) · 7 storeys, 25/25 m · block: 1971-1980
  p143: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.35 },
  // 156 (R) · 5 storeys, 24/24 m · block: 1981-1990 · monument 09066662
  p156: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 145 (L) · 6 storeys, 29/32 m · block: 1971-1980
  p145: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 158 (R) · 5 storeys, 24/25 m · block: 1981-1990
  p158: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 160 (R) · 7 storeys, 20/24 m · block: 1981-1990
  p160: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 147 (L) · 7 storeys, 22/25 m · block: 1971-1980
  p147: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.87 },
  // Alvenslebenstraße 26 (L) · 6 storeys, 19/22 m · block: 1971-1980
  px_7: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.84 },
  // 162 (R) · 5 storeys, 26/26 m · 1888 · monument 09066663
  p162: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 151 (L) · 5 storeys, 21/22 m · block: bis 1900
  p151: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 164 (R) · 5 storeys, 18/19 m · block: bis 1900 · monument 09066183
  p164: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.35, sill: 2 },
  // 166 (R) · 4 storeys, 17/19 m · block: bis 1900
  p166: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 153 (L) · 6 storeys, 18/18 m · block: bis 1900
  p153: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 168 (R) · 5 storeys, 24/24 m · block: bis 1900
  p168: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 155 (L) · 5 storeys, 21/24 m · block: bis 1900
  p155: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 157 (L) · 5 storeys, 20/26 m · block: bis 1900
  p157: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 159 (L) · 5 storeys, 20/23 m · block: bis 1900
  p159: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 161 (L) · 5 storeys, 22/25 m · block: bis 1900
  p161: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 172+172A+172B+172C+172D (R) · 6 storeys, 19/19 m · block: bis 1900 · monument 09097841
  p172: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 163 (L) · 6 storeys, 19/19 m · block: bis 1900
  p163: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 167+165 (L) · 6 storeys, 20/20 m · block: bis 1900
  p167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 169 (L) · 6 storeys, 17/20 m · block: 1951-1960 · colour #DFC881 (OSM)
  p169: { body: 'fifties', col: '#DFC881', base: 'fifties', h0: 4.6, st: 2.70 },
  // 180 (R) · 5 storeys, 24/33 m · block: ?
  p180: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 173+171 (L) · 6 storeys, 23/24 m · block: 1951-1960 · Lindemann's · colour #23211A (OSM)
  p173: { body: 'fifties', col: '#23211A', base: 'shop', h0: 4.6, st: 3.70 },
  // 182 (R) · 5 storeys, 26/30 m · block: ? · Bernd Seidel (Umbau 1980 er Jahre) · monument 09066664
  p182: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 184 (R) · 7 storeys, 22/25 m · block: ? · monument 09066665
  p184: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.97 },
  // 183+181+179+177+175 (L) · 6 storeys, 21/21 m · block: 1951-1960
  p183: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.20 },
  // 186 (R) · 12 storeys, 22/48 m · block: ? · Kathreiner-Haus · Bruno Paul · monument 09066666
  p186: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.70 },
  // 187 (L) · 6 storeys, 20/20 m · block: 1951-1960
  p187: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.06 },
  // 189 (L) · 6 storeys, 20/20 m · block: 1951-1960
  p189: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.18 },
  // 191 (L) · 6 storeys, 20/20 m · block: 1951-1960
  p191: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 193 (L) · 6 storeys, 20/20 m · block: 1951-1960
  p193: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.12 },
  // 195 (L) · 7 storeys, 21/21 m · block: 1951-1960
  p195: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.75 },
  // 197 (L) · 6 storeys, 22/22 m · block: 1951-1960
  p197: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.40 },
  // 199 (L) · 5 storeys, 22/27 m · block: 1951-1960 · monument 09066669
  p199: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.43 },
  // 188+190 (R) · 7 storeys, 29/29 m · block: ? · monument 09066668
  p188: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.05 },
  // 203 (L) · 9 storeys, 6/34 m · block: 1951-1960
  p203: { body: 'fifties', col: '#cfc6b2', base: 'shop' },
  // Hauptstraße 163, Großgörschenstraße 1 (L) · 6 storeys, 23/26 m · block: bis 1900
  px_8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 192 (R) · 7 storeys, 29/32 m · block: ? · colour #eeece9 (OSM) · monument 09066668
  p192: { body: 'modern', col: '#eeece9', base: 'shop', h0: 4.6, st: 4.03, roof: '#6a6460' },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
