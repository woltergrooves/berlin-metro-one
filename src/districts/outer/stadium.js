// Berlin Life — outer/stadium: the Olympiastadion (1936, Werner March; roof 2004), the gate towers around it and the bell tower on the Maifeld.
// Two rings of limestone pillars, a gallery between them, two rings of seats, the light roof on slender steel trees, open in the west at the Marathon gate.
// The symbols of 1936 are left out. Shape: bowl.js. Numbers: OpenStreetMap, the survey of 2024 and published sizes.
import { M, Build, sign, put, THREE } from '../kit.js';
import { Raw, mat, mix, clamp } from './lib.js';
import { CX, CZ, YAW, BAYS, GATE, ring, span, open, ground, lift, LOW, UP } from './bowl.js';

const STONE = '#cfc5ad', STONE2 = '#c2b79d', DARK = '#8f8877', STEP = '#aaa69b', STEP2 = '#97938a', SEAT = '#a3a5a1', SEAT2 = '#8f928f', TRACK = '#2a568a', GRASS = ['#3b5f2b', '#42682f'];
/** Everything that is concrete, seats, roof or grass: gets floodlight on match nights. */
const body = () => mat('stand', { side: THREE.FrontSide }, { flood: 0.34 }), sheet = () => mat('roof', { side: THREE.DoubleSide, roughness: 0.7 }, { flood: 0.4 });
/** The way in from the east goes through these bays. */
const east = i => Math.abs(((i + BAYS / 2 + BAYS) % BAYS) - BAYS / 2) < 1.2;
const dir = (s, i) => { const [x, z] = ring(s, i), [u, v] = ring(s + 0.02, i), L = Math.hypot(u - x, v - z); return [(u - x) / L, (v - z) / L]; };

