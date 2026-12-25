// Berlin Life — museum/Frames: picture frames as real profiles, run along the edge and mitred in the corners. Two materials for all of them: gilt and black wood.
// They have no lamps: a matcap holds what gold and polished ebony would mirror under a glass roof, and one picture of carved bands (leaf, bead, ripple, egg and dart …)
// gives them their relief. All of it is made here, 2 × 512 px.
//   new Gilder(stuff)            the materials .gold and .black
//   spread(type, w, h)           how far the frame stands out from the picture: { x, top, bottom } in metres
//   frame({ gold, black }, …)    writes one frame into two Geos (Shell.js), in the metres of its wall
import { THREE } from '../districts/kit.js';
import { clamp, mix, smooth, noise, tint } from './Shell.js';

const PI = Math.PI, N = 512, BANDS = 8, PERIOD = 0.32, B = { plain: 0, leaf: 1, bead: 2, ripple: 3, egg: 4, laurel: 5, wood: 6, scroll: 7 };
const ell = (x, y, a, b) => Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2));
/** Height of the carving: u and v run 0 … 1 over one band, 32 cm long. */
const CARVE = [
  (u, v) => 0.5 + 0.05 * (noise(Math.floor(u * 170), Math.floor(v * 22)) - 0.5) + 0.03 * Math.sin(u * 40 + Math.sin(v * 9) * 3),
  (u, v) => { const n = 8, q = (u * n % 1) - 0.5, y = v, w = 0.46 * Math.sin(PI * Math.min(1, y * 0.95 + 0.12)) ** 0.7; const lobe = Math.abs(q) < w ? Math.sqrt(1 - (q / w) ** 2) : 0, rib = 0.16 * Math.exp(-((q / 0.05) ** 2)), vein = 0.10 * Math.sin(Math.abs(q) * 34 + y * 16); const q2 = ((u * n + 0.5) % 1) - 0.5, back = Math.max(0, 0.42 * Math.sqrt(Math.max(0, 1 - (q2 / 0.4) ** 2)) * (y > 0.35 ? 1 : 0)); return Math.max(back, lobe * 0.8 + (lobe ? rib + vein : 0)); },
  (u, v) => { const n = 16, q = (u * n % 1) - 0.5; return Math.max(0.1, ell(q, (v - 0.5) * 1.05, 0.44, 0.46)); },
  (u, v) => 0.5 + 0.42 * Math.sin(u * PI * 2 * 26 + Math.sin(v * PI * 2) * 1.5) * (0.75 + 0.25 * Math.sin(v * PI)),
  (u, v) => { const n = 7, q = (u * n % 1) - 0.5, e = ell(q, v - 0.56, 0.30, 0.46), rim = Math.abs(Math.hypot(q / 0.40, (v - 0.56) / 0.54) - 1) < 0.10 ? 0.75 : 0, q2 = ((u * n + 0.5) % 1) - 0.5, dart = Math.abs(q2) < 0.055 * (1.4 - v) ? 0.65 : 0; return Math.max(e, rim, dart, 0.06); },
  (u, v) => { let h = 0.1; const n = 9; for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) { const q = (u * n % 1) - 0.5 - k * 1, y = (v - 0.5 - s * 0.2), a = q * 0.8 + y * s * 0.62, b = -q * 0.62 * s + y * 0.8; h = Math.max(h, ell(a, b, 0.62, 0.23) * 0.9 + (Math.abs(b) < 0.02 ? -0.12 : 0)); } return h; },
  (u, v) => 0.5 + 0.10 * Math.sin(v * 60 + Math.sin(u * PI * 4) * 2 + 3 * Math.sin(v * 7)) + 0.05 * (noise(Math.floor(u * 40), Math.floor(v * 60)) - 0.5),
  (u, v) => { const n = 3, q = (u * n % 1) - 0.5, flip = Math.floor(u * n) % 2 ? -1 : 1, x = q * 2, y = (v - 0.5) * 2 * flip, r = Math.hypot(x, y * 1.1), t = Math.atan2(y, x); const curl = Math.cos(t - r * 7.5) * 0.5 + 0.5, stem = Math.exp(-(((y - Math.sin(q * PI * 2) * 0.55) / 0.2) ** 2)), leafs = Math.max(0, Math.sin(t * 6 + r * 4)) * smooth(1.1, 0.5, r) * smooth(0.1, 0.45, r); return clamp(Math.max(stem * 0.8, curl * smooth(1, 0.35, r) * 0.9, leafs * 0.75)); },
];
/** What gold (or ebony) mirrors in a room with a glass roof; n = where the surface looks, seen from you. */
function mirror(kind) {
  const S = 256, d = new Uint8Array(S * S * 4), out = [0, 0, 0]; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    let x = (i + 0.5) / S * 2 - 1, y = (j + 0.5) / S * 2 - 1; const l = Math.hypot(x, y); if (l > 0.985) { x *= 0.985 / l; y *= 0.985 / l; } const z = Math.sqrt(1 - x * x - y * y), rx = 2 * z * x, ry = 2 * z * y, rz = 2 * z * z - 1, fres = (1 - z) ** 3;
    const roof = smooth(0.10, 0.80, ry), floor = smooth(-0.1, -0.8, ry), wall = 0.30 + 0.10 * rx + 0.05 * rz, stripe = smooth(0.62, 0.75, ry) * smooth(0.99, 0.88, ry);
    if (kind === 'gold') { const e = wall * (1 - roof) * (1 - floor * 0.35) + roof * 0.92 + 0.10 * Math.max(0, y); const h = smooth(0.72, 1, ry * 0.9 + 0.12); out[0] = 1.08 * e + 0.12 * floor * 0.6 + h * 0.16; out[1] = 0.735 * e + 0.05 * floor * 0.6 + h * 0.17; out[2] = 0.315 * e + 0.012 * floor + h * 0.17; }
    else { const e = 0.018 + 0.028 * Math.max(0, y) + roof * 0.085 + stripe * 0.13 + fres * 0.16; out[0] = e * 1.08; out[1] = e * 0.98; out[2] = e * 0.90; }
    const o = (j * S + i) * 4; for (let k = 0; k < 3; k++) d[o + k] = 255 * clamp(out[k]) ** (1 / 2.2); d[o + 3] = 255;
  }
  return data(d, S, true);
}
function data(d, S, srgb, mips = false) { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = mips; if (mips) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; } t.needsUpdate = true; return t; }
export class Gilder {
  constructor(stuff) {
    const H = new Float32Array(N * N), b = N / BANDS; for (let j = 0; j < N; j++) { const k = Math.floor(j / b), v = (j % b + 0.5) / b; for (let i = 0; i < N; i++) H[j * N + i] = CARVE[k]((i + 0.5) / N, v); }
    const nor = new Uint8Array(N * N * 4), gold = new Uint8Array(N * N * 4), dark = new Uint8Array(N * N * 4), at = (i, j, k) => H[clamp(j, k * b, k * b + b - 1) * N + (i + N) % N]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = Math.floor(j / b), o = (j * N + i) * 4, h = H[j * N + i], s = k === B.ripple ? 2.6 : k === B.plain || k === B.wood ? 1.2 : 3.4, dx = (at(i - 1, j, k) - at(i + 1, j, k)) * s, dy = (at(i, j - 1, k) - at(i, j + 1, k)) * s, l = Math.hypot(dx, dy, 1); nor[o] = 127.5 + 127.5 * dx / l; nor[o + 1] = 127.5 + 127.5 * dy / l; nor[o + 2] = 127.5 + 127.5 / l; nor[o + 3] = 255;
      const q = k === B.plain || k === B.wood ? 0.86 + 0.5 * (h - 0.5) : mix(0.36, 1, smooth(0.02, 0.55, h)), wear = 0.93 + 0.09 * noise(i >> 2, j >> 2); gold[o] = 255 * clamp(mix(0.62, 1, q) * wear); gold[o + 1] = 255 * clamp(mix(0.34, 1, q) * wear); gold[o + 2] = 255 * clamp(mix(0.24, 1, q) * wear); const w = mix(0.7, 1, q); dark[o] = 255 * w; dark[o + 1] = 246 * w; dark[o + 2] = 238 * w; gold[o + 3] = dark[o + 3] = 255;
    }
    const T = [data(nor, N, false, true), data(gold, N, true, true), data(dark, N, true, true), mirror('gold'), mirror('black')]; stuff.texs.push(...T); const make = (name, map, matcap, k) => { const m = stuff.own(new THREE.MeshMatcapMaterial({ name, matcap, map, normalMap: T[0], normalScale: new THREE.Vector2(k, k), vertexColors: true })); stuff.lit.push(m); return m; }; this.gold = make('MuseumGilt', T[1], T[3], 0.85); this.black = make('MuseumEbony', T[2], T[4], 0.75);
  }
}
// ── Profiles: [out from the picture, away from the wall] as parts of width and depth, then the carving of the piece that follows and its shade ──
const arc = (s0, d0, s1, d1, bulge, band, c = 1, n = 4) => Array.from({ length: n }, (_, i) => { const t = i / n; return [mix(s0, s1, t) - (d1 - d0) * bulge * Math.sin(PI * t) * 0.5, mix(d0, d1, t) + (s1 - s0) * bulge * Math.sin(PI * t), band, c]; });
const P = {
  dutch: [[0, 0.20, B.plain, 0.8], [0.03, 0.30, B.ripple, 1.1], [0.15, 0.40, B.wood, 0.9], [0.17, 0.33, B.wood, 0.75], ...arc(0.19, 0.33, 0.46, 0.60, -0.28, B.wood, 1), [0.46, 0.60, B.ripple, 1.15], [0.58, 0.74, B.wood, 0.8], [0.60, 0.68, B.wood, 1], ...arc(0.62, 0.68, 0.82, 0.92, 0.30, B.wood, 1.1), [0.82, 0.92, B.ripple, 1.15], [0.94, 0.86, B.wood, 0.9], [1, 0.70, B.wood, 0.6], [1, 0, 0, 0]],
  gold: [[0, 0.22, B.plain, 0.9], [0.05, 0.34, B.leaf, 1], [0.20, 0.44, B.plain, 0.7], [0.23, 0.36, B.plain, 0.95], ...arc(0.23, 0.36, 0.46, 0.55, -0.22, B.plain, 0.95), [0.46, 0.55, B.bead, 1.05], [0.54, 0.62, B.plain, 0.7], ...arc(0.55, 0.60, 0.88, 0.72, 0.62, B.scroll, 1.05, 5).map((q, i) => [q[0], q[1], B.scroll, 1.05, i / 5, (i + 1) / 5]), [0.88, 0.72, B.plain, 0.7], [0.91, 0.60, B.plain, 0.9], [1, 0.50, B.plain, 0.55], [1, 0, 0, 0]],
  gothic: [[0, 0.18, B.plain, 0.9], [0.10, 0.55, B.plain, 1.05], [0.16, 0.60, B.plain, 0.75], [0.18, 0.50, B.plain, 1], [0.72, 0.50, B.plain, 0.8], [0.74, 0.62, B.bead, 1.05], [0.84, 0.74, B.plain, 1.05], [0.90, 0.80, B.plain, 1.05], [1, 0.80, B.plain, 0.55], [1, 0, 0, 0]],
  salon: [[0, 0.16, B.plain, 0.9], [0.03, 0.22, B.bead, 1], [0.08, 0.25, B.plain, 0.7], [0.09, 0.22, B.plain, 1.0], [0.24, 0.22, B.plain, 0.75], [0.25, 0.28, B.leaf, 1], ...arc(0.33, 0.34, 0.60, 0.72, -0.24, B.plain, 0.95), [0.60, 0.72, B.bead, 1.05], [0.65, 0.76, B.plain, 0.7], ...arc(0.66, 0.74, 0.88, 0.84, 0.75, B.laurel, 1.05, 5).map((q, i) => [q[0], q[1], B.laurel, 1.05, i / 5, (i + 1) / 5]), [0.88, 0.80, B.egg, 1], [0.97, 0.62, B.plain, 0.6], [1, 0.50, B.plain, 0.5], [1, 0, 0, 0]],
  plain: [[0, 0.40, B.plain, 0.9], [0.14, 0.62, B.plain, 1.05], [0.30, 0.66, B.plain, 0.72], [0.32, 0.56, B.plain, 1], [0.78, 0.86, B.plain, 1.05], [0.92, 0.92, B.plain, 1], [1, 0.84, B.plain, 0.5], [1, 0, 0, 0]],
};
P.tabernacle = P.gothic;
const WIDE = { dutch: [0.055, 0.075, 0.17], gold: [0.055, 0.095, 0.2], gothic: [0.035, 0.05, 0.12], salon: [0.085, 0.125, 0.3], plain: [0.032, 0.045, 0.1], tabernacle: [0.03, 0.035, 0.07] };
const size = (type, w, h) => { const [a, k, m] = WIDE[type] || WIDE.gold, s = Math.sqrt(w * h); return clamp(a * 0.45 + k * Math.sqrt(s) * 1.05, a, m); };
const altar = (w, h) => { const c = clamp(w * 0.12, 0.07, 0.17); return { c, foot: clamp(h * 0.12, 0.08, 0.22), beam: clamp(h * 0.13, 0.09, 0.24), roof: clamp(w * 0.24, 0.12, 0.42) }; };
export function spread(type, w, h) { const f = size(type, w, h); if (type !== 'tabernacle') return { x: f, top: f, bottom: f }; const a = altar(w, h); return { x: f + a.c * 1.25, top: f + a.beam + a.roof, bottom: f + a.foot }; }

