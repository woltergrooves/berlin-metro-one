// Berlin Life — torstrasse/houses: how every house of Torstraße looks, from one end to the other. The line above a house: what is known for certain (survey, monument office), then what the official oblique aerial view of 2025 shows (only looked at). How to describe a house: docs/STREETS.md.
//   H(storeys, height of a storey, width of a window axis, look) · S: the same with shops on the ground floor · old: stucco of 1870 to 1914 (sill 1: most of it knocked off) · plain: plaster without ornament
//   slab: GDR slabs of 1984 to 1989 with a red storey in the roof · beamte: flats of the Beamten-Wohnungs-Verein, 1903 to 1906
const RED = '#a4503f', SHEETS = ['stucco', 'blocks', 'slab', 'brickold', 'modern'], byte = (c, i) => parseInt(c.slice(i, i + 2), 16);
/** The painted sheets come out lighter and paler than the colour you give, flat roofs too light. */
const dim = (c, p = 1.5, k = 1) => '#' + [1, 3, 5].map(i => Math.round(255 * k * (byte(c, i) / 255) ** p).toString(16).padStart(2, '0')).join('');
/** Red roofs are tiles, the others bitumen or slate. */
const skin = c => (c && byte(c, 1) - byte(c, 5) < 54 ? 'bitumen' : 'pan');
const H = (n, st, bay, o) => {
  const q = { st, bay, ...o }; q.slopeSkin ||= skin(q.slope); if (q.slope && q.slopeSkin === 'bitumen') q.slope = dim(q.slope, 1.3, 0.85); q.roofSkin ||= skin(q.roof); if (q.roofSkin === 'bitumen') q.roof = dim(q.roof || '#8f918d', 1.3, 0.85);
  if (SHEETS.includes(q.body)) { q.line ||= q.col; if (!q.baseCol && !SHEETS.includes(q.base)) q.baseCol = dim(q.col, 1, 0.9); if (q.body !== 'brickold') q.col = dim(q.col); if (q.bays) q.bays = q.bays.map(b => (b.col && b.style !== 'glass' ? { ...b, col: dim(b.col) } : b)); } return q;
};
const S = (n, st, bay, o) => H(n, st, bay, { ...o, base: o.base === 'foot' || o.base === 'erd' ? ['shop', 'laden', 'bogenladen'][Math.round(bay * 100 + st * 100) % 3] : o.base });
const old = (col, o) => ({ body: o.sill === 1 ? 'old' : 'stucco', col, base: 'foot', h0: 4.4, sill: 2, ...o }), plain = (col, o) => ({ body: 'putz', col, base: 'erd', h0: 4.2, cornice: 0.35, sill: 1, ...o });
const slab = (col, part, o) => ({ body: 'slab', col, base: 'erd', h0: 3.4, cornice: 0.15, belt: 0.08, roof: '#9aa09c', levels: part < 0.95 ? [[part, 'slab'], [1, 'mansard', RED]] : null, ...o });
const beamte = o => old('#e4e2da', { baseCol: '#a8604c', h0: 4, sill: 1, slope: '#c4553d', roof: '#b04a37', roofSkin: 'bitumen', line: '#e9e6dd', yard: '#d9d4c8', ...o });

