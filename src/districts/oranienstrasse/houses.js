// Berlin Life — oranienstrasse/houses: how every house of Oranienstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Lindenstraße 36 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791
  ox_1: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.96 },
  // Lindenstraße 37 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791
  ox_2: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.84 },
  // 99+100 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791
  o99: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.90 },
  // 101 (R) · 6 storeys, 19/20 m · block: 1981-1990 · monument 09097791
  o101: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.94 },
  // 104 (R) · 6 storeys, 20/20 m · block: 1981-1990 · monument 09097791
  o104: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.04 },
  // 105 (R) · 7 storeys, 20/22 m · block: 1981-1990 · monument 09097791
  o105: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 106 (R) · 6 storeys, 22/27 m · block: 1981-1990 · monument 09031217
  o106: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.52 },
  // ? (L) · 5 storeys, 24/25 m · block: gemischte Baualtersklasse · monument 09011328
  ox_3: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.60 },
  // 91 (L) · 5 storeys, 22/22 m · block: gemischte Baualtersklasse · monument 09011328
  o91: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 4.25 },
  // 110 (R) · 6 storeys, 18/18 m · block: 1961-1970
  o110: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.70 },
  // 114+115 (R) · 6 storeys, 20/20 m · block: 1961-1970
  o114: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.14 },
  // 119+120 (R) · 6 storeys, 20/20 m · block: 1961-1970
  o119: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.12 },
  // 124+125 (R) · 6 storeys, 20/20 m · block: 1961-1970
  o124: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 3.12 },
  // 130+131 (R) · 3 storeys, 10/13 m · block: 1971-1980
  o130: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.75 },
  // 132 (R) · 2 storeys, 10/14 m · block: 1971-1980 · monument 09031218
  o132: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 72 (L) · 7 storeys, 23/23 m · block: 1961-1970
  o72: { body: 'slab', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.10 },
  // 134 (R) · 2 storeys, 10/13 m · block: 1971-1980 · monument 09031218
  o134: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 135+136 (R) · 3 storeys, 10/14 m · block: 1971-1980
  o135: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.75 },
  // Lobeckstraße 42, Lobeckstraße 43 (R) · 6 storeys, 20/20 m · block: 1971-1980
  ox_4: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 68 (L) · 6 storeys, 19/19 m · block: 1961-1970
  o68: { body: 'punch', col: '#cfc6b2', base: 'punch', h0: 4.6, st: 2.86 },
  // 138 (R) · 1 storeys, 5/5 m · block: ?
  o138: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 66+67 (L) · 6 storeys, 20/20 m · block: 1961-1970
  o66: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 140+141+142 (R) · 5 storeys, 23/28 m · block: ? · Elsnerhaus · monument 09031219
  o140: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.50 },
  // Prinzenstraße 84 (R) · 7 storeys, 24/27 m · block: ?
  ox_5: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.23 },
  // 58 (L) · 4 storeys, 17/21 m · block: bis 1900
  o58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.27, sill: 2 },
  // 57 (L) · 7 storeys, 19/23 m · block: bis 1900
  o57: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 52+53+54+55 (L) · 7 storeys, 20/24 m · block: bis 1900
  o52: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 52+53+54+55 (L) · ? storeys, 20/24 m · block: bis 1900
  o52_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // Prinzessinnenstraße 17, Prinzessinnenstraße 18 (R) · 6 storeys, 22/22 m · block: 1951-1960
  ox_6: { body: 'fifties', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.48 },
  // 49 (L) · 5 storeys, 20/23 m · block: bis 1900
  o49: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // Luckauer Straße 17 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761
  ox_7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 155+158 (R) · 6 storeys, 25/26 m · block: gemischte Baualtersklasse
  o155: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.08 },
  // Prinzessinnenstraße 8, Prinzessinnenstraße 14 (R) · ? storeys, 18/18 m · block: gemischte Baualtersklasse
  ox_8: { body: 'modern', col: '#cfc6b2', base: 'shop' },
  // 159 (R) · 5 storeys, 18/23 m · block: gemischte Baualtersklasse · monument 09030761 09030779
  o159: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.43 },
  // 47A (L) · 5 storeys, 21/25 m · block: 1901-1910 · monument 09030761
  o47a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 160 (R) · 4 storeys, 18/22 m · block: gemischte Baualtersklasse · monument 09030761
  o160: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.50 },
  // 47 (L) · 5 storeys, 20/24 m · block: 1901-1910 · monument 09030761
  o47: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 46 (L) · 4 storeys, 13/17 m · block: 1901-1910 · monument 09030761
  o46: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 161 (R) · 5 storeys, 17/24 m · block: gemischte Baualtersklasse · monument 09030761 09030780
  o161: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.15 },
  // 45 (L) · 5 storeys, 20/23 m · block: 1901-1910 · monument 09030761
  o45: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 162 (R) · 5 storeys, 20/24 m · block: gemischte Baualtersklasse · monument 09030761
  o162: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.95 },
  // 44 (L) · 5 storeys, 19/24 m · block: 1901-1910 · monument 09030761
  o44: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 163 (R) · 5 storeys, 20/24 m · block: gemischte Baualtersklasse · monument 09030761
  o163: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.75 },
  // 43 (L) · 5 storeys, 18/23 m · block: 1901-1910 · monument 09030761
  o43: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 42 (L) · 4 storeys, 19/23 m · block: 1901-1910 · monument 09030761
  o42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 40 (L) · 5 storeys, 21/27 m · block: bis 1900 · monument 09030761 09030778
  o40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 166 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 09030781
  o166: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 39 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761
  o39: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 167 (R) · 5 storeys, 16/21 m · block: bis 1900 · monument 09030761
  o167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.98, sill: 2 },
  // 38 (L) · 5 storeys, 19/22 m · block: bis 1900
  o38: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 168 (R) · 5 storeys, 18/21 m · block: bis 1900 · monument 09030761
  o168: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 37 (L) · 5 storeys, 19/23 m · block: bis 1900
  o37: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 169 (R) · 6 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o169: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 36 (L) · 4 storeys, 17/21 m · block: bis 1900
  o36: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.17, sill: 2 },
  // 170 (R) · 3 storeys, 13/17 m · block: bis 1900 · monument 09030761
  o170: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.40, sill: 2 },
  // 35 (L) · 5 storeys, 19/23 m · block: bis 1900
  o35: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 171 (R) · 5 storeys, 15/19 m · block: bis 1900 · monument 09030761
  o171: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 34 (L) · 4 storeys, 20/21 m · block: bis 1900 · monument 09030761
  o34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 172 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o172: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 33 (L) · 5 storeys, 17/21 m · block: bis 1900 · Brillenwerkstatt · monument 09030761
  o33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.15, sill: 2 },
  // 173 (R) · 5 storeys, 18/24 m · block: bis 1900 · monument 09030761
  o173: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.43, sill: 2 },
  // 32 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o32: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.45, sill: 2 },
  // 174 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761 09030782
  o174: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // ? (R) · 1 storeys, 5/4 m · block: bis 1900
  ox_9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 31 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o31: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.40, sill: 2 },
  // 30 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o30: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 176 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761 09030783
  o176: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 29 (L) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o29: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 177 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o177: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.25, sill: 2 },
  // 28 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o28: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 178 (R) · 4 storeys, 16/22 m · block: bis 1900
  o178: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 179 (R) · 5 storeys, 19/22 m · block: bis 1900
  o179: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.60, sill: 2 },
  // 27 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o27: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 180 (R) · 4 storeys, 15/21 m · block: bis 1900
  o180: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.53, sill: 2 },
  // 26 (L) · 4 storeys, 19/23 m · block: bis 1900 · Berliner Blindenanstalt · monument 09030761 09030762
  o26: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 181 (R) · 5 storeys, 19/23 m · block: bis 1900
  o181: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 182 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09030761
  o182: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 25 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 09030777
  o25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 183 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030761 09030763
  o183: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 24 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o24: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.68, sill: 2 },
  // 184 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o184: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 23A (L) · 5 storeys, 18/23 m · block: bis 1900 · monument 09030761
  o23a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.48, sill: 2 },
  // 185 (R) · 5 storeys, 19/24 m · block: bis 1900 · monument 09030761
  o185: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 23 (L) · 5 storeys, 21/25 m · block: bis 1900 · monument 09030761
  o23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 22 (L) · 5 storeys, 18/25 m · block: bis 1900 · monument 09030761
  o22: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.23, sill: 2 },
  // 186 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o186: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 21 (L) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761
  o21: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.17, sill: 2 },
  // 187 (R) · 5 storeys, 17/21 m · block: bis 1900 · monument 09030761
  o187: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.07, sill: 2 },
  // 20 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o20: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 188 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o188: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 19A (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o19a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 189 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o189: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.27, sill: 2 },
  // 19 (L) · 5 storeys, 20/22 m · block: bis 1900 · monument 09030761
  o19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 190 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o190: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 18 (L) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o18: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 17 (L) · 5 storeys, 17/19 m · block: bis 1900 · monument 09030761
  o17: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.13, sill: 2 },
  // 192 (R) · 4 storeys, 16/19 m · block: bis 1900 · monument 09030761
  o192: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.73, sill: 2 },
  // 194 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o194: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 14 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761
  o14: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 13 (L) · 5 storeys, 18/23 m · block: bis 1900 · monument 09030761
  o13: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 197 (R) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o197: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 12 (L) · 5 storeys, 3/3 m · block: bis 1900 · monument 09030761
  o12: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 198 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o198: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 199 (R) · 4 storeys, 15/19 m · block: bis 1900 · monument 09030761
  o199: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.50, sill: 2 },
  // 10+11 (L) · 5 storeys, 19/22 m · block: bis 1900
  o10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 200 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761
  o200: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.17, sill: 2 },
  // 201 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761
  o201: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 9 (L) · 5 storeys, 17/21 m · block: bis 1900
  o9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.13, sill: 2 },
  // 202 (R) · 3 storeys, 14/17 m · block: bis 1900 · monument 09030761
  o202: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 8 (L) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761 09030776
  o8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.35, sill: 2 },
  // 203 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761
  o203: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 7 (L) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 204 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030761
  o204: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 6 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761 09030775
  o6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 5 (L) · 5 storeys, 20/24 m · block: bis 1900
  o5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // 4 (L) · 5 storeys, 20/24 m · block: bis 1900
  o4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 3 (L) · 5 storeys, 19/24 m · block: bis 1900
  o3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 2A (L) · 5 storeys, 20/23 m · block: bis 1900
  o2a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // Audre-Lorde-Straße 78 (L) · 5 storeys, 20/26 m · block: bis 1900
  ox_10: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // Skalitzer Straße 107, Audre-Lorde-Straße 79 (L) · 5 storeys, 19/23 m · block: bis 1900
  ox_11: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
