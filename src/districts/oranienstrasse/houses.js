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
  o30: { body: 'stucco', col: '#d9b5a5', line: '#ead9c8', base: 'stucco', h0: 4.1, st: 3.6, bay: 2.5, sill: 1, slope: '#9d4a37', aus: [[0.3, 'BAR'], [0.75, 'KIOSK', '#e8c522', '#1a1a1a']] },
  // 176 (R) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761 09030783
  o176: { body: 'stucco', col: '#e2cb95', line: '#efe4c8', base: 'stucco', h0: 4.2, st: 4.1, bay: 2.6, sill: 1, slope: '#a8472f', aus: [[0.7, 'KAFFEE']] },
  // 29 (L) · 5 storeys, 19/21 m · block: bis 1900 · monument 09030761
  o29: { body: 'plain', col: '#9c7157', line: '#c9a27f', base: 'stucco', baseCol: '#c8a27c', h0: 4.2, st: 3.8, bay: 2.75, sill: 1, slope: '#77787a', slopeSkin: 'bitumen', cornice: 0.35, awn: '#5a3a6c', awnIf: k => k < 2, bays: [{ u: 0.88, w: 3.4, d: 0.25, cut: 0.01, col: '#c9a582' }], aus: [[0.35, 'TICKETS', '#f2efe4', '#b3202a'], [0.62, 'BLUMEN', '#24573f', '#f4eed8']] },
  // 177 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o177: { body: 'stucco', col: '#dbb394', line: '#ebc9a6', base: 'stucco', baseCol: '#d8ad8a', h0: 4.1, st: 3.4, bay: 2.6, sill: 1, slope: '#a8402f', bays: [{ u: 0.88, w: 3.6, d: 0.22, cut: 0.01 }], awn: '#971f2e', awnIf: k => k < 4, aus: [[0.7, 'OCAKBAŞI', '#7a1f1a', '#ffe9c9']] },
  // 28 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o28: { body: 'plain', col: '#e9dfc2', line: '#efe8d4', base: 'stucco', h0: 4.1, st: 3.7, bay: 2.75, sill: 1, slope: '#7d7e7f', slopeSkin: 'bitumen', cornice: 0.3, ivy: [[0.6, 4.4, 2.8, 12.5], [9, 13, 3, 11]], aus: [[0.72, 'BÄCKEREI', '#7a4a22', '#fff1d6']] },
  // 178 (R) · 4 storeys, 16/22 m · block: bis 1900
  o178: { body: 'plain', col: '#dcd6cc', line: '#e6e1d6', base: 'stucco', h0: 4.1, st: 4.1, bay: 2.35, sill: 1, slope: '#a33c2e', cornice: 0.35, ground: 'ssssg', aus: [[0.35, 'BAR', '#2b1f33', '#ffd76a']] },
  // 179 (R) · 5 storeys, 19/22 m · block: bis 1900
  o179: { body: 'plain', col: '#e6e3da', line: '#eeebe2', base: 'stucco', h0: 4.1, st: 3.7, bay: 2.35, sill: 1, slope: '#4a4b50', cornice: 0.35, ground: 'ssdsss', aus: [[0.75, 'FRISEUR', '#f2efe4', '#1f3f63']] },
  // 27 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o27: { body: 'plain', col: '#eae4cf', line: '#f0ead8', base: 'stucco', h0: 4.1, st: 3.7, bay: 3.6, sill: 1, slope: '#808080', slopeSkin: 'bitumen', cornice: 0.3, awn: '#96202f', ground: 'sssg', doorCol: '#9fd0a4', pass: 0 },
  // 180 (R) · 4 storeys, 15/21 m · block: bis 1900
  o180: { body: 'plain', col: '#e2c69c', line: '#efd3a2', base: 'stucco', baseCol: '#dbbb8c', h0: 4.0, st: 3.7, bay: 2.3, sill: 2, slope: '#47484d', cornice: 0.4, dorm: 5, dormCol: '#6b6e72', ground: 'sssssg' },
  // 26 (L) · 4 storeys, 19/23 m · block: bis 1900 · Berliner Blindenanstalt · monument 09030761 09030762
  o26: { body: 'blind3', col: '#c3a271', line: '#b2946a', base: 'vault', baseCol: '#b09064', h0: 4.8, sill: 2, st: 4.75, bay: 3.9, belt: 0.24, cornice: 0.5, age: 'old', ground: 'wsssdssw', slope: '#4b4c50', slopeSkin: 'bitumen', bays: [{ u: 0.5, w: 11.4, d: 0.4, cut: 0.01, bay: 2.8, col: '#c9a978' }], pil: [2, 0.7, 0.16], mend: 1, flower: 0, open: 0.02 },
  // 181 (R) · 5 storeys, 19/23 m · block: bis 1900
  o181: { body: 'plain', col: '#c9bd9e', line: '#cdbf96', base: 'stucco', h0: 4.1, st: 3.75, bay: 2.05, sill: 1, slope: '#3f4145', cornice: 0.35, ground: 'gsss' },
  // 182 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09030761
  o182: { body: 'stucco', col: '#dcd9d2', line: '#eae7de', base: 'stucco', h0: 4.3, st: 4.1, bay: 2.5, sill: 2, slope: '#4c4e52', cornice: 0.7, ground: 'gsssss', aus: [[0.6, 'FOTO', '#e8c522', '#1a1a1a']] },
  // 25 (L) · 5 storeys, 19/23 m · block: bis 1900 · monument 09030761 09030777
  o25: { body: 'kontor', col: '#dedcd2', line: '#eceae0', base: 'shop', baseCol: '#cfccc2', h0: 4.4, st: 3.6, belt: 0.24, cornice: 0.7, age: 'old', ground: 'gsss', slope: '#b64a35', slopeSkin: 'pan', bays: [{ u: 0.13, w: 3.8, d: 0.95, cut: 0.9, style: 'erkerglass', from: 0 }], gables: [{ u: 0.62, w: 5, h: 2.1, d: -1.2, shape: 'round', col: '#9fbf9a', style: null, roof: '#86a884' }], mend: 0, flower: 0, open: 0.02, dirt: 1 },
  // 183 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09030761 09030763
  o183: { body: 'stucco', col: '#dfc294', line: '#edd3a4', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.45, sill: 1, slope: '#5f342c', cornice: 0.6, bays: [{ u: 0.5, w: 4.6, d: 0.6, from: 0, to: 3, balcony: {} }], balc: [{ every: 5, off: 2, w: 1.8, from: 1, to: 1, d: 1.35 }], ground: 'sgssss', aus: [[0.75, 'BAR', '#23211f', '#f3e7c6']] },
  // 24 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o24: { body: 'plain', col: '#e8e5da', line: '#efece2', base: 'stucco', h0: 4.2, st: 3.7, bay: 2.4, sill: 1, slope: '#6a7075', slopeSkin: 'bitumen', cornice: 0.35, ground: 'sssgsss', awn: '#2e3032', awnIf: k => k > 4 },
  // 184 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o184: { body: 'stucco', col: '#e6cf9c', line: '#f0dca6', base: 'stucco', h0: 4.1, st: 3.75, bay: 2.15, sill: 2, slope: '#a83a2c', cornice: 0.6, ground: 'dsssss' },
  // 23A (L) · 5 storeys, 18/23 m · block: bis 1900 · monument 09030761
  o23a: { body: 'stucco', col: '#dcb97c', line: '#ecd3a0', base: 'stucco', h0: 4.1, st: 3.55, bay: 2.4, sill: 2, slope: '#7d3b30', ground: 'dssss', awn: '#d8d2c2', awnIf: k => k > 2 },
  // 185 (R) · 5 storeys, 19/24 m · block: bis 1900 · monument 09030761
  o185: { body: 'plain', col: '#dcbd88', line: '#e7c684', base: 'stucco', baseCol: '#cdb285', h0: 4.2, st: 3.65, bay: 2.45, slope: '#7a3429', cornice: 0.5, pil: [1, 0.22, 0.07], ground: 'sssgssssd', bays: [{ u: 0.12, w: 4.6, d: 0.3, cut: 0.01, bay: 2.3 }], balc: [{ every: 40, off: 0, w: 1.9, from: 1, to: 1, d: 1.35 }], aus: [[0.3, 'BIER', '#24573f', '#f4eed8']] },
  // 23 (L) · 5 storeys, 21/25 m · block: bis 1900 · monument 09030761
  o23: { body: 'stucco', col: '#e4d5aa', line: '#efe2bd', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.4, sill: 2, slope: '#b0402c', ground: 'gssws', awn: '#c98d87', awnIf: k => k > 2, gables: [{ u: 0.18, w: 3, h: 1.3, d: 0.1, style: null }] },
  // 22 (L) · 5 storeys, 18/25 m · block: bis 1900 · monument 09030761
  o22: { body: 'plain', col: '#c4906f', line: '#d9ab86', base: 'stucco', baseCol: '#c99a78', h0: 4.2, st: 4.4, bay: 2.3, sill: 1, slope: '#a83e2e', cornice: 0.4, ground: 'sssgsss', awn: '#a02438', awnIf: k => k < 3, aus: [[0.8, 'COMICS', '#e7c425', '#1a1a1a']] },
  // 186 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o186: { body: 'plain', col: '#dfcab6', line: '#ecd8c0', base: 'stucco', h0: 4.2, st: 4.05, bay: 2.1, sill: 2, slope: '#5d3a30', cornice: 0.5, dorm: 6, dormCol: '#8c8f90', bays: [{ u: 0.115, w: 3.7, d: 0.22, cut: 0.01 }, { u: 0.8, w: 3.7, d: 0.22, cut: 0.01 }], ground: 'sssgssss', aus: [[0.65, 'BAKLAVA', '#23524c', '#f6e7cf']] },
  // 21 (L) · 4 storeys, 17/20 m · block: bis 1900 · monument 09030761
  o21: { body: 'stucco', col: '#dcceaa', line: '#eee2c0', base: 'stucco', h0: 4.3, st: 4.2, bay: 2.4, sill: 2, slope: '#cf5a34', cornice: 0.7, ground: 'ssgsswss', aus: [[0.85, 'BÜCHER', '#23211f', '#f3e7c6']] },
  // 187 (R) · 5 storeys, 17/21 m · block: bis 1900 · monument 09030761
  o187: { body: 'stucco', col: '#e5d1a6', line: '#f0dfb6', base: 'stucco', h0: 4.0, st: 3.2, bay: 2.15, sill: 1, slope: '#93372b', cornice: 0.55, dorm: 8, dormCol: '#c9c6bc', ground: 'sssdsss', aus: [[0.2, 'ROSES', '#5a1836', '#ffb8d2']] },
  // 20 (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o20: { body: 'stucco', col: '#e9e4d4', line: '#f3efe2', base: 'stucco', h0: 4.1, st: 3.8, bay: 2.1, sill: 2, slope: '#6d747a', slopeSkin: 'bitumen', cornice: 0.65, ivy: [[9, 12.5, 2.8, 6]] },
  // 188 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o188: { body: 'stucco', col: '#dfe2e4', line: '#eef0f0', base: 'stucco', h0: 4.2, st: 3.8, bay: 2.6, sill: 2, slope: '#3f4146', cornice: 0.7, ground: 'ssgsss' },
  // 19A (L) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o19a: { body: 'plain', col: '#bf6a54', line: '#d98d70', base: 'stucco', baseCol: '#c97a62', h0: 4.1, st: 3.75, bay: 2.55, sill: 1, slope: '#d25c36', cornice: 0.4, ivy: [[0, 3, 2.6, 9.5], [2.5, 11, 3, 5.4]], awn: '#1f5a45', ground: 'sdsss', aus: [[0.1, 'BAR', '#23211f', '#f0c0a0']] },
  // 189 (R) · 5 storeys, 18/22 m · block: bis 1900 · monument 09030761
  o189: { body: 'plain', col: '#d8ccb8', line: '#e4dac8', base: 'stucco', h0: 4.1, st: 3.4, bay: 2.0, sill: 1, slope: '#94382c', cornice: 0.5, ground: 'sdssss', wear: 1.3 },
  // 19 (L) · 5 storeys, 20/22 m · block: bis 1900 · monument 09030761
  o19: { body: 'stucco', col: '#e5dbb9', line: '#f1ead2', base: 'stucco', h0: 4.2, st: 4.0, bay: 2.2, sill: 2, cornice: 0.7, ground: 'sssgss', awn: '#3f4246', awnIf: k => k < 3 },
  // 190 (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09030761
  o190: { body: 'stucco', col: '#d9bd88', line: '#eadcb8', base: 'stucco', baseCol: '#57534f', h0: 4.3, st: 3.75, bay: 2.25, sill: 2, slope: '#8d3a2e', cornice: 0.65, ground: 'ssgsss', pass: 0, doorCol: '#6a6a6a', wear: 1.4, aus: [[0.62, 'SO36', '#111111', '#f4f2ec']] },
  // 18 (L) · 4 storeys, 16/20 m · block: bis 1900 · monument 09030761
  o18: { body: 'stucco', col: '#dfae86', line: '#efc79c', base: 'stucco', baseCol: '#d9a57c', h0: 4.0, st: 3.0, bay: 2.5, sill: 1, slope: '#b8583f', awn: '#12806a', aus: [[0.3, 'CAFÉ', '#12806a', '#f4eed8']] },
  // 17 (L) · 5 storeys, 17/19 m · block: bis 1900 · monument 09030761
  o17: { body: 'plain', col: '#6c7890', line: '#8a94a6', base: 'stucco', baseCol: '#8d93a0', h0: 4.0, st: 3.3, bay: 2.3, sill: 1, slope: '#6a6f72', slopeSkin: 'bitumen', cornice: 0.4, awn: '#a03450', awnIf: k => k < 4 },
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
