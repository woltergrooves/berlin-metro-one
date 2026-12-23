// Berlin Life — lichterfelde/castles: the small castles that Gustav Lilienthal built in the villa colony in the eighteen-nineties. Paulinenstraße 24 to 28 with Weddigenweg 17 (a row
// of six on the east side) and, in the Marthastraße, his own house (number 5) and the tower house Potsdamer Straße 57a opposite. Outlines from OpenStreetMap, heights from the survey;
// crenels, turrets, pointed doors and the little bridges over the light well after the type, details are ours.
import { PI, TAU, frame, grow, out, kits, cbox, crenels, along } from './lib.js';

export const CASTLE_SKIP = [[-7734.7, 9236.8, 1.16], [-7723.4, 9236.2, 1.56], [-7723.5, 9180.2, 0.59], [-7723, 9197.5, 7.67], [-7732.7, 9217.8, 2.93], [-7718.6, 9220.6, 0.35], [-7726.6, 9274.3, 6.67], [-7730.6, 9250.9, 0.69], [-7473.9, 9135.2, 3.39], [-7475.3, 9121.7, 2.04], [-7512.9, 9093.5, 1.99], [-7511.2, 9090.2, 1.62]];
/** The door of the workshop in the tower house, in front of its little bridge; yaw = looking out. */
export const WORKSHOP = { x: -7474.3, z: 9114.6, yaw: 0 };
const BRICK = '#80584b', SAND = '#d8cdb4', SLATE = '#4c5258';

