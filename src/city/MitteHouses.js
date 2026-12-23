// Berlin Life — MitteHouses (22 Dec 2026, step 5): Hackescher Markt, Hackesche Höfe, Rosa-Luxemburg-Platz and the long slab north of Alexanderplatz.
//
// The surveyed house stays where it is, with its roof. A SKIN is a new front that stands a hand's breadth before its walls: pillars, panes that lie
// back, ledges, arches. Lines run as in the survey (outside on the right when you look along them on the map with z down). Built by CityHouses.js.
//   SKINS   [line, metres in front of the wall]  → also what you walk into (CityWorker)
//   LOOK2   the surveyed houses behind the skins: no balconies or cornices of their own, colour that fits the skin
// Heights and outlines: LoD2 Berlin; rhythm and colours from general knowledge of the buildings, own simplified drawing, no photo in the game.
const STATION_N = [[-461.3, -357.2], [-450.3, -366.8], [-422.6, -374.3], [-396.8, -382.3], [-371.3, -391.4], [-354.5, -398], [-333, -401.1], [-313.3, -408], [-304.6, -392]];
const STATION_S = [[-304.6, -392], [-335.7, -377.3], [-370.4, -363.6], [-404, -352.6], [-442.4, -341.9], [-470.2, -337.3], [-486.7, -335.2], [-466.1, -353.1], [-461.3, -357.2]];
const HALL_N = [[-450.3, -366.8], [-422.5, -374.9], [-395, -383.4], [-371.2, -391.9], [-350, -399.4]], HALL_S = [[-346.7, -381.4], [-381.4, -368.4], [-416.7, -357.3], [-443.6, -350.4]];
const HOF_FRONT = [[-386.4, -510.5], [-392.4, -501.6], [-405.3, -497.5], [-431.4, -489.3]], HOF = [[-425.4, -534.9], [-395.5, -526.6], [-388.7, -537.3], [-420.6, -548.9]];
const VOLK_BOW = [[258.3, -809.1], [255.7, -808.4], [251.6, -808.5], [249, -809.2], [245.5, -811.3], [242.8, -814.3], [241.1, -817.9]];
const VOLK_LEFT = [[241.1, -817.9], [236, -817.6], [229.5, -820.8], [235.9, -833.4], [230.9, -835.7], [242.5, -859.3], [251.7, -879.5]], VOLK_RIGHT = [[298.3, -866.7], [294.2, -858.4], [301.3, -854.8], [291.5, -834.9], [278.9, -811.7], [273.9, -814.3], [267.8, -802], [261.4, -804.8], [258.3, -809.1]];
const BABY = [[240, -707.8], [238.1, -707.2], [231.5, -710.5], [223, -714.5], [222.1, -715], [221.3, -716.4], [221.4, -718], [229.9, -734.7], [291.7, -763.5], [294.2, -763.2], [299.7, -758.6], [303, -754.8], [303.8, -753.3], [303.7, -751.6], [298.7, -741.1], [296.8, -740.8]], BABY_LOW = [[282.7, -706.6], [276, -692.5], [273.9, -691.8], [263.3, -697.4], [250.9, -703.7], [240.8, -709.3]];
const KARL = [[296.8, -740.8], [281.9, -708.1]], SLAB_E = [[322.9, -622.4], [309.9, -606.1], [293.4, -585.5], [266.5, -552]], SLAB_W = [[258.9, -553.8], [316.4, -628.3]];
const RATHAUS = [[4.4, 189.9], [1.3, 186], [1.9, 184.2], [-11.9, 166.6], [-14.1, 167.5], [-15.7, 165.4], [-14.8, 163.8], [-28.7, 146.2], [-30.5, 146.7], [-32.1, 144.6], [-30.7, 142.6], [-44.5, 125], [-46.4, 125.2], [-49.5, 121.3], [-49.3, 119.9], [-45.4, 116.8], [-43.6, 117.4], [-17.4, 96.9], [-18.7, 95.1], [-18.6, 93.8], [-17.6, 93], [-15.9, 93.6], [-13.6, 91.9], [-11.8, 92.5], [-8.6, 90.1], [-8.9, 88.2], [-6.6, 86.4], [-6.8, 84.5], [-4.4, 83.9], [-3.1, 85.6], [23.1, 65.1], [22.9, 63.2], [26.9, 60.1], [28.3, 60.3], [31.4, 64.2], [30.7, 66], [48.7, 88.9], [50.6, 88.7], [51.4, 89.6], [50.7, 90.1], [52.2, 92.1], [52.9, 91.6], [57.6, 97.6], [56.9, 98.1], [58.4, 100], [59.1, 99.5], [59.8, 100.5], [59.2, 102.3], [77.1, 125.1], [79, 124.9], [82.1, 128.8], [81.9, 130.2], [77.9, 133.3], [76.2, 132.7], [47.6, 155.2], [47.8, 157], [39.8, 163.3], [38.1, 162.6], [9.5, 185.1], [9.7, 186.9], [5.7, 190.1]];
const RTOWER = [[5.7, 100.3], [-5.3, 108.9], [-13.9, 97.9], [-2.9, 89.2]];
const ALEXA_E = [[472.1, -64.5], [492.2, -36.7], [516.8, -53.9], [552.4, -1.2], [577.1, 41.6], [587.4, 61.2], [590.1, 66.6], [609.4, 108], [616.6, 126.3]], ALEXA_W = [[542.6, 167.5], [532.4, 173.2], [524.7, 141.7], [513.1, 134.2], [515.1, 143.9], [498.1, 147.4], [488.5, 101.9], [482, 81.4], [477, 67.6], [461.3, 33.1], [442.6, 2.6], [438.8, -3], [444.2, -8.1]];
const ROUND = [HOF, RATHAUS, RTOWER];   // closed lines
export const SKINS = [[RATHAUS, 0.45], [ALEXA_E, 0.45], [ALEXA_W, 0.45], [STATION_N, 0.6], [STATION_S, 0.6], [HOF_FRONT, 0.45], [HOF, 0.45], [VOLK_BOW, 0.45], [VOLK_LEFT, 0.45], [VOLK_RIGHT, 0.45], [BABY, 0.45], [BABY_LOW, 0.45], [KARL, 0.45]];
export const LOOK2 = [[15.6, 122.2, 2.5, 6, [160, 76, 54]], [10.7, 113.7, 2.5, 6, [160, 76, 54]], [4.3, 134.8, 2.5, 6, [160, 76, 54]], [-2.7, 100.9, 2.5, 6, [160, 76, 54]], [515.8, 65.2, 4, 5, [176, 112, 94]], [-389.8, -372.1, 2, 6, [172, 104, 74]], [-395.6, -374.9, 2, 6, [172, 104, 74]], [261.8, -837.6, 3, 5, [168, 158, 140]], [269.3, -737.2, 3, 5, [224, 200, 146]], [262.4, -707.4, 3, 5, [224, 200, 146]], [283.3, -730.2, 3, 5, [206, 198, 182]],
  ...[[-410.5, -521.8], [-395.8, -513.2], [-423.2, -529.5], [-382.7, -529.9], [-400.2, -544.5], [-403.1, -505.4], [-414.1, -551.5], [-404, -522.9], [-432.5, -541.7]].map(p => [...p, 2, 5, [214, 208, 194]]), [-416, -500, 5, 5, [196, 186, 168]], [-357, -497, 5, 4, [226, 196, 128]], [-365, -482, 5, 4, [182, 98, 76]], [-348.9, -538.1, 4, 4, [214, 216, 208]], [-348, -469, 5, 4, [150, 176, 172]], [280, -569, 3, 5, [214, 214, 208]], [316, -614, 3, 5, [214, 214, 208]]];

