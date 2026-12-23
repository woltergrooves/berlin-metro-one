// Berlin Life — kulturforum/forum: the west side of Potsdamer Straße. Philharmonie (Hans Scharoun, 1963) and Kammermusiksaal with every fold of their roofs · St.-Matthäus-Kirche (Friedrich August
// Stüler, 1846) · Staatsbibliothek (Scharoun, 1978) · the shell of the museum "berlin modern" as it stood at the end of 2026 (topping out October 2025) · memorial at Tiergartenstraße 4 ·
// the embassies of Japan and Italy. Outlines and heights from data.js. Works of art that are still protected are left out.
import { Build, M, sign, put, THREE } from '../kit.js';
import { Shell, skin, cell, parts, grow, half, inside, ledge, out, PI, rnd } from './lib.js';
import { detail } from './b_lib.js';
import { PHIL, KMS, STABI, MODERN, JAPAN, ITALY } from './data.js';

/** Every Shell becomes one mesh; 'plain' is the stone of the kit. */
export const show = (g, S) => { for (const [n, s] of S) g.add(s.mesh(n === 'plain' ? M.stone() : skin(n), n !== 'pane')); return g; };
const SERIF = '600 {s}px Georgia, "Times New Roman", serif', SANS = '700 {s}px "Helvetica Neue", Arial, sans-serif';
const GOLD = { g: { skin: 'gold', col: '#dcb868', roof: '#a9aba4', under: '#d8d5cb' }, w: { skin: 'white', col: '#e6e3da', roof: '#b3b3ad', under: '#e2dfd6' }, p: { skin: 'pane', col: '#c3c8c4', roof: '#9fb0b4' }, s: { skin: 'plain', col: '#c4c7c6', roof: '#a2a49f' }, d: { skin: 'plain', col: '#77797a', roof: '#77797a' }, b: { skin: 'plain', col: '#2b2d2f', roof: '#55585a' } };

const phil = { n: 'Philharmonie', x: -2647, z: 985, yaw: 0, far: 1500, near: 66, make(g) {
  const S = parts(PHIL, GOLD, { sag: 0.055, rim: '#e9e6dc' }), k = new Build(); show(g, S);
  // the canopy over the main entrance on its round columns, lettering on the edge, lamps underneath
  for (const [x, z] of [[-53.1, -8.7], [-47.3, -14.6], [-54, -6.2], [-44.2, -15.6]]) k.cyl('#e4e1d8', 0.34, 0.34, 2.75, x, 0, z, 12); g.add(k.mesh(M.stone()));
  const gl = new Build(); for (let i = 0; i < 9; i++) gl.box('#ffe9bd', 0.34, 0.05, 0.34, -55 + i * 1.35 + (i % 2) * 1.2, 2.64, -3.6 - i * 1.55 - (i % 2) * 0.6); g.add(gl.mesh(M.glow(), false)); g.add(put(sign('PHILHARMONIE', 9.5, 0.95, { color: '#2a2a28', font: SANS, day: 0, night: 0.55 }), -52.6, 3.75, -11.9, -PI / 2 - 0.72));
} };
const kms = { n: 'Kammermusiksaal', x: -2692, z: 1055, yaw: 0, far: 1000, near: 40, make(g) { show(g, parts(KMS, GOLD, { rim: '#e9e6dc' })); g.add(put(sign('KAMMERMUSIKSAAL', 8, 0.7, { color: '#2a2a28', font: SANS, day: 0, night: 0.5 }), -36.6, 3.6, 1, -PI / 2 - 0.24)); } };

