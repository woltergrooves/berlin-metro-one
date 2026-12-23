// Berlin Life — kulturforum/b_museums: the museums west of Matthäikirchplatz. Kunstgewerbemuseum (Rolf Gutbrod, 1985), the common entrance hall, Gemäldegalerie (Hilmer & Sattler, 1998) with the old Villa Parey
// at Sigismundstraße, Kunstbibliothek and Kupferstichkabinett, the two houses at Stauffenbergstraße in front of the gallery, Musikinstrumenten-Museum (Hans Scharoun and Edgar Wisniewski, 1984).
// Outlines and heights: official survey. Colours and the rhythm of the fronts: from memory, without photos.
import { door, fence, hoist, letters, panes, spot, work } from './b_lib.js';
import { PI, inside, rnd } from './lib.js';

const GRA = '#a38d7e', CON = '#b9b6ad', mark = (id, n, far, near, style, f) => ({ n, ...spot(id), far, near, make: g => { work(g, id, style, f); } });

const kgm = mark('kgm', 'Kunstgewerbemuseum', 1000, 56, { a: { f: 'kgm', col: '#7d4038', roof: GRA, par: 1.2, pc: CON, cor: [0.08, 1.2, CON], sunk: 0.8 }, b: { f: 'plain', col: CON, roof: CON } }, q => {
  // long windows only here and there: the rest of the house is closed, because of the light
  for (const [A, B, u0, u1, y0, y1] of [[[-2763.7, 1015.1], [-2756.4, 996.5], 3, 17, 5.25, 10.5], [[-2786.4, 1053.3], [-2781.8, 1041], 1.5, 11.5, 5.25, 10.5], [[-2777.8, 1030.2], [-2773.1, 1018.1], 2, 11, 10.5, 15.75], [[-2793.7, 981.5], [-2821.2, 970.8], 6, 24, 10.5, 15.75], [[-2845.4, 1029.2], [-2821.7, 1038.5], 4, 20, 10.5, 15.75], [[-2764.8, 984.2], [-2779.8, 978.4], 2, 14, 5.25, 10.5]]) q.over(A, B, u0, u1, y0, y1, 'kgmw', '#7d4038', 0.05);
  // the entrance on the side of the square: glass between two walls of concrete, a heavy slab above, wide steps
  const A = [-2821.8, 1038.8], B = [-2808.4, 1044]; q.at(A, B); const G = []; door(q.k, G, { x: 1, w: 8.4, h: 3, n: 6, roof: 0, steps: 3, stone: '#9c978d' }); panes(q.gl, G); q.k.box(CON, 12.6, 1.5, 4.4, 1, 3.7, 2.2).box(CON, 0.7, 3.7, 4.2, -5, 0, 2.1).box(CON, 0.7, 3.7, 4.2, 7, 0, 2.1); letters(q, A, B, 'KUNSTGEWERBEMUSEUM', 10.4, 0.8, 1, 4.05, 4.46);
  // light towers of concrete at the edges, a planted courtyard
  q.off(); for (const [x, z, w, d, h] of [[-2840.5, 1000.5, 6, 6.5, 24.5], [-2785.5, 976, 5, 6.5, 24], [-2787, 1056, 6.5, 5.5, 23.5], [-2839, 1019, 6, 4, 23]]) q.k.box('#cfccc3', w, h, d, x - q.m.x, 0, z - q.m.z, -0.37); for (const [x, z] of [[-2803, 1009], [-2800, 1015], [-2805, 1017], [-2799, 1021]]) q.k.cyl('#5b4a3a', 0.14, 0.1, 5, x - q.m.x, 0, z - q.m.z, 6).ball('#5d7a3c', 2.4, x - q.m.x, 6.4, z - q.m.z, 7);
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const x = -2815 + i * 11 + s * 3 - q.m.x, z = (s ? 1036 : 983) + i * 4.2 - q.m.z; if (s && i > 1) continue; q.k.box(CON, 6.4, 0.9, 3, x, 20.2, z, -0.37); q.gl.box('#6f858c', 6, 0.3, 2.6, x, 21.1, z, -0.37); }
});