/** A pillar on the ring: w along it, d deep, from the ground (y0 = null) or from y0 up to y1. */
function post(q, s, i, w, d, y0, y1, col) {
  const [x, z] = ring(s, i); if (open(x, z)) return; const [nx, nz] = dir(s, i), tx = -nz, tz = nx, K = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => [x + tx * a * w / 2 + nx * b * d / 2, z + tz * a * w / 2 + nz * b * d / 2]);
  q.hexa(K.map(([a, b]) => (y0 === null ? [a, -0.6, b] : lift(a, y0, b))), K.map(([a, b]) => lift(a, y1, b)), col);
}
/** A beam or floor all the way round, between s0 and s1 and the heights y0 and y1 (null = the ground). y may be a function of s. */
function belt(q, s0, s1, y0, y1, col, { step = 1, top = col, under = col, inner = true, skip = null } = {}) {
  const lo = (x, z, s) => (y0 === null ? [x, -0.6, z] : lift(x, typeof y0 === 'function' ? y0(s) : y0, z)), hi = (x, z, s) => lift(x, typeof y1 === 'function' ? y1(s) : y1, z);
  for (let i = 0; i < BAYS; i += step) {
    if (skip?.(i)) continue; const o = span(s1, i, i + step), n = span(s0, i, i + step); if (!o || !n) continue; const [a, b] = n, [c, d] = o;   // a, b inside; c, d outside; i runs clockwise as seen from above
    q.quad(lo(...d, s1), lo(...c, s1), hi(...c, s1), hi(...d, s1), col); if (inner) q.quad(lo(...a, s0), lo(...b, s0), hi(...b, s0), hi(...a, s0), col);
    q.quad(hi(...a, s0), hi(...b, s0), hi(...d, s1), hi(...c, s1), top); if (y0 !== null) q.quad(lo(...c, s1), lo(...d, s1), lo(...b, s0), lo(...a, s0), under);
    for (const [p, r, side] of [[a, c, i], [b, d, i + step]]) if (Math.abs(p[1] - GATE[0]) < 0.01 || Math.abs(p[1] - GATE[1]) < 0.01) { const f = side === i; q.quad(...(f ? [lo(...p, s0), hi(...p, s0), hi(...r, s1), lo(...r, s1)] : [lo(...p, s0), lo(...r, s1), hi(...r, s1), hi(...p, s0)]), col); }
  }
}
/** Rows of seats. Aisles: a gap in the seats at every second joint. */
function rows(q, up, step = 2) {
  const R = up ? UP : LOW, D = (R.s1 - R.s0) / R.n; for (let i = 0; i < BAYS; i += step) for (let r = 0; r < R.n; r++) {
    const s0 = R.s0 + D * r, s1 = s0 + D, sm = s0 + D * 0.52, A = span(s0, i, i + step), B = span(s1, i, i + step), S = span(sm, i, i + step); if (!A || !B || !S) continue; if (!up && east(i + step / 2)) continue;
    // height of the tread: level all the way round in the upper ring; in the lower ring it follows the slope of the hollow
    const h = up ? mix(R.y0, R.y1, (r + 1) / R.n) : null, at = up ? null : [i, i + step].map(n => ground(...ring(sm, n)) + 0.24), un = up ? null : [i, i + step].map(n => ground(...ring(sm - D, n)) + 0.24), P = (p, v, e, w = 0) => lift(p[0], (up ? (w ? h - (R.y1 - R.y0) / R.n : h) : mix(...(w ? un : at), e)) + v, p[1]), c = r % 2 ? STEP : STEP2;
    q.quad(P(A[0], 0, 0), P(A[1], 0, 1), P(B[1], 0, 1), P(B[0], 0, 0), c).quad(P(A[1], -0.02, 1, 1), P(A[1], 0, 1), P(A[0], 0, 0), P(A[0], -0.02, 0, 1), DARK);
    const aisle = (i / step) % 2 ? [0.12, 1] : [0, 0.88], E = (L, k) => [mix(L[0][0], L[1][0], k), mix(L[0][1], L[1][1], k)], a = E(S, aisle[0]), b = E(S, aisle[1]), e = E(B, aisle[0]), f = E(B, aisle[1]), col = (i * 7 + r * 3) % 11 ? SEAT : SEAT2;
    const m = (u, v, k) => [mix(u[0], v[0], k), mix(u[1], v[1], k)], a2 = m(a, e, 0.72), b2 = m(b, f, 0.72); const [e0, e1] = aisle; q.quad(P(a, 0.42, e0), P(b, 0.42, e1), P(b2, 0.4, e1), P(a2, 0.4, e0), col).quad(P(b2, 0.4, e1), P(b2, 0.82, e1), P(a2, 0.82, e0), P(a2, 0.4, e0), col).quad(P(a2, 0.4, e0), P(a2, 0.82, e0), P(b2, 0.82, e1), P(b2, 0.4, e1), SEAT2);
  }
}
// ── Pitch and track, drawn on one sheet ──
export function lawn() {
  const W = 1024, H = 640, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), k = W / 192; x.fillStyle = TRACK; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2); x.scale(k, k);
  const oval = r => { x.beginPath(); x.moveTo(-42.2, -r); x.lineTo(42.2, -r); x.arc(42.2, 0, r, -Math.PI / 2, Math.PI / 2); x.lineTo(-42.2, r); x.arc(-42.2, 0, r, Math.PI / 2, Math.PI * 1.5); x.closePath(); };
  x.fillStyle = '#2f5f95'; oval(46.3); x.fill(); x.fillStyle = '#264f80'; oval(36.5); x.fill(); x.strokeStyle = '#b9c3cc'; x.lineWidth = 0.13; for (let i = 0; i <= 8; i++) { oval(36.5 + i * 1.22); x.stroke(); } x.lineWidth = 0.3; for (const [a, b, u, v] of [[42.2, 36.5, 42.2, 46.3], [-57.8, 36.5, -57.8, 46.3]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(u, v); x.stroke(); }
  for (let i = 0; i < 18; i++) { x.fillStyle = GRASS[i % 2]; x.fillRect(-56 + i * 112 / 18, -35.5, 112 / 18 + 0.05, 71); } lines(x, 105, 68, -1.85, 0.25); return c;
}
/** The white lines of a football pitch L × B around (cx, cz). */
export function lines(x, L, B, cx = 0, cz = 0) { x.save(); x.translate(cx, cz); x.strokeStyle = x.fillStyle = '#c9cec5'; x.lineWidth = 0.2; const a = L / 2, b = B / 2; x.strokeRect(-a, -b, L, B); x.beginPath(); x.moveTo(0, -b); x.lineTo(0, b); x.stroke(); x.beginPath(); x.arc(0, 0, 9.15, 0, 7); x.stroke(); for (const s of [-1, 1]) { x.strokeRect(s > 0 ? a - 16.5 : -a, -20.16, 16.5, 40.32); x.strokeRect(s > 0 ? a - 5.5 : -a, -9.16, 5.5, 18.32); x.beginPath(); x.arc(s * (a - 11), 0, 0.25, 0, 7); x.fill(); x.beginPath(); x.arc(s * (a - 11), 0, 9.15, s > 0 ? Math.PI - 0.925 : -0.925, s > 0 ? Math.PI + 0.925 : 0.925); x.stroke(); } x.restore(); }