/** A turret on a corner: n sides, corbelled head, crenels or a hat. */
function turret(k, w, x, z, r, y0, y1, { col, trim, n = 12, hat = 0, slits = 3 }) {
  const [a, b] = k.l(x, z), q = n; k.lathe(col, [[r, 0], [r, y1 - y0 - 1.5]], a, y0, b, q); if (y0 > 0.5) k.lathe(trim, [[0.05, -1.5], [r * 0.45, -1], [r * 0.8, -0.45], [r + 0.08, 0], [r + 0.08, 0.2], [r, 0.25]], a, y0, b, q);
  k.lathe(trim, [[r, -1.5], [r + 0.22, -1.15], [r + 0.22, -1], [r + 0.22, 0]], a, y1, b, q).lathe(trim, [[r + 0.22, 0], [r - 0.1, 0.001], [r - 0.1, -0.5], [0.01, -0.5]], a, y1, b, q);
  if (hat) k.lathe(SLATE, [[r + 0.42, -0.05], [r * 0.55, hat * 0.5], [0.06, hat], [0.001, hat + 0.7]], a, y1, b, q); else for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; k.box(i % 2 ? col : trim, r * 0.5, 0.62, 0.28, a + Math.sin(t) * (r + 0.07), y1, b + Math.cos(t) * (r + 0.07), t); }
  for (let j = 0; j * 3.1 + y0 + 1.4 < y1 - 2; j++) for (let i = 0; i < slits; i++) { const t = PI * 1.5 + (i - (slits - 1) / 2) * 1.05 + j * 0.25, X = a + Math.sin(t) * (r - 0.02), Z = b + Math.cos(t) * (r - 0.02), Y = y0 + 1.4 + j * 3.1; k.box(trim, 0.62, 1.5, 0.1, X, Y - 0.12, Z, t); w.box('#26303a', 0.34, 1.2, 0.14, X, Y, Z, t); }
}
/** A stepped gable on the wall A → B, from y on. */
function steps(k, A, B, y, h, col, trim) { const F = frame(A, B), n = 4; for (let i = 0; i < n; i++) { const w = F.l * (1 - i / n) - 0.1, [x, z] = F.to(F.l / 2, 0.2); cbox(k, col, w, h / n, 0.42, x, y + i * h / n, z, F.yaw); cbox(k, trim, w + 0.16, 0.12, 0.54, x, y + (i + 1) * h / n - 0.06, z, F.yaw); } }
/** The entrance: pointed door, and a bridge over the light well with chains. (u = place along the wall A → B) */
function entrance(q, A, B, u, { col, trim, len = 2.6, door = '#5a3a28', y = 0.42 }) {
  const { k, w, e } = q, F = frame(A, B), P = (a, b, h) => { const [x, z] = F.to(a, b); return [x, h, z]; }, box = (K, c, W, H, D, a, h, b) => { const [x, z] = F.to(a, b); cbox(K, c, W, H, D, x, h, z, F.yaw); };
  box(k, trim, 2.3, 3.3, 0.24, u, 0, -0.08); box(k, col, 1.6, 0.4, 0.3, u, 3.2, -0.1); k.quad(P(u - 0.62, -0.24, y), P(u + 0.62, -0.24, y), P(u + 0.62, -0.24, y + 1.9), P(u - 0.62, -0.24, y + 1.9), door).tri(P(u - 0.62, -0.24, y + 1.9), P(u + 0.62, -0.24, y + 1.9), P(u, -0.24, y + 2.65), door);
  for (let i = -2; i <= 2; i++) box(k, '#43291b', 0.03, 1.9, 0.03, u + i * 0.24, y, -0.25); for (const h of [0.45, 1.5]) box(e, '#2a2c2e', 0.9, 0.07, 0.03, u - 0.1, y + h, -0.27); box(w, '#33404a', 0.3, 0.3, 0.05, u, y + 1.72, -0.25);
  box(k, '#23211e', F.l > 6 ? 5.6 : F.l - 0.2, 0.05, len - 0.5, u, 0.02, -len / 2 + 0.1); for (const s of [-1, 1]) { box(k, col, 0.24, 0.72, len - 0.2, u + s * 2.75, 0, -len / 2); box(k, trim, 0.34, 0.1, len, u + s * 2.75, 0.72, -len / 2); } for (const s of [-1, 1]) box(k, col, 1.75, 0.72, 0.24, u + s * 1.95, 0, -len + 0.1);
  for (let i = 0; i < 9; i++) box(k, i % 2 ? '#7a5b3e' : '#84654a', 1.5, 0.09, len / 9 - 0.02, u, y - 0.12 - i * 0.012, -0.12 - (i + 0.5) * len / 9); box(k, trim, 1.9, y - 0.18, 0.5, u, 0, -len - 0.1);
  for (const s of [-1, 1]) { const a = P(u + s * 0.86, -0.22, 3.15), b = P(u + s * 0.72, -len + 0.15, y - 0.1); for (let i = 0; i < 12; i++) { const f = i / 12, g = (i + 0.72) / 12, c = t => [a[0] + (b[0] - a[0]) * t - k.ox, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * 0.12, a[2] + (b[2] - a[2]) * t - k.oz]; e.bar('#3a3c3e', c(f), c(g), 0.05, 0.025); } box(k, col, 0.42, 1.35, 0.42, u + s * 1.15, 0, -len - 0.28); box(k, trim, 0.54, 0.14, 0.54, u + s * 1.15, 1.35, -len - 0.28); box(k, col, 0.2, 0.18, 0.2, u + s * 1.15 - 0.15, 1.49, -len - 0.28); box(k, col, 0.2, 0.18, 0.2, u + s * 1.15 + 0.15, 1.49, -len - 0.28); }
}
/** Corner i to corner j of an outline, the outside always on the right hand. */
const edge = (P, i, j) => (out(P) === P ? [P[i], P[j]] : [P[j], P[i]]);
/** Walls, bands, parapet and crenels on an outline. */
function castle(q, P, h, { col, trim, crown = col, base = '#8d8576', arch = 0.5, bay = 3.1, wh = 1.75, sh = 3.45, ww = 1.05, cren = true, bands = true }) {
  const { k, w } = q; P = out(P); k.house(w, P, 0, h, { bay, ww, wh, sill: 1.35, sh, head: arch, point: arch > 0.4, col, trim, frame: '#ece7da', bars: [1, 1], deep: 0.26 }); k.band(P, 0, 0.7, 0.1, base); if (bands) for (let y = 3.7; y < h - 2; y += sh) k.band(P, y, 0.16, 0.07, trim);
  k.band(P, h - 0.55, 0.18, 0.14, trim); const F = P; F.forEach((a, i) => { const f = frame(a, F[(i + 1) % F.length]), n = Math.floor(f.l / 0.62); for (let j = 0; j < n; j++) { const [x, z] = f.to((j + 0.5) * f.l / n, -0.08); cbox(k, trim, 0.2, 0.36, 0.2, x, h - 0.38, z, f.yaw); } });
  const O = grow(P, 0.2); O.forEach((a, i) => k.plain(a, O[(i + 1) % O.length], h, h + 0.7, crown)); const I = grow(P, -0.12); I.forEach((a, i) => k.plain(I[(i + 1) % I.length], a, h, h + 0.7, crown)); O.forEach((a, i) => { const j = (i + 1) % O.length, V = r => [r[0], h + 0.7, r[1]]; k.quad(V(a), V(O[j]), V(I[j]), V(I[i]), trim); }); k.cap(P, h + 0.12, '#6a6660'); k.cap(O, h, trim, [], true); if (cren) crenels(k, P, h + 0.7, crown, { off: 0.2, d: 0.32 });
}
/** Path from the gate at the pavement to the bridge. */
function path(k, a, b, w = 1.5) { const L = along([a, b]), n = Math.round(L.L / 0.55), yaw = Math.atan2(L.at(0).dx, L.at(0).dz); for (let i = 0; i < n; i++) { const p = L.at((i + 0.5) * L.L / n); cbox(k, i % 3 ? '#a39c8f' : '#958d80', w, 0.05, 0.5, p.x, 0.01, p.z, yaw); } }

