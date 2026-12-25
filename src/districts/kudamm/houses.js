// Berlin Life — kudamm/houses: how every house of Kurfürstendamm looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Halenseestraße 2 (L) · 4 storeys, 16/21 m · block: 1931-1940 · monument 09011554
  kx_1: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.73 },
  // 124A (L) · 4 storeys, 16/20 m · block: 1931-1940 · monument 09011554
  k124a: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.87 },
  // 124 (L) · 7 storeys, 6/23 m · block: 1931-1940
  k124: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 125A (R) · 8 storeys, 26/27 m · block: 1921-1930
  k125a: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.00 },
  // 126+126A+127 (R) · 8 storeys, 27/27 m · block: ?
  k126: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.17 },
  // 123 (L) · 5 storeys, 18/21 m · block: 1931-1940 · monument 09046412
  k123: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.48 },
  // Nedlitzer Straße 2 (L) · 5 storeys, 18/18 m · block: 1951-1960
  kx_2: { body: 'fifties', col: '#cfc6b2', base: 'fifties', h0: 4.6, st: 3.27 },
  // Storkwinkel 4 (R) · 5 storeys, 18/19 m · block: bis 1900
  kx_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.25, sill: 2 },
  // Storkwinkel 2 (R) · 5 storeys, 18/19 m · block: bis 1900
  kx_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 128 (R) · 1 storeys, 4/4 m · block: bis 1900
  k128: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 122 (L) · 4 storeys, 14/14 m · block: 1951-1960
  k122: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.23 },
  // 121A (L) · 4 storeys, 14/14 m · block: 1951-1960
  k121a: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.23 },
  // Schwarzbacher Straße 2 (R) · 4 storeys, 15/19 m · block: bis 1900
  kx_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.43, sill: 2 },
  // 121 (L) · 4 storeys, 14/14 m · block: 1951-1960
  k121: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.17 },
  // 120A (L) · 4 storeys, 14/14 m · block: 1951-1960
  k120a: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.07 },
  // 120 (L) · 8 storeys, 26/26 m · block: 1951-1960
  k120: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.01 },
  // 119 (L) · 6 storeys, 22/33 m · block: 1951-1960
  k119: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.48 },
  // Bornstedter Straße 20 (L) · 1 storeys, 13/20 m · block: ?
  kx_6: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 129A (R) · 7 storeys, 11/21 m · block: ? · Bauhaus
  k129a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // ? (L) · 1 storeys, 11/21 m · block: ?
  kx_7: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // ? (L) · 1 storeys, 9/9 m · block: ? · Oriental Snack
  kx_8: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 118 (L) · 7 storeys, 25/25 m · block: bis 1900
  k118: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.43, sill: 2 },
  // 117 (L) · 8 storeys, 28/28 m · block: bis 1900
  k117: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // 116 (L) · 8 storeys, 28/29 m · block: bis 1900
  k116: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.31, sill: 2 },
  // 129D+129E (R) · ? storeys, 35/36 m · block: gemischte Baualtersklasse
  k129d: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 115B (L) · 9 storeys, 26/28 m · block: 1931-1940 · Hinrich Baller
  k115b: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 115 (L) · 6 storeys, 20/24 m · block: 1931-1940
  k115: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 114 (L) · 6 storeys, 25/25 m · block: 1931-1940
  k114: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.12 },
  // 112+113 (L) · 7 storeys, 28/28 m · block: 1931-1940
  k112: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.93 },
  // 130 (R) · 5 storeys, 26/35 m · block: 1901-1910
  k130: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 111 (L) · 7 storeys, 28/31 m · block: 1931-1940
  k111: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.83 },
  // 131 (R) · 6 storeys, 26/27 m · block: 1901-1910
  k131: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.24, sill: 2 },
  // 132 (R) · 5 storeys, 22/22 m · block: 1901-1910
  k132: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.22, sill: 2 },
  // 132A (R) · 6 storeys, 23/24 m · block: 1901-1910
  k132a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 109+110 (L) · 7 storeys, 27/27 m · block: 1911-1920
  k109: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // 133 (R) · 6 storeys, 18/25 m · block: 1901-1910
  k133: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 134 (R) · 6 storeys, 21/27 m · block: 1901-1910
  k134: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 107+108 (L) · 1 storeys, 6/6 m · block: 1911-1920
  k107: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 135 (R) · 8 storeys, 9/29 m · block: 1901-1910
  k135: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 106 (L) · 5 storeys, 10/27 m · block: 1911-1920 · monument 09011472
  k106: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 136 (R) · 6 storeys, 21/26 m · block: 1901-1910
  k136: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 105 (L) · 6 storeys, 23/27 m · block: 1901-1910
  k105: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 137 (R) · 5 storeys, 24/24 m · 2015 · KARIMI.legal Rechtsanwaltsgesellschaft mbH
  k137: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 103+104 (L) · 6 storeys, 22/25 m · block: 1901-1910
  k103: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 138 (R) · 7 storeys, 24/25 m · block: 1901-1910
  k138: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.17, sill: 2 },
  // 139 (R) · 6 storeys, 22/26 m · block: 1901-1910
  k139: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 102 (L) · 7 storeys, 27/35 m · block: 1901-1910 · ABC Haus
  k102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.67, sill: 2 },
  // 101 (L) · 8 storeys, 25/32 m · block: 1901-1910
  k101: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.93, sill: 2 },
  // 100A+100 (L) · 8 storeys, 24/27 m · block: 1901-1910 · Pro Seniore Residenz Kurfürstendamm
  k100a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.76, sill: 2 },
  // 142+143+146+147 (R) · 2 storeys, 21/32 m · block: 1971-1980
  k142: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 97+98 (L) · 6 storeys, 25/25 m · block: 1901-1910
  k97: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.08, sill: 2 },
  // 96 (L) · 6 storeys, 25/26 m · block: 1901-1910
  k96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.16, sill: 2 },
  // 94+95 (L) · 6 storeys, 23/24 m · block: 1911-1920
  k94: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.76 },
  // 93 (L) · 7 storeys, 23/29 m · block: 1911-1920
  k93: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.13 },
  // 150 (R) · 6 storeys, 23/24 m · block: 1961-1970
  k150: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.70 },
  // 151 (R) · 7 storeys, 25/25 m · block: 1961-1970
  k151: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.37 },
  // 91+92 (L) · 7 storeys, 5/27 m · block: gemischte Baualtersklasse
  k91: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 152 (R) · 7 storeys, 23/26 m · block: 1961-1970
  k152: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.03 },
  // 90 (L) · 6 storeys, 20/20 m · block: gemischte Baualtersklasse
  k90: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.00 },
  // Lehniner Platz 1 (L) · 1 storeys, 5/5 m · block: ? · Tukan the House of Coffee & Kitchen
  kx_9: { body: 'modern', col: '#cfc6b2', base: 'modern' },
  // 156 (R) · 2 storeys, 12/14 m · block: 1921-1930 · Tanzschule Agens Pro-Am · monument 09011464
  k156: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // Damaschkestraße 4 (L) · 5 storeys, 23/23 m · block: 1901-1910
  kx_10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 75+76 (L) · 7 storeys, 26/27 m · block: 1901-1910
  k75: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // Dahlmannstraße 17 (L) · 8 storeys, 3/25 m · block: ?
  kx_11: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 157+158 (R) · 6 storeys, 27/27 m · block: 1901-1910 · monument 09011622
  k157: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.46, sill: 2 },
  // 159 (R) · 6 storeys, 25/28 m · block: 1901-1910 · monument 09011622
  k159: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.06, sill: 2 },
  // 74+74A (L) · 8 storeys, 22/27 m · block: 1971-1980
  k74: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 160 (R) · 6 storeys, 23/29 m · block: 1901-1910 · monument 09011622
  k160: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.76, sill: 2 },
  // 73 (L) · 7 storeys, 22/26 m · block: 1971-1980
  k73: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.83 },
  // Waitzstraße 14 (L) · 6 storeys, 21/21 m · block: 1971-1980
  kx_12: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.26 },
  // 161 (R) · 6 storeys, 22/25 m · block: 1971-1980
  k161: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.44 },
  // 162 (R) · 6 storeys, 26/26 m · block: 1971-1980
  k162: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.34 },
  // 72 (L) · 5 storeys, 25/30 m · block: 1971-1980
  k72: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 163 (R) · 6 storeys, 1/28 m · block: 1971-1980
  k163: { body: 'punch', col: '#cfc6b2', base: 'shop' },
  // 71 (L) · 7 storeys, 24/31 m · block: 1971-1980
  k71: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.28 },
  // 70 (L) · 8 storeys, 29/33 m · block: ? · Handtuchhaus · Helmut Jahn
  k70: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.53 },
  // 165 (R) · 8 storeys, 26/29 m · block: 1901-1910
  k165: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.11, sill: 2 },
  // 69 (L) · 6 storeys, 23/31 m · 1910 · Otto Schnock · monument 09096292
  k69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.76, sill: 2 },
  // 166 (R) · 8 storeys, 25/28 m · block: 1901-1910
  k166: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 167+168 (R) · 7 storeys, 28/30 m · block: 1901-1910
  k167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 68 (L) · 6 storeys, 15/30 m · block: 1901-1910
  k68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 169+170 (R) · 6 storeys, 24/31 m · block: 1901-1910
  k169: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 67 (L) · 8 storeys, 25/30 m · 1956 · Haus Dorette · Franz-Heinrich Sobotka · modern · monument 09096291
  k67: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.90 },
  // 171+172 (R) · 5 storeys, 24/30 m · block: 1901-1910 · monument 09011473
  k171: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 173+174 (R) · 6 storeys, 24/28 m · block: 1901-1910
  k173: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.96, sill: 2 },
  // 66 (L) · 5 storeys, 23/32 m · block: 1901-1910
  k66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 175+176 (R) · 6 storeys, 25/29 m · block: 1901-1910
  k175: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.06, sill: 2 },
  // 64+65 (L) · 7 storeys, 28/28 m · 1955 · ECO-Haus · Herbert Schiller · modern · colour #dfd5cb (OSM) · monument 09096290
  k64: { body: 'punch', col: '#dfd5cb', base: 'shop', h0: 4.6, st: 3.83, roof: '#b3b1aa' },
  // 177 (R) · 6 storeys, 27/28 m · block: 1901-1910
  k177: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.48, sill: 2 },
  // 178 (R) · 7 storeys, 25/30 m · block: 1901-1910 · Bayer-Haus · monument 09011474
  k178: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.42, sill: 2 },
  // 63 (L) · 8 storeys, 28/28 m · block: 1901-1910
  k63: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.37, sill: 2 },
  // Giesebrechtstraße 9 (L) · ? storeys, 25/32 m · block: 1901-1910
  kx_13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // Giesebrechtstraße 9 (L) · 9 storeys, 28/33 m · block: 1901-1910
  kx_14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.94, sill: 2 },
  // 178 (R) · 7 storeys, 25/27 m · block: 1901-1910 · Bayer-Haus · monument 09011474
  k178_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 180 (R) · 7 storeys, 27/29 m · block: 1901-1910 · monument 09011475
  k180: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 62 (L) · 6 storeys, 27/27 m · block: 1901-1910
  k62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.46, sill: 2, roof: '#a85a48' },
  // 61 (L) · 6 storeys, 27/27 m · block: 1901-1910
  k61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 182+183 (R) · 10 storeys, 37/40 m · block: 1901-1910
  k182: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.62, sill: 2, roof: '#b3b1aa' },
  // 59+60 (L) · 6 storeys, 23/36 m · 1907 · Hans Toebelmann, Henry Gross · monument 09020731 09040518
  k59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.72, sill: 2 },
  // 184 (R) · 5 storeys, 18/26 m · block: 1901-1910 · Willibald Kübler · monument 09020731
  k184: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.30, sill: 2 },
  // 58 (L) · 6 storeys, 23/30 m · 1908 · Hans Toebelmann, Henry Gross · monument 09020731 09040518
  k58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.74, sill: 2 },
  // 57 (L) · 6 storeys, 26/26 m · 1908 · Hans Toebelmann, Henry Gross · monument 09020731 09040518
  k57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.36, sill: 2 },
  // 185 (R) · 6 storeys, 24/31 m · 1903 · neo-baroque · monument 09020731
  k185: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 56 (L) · 6 storeys, 27/29 m · 1908 · Hans Toebelmann, Henry Gross · monument 09020731 09040518
  k56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 186+187 (R) · 6 storeys, 23/26 m · block: gemischte Baualtersklasse · Julius Schossow · monument 09020731
  k186: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.64 },
  // 54+55 (L) · 6 storeys, 25/29 m · 1905 · monument 09020731
  k54: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.02, sill: 2 },
  // 53 (L) · 6 storeys, 25/29 m · 1905 · Ludwig Engel · monument 09020731
  k53: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.06, sill: 2 },
  // 188+189 (R) · 5 storeys, 24/29 m · 1906 · Joseph Bering, Helmut von Lülsdorff · neo-baroque · monument 09020731 09020741
  k188: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 52 (L) · 6 storeys, 26/26 m · 1904 · Georg Janicke · monument 09020731
  k52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.26, sill: 2 },
  // 190+191+192 (R) · 6 storeys, 23/28 m · 1905 · Hans Finder · neo-baroque · monument 09020731 09020742
  k190: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.64, sill: 2 },
  // 50+50A (L) · 5 storeys, 16/25 m · 1901 · Heinrich Munk · neo-baroque · monument 09020731 09020733
  k50: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 195+196 (R) · 12 storeys, 24/31 m · block: 1961-1970 · monument 09096293
  k195: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 48+49 (L) · 5 storeys, 24/27 m · 1901 · Heinrich Munk, Hermann Muthesius · neo-baroque · monument 09020731 09020732
  k48: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 47 (L) · 7 storeys, 19/27 m · block: 1901-1910 · colour #E3DBCF (OSM)
  k47: { body: 'stucco', col: '#E3DBCF', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // ? (L) · 1 storeys, 19/19 m · block: 1901-1910 · colour #FFFFFF (OSM)
  kx_15: { body: 'stucco', col: '#FFFFFF', base: 'stucco', sill: 2 },
  // 46 (L) · 7 storeys, 26/26 m · block: 1901-1910 · colour #FFFFFF (OSM)
  k46: { body: 'stucco', col: '#FFFFFF', base: 'stucco', h0: 4.6, st: 3.58, sill: 2 },
  // Bleibtreustraße 36, Bleibtreustraße 36A (R) · 7 storeys, 22/22 m · block: gemischte Baualtersklasse
  kx_16: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 2.93 },
  // 197 (R) · 8 storeys, 25/26 m · block: gemischte Baualtersklasse
  k197: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.97 },
  // 45 (L) · 6 storeys, 21/25 m · block: 1901-1910 · colour #B1C3B1 (OSM)
  k45: { body: 'stucco', col: '#B1C3B1', base: 'stucco', h0: 4.6, st: 3.26, sill: 2, roof: '#AFB7BB' },
  // 199 (R) · 6 storeys, 24/26 m · block: gemischte Baualtersklasse · Leinehaus
  k199: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.88 },
  // 44 (L) · 7 storeys, 22/25 m · block: 1901-1910 · colour #453C36 (OSM)
  k44: { body: 'stucco', col: '#453C36', base: 'stucco', h0: 4.6, st: 2.82, sill: 2, roof: '#C2C9CC' },
  // 200 (R) · 6 storeys, 26/26 m · block: gemischte Baualtersklasse · Lucullus-Haus
  k200: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.30 },
  // 43 (L) · 7 storeys, 23/26 m · block: 1901-1910 · colour #D7D7C6 (OSM)
  k43: { body: 'stucco', col: '#D7D7C6', base: 'stucco', h0: 4.6, st: 3.03, sill: 2, roof: '#786D6E' },
  // 201 (R) · 6 storeys, 26/26 m · block: gemischte Baualtersklasse · monument 09096294
  k201: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.26 },
  // 202 (R) · 7 storeys, 23/34 m · block: gemischte Baualtersklasse
  k202: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.13 },
  // 42 (L) · 6 storeys, 23/23 m · block: 1901-1910 · colour #FFFFFF (OSM)
  k42: { body: 'stucco', col: '#FFFFFF', base: 'stucco', h0: 4.6, st: 3.66, sill: 2, roof: '#B2B8C7' },
  // 40+41 (L) · 7 storeys, 29/30 m · block: 1901-1910
  k40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.13, sill: 2, roof: '#D2D3C5' },
  // 203+204+205 (R) · 7 storeys, 26/30 m · block: bis 1900
  k203: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.53, sill: 2 },
  // 38+39 (L) · 8 storeys, 31/32 m · block: 1901-1910
  k38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 38+39 (L) · ? storeys, 9/9 m · block: 1901-1910
  k38_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 37 (L) · 6 storeys, 22/22 m · 1904 · Kurt Berndt · monument 09020727 09020730
  k37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 36 (L) · 6 storeys, 24/27 m · block: 1901-1910 · monument 09020727
  k36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 35 (L) · 5 storeys, 24/27 m · block: 1901-1910 · monument 09020727
  k35: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 34 (L) · 7 storeys, 18/28 m · block: 1901-1910
  k34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 210 (R) · 7 storeys, 28/30 m · block: bis 1900 · monument 09096296
  k210: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.92, sill: 2 },
  // 211 (R) · 5 storeys, 24/24 m · block: bis 1900 · Maison de France · new_objectivity · colour #e4e1d8 (OSM) · monument 09096298
  k211: { body: 'stucco', col: '#e4e1d8', base: 'stucco', h0: 4.6, st: 4.60, sill: 2, roof: '#b3b1aa' },
  // 33 (L) · 7 storeys, 26/26 m · 1954 · Paul Schwebes · modern · monument 09096287
  k33: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.60 },
  // 212 (R) · 6 storeys, 26/27 m · block: bis 1900 · monument 09020712
  k212: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 213 (R) · 6 storeys, 23/28 m · block: bis 1900 · monument 09020712 09020720
  k213: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 214 (R) · 6 storeys, 24/26 m · block: bis 1900 · monument 09020712
  k214: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 30 (L) · 8 storeys, 23/27 m · block: bis 1900 · monument 09020712
  k30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 215 (R) · 6 storeys, 24/26 m · block: bis 1900 · monument 09020712
  k215: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 29 (L) · 5 storeys, 25/26 m · 1897 · Ferdinand Döbler · neo-baroque · monument 09020712 09020717
  k29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 216 (R) · 6 storeys, 23/26 m · block: bis 1900 · monument 09020712 09020723
  k216: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 28 (L) · 7 storeys, 22/28 m · block: bis 1900 · monument 09020712
  k28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 217 (R) · 6 storeys, 22/31 m · block: bis 1900 · monument 09020712 09020724
  k217: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.44, sill: 2 },
  // 27 (L) · 12 storeys, 27/27 m · block: bis 1900 · Hotel Bristol Berlin · monument 09020712
  k27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 218 (R) · 6 storeys, 27/27 m · block: bis 1900 · monument 09020712 09020725
  k218: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 219 (R) · 6 storeys, 28/28 m · block: bis 1900 · monument 09020712 09020726
  k219: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 26A (L) · 6 storeys, 28/28 m · block: ? · monument 09020712
  k26a: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 220 (R) · 6 storeys, 27/28 m · block: bis 1900
  k220: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.44, sill: 2 },
  // 26 (L) · 7 storeys, 24/28 m · 1913 · Haus Wien · Nentwich & Simon · neoclassicism · monument 09020712 09020714
  k26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.22, sill: 2 },
  // 25 (L) · 7 storeys, 28/33 m · block: ? · Alfred Messel, Paul Baumgarten · monument 09020712 09020713
  k25: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.83 },
  // 224 (R) · 6 storeys, 22/24 m · block: gemischte Baualtersklasse · bauhaus · monument 09096299
  k224: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.52 },
  // 24 (L) · 8 storeys, 22/33 m · block: ? · Lindner Hotel Berlin Am Ku'damm · monument 09040517
  k24: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 225+226 (R) · 5 storeys, 25/25 m · block: gemischte Baualtersklasse · monument 09096300
  k225: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 21+22+23 (L) · ? storeys, 28/34 m · block: ? · Kranzler Eck Berlin
  k21: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 21+22 (L) · 17 storeys, 29/61 m · block: ? · Kranzler Eck Berlin
  k21_2: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 19+20 (L) · 2 storeys, 10/16 m · block: ? · monument 09040517
  k19: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 227+228 (R) · ? storeys, 23/42 m · block: bis 1900
  k227: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 227+228 (R) · 12 storeys, 48/50 m · block: bis 1900
  k227_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.97, sill: 2 },
  // 17 (L) · 5 storeys, 22/22 m · block: bis 1900 · Hotel Boulevard Berlin
  k17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.43, sill: 2 },
  // 16 (L) · 7 storeys, 26/28 m · block: bis 1900
  k16: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 15 (L) · 5 storeys, 21/26 m · 1889 · neo-baroque · monument 09096284
  k15: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.20, sill: 2 },
  // 231 (R) · 7 storeys, 23/23 m · block: bis 1900 · Galeria
  k231: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.03, sill: 2 },
  // 14 (L) · 7 storeys, 32/34 m · block: bis 1900
  k14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.53, sill: 2 },
  // 234 (R) · 5 storeys, 22/28 m · block: bis 1900 · monument 09040104 09096302
  k234: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.47, sill: 2 },
  // 12 (L) · 7 storeys, 25/32 m · block: bis 1900
  k12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 235 (R) · 2 storeys, 27/29 m · block: bis 1900 · monument 09040104
  k235: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 236 (R) · 6 storeys, 24/32 m · block: bis 1900 · Marmorhaus · Hugo Pál · monument 09040104 09096303
  k236: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.86, sill: 2 },
  // 237 (R) · 6 storeys, 24/33 m · block: bis 1900 · monument 09040104 09096304
  k237: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // Breitscheidplatz None (L) · 5 storeys, 5/21 m · 1961 · Neue Kaiser-Wilhelm-Gedächtniskirche · Egon Eiermann · colour #D0D1D6 (OSM) · monument 09040104 09040472
  kx_17: { body: 'modern', col: '#D0D1D6', base: 'modern', roof: '#5F5942' },
  // Tauentzienstraße 13 (R) · 6 storeys, 27/27 m · 1955 · monument 09040104 09096463
  kx_21: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.52 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
