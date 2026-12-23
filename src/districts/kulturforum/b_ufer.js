// Berlin Life — kulturforum/b_ufer: Reichpietschufer, Stauffenbergstraße, Hitzigallee and Hildebrandstraße. Wissenschaftszentrum (August Busse, 1894, and James Stirling with Michael Wilford, 1988) ·
// Shell-Haus (Emil Fahrenkamp, 1932) · Bendlerblock (1914) with the memorial of the resistance and its courtyard, which you can walk into through the gate · memorial of the Bundeswehr (2009) ·
// the hotel and the houses at Hitzigallee. Outlines and heights: official survey. Memorials: plain, nothing to play with.
import { PI, rnd } from './lib.js';
import { door, fence, hoist, letters, panes, spot, work } from './b_lib.js';

const mark = (id, n, far, near, style, f) => ({ n, ...spot(id), far, near, make: g => { work(g, id, style, f); } });

// ── Wissenschaftszentrum: behind the old house stand buildings shaped like old types of building: a long hall of columns (stoa), a bell tower with six sides, half a theatre, a church with its apse ──
const ROSE = '#dba195', SAND = '#dcd6c8', wzb = mark('wzb', 'Wissenschaftszentrum Berlin', 1000, 50, {
  s: { f: 'stir', col: ROSE, roof: '#b9bbb6', cor: [0.45, 0.42, SAND], sunk: 0 }, t: { f: 'arc', col: ROSE, roof: '#8f9896', cor: [0.3, 0.35, SAND] }, g: { f: 'arc', col: ROSE, roof: '#6f8a80', rf: 'tin', cor: [0.3, 0.25, SAND] },
  o: { f: 'old', col: '#cbbf9f', roof: '#a3a29b', rf: 'roof', base: [4.9, 'oldb', '#c4b48e'], cor: [0.75, 0.7, '#d9ccab'] } }, q => {
  // the front to the canal: portal, balcony, half columns over two storeys on the middle part
  const A = [-2968.8, 1390.3], B = [-2953.9, 1389.5]; q.at(A, B); const T = '#d9ccab'; q.k.box(T, 4.4, 4.9, 0.7, 0, 0, 0.3).box('#3c2c20', 2.1, 3.7, 0.1, 0, 0.5, 0.68).box(T, 5.6, 0.35, 1.7, 0, 4.9, 0.75); for (let i = 0; i < 13; i++) q.k.box(T, 0.16, 0.8, 0.16, -2.5 + i * 5 / 12, 5.25, 1.45); q.k.box(T, 5.4, 0.16, 0.3, 0, 6.05, 1.45); for (let i = 0; i < 3; i++) q.k.box('#a59a80', 4.6 - i * 0.6, 0.17, 1.9 - i * 0.36, 0, i * 0.17, 1.2);
  for (const x of [-7, -2.95, 2.95, 7]) q.k.box(T, 1.05, 0.7, 0.62, x, 4.95, 0.28).cyl(T, 0.4, 0.34, 8.7, x, 5.65, 0.3, 14).box(T, 1, 0.5, 0.75, x, 14.35, 0.3); q.k.box(T, 15.2, 0.7, 0.95, 0, 14.85, 0.35);
  letters(q, A, B, 'WISSENSCHAFTSZENTRUM BERLIN', 9.6, 0.5, 0, 14.95, 0.86);
  // a small gable over the middle, the bell tower a good storey higher than the rest, dark solar panels on all the roofs
  q.k.prism(T, [[-5.4, 0], [5.4, 0], [0, 2.3]], 0.9, 0, 18.6, -0.4); q.off(); const H = [[-2982, 1322.2], [-2973.6, 1323.6], [-2970.6, 1329.7], [-2974.9, 1336.3], [-2982.8, 1335.8], [-2986.2, 1329]].map(p => q.h(...p)), P = H.reverse(); q.s.use('stir').loop(P, 14.6, 23.6, ROSE).use('plain').rim(P, 0.45, 23.2, 23.65, SAND).use('roof').lid([P], 23.6, '#b9bbb6');
  const sun = (x, z, w, d, y, a) => q.k.box('#252a36', w, 0.12, d, x - q.m.x, y + 0.25, z - q.m.z, a); for (let i = 0; i < 17; i++) { const f = i / 16; if (i === 4 || i === 5) continue; sun(-2999 + f * 92, 1310.5 + f * 29, 4.6, 5.4, 12.75, -0.303); } for (let i = 0; i < 12; i++) { const a = 2.15 + i * 0.235; sun(-2990 + Math.cos(a) * 13.4, 1350.5 + Math.sin(a) * 13.4 - 0.6, 2.7, 5.6, 19.85, PI / 2 - a); } for (let i = 0; i < 5; i++) { sun(-2934.6 + i * 4.3, 1351.4 + i * 2.1, 3.8, 6.4, 16.75 + i * 0.13, -0.46); if (i !== 2) sun(-2923.5 - (i - 2) * 2.2, 1355.6 + (i - 2) * 4.4, 6, 3.8, 15.2 + i * 0.88, -0.46); } sun(-2979.5, 1327.5, 5, 3, 23.6, 0.2); sun(-2978.5, 1331.6, 5, 3, 23.6, 0.2);
  // heavy frames that stand out from the wall at the ground floor of the long hall, on the side of the garden
  const N = [-2901.8, 1337.3], M = [-3003, 1305.6]; q.at(N, M); for (let i = 0; i < 12; i++) q.k.box(SAND, 1.75, 0.3, 0.42, -46 + i * 8.4, 3.05, 0.2);
});

