// Berlin Life — invaliden/nature: the Museum für Naturkunde from outside. Outline and heights from the survey (data.js), roofs, colours and the glass court from the official oblique aerial view of 2025
// (only looked at). The west wings stood behind scaffolding there; here they are shown without it. Guessed: how the columns and the three stone naturalists share the middle of the front.
// Axes: u along the front, w out of it to the street, 0/0 the middle of the front.
import { Build, M, THREE, many, picture, put, sign } from '../kit.js';
import { Faces, PI, Relief, SANS, SERIF, around, cornice, edge, rnd, roof } from './lib.js';
import { WALLS } from './data.js';

const S = '#c3b9a7', S2 = '#d0c7b6', DARK = '#a89d8a', SIDE = '#bfa988', PIL = '#b39b7a', WHITE = '#d4d9db', GREY = '#878d87', SLATE = '#5e646a';
const G = 8.2, F1 = 16.4, TOP = 24.4;

let bush = null; export const leaf = () => { if (!bush) { bush = new THREE.MeshStandardMaterial({ name: 'Invaliden_Bush', roughness: 0.95, flatShading: true }); bush.userData.outdoor = bush.userData.shared = true; } return bush; };
/** A board on two legs, with our own text: looks to +z. */
export function board(g, x, z, yaw, head, lines, col = '#2f4a4a') {
  const c = document.createElement('canvas'); c.width = 900; c.height = 640; const q = c.getContext('2d'); q.fillStyle = '#f4f0e6'; q.fillRect(0, 0, 900, 640); q.fillStyle = col; q.fillRect(0, 0, 900, 118); q.fillStyle = '#f4f0e6'; q.font = SANS.replace('{s}', 54); q.fillText(head, 36, 78, 828); q.fillStyle = '#26282a'; q.font = '400 33px "Helvetica Neue", Arial, sans-serif'; let y = 176;
  for (const l of lines) { let r = ''; for (const w of l.split(' ')) { if (q.measureText(r + w).width > 826) { q.fillText(r, 36, y); y += 42; r = ''; } r += w + ' '; } q.fillText(r, 36, y); y += 58; }
  const b = new THREE.Group(), k = new Build(); k.box('#3d4244', 0.08, 2.15, 0.08, -0.86, -0.3, -0.06).box('#3d4244', 0.08, 2.15, 0.08, 0.86, -0.3, -0.06).box('#3d4244', 1.8, 1.3, 0.05, 0, 0.72, -0.04); b.add(k.mesh(M.metal()), put(picture(c, 1.72, 1.22, { day: 0.06, night: 0.35 }), 0, 1.37, 0.005)); put(b, x, 0, z, yaw); g.add(b);
}
/** A naturalist in stone: long coat, one hand at the lapel, a book in the other. Nobody in particular. */
function scholar(k, x, y, z, s, i) {
  k.at(x, y, z).box(S2, 1.1, 0.35, 1.0, 0, 0, 0); const c = '#cfc6b4'; k.lathe(c, [[0.52, 0.35], [0.46, 0.9], [0.4, 1.5], [0.46, 2.05], [0.42, 2.2], [0.26, 2.36], [0.1, 2.44], [0.1, 2.6]].map(([r, h]) => [r * s, 0.35 + (h - 0.35) * s]), 0, 0, 0, 12).ball(c, 0.21 * s, 0, 0.35 + 2.42 * s, 0.04, 12).ball(c, 0.16 * s, 0, 0.35 + 2.27 * s, 0.12, 8);
  const Y = h => 0.35 + (h - 0.35) * s; k.bar(c, [-0.44 * s, Y(2.15), 0], [-0.5 * s, Y(1.6), 0.18 * s], 0.2 * s).bar(c, [-0.5 * s, Y(1.6), 0.18 * s], [(i === 1 ? -0.1 : -0.3) * s, Y(i === 1 ? 1.95 : 1.4), 0.42 * s], 0.17 * s).bar(c, [0.44 * s, Y(2.15), 0], [0.52 * s, Y(1.55), 0.1 * s], 0.2 * s).bar(c, [0.52 * s, Y(1.55), 0.1 * s], [0.26 * s, Y(1.45), 0.44 * s], 0.17 * s).box(S2, 0.34 * s, 0.4 * s, 0.1 * s, 0.24 * s, Y(1.35), 0.5 * s); k.at();
}
/** The middle: portal, two orders of double columns, the figures. */
function risalit(k, d, f) {
  const W = 1.4; f.wall([-8.7, W], [8.7, W], G, 16.6, S, 'great', { st: 8.4, bay: 5.8 }); f.wall([-8.7, W], [8.7, W], 16.6, 25, S, 'great', { st: 8.4, bay: 5.8 }); for (const s of [-1, 1]) f.wall(s < 0 ? [-8.7, -0.4] : [8.7, W], s < 0 ? [-8.7, W] : [8.7, -0.4], 0, 25, S, 'blind');
  for (const x of [-5.8, 0, 5.8]) { const o = x ? 2.5 : 3.3; k.arch(S, 5.8, G, o, x ? 4.1 : 4.3, 1.15, x, 0, W); d.box('#2a3338', o, 6.2, 0.06, x, 0, W + 0.02); k.box(S2, 0.7, 0.9, 0.35, x, (x ? 4.1 : 4.3) + o / 2 - 0.1, W + 1.1); for (const q of [-1, 0, 1]) k.box('#4b3726', 0.1, x ? 5 : 5.6, 0.12, x + q * o * 0.27, 0, W + 0.1); k.box('#4b3726', o, 0.2, 0.14, x, 3.7, W + 0.1); if (x) k.box(S, o, 1.7, 1, x, 0, W); }
  for (let y = 0.9; y < G - 0.4; y += 0.92) for (const [x, b] of y < 4.2 ? [[-7.9, 1.7], [-3.1, 2.9], [3.1, 2.9], [7.9, 1.7]] : y > 6.3 ? [[0, 17.4]] : [[-8.1, 1.2], [-3, 1.5], [3, 1.5], [8.1, 1.2]]) k.box('#958a77', b, 0.045, 0.02, x, y, W + 1.15);
  k.box('#4b3726', 3.3, 3.7, 0.1, 0, 0.75, W + 0.12).box('#2a3338', 1, 2, 0.12, -0.78, 1.5, W + 0.13).box('#2a3338', 1, 2, 0.12, 0.78, 1.5, W + 0.13);
  k.box(S2, 18, 0.75, 1.9, 0, G, W + 0.6).box(S2, 18.5, 0.22, 2.2, 0, G + 0.75, W + 0.7);
  for (const c of [-7.95, -2.9, 2.9, 7.95]) { for (const [y, h, r] of [[10, 5.75, 0.36], [18.2, 5.3, 0.33]]) { k.box(S2, 1.95, 1, 0.95, c, y - 1, W + 0.95); for (const s of [-0.48, 0.48]) k.columns('#d3cab9', 1, 1, r, h, c + s, y, W + 0.95, 'corinth'); k.box(S2, 2.05, 0.9, 1.15, c, y + h, W + 0.85); } }
  k.box(S2, 17.9, 0.5, 0.7, 0, 15.95, W + 0.35).box(S2, 18.3, 0.2, 1.75, 0, 16.65, W + 0.6).box(S2, 17.9, 0.6, 0.75, 0, 23.6, W + 0.35).box(S2, 18.6, 0.35, 1.9, 0, 24.4, W + 0.65).box(S2, 19, 0.3, 2.3, 0, 24.75, W + 0.7); for (let i = 0; i < 23; i++) k.box(S2, 0.3, 0.3, 0.4, (i - 11) * 0.8, 24.12, W + 1.4);
  [-5.42, 0, 5.42].forEach((x, i) => { k.box(S2, 1.5, 0.6, 1.1, x, 16.85, W + 0.75); scholar(k, x, 17.45, W + 0.8, i === 1 ? 1.12 : 1.04, i); });
  k.box(S, 17.4, 2.9, 1.2, 0, 25, W - 0.6).box(S2, 18, 0.35, 1.7, 0, 27.9, W - 0.5); for (const c of [-7.95, -2.9, 2.9, 7.95]) k.box(S2, 1.7, 2.2, 0.2, c, 25.3, W + 0.05);
  // landing and steps
  for (let i = 0; i < 5; i++) k.box(i ? '#b9b4a9' : '#c4bfb4', 13 + i * 0.7, 0.8 - i * 0.16, 1.9 + i * 0.4, 0, 0, 2.55 + (1.9 + i * 0.4) / 2); for (const s of [-1, 1]) k.box(S2, 0.9, 1.3, 2.2, s * 8.1, 0, 3.6).box(S2, 1.1, 0.16, 2.4, s * 8.1, 1.3, 3.6);
}
/** What you only see close by: ledges, cornices, pilasters. */
function relief(r, E) {
  for (const [e, front, top, bar] of E) {
    if (front) {
      r.on(e, 0, e.l, 0, 1.5, 0.22, DARK); r.on(e, -0.1, e.l + 0.1, G - 0.35, G + 0.05, 0.3, S2); r.on(e, 0, e.l, G + 0.05, G + 0.75, 0.12, S2); r.on(e, -0.1, e.l + 0.1, F1 - 0.35, F1 + 0.05, 0.3, S2); cornice(r, e, 25.1, S2, { d: 0.95 }); const n = Math.max(1, Math.round(e.l / 4));
      for (let i = 0; i <= n; i++) for (const [a, b] of [[G + 0.75, F1 - 0.35], [F1 + 0.05, 23.6]]) { const u = Math.min(e.l - 0.45, Math.max(0.45, i * e.l / n)), w = i && i < n ? 0.32 : 0.42; r.on(e, u - w, u + w, a, b, 0.24, S2); r.on(e, u - w - 0.1, u + w + 0.1, b - 0.55, b, 0.36, S2); r.on(e, u - w - 0.08, u + w + 0.08, a, a + 0.4, 0.32, S2); }
    } else { r.on(e, 0, e.l, G - 0.2, G + 0.1, 0.16, PIL, 0, true); r.on(e, 0, e.l, F1 - 0.2, F1 + 0.1, 0.14, PIL, 0, true); r.on(e, -0.1, e.l + 0.1, top - 0.1, top + 0.45, 0.5, S2, 0, e.l < 3); if (bar) r.on(e, 0, e.l, 0, 1.3, 0.14, DARK, 0, true); }
  }
}
/** Steps, paths, low beds behind kerbs, benches: the forecourt between the three palaces. */
function forecourt(g) {
  const k = new Build(), P = '#a59d92', C = '#c9c6bd'; k.box(P, 5.4, 0.07, 33.4, 0, 0, 23.4).box(P, 27, 0.06, 5.8, 0, 0, 8.6).box(P, 66, 0.06, 2.4, 0, 0, 31.4); const L = [], cols = ['#3d5530', '#475f34', '#35492a', '#566b3b'];
  for (const s of [-1, 1]) for (const [a, b] of [[24.2, 29.6], [33.2, 38.4]]) { const w = 28.6, x = s * (3.4 + w / 2), d = b - a, z = (a + b) / 2; k.box(C, w, 0.42, 0.28, x, 0, a).box(C, w, 0.42, 0.28, x, 0, b).box(C, 0.28, 0.42, d, x - w / 2, 0, z).box(C, 0.28, 0.42, d, x + w / 2, 0, z).box('#4b5a30', w - 0.3, 0.34, d - 0.3, x, 0, z); for (let i = 0; i < 31; i++) for (let j = 0; j < 6; j++) { const n = i * 6 + j + a * 9 + s * 31; L.push([x - w / 2 + 0.6 + i * 0.92 + (rnd(n) - 0.5) * 0.7, 0.36 + rnd(n, 1) * 0.16, a + 0.5 + j * (d - 1) / 5 + (rnd(n, 2) - 0.5) * 0.6, rnd(n, 3) * 6, 0.4 + rnd(n, 4) * 0.45, 0.28 + rnd(n, 5) * 0.34, 0.4 + rnd(n, 6) * 0.45, cols[(rnd(n, 7) * 4) | 0]]); } }
  for (const [x, z, y] of [[-6.4, 13.4, PI], [6.4, 13.4, PI], [-12, 13.4, PI], [12, 13.4, PI], [-9, 30.4, 0], [9, 30.4, 0]]) { k.at(x, 0, z, y); for (let i = 0; i < 4; i++) k.box('#7a5b3c', 2, 0.05, 0.1, 0, 0.44, -0.18 + i * 0.13); for (let i = 0; i < 3; i++) k.box('#7a5b3c', 2, 0.1, 0.04, 0, 0.58 + i * 0.14, -0.28); for (const s of [-0.85, 0.85]) k.box('#3a3d3e', 0.07, 0.46, 0.46, s, 0, 0).box('#3a3d3e', 0.07, 0.9, 0.06, s, 0, -0.26); k.at(); }
  for (const s of [-1, 1]) k.cyl('#3a3d3e', 0.09, 0.06, 4.2, s * 3.9, 0, 15, 8).cyl('#3a3d3e', 0.2, 0.14, 0.5, s * 3.9, 0, 15, 8); g.add(k.mesh(M.stone())); const l = new Build(); for (const s of [-1, 1]) { l.ball('#ffe6b8', 0.24, s * 3.9, 4.35, 15, 10); l.box('#ffe6b8', 0.26, 0.5, 0.2, s * 2.15, 3.5, 2.72); } g.add(l.mesh(M.glow(), false)); g.add(many(new THREE.IcosahedronGeometry(0.9, 0), leaf(), L));
  board(g, 5.2, 11.2, 0, 'Museum für Naturkunde', ['Built by August Tiede and opened in 1889, in the middle of three palaces for science. The collection holds about 30 million things that were once alive, or fell from the sky.', 'In the glass court stands Giraffatitan brancai, 13.27 metres high. Hundreds of people in what is now Tanzania dug the bones out and carried them to the coast, from 1909 to 1913.', 'In February 1945 bombs tore down the east wing. For 65 years it stood as a ruin.', 'Tuesday to Sunday. On Mondays only the beetles are in.'], '#6b4a2a');
}

