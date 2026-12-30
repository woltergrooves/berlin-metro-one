// Berlin Life — MapLines: the U-Bahn, S-Bahn and tram lines on the map (CityMap.js), like on a network plan (22 Dec 2026).
// Lines that share a track run side by side in their own colours; every line carries its number. Worked out once from the timetable lines
// (CityRail.js): points every 40 m, and for each point which lines are next to it. The first of them (the leader) gives the direction, so nothing crosses.
export const COL = { U1: '#55a822', U2: '#da421e', U3: '#16683d', U4: '#f0d722', U5: '#7e5330', U6: '#8c6dab', U7: '#528dba', U8: '#224f86', U9: '#f3791d', S1: '#da6ba2', S15: '#da6ba2', S2: '#007734', S25: '#007734', S26: '#007734', S3: '#0066ad', S41: '#ad5937', S42: '#cb6418', S45: '#cd9c53', S46: '#cd9c53', S47: '#cd9c53', S5: '#eb7405', S7: '#816da6', S75: '#816da6', S8: '#66aa22', S85: '#66aa22', S9: '#992746' };
const STEP = 40, NEAR = 42, sortRef = (a, b) => a.localeCompare(b, 'en', { numeric: true });

export const short = n => n.replace(/^(S\+U|U\+S|S|U) /, '').replace(/^Berlin, /, '').replace(/ \((TF|b Berlin|bei Berlin|Berlin,?)\)$/, '');
/** The trip you are on (23 Dec 2026): the line on its own, from the first stop of this train, tram or bus to the last, drawn over all the others.
 *  l and P come from Timetable.js; without a pattern it is the whole line. What lies behind you is pale, what is still to come is bright. */