const STONE = '#d3cfc5', hall = mark('hall', 'Museen am Kulturforum', 800, 40, { a: { f: 'big', col: STONE, roof: GRA, par: 0.9, cor: [0.12, 0.35, '#e0ddd4'], sunk: 0.6 }, b: { f: 'big', col: '#c2beb4', roof: GRA, par: 0.5 }, c: { f: 'wall', col: '#8d9290', roof: '#8e9699', par: 0.5 }, d: { f: 'tin', col: '#8b9294', roof: '#7f8688' } }, q => {
  const A = [-2881.4, 1100.6], B = [-2878.3, 1083]; q.at(A, B); const G = []; door(q.k, G, { x: 3.2, w: 7.6, h: 3.2, n: 5, roof: 0 }); panes(q.gl, G); q.k.box('#9b968b', 12, 0.55, 5.4, 2.6, 3.9, 2.7); for (const x of [-2.6, 7.8]) q.k.cyl('#9b968b', 0.28, 0.28, 3.9, x, 0, 4.7, 12);
  letters(q, A, B, 'GEMÄLDEGALERIE · KUPFERSTICHKABINETT', 11, 0.42, 2.6, 3.97, 5.46);
  for (const [a, b, u0, u1] of [[[-2888.3, 1124.5], [-2881.6, 1102.1], 2, 20], [[-2896.3, 1048.5], [-2907.7, 1086.6], 3, 18], [[-2936.2, 1071.3], [-2941.2, 1095.2], 2, 22], [[-2941.2, 1095.2], [-2918.4, 1100], 2, 21], [[-2872.3, 1064.3], [-2865.4, 1052.9], 1.5, 12]]) q.over(a, b, u0, u1, 6.4, 13.6, 'off', STONE, 0.05);
});

// Gemäldegalerie: calm walls with flat pilasters over a dark foot, daylight comes in through the roof
const TER = '#c8a77f', gg = mark('gg', 'Gemäldegalerie', 800, 60, { a: { f: 'gg', col: TER, roof: '#8f9391', rf: 'tin', base: [3.1, 'rust', '#938c7f'], cor: [0.5, 0.65, '#b99b76'], par: 0.9 }, p: { f: 'villa', col: '#c4b08a', roof: '#5b5c5c', rf: 'tin', base: [3.2, 'rust', '#b8a581'], cor: [0.4, 0.5, '#d2c19c'] }, q: { f: 'villa', col: '#c4b08a', roof: '#5b5c5c', cor: [0.25, 0.35, '#d2c19c'] } }, q => {
  // lanterns of glass over the rooms, in rows as the rooms lie
  const P = [[-3014, 1093], [-2920, 1122], [-2932, 1150], [-2946, 1183], [-3035, 1157]].map(p => q.h(...p)), a = 0.293, c = Math.cos(a), s = Math.sin(a); for (let i = -9; i < 10; i++) for (let j = -7; j < 8; j++) { const u = i * 7.4, v = j * 7, x = u * c - v * s - 12, z = u * s + v * c - 6; if (!inside(P, x, z) || Math.abs(j) === 1 && i % 3 === 0) continue; q.k.box('#a5a8a4', 5.2, 0.7, 5, x, 17.6, z, -a); q.gl.gable('#8fa3a8', 4.9, 1.5, 4.7, x, 18.3, z, -a); }
  // Villa Parey: door and bay to the street, the holes of the war left as they were
  const A = [-2940, 1189.9], B = [-2928.5, 1193.5]; q.at(A, B); q.k.box('#d2c19c', 2.5, 4.1, 0.35, -4, 0, 0.12).box('#3d2d22', 1.6, 3.2, 0.12, -4, 0.35, 0.34).box('#d2c19c', 3, 0.35, 0.7, -4, 4.1, 0.3).box('#a99a7c', 2.8, 0.17, 1.3, -4, 0, 0.7).box('#a99a7c', 2.4, 0.34, 0.7, -4, 0, 0.45);
  for (let i = 0; i < 70; i++) { const x = rnd(i, 1) * 11.4 - 5.7, y = 0.9 + rnd(i, 2) ** 1.5 * 8, r = 0.05 + rnd(i, 3) * 0.13; q.k.box('#8d7f64', r * 1.3, r, 0.02, x, y, 0.006); }
  // steps and a door for the staff at Stauffenbergstraße, a low wall along Sigismundstraße
  const W = [-3018.5, 1089.3], X = [-3039.8, 1160]; q.at(W, X); q.k.box('#7f796e', 3.4, 3, 0.2, 22, 0, 0.08).box('#33393a', 2.6, 2.6, 0.1, 22, 0, 0.2);
});