// ── St. Matthäus: three naves side by side, each with its own saddle roof, brick in stripes; the slim tower stands in front of the middle one ──
export const CHURCH = { x: -2798.1, z: 1212.2, yaw: -20 * PI / 180, W: 21.1, D: 32.3, deck: 29.6, tz: -13.25 };
/** The tower has eight sides: outline at a distance r from its middle, in the axes of the church. */
export const octagon = r => out(Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * PI / 4; return [Math.sin(a) * r / Math.cos(PI / 8), CHURCH.tz + Math.cos(a) * r / Math.cos(PI / 8)]; }));
const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s; };
/** A round-arched window lying on a wall: surround of red brick, dark pane, a bar in the middle. ry = where it looks. */
function bow(k, gl, w, h, x, y, z, ry, { col = '#a5654a', d = 0.13, bar = true, pane = '#2c3236' } = {}) { const o = arch(w + 0.36, h + 0.18), i = arch(w, h); o.holes.push(new THREE.Path(i.getPoints(4).reverse())); const c = Math.cos(ry), s = Math.sin(ry), q = e => [x + s * e, z + c * e]; k.add(new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false, curveSegments: 4 }), col, x, y, z, ry); const [a, b] = q(0.035); gl.add(new THREE.ShapeGeometry(i, 4), pane, a, y, b, ry); if (bar) { const [e, f] = q(0.07); k.box('#4a3a30', 0.07, h - 0.1, 0.05, e, y, f, ry).box('#4a3a30', w, 0.06, 0.05, e, y + h * 0.55, f, ry); } }
export const matthaeus = { n: 'St.-Matthäus-Kirche', x: CHURCH.x, z: CHURCH.z, yaw: CHURCH.yaw, far: 1100, near: 34, make(g) {
  const b = new Shell(), t = new Shell(), k = new Build(), gl = new Build(), { W, D, tz, deck } = CHURCH, w = W / 3, E = 13.2, R = 17.9, Y = '#d2b482', RED = '#9a5038', a = W / 2, d = D / 2, roof = '#59645f';
  for (let i = 0; i < 3; i++) { const x0 = -a + i * w, xm = x0 + w / 2, x1 = x0 + w;   // gables at both ends, then the two slopes
    b.quad([x0, 0, d], [x1, 0, d], [x1, E, d], [x0, E, d], Y).tri([x0, E, d], [x1, E, d], [xm, R, d], Y).quad([x1, 0, -d], [x0, 0, -d], [x0, E, -d], [x1, E, -d], Y).tri([x1, E, -d], [x0, E, -d], [xm, R, -d], Y);
    for (const s of [-1, 1]) { const x = s < 0 ? x0 - (i ? 0 : 0.35) : x1 + (i === 2 ? 0.35 : 0), h = E - (x < -a || x > a ? 0.3 : 0); if (s < 0) t.quad([x, h, d + 0.3], [xm, R + 0.12, d + 0.3], [xm, R + 0.12, -d - 0.3], [x, h, -d - 0.3], roof); else t.quad([xm, R + 0.12, d + 0.3], [x, h, d + 0.3], [x, h, -d - 0.3], [xm, R + 0.12, -d - 0.3], roof); for (const z of [d + 0.18, -d - 0.18]) k.bar(RED, [s < 0 ? x0 : x1, E - 0.25, z], [xm, R - 0.2, z], 0.36, 0.3); }
    // apse
    const r = i === 1 ? 3.1 : 2.55, h = i === 1 ? 9.4 : 7.6; for (let q = 0; q < 10; q++) { const u = q / 10 * PI, v = (q + 1) / 10 * PI, p = c => [xm - Math.cos(c) * r, d + Math.sin(c) * r], A = p(u), B = p(v); b.wall(A, B, 0, h, Y); t.tri([A[0], h, A[1]], [B[0], h, B[1]], [xm, h + r * 0.62, d], roof); } for (const u of [-0.75, 0, 0.75]) bow(k, gl, 0.95, i === 1 ? 4.2 : 3, xm + Math.sin(u) * r, 2.4, d + Math.cos(u) * r, u);
    if (i !== 1) { bow(k, gl, 1.7, 3.3, xm, 0.1, -d, PI, { pane: '#4a3020', d: 0.4 }); bow(k, gl, 1.25, 4.4, xm - 1.05, 5.6, -d, PI); bow(k, gl, 1.25, 4.4, xm + 1.05, 5.6, -d, PI); } bow(k, gl, 0.9, 1.7, xm, 13.1, i === 1 ? d : -d, i === 1 ? 0 : PI, { bar: false }); }
  for (const s of [-1, 1]) { b.wall(s < 0 ? [-a, -d] : [a, d], s < 0 ? [-a, d] : [a, -d], 0, E, Y); for (let i = 0; i < 6; i++) { const z = -d + (i + 0.5) * D / 6, ry = s * PI / 2; k.box(Y, 0.42, E - 0.6, 0.75, s * (a + 0.12), 0, z - D / 12); for (const e of [-0.95, 0.95]) bow(k, gl, 1.05, 1.9, s * a, 1.9, z + e, ry); bow(k, gl, 1.25, 5.2, s * a, 6, z - 0.95, ry); bow(k, gl, 1.25, 5.2, s * a, 6, z + 0.95, ry); } k.box(RED, 0.5, 0.4, D + 0.2, s * (a + 0.1), E - 0.55, 0).box('#8d877b', 0.3, 0.9, D + 0.2, s * (a + 0.08), 0, 0); }
  // tower: square below, eight-sided above the roofs, belfry with an opening on each side, the gallery round it, the pointed roof
  const R0 = 2.15, S = [[-2.3, tz - 2.3], [2.3, tz - 2.3], [2.3, tz + 2.3], [-2.3, tz + 2.3]], T = octagon(R0), loop = (P, f) => P.forEach((p, i) => f(p, P[(i + 1) % P.length])); b.ring(out(S), 0, 17.6, Y).ring(T, 17.6, deck + 4.6, Y); t.cap(out(S), 17.6, roof);
  for (const [r, y, h, w] of [[2.2, 18.4, 0.45, 0.4], [2.2, 23.6, 0.4, 0.36], [2.3, deck - 0.3, 0.5, 0.7], [2.25, deck + 4.75, 0.45, 0.5]]) loop(octagon(r), (p, q) => ledge(k, RED, [p[0], y, p[1]], [q[0], y, q[1]], h, w)); loop(S, (p, q) => ledge(k, RED, [p[0], 17.6, p[1]], [q[0], 17.6, q[1]], 0.45, 0.4)); bow(k, gl, 2.1, 4.6, 0, 0.1, tz - 2.3, PI, { pane: '#4a3020', d: 0.55 }); for (const y of [7.4, 13.2]) bow(k, gl, 0.8, 2.6, 0, y, tz - 2.3, PI);
  for (let i = 0; i < 8; i++) { const w = i * PI / 4, x = Math.sin(w) * R0, z = tz + Math.cos(w) * R0; bow(k, gl, 0.74, 3.2, x, deck + 0.5, z, w, { bar: false, pane: '#17191a' }); if (i % 2 === 0) bow(k, gl, 0.62, 2.4, x, 19.9, z, w); else bow(k, gl, 0.5, 1.7, x, 25, z, w, { bar: false }); }
  k.slab('#8d877b', octagon(3.1), 0.28, deck - 0.28); loop(octagon(3), (p, q) => { for (const y of [0.6, 1.12]) ledge(k, '#2b2f30', [p[0], deck + y, p[1]], [q[0], deck + y, q[1]], 0.05); for (let i = 0; i < 5; i++) k.box('#2b2f30', 0.03, 1.1, 0.03, p[0] + (q[0] - p[0]) * i / 5, deck, p[1] + (q[1] - p[1]) * i / 5); });
  loop(octagon(2.45), (p, q) => t.tri([p[0], deck + 4.7, p[1]], [q[0], deck + 4.7, q[1]], [0, deck + 11.2, tz], '#4f5f59')); k.cyl('#c9a24a', 0.05, 0.05, 1.2, 0, deck + 11, tz, 6).box('#c9a24a', 0.6, 0.08, 0.08, 0, deck + 11.7, tz);
  g.add(b.mesh(skin('stripe')), t.mesh(M.stone())); detail(g, 380, [k.mesh(M.stone()), gl.mesh(M.glass(), false)]); g.add(put(sign('ST. MATTHÄUS\nKunst und Kirche', 1.3, 0.7, { color: '#3a332a', bg: '#ece6d8', font: SERIF, night: 0.4 }), -4.6, 1.7, -d - 0.12, PI));
} };