export class MapTrip {
  constructor(l, P = null) {
    const idx = P?.idx || l.stops.map((_, i) => i), a = l.stops[idx[0]][0], b = l.stops[idx.at(-1)][0], T = l.k === 't' || l.k === 'b'; this.l = l; this.ref = l.ref; this.k = l.k; this.a = a; this.b = b;
    this.col = l.k === 't' ? '#c8102e' : l.k === 'b' ? '#8a4a86' : COL[l.ref] || l.colour || '#17803f'; this.wide = T ? 1.25 : 1.6;
    this.p = [this.at(a), ...l.p.map((p, i) => [p[0], p[1], l.s[i]]).filter(p => p[2] > a && p[2] < b), this.at(b)]; this.stops = idx.map(i => { const [x, z, s] = this.at(l.stops[i][0]); return { x, z, s, n: short(l.stops[i][1]) }; });
    this.box = this.p.reduce((q, p) => [Math.min(q[0], p[0]), Math.min(q[1], p[1]), Math.max(q[2], p[0]), Math.max(q[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
  }
  at(s) { const { s: S, p } = this.l; let i = 0, j = S.length - 1; while (i < j - 1) { const m = (i + j) >> 1; if (S[m] <= s) i = m; else j = m; } const a = p[i], b = p[j] || a, f = Math.max(0, Math.min(1, (s - S[i]) / (S[j] - S[i] || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, s]; }
  /** Number of the stop you come to next, or where you stand now. */
  next(s) { const i = this.stops.findIndex(q => q.s > s - 25); return i < 0 ? this.stops.length - 1 : i; }
  /** g has the map transform (metres), px = pixels per metre, w = usual width of a line in pixels, s = how far along the line you are. */
  draw(g, px, w, s) {
    s = Math.max(this.a, Math.min(this.b, s)); const me = this.at(s), W = w * this.wide, run = (L, extra, col) => { if (L.length < 2) return; g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = (W + extra) / px; g.strokeStyle = col; g.stroke(); }, was = [...this.p.filter(p => p[2] < s), me], will = [me, ...this.p.filter(p => p[2] > s)]; g.lineJoin = g.lineCap = 'round';
    run(was, w * 0.7, '#fff'); g.globalAlpha = 0.45; run(was, 0, this.col); g.globalAlpha = 1; run(will, w * 1.5, '#16191d'); run(will, w * 1.0, '#fff'); run(will, 0, this.col);
  }
  /** The stops as dots; to(x, z) → screen point, r = size in pixels. The next one and the last one are bigger. */
  dots(g, to, r, s, seen = () => true) {
    const n = this.next(s), last = this.stops.length - 1; this.stops.forEach((q, i) => { if (!seen(q.x, q.z)) return; const [x, y] = to(q.x, q.z), big = i === n || i === last, R = r * (big ? 1.45 : 1); g.globalAlpha = i < n ? 0.6 : 1; g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = i === last && i !== n ? this.col : '#fff'; g.strokeStyle = i === last && i !== n ? '#fff' : i < n ? this.col : '#16191d'; g.lineWidth = R * 0.5; g.stroke(); g.fill(); }); g.globalAlpha = 1;
  }
}

export class MapLines {
  constructor(lines) {
    const pick = new Map(); for (const l of lines) if (l.k !== 'b') { const id = l.k + l.ref, o = pick.get(id); if (!o || l.L > o.L) pick.set(id, l); }
    this.all = [...pick.values()].sort((a, b) => (a.k === b.k ? sortRef(a.ref, b.ref) : a.k === 'u' ? -1 : b.k === 'u' ? 1 : a.k === 'l' ? -1 : b.k === 'l' ? 1 : a.k === 'r' ? -1 : 1)).map(l => { const x = [], z = [], n = Math.max(2, Math.round(l.L / STEP) + 1); let i = 0; for (let k = 0; k < n; k++) { const s = Math.min(l.L, k * l.L / (n - 1)); while (i < l.s.length - 2 && l.s[i + 1] < s) i++; const f = Math.min(1, Math.max(0, (s - l.s[i]) / (l.s[i + 1] - l.s[i] || 1))), a = l.p[i], b = l.p[i + 1]; x.push(a[0] + (b[0] - a[0]) * f); z.push(a[1] + (b[1] - a[1]) * f); } return { k: l.k, ref: l.ref, to: l.to, col: l.k === 't' ? '#c8102e' : COL[l.ref] || l.colour || '#17803f', x, z, n, box: l.box }; });
    for (const kind of ['u', 'l', 't']) this.bundle(this.all.filter(l => l.k === kind || kind === 'l' && l.k === 'r'));
  }
  /** Bus lines only when you ask for them: there are a hundred. */
  buses(lines) { if (this.b) return; this.b = true; const t = new MapLines(lines.map(l => (l.k === 'b' ? { ...l, k: 't' } : null)).filter(Boolean)); for (const l of t.all) { l.k = 'b'; l.col = '#8a4a86'; this.all.push(l); } }
  bundle(L) {
    const G = new Map(), C = 60, key = (a, b) => a * 100003 + b; L.forEach((l, i) => { for (let k = 0; k < l.n; k++) { const q = key(Math.floor(l.x[k] / C), Math.floor(l.z[k] / C)); let c = G.get(q); if (!c) G.set(q, c = []); c.push(i, k); } });
    const dir = (l, k) => { const a = Math.max(0, k - 2), b = Math.min(l.n - 1, k + 2), dx = l.x[b] - l.x[a], dz = l.z[b] - l.z[a], d = Math.hypot(dx, dz) || 1; return [dx / d, dz / d]; };
    L.forEach((l, i) => {
      const ox = new Float32Array(l.n), oz = new Float32Array(l.n); l.with = new Array(l.n);
      for (let k = 0; k < l.n; k++) {
        const x = l.x[k], z = l.z[k], [dx, dz] = dir(l, k), best = new Map([[i, [0, k]]]), a = Math.floor(x / C), b = Math.floor(z / C); for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const c = G.get(key(a + p, b + q)); if (c) for (let j = 0; j < c.length; j += 2) { const o = c[j]; if (o === i) continue; const m = c[j + 1], d = Math.hypot(L[o].x[m] - x, L[o].z[m] - z); if (d > NEAR || best.has(o) && best.get(o)[0] <= d) continue; const e = dir(L[o], m); if (Math.abs(e[0] * dx + e[1] * dz) < 0.86) continue; best.set(o, [d, m]); } }
        const ids = [...best.keys()].sort((p, q) => p - q), lead = ids[0], [ux, uz] = dir(L[lead], best.get(lead)[1]), slot = ids.indexOf(i) - (ids.length - 1) / 2; ox[k] = -uz * slot; oz[k] = ux * slot; l.with[k] = ids.length > 1 ? ids.map(q => L[q].ref) : null;
      }
      // soft changes where a line joins or leaves
      l.ox = new Float32Array(l.n); l.oz = new Float32Array(l.n); for (let k = 0; k < l.n; k++) { let a = 0, b = 0, n = 0; for (let q = Math.max(0, k - 5); q <= Math.min(l.n - 1, k + 5); q++) { a += ox[q]; b += oz[q]; n++; } l.ox[k] = a / n; l.oz[k] = b / n; }
    });
  }
  /** Does this line pass (x, z)? */
  near(ref, x, z, d = 170) { const l = this.all.find(q => q.ref === ref); if (!l) return false; for (let k = 0; k < l.n; k += 2) if (Math.abs(l.x[k] - x) < d && Math.abs(l.z[k] - z) < d) return true; return false; }
  seen(l, box) { return !(l.box[0] > box[2] || l.box[2] < box[0] || l.box[1] > box[3] || l.box[3] < box[1]); }
  /** g has the map transform (metres). px = pixels per metre, w = width of a line in pixels, only = the one line to show clearly, dim = all of them pale (a MapTrip comes on top). */
  draw(g, box, px, w, { kinds = k => k === 'u' || k === 'l' || k === 'r', only = null, dim = false } = {}) {
    const m = 60 / px + 80, B = [box[0] - m, box[1] - m, box[2] + m, box[3] + m], jump = Math.max(1, Math.min(8, Math.floor(5 / (px * STEP)))), L = this.all.filter(l => kinds(l.k) && this.seen(l, B)); g.lineJoin = g.lineCap = 'round';
    const path = (l, gap) => { g.beginPath(); let on = false; for (let k = 0; k < l.n; k += k + jump < l.n || k === l.n - 1 ? jump : l.n - 1 - k) { const x = l.x[k] + l.ox[k] * gap, z = l.z[k] + l.oz[k] * gap; if (x < B[0] || x > B[2] || z < B[1] || z > B[3]) { on = false; continue; } on ? g.lineTo(x, z) : g.moveTo(x, z); on = true; } };
    const T = l => l.k === 't' || l.k === 'b', wide = l => (l.k === 'b' ? w * 0.34 : T(l) ? w * 0.45 : w) * (l.ref === only ? 1.5 : 1), gap = l => (T(l) ? 0 : w * 1.12) / px, faint = l => dim || only && l.ref !== only; const order = [...L].sort((a, b) => T(b) - T(a) || (a.ref === only) - (b.ref === only));
    for (const l of order) { if (faint(l)) continue; path(l, gap(l)); g.lineWidth = (wide(l) + (T(l) ? 1.6 : 3)) / px; g.strokeStyle = '#fff'; g.stroke(); } for (const l of order) { path(l, gap(l)); g.globalAlpha = faint(l) ? 0.22 : 1; g.lineWidth = wide(l) / px; g.strokeStyle = l.col; g.stroke(); } g.globalAlpha = 1;
  }
  /** Where the numbers of a line sit: fixed places on the ground. The first ones stand far apart; closer by, new ones come in between and none of the old ones moves. */
  spots(l, i) {
    if (l.spots) return l.spots; const L = (l.n - 1) * STEP, out = [], shift = ((i * 5) % 7 - 3) * 45; for (let lev = 0, d = L; d > 150; lev++, d /= 2) for (let a = 0; a < 2 ** lev; a++) out.push({ k: Math.max(1, Math.min(l.n - 2, Math.round((L * (a + 0.5) / 2 ** lev + shift) / STEP))), d }); return (l.spots = out);
  }
  /** The numbers along the lines. at(x, z) → screen point; free(x, y, halfW, halfH) → is there room. every = how many pixels apart they should be at least. */
  badges(g, box, px, w, at, free, o = {}) { this.stamp(g, this.choose(g, box, px, w, at, free, o), o.size || 11, o.font); }
  /** Which numbers there is room for: [line, text, x, y, half width, x and z on the ground]. */
  choose(g, box, px, w, at, free, { kinds = k => k === 'u' || k === 'l' || k === 'r', only = null, every = 250, size = 11, font = 'Arial' } = {}) {
    const gap = w * 1.12 / px, W = [], C = [], pad = size * 0.42, m = 40 / px; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px ${font}`;
    this.all.forEach((l, i) => { if (!kinds(l.k) || only && l.ref !== only || !this.seen(l, box)) return; for (const { k, d } of this.spots(l, i)) { if (d * px < every * (l.k === 't' || l.k === 'b' ? 1.6 : 1) && d < (l.n - 1) * STEP) break; const x = l.x[k], z = l.z[k]; if (x < box[0] - m || x > box[2] + m || z < box[1] - m || z > box[3] + m) continue; const T = l.k === 't' || l.k === 'b', t = T && l.with[k]; if (t && t[0] !== l.ref) continue; C.push([d, i, l, x + (T ? 0 : l.ox[k] * gap), z + (T ? 0 : l.oz[k] * gap), t ? (t.length > 3 ? t.slice(0, 3).join(' ') + ' …' : t.join(' ')) : l.ref]); } });
    C.sort((a, b) => b[0] - a[0] || a[1] - b[1]); for (const [, , l, x, z, text] of C) { const [a, b] = at(x, z), hw = g.measureText(text).width / 2 + pad; if (free(a, b, hw + 2, size * 0.75 + 2)) W.push([l, text, a, b, hw, x, z]); } return W;
  }
  stamp(g, W, size, font = 'Arial') {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px ${font}`;
    for (const [l, text, a, b, hw] of W) { const h = size * 0.75; g.beginPath(); g.roundRect ? g.roundRect(a - hw, b - h, hw * 2, h * 2, l.k === 'l' ? h : 3) : g.rect(a - hw, b - h, hw * 2, h * 2); g.fillStyle = l.col; g.strokeStyle = '#fff'; g.lineWidth = size * 0.28; g.stroke(); g.fill(); g.fillStyle = l.ref === 'U4' ? '#16191d' : '#fff'; g.fillText(text, a, b + size * 0.06); }
  }
}
