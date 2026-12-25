// Berlin Life — torstrasse/houses: how every house of Torstraße looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.
export const LOOK = {
  // Friedrichstraße 118, Friedrichstraße 119 (R) · 7 storeys, 28/28 m · block: bis 1900
  tx_1: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.85, sill: 2 },
  // 231 (L) · 6 storeys, 26/26 m · block: bis 1900 · monument 09080474
  t231: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.36, sill: 2 },
  // 230 (R) · 5 storeys, 24/26 m · block: bis 1900 · monument 09011331
  t230: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 225+227 (L) · 5 storeys, 26/26 m · block: bis 1900
  t225: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 223 (L) · 6 storeys, 23/24 m · block: bis 1900
  t223: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.76, sill: 2 },
  // 222 (R) · 5 storeys, 22/23 m · block: bis 1900 · monument 09011331 09080120
  t222: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 221 (L) · 7 storeys, 22/22 m · block: bis 1900
  t221: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 220 (R) · 5 storeys, 22/23 m · block: bis 1900 · monument 09011331
  t220: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 218 (R) · 6 storeys, 25/25 m · block: bis 1900 · monument 09011331
  t218: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.06, sill: 2 },
  // 213+215+217 (L) · 7 storeys, 19/22 m · block: bis 1900 · monument 09097899
  t213: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 216 (R) · 6 storeys, 22/25 m · block: bis 1900 · monument 09011331
  t216: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 205+207+209+211+213 (L) · 8 storeys, 25/25 m · block: bis 1900 · monument 09097899
  t205: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // ? (R) · 5 storeys, 24/24 m · block: bis 1900 · monument 09011331
  tx_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 203 (L) · 8 storeys, 22/25 m · block: bis 1900 · monument 09097899
  t203: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 210+208 (R) · 8 storeys, 25/25 m · block: bis 1900 · monument 09011331 09097899
  t210: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.86, sill: 2 },
  // 201 (L) · 7 storeys, 20/23 m · block: bis 1900 · monument 09097899
  t201: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 199 (L) · 4 storeys, 16/20 m · block: bis 1900
  t199: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 206+204+202+200 (R) · 8 storeys, 25/25 m · block: bis 1900 · monument 09011331 09097899
  t206: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.87, sill: 2 },
  // 197 (L) · 5 storeys, 19/22 m · block: bis 1900
  t197: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 195 (L) · 6 storeys, 24/25 m · block: bis 1900
  t195: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.84, sill: 2 },
  // 198+196 (R) · 7 storeys, 22/22 m · block: bis 1900 · monument 09011331 09097899
  t198: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.87, sill: 2 },
  // 190 (R) · 7 storeys, 23/22 m · block: bis 1900 · monument 09011331 09097899
  t190: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 189 (L) · 7 storeys, 21/24 m · block: bis 1900
  t189: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.78, sill: 2 },
  // ? (L) · 1 storeys, 21/24 m · block: bis 1900
  tx_3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 187 (L) · 6 storeys, 20/20 m · block: bis 1900
  t187: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.06, sill: 2 },
  // 188+186+184 (R) · 6 storeys, 20/20 m · block: bis 1900 · monument 09011331 09097899
  t188: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // 185 (L) · 5 storeys, 25/25 m · block: bis 1900
  t185: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 183 (L) · 6 storeys, 24/24 m · block: bis 1900
  t183: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 182 (R) · 5 storeys, 18/20 m · block: bis 1900 · monument 09011331
  t182: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.32, sill: 2 },
  // 180 (R) · 4 storeys, 16/20 m · block: bis 1900 · monument 09011331
  t180: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.77, sill: 2 },
  // 179 (L) · 6 storeys, 27/27 m · block: bis 1900
  t179: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.44, sill: 2 },
  // 178+176 (R) · 6 storeys, 19/20 m · block: bis 1900 · monument 09011331
  t178: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.90, sill: 2 },
  // 177 (L) · 8 storeys, 24/26 m · block: bis 1900
  t177: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 175 (L) · 6 storeys, 24/26 m · block: bis 1900
  t175: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 174 (R) · 4 storeys, 15/19 m · block: bis 1900 · monument 09011331
  t174: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.53, sill: 2 },
  // 173 (L) · 6 storeys, 22/26 m · block: bis 1900
  t173: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.56, sill: 2 },
  // 172 (R) · 4 storeys, 19/23 m · block: bis 1900 · monument 09011331
  t172: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 169+171 (L) · 6 storeys, 25/25 m · block: bis 1900
  t169: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 170 (R) · 5 storeys, 22/24 m · block: bis 1900 · monument 09011331
  t170: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 168 (R) · 5 storeys, 22/24 m · block: bis 1900 · monument 09011331
  t168: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.25, sill: 2, roof: '#4a4a48' },
  // 167 (L) · 5 storeys, 21/25 m · block: bis 1900
  t167: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.15, sill: 2 },
  // 165 (L) · 6 storeys, 20/23 m · block: bis 1900
  t165: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.12, sill: 2 },
  // 164 (R) · 6 storeys, 19/20 m · block: bis 1900 · monument 09011331 09080101
  t164: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 163 (L) · 6 storeys, 22/24 m · block: bis 1900
  t163: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 162 (R) · 4 storeys, 18/21 m · block: bis 1900 · monument 09011331
  t162: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 161 (L) · 6 storeys, 21/24 m · block: bis 1900
  t161: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.26, sill: 2 },
  // 160+158 (R) · 6 storeys, 19/20 m · block: bis 1900 · monument 09011331 09097899
  t160: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 159 (L) · 5 storeys, 21/24 m · block: bis 1900
  t159: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 157 (L) · 4 storeys, 16/19 m · block: bis 1900
  t157: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 156 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09011331
  t156: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.88, sill: 2 },
  // 155 (L) · 7 storeys, 22/25 m · block: bis 1900
  t155: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.83, sill: 2 },
  // 154 (R) · 6 storeys, 22/22 m · block: bis 1900 · monument 09011331
  t154: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.52, sill: 2 },
  // 153 (L) · 5 storeys, 18/24 m · block: bis 1900 · monument 09010061
  t153: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.48, sill: 2 },
  // Ackerstraße 1A (R) · 5 storeys, 19/22 m · block: bis 1900 · monument 09011331
  tx_4: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 152 (R) · 7 storeys, 22/24 m · block: bis 1900 · monument 09011331 09097899
  t152: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.88, sill: 2 },
  // 151 (L) · 5 storeys, 20/24 m · block: bis 1900 · monument 09010061
  t151: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.93, sill: 2 },
  // 149 (L) · 6 storeys, 20/25 m · block: bis 1900
  t149: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 150+148 (R) · 6 storeys, 19/21 m · block: bis 1900 · monument 09011331 09097899
  t150: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 147 (L) · 6 storeys, 20/24 m · block: bis 1900
  t147: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 146 (R) · 4 storeys, 20/24 m · block: bis 1900 · monument 09011331 09080097
  t146: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 145 (L) · 6 storeys, 20/23 m · block: bis 1900
  t145: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.10, sill: 2 },
  // 141 (L) · 6 storeys, 19/24 m · block: bis 1900
  t141: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2 },
  // 144+142+140 (R) · 7 storeys, 23/32 m · block: bis 1900 · monument 09011331
  t144: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 139 (L) · 5 storeys, 16/16 m · block: bis 1900
  t139: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.88, sill: 2 },
  // 138 (R) · 6 storeys, 20/27 m · block: bis 1900 · monument 09011331 09080095
  t138: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 137 (L) · 4 storeys, 17/23 m · block: bis 1900
  t137: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.17, sill: 2 },
  // 136 (R) · 8 storeys, 24/27 m · block: bis 1900 · Hotel MANI by AMANO · monument 09011331
  t136: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.80, sill: 2 },
  // 133 (L) · 4 storeys, 17/19 m · block: bis 1900
  t133: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // ? (L) · ? storeys, 2/3 m · block: bis 1900
  tx_5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 131 (L) · 7 storeys, 22/22 m · block: bis 1900
  t131: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2 },
  // 132 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09011331
  t132: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.63, sill: 2 },
  // 130 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09011331
  t130: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 129 (L) · 5 storeys, 24/24 m · block: bis 1900
  t129: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 128 (R) · 4 storeys, 16/19 m · block: bis 1900 · monument 09011331
  t128: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 126 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09011331
  t126: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.55, sill: 2 },
  // 124 (R) · ? storeys, 22/23 m · block: bis 1900 · monument 09011331
  t124: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 125 (L) · 6 storeys, 25/25 m · block: bis 1900
  t125: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 124 (R) · 5 storeys, 17/22 m · block: bis 1900 · monument 09011331
  t124_2: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.20, sill: 2 },
  // 122 (R) · 6 storeys, 17/22 m · block: bis 1900 · monument 09011331
  t122: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2, roof: '#4a4a48' },
  // 120 (R) · 5 storeys, 22/25 m · block: bis 1900 · monument 09011331 09080138
  t120: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 119 (L) · 6 storeys, 25/27 m · block: gemischte Baualtersklasse · colour #e4e1d8 (OSM)
  t119: { body: 'modern', col: '#e4e1d8', base: 'shop', h0: 4.6, st: 4.16, roof: '#c9c7c0' },
  // 118+116 (R) · 6 storeys, 20/23 m · block: bis 1900 · monument 09011331
  t118: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.00, sill: 2 },
  // 117 (L) · 7 storeys, 24/26 m · block: gemischte Baualtersklasse
  t117: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.17 },
  // 115 (L) · 5 storeys, 20/23 m · block: gemischte Baualtersklasse
  t115: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.98, roof: '#c75d4d' },
  // 114 (R) · 5 storeys, 23/24 m · block: bis 1900 · monument 09011331
  t114: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 113 (L) · 5 storeys, 19/24 m · block: gemischte Baualtersklasse
  t113: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.55, roof: '#c75d4d' },
  // 111 (L) · 4 storeys, 16/19 m · block: gemischte Baualtersklasse
  t111: { body: 'modern', col: '#cfc6b2', base: 'modern', h0: 4.6, st: 3.67 },
  // 112 (R) · 6 storeys, 19/24 m · block: bis 1900 · monument 09011331
  t112: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.96, sill: 2 },
  // 109 (L) · 6 storeys, 20/27 m · block: gemischte Baualtersklasse
  t109: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.16 },
  // 110 (R) · 5 storeys, 23/26 m · block: bis 1900 · monument 09011331
  t110: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.57, sill: 2 },
  // 105+107 (L) · 4 storeys, 17/24 m · block: bis 1900 · monument 09080473
  t105: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.27, sill: 2 },
  // 106 (R) · 5 storeys, 23/26 m · block: bis 1900 · monument 09011331
  t106: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 104 (R) · 5 storeys, 19/24 m · block: bis 1900 · monument 09011331
  t104: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.65, sill: 2 },
  // 103 (L) · 7 storeys, 16/27 m · block: bis 1900
  t103: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // ? (L) · ? storeys, 19/19 m · block: bis 1900
  tx_6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 102 (R) · 5 storeys, 19/25 m · block: bis 1900 · monument 09011331
  t102: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 101 (L) · 5 storeys, 19/24 m · block: bis 1900
  t101: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 99 (L) · 5 storeys, 22/25 m · block: bis 1900
  t99: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 100 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09011331
  t100: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 98 (R) · 5 storeys, 20/24 m · block: bis 1900 · monument 09011331
  t98: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 97 (L) · 5 storeys, 22/26 m · block: bis 1900
  t97: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.38, sill: 2 },
  // 96 (R) · 5 storeys, 22/22 m · block: bis 1900 · monument 09011331
  t96: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.22, sill: 2 },
  // 95 (L) · 4 storeys, 17/22 m · block: bis 1900 · monument 09080472
  t95: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.10, sill: 2 },
  // 94 (R) · 5 storeys, 21/25 m · block: bis 1900 · monument 09011331
  t94: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.07, sill: 2 },
  // 93 (L) · 5 storeys, 24/24 m · block: bis 1900
  t93: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 92 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09011331
  t92: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // Gormannstraße 18D, Gormannstraße 18E (L) · 5 storeys, 18/24 m · block: bis 1900
  tx_7: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.38, sill: 2 },
  // 90 (R) · 5 storeys, 20/22 m · block: bis 1900 · monument 09011331
  t90: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 89 (L) · 5 storeys, 20/25 m · block: bis 1900
  t89: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.90, sill: 2 },
  // 88 (R) · 5 storeys, 20/25 m · block: bis 1900 · monument 09011331
  t88: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.80, sill: 2 },
  // 85+87 (L) · 4 storeys, 18/20 m · block: bis 1900 · monument 09010216 09095574
  t85: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.50, sill: 2 },
  // 86 (R) · 7 storeys, 23/27 m · block: bis 1900 · monument 09011331
  t86: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.03, sill: 2 },
  // 84 (R) · 7 storeys, 22/27 m · block: bis 1900 · monument 09011331
  t84: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.92, sill: 2 },
  // 83 (L) · 4 storeys, 16/20 m · block: bis 1900 · monument 09010216
  t83: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.83, sill: 2 },
  // 82 (R) · 5 storeys, 19/23 m · block: bis 1900 · monument 09011331
  t82: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.70, sill: 2 },
  // 80 (R) · 6 storeys, 23/26 m · block: bis 1900 · monument 09011331
  t80: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.64, sill: 2 },
  // 79 (L) · 4 storeys, 15/19 m · block: bis 1900 · monument 09010216
  t79: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.43, sill: 2 },
  // 78 (R) · 4 storeys, 14/26 m · block: bis 1900 · monument 09011331
  t78: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.23, sill: 2, roof: '#a85a48' },
  // 76 (R) · 5 storeys, 22/23 m · block: bis 1900 · monument 09011331
  t76: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 75 (L) · 5 storeys, 20/23 m · block: bis 1900 · monument 09010216 09095571
  t75: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.75, sill: 2 },
  // 74 (R) · 2 storeys, 6/8 m · block: bis 1900 · monument 09011331
  t74: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 72 (R) · 6 storeys, 22/24 m · block: bis 1900 · monument 09011331
  t72: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.48, sill: 2 },
  // 69 (L) · 4 storeys, 20/24 m · block: bis 1900
  t69: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 70 (R) · 5 storeys, 24/24 m · block: bis 1900 · monument 09011331 09080078
  t70: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2, roof: '#a85a48' },
  // 67 (L) · 1 storeys, 3/6 m · block: bis 1900
  t67: { body: 'stucco', col: '#cfc6b2', base: 'stucco', sill: 2 },
  // 68 (R) · 6 storeys, 25/26 m · block: bis 1900 · monument 09011331
  t68: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.16, sill: 2 },
  // 66 (R) · 5 storeys, 23/24 m · block: bis 1900 · monument 09011331
  t66: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.55, sill: 2 },
  // 65 (L) · 5 storeys, 22/22 m · block: bis 1900
  t65: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.32, sill: 2 },
  // 64 (R) · 5 storeys, 21/24 m · block: bis 1900 · monument 09011331
  t64: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.12, sill: 2 },
  // 62 (R) · 6 storeys, 22/23 m · block: bis 1900 · monument 09011331
  t62: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.46, sill: 2 },
  // 61 (L) · 5 storeys, 19/22 m · block: bis 1900
  t61: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.57, sill: 2 },
  // 60 (R) · 6 storeys, 20/24 m · block: bis 1900 · monument 09011331
  t60: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.16, sill: 2 },
  // 59 (L) · 5 storeys, 20/23 m · block: bis 1900
  t59: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.82, sill: 2 },
  // 58 (R) · 4 storeys, 18/21 m · block: bis 1900 · monument 09011331
  t58: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // 56 (R) · 4 storeys, 18/21 m · block: bis 1900 · monument 09011331
  t56: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.30, sill: 2 },
  // Alte Schönhauser Straße 2 (R) · 7 storeys, 20/27 m · block: bis 1900 · Numa · monument 09011331
  tx_8: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // Schönhauser Allee 188 (L) · 7 storeys, 21/27 m · block: bis 1900
  tx_9: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 52 (R) · 8 storeys, 25/25 m · block: ? · monument 09011331
  t52: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.94 },
  // Linienstraße 40, Rosa-Luxemburg-Straße 51 (R) · 6 storeys, 23/26 m · block: ? · monument 09011331
  tx_10: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.64 },
  // 49 (L) · 8 storeys, 30/33 m · block: gemischte Baualtersklasse
  t49: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.69 },
  // 42+44+48 (R) · 7 storeys, 26/28 m · block: 1911-1920 · monument 09011331
  t42: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.58, sill: 2 },
  // 43 (L) · 5 storeys, 23/24 m · block: gemischte Baualtersklasse
  t43: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 41 (L) · 5 storeys, 22/22 m · block: gemischte Baualtersklasse
  t41: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.40 },
  // 39 (L) · 5 storeys, 20/24 m · block: gemischte Baualtersklasse
  t39: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.93 },
  // 40 (R) · 5 storeys, 22/26 m · block: 1911-1920 · monument 09011331
  t40: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.22, sill: 2 },
  // 37 (L) · 5 storeys, 24/24 m · block: gemischte Baualtersklasse
  t37: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.60 },
  // 33+35 (L) · 8 storeys, 29/29 m · block: 1901-1910
  t33: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.47, sill: 2 },
  // 25 (L) · 6 storeys, 25/27 m · block: 1901-1910
  t25: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.16, sill: 2 },
  // 23 (L) · 5 storeys, 25/27 m · block: 1901-1910
  t23: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 34+32+30+28+26+24+22+20+18+16+14+12+10 (R) · 5 storeys, 21/25 m · block: 1901-1910 · monument 09011331
  t34: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.00, sill: 2 },
  // 19 (L) · 7 storeys, 21/29 m · block: 1901-1910
  t19: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 2.70, sill: 2 },
  // 9A+9B+9C+11+15 (L) · 5 storeys, 24/24 m · block: 1901-1910 · monument 09095419
  t9a: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.60, sill: 2 },
  // 5+7+7A+7B+7C (L) · 5 storeys, 22/22 m · block: 1901-1910 · monument 09095419
  t5: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 4.43, sill: 2 },
  // 6 (R) · 6 storeys, 23/26 m · block: 1901-1910 · monument 09011331
  t6: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.66, sill: 2 },
  // 3 (L) · 5 storeys, 20/24 m · block: 1901-1910 · monument 09095419
  t3: { body: 'stucco', col: '#cfc6b2', base: 'stucco', h0: 4.6, st: 3.95, sill: 2 },
  // Weydingerstraße 20, Weydingerstraße 22 (R) · 5 storeys, 21/21 m · block: 1921-1930 · monument 09011331 09080047
  tx_11: { body: 'punch', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 4.05 },
  // 1 (L) · 7 storeys, 21/38 m · 1927 · Soho House Berlin · monument 09050113
  t1: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 2.80 },
  // Prenzlauer Allee 1 (R) · 2 storeys, 8/10 m · block: ? · Verwalterhaus · monument 09050114
  tx_12: { body: 'modern', col: '#cfc6b2', base: 'shop', h0: 4.6, st: 3.80 },
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {};