// ── Staatsbibliothek: the long golden body of the book stacks, the reading rooms lying in front of it like a landscape ──
const STYLE = { g: { skin: 'stack', col: '#b9985a', roof: '#a9a396' }, w: { skin: 'ribbon', col: '#d3cfc3', roof: '#8f9490' }, r: { skin: 'ribbon', col: '#c9c1ae', roof: '#8f9490' }, p: { skin: 'pane', col: '#cbc7bb', roof: '#9a9c97', under: '#cbc7bb' } };
const stabi = { n: 'Staatsbibliothek', x: -2585, z: 1290, yaw: 0, far: 1300, near: 72, make(g) {
  const S = parts(STABI, STYLE), k = new Build(), gl = new Build(); show(g, S);
  // round skylights over the reading rooms, vents on the stacks, the canopy at the entrance, the sculpture-free forecourt
  for (let i = 0; i < 46; i++) { const u = rnd(i) * 60 - 34, v = rnd(i, 1) * 24 - 12, x = -8 + u * 0.35 + v * 0.93, z = 6 + u * 0.93 - v * 0.35; if (x > 6 || x < -24 || Math.hypot(x + 5, z) > 32) continue; k.cyl('#d8d5ca', 0.95, 0.8, 0.7, x, 25.5, z, 12); gl.cyl('#5b7078', 0.78, 0.5, 0.35, x, 26.2, z, 12); }
  for (let i = 0; i < 9; i++) k.box('#a58c50', 5, 1.6, 3.4, 32 - i * 1.4 + (i > 4 ? -4 : 0), 46.6, -30 + i * 7.6, 0.24); g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false)); g.add(put(sign('STAATSBIBLIOTHEK\nZU BERLIN', 9, 1.7, { color: '#2b2a26', font: SANS, day: 0, night: 0.5 }), -53.4, 7.2, 5.6, -PI / 2 + 0.36));
} };