/** The two palaces left and right (Invalidenstraße 44, once the Bergakademie, and 42, once the Landwirtschaftliche Hochschule): the same storeys, a glass court, corner pavilions with their own roofs. */
export function makePalaces(g) {
  const f = new Faces(), r = new Relief(), k = new Build(), d = new Build();
  const front = (e, c, l) => { f.wall(e.a, e.b, 0, 7.7, c, 'ground', { st: 7.7, bay: 4.15 }); f.wall(e.a, e.b, 7.7, 15.6, c, 'first', { st: 7.9, bay: 4.15 }); f.wall(e.a, e.b, 15.6, 23.9, c, 'second', { st: 8.3, bay: 4.15 }); if (e.l < 1.2) return; r.on(e, 0, e.l, 0, 1.4, 0.2, DARK); r.on(e, -0.1, e.l + 0.1, 7.4, 7.8, 0.28, l); r.on(e, -0.1, e.l + 0.1, 15.3, 15.7, 0.26, l); cornice(r, e, 24, l, { d: 0.85, blocks: e.l > 5 ? 0.95 : 0 }); if (e.l < 9) return; const n = Math.round(e.l / 4.15); for (let i = 0; i <= n; i++) { const u = Math.min(e.l - 0.35, Math.max(0.35, i * e.l / n)); r.on(e, u - 0.3, u + 0.3, 7.8, 15.3, 0.2, l); r.on(e, u - 0.3, u + 0.3, 15.7, 22.6, 0.2, l); } };
  for (const [a, b, c, l, zinc, gl] of [[-120.5, -50.2, '#beb5a4', '#cdc5b5', '#a7b0b6', '#4f7f8c'], [50.2, 120.6, '#b3a48a', '#c2b59c', '#7f8783', '#7ea0a6']]) {
    const m = (a + b) / 2; for (const e of around(f, a, b, -26.8, 27.6, 0, 0.01, c, 'blind')) front(e, c, l); for (const x of [a + 4.8, b - 4.8]) for (const z of [-22.2, 23.2]) { around(f, x - 5.2, x + 5.2, z - 5.2, z + 5.2, 0, 0.01, c, 'blind').forEach(e => { if (e.n[0] * (x - m) > 0.1 || e.n[1] * z > 0.1) front(e, c, l); }); around(f, x - 5.2, x + 5.2, z - 5.2, z + 5.2, 23.9, 26.2, c, 'blind'); roof(f, x - 5.6, x + 5.6, z - 5.6, z + 5.6, 26.2, 2.4, zinc, 'seam', { hip: 5.5, flat: 0.1 }); k.box(l, 11, 0.35, 11, x, 26, z); }
    for (const [x, z, s] of [[a + 4.8, 28.9, 1], [b - 4.8, 28.9, 1]]) { k.box(l, 5.2, 0.5, 1.6, x, 7.4, z).box(c, 5, 7.4, 1.3, x, 0, z - 0.1).box(l, 5.2, 0.95, 0.25, x, 7.9, z + 0.6); d.box('#2a3338', 2.2, 4, 0.06, x, 2, z + 0.56); void s; } for (const s of [-1, 1]) for (const z of [-22.2, 23.2]) { const x = s < 0 ? a - 1.2 : b + 1.2; k.box(c, 1.6, 14, 5, x, 0, z).box(l, 1.9, 0.5, 5.3, x, 14, z).box(l, 1.9, 0.4, 5.3, x, 7.4, z); for (const y of [2.2, 9]) d.box('#2a3338', 0.06, 4, 2.4, x + s * 0.8, y, z); }
    const x0 = a + 17, x1 = b - 17, z0 = -11, z1 = 13; roof(f, a, b, 12.8, 27.7, 24.1, 1.5, zinc, 'seam', { hip: 2 }); roof(f, a, b, -26.9, -10.8, 24.1, 1.5, zinc, 'seam', { hip: 2 }); roof(f, a, x0, -20, 20, 24.1, 1.4, zinc); roof(f, x1, b, -20, 20, 24.1, 1.4, zinc); around(f, x0, x1, z0, z1, 16.5, 20.4, '#cfe0e0', 'attic', { st: 3.9 }, true); around(f, x0, x1, z0, z1, 20.4, 24.4, '#e6e6e0', 'attic', { st: 4 }, true); roof(f, x0, x1, z0, z1, 17, 3.2, gl, 'lattice', { hip: 9, flat: 0.2 });
    k.arch(l, 5.4, 7.6, 2.8, 4, 0.9, m, 0, 27.5).box('#4b3726', 2.8, 5.2, 0.1, m, 0, 27.7).box(l, 6, 0.4, 1.5, m, 7.6, 28.2); for (let i = 0; i < 6; i++) k.cyl('#bdb6a8', 7 - i * 0.72, 7 - i * 0.72, 0.15 * (i + 1), m, 0, 27.9, 28);
  }
  around(f, -120, -99.5, -62.6, -33, 0, 0.01, SIDE, 'wall').concat(around(f, -120, -107.3, -34, -26.5, 0, 0.01, SIDE, 'wall')).forEach((e, i) => { if (i !== 4 && i !== 6) front(e, '#b9ad98', '#c6bdac'); }); roof(f, -120.2, -99.3, -62.8, -32.8, 24, 1.6, '#a7b0b6'); roof(f, -120.2, -107, -33.5, -26, 24, 1.2, '#a7b0b6');
  const near = new THREE.Group(), L = new THREE.LOD(); near.add(r.mesh()); L.addLevel(near, 0); L.addLevel(new THREE.Group(), 260); g.add(L, f.mesh(), k.mesh(M.stone()), d.mesh(M.glass()));
}