const ROW = { n: 'Lilienthalburgen', x: -7728, z: 9221 }, P28 = [[-7728.7, 9167.3], [-7721.1, 9167.8], [-7721.2, 9169.4], [-7716.9, 9169.7], [-7717.1, 9172.1], [-7714.2, 9172.3], [-7714.7, 9178.5], [-7717.4, 9178.3], [-7717.5, 9179.8], [-7719.2, 9181.1], [-7722.9, 9180.8], [-7724.1, 9179.4], [-7729.5, 9179]],
  P27 = [[-7728.7, 9192.9], [-7713.6, 9193.6], [-7714, 9199.4], [-7717, 9199.1], [-7717.2, 9203.1], [-7729.4, 9202.1]], P26 = [[-7732.3, 9210.1], [-7719.6, 9211], [-7720.3, 9220.2], [-7724.7, 9222.7], [-7731.2, 9222.2], [-7731, 9219.9], [-7732.8, 9219.8]], F26 = [[-7735.4, 9209.9], [-7732.2, 9210.1], [-7732.6, 9215.6], [-7735.8, 9215.4]], T26 = [[-7724.8, 9219.9], [-7718.6, 9220.3], [-7719.1, 9224.9], [-7724.8, 9224.4]],
  P25 = [[-7733.6, 9232], [-7724.5, 9232.7], [-7724.6, 9233.9], [-7721.9, 9234.2], [-7722.2, 9238.4], [-7725, 9238.2], [-7725.3, 9242.5], [-7734.3, 9241.9], [-7734, 9238.5], [-7735.6, 9238.4], [-7735.4, 9235], [-7733.8, 9235.2]], P24 = [[-7735.1, 9262.1], [-7734.6, 9256.7], [-7736.4, 9256.6], [-7735.9, 9251.1], [-7731.3, 9251.5], [-7729.6, 9250.2], [-7725.6, 9250.5], [-7725.7, 9252.1], [-7719.1, 9252.6], [-7717.1, 9254.1], [-7717.6, 9259.7], [-7722.6, 9259.3], [-7722.9, 9263.1]],
  P17 = [[-7738.3, 9272.3], [-7738, 9268.8], [-7737.4, 9266.8], [-7736.1, 9266.9], [-7735.7, 9262.1], [-7735.1, 9262.1], [-7722.9, 9263.1], [-7723.3, 9268.5], [-7720, 9268.8], [-7720.4, 9274.4], [-7723.5, 9274.1], [-7729.5, 9275.1], [-7735.6, 9274.6], [-7735.4, 9272.5]];
