// Berlin Life — schoenhauser/lib: the houses as the common builder sees them. The survey has a slab of 12 by 4 metres and 44 metres high behind the tower of the Segenskirche (extras.js builds the real one): it ends at the roof of the church.
import { street } from '../street.js';
import * as DATA from './data.js';

const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', raw = street(DATA, { styles: {} }), TOP = 40, ROOF = 17.5, CUT = 's161', D = v => Math.round(v * 10);
/** The houses packed again (format: data.js), the slab cut off. */
export function cut() {
  const out = [], AT = {}, w = n => { n = n < 0 ? -n * 2 - 1 : n * 2; while (n > 127) { out.push(n & 127 | 128); n = Math.floor(n / 128); } out.push(n); };
  for (const id of Object.keys(DATA.AT)) {
    const H = raw.unpack(id); let X = 0, Z = 0, Y = 0; AT[id] = [DATA.AT[id][0], out.length];
    const pt = (x, z) => { w(D(x) - X); w(D(z) - Z); X = D(x); Z = D(z); }, poly = L => { w(L.length); for (const V of L) { w(V.length); for (const [x, y, z] of V) { pt(x, z); w(D(y) - Y); Y = D(y); } } };
    const c = id === CUT, W = c ? H.W.filter(q => q[1] < TOP || q[0] < 2).map(([a, b, f, L]) => [a, b < TOP ? b : ROOF, f, L]) : H.W, keep = V => !c || V.every(q => q[1] < TOP);
    w(W.length); for (const [y0, y1, f, L] of W) { w(D(y0)); w(D(y1)); w(f); w(L.length); for (const [x, z] of L) pt(x, z); }
    w(H.F.length); for (const [h, R] of H.F) { w(D(h)); w(R.length); for (const r of R) { w(r.length); for (const [x, z] of r) pt(x, z); } } poly(H.S.filter(keep)); poly(H.G.filter(keep));
  }
  let o = ''; for (let i = 0; i < out.length; i += 3) { const v = out[i] << 16 | (out[i + 1] || 0) << 8 | (out[i + 2] || 0); o += B[v >> 18] + B[v >> 12 & 63] + B[v >> 6 & 63] + B[v & 63]; }
  return { ...DATA, AT, PACK: o };
}