export function makeNature(g) {
  const f = new Faces(), E = [];
  for (const L of WALLS) for (let i = 0; i + 3 < L.length; i += 2) {
    const a = [L[i] / 10, L[i + 1] / 10], b = [L[i + 2] / 10, L[i + 3] / 10], e = edge(a, b), u = (a[0] + b[0]) / 2, w = (a[1] + b[1]) / 2; if (!(e.l > 0.06) || (Math.abs(u) < 8.8 && w > -0.3)) continue;
    const front = w > -0.6 || (w > -23.4 && Math.abs(u) > 28), top = u < -50 && w < -92.6 ? 20.2 : TOP, thin = e.l < 2.05, cast = u > 50 && w < -67 && rnd(Math.round(u), Math.round(w)) > 0.45, c = front ? S : thin ? PIL : cast ? '#aeaca5' : SIDE;
    if (front) { f.wall(a, b, 0, G, S, 'ground', { st: G }); f.wall(a, b, G, F1, S, 'first', { st: G }); f.wall(a, b, F1, 25, S, 'second', { st: 8.6 }); } else { const s = top < 21 ? 6.75 : 0, y1 = s || G, y2 = s ? s * 2 : F1; f.wall(a, b, 0, y1, thin ? PIL : c, thin ? 'rustwall' : 'bground', { st: y1, bay: 4.4 }); f.wall(a, b, y1, y2, c, thin ? 'blind' : cast ? 'cast' : 'bfirst', { st: y2 - y1, bay: 4.4 }); f.wall(a, b, y2, top + 0.2, c, thin ? 'blind' : cast ? 'cast' : 'bfirst', { st: top - y2, bay: 4.4 }); }
    E.push([e, front && e.l > 3, top, e.l > 2]);
  }
  // front bar, white, with the higher middle; the glass court; the four sides round it
  roof(f, -32.7, 32.7, -19.6, 0.1, 25.1, 1, WHITE, 'seam', { hip: 6, flat: 3 }); around(f, -8.7, 8.7, -11, 0.9, 25, 28, S, 'blind'); roof(f, -9.1, 9.1, -11.4, 2, 28.25, 1.9, WHITE, 'seam', { hip: 5.5, flat: 0.1 });
  for (const [a, b, c] of [[-29.6, -11.3, SLATE], [11.3, 29.5, GREY]]) { roof(f, a, b, -51, -19.4, 24.6, 1.9, c); } around(f, -11.3, 11.3, -50, -19.5, 16.8, 20.8, '#c9b796', 'attic', { st: 4 }, true); around(f, -11.3, 11.3, -50, -19.5, 20.8, 24.7, '#e6e4dc', 'attic', { st: 3.9 }, true); roof(f, -11.3, 11.3, -50, -19.5, 17.2, 3.9, '#c3cfca', 'lattice', { hip: 10.5, flat: 0.2 });
  // the long house across, the wings with their courts behind it
  roof(f, -70.2, 70.4, -67.7, -49.7, 24.6, 2.1, GREY, 'seam', { hip: 6 }); roof(f, -29.6, 70.4, -124.6, -112.6, 24.2, 1.6, GREY); for (const [a, b, c, h] of [[-29.8, -11, -136, 2], [10.6, 29.6, -140, 2], [51.4, 70.6, -134, 2.1]]) roof(f, a, b, c, -60, 24.5, h, b > 60 ? '#777d78' : GREY, 'seam'); roof(f, -70, -51.4, -92.5, -60, 24.5, 2, SLATE); roof(f, -69.4, -51.7, -104.6, -92.4, 20.3, 0.6, SLATE); around(f, -69.3, -51.8, -92.6, -92.3, 19, 25, SIDE, 'wall'); roof(f, -11.6, 11.3, -93.1, -67.4, 4.6, 2.4, '#9aa3a4'); f.wall([11.3, -93.2], [-11.6, -93.2], 0, 5, '#cbc4b4', 'wall');
  // glass tents on the corners of the long house
  for (const [x, c] of [[-20.6, '#d5dddc'], [20.6, '#8fbcb2']]) { const P = Array.from({ length: 8 }, (_, i) => [x + Math.sin((i + 0.5) * PI / 4) * 9.6, -58.8 + Math.cos((i + 0.5) * PI / 4) * 9.6]); for (let i = 0; i < 8; i++) { const a = P[i], b = P[(i + 1) % 8]; f.wall(a, b, 24.6, 26.9, '#6d6a66', 'seam'); } f.face(P.map(p => [p[0], 26.9, p[1]]), '#6d6a66', 'seam'); roof(f, x - 5.7, x + 5.7, -64.5, -53.1, 26.95, 3.1, c, 'lattice', { hip: 5.65, flat: 0.05 }); }
  const k = new Build(), d = new Build(); risalit(k, d, f); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -24 - (i >> 1) * 4.6; k.box('#c8cfd0', 1.1, 0.2, 1.5, s * 25, 25.8, z); if (s > 0) k.cyl('#9ba09c', 0.18, 0.18, 1.3, 14.5, 25.2, z, 6); } for (const z of [-54, -72, -84]) k.box('#c8cfd0', 1.6, 0.25, 2, 63.5, 26, z); for (const [x, z] of [[-24, -5], [-16, -9], [17, -6], [25, -10]]) k.box('#c3c8c9', 1.5, 0.35, 1, x, 26, z);
  const r = new Relief(); relief(r, E); const near = new THREE.Group(), L = new THREE.LOD(); const lt = sign('MUSEUM FÜR NATURKUNDE', 13.4, 0.62, { color: '#5a4c38', font: SERIF, night: 0.5 }); near.add(r.mesh(), put(lt, 0, G + 0.38, 3.03)); forecourt(near); L.addLevel(near, 0); L.addLevel(new THREE.Group(), 230); L.position.set(0, 0, 0); g.add(L, f.mesh(), k.mesh(M.stone()), d.mesh(M.glass()));
}
