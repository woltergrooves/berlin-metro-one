// Berlin Life — kulturforum/b_embassies: along Tiergartenstraße, Stauffenbergstraße, Hildebrandstraße and Hiroshimastraße. Austria (Hans Hollein, 2001), Baden-Württemberg (Dietrich Bangert, 2000), India (Léon Wohlhage
// Wernik, 2000), South Africa (2003), Turkey (2012), Slovakia, Egypt, Greece, Estonia, the United Arab Emirates, the Friedrich-Ebert-Stiftung, Italy and Japan. Outlines and heights: official survey. Colours and fronts: from
// memory, simplified. Flags without coats of arms, no emblems. Where a flag cannot be shown without its arms there is only the flag of the EU.
import { door, fence, hoist, letters, panes, spot, work } from './b_lib.js';

const mark = (id, n, far, near, style, f) => ({ n, ...spot(id), far, near, make: g => { work(g, id, style, f); } });
const way = (q, a, b, o) => fence(q.k, q.h(...a), q.h(...b), { h: 2.1, ...o });

// Austria: a green belly of copper at the corner, a red block, a long slab of grey stone
const COP = '#93ada0', RED = '#a77865', aus = mark('aus', 'Botschaft von Österreich', 600, 34, { a: { f: 'cop', col: COP, roof: '#9db5a9', rf: 'tin', h: 20.4, cor: [0.7, 0.35, '#a5bbb0'] }, b: { f: 'wall', col: '#8d9290', roof: '#8f9896', par: 0.4 }, c: { f: 'aus', col: RED, roof: '#8f8b85', par: 0.6, cor: [0.1, 0.2, '#b98a77'] }, d: { f: 'aus', col: '#bcb9b0', roof: '#8f8b85', par: 0.5 } }, q => {
  const A = [-3029.9, 1039.6], B = [-3024.5, 1021.5]; q.at(A, B); const G = []; door(q.k, G, { x: 3, w: 4, h: 2.8, n: 3, roof: 2.4, rc: '#9db5a9' }); panes(q.gl, G); q.off(); hoist(q.g, q.t, [['at', ...q.h(-3025, 1013), 10], ['eu', ...q.h(-3023.3, 1015.6), 10]]); way(q, [-3066, 1022], [-3056, 1008.5]);
});

// Baden-Württemberg: a long block of pale stone, open to the park with tall pillars
const PAL = '#d3ccbb', bw = mark('bw', 'Landesvertretung Baden-Württemberg', 600, 34, { a: { f: 'bw', col: PAL, roof: '#94918a', cor: [0.06, 0.5, '#ddd7c8'] }, b: { f: 'bw', col: PAL, roof: '#94918a' }, g: { f: 'wall', col: '#8d9290', roof: '#7f9196', rf: 'tin' } }, q => {
  const A = [-3086.4, 1029.7], B = [-3120.3, 1016]; q.over(A, B, 7.2, 29.6, 0.3, 12.6, 'wall', '#8d9290', 0.08); q.at(A, B); for (let i = 0; i < 6; i++) q.k.box(PAL, 1.05, 12.8, 2.4, -11.3 + i * 4.5, 0, 1.6); q.k.box(PAL, 24.6, 2.4, 3, 0, 12.8, 1.5).box('#a8a294', 25, 0.3, 4.6, 0, 0, 2.2); q.gl.box('#ffe6bd', 20, 0.05, 0.3, 0, 12.7, 1); letters(q, A, B, 'BADEN-WÜRTTEMBERG', 9, 0.7, 0, 13.6, 3.1); q.off(); hoist(q.g, q.t, [['de', ...q.h(-3095, 1019.5), 10], ['bw', ...q.h(-3091.4, 1021), 10], ['eu', ...q.h(-3098.6, 1018), 10]]);
});