function row(g) {
  const q = kits(ROW), { k, w } = q;
  castle(q, P28, 9.6, { col: '#d6c69f', trim: BRICK, base: '#8f5442' }); turret(k, w, -7728.6, 9167.6, 1.75, 0, 13.6, { col: '#d6c69f', trim: BRICK }); entrance(q, ...edge(P28, 12, 0), 7.2, { col: BRICK, trim: SAND }); path(k, [-7742.4, 9174.7], [-7732.4, 9174.4]);
  castle(q, P27, 8.8, { col: '#8a6355', trim: SAND, base: '#7c4638', arch: 0.3, bay: 3 }); steps(k, ...edge(P27, 5, 0), 9.4, 3.4, '#8a6355', SAND); turret(k, w, -7717.4, 9202.6, 1.5, 0, 12.4, { col: '#8a6355', trim: SAND, hat: 3.6 }); turret(k, w, -7729.3, 9202, 1.05, 4.4, 12, { col: '#8a6355', trim: SAND, slits: 2 }); entrance(q, ...edge(P27, 5, 0), 3.6, { col: '#8a6355', trim: SAND, door: '#3e4c3a' }); path(k, [-7743.6, 9196.6], [-7732.4, 9196.4]);
  castle(q, P26, 10, { col: '#dcd7c9', trim: '#7a564b', base: '#8f897c' }); castle(q, F26, 6.8, { col: '#dcd7c9', trim: '#7a564b', base: '#8f897c', bay: 2.6 }); castle(q, T26, 13, { col: '#dcd7c9', trim: '#7a564b', bay: 3, bands: false }); turret(k, w, -7732.4, 9210.1, 1.15, 6.2, 14.6, { col: '#dcd7c9', trim: '#7a564b', slits: 2, hat: 2.8 }); entrance(q, ...edge(F26, 3, 0), 2.5, { col: '#7a564b', trim: SAND, door: '#37495a' }); path(k, [-7744.2, 9212.2], [-7738.4, 9212.4]);
  castle(q, P25, 10, { col: '#bfae88', trim: '#795346', base: '#7c4638', arch: 0.3 }); turret(k, w, -7734.4, 9241.6, 1.55, 0, 13.2, { col: '#bfae88', trim: '#795346', hat: 4.2 }); steps(k, ...edge(P25, 9, 10), 10.6, 2.2, '#bfae88', '#795346'); entrance(q, ...edge(P25, 11, 0), 1.6, { col: '#795346', trim: SAND, len: 3 }); path(k, [-7745.2, 9234.2], [-7737.6, 9233.6]);
  castle(q, P24, 9.8, { col: '#e2ddd0', trim: BRICK, crown: BRICK, base: '#8f5442' }); turret(k, w, -7736.1, 9251.4, 1.3, 0, 13.4, { col: '#e2ddd0', trim: BRICK }); entrance(q, ...edge(P24, 1, 0), 2.5, { col: BRICK, trim: SAND, len: 3.2, door: '#6a2f2a' }); path(k, [-7747.4, 9259], [-7738.6, 9259.2]);
  castle(q, P17, 10, { col: '#e2ddd0', trim: BRICK, crown: BRICK, base: '#8f5442' }); turret(k, w, -7737.8, 9270.6, 1.9, 0, 14.6, { col: '#e2ddd0', trim: BRICK, hat: 4.4 }); steps(k, ...edge(P17, 12, 11), 10.6, 2.8, '#e2ddd0', BRICK); entrance(q, ...edge(P17, 12, 11), 3, { col: BRICK, trim: SAND, door: '#3e4c3a' }); path(k, [-7732.4, 9286], [-7732.6, 9278.6]);
  // letter plates on the gate piers are too small to read from the street; the board at the corner tells what this is (live.js)
  q.done(g);
}
const HOME = { n: 'Haus Gustav Lilienthal', x: -7506, z: 9101 }, M5 = [[-7509.6, 9088.4], [-7513.7, 9091], [-7513.2, 9091.9], [-7516.5, 9094], [-7510.1, 9104], [-7509.9, 9104.8], [-7507.5, 9103.2], [-7506, 9101.5], [-7502.6, 9099.3], [-7508.7, 9089.8]],
  T57 = [[-7478.3, 9138.8], [-7469.5, 9133.2], [-7470.5, 9131.7], [-7468.9, 9130.6], [-7471.3, 9126.9], [-7472.8, 9126.2], [-7473.3, 9124.7], [-7478.3, 9124.4], [-7485, 9128.3], [-7483.7, 9130.4]], N57 = [[-7476.6, 9118.8], [-7472.8, 9119.5], [-7473.8, 9125.4], [-7477.9, 9124.8]];
function home(g) {
  const q = kits(HOME), { k, w } = q; castle(q, M5, 9.6, { col: '#dcd2b8', trim: BRICK, crown: BRICK, base: '#8f5442' }); turret(k, w, -7510.4, 9103.2, 1.7, 0, 13.4, { col: '#dcd2b8', trim: BRICK }); entrance(q, ...edge(M5, 7, 8), 1.6, { col: BRICK, trim: SAND, len: 3 }); path(k, [-7497.6, 9112.8], [-7502.4, 9104.6]);
  castle(q, T57, 9.4, { col: '#8a6355', trim: SAND, base: '#7c4638' }); castle(q, N57, 5.2, { col: '#8a6355', trim: SAND, base: '#7c4638', bay: 9 }); turret(k, w, -7477.4, 9125.6, 2.1, 0, 15.2, { col: '#8a6355', trim: SAND }); turret(k, w, -7469.4, 9130.6, 1.1, 4.2, 12, { col: '#8a6355', trim: SAND, slits: 2, hat: 2.8 }); entrance(q, ...edge(N57, 0, 1), 1.93, { col: '#8a6355', trim: SAND, len: 3 }); path(k, [-7473.5, 9107], [-7474.2, 9115]); q.done(g);
}
export const CASTLE_MARKS = [{ ...ROW, yaw: 0, far: 700, near: 60, make: row }, { ...HOME, yaw: 0, far: 600, near: 40, make: home }];