// ── berlin modern: a barn of a museum, for the time being a shell: brick lattice halfway up, scaffolding, the big saddle roof with its trusses and tarpaulins ──
const modern = { n: 'Baustelle berlin modern', x: -2731, z: 1199, yaw: 0, far: 1000, near: 52, make(g) {
  const P = [], v = MODERN[0].slice(5); for (let i = 0; i < v.length; i += 2) P.push([v[i] / 10, v[i + 1] / 10]); const t = 71 * PI / 180, ax = [Math.cos(t), Math.sin(t)], nx = [-ax[1], ax[0]], o = [0, 0], H = (x, z) => 18.6 - Math.abs(x * nx[0] + z * nx[1]) * 0.24, b = new Shell(), r = new Shell(), k = new Build(), c = { ...cell('raw') };
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 10)), at = f => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; for (let j = 0; j < n; j++) { const A = at(j / n), B = at((j + 1) / n), y = Math.min(H(...A), H(...B)) - 0.5; b.wall(A, B, 0, y, '#a9a69d', { ...c, y2: y }); b.wall(A, B, y, H(...A), '#8f8c84', { n: 0, y2: H(...B) }); if (rnd(i, j) > 0.35) { const w = 1.2 + rnd(j, i) * 5, m = grow([A, B, [0, 0]], 0.35); r.wall(m[0], m[1], 0, w, '#8a5a44'); } } });
  // the roof: every triangle of the outline is cut along the ridge, so that the notch for the old plane tree stays open
  const roof = (Q, up, dn, cols) => { for (const t of THREE.ShapeUtils.triangulateShape(Q.map(p => new THREE.Vector2(...p)), [])) for (const s of [1, -1]) { const F = half(t.map(i => Q[i]), o, [nx[0] * s, nx[1] * s]); if (F.length > 2) r.cap(F, (x, z) => H(x, z) + (up ? 0.1 : -0.25), up ? cols[s > 0 ? 0 : 1] : dn, !up); } }; roof(grow(P, 0.6), true, null, ['#b9bcb8', '#aeb2ae']); roof(P, false, '#6f655a');
  // rafters over the roof, tarpaulins here and there, scaffolding along the street
  for (let u = -60; u <= 74; u += 5.2) for (const s of [1, -1]) { const at = q => [ax[0] * u + nx[0] * s * q, ax[1] * u + nx[1] * s * q]; let q0 = -1, q1 = 0; for (let q = 0.3; q < 48; q++) if (inside(P, ...at(q))) { if (q0 < 0) q0 = q; q1 = q; } else if (q0 >= 0) break; if (q1 - q0 < 4) continue; const e = at(q0), f = at(q1); k.bar('#8b7a5e', [e[0], H(...e) + 0.25, e[1]], [f[0], H(...f) + 0.25, f[1]], 0.3); }
  for (let i = 0; i < 7; i++) { const u = -44 + i * 13, s = i % 2 ? 1 : -1, e = [ax[0] * u + nx[0] * s * 13, ax[1] * u + nx[1] * s * 13]; if ([[-4, -3], [4, -3], [4, 3], [-4, 3]].some(([a, c]) => !inside(P, e[0] + ax[0] * a + nx[0] * c, e[1] + ax[1] * a + nx[1] * c))) continue; const y = H(...e) + 0.75; k.box(i % 3 ? '#6b87a0' : '#d8d9d4', 8, 0.12, 6, e[0], y, e[1], -t); }
  const side = [[-15.7, -69.8], [55.7, -45.3]], n2 = [side[1][0] - side[0][0], side[1][1] - side[0][1]], L2 = Math.hypot(...n2), d = [n2[0] / L2, n2[1] / L2], q = [d[1], -d[0]]; for (let i = 0; i <= 24; i++) { const u = i / 24 * L2; for (const e of [1.2, 2.5]) k.box('#b4b8b8', 0.07, 13, 0.07, side[0][0] + d[0] * u + q[0] * e, 0, side[0][1] + d[1] * u + q[1] * e); } for (let y = 2; y < 13; y += 2.15) { const m = [side[0][0] + n2[0] / 2 + q[0] * 1.85, side[0][1] + n2[1] / 2 + q[1] * 1.85]; k.box('#9c7d52', L2, 0.08, 1.2, m[0], y, m[1], -Math.atan2(d[1], d[0])).box('#b4b8b8', L2, 0.05, 0.05, m[0] + q[0] * 0.65, y + 1, m[1] + q[1] * 0.65, -Math.atan2(d[1], d[0])); }
  g.add(b.mesh(skin('raw')), r.mesh(M.stone()), k.mesh(M.stone()));
} };