// India: rough red sandstone, a round court cut out of the front, a cylinder behind it
const IND = '#ab7460', ind = mark('ind', 'Botschaft von Indien', 600, 34, { a: { f: 'ind', col: IND, roof: '#a08775' }, b: { f: 'ind', col: IND, roof: '#a08775' }, c: { f: 'indw', col: IND, roof: '#8f6a58' } }, q => {
  // the front to the park is closed on both sides of the round court, with one tall slit each; the house behind the opening is glass
  for (const [A, B, l] of [[[-3155.8, 1017.7], [-3165.1, 1014], 10], [[-3139.7, 1024.2], [-3152.2, 1019.2], 13.4]]) { q.over(A, B, 0, l, 0, 16.1, 'indw', IND, 0.07); q.at(A, B, 0.07); q.gl.box('#3a2f2c', 0.8, 12.6, 0.06, l > 11 ? 2.4 : 0, 1.6, 0.01); }
  letters(q, [-3139.7, 1024.2], [-3152.2, 1019.2], 'EMBASSY OF INDIA', 5, 0.5, -1.8, 2, 0.14, { color: '#ead9c4' }); q.off(); hoist(q.g, q.t, [['in', ...q.h(-3148.5, 1014.6), 11]]); way(q, [-3166, 1009], [-3137, 1020.4], { foot: 0.6, stone: IND });
});

// South Africa: warm sandstone round a hall of glass
const SAN = '#c2ad8c', sa = mark('sa', 'Botschaft von Südafrika', 600, 34, { a: { f: 'sa', col: SAN, roof: '#9c958a', par: 0.7, cor: [0.08, 0.25, '#d0bd9e'] }, b: { f: 'wall', col: '#8d8674', roof: '#8d9a9c', rf: 'tin', cor: [0.3, 0.2, '#8d8674'] } }, q => {
  q.over([-3193.5, 1025.2], [-3205.2, 1020.5], 0.4, 12, 6.8, 15.4, 'wall', '#8d8674', 0.1); q.at([-3191.6, 1021.1], [-3204.7, 1015.9]); const G = []; door(q.k, G, { x: 0.5, w: 4.8, h: 3, n: 4, roof: 2.4, rc: '#8a5a3a', steps: 1 }); panes(q.gl, G); q.off(); hoist(q.g, q.t, [['za', ...q.h(-3197.5, 1012), 10]]); way(q, [-3209, 1011], [-3178, 1023.3]);
});

// Turkey: two wings of pale stone, between them a tall gate of bronze-coloured lattice
const TUR = '#d6cab2', tur = mark('tur', 'Botschaft der Türkei', 600, 40, { a: { f: 'tur', col: TUR, roof: '#98948b', rf: 'roof', cor: [0.25, 0.4, '#e0d6c1'] }, g: { f: 'lace', col: '#8f785c', roof: '#86888a', rf: 'tin' } }, q => {
   q.over([-3256, 1018.6], [-3266, 1016.1], 0.2, 10, 0, 17.4, 'lace', '#8f785c', 0.6); q.at([-3256, 1018.6], [-3266, 1016.1], 0.7); const G = []; door(q.k, G, { w: 4.4, h: 3.4, n: 4, roof: 2, rc: '#7d5a38', steps: 1 }); panes(q.gl, G); q.off(); hoist(q.g, q.t, [['tr', ...q.h(-3258.5, 1008), 12]]); way(q, [-3277, 1003.5], [-3226, 1021.6]);
});

const slo = mark('slo', 'Botschaft der Slowakei', 500, 30, { a: { f: 'bw', col: '#cbc6ba', roof: '#8d8a84', cor: [0.12, 0.3, '#d6d2c7'] } }, q => { q.at([-3299.8, 1076.2], [-3303.6, 1086.2]); const G = []; door(q.k, G, { w: 3, h: 2.8, n: 3, roof: 1.8, steps: 1 }); panes(q.gl, G); q.off(); hoist(q.g, q.t, [['eu', ...q.h(-3306.5, 1080), 8]]); });