// ── Shell-Haus: six waves along the canal, and every part is higher than the one before ──
const TRA = '#d8d0bd', sh = (o = {}) => ({ f: 'shell', st: 3.297, col: TRA, roof: '#a89a8a', base: [3.297, 'shop', '#c6bda9'], cor: [0.1, 0.16, '#e6dfcf'], ...o }), shell = mark('shell', 'Shell-Haus', 1300, 48, { a: sh({ h: 19.78 }), b: sh({ h: 23.08 }), c: sh({ h: 26.38 }), d: sh({ h: 32.97 }), e: sh({ h: 39.56 }), f: { f: 'shop', col: '#b9ab8c', roof: '#96928a' }, y: { f: 'plain', col: '#b9ab8c', roof: '#87847c', rf: 'roof' } }, q => {
  const A = [-3045.7, 1386.5], B = [-3038.9, 1363]; q.at(A, B); const G = []; door(q.k, G, { x: 4, w: 4.2, h: 2.75, n: 4, roof: 2.4, rc: '#cbbd9d', steps: 1 }); panes(q.gl, G); q.off(); q.k.box('#a9a08a', 9, 1.8, 6, -3100 - q.m.x, 39.5, 1398 - q.m.z, -0.29); for (const [x, z, y] of [[-3075, 1364, 26.3], [-3088, 1409, 32.9]]) q.k.box('#a9a08a', 6, 1.9, 4, x - q.m.x, y, z - q.m.z, -0.29);
});

// ── The hotel between Stauffenbergstraße and Hitzigallee ──
const BEI = '#d9d1c0', ho = o => ({ f: 'hotel', col: BEI, roof: '#ae9a86', base: [4.7, 'shop', '#b8ae9a'], par: 0.8, cor: [0.15, 0.3, '#e4ddce'], sunk: 0.5, ...o }), hotel = mark('hotel', 'JW Marriott Hotel', 900, 40, { a: ho(), b: ho({ base: null, f: 'wall', col: '#a99c80' }), t: ho(), g: { f: 'wall', col: '#b8ae9a', roof: '#b9a890', rf: 'roof' } }, q => {
  // gardens on the low roofs between the wings
  for (let i = 0; i < 26; i++) { const n = i > 17, x = n ? -3030 + rnd(i) * 26 : -3056 + rnd(i) * 32, z = n ? 1217 + rnd(i, 1) * 14 : 1281 + rnd(i, 1) * 32; q.k.ball(i % 3 ? '#6b7a45' : '#8a8450', 0.7 + rnd(i, 2) * 0.7, x - q.m.x, n ? 10.9 : 12.9, z - q.m.z, 6); } for (const [x, z, w, d, y] of [[-3042, 1200, 13, 9, 25], [-3064, 1330, 12, 7, 25], [-3032, 1256, 11, 9, 25]]) q.k.box('#3a3d42', w, 1, d, x - q.m.x, y - 0.5, z - q.m.z, -0.29);
  const A = [-3077.7, 1276.5], B = [-3090.5, 1319.9]; q.at(A, B); q.k.box('#6d6658', 17, 0.4, 6.5, 0, 4.3, 3.2); for (const x of [-7.6, 7.6]) q.k.box('#a99c80', 0.7, 4.3, 0.7, x, 0, 5.8); q.gl.box('#ffe2b0', 15, 0.05, 5, 0, 4.24, 3.2); letters(q, A, B, 'JW MARRIOTT HOTEL', 9, 0.6, 0, 4.75, 6.4, { color: '#e9dfc8', night: 0.8 }); q.off(); hoist(q.g, q.t, [['de', ...q.h(-3094, 1296), 9], ['eu', ...q.h(-3095.2, 1300), 9]]);
});