/** The same line, d metres to the outside, and turned round so that a Wall on it looks outwards. */
export function front(line, d) {
  const closed = ROUND.includes(line), P = line.slice().reverse(), n = P.length, nor = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const Q = P.map((p, i) => { const a = i ? P[i - 1] : closed ? P[n - 1] : null, c = i < n - 1 ? P[i + 1] : closed ? P[0] : null, n1 = a ? nor(a, p) : nor(p, c), n2 = c ? nor(p, c) : n1, k = d / Math.max(0.4, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k]; }); if (closed) Q.push(Q[0]); return Q;
}

export function buildMitte({ house, Wall, face, cap, block, storeys, shops, hex, PANE, GLASS, STONE, PANEL, BRICK, PLAIN }) {
  const skin = (line, d, f) => { const Q = front(line, d); for (let i = 0; i + 1 < Q.length; i++) { const w = new Wall(Q[i], Q[i + 1]); if (w.L > 0.15) f(w, i); } };
  const rod = (x, z, r, y0, y1, kind, c, n = 12) => { const p = Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, z + Math.sin(i / n * Math.PI * 2) * r]); block(p, y0, y1, kind, c, c); };
  /** A wall with round arches: sill (bottom of the pane), spring (where the arch begins), rise (its top). */
  const arches = (w, { y0, y1, sill, spring, rise, bay, pier, kind, c, row, rim, deep = 0.32, win = 2 }) => {
    const k = Math.max(1, Math.round(w.L / bay)), b = w.L / k; if (b < pier + 1) { w.rect(0, w.L, y0, y1, 0, kind, c); return; } const r = (b - pier) / 2, h = u => spring + (rise - spring) * Math.sqrt(Math.max(0, 1 - (u / r) ** 2)), q = kind === BRICK ? 2 : 1 / 3;
    w.glass(0, w.L, sill, rise, -deep, row, k * win).rect(0, w.L, y0, sill, 0, kind, c);
    for (let i = 0; i < k; i++) {
      const m = (i + 0.5) * b; w.rect(i * b, m - r, sill, y1, 0, kind, c).rect(m + r, (i + 1) * b, sill, y1, 0, kind, c);
      for (const [s, g] of [[m - r, 1], [m + r, -1]]) face([w.p(s, sill, -deep), w.p(s, sill, 0), w.p(s, spring, 0), w.p(s, spring, -deep)], [w.t[0] * g, 0, w.t[1] * g], [[0, 0], [0.6, 0], [0.6, 2], [0, 2]], kind, c, 150);
      for (let j = 0; j < 8; j++) { const a = -r + 2 * r * j / 8, e = -r + 2 * r * (j + 1) / 8, ha = h(a), he = h(e), U = [(m + a) * q, (m + e) * q]; face([w.p(m + a, ha, 0), w.p(m + e, he, 0), w.p(m + e, y1, 0), w.p(m + a, y1, 0)], w.n, [[U[0], ha * q], [U[1], he * q], [U[1], y1 * q], [U[0], y1 * q]], kind, c); face([w.p(m + a, ha, -deep), w.p(m + e, he, -deep), w.p(m + e, he, 0), w.p(m + a, ha, 0)], [0, -1, 0], [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], PLAIN, c, 130);
        if (rim) { const o = 1 + 0.42 / r, up = u => spring + (h(u) - spring) * (1 + 0.42 / Math.max(0.5, rise - spring)); face([w.p(m + a, ha, 0.05), w.p(m + e, he, 0.05), w.p(m + e * o, up(e), 0.05), w.p(m + a * o, up(a), 0.05)], w.n, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], PLAIN, rim); } }
    }
  };

  // ── S-Bahnhof Hackescher Markt (Johannes Vollmer, 1882): shops in the arches, above them the hall of red and yellow brick with bands of glazed tiles ──
  house('HackescherMarkt', () => {
    const RED = hex('#b06a4a'), YEL = hex('#c99a5e'), TILE = hex('#3f6a6d'), STO = hex('#b8ab94'), base = w => {
      if (w.L < 5) { w.rect(0, w.L, 0, 6.6, 0, BRICK, RED); w.box(0, w.L, 6.6, 7.05, -0.5, 0.14, STONE, STO); return; }
      arches(w, { y0: 0, y1: 6.6, sill: 0.35, spring: 3.3, rise: 5.35, bay: 6.6, pier: 1.5, kind: BRICK, c: RED, row: PANE.shop, rim: YEL }); w.box(0, w.L, 0, 0.5, 0, 0.1, STONE, STO, 'b'); const k = Math.max(1, Math.round(w.L / 6.6)), b = w.L / k; for (let i = 0; i <= k; i++) w.box(Math.max(0, i * b - 0.45), Math.min(w.L, i * b + 0.45), 0.5, 6.3, 0, 0.16, BRICK, YEL, 'tb'); w.rect(0, w.L, 5.75, 6.02, 0.03, PANEL, TILE); w.box(0, w.L, 6.6, 7.05, -0.5, 0.26, STONE, STO); };
    skin(STATION_N, 0.6, base); skin(STATION_S, 0.6, base);
    const hall = w => {
      arches(w, { y0: 7.05, y1: 12.3, sill: 8.35, spring: 10, rise: 11.35, bay: 4.4, pier: 2.1, kind: BRICK, c: RED, row: PANE.hall, rim: YEL }); const k = Math.max(1, Math.round(w.L / 4.4)), b = w.L / k; for (let i = 0; i <= k; i++) { const a = Math.max(0, i * b - 0.38), e = Math.min(w.L, i * b + 0.38); w.box(a, e, 7.05, 12.6, 0, 0.18, BRICK, YEL, 'b').rect(a + 0.12, e - 0.12, 9.1, 10.9, 0.2, PANEL, TILE); }
      w.rect(0, w.L, 7.75, 8.0, 0.03, PANEL, TILE).box(0, w.L, 12.3, 12.75, -0.5, 0.32, STONE, STO); for (let s = 0.4; s < w.L - 0.4; s += 0.8) w.box(s, s + 0.36, 12.0, 12.3, 0, 0.16, BRICK, YEL, 't'); };
    skin(HALL_N, 0.5, hall); skin(HALL_S, 0.5, hall);
  });

  // ── Hackesche Höfe (1906): front on the square, and the first yard with the glazed brick of August Endell ──
  house('HackescheHoefe', () => {
    const S = hex('#b9ad97'), D = hex('#6d6354'); skin(HOF_FRONT, 0.45, w => { shops(w, 5.2, 4.6, STONE, D, { row: PANE.shop, win: 2, pw: 0.8, head: 1.15, deep: 0.3 }); storeys(w, { y0: 5.2, n: 5, h: 4.02, bay: 4.6, win: 2, row: PANE.behrens, sill: 0.95, head: 0.6, deep: 0.28, pier: [1.15, 0.16], c: S, frame: [226, 220, 206] }); w.box(0, w.L, 5.05, 5.4, -0.2, 0.34, STONE, S).box(0, w.L, 25.3, 25.95, -0.45, 0.5, STONE, S); });
    const WHITE = hex('#e7e8e2'), BLUE = hex('#2c5b86'), PALE = hex('#8fb3c2'), BROWN = hex('#7d4a31'), GOLD = hex('#c99a4c');
    skin(HOF, 0.45, (w, i) => {
      const warm = i % 2 === 1, P = warm ? BROWN : WHITE, F = warm ? GOLD : BLUE, k = Math.max(2, Math.round(w.L / 4.1)), b = w.L / k; shops(w, 4.4, 4.1, PANEL, P, { row: PANE.shop, win: 2, pw: 0.7, head: 0.7, deep: 0.3 });
      storeys(w, { y0: 4.4, n: 5, h: 3.72, bay: 4.1, win: 2, row: PANE.behrens, sill: 0.85, head: 0.42, deep: 0.28, pier: [0.62, 0.2], kind: PANEL, c: P, band: F, frame: warm ? [120, 78, 54] : [236, 236, 230] });
      for (let j = 0; j < k; j++) { const m = (j + 0.5) * b, r = b / 2 - 0.34; for (let f = 0; f < 5; f++) { const y = 4.4 + f * 3.72; for (let q = 0; q < 5; q++) w.rect(m - r + (q + 0.5) * r * 0.4 - 0.13, m - r + (q + 0.5) * r * 0.4 + 0.13, y + 0.2, y + 0.5, 0.02, PANEL, (q + f) % 2 ? (warm ? BROWN : PALE) : (warm ? WHITE : GOLD)); }
        for (let q = 0; q < 8; q++) { const u0 = -b / 2 + b * q / 8, u1 = -b / 2 + b * (q + 1) / 8, H = u => 23.2 + 1.55 * Math.cos(u / b * Math.PI) ** 2; for (const [d, c, lo, up] of [[0.06, P, 22.9, 0], [0.12, F, null, 0.02]]) { const y0 = lo ?? H(u0) - 0.34, y1 = lo ?? H(u1) - 0.34; face([w.p(m + u0, y0, d), w.p(m + u1, y1, d), w.p(m + u1, H(u1) + up, d), w.p(m + u0, H(u0) + up, d)], w.n, [[0, 0], [0.3, 0], [0.3, 0.3], [0, 0.3]], PANEL, c); } } }
      for (let j = 0; j <= k; j++) w.box(Math.max(0, j * b - 0.3), Math.min(w.L, j * b + 0.3), 4.4, 24.0, 0.2, 0.3, PANEL, P, 'b'); w.box(0, w.L, 22.95, 23.2, -0.4, 0.05, PLAIN, P);
    });
  });

  // ── Volksbühne (Oskar Kaufmann, 1914; rebuilt 1954): a bow of tall columns between closed walls of shell limestone ──
  house('Volksbuehne', () => {
    const S = hex('#a89e8a'), L = hex('#b9b09c'), top = 20.6, cap1 = w => w.box(0, w.L, 19.3, top + 0.5, -0.5, 0.35, STONE, L);
    skin(VOLK_BOW, 0.45, w => { w.glass(0, w.L, 0.6, 4.3, -0.25, PANE.dark, Math.max(1, w.L / 1.3)).box(0, w.L, 0, 0.6, -0.3, 0.2, STONE, S, 'b').box(0, w.L, 4.3, 5.1, -0.3, 0.5, STONE, L).glass(0, w.L, 5.1, 17.2, -0.25, PANE.hall, Math.max(1, w.L / 1.5)); for (const y of [8.1, 11.1, 14.1]) w.box(0, w.L, y, y + 0.22, -0.25, 0, PLAIN, [92, 86, 76], 's'); w.box(0, w.L, 17.2, 22.4, -0.3, 1.75, STONE, L).box(0, w.L, 0, 0.18, 0, 3.4, STONE, S, 'b').box(0, w.L, 0.18, 0.36, 0, 2.9, STONE, S, 'b'); });
    const Q = front(VOLK_BOW, 1.75), seg = Q.map((p, i) => (i ? Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) : 0)), all = seg.reduce((a, b) => a + b, 0); for (let i = 0; i < 6; i++) { let s = all * (0.04 + 0.92 * i / 5), j = 1; while (j < Q.length - 1 && s > seg[j]) s -= seg[j++]; const f = Math.min(1, s / seg[j]), x = Q[j - 1][0] + (Q[j][0] - Q[j - 1][0]) * f, z = Q[j - 1][1] + (Q[j][1] - Q[j - 1][1]) * f; rod(x, z, 0.72, 0.36, 1.0, STONE, S); rod(x, z, 0.58, 1.0, 16.7, STONE, L, 14); rod(x, z, 0.78, 16.7, 17.2, STONE, L); }
    const side = w => { if (w.L < 5.5) w.rect(0, w.L, 0, 19.3, 0, STONE, S); else { w.rect(0, w.L, 0, 1.2, 0, STONE, S); storeys(w, { y0: 1.2, n: 4, h: 4.525, bay: 4.4, win: 1, row: PANE.behrens, sill: 1.1, head: 0.75, deep: 0.28, pier: [2.3, 0], c: S, frame: [204, 198, 184] }); } w.box(0, w.L, 5.0, 5.35, 0, 0.18, STONE, L, '').box(0, w.L, 0, 0.9, 0, 0.12, STONE, L, 'b'); cap1(w); };
    skin(VOLK_LEFT, 0.45, side); skin(VOLK_RIGHT, 0.45, side);
    // stage tower: the survey has only one height for the whole house
    const c = [267, -846], u = [0.9, 0.436], v = [0.436, -0.9], T = [[-13, -9], [13, -9], [13, 9], [-13, 9]].map(([a, b]) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b]); block(T, 20, 30.5, STONE, S, [112, 108, 102]);
  });

  // ── The block of Hans Poelzig (1929) with the Babylon cinema: pale plaster, long bands, flat eaves that stick out ──
  house('Babylon', () => {
    const Y = hex('#e2cd98'), B = hex('#b5793f'), W = hex('#efe9da'), body = (w, n, h, y1) => { if (w.L < 2.6) w.rect(0, w.L, 4.2, y1 - 0.5, 0, PLAIN, Y).rect(0, w.L, 0, 4.2, 0, PLAIN, B); else { shops(w, 4.2, 4.4, PLAIN, B, { row: PANE.shop, win: 2, pw: 0.8, head: 0.9, deep: 0.3 }); storeys(w, { y0: 4.2, n, h, bay: 3.3, win: 1, row: PANE.behrens, sill: 0.95, head: 0.6, deep: 0.22, pier: [1.35, 0], kind: PLAIN, c: Y, frame: [238, 236, 228] }); }
      for (let f = 0; f <= n; f++) w.box(0, w.L, 4.2 + f * h - 0.14, 4.2 + f * h + 0.14, 0, 0.1, PLAIN, f ? B : W, 's'); w.rect(0, w.L, 4.2 + n * h, y1 - 0.4, 0, PLAIN, Y).box(0, w.L, y1 - 0.4, y1 + 0.12, -0.45, 0.95, PLAIN, W); };
    skin(BABY, 0.45, w => body(w, 5, 3.55, 22.8)); skin(BABY_LOW, 0.45, w => body(w, 2, 4.4, 13.9));
  });
  house('KarlLiebknechtHaus', () => { const G = hex('#cbc3b1'), D = hex('#8b8375'); skin(KARL, 0.45, w => { shops(w, 4.6, 3.9, STONE, D, { row: PANE.dark, win: 2, pw: 1.3, head: 0.9, deep: 0.28 }); storeys(w, { y0: 4.6, n: 5, h: 3.38, bay: 2.9, win: 1, row: PANE.behrens, sill: 0.95, head: 0.55, deep: 0.24, pier: [1.4, 0], kind: PLAIN, c: G, frame: [232, 230, 222] }); w.box(0, w.L, 4.45, 4.75, 0, 0.16, STONE, D).box(0, w.L, 21.4, 22.0, -0.45, 0.5, PLAIN, G); }); });

  // ── Rotes Rathaus (Waesemann, 1869): red brick, three rows of round arches, the frieze, corner towers and the clock tower of 74 m ──
  house('RotesRathaus', () => {
    const R = hex('#a5492f'), T = hex('#8a3a26'), L = hex('#b9654a'); skin(RATHAUS, 0.45, w => {
      if (w.L < 6) { w.rect(0, w.L, 0, 28, 0, BRICK, R); for (const y of [6.3, 15.6, 23.4]) w.box(0, w.L, y, y + 0.55, 0, 0.18, PANEL, T); w.box(0, w.L, 28, 29.6, -0.5, 0.25, BRICK, T); return; }
      arches(w, { y0: 0, y1: 6.4, sill: 1.5, spring: 3.4, rise: 4.9, bay: 5.1, pier: 2.3, kind: BRICK, c: R, row: PANE.dark, rim: T }); arches(w, { y0: 6.4, y1: 15.7, sill: 8.1, spring: 12.2, rise: 14.1, bay: 5.1, pier: 2.1, kind: BRICK, c: R, row: PANE.behrens, rim: L }); arches(w, { y0: 15.7, y1: 23.5, sill: 17.1, spring: 20.3, rise: 21.9, bay: 5.1, pier: 2.3, kind: BRICK, c: R, row: PANE.behrens, rim: T });
      w.rect(0, w.L, 23.5, 27, 0, BRICK, R).box(0, w.L, 0, 1.0, 0, 0.16, STONE, [120, 112, 104], 'b').box(0, w.L, 6.25, 6.8, 0, 0.24, PANEL, T).box(0, w.L, 7.0, 7.8, 0, 0.1, PANEL, L).box(0, w.L, 15.4, 15.95, 0, 0.24, PANEL, T).box(0, w.L, 23.3, 23.8, 0, 0.3, PANEL, T).box(0, w.L, 26.6, 28, -0.5, 0.42, BRICK, T); const k = Math.max(1, Math.round(w.L / 5.1)), b = w.L / k;
      for (let i = 0; i <= k; i++) { w.box(Math.max(0, i * b - 0.42), Math.min(w.L, i * b + 0.42), 1, 28.7, 0, 0.3, BRICK, R, 'b'); } for (let s = 0.3; s < w.L - 0.5; s += 1.02) w.box(s, s + 0.5, 25.6, 26.6, 0, 0.24, BRICK, L, 't'); });
    skin(RTOWER, 0.35, w => { const m = w.L / 2; w.rect(0, w.L, 26, 70, 0, BRICK, R); for (const [y0, y1] of [[31, 40], [43, 52]]) for (const q of [-1, 0, 1]) { const s = m + q * 3.4; w.glass(s - 0.75, s + 0.75, y0, y1, 0.04, PANE.dark, 1).box(s - 1.1, s - 0.75, y0 - 0.4, y1 + 0.6, 0, 0.26, BRICK, T).box(s + 0.75, s + 1.1, y0 - 0.4, y1 + 0.6, 0, 0.26, BRICK, T).box(s - 1.1, s + 1.1, y1, y1 + 0.8, 0, 0.3, BRICK, T); }
      for (let q = 0; q < 20; q++) { const a = q / 20 * Math.PI * 2, e = (q + 1) / 20 * Math.PI * 2, P = (r, x, d) => w.p(m + Math.cos(x) * r, 60.5 + Math.sin(x) * r, d); face([P(0, a, 0.2), P(2.3, a, 0.2), P(2.3, e, 0.2), P(0, e, 0.2)], w.n, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], PLAIN, [236, 232, 218]); face([P(2.3, a, 0.3), P(2.75, a, 0.3), P(2.75, e, 0.3), P(2.3, e, 0.3)], w.n, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], PLAIN, [52, 44, 40]); } w.box(m - 0.1, m + 0.1, 60.5, 62.4, 0.2, 0.26, PLAIN, [30, 28, 28]).box(m, m + 1.3, 60.4, 60.6, 0.2, 0.26, PLAIN, [30, 28, 28]);
      for (const y of [28.5, 41, 54.5, 65.5]) w.box(0, w.L, y, y + 0.8, 0, 0.45, PANEL, T); w.box(0, w.L, 69, 70.6, -0.6, 0.7, BRICK, T); for (const s of [0, w.L - 1.7]) w.box(s, s + 1.7, 27, 73.5, 0, 0.55, BRICK, R, 'b'); });
    // the top: a deck behind a parapet, a square turret on every corner and the low house under the flagpole
    block(RTOWER, 69, 70.2, BRICK, R, [112, 104, 98]); const M = [-4.1, 99.05], at = (k, r) => RTOWER.map(([x, z]) => [k[0] + (x - M[0]) * r, k[1] + (z - M[1]) * r]);
    for (const [i, a] of RTOWER.entries()) { const b = RTOWER[(i + 1) % 4], q = (p, f) => [M[0] + (p[0] - M[0]) * f, M[1] + (p[1] - M[1]) * f]; block(at(q(a, 0.94), 0.15), 69.5, 73.9, BRICK, R, T); block(at(q(a, 0.94), 0.18), 73.9, 74.4, BRICK, T, T); block([q(a, 1.03), q(b, 1.03), q(b, 0.97), q(a, 0.97)], 70, 71.7, BRICK, L, T); }
    block(at(M, 0.34), 70, 73.2, BRICK, R, T); rod(-4.1, 99.1, 0.16, 73, 92, PLAIN, [198, 200, 200], 6);
  });
  // ── Alexa (2007): a windowless wall in dusty red, folded in tall steps like a wireless set of the 1920s ──
  house('Alexa', () => {
    const A = hex('#b06f5e'), D = hex('#8d5145'), G = hex('#c98f7b'), f = w => { shops(w, 5.6, 5.8, PANEL, [64, 54, 52], { row: PANE.shop, win: 3, pw: 0.5, head: 1.0, deep: 0.3 }); w.rect(0, w.L, 5.6, 23.2, 0, PLAIN, A); const k = Math.max(1, Math.round(w.L / 7.2)), b = w.L / k; for (let i = 0; i < k; i++) { const m = (i + 0.5) * b; for (const [r, top, d, c] of [[0.44, 19.5, 0.14, A], [0.3, 21.4, 0.28, G], [0.16, 22.8, 0.44, A], [0.05, 24.2, 0.6, D]]) w.box(m - r * b, m + r * b, 6.4, top, 0, d, PLAIN, c, 'b'); } w.box(0, w.L, 5.5, 6.4, 0, 0.66, PLAIN, D).box(0, w.L, 23.0, 23.7, -0.45, 0.25, PLAIN, D); }; skin(ALEXA_E, 0.45, f); skin(ALEXA_W, 0.45, f);
  });

  // ── The long slab at Karl-Liebknecht-Straße: seventeen storeys, a light grid ──
  house('SlabNorth', () => { const W = hex('#d9dad4'), B = hex('#8ea2ab'); for (const L of [SLAB_E, SLAB_W]) skin(L, 0.4, w => { storeys(w, { y0: 11.6, n: 15, h: 3.38, bay: 3.2, win: 1, row: PANE.sixties, sill: 1.0, head: 0.25, deep: 0.25, pier: [0.34, 0.14], kind: PANEL, c: W, band: B, frame: [222, 222, 216] }); w.box(0, w.L, 62.2, 63.0, -0.4, 0.2, PANEL, W); }); });
}
