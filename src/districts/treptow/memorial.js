// Berlin Life — treptow/memorial: Soviet War Memorial in Treptower Park (1946–1949), a cemetery for more than 7000 soldiers. You can walk through it, look and read.
// The ground plan is the real one (OpenStreetMap): two gate arches, the figure at the start of the avenue, two walls of red granite like lowered flags, five lawns,
// sixteen stone blocks, the mound with its steps, the round mausoleum. The sculptures (Yevgeny Vuchetich, died 1974) are still protected: in their places stand
// plain shapes of our own, without the reliefs, inscriptions and mosaics. Local x runs along the axis to the mound, z to the south-west.
import { Build, M } from '../kit.js';
import { Works, frame, bench, post, PI, TAU } from './lib.js';

export const F = frame(4139, 3713, -0.6581), MOUND = { u: 129, r0: 32.3, r1: 7.4, h: 8.4 };
const LIME = '#d3ccbb', PALE = '#e3ddcd', GREY = '#a7a39a', RED = '#7a2f2a', RED2 = '#8c3a33', BRONZE = '#4d5a4c', GRASS = '#5a6a3c';
export const MEMORIAL_SKIP = [[3999.9, 3382.1, 2.9, 1], [3783.7, 3662.3, 2.8, 1]];
/** The sixteen blocks: [u, v]. */
export const BLOCKS = Array.from({ length: 16 }, (_, i) => [-96.6 + (i % 8) * 32, i < 8 ? -41.7 : 41.7]);
/** Two places to read at, and the foot of the steps. */
export const READ = [{ at: F.to(-158, 6), n: 0 }, { at: F.to(-88, -3.2), n: 1 }], STEPS = F.to(MOUND.u - MOUND.r0 - 1.5, 0);

/** A standing or kneeling form, cut from a few plain planes: no face, no emblem. */
function form(k, col, x, y, z, s, kneel = false) { if (kneel) { k.frus(col, x, z, 0, 1.5 * s, 1.0 * s, y, 1.1 * s, 0.85 * s, y + 0.75 * s, col).frus(col, x + 0.12 * s, z, 0, 0.95 * s, 0.8 * s, y + 0.75 * s, 0.7 * s, 1.0 * s, y + 1.5 * s, col).frus(col, x + 0.16 * s, z, 0, 0.7 * s, 1.0 * s, y + 1.5 * s, 0.3 * s, 0.34 * s, y + 1.7 * s, col); k.cyl(col, 0.19 * s, 0.16 * s, 0.38 * s, x + 0.24 * s, y + 1.68 * s, z, 8); return; }
  k.frus(col, x, z, 0, 0.27 * s, 0.33 * s, y, 0.18 * s, 0.24 * s, y + 0.52 * s, col).frus(col, x, z, 0, 0.18 * s, 0.24 * s, y + 0.52 * s, 0.2 * s, 0.36 * s, y + 0.79 * s, col).frus(col, x, z, 0, 0.2 * s, 0.36 * s, y + 0.79 * s, 0.09 * s, 0.1 * s, y + 0.865 * s, col); k.cyl(col, 0.05 * s, 0.056 * s, 0.13 * s, x, y + 0.86 * s, z, 9); for (const q of [-1, 1]) k.bar(col, [x, y + 0.77 * s, z + q * 0.17 * s], [x + 0.02 * s, y + 0.44 * s, z + q * 0.19 * s], 0.075 * s); }

function gate(k, x, z, yaw) { k.at(x, 0, z, yaw); for (const q of [-1, 1]) k.box(PALE, 2.6, 0.7, 3.2, q * 3.25, 0, 0).box(LIME, 0.5, 6.6, 0.18, q * 2.6, 0.7, 1.4).box(LIME, 0.5, 6.6, 0.18, q * 4, 0.7, 1.4).box(LIME, 0.5, 6.6, 0.18, q * 2.6, 0.7, -1.4).box(LIME, 0.5, 6.6, 0.18, q * 4, 0.7, -1.4); k.arch(PALE, 9.1, 8.4, 3.9, 4.5, 2.7, 0, 0, -1.35).box(LIME, 9.7, 0.4, 3.3, 0, 7.3, 0).box(PALE, 9.2, 1.5, 2.8, 0, 7.7, 0).box(LIME, 9.8, 0.35, 3.4, 0, 9.2, 0).box(PALE, 5, 0.5, 2.4, 0, 9.55, 0); k.at(); }