// ── Tiergartenstraße 4: the light blue glass wall and the long desk where you read ──
export const T4 = { x: -2652, z: 919, yaw: -(PI / 2 + 0.2) };
const t4 = { n: 'Tiergartenstraße 4', x: T4.x, z: T4.z, yaw: T4.yaw, far: 420, near: 30, make(g) {
  const k = new Build(), c = new Build(); k.box('#55585a', 34, 0.05, 9, 0, 0.1, 1).box('#3f4244', 24.4, 0.14, 0.5, 0, 0.1, 0); c.box('#6fb7dd', 24, 3.1, 0.1, 0, 0.2, 0); for (let i = 1; i < 8; i++) k.box('#dfeaf0', 0.03, 3.1, 0.12, -12 + i * 3, 0.2, 0); k.box('#4a4d4f', 27, 0.5, 0.35, 0, 0.1, 5.2); const top = new THREE.BoxGeometry(27, 0.06, 0.85).rotateX(0.5); k.add(top, '#5c6062', 0, 0.78, 5.2); for (let i = 0; i < 9; i++) { const p = new THREE.BoxGeometry(2.3, 0.02, 0.62).rotateX(0.5); k.add(p, '#d9dcd8', -12 + i * 3, 0.825, 5.215); } g.add(k.mesh(M.stone()), c.mesh(M.clear(), false));
} };