// ── Four rows of flats at Hitzigallee, joined by a spine ──
const FL = '#dfddd6', comb = mark('comb', 'Hitzigallee', 600, 0.1, { a: { f: 'flat', col: FL, roof: '#9b9d9b', par: 0.55, cor: [0.12, 0.2, '#bcb7ab'] }, b: { f: 'flat', col: '#c9c3b4', roof: '#93918b' }, c: { f: 'wall', col: '#c9c3b4', roof: '#93918b' } }, q => {
  for (const [A, B] of [[[-2972.8, 1218], [-2946.8, 1226]], [[-2979.8, 1241.2], [-2953.9, 1249.2]], [[-2986.9, 1264.5], [-2961, 1272.3]], [[-2994, 1287.7], [-2968.1, 1295.6]]]) { q.at(A, B); for (let i = 0; i < 3; i++) for (let j = 1; j < 5; j++) { const x = -9 + i * 8.7, y = j * 3.05; q.k.box('#cfcabd', 3.5, 0.18, 1.5, x, y, 0.75); q.t.box('#7f8687', 3.5, 0.06, 0.06, x, y + 1.05, 1.47); q.gl.box('#7f949a', 3.4, 0.78, 0.03, x, y + 0.24, 1.47); } }
});

// ── Bendlerblock: the old navy office at the canal, the wings at Stauffenbergstraße, an office block behind them ──
const LIM = '#c9c0ab', bend = mark('bend', 'Bendlerblock', 1000, 0.1, { a: { f: 'mar', col: LIM, roof: '#87564a', man: [18.5, 3.2], base: [4.7, 'marb', '#b9af98'], cor: [0.7, 0.7, '#d6cdb8'] }, b: { f: 'mar', col: LIM, roof: '#87564a', base: [4.7, 'marb', '#b9af98'], cor: [0.6, 0.6, '#d6cdb8'] }, c: { f: 'plain', col: '#b9af98', roof: '#8a857b' } }, q => {
  // six tall columns on the middle part of the front to the canal
  const A = [-3290.9, 1377.5], B = [-3271.9, 1385.3], T = '#d6cdb8'; q.at(A, B); q.k.box('#b9af98', 20.6, 4.9, 2, 0, 0, 1); for (let i = 0; i < 6; i++) { const x = -8.6 + i * 3.44; q.k.box(T, 1.5, 0.5, 1.5, x, 4.9, 1.1).cyl(T, 0.6, 0.5, 10.7, x, 5.4, 1.1, 16).box(T, 1.4, 0.5, 1.4, x, 16.1, 1.1); if (i < 5) q.k.box('#3b3028', 1.7, 3.2, 0.1, x + 1.72, 0.6, 1.99); } q.k.box(T, 20.8, 1.9, 2.3, 0, 16.6, 1.1).box(T, 21.6, 0.4, 3, 0, 18.5, 1.2); q.off();
  fence(q.k, q.h(-3318, 1365.5), q.h(-3292, 1376.3), { h: 2.1 }); fence(q.k, q.h(-3267, 1387.6), q.h(-3245, 1396.6), { h: 2.1 }); hoist(q.g, q.t, [['de', ...q.h(-3268.5, 1391), 12]]);
});
/** Middle of the gate at Stauffenbergstraße, on the outer wall and on the side of the courtyard (city metres). */
export const GATE = [-3089.35, 1229.35], INNER = [-3104.3, 1225.1];
const W = o => ({ f: 'wing', col: '#d9d3c5', roof: '#6b6662', base: [5, 'marb', '#bdb39c'], cor: [0.45, 0.5, '#dad2c0'], ...o }), b0 = spot('bendo'), gates = [GATE, INNER].map(([x, z]) => [x - b0.x, z - b0.z, 4.4, 4.5]), bendo = mark('bendo', 'Gedenkstätte Deutscher Widerstand', 900, 46, { a: W({ gates }), r: W({ roof: '#a5493c' }), b: W({ rf: 'roof', roof: '#8a857b' }), c: { f: 'off', col: '#c6bfae', roof: '#8b8982', par: 0.8, sunk: 0.4, base: [3.9, 'off', '#a9a290'] } }, q => {
  // the gateway: walls, ceiling and floor of the passage, both leaves of the iron gate folded open
  const A = [-3094.9, 1248.2], B = [-3083.8, 1210.5], C = '#bdb39c'; q.at(A, B); for (const s of [-1, 1]) { q.k.box(C, 0.3, 4.6, 15.6, s * 2.35, 0, -7.8).box('#d2c9b4', 0.75, 4.9, 0.4, s * 2.6, 0, 0.08); for (let i = 0; i < 12; i++) q.t.box('#2f3335', 0.04, 2.7, 0.04, s * 2.12, 0.1, -0.5 - i * 0.17); for (const y of [0.25, 1.5, 2.7]) q.t.box('#2f3335', 0.05, 0.05, 2, s * 2.12, y, -1.45); }
  q.k.box('#cfc8b8', 4.6, 0.2, 15.6, 0, 4.42, -7.8).box('#d2c9b4', 6, 0.6, 0.5, 0, 4.6, 0.1).box('#8b867b', 4.5, 0.05, 15.8, 0, 0.06, -7.8); q.gl.box('#ffe6bd', 0.5, 0.1, 0.5, 0, 4.3, -5).box('#ffe6bd', 0.5, 0.1, 0.5, 0, 4.3, -11);
  letters(q, A, B, 'GEDENKSTÄTTE DEUTSCHER WIDERSTAND', 5.7, 0.34, 0, 4.72, 0.37); q.at([-3098.7, 1206], [-3109.8, 1243.8]);
  // a plate of bronze on the wall of the courtyard, a strip of darker stone in the paving before it
  q.off(); q.at([-3124.1, 1206.8], [-3101, 1213.7]); q.t.box('#6b5a41', 1.5, 1, 0.05, 2, 1.25, 0.03); q.k.box('#6f6b63', 4.2, 0.05, 1.6, 2, 0.05, 1.5);
});
const h117 = mark('h117', 'Reichpietschufer', 500, 0.1, { a: W({ roof: '#6f6a64' }), b: { f: 'plain', col: '#b9b2a1', roof: '#8a857b', rf: 'roof' } });