const gont = mark('gont', 'Altbauten Stauffenbergstraße', 600, 0.1, { a: { f: 'pal', col: '#d8ccaf', roof: '#6a6460', rf: 'tin', base: [3.3, 'rust', '#c4b898'], cor: [0.45, 0.5, '#e4dac2'] }, b: { f: 'wing', col: '#cdc3ab', roof: '#85817a', par: 0.7, cor: [0.2, 0.3, '#d8cfb9'] }, c: { f: 'wing', col: '#c8bda3', roof: '#7d5648', cor: [0.35, 0.45, '#d8cfb9'], base: [4.2, 'rust', '#b3a88f'] } }, q => {
  const A = [-3000, 1027], B = [-3003.6, 1039]; q.at(A, B); q.k.box('#e4dac2', 2.7, 3.8, 0.3, 0, 0.3, 0.1).box('#4a3526', 1.7, 3, 0.1, 0, 0.45, 0.26).box('#e4dac2', 3.2, 0.3, 0.9, 0, 4.1, 0.4).box('#aba08a', 3, 0.15, 1.5, 0, 0, 0.8).box('#aba08a', 2.6, 0.3, 1, 0, 0, 0.6); q.off(); fence(q.k, q.h(-3004.5, 1026.5), q.h(-3000.6, 1025.4), { h: 1.7 }); fence(q.k, q.h(-3000.6, 1025.4), q.h(-2976, 1032.6), { h: 1.7 });
});

const BRI = '#cfcbc1', kk = mark('kk', 'Kunstbibliothek', 900, 34, { a: { f: 'kk', col: BRI, roof: GRA, base: [4.1, 'big', '#bab3a5'], par: 0.7, pc: '#dedbd2', cor: [0.1, 0.3, '#dedbd2'], sunk: 0.4 }, b: { f: 'big', col: BRI, roof: GRA, base: [4.1, 'big', '#bab3a5'], par: 0.5, pc: '#dedbd2' } }, q => {
  const A = [-2829.1, 1160], B = [-2825.6, 1136.7]; q.at(A, B); const G = []; door(q.k, G, { x: 5, w: 5, h: 3, n: 4, roof: 2.6, steps: 1 }); panes(q.gl, G); letters(q, A, B, 'KUNSTBIBLIOTHEK', 7.2, 0.7, -4.6, 4.5); q.over([-2830.2, 1195.2], [-2821.3, 1165.2], 4, 27, 7.2, 11.4, 'kk', BRI, 0.05);
});
const cafe = mark('cafe', 'Pavillon', 400, 0.1, { a: { f: 'big', col: '#c9c6bd', roof: '#e6e4dd', par: 0.3 } }, q => { q.over([-2805, 1097], [-2798.1, 1079.2], 1.5, 17, 0.2, 3.7, 'wall', '#8d9290', 0.05); });

// Musikinstrumenten-Museum and the institute behind it: pale walls, saw-tooth roofs with the glass to the north
const PALE = '#c9c5ba', sim = mark('sim', 'Musikinstrumenten-Museum', 900, 44, { a: { f: 'sim', col: PALE, roof: GRA, par: 0.7, cor: [0.1, 0.3, '#b3b5b0'], sunk: 0.4 }, b: { f: 'sim', col: '#c4c0b5', roof: GRA, par: 0.8, sunk: 0.4 }, c: { f: 'simr', col: '#a2a7a6', roof: '#8f9595' } }, q => {
  for (let i = 0; i < 10; i++) { const f = i / 9, w = 13 + f * 8, x = -2563 - f * 8 - q.m.x, z = 906 + f * 49 - q.m.z; q.k.prism('#d2ccbd', [[-2.5, 0], [2.4, 0], [2.4, 2]], w, x - w / 2, 14.5, z, PI / 2 - 0.1); }
  for (const [x, z, n, y] of [[-2570, 1009, 14, 14.8], [-2551, 958, 11, 16.4]]) for (let i = 0; i < n; i++) q.k.cyl('#e9e8e2', 0.8, 0.7, 0.55, x + (i % 5) * 2.2 + (i / 5 | 0) * 0.6 - q.m.x, y, z + (i / 5 | 0) * 2.3 - q.m.z, 10);
  const B = [-2535.2, 936.3]; q.at([-2534.7, 946.7], B); const G = []; door(q.k, G, { x: 0, w: 6, h: 2.9, n: 4, roof: 3, rc: '#a2a7a6', steps: 1 }); panes(q.gl, G); letters(q, [-2534.7, 946.7], B, 'MUSIKINSTRUMENTEN-MUSEUM', 8.4, 0.55, 0, 3.95, 0.2); q.off(); hoist(q.g, q.t, [['de', ...q.h(-2527.5, 936), 9]]);
});
export const MUSEUMS = [kgm, hall, gg, gont, kk, cafe, sim];