// Egypt: brown-red stone, a hall of glass between two halves
const EGY = '#8e6858', egy = mark('egy', 'Botschaft von Ägypten', 600, 30, { a: { f: 'egy', col: EGY, roof: '#8d857c', cor: [0.45, 0.6, '#a5705a'] }, b: { f: 'wall', col: '#7d6a5c', roof: '#7f8f92', rf: 'tin' } }, q => { const A = [-3063.2, 1141], B = [-3055.7, 1115.6]; q.at(A, B); q.k.box('#a5705a', 5.4, 6.4, 0.9, 0, 0, 0.4); const G = []; q.off(); q.at(A, B, 0.85); door(q.k, G, { w: 3, h: 3.6, n: 2, roof: 0, steps: 2 }); panes(q.gl, G); q.off(); hoist(q.g, q.t, [['eg', ...q.h(-3052.5, 1120), 10]]); way(q, [-3057, 1144.5], [-3049, 1117.6]); });

// Greece and Estonia: two old houses that share a corner, with a new part at Hiroshimastraße
const gre = mark('gre', 'Botschaft von Griechenland', 600, 30, { a: { f: 'bw', col: '#d2c8b0', roof: '#918e87', par: 0.7, cor: [0.1, 0.25, '#ddd5c2'] }, b: { f: 'pal', col: '#d5c49c', roof: '#6d5f58', cor: [0.6, 0.6, '#e3d6b4'], base: [4.2, 'rust', '#c3b38c'] }, d: { f: 'pal', col: '#d5c49c', roof: '#8a867d' } }, q => { hoist(q.g, q.t, [['gr', ...q.h(-3401, 1123), 10], ['eu', ...q.h(-3402.3, 1126.6), 10]]); way(q, [-3403.5, 1121], [-3396, 1104]); });
const est = mark('est', 'Botschaft von Estland', 600, 28, { a: { f: 'pal', col: '#e0d5ba', roof: '#7b5145', cor: [0.45, 0.45, '#ece3cc'], base: [3.6, 'rust', '#cfc4a8'] }, b: { f: 'pal', col: '#e0d5ba', roof: '#7b5145' } }, q => { q.at([-3352.4, 1149.2], [-3346.1, 1131.8]); q.k.box('#ece3cc', 2.4, 3.6, 0.3, 3, 0, 0.1).box('#4a3526', 1.5, 2.8, 0.1, 3, 0.35, 0.26).box('#b5aa92', 2.6, 0.34, 1.1, 3, 0, 0.5); q.off(); hoist(q.g, q.t, [['ee', ...q.h(-3344, 1141.5), 9]]); way(q, [-3347.5, 1155], [-3340.5, 1134]); });

const fes = mark('fes', 'Friedrich-Ebert-Stiftung', 600, 30, { a: { f: 'fes', col: '#cfcbc0', roof: '#918f89', par: 0.6, cor: [0.1, 0.25, '#dcd8cd'], sunk: 0.3 }, b: { f: 'fes', col: '#b9b8b2', roof: '#8a8984', par: 0.4 }, c: { f: 'wall', col: '#8d9290', roof: '#8ea0a4', rf: 'tin' }, d: { f: 'fes', col: '#cfcbc0', roof: '#918f89' } }, q => { const A = [-3402.2, 1147.4], B = [-3418.2, 1193.2]; q.at(A, B); const G = []; door(q.k, G, { x: -9, w: 5, h: 2.9, n: 4, roof: 2.6 }); panes(q.gl, G); });