// ── Memorial of the Bundeswehr (Andreas Meck, 2009): a long open hall of concrete, its walls of bronze ──
const ehr = mark('ehr', 'Ehrenmal der Bundeswehr', 500, 28, { a: { f: 'bronze', col: '#8f7d61', roof: '#a5a29a', h: 9.5, cor: [0.35, 0.7, '#a5a29a'], base: [0.5, 'plain', '#a5a29a'] } }, q => { const A = [-3362.9, 1227.7], B = [-3373.9, 1256.5]; q.at(A, B); q.k.box('#a5a29a', 0.5, 9.3, 0.9, -15.2, 0, 0.2).box('#a5a29a', 0.5, 9.3, 0.9, 15.2, 0, 0.2).box('#a5a29a', 0.5, 9.3, 0.9, 4, 0, 0.2).box('#8f8c85', 33, 0.06, 5, 0, 0.05, 2.8); });
const koeb = mark('koeb', 'Hiroshimastraße', 600, 0.1, { a: { f: 'hotel', col: '#c4b9a2', roof: '#8a8780', base: [4.4, 'shop', '#a69b84'], par: 0.6, cor: [0.1, 0.25, '#d3c9b3'], sunk: 0.3 }, b: { f: 'wall', col: '#8d9290', roof: '#8a8780' } });
export const UFER = [wzb, shell, hotel, comb, bend, bendo, h117, ehr, koeb];
