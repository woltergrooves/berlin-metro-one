// Berlin Life — graefekiez/rows: which houses stand by hand, and what each of them looks like. Planufer, the corners of Graefestraße, Dieffenbachstraße and Böckhstraße,
// Oranienplatz and Rio-Reiser-Platz. One mark per row, four or five draw calls each.
import { Kits } from './lib.js';
import { house } from './houses.js';

const DARK = ['#2f3d36', '#4a302b', '#2e343c', '#3b332b', '#54503c', '#2b3538'];
/** Old paint: a third of the colour has gone into the rain. */
const old = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; return '#' + v.map(q => Math.round(Math.min(255, (q + (m - q) * 0.36) * 1.05)).toString(16).padStart(2, '0')).join(''); };
/** wall, trim, base, roof, balconies [first bay, step, from which floor], what sits over the windows floor by floor, more. */
const S = (wall, trim, base, bal, tops, o = {}) => ({ wall: old(wall), trim, base: old(base), roof: '#7a4636', door: '#4a3222', wood: '#ece8dc', bal, tops, frames: false, bands: false, shops: null, doors: { 0: 1 }, ...o });
const LIVE = { shops: DARK };
export const STYLE = {
  // Planufer: a row of good addresses, seen from the water
  7516: S('#d9cba6', '#f0e8d2', '#a4977a', [1, 3, 0], [2, 1, 3, 4], { doors: { 0: 6 }, erkers: { 0: [[2, 2]] } }), 7209: S('#cfd3cf', '#f2f1ea', '#8f9490', [0, 4, 0], [2, 2, 1, 4], { doors: { 0: 4 }, erkers: { 0: [[1, 2], [7, 2]] }, roof: '#4c4d52' }), 7494: S('#e0c08e', '#f3e7cb', '#ab8f62', [2, 5, 0], [3, 1, 1, 4], { doors: { 0: 5 }, solid: '#e9d2a8' }), 10667: S('#c9a08c', '#efe0cf', '#8e6e5e', [1, 5, 0], [2, 1, 1, 4], { doors: { 0: 3 }, erkers: { 0: [[5, 2]] } }),
  10672: S('#e6e0d0', '#f7f3e8', '#a49d8c', [1, 9, 0], [3, 2, 1, 4], { doors: { 0: 0 }, door: '#2c4436' }), 10713: S('#bfc6ad', '#ebe9d8', '#86907a', [0, 6, 0], [2, 1, 4, 4], { doors: { 0: 3 }, erkers: { 0: [[1, 2], [4, 2]] }, roof: '#4e4a4a' }), 10638: S('#d8b277', '#f1e2c2', '#9c7f50', [1, 4, 0], [1, 2, 1, 4], { doors: { 0: 5 }, ...LIVE, shop: (f, i) => i < 4, fl: 5 }), 10822: S('#dcd6cc', '#f5f1e8', '#928c82', [3, 9, 0], [2, 3, 1, 4], { doors: { 0: 0 }, ...LIVE, shop: (f, i) => i > 2, erkers: { 0: [[4, 2]] } }),
  10749: S('#c7b79a', '#ece3cf', '#8c7f66', [2, 3, 0], [3, 1, 1, 4], { doors: { 0: 6 }, ...LIVE, shop: (f, i) => i < 5, roof: '#4c4d52' }), 11015: S('#d79f7e', '#f2dfcc', '#96694f', [1, 9, 0], [2, 1, 1, 4], { doors: { 1: 2 } }), 11012: S('#e8dcb8', '#f6efdc', '#a89a74', [1, 3, 0], [1, 2, 3, 4], { doors: {} }), 10424: S('#b9bcc0', '#e9e9e6', '#7f8387', [1, 2, 0], [2, 1, 1, 4], { doors: { 1: 1 } }), 10938: S('#dfc79c', '#f3e9d0', '#a08c66', [2, 5, 0], [2, 1, 3, 4], { doors: { 0: 5 }, erkers: { 0: [[7, 2]] }, solid: '#ead9b4' }), 11103: S('#cdbfae', '#efe7da', '#8b8072', [1, 3, 0], [2, 1, 1, 4], { doors: { 0: 5, 1: 4 }, ...LIVE, erkers: { 0: [[7, 2]], 1: [[1, 2]] }, roof: '#4e4a4a' }),
  // Graefestraße from Böckhstraße to Dieffenbachstraße: shops all along
  10756: S('#d6c39a', '#f0e7cf', '#8f7f5e', [2, 3, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 8, 1: 1 }, erkers: { 0: [[3, 2]] } }), 10837: S('#c78f74', '#eedccb', '#86594a', [1, 3, 0], [3, 1, 1, 4], { ...LIVE, doors: { 0: 1, 2: 7 }, erkers: { 2: [[2, 2]] }, roof: '#4e4a4a' }), 11077: S('#e3d9c2', '#f6f1e4', '#9b917a', [1, 4, 0], [2, 3, 1, 4], { ...LIVE, doors: { 0: 1, 1: 1 }, erkers: { 0: [[5, 2]], 1: [[4, 2]] }, fl: 5 }), 10552: S('#aeb8a4', '#e6e6d6', '#737d6c', [2, 4, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 6, 2: 7 }, solid: '#c3cbb8', erkers: { 2: [[2, 2]] } }),
  11093: S('#dfd0a4', '#f4ecd2', '#9e9068', [1, 3, 0], [2, 3, 1, 4], { ...LIVE, doors: { 0: 6, 1: 1 }, erkers: { 1: [[4, 2]] }, roof: '#4e4a4a' }),
  11843: S('#e1c79b', '#f5ead0', '#a08758', [2, 3, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 1, 2: 6 }, erkers: { 0: [[4, 2]] }, fl: 5 }),
  // Oranienplatz: the hotel on the corner is of sandstone, wide windows between flat pillars
  9393: S('#d9cfba', '#f1ebdc', '#8d8470', [2, 4, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 7, 1: 3 } }), 9532: S('#c9b994', '#ddd0b0', '#a3946f', null, [4, 1, 1, 0], { ...LIVE, shops: ['#4d4636', '#4d4636'], doors: { 0: 5 }, wood: '#5b4a36', bands: true, roof: '#4a4c50', erkers: { 0: [[1, 2], [8, 2]], 2: [[2, 2], [6, 2]] } }), 9104: S('#c98d5e', '#efdcc2', '#85583a', [1, 2, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 1, 3: 4 }, roof: '#4e4a4a' }),
  // Rio-Reiser-Platz: the corners are cut off, so the square has eight sides
  10092: S('#c5674e', '#ead7c2', '#7a3c2e', [1, 3, 0], [2, 1, 1, 4], { ...LIVE, fl: 3, doors: { 0: 3 } }), 9738: S('#e0d2a8', '#f5edd4', '#a0926a', [1, 2, 0], [2, 1, 1, 4], { ...LIVE, doors: { 0: 0 }, roof: '#4e4a4a' }), 9996: S('#a4b1b5', '#e2e8e8', '#677377', [1, 2, 0], [2, 1, 4, 4], { ...LIVE, fl: 3, doors: { 0: 3 } }), 9964: S('#d3a279', '#f2e0c8', '#8e6746', [2, 2, 0], [1, 2, 1, 4], { ...LIVE, fl: 3, doors: { 0: 0 } }),
  10320: S('#c9b48b', '#efe5c9', '#887650', [1, 2, 0], [2, 1, 1, 4], { ...LIVE, fl: 3, doors: { 0: 4 }, roof: '#4e4a4a' }), 9817: S('#b9a58f', '#e9decf', '#786857', [1, 2, 0], [2, 1, 1, 4], { ...LIVE, fl: 3, doors: { 0: 4 }, roof: '#4c4d52' }),
};
/** name (shown when near) · middle · near · houses */
const ROWS = [
  ['Planufer', 478, 2745, 26, [7516, 7209, 7494, 10667]], ['Planufer 92', 562, 2712, 1, [10672, 10713, 10638, 10822]], ['Planufer, Kottbusser Damm', 640, 2680, 1, [10749, 11015, 11012, 10424, 10938, 11103]], ['Graefestraße', 626, 2862, 30, [10756, 10837, 11077, 10552]], ['Dieffenbachstraße', 552, 3006, 30, [11843, 11093]],
  ['Oranienplatz, Ostseite', 543, 1910, 1, [9393, 9532, 9104]], ['Rio-Reiser-Platz', 953, 2146, 30, [10092, 9738, 9996, 9964, 10320, 9817]],
];
export const HOUSES = ROWS.map(([n, x, z, near, L]) => ({ n, x, z, yaw: 0, far: n[0] === 'R' ? 600 : 900, near, make(g) { const K = new Kits(x, z); for (const id of L) house(K, id, STYLE[id]); K.into(g); } }));
