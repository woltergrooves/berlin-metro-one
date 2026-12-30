// Berlin Life — frankfurter/lib: the fronts that only this street has, and the houses as the common builder sees them. The survey calls a front that stands behind its own row of shops a yard wall: OPEN gives those walls their front back. A crooked piece before number 98 goes.
import { street } from '../street.js';
import * as DATA from './data.js';

const T = { look: 'ashlar', frame: '#e9e5d9', glass: '#2c363c' };
const STYLES = {
  // Block G of the Stalinallee, 1952 to 1956: tiles in a grid, narrow windows in the flat bays, small ones under the cornice, arcades
  tile: { ...T, bay: 3.4, st: 3.45, w: [1.35, 1.8, 0.9, 2], d: 0.28, look: 'panel', trim: 1 }, trip: { ...T, bay: 1.15, st: 3.45, w: [0.66, 1.8, 0.85, 1], d: 0.22, look: 'plaster' }, attic: { ...T, bay: 3.4, st: 3, w: [1.2, 1.2, 0.8, 2], d: 0.22, look: 'panel' }, pass: { bay: 4.8, st: 5.4, w: [3.6, 4.5, 0.05, 3], d: 2.4, shop: 1, lit: 0.9, look: 'ashlar', frame: '#4b4034' },
  // smooth old fronts with close axes, wide panes on the first floor (as in Oranienstraße)
  eng: { bay: 2.35, st: 3.6, w: [1.12, 2, 0.8, 2], d: 0.2, look: 'plaster', trim: 0.4, bar: 0.68, frame: '#e9e6dc', glass: '#2a2d2c', lit: 0.4, shine: 0.12 }, kontor: { bay: 3.3, st: 4.3, w: [2.5, 2.7, 0.9, 3], d: 0.35, look: 'plaster', bar: 0.68, frame: '#eceae2', glass: '#2a2e2f', shine: 0.15, lit: 0.4 },
  // slabs of the 1980s: one window a panel, open loggias one above the other, the brown storey in the roof
  wbs: { bay: 2.95, st: 2.85, w: [1.42, 1.42, 0.95, 2], d: 0.14, look: 'panel', frame: '#f1f0ea', glass: '#2b343a', lit: 0.42 }, wbsl: { bay: 3, st: 2.85, w: [2.25, 1.62, 1.02, 2], d: 1.15, look: 'plaster', frame: '#d9dad4', glass: '#39433f', lit: 0.45 }, dach: { bay: 2.95, st: 2.85, w: [1.2, 1.25, 0.95, 1], d: 0.12, look: 'tile', frame: '#e8e6df', glass: '#2b343a', lit: 0.4 },
  // office blocks of the 1990s: grey stone with square panes, bays of glass · hotel · the black front of 98 · Ring-Center
  plaza: { bay: 3.05, st: 3.4, w: [2.15, 1.55, 1, 2], d: 0.2, look: 'panel', frame: '#d6d8d4', glass: '#2b363b', lit: 0.45 }, erker: { bay: 1.2, st: 3.5, w: [1.1, 2.75, 0.55, 1], d: 0.08, look: 'plaster', frame: '#87949a', glass: '#3a4850', lit: 0.5, shine: 0.45 }, hotel: { bay: 3.05, st: 3.35, w: [1.25, 1.5, 0.95, 1], d: 0.2, look: 'panel', frame: '#e6e6e0', glass: '#2b343a', lit: 0.45 }, noir: { bay: 4, st: 4.1, w: [2.75, 2.1, 1, 2], d: 0.16, look: 'plaster', trim: 1, frame: '#f4f4f0', glass: '#27323a', lit: 0.5 }, paar: { bay: 3.4, st: 2.85, w: [2.2, 1.45, 0.85, 2], d: 0.18, look: 'plaster', trim: 0.4, frame: '#f1f0ea', glass: '#2b343a', lit: 0.42 },
  center: { bay: 4.2, st: 4.4, w: [3.5, 3, 0.75, 3], d: 0.35, look: 'panel', frame: '#8e9796', glass: '#32454b', lit: 0.6, shine: 0.45 }, laden: { bay: 4.2, st: 4.1, w: [3.5, 3, 0.45, 2], d: 0.35, shop: 1, lit: 0.95, bar: 0.8, look: 'brick', frame: '#2d2b28' },
};
const OPEN = { f2: (y0, y1, n) => y0 > 9, f18: (y0, y1, n) => n[1] < -0.6, f20: (y0, y1, n) => n[1] < -0.6, f26: (y0, y1, n) => n[1] < -0.6, f98: (y0, y1, n) => n[1] < -0.6, fx_6: (y0, y1, n) => n[0] < -0.6, f87: (y0, y1, n, l) => n[1] > 0.6 && l > 7 && y1 > 24, f37: (y0, y1, n, l) => n[1] > 0.6 && l > 4, f111: (y0, y1, n) => y0 > 17 && y1 < 26 && n[1] > -0.6 };
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', raw = street(DATA, { styles: STYLES });
/** The houses packed again, with the mark "yard" taken off the walls that OPEN names. */
function open() {
  const out = [], AT = {}, w = n => { n = n < 0 ? -n * 2 - 1 : n * 2; while (n > 127) { out.push(n & 127 | 128); n = Math.floor(n / 128); } out.push(n); }, D = v => Math.round(v * 10);
  for (const id of Object.keys(DATA.AT)) { const H = raw.unpack(id), W = []; let X = 0, Z = 0, Y = 0; AT[id] = [DATA.AT[id][0], out.length]; const pt = (x, z) => { w(D(x) - X); w(D(z) - Z); X = D(x); Z = D(z); }, poly = L => { w(L.length); for (const V of L) { w(V.length); for (const [x, y, z] of V) { pt(x, z); w(D(y) - Y); Y = D(y); } } };
    for (const [y0, y1, f, L] of H.W) if (!f || !OPEN[id]) W.push([y0, y1, f, L]); else for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; W.push([y0, y1, OPEN[id](y0, y1, [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], l) ? 0 : f, [a, b]]); }
    w(W.length); for (const [y0, y1, f, L] of W) { w(D(y0)); w(D(y1)); w(f); w(L.length); for (const [x, z] of L) pt(x, z); }
    w(H.F.length); for (const [h, R] of H.F) { w(D(h)); w(R.length); for (const r of R) { w(r.length); for (const [x, z] of r) pt(x, z); } } const keep = V => id !== 'f98' || V.some(q => q[1] > 9); poly(H.S.filter(keep)); poly(H.G.filter(keep)); }
  let o = ''; for (let i = 0; i < out.length; i += 3) { const v = out[i] << 16 | (out[i + 1] || 0) << 8 | (out[i + 2] || 0); o += B[v >> 18] + B[v >> 12 & 63] + B[v >> 6 & 63] + B[v & 63]; } return { ...DATA, AT, PACK: o };
}
export const ST = street(open(), { styles: STYLES });