// United Arab Emirates: a palace of pale stone with pointed gates and two small domes
const UAE = '#d9c59c', uae = mark('uae', 'Botschaft der Vereinigten Arabischen Emirate', 600, 34, { a: { f: 'uae', col: UAE, roof: '#a59a82', par: 1.1, cor: [0.3, 0.5, '#e4d4b1'], sunk: 0.9, base: [4.6, 'rust', '#c9b58b'] }, b: { f: 'uae', col: UAE, roof: '#a59a82', par: 0.5 } }, q => {
  const A = [-3441.1, 1176.8], B = [-3428.5, 1140.7]; q.at(A, B); q.k.box('#e4d4b1', 9, 15.4, 3.2, 0, 0, 5).prism('#4d3b28', [[-2.6, 0], [2.6, 0], [2.6, 7], [1.9, 9], [0, 11], [-1.9, 9], [-2.6, 7]], 0.1, 0, 0.3, 6.62).box('#c9b58b', 10, 0.5, 4, 0, 15.4, 5); for (const s of [-1, 1]) q.k.cyl(UAE, 2.6, 2.6, 2.2, s * 12, 16.6, -4, 20).dome('#cdb27c', 2.5, 3, s * 12, 18.8, -4, { n: 20 }).cyl('#cdb27c', 0.06, 0.03, 1.3, s * 12, 21.7, -4, 6); q.off(); hoist(q.g, q.t, [['ae', ...q.h(-3424.5, 1150), 11]]); way(q, [-3433.5, 1176], [-3420.5, 1139], { h: 2.3 });
});
// Italy and Japan: both built around 1940, ruins for decades, open again as embassies. Italy: rose plaster over a foot of travertine and a porch of columns. Japan: grey stone, very quiet.
const TRV = '#d3c8b0', it = o => ({ f: 'pal', col: '#bb8f7f', roof: '#84786c', rf: 'tin', base: [5.6, 'rust', '#c2b69c'], cor: [0.6, 0.7, TRV], ...o }), ita = mark('ita', 'Botschaft von Italien', 700, 46, { a: it(), b: it({ cor: null }), p: { f: 'pal', col: '#bb8f7f', roof: '#a59b88', cor: [0.3, 0.5, TRV], base: [5, 'rust', '#c2b69c'] } }, q => {
  const A = [-3315.2, 1011.4], B = [-3335.4, 1004.5]; q.at(A, B); q.k.box(TRV, 13.6, 0.6, 5.8, 0, 5.7, 2.6); for (let i = 0; i < 6; i++) { const x = -5.75 + i * 2.3; q.k.box(TRV, 1.3, 0.4, 1.3, x, 6.3, 4.5).cyl(TRV, 0.52, 0.44, 10.2, x, 6.7, 4.5, 12).box(TRV, 1.2, 0.45, 1.2, x, 16.9, 4.5); } q.k.box(TRV, 13.8, 1.8, 5.8, 0, 17.35, 2.6).box(TRV, 14.6, 0.4, 6.4, 0, 19.15, 2.7); for (const x of [-3.5, 0, 3.5]) q.k.box('#3a2c22', 1.9, 3.6, 0.1, x, 0.5, 5.12); q.k.box('#a99e88', 15, 0.25, 2.2, 0, 0, 6).box('#a99e88', 14, 0.5, 1.4, 0, 0, 5.6);
  q.off(); hoist(q.g, q.t, [['it', ...q.h(-3311, 1001.5), 12], ['eu', ...q.h(-3308.4, 1002.4), 12]]); way(q, [-3356, 996], [-3300, 1015]);
});
const jp = o => ({ f: 'bw', col: '#cbc4b2', roof: '#8d8a82', cor: [0.3, 0.5, '#d8d2c2'], base: [1.1, 'plain', '#aea797'], ...o }), jap = mark('jap', 'Botschaft von Japan', 700, 46, { a: jp(), h: jp({ rf: 'tin', cor: [0.7, 0.7, '#d8d2c2'] }), l: { f: 'wall', col: '#aea797', roof: '#8d8a82' } }, q => {
  const A = [-3447.9, 1013.5], B = [-3472.6, 1005.3], T = '#d8d2c2'; q.at(A, B); q.k.box(T, 9.4, 9.6, 1.2, 0, 0, 0.5).box('#3a322a', 3.6, 5.4, 0.12, 0, 0.7, 1.12).box(T, 10.2, 0.7, 2.6, 0, 9.6, 1).box('#aea797', 6.4, 0.35, 2.6, 0, 0, 2).box('#aea797', 5.4, 0.7, 1.7, 0, 0, 1.6); for (const s of [-1, 1]) q.k.box('#beb7a5', 1.1, 9.6, 0.7, s * 3.4, 0, 1.3);
  q.off(); hoist(q.g, q.t, [['jp', ...q.h(-3452, 1003.5), 12]]); way(q, [-3476, 998.5], [-3435, 1012]);
});
export const EMBASSIES = [aus, bw, ind, sa, tur, slo, egy, gre, est, fes, uae, ita, jap];