function make(g) {
  const q = new Raw(), b = new Raw(), r = new Raw();
  // ── The outer face: 136 pillars in two storeys, a second ring of pillars behind them, the wall with the doors to the seats ──
  for (let i = 0; i < BAYS; i++) { post(q, 0.992, i, 1.45, 1.9, null, 9.3, STONE); post(q, 0.992, i, 1.3, 1.5, 10.5, 18.7, STONE); post(q, 0.87, i, 1.2, 1.3, null, 9.3, STONE2); }
  belt(q, 0.965, 1.004, 9.2, 10.5, STONE); belt(q, 0.72, 0.965, 9.25, 9.75, STONE2, { step: 2, under: '#b5ab93' }); belt(q, 0.965, 1.006, 18.7, 20.9, STONE); belt(q, 0.96, 1.012, 20.9, 21.35, STONE2); belt(q, 0.995, 1.0, 10.5, 11.5, STONE2, {});
  belt(q, 0.9, 0.915, 9.7, 18.7, '#a59b84', { step: 2 });
  belt(q, 0.7, 0.72, null, 9.4, '#b7ac94', { skip: i => i % 4 === 0 || east(i + 1) }); belt(q, 0.7, 0.72, 4.2, 9.4, '#b7ac94', { skip: i => !(i % 4 === 0) });
  // ── Seats, the soffit of the upper ring, the wall at the track ──
  rows(b, false); rows(b, true); belt(b, 0.595, 0.965, s => mix(UP.y0 - 1.1, UP.y1 - 1.2, clamp((s - 0.6) / 0.365, 0, 1)), s => mix(UP.y0 - 0.2, UP.y1 - 0.9, clamp((s - 0.6) / 0.365, 0, 1)), '#9b968a', { step: 2, under: '#aba596' }); belt(b, 0.592, 0.6, 5, 7.3, '#c9c6bd', { step: 2 });
  for (let i = 0; i < BAYS; i += 2) { const L = span(0, i, i + 2), m = i % 16 === 0; if (!L || m) continue; const [u, v] = L, k = 1.02; q.quad([u[0], -0.3, u[1]], [v[0], -0.3, v[1]], [v[0], 1.15, v[1]], [u[0], 1.15, u[1]], '#d5d2c8').quad([v[0] * k, -0.3, v[1] * k], [u[0] * k, -0.3, u[1] * k], [u[0] * k, 1.15, u[1] * k], [v[0] * k, 1.15, v[1] * k], '#d5d2c8').quad([u[0], 1.15, u[1]], [v[0], 1.15, v[1]], [v[0] * k, 1.15, v[1] * k], [u[0] * k, 1.15, u[1] * k], '#e2dfd6'); }
  // ── The Marathon gate: wide steps down to the track between two high cheeks ──
  for (const [z, f] of [[GATE[0], 1], [GATE[1], -1]]) for (let x = -95; x > -151; x -= 4) { const e = Math.max(-152, x - 4), T = u => { const s = (-u - 95) / 57; return s < 0.6 ? ground(u, z) + 1.3 : mix(8, 21.3, (s - 0.6) / 0.4); }, a = [x, -0.5, z], c = [e, -0.5, z], a1 = lift(x, T(x), z), c1 = lift(e, T(e), z), t = z - f * 1.1, w = p => [p[0], p[1], t]; q.quad(...(f > 0 ? [c, a, a1, c1] : [a, c, c1, a1]), STONE).quad(...(f > 0 ? [c1, a1, w(a1), w(c1)] : [a1, c1, w(c1), w(a1)]), STONE2); }
  for (let i = 0; i < 44; i++) { const x = -97 - i * 1.22, y = ground(x - 0.6, 1) + 0.26, P = (u, v, z) => lift(u, v, z), prev = ground(x + 0.6, 1) + 0.26; for (const [z0, z1] of [[GATE[0], 1], [1, GATE[1]]]) { b.quad(P(x - 1.22, y, z0), P(x - 1.22, y, z1), P(x, y, z1), P(x, y, z0), i % 2 ? '#bdb5a2' : '#b3ab97'); b.quad(P(x, prev, z1), P(x, prev, z0), P(x, y, z0), P(x, y, z1), DARK); } }
  // ── The way in from the east: a ramp through the lower ring ──
  for (const z of [-5.2, 5.2]) for (let x = 95; x < 126; x += 3) { const f = z < 0 ? 1 : -1, a = [x, -0.3, z], c = [x + 3, -0.3, z], a1 = [x, 1.25, z], c1 = [x + 3, 1.25, z], t = z - f * 0.35, w = p => [p[0], p[1], t]; q.quad(...(f > 0 ? [a, c, c1, a1] : [c, a, a1, c1]), '#c9c3b4').quad(...(f > 0 ? [a1, c1, w(c1), w(a1)] : [c1, a1, w(a1), w(c1)]), '#ddd8cb').quad(...(f > 0 ? [w(c), w(a), w(a1), w(c1)] : [w(a), w(c), w(c1), w(a1)]), '#c9c3b4'); }
  for (let x = 95; x < 124; x += 3) { const P = (u, z) => [u, 0.23, z]; b.quad(P(x, 5.2), P(x + 3, 5.2), P(x + 3, -5.2), P(x, -5.2), '#8f8c84'); }
  // ── Roof: membrane above and below, girders, the ring of light, twenty steel trees and thin posts on the outer ring ──
  const top = s => mix(27.4, 24.6, s), low = s => top(s) - 0.5 - 2.6 * Math.sin(Math.PI * clamp(s * 0.85 + 0.1, 0, 1)); for (let k = 0; k < 5; k++) { const s0 = -0.02 + k * 0.2, s1 = s0 + 0.2; for (let i = 0; i < BAYS; i += 2) { const A = span(s0, i, i + 2), B = span(s1, i, i + 2); if (!A || !B) continue; const P = (p, y) => lift(p[0], y, p[1]); r.quad(P(A[0], top(s0)), P(A[1], top(s0)), P(B[1], top(s1)), P(B[0], top(s1)), (i / 2) % 2 ? '#dfe4e5' : '#d6dcdd').quad(P(B[0], low(s1)), P(B[1], low(s1)), P(A[1], low(s0)), P(A[0], low(s0)), '#f1f1ec'); if (!k) r.quad(P(A[1], low(s0)), P(A[1], top(s0)), P(A[0], top(s0)), P(A[0], low(s0)), '#c6cccd'); if (k === 4) r.quad(P(B[0], low(s1)), P(B[0], top(s1)), P(B[1], top(s1)), P(B[1], low(s1)), '#b9c0c2'); } }
  for (let i = 0; i < BAYS; i += 2) { const L = []; for (let k = 0; k <= 5; k++) { const s = -0.02 + k * 0.2, p = ring(s, i); if (open(...p)) { L.length = 0; break; } L.push(lift(p[0], low(s) - 0.05, p[1])); } for (let k = 0; k + 1 < L.length; k++) { const [a, c] = [L[k], L[k + 1]], [nx, nz] = dir(0.5, i), w = 0.16; r.quad([a[0] - nz * w, a[1] - 0.5, a[2] + nx * w], [c[0] - nz * w, c[1] - 0.5, c[2] + nx * w], [c[0] - nz * w, c[1], c[2] + nx * w], [a[0] - nz * w, a[1], a[2] + nx * w], '#b7bfc3'); r.quad([a[0] + nz * w, a[1] - 0.5, a[2] - nx * w], [c[0] + nz * w, c[1] - 0.5, c[2] - nx * w], [c[0] - nz * w, c[1] - 0.5, c[2] + nx * w], [a[0] - nz * w, a[1] - 0.5, a[2] + nx * w], '#cfd5d8'); } }
  const k = new Build(), lamp = new Build(); for (let i = 0; i < BAYS; i += 2) { const p = ring(0.985, i); if (open(...p)) continue; k.bar('#c3cace', lift(p[0], 21.2, p[1]), lift(p[0], 24.3, p[1]), 0.22); }
  for (let i = 0; i < 20; i++) { const j = (i + 0.5) / 20 * BAYS, p = ring(0.79, j); if (open(...p) || p[0] < -80 && Math.abs(p[1] - 1) < 22) continue; const at = (s, d, y) => { const u = ring(s, j + d); return lift(u[0], y, u[1]); }, f = lift(p[0], mix(UP.y0, UP.y1, (0.79 - 0.6) / 0.365), p[1]), m = lift(p[0], 18.4, p[1]); k.bar('#d3d9dc', f, m, 0.34); for (const [s, d] of [[0.62, -1.6], [0.62, 1.6], [0.94, -1.2], [0.94, 1.2]]) k.bar('#d3d9dc', m, at(s, d, low(s)), 0.2); }
  for (let i = 0; i < BAYS; i++) { const p = ring(-0.015, i); if (open(...p)) continue; const [nx, nz] = dir(0, i); lamp.box('#eaf4ff', 0.5, 0.22, 2.3, p[0] + nx * 0.6, 26.55 - ground(...p), p[1] + nz * 0.6, Math.atan2(nx, nz)); }
  // ── The floor of the pit ──
  const f = new Raw(), L = 192, H = 120, RG = [0, 0.3, 0.5, 0.65, 0.8, 0.9, 1]; for (let j = 0; j + 1 < RG.length; j++) for (let i = 0; i < BAYS; i += 2) { const at = (h, n) => { const [x, z] = ring(0, n); return [x * h, 0.24, z * h]; }, a = at(RG[j], i), c = at(RG[j], i + 2), d = at(RG[j + 1], i + 2), e = at(RG[j + 1], i), uv = p => [0.5 + p[0] / L, 0.5 - p[2] / H]; f.quad(a, c, d, e, '#ffffff'); (f.u ||= []).push(...uv(a), ...uv(c), ...uv(d), ...uv(a), ...uv(d), ...uv(e)); }
  const t = new THREE.CanvasTexture(lawn()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const gm = f.mesh(mat('lawn', { map: t, roughness: 0.95 }, { flood: 0.5 })); gm.castShadow = false; gm.renderOrder = 1;
  g.add(q.mesh(M.lit()), b.mesh(body()), r.mesh(sheet()), gm, k.mesh(M.metal()), lamp.mesh(M.glow(), false));
  // From outside, the edge of the hollow has to hide what lies down there: the city paints its ground without depth (see CityHeights.js, HILL)
  const w = new Raw(); for (let i = 0; i < BAYS; i += 2) for (let n = 0; n < 9; n++) { const s = 0.45 + n * 0.12, at = (v, j) => { const [x, z] = ring(v, j); return [x, -0.3, z]; }; w.quad(at(s, i), at(s, i + 2), at(s + 0.12, i + 2), at(s + 0.12, i), '#000000'); } const h = w.mesh(mat('hide', { colorWrite: false }, { basic: true }), false); h.renderOrder = 471; h.receiveShadow = false; g.add(h);
  // The same over the hollow itself, a little higher: the city draws the ground in large pieces that would cut through the track in the bends
  const v = new Raw(), K = [[0, 0.3], [0.5, 0.35], [0.72, 1.3], [1, 1.5]]; for (let i = 0; i < BAYS; i += 2) { for (let n = 0; n < 3; n++) { const at = ([f, y], j) => { const [x, z] = ring(0, j); return [x * f, y, z * f]; }; v.quad(at(K[n], i), at(K[n], i + 2), at(K[n + 1], i + 2), at(K[n + 1], i), '#000000'); } const at = (s, y, j) => { const [x, z] = ring(s, j); return [x, y, z]; }; if (!east(i + 1)) for (const [s0, y0, s1, y1] of [[0, 1.5, 0.3, 1.2], [0.3, 1.2, 0.56, 0.2]]) v.quad(at(s0, y0, i), at(s0, y0, i + 2), at(s1, y1, i + 2), at(s1, y1, i), '#000000'); } const u = v.mesh(mat('hide2', { colorWrite: false, side: THREE.DoubleSide }, { basic: true }), false); u.renderOrder = 480; u.receiveShadow = false; g.add(u);
  for (const m of g.children) m.name = 'Olympiastadion';
}
// ── The gate towers: 36 m of limestone slabs, one of them carries the clock ──
const tower = (L, clock) => g => { const k = new Build(), d = new Build(); for (const [x, z, w, e, c] of L) { k.box(STONE2, w + 1.6, 1.4, e + 1.6, x, -0.7, z).box(STONE, w, 35.3, e, x, 0.6, z); for (let i = 1; i < 24; i++) d.box('#a99f88', w + 0.03, 0.05, e + 0.03, x, 0.6 + i * 1.47, z); k.box(STONE2, w + 0.25, 0.5, e + 0.25, x, 35.6, z); if (c) { for (const s of [-1, 1]) { const a = c === 'x' ? [x + s * (w / 2 + 0.06), 30, z] : [x, 30, z + s * (e / 2 + 0.06)], y = c === 'x' ? Math.PI / 2 : 0; d.box('#23262a', 2.2, 2.2, 0.1, a[0], a[1] - 1.1, a[2], y); for (let h = 0; h < 12; h++) d.box('#e8e2cf', 0.09, 0.3, 0.05, a[0] + (c === 'x' ? s * 0.06 : Math.sin(h / 12 * 6.283) * 0.9), a[1] + Math.cos(h / 12 * 6.283) * 0.9 - 0.15, a[2] + (c === 'x' ? Math.sin(h / 12 * 6.283) * 0.9 : s * 0.06), y); d.box('#e8e2cf', 0.09, 0.85, 0.05, a[0] + (c === 'x' ? s * 0.08 : 0), a[1], a[2] + (c === 'x' ? 0 : s * 0.08), y); } } } g.add(k.mesh(M.lit()), d.mesh(M.plain())); if (clock) { const w = new Build(); w.bar('#5a5f63', [0.7, 24, -9], [0.7, 24, 9], 0.07); g.add(w.mesh(M.metal())); } };
// ── The bell tower: 77 m, blown up in 1947, built again from 1960 to 1962; the hall below it and the steps to the Maifeld ──
function bells(g) {
  const k = new Build(), d = new Build(), gl = new Build(), S = STONE, W = 11.3, D = 6.6; k.box(S, W, 66, D, 0, -1, 0); for (let i = 1; i < 26; i++) d.box('#aaa189', W + 0.03, 0.05, D + 0.03, 0, i * 2.5, 0);
  // belfry: open on the long sides, the bell hangs inside
  for (const x of [-1, 1]) k.box(S, 1.5, 7.6, D, x * (W / 2 - 0.75), 65, 0); for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) k.box(S, 0.8, 7.6, 0.8, x, 65, z * (D / 2 - 0.4)); k.box(STONE2, W + 0.5, 0.6, D + 0.5, 0, 72.6, 0); for (const z of [-1, 1]) k.box(S, W, 1.25, 0.35, 0, 73.2, z * (D / 2 - 0.17)); for (const x of [-1, 1]) k.box(S, 0.35, 1.25, D, x * (W / 2 - 0.17), 73.2, 0); k.box(S, 3.4, 3.4, 3, -2.6, 73.2, 0);
  d.lathe('#6d5a34', [[1.15, 0], [1.12, 0.1], [0.92, 0.6], [0.7, 1.4], [0.55, 1.9], [0.2, 2.1], [0, 2.12]], 0, 66.8, 0, 24).box('#4a4d50', 3, 0.3, 0.3, 0, 69, 0); for (let y = 6; y < 60; y += 6) for (const z of [-1, 1]) gl.box('#26303a', 0.5, 1.9, 0.08, 3.9, y, z * (D / 2));
  // the hall: twelve pillars in front of a deep porch, towards the street in the west; stairs at both ends
  k.box(STONE2, 17, 2, 70, -13.5, -1.4, -1).box(S, 11, 12.4, 64, -10.6, 0.6, -1).box(STONE2, 18.4, 1.3, 67, -13.6, 13, -1).box(S, 17.4, 1.1, 65.5, -13.6, 14.3, -1); for (let i = 0; i < 12; i++) k.box(S, 1.5, 12.4, 1.5, -21, 0.6, -1 + (i - 5.5) * 5.4); for (let i = 0; i < 11; i++) { d.box('#4b4438', 0.2, 4.2, 2, -16.2, 0.6, -1 + (i - 5) * 5.4); gl.box('#2a333a', 0.12, 3.6, 2.4, -16.2, 7, -1 + (i - 5) * 5.4); }
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) k.box(i % 2 ? STONE2 : S, 0.75, 0.29 * (26 - i) + 0.4, 13, -24 + 0 - 0 + (i - 8) * 0.62 + 6, -0.4, -1 + s * 40.5);
  // steps towards the Maifeld in the east, with the two blocks beside the tower
  for (let i = 0; i < 16; i++) for (const s of [-1, 1]) k.box(i % 2 ? '#bdb49e' : '#b2a992', 0.9, 7.6 - i * 0.46 + 0.6, 27, 6 + i * 0.88, -0.6, s * 18.5 + (s < 0 ? -1 : -1)); for (const s of [-1, 1]) k.box(S, 15, 8.6, 1.2, 12.4, -0.6, s * 4.4);
  g.add(k.mesh(M.lit()), d.mesh(M.plain()), gl.mesh(M.glass())); g.add(put(sign('GLOCKENTURM', 7, 0.8, { color: '#3b372e', font: '700 {s}px Georgia, serif', night: 0.3 }), -22.9, 13.65, -1, -Math.PI / 2));
}
export const STADIUM_MARKS = [
  { n: 'Olympiastadion', x: CX, z: CZ, yaw: YAW, far: 3500, near: 175, make },
  { n: 'Olympisches Tor', x: -11241.2, z: 234.6, yaw: YAW, far: 2200, near: 40, make: tower([[0.4, 9.1, 5.7, 2.5, 'x'], [0.4, -9.1, 5.7, 3, null]], true) },
  { n: 'Franken and Schwaben tower', x: -11636, z: 407.7, yaw: YAW, far: 2200, near: 0, make: tower([[0, -8.4, 5.5, 2.7], [0, 8.4, 5.5, 2.6]]) },
  { n: 'Friesen and Sachsen tower', x: -11665.6, z: 160.1, yaw: YAW, far: 2200, near: 0, make: tower([[0, -8.2, 5.5, 2.7], [0, 8.2, 5.5, 2.7]]) },
  { n: 'Glockenturm', x: -11982.4, z: 323.9, yaw: YAW, far: 3500, near: 60, make: bells },
];
/** Survey blocks that go away. The stadium ring is long: three circles together open the ground under it. */
export const STADIUM_SKIP = [[CX, CZ, 90, 1], [CX - 50, CZ + 6, 78, 1], [CX + 50, CZ - 6, 78, 1], [-11239.5, 243.8, 2.4, 0], [-11241.7, 225.6, 2.4, 0], [-11636.9, 399.3, 2.4, 0], [-11635, 416.1, 2.4, 0], [-11666.6, 151.9, 2.4, 0], [-11664.7, 168.3, 2.4, 0], [-11982.4, 324, 4.5, 0]];