const edge = (b, t) => (b + 0.05 + 0.9 * t) / BANDS;
/** One frame round a picture w × h whose middle is at (u, y) of the wall G.gold and G.black are set to. */
export function frame(G, type, u, y, w, h, shade = 1) {
  const f = size(type, w, h), dark = type === 'dutch', g = dark ? G.black : G.gold, prof = P[type] || P.gold, D = clamp(f * (dark ? 0.62 : type === 'plain' ? 0.75 : 0.72), 0.03, 0.15), warm = type === 'gothic' || type === 'tabernacle' ? [1, 0.96, 0.9] : type === 'plain' ? [0.96, 0.97, 1] : [1, 1, 1], W = [], L = [];
  for (let i = 0; i + 1 < prof.length; i++) { const a = prof[i], b = prof[i + 1], ds = (b[0] - a[0]) * f, dd = (b[1] - a[1]) * D, l = Math.hypot(ds, dd) || 1; W.push([-dd / l, ds / l]); L.push(l); }
  const SM = (i, e) => { const n = W[i], o = W[i + (e ? 1 : -1)]; if (!o || n[0] * o[0] + n[1] * o[1] < 0.72) return n; const q = [n[0] + o[0], n[1] + o[1]], l = Math.hypot(...q); return [q[0] / l, q[1] / l]; };
  for (const [ox, oy, tx, ty, hO, hT] of [[0, 1, 1, 0, h / 2, w / 2], [1, 0, 0, -1, w / 2, h / 2], [0, -1, -1, 0, h / 2, w / 2], [-1, 0, 0, 1, w / 2, h / 2]]) {
    const F = g.F, dir = (s, d) => { const a = ox * s, b = oy * s; return [F.r[0] * a + F.n[0] * d, b, F.r[1] * a + F.n[1] * d]; }, at = (s, t, d) => [u + ox * (hO + s) + tx * t, y + oy * (hO + s) + ty * t, d], light = (oy > 0 ? 0.94 : oy < 0 ? 1.03 : 1) * shade;
    for (let i = 0; i + 1 < prof.length; i++) { const [a0, d0, band, c, v0 = 0, v1 = 1] = prof[i], [a1, d1] = prof[i + 1], s0 = a0 * f, s1 = a1 * f, per = PERIOD * clamp(f / 0.13, 0.5, 1.7) * (band === B.ripple ? 0.8 : 1), n0 = dir(...SM(i, 0)), n1 = dir(...SM(i, 1)), k = warm.map(q => q * c * light), t0 = hT + s0, t1 = hT + s1; g.quad(at(s0, -t0, d0 * D), at(s0, t0, d0 * D), at(s1, t1, d1 * D), at(s1, -t1, d1 * D), k, [[-t0 / per, edge(band, v0)], [t0 / per, edge(band, v0)], [t1 / per, edge(band, v1)], [-t1 / per, edge(band, v1)]], [n0, n0, n1, n1]); }
  }
  if (type === 'gold' || type === 'salon') { const big = type === 'salon', r = f * (big ? 0.72 : 0.6), o = f * (big ? 0.62 : 0.6), z = D * (big ? 0.5 : 0.45); for (const sx of [-1, 1]) for (const sy of [-1, 1]) shell(g, u + sx * (w / 2 + o), y + sy * (h / 2 + o), r, r, z, D * 0.42, Math.atan2(sy, sx), shade, 7); if (big || Math.max(w, h) > 1.3) { const m = f * 0.72; for (const s of [-1, 1]) { if (w > 0.8) shell(g, u, y + s * (h / 2 + m), r * 1.25, r * 0.5, z, D * 0.55, s * PI / 2, shade, 7); if (h > 0.8) shell(g, u + s * (w / 2 + m), y, r * 0.5, r * 1.25, z, D * 0.55, s > 0 ? 0 : PI, shade, 7); } } }
  if (type === 'tabernacle') tabernacle(G, u, y, w, h, f, shade);
  return D;
}
/** A carved palmette: a fan of leaves, a smaller one on top of it, a bud in the middle. */
function shell(g, u, y, rx, ry, z, d0, turn, shade, ribs) { if (Math.max(rx, ry) < 0.055) return; fan(g, u, y, rx, ry, z * 0.72, d0, turn, shade * 0.9, ribs + 2); fan(g, u, y, rx * 0.62, ry * 0.62, z * 0.72, d0 + z * 0.34, turn, shade, ribs); fan(g, u, y, rx * 0.2, ry * 0.2, z * 0.5, d0 + z * 0.9, turn, shade * 1.05, 0); }
function fan(g, u, y, rx, ry, z, d0, turn, shade, ribs) {
  const R = 2, S = ribs ? ribs * 4 : 8, F = g.F, pt = (i, j) => { const r = i / R, a = j / S * PI * 2, e = Math.abs(Math.cos((a) * ribs / 2)), rr = r * (0.74 + 0.26 * e ** 0.6), x = Math.cos(a + turn) * rr * rx, v = Math.sin(a + turn) * rr * ry; return [u + x, y + v, d0 + z * (1 - r ** 3) * (0.4 + 0.6 * e) * (0.7 + 0.7 * r)]; }, id = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { const p = pt(i, j), a = pt(Math.min(R, i + 0.5), j), b = pt(Math.max(0, i - 0.5), j), q = pt(Math.max(i, 0.3), j + 0.5), o = pt(Math.max(i, 0.3), j - 0.5), A = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], E = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; let n = [A[1] * E[2] - A[2] * E[1], A[2] * E[0] - A[0] * E[2], A[0] * E[1] - A[1] * E[0]]; if (n[2] < 0) n = n.map(v => -v); const l = Math.hypot(...n) || 1; if (i === 0) n = [0, 0, l]; const W = [(F.r[0] * n[0] + F.n[0] * n[2]) / l, n[1] / l, (F.r[1] * n[0] + F.n[1] * n[2]) / l], e = ribs ? Math.abs(Math.cos(j / S * PI * ribs)) : 1, c = shade * (i === R ? 0.55 : 0.52 + 0.55 * e); id.push(g.vert(g.to(p), W, [c * 1.06, c, c * 0.9], [j / S * 0.7, edge(B.plain, i / R)])); }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; g.I.push(id[a], id[b], id[b + 1], id[a], id[b + 1], id[a + 1]); }
}
/** Renaissance altar frame: foot, two columns, beam with a blue frieze, gable. */
function tabernacle(G, u, y, w, h, f, shade) {
  const g = G.gold, a = altar(w, h), X = w / 2 + f, y0 = y - h / 2 - f, y1 = y + h / 2 + f, c = a.c, out = X + c * 1.25, per = PERIOD * 0.8, bar = (u0, u1, v0, v1, d, band, k = 1) => { const q = k * shade, V = [0.98 * q, 0.95 * q, 0.9 * q]; const e = (A, E, C, O, l, dim) => g.quad(A, E, C, O, V.map(t => t * dim), [[-l / 2 / per, edge(band, 0)], [l / 2 / per, edge(band, 0)], [l / 2 / per, edge(band, 1)], [-l / 2 / per, edge(band, 1)]]); e([u0, v0, d], [u1, v0, d], [u1, v1, d], [u0, v1, d], u1 - u0, 1); e([u0, v1, d], [u1, v1, d], [u1, v1, 0], [u0, v1, 0], u1 - u0, 1); e([u0, v0, 0], [u1, v0, 0], [u1, v0, d], [u0, v0, d], u1 - u0, 0.55); e([u0, v0, 0], [u0, v0, d], [u0, v1, d], [u0, v1, 0], d, 0.8); e([u1, v0, d], [u1, v0, 0], [u1, v1, 0], [u1, v1, d], d, 0.8); };
  const d = c * 0.95; bar(-out + u, out + u, y0 - a.foot, y0 - a.foot * 0.78, d * 1.15, B.plain); bar(-X * 0.99 + u - c * 1.1, X * 0.99 + u + c * 1.1, y0 - a.foot * 0.78, y0 - a.foot * 0.2, d * 0.72, B.scroll, 0.95); bar(-out + u, out + u, y0 - a.foot * 0.2, y0, d * 1.12, B.egg);
  for (const s of [-1, 1]) { const m = u + s * (X + c * 0.58), r = c * 0.36; bar(m - c * 0.5, m + c * 0.5, y0, y1, d * 0.28, B.plain, 0.82); const H = y1 - y0, col = [0.98 * shade, 0.95 * shade, 0.9 * shade]; bar(m - c * 0.5, m + c * 0.5, y0, y0 + c * 0.28, d * 0.95, B.plain); bar(m - c * 0.52, m + c * 0.52, y1 - c * 0.18, y1, d * 0.98, B.plain); const T0 = g.T.length; g.turn([[r * 1.3, y0 + c * 0.28], [r * 1.3, y0 + c * 0.4], [r, y0 + c * 0.52], [r, y0 + H * 0.33], [r * 1.1, y0 + H * 0.335], [r * 1.1, y0 + H * 0.35], [r, y0 + H * 0.355], [r * 0.86, y1 - c * 0.95], [r * 1.0, y1 - c * 0.9], [r * 0.9, y1 - c * 0.85], [r * 1.05, y1 - c * 0.5], [r * 1.42, y1 - c * 0.18]], m, d * 0.52, col, 14, -PI / 2, PI / 2); for (let i = T0; i < g.T.length; i += 2) { const v = g.T[i + 1], low = v < y0 + H * 0.33 && v > y0 + c * 0.55, cap = v > y1 - c * 0.86; g.T[i] *= low ? 1 : 0.6; g.T[i + 1] = edge(low ? B.scroll : cap ? B.leaf : B.plain, clamp(low ? (v - y0) / (H * 0.33) : cap ? (v - y1 + c * 0.86) / (c * 0.7) : 0.5)); } }
  const b = a.beam; bar(-out + u, out + u, y1, y1 + b * 0.24, d * 0.95, B.plain); bar(-X + u - c, X + u + c, y1 + b * 0.24, y1 + b * 0.72, d * 0.78, B.scroll, 1); G.black.quad([u - X, y1 + b * 0.27, d * 0.80], [u + X, y1 + b * 0.27, d * 0.80], [u + X, y1 + b * 0.69, d * 0.80], [u - X, y1 + b * 0.69, d * 0.80], tint([1.6, 2.6, 6.2], shade), [[0, edge(B.wood, 0)], [1, edge(B.wood, 0)], [1, edge(B.wood, 1)], [0, edge(B.wood, 1)]]); bar(-out + u, out + u, y1 + b * 0.72, y1 + b * 0.86, d * 1.05, B.egg); bar(-out + u - c * 0.12, out + u + c * 0.12, y1 + b * 0.86, y1 + b, d * 1.25, B.plain);
  const t = y1 + b, R = a.roof, O = out + c * 0.12, k = [0.98 * shade, 0.95 * shade, 0.9 * shade], th = c * 0.34, e = (v, q) => edge(v, q), len = Math.hypot(O, R); g.quad([u - O + th * 1.6, t, d * 0.55], [u + O - th * 1.6, t, d * 0.55], [u, t + R - th, d * 0.55], [u, t + R - th, d * 0.55], tint(k, 0.85), [[0, e(B.plain, 0)], [2, e(B.plain, 0)], [1, e(B.plain, 1)], [1, e(B.plain, 1)]]);
  for (const s of [-1, 1]) { const A = [u + s * O, t], E = [u, t + R], q = [[A[0], A[1]], [E[0], E[1]], [E[0], E[1] - th * 1.1], [A[0] - s * th * 1.9, A[1]]], z = d * 1.25, uv = [[0, e(B.egg, 1)], [len / per, e(B.egg, 1)], [len / per, e(B.egg, 0)], [0, e(B.egg, 0)]], put = (l, v, c0) => (s < 0 ? g.quad(l[3], l[2], l[1], l[0], c0, [v[3], v[2], v[1], v[0]]) : g.quad(l[0], l[1], l[2], l[3], c0, v)); put([[...q[0], z], [...q[1], z], [...q[2], z], [...q[3], z]], uv, k); put([[...q[0], 0], [...q[1], 0], [...q[1], z], [...q[0], z]], uv, k); put([[...q[3], z], [...q[2], z], [...q[2], 0], [...q[3], 0]], uv, tint(k, 0.5)); }
  shell(g, u, t + R * 0.36, R * 0.24, R * 0.24, d * 0.3, d * 0.55, PI / 2, shade, 9);
}