export const LOOK = {
  // ── Oranienburger Tor to Tucholskystraße ──
  // Friedrichstraße 118, Friedrichstraße 119 (R) · 7 storeys, 28/28 m · seen 2025: office of grey-beige stone, narrow piers, a lower wing along Torstraße with a garden on its roof
  tx_1: H(8, 3.30, 2.34, { body: 'dense', col: '#b9b3a4', base: 'lobby', h0: 4.6, cornice: 0.2, roof: '#a7a49a', yard: '#d8d6cf' }),
  // 231 (L) · 6 storeys, 26/26 m · monument 09080474 · seen 2025: cream sandstone colour, all its stucco, slate mansard, a big dark dome with a lantern over the round corner, gardens on the roof
  t231: S(6, 4.40, 3.15, { ...old('#dccfb4', {}), h0: 4.4, cornice: 0.8, belt: 0.35, slope: '#4b505c', roof: '#98a07c', dorm: 3.4, dormCol: '#6a6f7a', pil: [2, 0.5, 0.2], bays: [{ u: 0.1, w: 3.4, d: 0.7, from: 1, to: 4, balcony: {} }] }),
  // 230 (R) · 5 storeys, 24/26 m · monument 09011331 · seen 2025: pale grey stucco, dark grey roof, stands alone, a large painting on the bare west wall
  t230: S(5, 4.95, 2.78, old('#cbccc7', { slope: '#6d7073', balc: [{ every: 5, off: 2, w: 1.3, from: 1, to: 2 }] })),
  // 225+227 (L) · 5 storeys, 26/26 m · seen 2025: white stucco, two bays, planted brownish terraces on the roof
  t225: S(6, 4.40, 3.00, old('#dee0dc', { roof: '#a08a6c', slope: '#a4503f', bays: [{ u: 0.18, w: 3, from: 0, to: 4, balcony: {} }, { u: 0.8, w: 3, from: 0, to: 4, balcony: {} }] })),
  // 223 (L) · 6 storeys, 23/24 m · seen 2025: light grey, a bay at each end, flat grey roof
  t223: S(6, 3.80, 3.00, old('#cbc8c0', { roof: '#8d9293', bays: [{ u: 0.14, w: 2.8, from: 0, to: 3, balcony: {} }, { u: 0.86, w: 2.8, from: 0, to: 3, balcony: {} }] })),
  // 222 (R) · 5 storeys, 22/23 m · monument 09011331 09080120 · seen 2025: old pink plaster, light sheet metal roof with skylights, two flat bays with a balcony on top
  t222: S(5, 4.40, 3.05, old('#ceb6b1', { slope: '#aeb3b7', slopeSkin: 'seam', roof: '#aeb3b7', bays: [{ u: 0.26, w: 3.2, d: 0.45, from: 1, to: 3, balcony: {} }, { u: 0.74, w: 3.2, d: 0.45, from: 1, to: 3, balcony: {} }] })),
  // 221 (L) · 7 storeys, 22/22 m · seen 2025: pale yellow-green, plain, a red storey in the roof, flat grey roof
  t221: S(6, 3.56, 3.10, plain('#dadabb', { roof: '#8d9594', levels: [[0.86, 'putz'], [1, 'square', '#b84c40']] })),
  // 220 (R) · 5 storeys, 22/23 m · monument 09011331 · seen 2025: grey-green stucco, two bays, balconies beside them, red tiles only along the eaves
  t220: S(5, 4.35, 3.00, old('#bcbeb0', { roof: '#949894', slope: '#a4503f', bays: [{ u: 0.2, w: 3.2, from: 0, to: 3, balcony: {} }, { u: 0.8, w: 3.2, from: 0, to: 3, balcony: {} }], balc: [{ every: 9, off: 0, from: 0, to: 3 }, { every: 9, off: 3, from: 0, to: 3 }, { every: 9, off: 5, from: 0, to: 3 }, { every: 9, off: 8, from: 0, to: 3 }] })),
  // 218 (R) · 6 storeys, 25/25 m · monument 09011331 · seen 2025: whitish lavender, a red storey in the roof with four big sloping studio windows
  t218: H(6, 4.12, 2.67, old('#d3d4d8', { roof: '#9a9e9c', levels: [[0.82, 'stucco'], [1, 'atelier', '#a8503e']] })),
  // 213+215+217 (L) · 7 storeys, 19/22 m · monument 09097899 · seen 2025: GDR slab with brick-red panels, white ground floor, red mansard, corner at Novalisstraße
  t213: S(6, 3.10, 3.28, slab('#a56a58', 0.99, { base: 'shop', baseCol: '#dcd9d0', h0: 3.4, slope: '#c0493d' })),
  // 216 (R) · 6 storeys, 22/25 m · monument 09011331 · seen 2025: school of dark brick with pale upright ribs, flat brown roof with skylights
  t216: H(6, 3.60, 3.01, { body: 'schule', col: '#8f6353', line: '#c9bba4', base: 'schule', h0: 4, cornice: 0.3, pil: [2, 0.5, 0.22], roof: '#a8937f', yard: '#8f6353' }),
  // 205+207+209+211+213 (L) · 8 storeys, 25/25 m · monument 09097899 · seen 2025: GDR slab, grey-beige, stacks of brown balconies, red storey with skylights, dark flat roof
  t205: S(7, 3.57, 2.31, slab('#bdb3a6', 0.86, { h0: 3.6, base: 'shop', roof: '#50535f', balc: [{ every: 6, off: 2, w: 1.9, d: 1.4, from: 0, to: 4, kind: 'solid', rail: '#8b6b5a' }, { every: 6, off: 4, w: 1.9, d: 1.4, from: 0, to: 4, kind: 'solid', rail: '#8b6b5a' }] })),
  // ? (R) · 5 storeys, 24/24 m · monument 09011331 · seen 2025: school of brown brick, wide windows, flat roof full of solar panels
  tx_2: H(5, 4.80, 3.70, { body: 'ziegel', col: '#85604f', line: '#9b7a66', base: 'ziegel', h0: 4.4, cornice: 0.25, roof: '#4d5257', yard: '#85604f' }),
  // 203 (L) · 8 storeys, 22/25 m · monument 09097899 · seen 2025: GDR slab like its neighbour, lighter balconies
  t203: S(7, 3.03, 2.23, slab('#c0b6a9', 0.86, { h0: 3.6, base: 'shop', roof: '#50535f', balc: [{ every: 4, off: 1, w: 1.9, d: 1.4, from: 0, to: 4, kind: 'solid', rail: '#b8a893' }] })),
  // 210+208 (R) · 8 storeys, 25/25 m · monument 09011331 09097899 · seen 2025: GDR slab, behind red scaffolding nets in 2025 (guess: colour)
  t210: S(8, 3.00, 3.04, slab('#d3c5b2', 0.87, { base: 'shop', h0: 3.6 })),
  // 201 (L) · 7 storeys, 20/23 m · monument 09097899 · seen 2025: GDR slab, grey, narrow white bays towards the corner of Borsigstraße
  t201: H(7, 2.77, 3.08, slab('#b9b4ab', 0.86, { h0: 3.6, base: 'shop', roof: '#9aa3a0', bays: [{ u: 0.32, w: 1.8, d: 0.9, from: 0, style: 'glass', col: '#d5d7d4' }, { u: 0.72, w: 1.8, d: 0.9, from: 0, style: 'glass', col: '#d5d7d4' }] })),
  // 199 (L) · 4 storeys, 16/20 m · seen 2025: salmon, low, the corner cut off, red tiles
  t199: S(4, 3.80, 2.06, plain('#dba58d', { base: 'shop', slope: '#c84f41' })),
  // 206+204+202+200 (R) · 8 storeys, 25/25 m · monument 09011331 09097899 · seen 2025: GDR slab, behind red nets in 2025, workers on the roof (guess: colour)
  t206: S(8, 3.01, 3.59, slab('#d9cdbb', 0.87, { base: 'shop', h0: 3.6 })),
  // 197 (L) · 5 storeys, 19/22 m · seen 2025: never repainted, grey-beige, yellow ground floor, brown tiles
  t197: H(5, 3.37, 2.53, old('#c6b8a1', { baseCol: '#c9b477', slope: '#76594e', sill: 1 })),
  // 195 (L) · 6 storeys, 24/25 m · seen 2025: dark red, long white balconies, red roof with a terrace
  t195: S(5, 4.28, 3.30, plain('#8f514c', { base: 'shop', slope: '#c64c42', line: '#d8cfc6', balc: [{ every: 4, off: 0, w: 2, from: 0, to: 3, kind: 'solid', rail: '#ddd6cc' }] })),
  // 198+196 (R) · 7 storeys, 22/22 m · monument 09011331 09097899 · seen 2025: GDR slab at the corner of Tucholskystraße, behind red nets in 2025 (guess: colour)
  t198: S(7, 3.07, 2.88, slab('#d3c5b2', 0.86, {})),
  // 190 (R) · 7 storeys, 23/22 m · monument 09011331 09097899 · seen 2025: GDR slab at the corner, grey-beige, red storey in the roof
  t190: S(7, 3.20, 3.16, slab('#c2bbae', 0.85, {})),
  // ── Gartenstraße ──
  // 189 (L) · 7 storeys, 21/24 m · seen 2025: GDR slab at the corner, grey, red storey in the roof
  t189: S(7, 2.98, 3.14, slab('#c4c2bb', 0.86, { h0: 3.4 })),
  // ? (L) · 1 storeys, 21/24 m · part of the same slab in the yard · guess: front not visible in the aerial view
  tx_3: H(6, 3.76, 3.00, slab('#c4c2bb', 0.86, { h0: 3.4 })),
  // 187 (L) · 6 storeys, 20/20 m · seen 2025: GDR slab, a stack of balconies, red strip
  t187: H(6, 3.28, 1.20, slab('#cac7bf', 0.84, { h0: 3.4, balc: [{ every: 4, off: 2, w: 1.8, d: 1.3, from: 0, to: 4, kind: 'solid', rail: '#8d8f8e' }] })),
  // 188+186+184 (R) · 6 storeys, 20/20 m · monument 09011331 09097899 · seen 2025: GDR slab, grey-beige, red storey in the roof, whitish flat roof
  t188: H(6, 3.36, 3.06, slab('#c8c1b4', 0.83, { roof: '#c4c7c2' })),
  // 185 (L) · 5 storeys, 25/25 m · seen 2025: white, rich stucco, flat dark roof
  t185: H(6, 4.14, 2.62, old('#e2e5e8', { roof: '#6b7075', slope: '#6b7075', cornice: 0.75 })),
  // 183 (L) · 6 storeys, 24/24 m · seen 2025: yellowish grey, rich stucco, a small metal pyramid on the corner of Gartenstraße, flat red roof
  t183: S(5, 4.80, 3.00, old('#cfc9ae', { roof: '#9a4a40', slope: '#9fa9ae', cornice: 0.8, belt: 0.3, balc: [{ every: 7, off: 5, w: 1.4, from: 0, to: 3 }] })),
  // 182 (R) · 5 storeys, 18/20 m · monument 09011331 · seen 2025: small grey house, dark roof
  t182: S(5, 3.45, 2.47, plain('#b7b7b4', { slope: '#5b5f64' })),
  // 180 (R) · 4 storeys, 16/20 m · monument 09011331 · seen 2025: whitish corner house with dark joints, red tiles, balconies on the corner, a white awning
  t180: S(4, 3.83, 3.00, { ...old('#dedace', {}), body: 'blocks', slope: '#b84f3e', belt: 0.3, balc: [{ every: 9, off: 0, from: 0, to: 2, w: 1.4 }], awn: '#e6e2d8' }),
  // 179 (L) · 6 storeys, 27/27 m · seen 2025: white corner house, a red tiled storey bends round the corner, terraces on top, dark awnings
  t179: S(6, 4.48, 3.05, old('#e6e6e1', { sill: 1, roof: '#83878a', levels: [[0.86, 'stucco'], [1, 'square', '#c4513f']], awn: '#5a5d60' })),
  // 178+176 (R) · 6 storeys, 19/20 m · monument 09011331 · seen 2025: white, slate roof with dormers, a glazed bay, the narrow corner orange
  t178: S(6, 2.98, 3.77, plain('#dde0df', { slope: '#4f5358', roof: '#5b5f63', dorm: 4, dormCol: '#9aa0a3', bays: [{ u: 0.06, w: 2.4, d: 0.8, from: 0, style: 'glass' }], at: ({ dir }) => (dir === 'W' ? { col: '#cf9a6e' } : null) })),
  // 177 (L) · 8 storeys, 24/26 m · seen 2025: white, modern, large panes that end in round arches at the top, red strip above
  t177: H(6, 4.04, 3.42, { body: 'bogen', levels: [[0.8, 'grid'], [1, 'bogen']], col: '#e2e4e2', base: 'shop', h0: 4, line: '#eceeec', cornice: 0.4, slope: '#c04a3e', roof: '#7f8487' }),
  // 175 (L) · 6 storeys, 24/26 m · seen 2025: grey-beige, rich stucco, two bays, flat grey roof
  t175: S(6, 3.84, 3.03, old('#c6c0b0', { roof: '#8f9496', slope: '#8f9496', cornice: 0.7, bays: [{ u: 0.2, w: 2.8, from: 0, to: 4 }, { u: 0.8, w: 2.8, from: 0, to: 4 }] })),
  // 174 (R) · 4 storeys, 15/19 m · monument 09011331 · seen 2025: low house, never repainted, grey-beige, faded tiles
  t174: S(4, 3.60, 2.62, old('#c3b69f', { slope: '#ad9581', sill: 1 })),
  // 173 (L) · 6 storeys, 22/26 m · seen 2025: greyish green, two glazed bays, red strip over the eaves
  t173: S(6, 3.60, 2.93, old('#aeb8a4', { slope: '#c04c3e', roof: '#84898b', bays: [{ u: 0.24, w: 3, from: 0, to: 4, style: 'glass', col: '#8fa08f' }, { u: 0.76, w: 3, from: 0, to: 4, style: 'glass', col: '#8fa08f' }] })),
  // 172 (R) · 4 storeys, 19/23 m · monument 09011331 · seen 2025: whitish grey, red tiles, balconies in the middle
  t172: S(5, 3.75, 2.51, old('#ccd0d1', { slope: '#b34b3d', roof: '#8f9394', balc: [{ every: 7, off: 3, w: 1.4, from: 1, to: 3 }] })),
  // 169+171 (L) · 6 storeys, 25/25 m · seen 2025: white, rich stucco, terraces on the dark roof, red awning
  t169: S(6, 4.04, 2.91, old('#dfe3e6', { roof: '#6e7377', slope: '#6e7377', cornice: 0.75, top: 'glass', balc: [{ every: 4, off: 2, w: 1.4, from: 1, to: 4 }] })),
  // 170 (R) · 5 storeys, 22/24 m · monument 09011331 · seen 2025: turquoise, grey roof
  t170: H(5, 4.30, 2.46, old('#a3c9c2', { slope: '#8f9596', roof: '#8f9596', balc: [{ every: 5, off: 2, w: 1.4, from: 2, to: 2 }] })),
  // 168 (R) · 5 storeys, 22/24 m · monument 09011331 · seen 2025: greyish lilac, black roof
  t168: H(5, 4.25, 2.48, plain('#b9bcc7', { slope: '#4a4c50', sill: 1 })),
  // 167 (L) · 5 storeys, 21/25 m · seen 2025: pale blue corner house at Bergstraße, red tiles
  t167: S(5, 4.20, 2.50, old('#c9d6e4', { slope: '#c95a47', roof: '#7f8487', bays: [{ u: 0.8, w: 2.8, from: 0, to: 3, col: '#dfe5ea' }] })),
  // ── Bergstraße to Ackerstraße ──
  // 165 (L) · 6 storeys, 20/23 m · seen 2025: new corner house of pale stone, tall narrow windows, planted roof with solar panels
  t165: H(6, 3.24, 2.08, { body: 'slot', col: '#cfc3b4', line: '#dbd2c6', base: 'shop', h0: 4, cornice: 0.15, bay: 2.1, top: 'glass', topCol: '#cfc9c0', roof: '#97804f' }),
  // 166 (R) · 5 storeys, 23/24 m · monument 09011331 · seen 2025: whitish, rich stucco, two bays, red tiles with two dormers
  t166: H(6, 3.72, 2.75, old('#d6d6d0', { slope: '#b84f3f', dorm: 6, dormCol: '#5d6165', bays: [{ u: 0.2, w: 2.8, from: 0, to: 3 }, { u: 0.8, w: 2.8, from: 0, to: 3 }] })),
  // 164 (R) · 6 storeys, 19/20 m · monument 09011331 09080101 · seen 2025: brown brick, tall piers, small windows, pale metal roof with skylights
  t164: H(5, 3.70, 2.78, { body: 'leihamt', col: '#8f6b56', line: '#97735d', base: 'leihamt', h0: 3.8, cornice: 0.4, pil: [1, 0.6, 0.24], roof: '#b3b9bd', slope: '#b3b9bd', slopeSkin: 'seam', yard: '#8f6b56' }),
  // 163 (L) · 6 storeys, 22/24 m · seen 2025: white, a bay in the middle, bright red tiles
  t163: H(6, 3.50, 0.98, old('#dfe0de', { slope: '#d05c4a', bays: [{ u: 0.5, w: 3, from: 0, to: 4, balcony: {} }] })),
  // 162 (R) · 4 storeys, 18/21 m · monument 09011331 · seen 2025: narrow, grey-brown, red roof
  t162: H(5, 3.55, 2.58, plain('#b9aea3', { slope: '#a95343' })),
  // 161 (L) · 6 storeys, 21/24 m · seen 2025: light yellow, two bays, red tiles
  t161: S(6, 3.30, 2.20, old('#ded5b2', { slope: '#d05c4a', bays: [{ u: 0.3, w: 2.8, from: 0, to: 4, balcony: {} }, { u: 0.75, w: 2.8, from: 0, to: 4, balcony: {} }] })),
  // 160+158 (R) · 6 storeys, 19/20 m · monument 09011331 09097899 · seen 2025: GDR slab, brownish, red storey in the roof
  t160: H(6, 3.04, 2.48, slab('#aea196', 0.83, { roof: '#b7bcb8' })),
  // 159 (L) · 5 storeys, 21/24 m · seen 2025: white, orange tiles
  t159: S(5, 4.20, 2.34, old('#dbdee2', { slope: '#d4664e' })),
  // 157 (L) · 4 storeys, 16/19 m · seen 2025: dark red, lower than its neighbours, red tiles
  t157: H(5, 3.00, 2.82, old('#7f4a49', { line: '#c9bdb4', slope: '#bf4840', sill: 1 })),
  // 156 (R) · 5 storeys, 20/24 m · monument 09011331 · seen 2025: pale green, red tiles with skylights
  t156: H(5, 3.93, 2.11, old('#cfdccb', { slope: '#c34d40', sill: 1 })),
  // 155 (L) · 7 storeys, 22/25 m · seen 2025: new house, dark windows in a pale frame, red terrace on the roof
  t155: H(7, 2.93, 2.85, { body: 'grid', col: '#d3d4d1', line: '#dcdddb', base: 'shop', h0: 4, bay: 2.7, cornice: 0.15, top: 'glass', topCol: '#dadbd8', roof: '#8f4a44' }),
  // 154 (R) · 6 storeys, 22/22 m · monument 09011331 · seen 2025: whitish ashlar, dark flat roof, heavy cornice, bays and balconies on the cut corner
  t154: S(6, 3.56, 3.06, { ...old('#ddd8ce', {}), body: 'blocks', cornice: 0.8, roof: '#5a5856', balc: [{ every: 20, off: 0, w: 1.6, from: 0, to: 4 }] }),
  // 153 (L) · 5 storeys, 18/24 m · monument 09010061 · seen 2025: pinkish brown stucco, corner of Ackerstraße, old dark red tiles, tables under white parasols
  t153: S(5, 3.52, 2.85, old('#cba993', { slope: '#94483f', cornice: 0.8, baseCol: '#c2a18b' })),
  // ── Ackerstraße to Rosenthaler Platz ──
  // Ackerstraße 1A (R) · 5 storeys, 19/22 m · monument 09011331 · red tiles; front towards Ackerstraße · guess: front not visible in the aerial view
  tx_4: S(5, 3.65, 8.37, old('#c9bda6', { slope: '#a5503f' })),
  // 152 (R) · 7 storeys, 22/24 m · monument 09011331 09097899 · seen 2025: GDR slab at the corner, reddish brown panels
  t152: H(7, 3.07, 2.82, slab('#a57a6d', 0.86, { roof: '#b7bcb8' })),
  // 151 (L) · 5 storeys, 20/24 m · monument 09010061 · seen 2025: whitish, the corner cut off, orange tiles
  t151: S(5, 3.98, 2.82, old('#e2ddcd', { slope: '#d9704a', sill: 1 })),
  // 149 (L) · 6 storeys, 20/25 m · seen 2025: new house, grey, large windows, terraces with solar panels
  t149: H(6, 3.20, 2.80, { body: 'grid', col: '#a9aca6', line: '#b9bcb6', base: 'shop', h0: 4, bay: 2.8, st: 3.2, cornice: 0.15, top: 'glass', topCol: '#b9bcb8', roof: '#a7a9a6' }),
  // 150+148 (R) · 6 storeys, 19/21 m · monument 09011331 09097899 · seen 2025: GDR slab, brownish beige, red storey in the roof
  t150: H(6, 3.20, 2.80, slab('#b5a595', 0.83, { roof: '#b7bcb8' })),
  // 147 (L) · 6 storeys, 20/24 m · seen 2025: white, plain, grey-brown roof with light dormers
  t147: H(6, 3.18, 2.70, plain('#e2e3e0', { slope: '#8d867c', roof: '#8d867c', dorm: 6, dormCol: '#b7bcbe' })),
  // 146 (R) · 4 storeys, 20/24 m · monument 09011331 09080097 · seen 2025: pale yellowish brick, coupled round-arched windows, a glass strip above the eaves
  t146: H(4, 4.90, 2.60, { body: 'rundbogen', col: '#c0ae91', line: '#d2c4a8', base: 'rundbogen', h0: 4.9, cornice: 0.5, belt: 0.3, roof: '#a5987f', slope: '#8d9699', slopeSkin: 'seam', yard: '#c9bb9f' }),
  // 145 (L) · 6 storeys, 20/23 m · seen 2025: whitish with a touch of pink, bands between the storeys, flat sloping roof
  t145: S(6, 3.20, 2.47, plain('#dad4d1', { slope: '#a39d93', roof: '#a39d93' })),
  // 141 (L) · 6 storeys, 19/24 m · seen 2025: white, black storey set back, light green roof, plants climbing up one side
  t141: S(6, 3.00, 2.52, plain('#e1e5e3', { slope: '#7d9a7e', roof: '#7d9a7e', slopeSkin: 'seam', top: 'glass', topCol: '#4a4d50' })),
  // 144+142+140 (R) · 7 storeys, 23/32 m · monument 09011331 · seen 2025: office house of pale stone, groups of three windows between broad piers, red tiles with seven eyebrow dormers, gardens on the roof
  t144: H(6, 3.64, 5.17, { body: 'kontor', col: '#cfd0cb', line: '#d6d7d2', base: 'shop', h0: 4.4, cornice: 0.5, pil: [1, 0.8, 0.25], slope: '#c0503f', roof: '#8a9a72', dorm: 6, dormCol: '#b84c3c' }),
  // 139 (L) · 5 storeys, 16/16 m · seen 2025: beige, stacks of balconies, moss on the flat roof
  t139: S(5, 3.05, 2.74, plain('#c9b997', { base: 'shop', h0: 4, roof: '#7d6a4a', cornice: 0.2, balc: [{ every: 7, off: 0, w: 2, d: 1.3, from: 0, to: 3, kind: 'solid', rail: '#b9a888' }, { every: 7, off: 5, w: 2, d: 1.3, from: 0, to: 3, kind: 'solid', rail: '#b9a888' }] })),
  // 138 (R) · 6 storeys, 20/27 m · monument 09011331 09080095 · seen 2025: pinkish brown, bay with balconies beside it, pointed gable in the red roof
  t138: S(5, 3.80, 2.96, old('#bf9d88', { slope: '#b34a3e', st: 3.8, bays: [{ u: 0.5, w: 4.4, d: 1, from: 1, to: 4 }], balc: [{ every: 4, off: 0, w: 0.9, from: 1, to: 3 }], gables: [{ u: 0.5, w: 7, h: 6.2, shape: 'tri' }] })),
  // 137 (L) · 4 storeys, 17/23 m · seen 2025: sand-coloured, never repainted, brown tiles
  t137: H(4, 4.27, 2.56, old('#cfbe9b', { slope: '#7f5148', sill: 1 })),
  // 136 (R) · 8 storeys, 24/27 m · Hotel MANI by AMANO · monument 09011331 · seen 2025: hotel, almost black, deep square windows, machines on the flat roof
  t136: H(7, 2.80, 3.12, { body: 'square', col: '#46484b', line: '#3a3c3f', base: 'lobby', baseCol: '#38393b', h0: 4, cornice: 0.15, bay: 3.1, top: 'glass', topCol: '#55585b', roof: '#a4a5a1' }),
  // 133 (L) · 4 storeys, 17/19 m · seen 2025: brownish sand, dark brown tiles, red awning
  t133: S(4, 4.00, 2.53, old('#c5ae8a', { slope: '#6c4a44', sill: 1, awn: '#9c3a48' })),
  // ? (L) · ? storeys, 2/3 m · way down to the garage · guess: front not visible in the aerial view
  tx_5: H(1, 3.50, 3.00, { body: 'wall', col: '#bfb9ab', cornice: 0 }),
  // 131 (L) · 7 storeys, 22/22 m · seen 2025: dark grey, bands of dark windows, sand-coloured flat roof
  t131: H(7, 3.00, 2.78, { body: 'ribbon', col: '#5b5f61', line: '#484b4d', base: 'shop', baseCol: '#4a4d4f', h0: 4, bay: 2.3, cornice: 0.15, roof: '#c9b48c' }),
  // 134 (R) · 4 storeys, 14/17 m · set back from the street · monument 09011331 · seen 2025: low house set back from the street, dark red front, light metal roof
  t134: H(4, 3.33, 3.14, { body: 'square', col: '#7a4540', base: 'shop', cornice: 0.15, roof: '#b1b6b9', slope: '#b1b6b9', slopeSkin: 'seam' }),
  // 132 (R) · 5 storeys, 19/23 m · monument 09011331 · seen 2025: white, red tiles
  t132: S(5, 3.68, 2.62, old('#dcdedf', { slope: '#c04b3e', roof: '#9b9d9b' })),
  // 130 (R) · 5 storeys, 20/24 m · monument 09011331 · seen 2025: white, brown tiles
  t130: S(5, 3.80, 2.30, old('#d9d9d3', { slope: '#7b5f53' })),
  // 129 (L) · 5 storeys, 24/24 m · seen 2025: behind scaffolding in 2025, dark flat roof (guess: front)
  t129: S(6, 4.00, 2.91, old('#cfcdc6', { roof: '#55585c', slope: '#55585c' })),
  // 128 (R) · 4 storeys, 16/19 m · monument 09011331 · seen 2025: narrow and low, beige
  t128: S(4, 3.93, 2.57, plain('#bda78d', { slope: '#b5aa96' })),
  // 126 (R) · 5 storeys, 19/23 m · monument 09011331 · seen 2025: narrow, white, red roof with four skylights
  t126: H(5, 3.65, 2.05, plain('#d4d9dd', { slope: '#c44c40' })),
  // 124 (R) · ? storeys, 22/23 m · monument 09011331 · seen 2025: set-back top of the same house, light metal
  t124: H(6, 3.56, 3.00, { body: 'modern', col: '#dcdeda', base: 'shop', cornice: 0.2, roof: '#c3c8cb', slope: '#c3c8cb', slopeSkin: 'seam' }),
  // 125 (L) · 6 storeys, 25/25 m · seen 2025: red all over, rounded corner at Rosenthaler Platz, red tiles along the eaves, blue awnings over the snack bars
  t125: H(6, 4.04, 5.39, { body: 'brickold', col: '#dc8c7e', line: '#c67a6c', base: 'shop', baseCol: '#8e4840', h0: 4.4, sill: 1, cornice: 0.6, roof: '#6f7376', slope: '#c4473c', awn: '#4d8fb0' }),
  // 124 (R) · 5 storeys, 17/22 m · monument 09011331 · seen 2025: modern, white, the front swings back in a curve
  t124_2: H(5, 3.35, 3.27, { body: 'band', col: '#dcdeda', line: '#e4e5e1', base: 'laden', h0: 4, cornice: 0.2, roof: '#c3c8cb', slope: '#c3c8cb', slopeSkin: 'seam', top: 'glass' }),
  // 122 (R) · 6 storeys, 17/22 m · monument 09011331 · seen 2025: white, five storeys and a dark mansard full of dormers, green shop fronts, red and white awnings
  t122: S(5, 3.10, 3.21, old('#dddbd2', { base: 'shop', baseCol: '#3c4a41', h0: 4.2, slope: '#4a4441', roof: '#8c9088', dorm: 2.7, dormCol: '#6a625d', awn: '#b04a45' })),
  // ── Rosenthaler Platz to Gormannstraße ──
  // 120 (R) · 5 storeys, 22/25 m · monument 09011331 09080138 · seen 2025: white, round corner with a small dome on the grey roof, red strip above the eaves, high ground floor
  t120: S(5, 4.13, 2.72, old('#dedfd9', { base: 'shop', h0: 5.6, st: 4.1, cornice: 0.8, slope: '#c0463c', roof: '#777b7e' })),
  // 119 (L) · 6 storeys, 25/27 m · colour #e4e1d8 (OSM) · seen 2025: white corner house at Rosenthaler Platz, rich stucco, flat grey roof, dark red awnings
  t119: S(6, 4.08, 2.79, old('#e4e8ec', { base: 'shop', h0: 4.8, cornice: 0.85, belt: 0.3, roof: '#82878a', slope: '#82878a', awn: '#b0283e', balc: [{ every: 8, off: 3, w: 1.6, from: 1, to: 3 }] })),
  // 118+116 (R) · 6 storeys, 20/23 m · monument 09011331 · seen 2025: whitish, plain, loggias, red tiles with three white pointed dormers
  t118: S(6, 3.12, 2.52, plain('#d7d8d4', { h0: 4, slope: '#c34a3d', balc: [{ every: 6, off: 2, w: 1.8, from: 1, to: 4, kind: 'solid', rail: '#dfe0dc' }], gables: [{ u: 0.18, w: 2.6, h: 3, shape: 'tri', col: '#e4e5e1' }, { u: 0.44, w: 2.6, h: 3, shape: 'tri', col: '#e4e5e1' }, { u: 0.7, w: 2.6, h: 3, shape: 'tri', col: '#e4e5e1' }] })),
  // 117 (L) · 7 storeys, 24/26 m · seen 2025: whitish grey, the whole front swells out in a curve, whitish flat roof, red awning
  t117: S(7, 3.23, 1.15, { ...plain('#d8dada', {}), base: 'shop', roof: '#cfccc2', bays: [{ u: 0.5, w: 9, d: 1.1, cut: 2.2, from: 0, to: 5 }], awn: '#b0283e', cornice: 0.4 }),
  // 115 (L) · 5 storeys, 20/23 m · seen 2025: cream, red tiles
  t115: S(5, 4.03, 2.44, old('#ded2b4', { slope: '#c74a3e', sill: 1 })),
  // 114 (R) · 5 storeys, 23/24 m · monument 09011331 · seen 2025: light grey, rich stucco, a bay at each end, a large glass studio in the roof
  t114: S(5, 4.65, 2.72, old('#cfd0cb', { cornice: 0.8, roof: '#8f9391', slope: '#6d7274', bays: [{ u: 0.12, w: 3.2, from: 0, to: 4, balcony: {} }, { u: 0.88, w: 3.2, from: 0, to: 4, balcony: {} }] })),
  // 113 (L) · 5 storeys, 19/24 m · seen 2025: salmon, part of the front stands out, red tiles, red awnings
  t113: S(5, 3.65, 2.36, plain('#e0a690', { base: 'shop', slope: '#c74a3e', awn: '#b0283e', bays: [{ u: 0.66, w: 4.6, d: 0.35, cut: 0.05, from: 0, to: 4 }] })),
  // 111 (L) · 4 storeys, 16/19 m · seen 2025: low, sand-coloured, dark brown tiles
  t111: H(4, 3.60, 2.60, plain('#cfbd9c', { slope: '#5a4038' })),
  // 112 (R) · 6 storeys, 19/24 m · monument 09011331 · seen 2025: dark brown rough plaster, brown roof with two small white dormers
  t112: H(6, 3.04, 2.17, plain('#8d7d70', { slope: '#6c574a', dorm: 8, dormCol: '#d8d4ca' })),
  // 109 (L) · 6 storeys, 20/27 m · seen 2025: light grey, two bays, red tiles with dark dormers, red awnings
  t109: S(6, 3.20, 2.46, old('#d3d5d3', { base: 'shop', slope: '#c34a3e', dorm: 5, dormCol: '#6b7074', awn: '#b0283e', bays: [{ u: 0.24, w: 2.8, from: 0, to: 4 }, { u: 0.76, w: 2.8, from: 0, to: 4 }] })),
  // 110 (R) · 5 storeys, 23/26 m · monument 09011331 · seen 2025: white, slate, balconies in the middle
  t110: H(5, 4.63, 2.49, old('#dadcdd', { slope: '#4c4e53', roof: '#5a5c60', balc: [{ every: 7, off: 3, w: 1.3, from: 0, to: 2 }] })),
  // 105+107 (L) · 4 storeys, 17/24 m · monument 09080473 · seen 2025: former post office, grey-beige, two arched portals, a bay with balconies under a great round gable of lattice work, red tiles
  t105: H(4, 4.13, 2.70, { body: 'blocks', col: '#cbbf9f', line: '#d4c9ab', base: 'foot', baseCol: '#c3b796', h0: 5, sill: 2, cornice: 0.6, belt: 0.35, slope: '#bf4a3c', roof: '#7d8184', dorm: 6, dormCol: '#b04a3e', yard: '#d2c7aa' }),
  // 106 (R) · 5 storeys, 23/26 m · monument 09011331 · seen 2025: white, bright red tiles with a kink, one narrow bay
  t106: S(5, 4.65, 2.31, old('#dedcd5', { slope: '#c85f4a', bays: [{ u: 0.68, w: 2.4, from: 0, to: 3, balcony: {} }] })),
  // 104 (R) · 5 storeys, 19/24 m · monument 09011331 · seen 2025: white, dark red tiles with a row of skylights
  t104: H(5, 3.75, 2.30, plain('#d9dce0', { slope: '#a93f3c', dorm: 0, sill: 1 })),
  // 103 (L) · 7 storeys, 16/27 m · seen 2025: new house, white frames and greenish glass, storeys set back
  t103: H(7, 2.50, 3.40, { body: 'grid', col: '#dfe3e0', line: '#e6e9e6', base: 'lobby', h0: 4, bay: 3.2, st: 3.3, cornice: 0.2, top: 'glass', topCol: '#c9d5cf', roof: '#a58a74', slope: '#a58a74' }),
  // ? (L) · ? storeys, 19/19 m · yard wing behind 101 · guess: front not visible in the aerial view
  tx_6: H(6, 3.56, 3.00, old('#dcd8cc', { slope: '#b0503a' })),
  // 102 (R) · 5 storeys, 19/25 m · monument 09011331 · seen 2025: cream, dark red tiles, three rows of balconies
  t102: S(5, 3.75, 2.30, old('#d5c9ad', { slope: '#a2473c', balc: [{ every: 3, off: 1, w: 1.2, from: 0, to: 3 }] })),
  // 101 (L) · 5 storeys, 19/24 m · seen 2025: salmon, a broad bay, bright red tiles with a pointed dormer
  t101: H(5, 3.60, 2.51, old('#e6c5a8', { slope: '#d2523e', bays: [{ u: 0.5, w: 4.6, d: 0.8, from: 0, to: 3, col: '#e2b08c', balcony: {} }], gables: [{ u: 0.5, w: 4, h: 3, shape: 'tri', col: '#c3c0b8', style: null, d: -0.8 }] })),
  // 99 (L) · 5 storeys, 22/25 m · seen 2025: light yellow, balconies in three rows, red strip above the eaves
  t99: S(5, 4.30, 2.76, old('#ddd3b0', { slope: '#b9483e', roof: '#6f7476', balc: [{ every: 3, off: 0, w: 1.2, from: 0, to: 3 }] })),
  // 100 (R) · 5 storeys, 20/24 m · monument 09011331 · seen 2025: white, dark red tiles with six skylights
  t100: H(5, 3.95, 2.42, plain('#dddddb', { slope: '#a93f3c' })),
  // 98 (R) · 5 storeys, 20/24 m · monument 09011331 · seen 2025: salmon with a white field in the middle of the front, tiles, light blue-grey roof
  t98: S(5, 3.92, 2.42, plain('#c99379', { slope: '#a5483b', roof: '#a9b6bd' })),
  // 97 (L) · 5 storeys, 22/26 m · seen 2025: cream, rich stucco, dark roof with skylights, a blue door
  t97: S(5, 4.43, 2.33, old('#dfd8bb', { slope: '#565557', cornice: 0.75 })),
  // 96 (R) · 5 storeys, 22/22 m · monument 09011331 · seen 2025: white, flat grey roof, little attic windows, middle stands out with a balcony on top
  t96: S(5, 4.28, 2.12, old('#e2e4e5', { roof: '#8d918f', bays: [{ u: 0.5, w: 4.2, d: 0.35, cut: 0.05, from: 0, to: 3, balcony: {} }] })),
  // 95 (L) · 4 storeys, 17/22 m · monument 09080472 · seen 2025: low, pale grey, three dormers: the oldest front of the row
  t95: S(4, 4.27, 2.48, plain('#d2d3cd', { slope: '#a29e9f', dorm: 4.6, dormCol: '#b9babb' })),
  // 94 (R) · 5 storeys, 21/25 m · monument 09011331 · seen 2025: grey-beige, a bay in the middle, red tiles
  t94: H(5, 4.15, 2.06, old('#c0b6a7', { slope: '#ad4338', bays: [{ u: 0.5, w: 4, d: 0.9, from: 0, to: 3, balcony: {} }] })),
  // 93 (L) · 5 storeys, 24/24 m · seen 2025: white stucco, balconies full of plants, terrace on the grey roof
  t93: H(5, 4.82, 2.90, old('#dddbd1', { roof: '#83888a', top: 'glass', balc: [{ every: 6, off: 2, w: 2, from: 1, to: 3 }] })),
  // 92 (R) · 5 storeys, 19/23 m · monument 09011331 · seen 2025: whitish, regular, hoods over all the windows
  t92: H(5, 3.75, 1.85, old('#dfdcd1', { slope: '#a04f3e' })),
  // Gormannstraße 18D, Gormannstraße 18E (L) · 5 storeys, 18/24 m · seen 2025: white, plain, red tiles with dormers
  tx_7: H(5, 3.50, 2.65, plain('#e2e1d9', { slope: '#c4483b', roof: '#c4483b', dorm: 6, dormCol: '#8d9296' })),
  // 90 (R) · 5 storeys, 20/22 m · monument 09011331 · seen 2025: ochre, narrow towards Torstraße and long in Gormannstraße, grey roof with red edge
  t90: S(5, 3.95, 2.63, plain('#c7a06b', { roof: '#6b7076', slope: '#a5483b' })),
  // ── Gormannstraße to Schönhauser Tor ──
  // 89 (L) · 5 storeys, 20/25 m · seen 2025: pinkish cream, balconies in two rows, red tiles
  t89: S(5, 3.93, 3.27, old('#dfccb8', { sill: 1, slope: '#cf5a4c', balc: [{ every: 5, off: 1, w: 1.3, from: 0, to: 3, kind: 'solid', rail: '#d8c6b2' }] })),
  // 88 (R) · 5 storeys, 20/25 m · monument 09011331 · seen 2025: light grey corner house, two white bays, dark flat roof
  t88: S(5, 3.85, 2.90, { ...old('#cfd0cb', {}), body: 'blocks', roof: '#555a5f', cornice: 0.7, bays: [{ u: 0.1, w: 3, from: 0, to: 3, col: '#e2e3df', balcony: {} }, { u: 0.84, w: 3, from: 0, to: 3, col: '#e2e3df', balcony: {} }], balc: [{ every: 9, off: 3, w: 1.6, from: 0, to: 2 }] }),
  // 85+87 (L) · 4 storeys, 18/20 m · monument 09010216 09095574 · seen 2025: yellow and orange brick, low and long, one red roof over two houses
  t85: H(4, 4.27, 2.53, { body: 'brickold', col: '#d69a6c', line: '#dcb58c', base: 'brickold', h0: 3.8, cornice: 0.5, sill: 1, slope: '#bd4b42', yard: '#d8b48e', at: ({ x }) => (x > -120 ? { col: '#cf8361' } : null) }),
  // 86 (R) · 7 storeys, 23/27 m · monument 09011331 · seen 2025: new house, white, deep windows, terraces on top
  t86: H(7, 3.13, 2.24, { body: 'square', col: '#e0e2e1', base: 'shop', h0: 4, bay: 2.3, cornice: 0.15, top: 'glass', topCol: '#dfe1df', roof: '#b9b6ad' }),
  // 84 (R) · 7 storeys, 22/27 m · monument 09011331 · seen 2025: new house, dark grey-brown, large windows, light terraces set back
  t84: H(7, 3.00, 2.96, { body: 'wide', col: '#79726b', base: 'shop', h0: 4, bay: 3, st: 3.1, cornice: 0.15, top: 'glass', topCol: '#8b857d', roof: '#c1beb4' }),
  // 83 (L) · 4 storeys, 16/20 m · monument 09010216 · seen 2025: whitish, four storeys, red tiles
  t83: H(4, 3.80, 2.29, old('#ddd9c9', { sill: 1, slope: '#c04c42' })),
  // 82 (R) · 5 storeys, 19/23 m · monument 09011331 · seen 2025: narrow, white, lower than its neighbours
  t82: S(5, 3.80, 2.70, plain('#d7dadd', { slope: '#b9665a' })),
  // 80 (R) · 6 storeys, 23/26 m · monument 09011331 · seen 2025: white, high gateway, red tiles with two dormers
  t80: S(6, 3.68, 2.83, old('#dad9d4', { slope: '#c04c3f', dorm: 5, dormCol: '#c9c6bd', h0: 4.4 })),
  // 79 (L) · 4 storeys, 15/19 m · monument 09010216 · seen 2025: whitish, four storeys, red tiles
  t79: H(4, 3.50, 2.46, old('#dedace', { sill: 1, slope: '#c04c42' })),
  // 78 (R) · 4 storeys, 14/26 m · monument 09011331 · seen 2025: whitish, a terrace cut into the red roof
  t78: H(6, 3.68, 2.34, old('#d5d7d9', { slope: '#c04c3f', roof: '#a4a9ab', sill: 1 })),
  // 76 (R) · 5 storeys, 22/23 m · monument 09011331 · seen 2025: pale grey-blue, balconies, terrace on the flat roof
  t76: S(6, 3.48, 2.38, old('#cdd2d5', { slope: '#868b8d', roof: '#868b8d', balc: [{ every: 3, off: 1, w: 1.2, from: 1, to: 4 }] })),
  // 75 (L) · 5 storeys, 20/23 m · monument 09010216 09095571 · seen 2025: red brick with cream stucco round every window, corner at Christinenstraße, dark roof with a red edge
  t75: H(5, 3.80, 2.63, { at: ({ l }) => (l < 2 ? { cornice: 0 } : null), body: 'brickold', col: '#d8a48c', line: '#e6dcc4', base: 'shop', baseCol: '#ddd2ba', h0: 4.4, sill: 2, cornice: 0.8, slope: '#a84a3c', roof: '#6f7477', yard: '#d8d2c2', bays: [{ u: 0.05, w: 2.4, d: 0.5, from: 0, col: '#e6dcc4', style: 'stucco' }] }),
  // 74 (R) · 2 storeys, 6/8 m · monument 09011331 · low yard building behind trees (front) · guess: front not visible in the aerial view
  t74: H(2, 2.90, 3.30, { body: 'wall', col: '#cfcdc6', base: 'lobby', h0: 3.6, cornice: 0.1, roof: '#7d7f7c' }),
  // 72 (R) · 6 storeys, 22/24 m · monument 09011331 · seen 2025: white, two bays, red tiles with skylights
  t72: S(6, 3.52, 2.60, old('#dfe2e3', { slope: '#c74638', roof: '#969a98', bays: [{ u: 0.25, w: 2.8, from: 1, to: 4 }, { u: 0.75, w: 2.8, from: 1, to: 4 }] })),
  // 69 (L) · 4 storeys, 20/24 m · seen 2025: cream, balconies in the middle, glazed storey in the red mansard, brown roof
  t69: S(5, 4.00, 2.97, old('#ded5bb', { slope: '#c8503e', roof: '#7a5a50', balc: [{ every: 6, off: 2, w: 1.8, from: 0, to: 3 }] })),
  // 70 (R) · 5 storeys, 24/24 m · monument 09011331 09080078 · seen 2025: grey-beige, broad, flat grey roof
  t70: H(5, 4.80, 2.13, old('#bab5ab', { roof: '#8f9290', slope: '#8f9290', balc: [{ every: 5, off: 2, w: 1.3, from: 1, to: 2 }], sill: 1 })),
  // 67 (L) · 1 storeys, 3/6 m · seen 2025: a gap: blue boards and a low shed with trees
  t67: H(1, 3.50, 2.46, { body: 'wall', col: '#2f4fa0', base: 'wall', cornice: 0, roof: '#4c5a70', slope: '#4c5a70' }),
  // 68 (R) · 6 storeys, 25/26 m · monument 09011331 · seen 2025: white, flat grey roof
  t68: S(6, 4.20, 2.26, old('#dfe1e1', { roof: '#8a8e8c', slope: '#8a8e8c' })),
  // 66 (R) · 5 storeys, 23/24 m · monument 09011331 · seen 2025: white, a row of small attic windows under the eaves
  t66: S(5, 4.38, 2.17, old('#dcdfde', { roof: '#8a8e8c', slope: '#8a8e8c', cornice: 0.7 })),
  // 65 (L) · 5 storeys, 22/22 m · seen 2025: white, plain, dark flat roof
  t65: S(5, 4.40, 2.74, plain('#e0e3e4', { roof: '#7a7f82', slope: '#7a7f82' })),
  // 64 (R) · 5 storeys, 21/24 m · monument 09011331 · seen 2025: narrow, light grey, one flat slope of roof
  t64: S(5, 4.05, 2.26, plain('#cdcdc7', { slope: '#7d8183', roof: '#7d8183' })),
  // 62 (R) · 6 storeys, 22/23 m · monument 09011331 · seen 2025: white, black balconies across the whole front, white penthouse
  t62: S(6, 3.50, 2.52, old('#d9dcdf', { slope: '#c9cccb', roof: '#a9aca9', balc: [{ every: 5, off: 2, w: 4.6, from: 1, to: 3, rail: '#23262a' }] })),
  // 61 (L) · 5 storeys, 19/22 m · seen 2025: cream with ochre fields between the storeys, metal roof striped red and white
  t61: S(5, 3.62, 2.81, { ...old('#ddd5c0', {}), body: 'blocks', slope: '#d3a09c', slopeSkin: 'seam', cornice: 0.7 }),
  // 60 (R) · 6 storeys, 20/24 m · monument 09011331 · seen 2025: white, two rows of balconies, a dark red strip under the flat roof
  t60: S(6, 3.04, 2.48, old('#dbdfe1', { slope: '#7b4640', roof: '#8d918f', balc: [{ every: 5, off: 1, w: 1.5, from: 0, to: 3 }] })),
  // 59 (L) · 5 storeys, 20/23 m · seen 2025: white, dark balconies in the middle, a terrace cut into the red roof
  t59: S(5, 3.87, 2.69, old('#dedcd3', { slope: '#c25646', balc: [{ every: 7, off: 3, w: 3, from: 0, to: 2, rail: '#2a2c2e' }] })),
  // 58 (R) · 4 storeys, 18/21 m · monument 09011331 · seen 2025: beige, red tiles
  t58: S(4, 4.43, 2.18, plain('#c6b7a2', { slope: '#c54a3c' })),
  // 56 (R) · 4 storeys, 18/21 m · monument 09011331 · seen 2025: brownish beige, red tiles, balconies at one side
  t56: S(4, 4.43, 2.27, plain('#bcab98', { slope: '#c54a3c', balc: [{ every: 6, off: 4, w: 1.6, from: 0, to: 2 }] })),
  // Alte Schönhauser Straße 2 (R) · 7 storeys, 20/27 m · Numa · monument 09011331 · seen 2025: white, bands of windows, the corner a smooth round wall, brown gravel roof
  tx_8: H(7, 2.60, 6.00, { body: 'band', col: '#e3e4e2', line: '#ebecea', base: 'shop', h0: 4, bay: 1.9, cornice: 0.25, roof: '#8c6f5a', slope: '#8c6f5a' }),
  // Schönhauser Allee 188 (L) · 7 storeys, 21/27 m · seen 2025: pink-beige stone, the corner a cylinder of glass and steel bands, white storeys set back on top
  tx_9: H(6, 3.28, 1.99, { at: ({ x, l }) => (x > 91 && l < 6 ? { body: 'ribbon', col: '#b3b9ba', bay: 1.7 } : null), body: 'office', col: '#cda995', line: '#bb9582', base: 'shop', h0: 4.4, bay: 2, cornice: 0.3, top: 'modern', topCol: '#e6e7e4', roof: '#b0a294' }),
  // ── Schönhauser Tor to Prenzlauer Tor ──
  // 52 (R) · 8 storeys, 25/25 m · monument 09011331 · seen 2025: grey, tall windows with white frames that jump from storey to storey, garden on the roof
  t52: H(8, 3.03, 2.76, { body: 'amano', col: '#8b9095', line: '#e2e4e6', base: 'lobby', h0: 4, cornice: 0.2, roof: '#66774e', yard: '#b9bdc0' }),
  // Linienstraße 40, Rosa-Luxemburg-Straße 51 (R) · 6 storeys, 23/26 m · monument 09011331 · seen 2025: dark concrete in layers, long slits of windows, terraces on the roof
  tx_10: H(7, 3.62, 0.88, { body: 'schlitz', col: '#4d4e51', line: '#434447', base: 'lobby', baseCol: '#3f4043', h0: 4, cornice: 0.1, roof: '#8d7d70', yard: '#6a6b6d' }),
  // 49 (L) · 8 storeys, 30/33 m · seen 2025: office house of glass and light metal, blue glass above, a black curve at the corner, glass roof over the court, white awnings
  t49: H(8, 3.63, 2.42, { body: 'ribbon', col: '#c9cdcc', line: '#d3d7d6', base: 'arcade', h0: 5, bay: 1.7, st: 3.55, cornice: 0.2, at: ({ x, dir }) => (x < 160 && dir === 'S' ? { awn: null } : null), roof: '#b09b86', slope: '#6d8a94', slopeSkin: 'lattice', levels: [[0.68, 'ribbon', '#c4c8c6'], [1, 'glass', '#a9c3ca']], awn: '#e3e0d8' }),
  // 42+44+48 (R) · 7 storeys, 26/28 m · block: 1911-1920 · monument 09011331 · seen 2025: smooth pale box, towards Torstraße windows only in blocks, towards the square glass and white panels, plant on a reddish roof
  t42: H(7, 3.62, 3.93, { body: 'wall', col: '#cdc8be', line: '#dcd9d1', base: 'wall', h0: 4.4, cornice: 0.2, belt: 0.02, roof: '#8f6a58', yard: '#cdc8be', at: ({ dir, front }) => (front ? null : { body: 'grid', base: 'lobby' }) }),
  // 43 (L) · 5 storeys, 23/24 m · seen 2025: cream, red mansard with two round dormers, balconies
  t43: S(5, 4.65, 2.40, old('#dfd6ba', { slope: '#b3443a', roof: '#83888a', dorm: 7, dormCol: '#ddd9cf', balc: [{ every: 3, off: 1, w: 1.3, from: 0, to: 3 }] })),
  // 41 (L) · 5 storeys, 22/22 m · seen 2025: beige, a flat curved gable, flat grey roof
  t41: S(5, 4.45, 2.85, old('#d9d0bb', { roof: '#7f8486', slope: '#7f8486', cornice: 0.8, gables: [{ u: 0.62, w: 9, h: 1.8, shape: 'round', style: null }], balc: [{ every: 7, off: 0, w: 1.3, from: 1, to: 3 }] })),
  // 39 (L) · 5 storeys, 20/24 m · seen 2025: pale grey, a round bay at each end, high arched gateway, dark roof
  t39: S(5, 3.88, 2.30, old('#d5d8db', { slope: '#55595d', h0: 4.8, line: '#e1e3e4' })),
  // 40 (R) · 5 storeys, 22/26 m · block: 1911-1920 · monument 09011331 · seen 2025: white, dark red tiles, shops; the side in Zolastraße was in scaffolding
  t40: H(5, 4.33, 2.86, plain('#dbd9d1', { base: 'shop', slope: '#8c4b3e' })),
  // 37 (L) · 5 storeys, 24/24 m · seen 2025: cream corner house, flat grey roof
  t37: S(5, 4.30, 2.65, old('#dfd9c6', { roof: '#9aa09f', slope: '#9aa09f' })),
  // 33+35 (L) · 8 storeys, 29/29 m · block: 1901-1910 · seen 2025: red stone grid, seven storeys, corners of glass, a glass dome at Straßburger Straße, gravel roof
  t33: H(8, 3.47, 3.24, { body: 'granit', col: '#94594c', line: '#7f4a3f', base: 'shop', baseCol: '#5a5250', h0: 4.6, cornice: 0.25, roof: '#b7a68f', awn: '#c9963e' }),
  // 25 (L) · 6 storeys, 25/27 m · block: 1901-1910 · seen 2025: light yellow, red mansard with dormers
  t25: H(6, 4.20, 2.30, old('#e4dab9', { slope: '#a94c3e', roof: '#90958f', dorm: 3.2, dormCol: '#d8d4c8', sill: 1 })),
  // 23 (L) · 5 storeys, 25/27 m · block: 1901-1910 · seen 2025: light yellow, arched gateway, red strip with blue skylights, dark roof
  t23: H(6, 4.08, 2.00, old('#e3d8b4', { slope: '#b04a3c', roof: '#6d7276', sill: 1, h0: 4.6 })),
  // 34+32+30+28+26+24+22+20+18+16+14+12+10 (R) · 5 storeys, 21/25 m · block: 1901-1910 · monument 09011331 · seen 2025: one long row of twelve entrances, sand-coloured plaster, small windows in pairs, red tiles with a line of chimneys
  t34: S(6, 3.40, 2.64, plain('#d9c49c', { bay: 3.05, h0: 3.6, slope: '#c04a42', sill: 0, balcAll: true, at: ({ front }) => (front ? null : { balc: [{ every: 7, off: 3, w: 1.2, from: 0, to: 4, kind: 'iron' }] }) })),
  // 19 (L) · 7 storeys, 21/29 m · block: 1901-1910 · seen 2025: whitish, a wide flat bay with curved bands, red tiles
  t19: H(6, 3.28, 2.66, old('#dedbcf', { cornice: 0.7, slope: '#b8503f', roof: '#a5a8a3', bays: [{ u: 0.5, w: 7.5, d: 0.9, from: 0, to: 4, round: 1, balcony: {} }] })),
  // 9A+9B+9C+11+15 (L) · 5 storeys, 24/24 m · block: 1901-1910 · monument 09095419 · seen 2025: white on red brick, small pointed gables, a large stepped one near the corner, red tiles
  t9a: H(6, 4.00, 3.47, beamte({ balc: [{ every: 4, off: 1, w: 1.1, from: 0, to: 3, rail: '#d9d6cc', kind: 'solid' }], levels: [[0.84, 'old'], [1, 'mansard', '#b8503c']] })),
  // 5+7+7A+7B+7C (L) · 5 storeys, 22/22 m · block: 1901-1910 · monument 09095419 · seen 2025: white plaster on a red brick base, red tiles, loggias
  t5: H(6, 3.58, 4.12, beamte({ levels: [[0.84, 'old'], [1, 'mansard', '#b8503c']], balc: [{ every: 4, off: 2, w: 1.1, from: 0, to: 3, rail: '#d9d6cc', kind: 'solid' }] })),
  // 6 (R) · 6 storeys, 23/26 m · block: 1901-1910 · monument 09011331 · seen 2025: reddish stone in bands, the point swings round in a curve, glass storey and light metal roof on top
  t6: H(6, 3.74, 2.03, { body: 'band', col: '#a27a70', line: '#b8948a', base: 'lobby', h0: 4.2, bay: 1.9, cornice: 0.45, top: 'glass', topCol: '#a9b0b5', roof: '#a9b1b6' }),
  // 3 (L) · 5 storeys, 20/24 m · block: 1901-1910 · monument 09095419 · seen 2025: white plaster on a red brick base, red tiles
  t3: H(5, 4.00, 3.03, beamte({ gables: [] })),
  // Weydingerstraße 20, Weydingerstraße 22 (R) · 5 storeys, 21/21 m · block: 1921-1930 · monument 09011331 09080047 · seen 2025: yellow-brown, windows in long rows, flat roof with a wide edge
  tx_11: H(5, 4.20, 4.01, { body: 'punch', col: '#b09a7c', line: '#a3835b', base: 'shop', h0: 4, cornice: 0.75, roof: '#8d9290' }),
  // 1 (L) · 7 storeys, 21/38 m · 1927 · Soho House Berlin · monument 09050113 · seen 2025: whitish, narrow piers from the first floor to the eaves, dark stone below, two rounded corner blocks with terraces above, pool and parasols on the roof
  t1: H(5, 2.50, 1.15, { st: 3.95, bay: 2.55, body: 'jonass', col: '#d9d8cf', line: '#dfded6', base: 'shop', baseCol: '#77746c', h0: 5.4, cornice: 0.5, belt: 0.3, pil: [1, 0.5, 0.35], yard: '#d3d1c8', roof: '#a9a89f', slope: '#4a4a55', slopeSkin: 'seam' }),
  // Prenzlauer Allee 1 (R) · 2 storeys, 8/10 m · Verwalterhaus · monument 09050114 · seen 2025: small brick house at the cemetery gate, dark gable roof, ivy
  tx_12: H(2, 4.40, 3.92, { body: 'brickold', col: '#a98a75', base: 'brickold', h0: 4, slope: '#4c4a48', cornice: 0.3 }),
};
/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */
export const SIGHTS = {
  t231: ['Oranienburger Tor', 40, 'The gate has been gone since 1867. The dome is still looking for it.'], t164: ['Königliches Leihamt III', 32, 'The royal pawn office of 1847'], t146: ['Israelitisches Krankenheim', 30, 'Hospital of Adass Jisroel until 1941'], t138: ['Torstraße 138', 24, 'A house from 1905 that kept its face'],
  t120: ['St. Oberholz', 30, 'Once a beer hall, now full of laptops'], t105: ['Postamt Torstraße', 34, 'Finished in 1902, with a gable you cannot miss'], t85: ['Torstraße 85 and 87', 30, 'Early homes for people with little money, 1851'], t42: ['Suhrkamp Verlag', 36, 'A house full of unread manuscripts'],
  t9a: ['Beamten-Wohnungs-Verein', 40, 'Flats for civil servants, 1906'], t1: ['Soho House', 55, 'Department store Jonaß, 1929'],
};