export const EHRENMAL = { n: 'Sowjetisches Ehrenmal', x: F.x, z: F.z, yaw: F.yaw, far: 1500, near: 175, make(g) {
  const s = new Works(), m = new Works(), p = new Works();
  // the figure at the start of the avenue, on its round bed
  s.cyl(GREY, 3.1, 3.1, 0.5, -271.5, -0.4, 0.6, 24).box(GREY, 2.2, 0.9, 2.2, -271.5, 0.1, 0.6); form(s, '#b4b0a8', -271.5, 1.0, 0.6, 1.35, true);
  // two walls of red granite, high towards the axis and falling away from it, leaning a little; steps below them, a kneeling figure before each
  for (const q of [-1, 1]) {
    const z0 = 12.6, z1 = 34.6, a = (z, t) => [-139.3 + t, z * q], hi = 13.6, lo = 6.2; const T = 1.65, L = [[a(z0, -T), a(z0, T), a(z1, T), a(z1, -T)]][0], up = [[-T + 0.5, hi], [T - 0.7, hi], [T - 0.7, lo], [-T + 0.5, lo]], B = L.map(([x, z]) => [x, 1.5, z]), U = L.map(([, z], i) => [-139.3 + up[i][0], up[i][1], z]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (q > 0) s.quad(i % 2 ? RED2 : RED, B[j], B[i], U[i], U[j]); else s.quad(i % 2 ? RED2 : RED, B[i], B[j], U[j], U[i]); } if (q > 0) s.quad(RED2, U[1], U[0], U[3], U[2]); else s.quad(RED2, U[0], U[1], U[2], U[3]);
    for (let i = 0; i < 7; i++) { const z = (z0 + 2 + i * 3) * q, h = hi - (i * 3 + 2) / 22 * (hi - lo); s.box(RED2, 0.12, h - 2.6, 0.5, -137.9, 1.7, z).box('#5f221e', 0.1, h - 3.2, 0.24, -137.85, 1.8, z + 0.9); }
    s.box(GREY, 6.4, 0.55, 25, -139.3, -0.3, 23.6 * q).box(LIME, 5.0, 1.3, 23.6, -139.3, 0.2, 23.6 * q); s.box(LIME, 3.4, 1.5, 3.4, -138.4, -0.1, 10.4 * q); form(m, BRONZE, -138.2, 1.4, 10.4 * q, 1.35, true);
  }
  // the edge of the raised terrace and its two flights, as kerbs: the city itself is drawn flat here
  for (const q of [-1, 1]) { s.box(LIME, 0.5, 0.85, 18, -122, -0.3, q * 22.4).box(LIME, 1.1, 1.25, 1.1, -122, -0.3, q * 13); for (let i = 0; i < 4; i++) s.box(PALE, 0.42, 0.1 + i * 0.05, 9.2, -119.4 - i * 0.44, -0.02, q * 7.9); }
  // five lawns with a stone kerb, a wreath in the middle of each, and the sixteen blocks on both sides
  for (let i = 0; i < 5; i++) { const u = -63.2 + i * 31.6; for (const q of [-1, 1]) s.box(LIME, 27.2, 0.42, 0.55, u, -0.1, q * 16.1).box(LIME, 0.55, 0.42, 32.7, u + q * 13.4, -0.1, 0); p.box(GRASS, 25.8, 0.2, 31, u, -0.02, 0); s.cyl(LIME, 2.5, 2.3, 0.5, u, 0.1, 0, 24); for (let j = 0; j < 18; j++) { const a = j / 18 * TAU, b = (j + 1.35) / 18 * TAU; m.bar(BRONZE, [u + Math.cos(a) * 1.5, 0.72, Math.sin(a) * 1.5], [u + Math.cos(b) * 1.72, 0.82, Math.sin(b) * 1.72], 0.3, 0.2); } }
  for (const [u, v] of BLOCKS) { s.box(GREY, 2.6, 0.45, 5.8, u, -0.15, v).box(PALE, 1.35, 1.75, 4.5, u, 0.3, v).box(LIME, 1.7, 0.22, 4.9, u, 2.05, v).frus(PALE, u, v, 0, 1.5, 4.7, 2.27, 0.7, 3.9, 2.6, PALE); for (const q of [-1, 1]) for (const w of [-1, 1]) s.box(LIME, 0.08, 1.35, 0.35, u + q * 0.7, 0.5, v + w * 1.95); }
  // the mound, its 55 steps between two cheeks, the round house on top
  const { u: U0, r0, r1, h: H } = MOUND; p.lathe(GRASS, [[r0, -0.3], [r0 - 1.2, 0.5], [r0 - 9, 3.4], [r0 - 18, 6.6], [r1 + 0.8, H - 0.1], [r1 - 0.4, H]], U0, 0, 0, 48); s.cyl(LIME, r1, r1, 0.35, U0, H - 0.2, 0, 40);
  const n = 55, W = 5.4, run = (r0 - r1 + 0.6) / n; for (let i = 0; i < n; i++) { const y = (i + 1) / n * H; s.box(i % 2 ? PALE : '#d9d3c4', run + 0.01, Math.min(y + 0.1, 0.9), W, U0 - r0 + (i + 0.5) * run, Math.max(-0.1, y - 0.8), 0); } for (const q of [-1, 1]) { s.bar(LIME, [U0 - r0 - 0.4, 0.35, q * (W / 2 + 0.3)], [U0 - r1 + 0.4, H + 0.3, q * (W / 2 + 0.3)], 0.55, 0.9); s.box(LIME, 1.2, 1.3, 1.2, U0 - r0 - 0.6, 0, q * (W / 2 + 0.35)); }
  s.cyl(GREY, 5.6, 5.6, 0.4, U0, H, 0, 36).cyl(GREY, 5.1, 5.1, 0.4, U0, H + 0.4, 0, 36).cyl(PALE, 4.45, 4.3, 4.6, U0, H + 0.8, 0, 36).cyl(LIME, 4.75, 4.75, 0.5, U0, H + 5.4, 0, 36).cyl(PALE, 4.2, 4.0, 1.0, U0, H + 5.9, 0, 36).cyl(LIME, 3.3, 2.5, 1.5, U0, H + 6.9, 0, 24).cyl(GREY, 2.0, 1.8, 0.6, U0, H + 8.4, 0, 20); for (let i = 0; i < 12; i++) { const a = PI + (i + 1) / 13 * TAU; s.at(U0 + Math.cos(a) * 4.36, H + 0.8, -Math.sin(a) * 4.36, a).box(LIME, 0.22, 4.6, 0.6, 0, 0, 0).at(); }
  s.box(LIME, 0.6, 3.5, 2.5, U0 - 4.35, H + 0.8, 0).box('#c9a34a', 0.1, 2.9, 1.7, U0 - 4.68, H + 0.8, 0); for (let i = 0; i < 6; i++) m.box('#2c2a26', 0.08, 2.9, 0.07, U0 - 4.75, H + 0.8, -0.75 + i * 0.3); form(m, BRONZE, U0, H + 9, 0, 11.6);
  // gates, benches of stone along the avenue, two boards
  const w = (x, z, a) => { const [u, v] = F.from(x, z); gate(s, u, v, a - F.yaw); }; w(3999.9, 3382.1, -25 * PI / 180); w(3783.7, 3662.3, -50 * PI / 180);
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) s.box(GREY, 2.2, 0.42, 0.55, -245 + i * 22, 0.05, q * 7.5).box(PALE, 2.4, 0.1, 0.65, -245 + i * 22, 0.47, q * 7.5);
  for (const { at, n } of READ) { const [u, v] = F.from(...at), z = v + (n ? -1.6 : 1.6); s.box(GREY, 1.9, 0.6, 0.7, u, 0.02, z).box('#cfc8b6', 1.7, 0.12, 0.62, u, 0.62, z); }
  g.add(s.mesh(M.stone()), m.mesh(M.metal()), p.mesh(M.stone()));
} };
export { bench, post, Build };