// ── Two embassies at Tiergartenstraße, both built around 1940 and reopened after 2000 ──
const flag = (k, x, z, H, cols, disc) => { k.cyl('#c9cccd', 0.07, 0.05, H, x, 0, z, 8); if (disc) { k.box('#f4f3ee', 2.4, 1.6, 0.04, x + 1.25, H - 1.9, z); for (const s of [-1, 1]) k.add(new THREE.CircleGeometry(0.48, 20), '#b5162b', x + 1.25, H - 1.1, z + s * 0.03, s < 0 ? PI : 0); } else cols.forEach((c, i) => k.box(c, 0.8, 1.6, 0.04, x + 0.45 + i * 0.8, H - 1.9, z)); };
const japan = { n: 'Botschaft von Japan', x: -3443, z: 1050, yaw: 0, far: 700, near: 50, make(g) {
  const S = parts(JAPAN, { s: { skin: 'calm', col: '#d8cfba', roof: '#8b8a82' } }), k = new Build(), y = 18.3 * PI / 180; show(g, S); k.at(-16.6, 0, -41.1, PI + 0 - -y); k.box('#cfc5ae', 47, 0.7, 0.8, 0, 15.9, 0.1).box('#b9af98', 47.4, 1, 0.5, 0, 0, 0.15); k.box('#ded5c1', 9, 9.4, 1.6, 0, 0, 0.5).box('#3a332c', 4.4, 5.6, 0.2, 0, 0.4, 1.35).box('#bfb59d', 10, 0.8, 2.2, 0, 9.4, 0.7).box('#cfc5ae', 7, 0.4, 3, 0, 0, 1.9); for (const s of [-1, 1]) k.box('#b9af98', 0.8, 9.4, 0.3, s * 3.4, 0, 1.4); k.at(); flag(k, -19, -47.6, 13, null, true); g.add(k.mesh(M.stone()));
} };
const italy = { n: 'Botschaft von Italien', x: -3337, z: 1046, yaw: 0, far: 700, near: 46, make(g) {
  const S = parts(ITALY, { r: { skin: 'villa', col: '#b98270', roof: '#7a7468' } }), k = new Build(), y = 18.7 * PI / 180, T = '#d9cdb4'; show(g, S); k.at(11.7, 0, -38.2, PI + y); k.box('#a99e88', 21.6, 1.1, 5.4, 0, 0, 2.5).columns(T, 6, 3.5, 0.62, 13.4, 0, 1.1, 4.2, 'doric').box(T, 21.4, 1.7, 5.6, 0, 14.5, 2.4).box('#c2b69d', 22, 0.5, 6.2, 0, 16.2, 2.5).box('#8a5546', 19.6, 13, 0.1, 0, 1.2, 0.12).box('#2c2a28', 3, 6.2, 0.2, 0, 1.2, 0.2); for (const s of [-1, 1]) k.box('#2c2a28', 1.9, 4.6, 0.2, s * 5.8, 2, 0.2).box(T, 2.5, 0.35, 0.4, s * 5.8, 6.7, 0.2); k.stairs('#a99e88', 9, 6, 0, 0, 7.1, 0.18, 0.32); k.at(); flag(k, 22.5, -45, 13, ['#2f7d4a', '#f1efe8', '#b8322e']); g.add(k.mesh(M.stone()));
} };
export const FORUM = [phil, kms, matthaeus, stabi, modern, t4, japan, italy];
