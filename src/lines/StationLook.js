// Berlin Life — StationLook (22 Dec 2026): builds the hall of an underground station from its description in src/data/stationLooks.js:
// walls, pillars (seven shapes), ceilings (sixteen kinds, vaults and high halls included), lamps and the name on the wall. Used by LineWorld.tunnelShell.
// x runs along the platform (−36 … 36), z across it (0 = middle of the platform), y 0 = platform.
import * as THREE from 'three';
import { MaterialBase } from '../state/MaterialBase.js';
import { pillarGeometry } from '../state/StationKit.js';
import { surface } from '../state/Surface.js';
import { LOOKS } from '../data/stationLooks.js';

const mats = new Map(), std = (name, o) => { const k = name + JSON.stringify(o, (q, v) => (v?.isTexture ? v.uuid : v)); let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ name, ...o }); mats.set(k, m); } return m; };
export const lookOf = st => (st.kind === 'tunnel' ? LOOKS[st.line]?.[st.id] : null) || null;
const TALL = { twin: 5.7, hall: 6.4, vault: 6.0 };
/** Height of the ceiling over the middle of the platform: signs and clocks hang from it. */
export const topOf = st => { const L = lookOf(st); return !L ? null : L.ceil.t === 'twin' ? 3.6 : L.ceil.t === 'butterfly' ? 3.3 : L.ceil.t === 'twinflat' ? 3.5 : L.ceil.t === 'stars' ? null : TALL[L.ceil.t] || 3.8; };
/** Where the lamps are, for StationLight.js: [height, distance from the middle]. */
export const lampsOf = st => { const L = lookOf(st), t = L?.ceil.t; if (!L) return null; if (t === 'stars') return [3.9, 6.4]; if (L.lamps === 'chandelier') return [t === 'twin' ? 4.1 : 4.6, t === 'twin' ? 3.5 : 2.4]; if (L.lamps === 'band') return [Math.min(3.66, topOf(st) + 0.15), 3.0]; return [(TALL[t] ? 4.6 : L.lamps === 'globe' ? 3.2 : 3.66), 1.9]; };

const surfaceStrip = (P, x0, x1, tile = 3) => {   // a strip along x with the profile P = [[z, y], …]; seen from below
  const V = [], N = [], U = []; let s = 0; for (let i = 0; i < P.length - 1; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1], l = Math.hypot(z1 - z0, y1 - y0) || 1e-6, ny = -(z1 - z0) / l, nz = (y1 - y0) / l, q = [[x0, y0, z0, s], [x1, y0, z0, s], [x1, y1, z1, s + l], [x0, y1, z1, s + l]]; for (const k of [0, 1, 2, 0, 2, 3]) { V.push(q[k][0], q[k][1], q[k][2]); N.push(0, ny, nz); U.push(q[k][0] / tile, q[k][3] / tile); } s += l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
};
const cap = (P, x, y0, dir) => { const V = [], N = [], U = []; for (let i = 0; i < P.length - 1; i++) { const [z0, a] = P[i], [z1, b] = P[i + 1]; if (a <= y0 && b <= y0) continue; const q = [[y0, z0], [y0, z1], [Math.max(b, y0), z1], [Math.max(a, y0), z0]]; for (const k of dir > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { V.push(x, q[k][0], q[k][1]); N.push(dir, 0, 0); U.push(q[k][1] / 3, q[k][0] / 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
const arc = (za, zb, y0, rise, n = 14, pow = 0.5) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, u = 2 * f - 1; return [za + (zb - za) * f, y0 + rise * Math.pow(Math.max(0, 1 - u * u), pow)]; });

function nameTex(name, sign) {
  const [bg, fg, border] = sign, c = document.createElement('canvas'); c.width = 1024; c.height = 200; const x = c.getContext('2d'); if (!/00$/.test(bg) || bg.length < 9) { if (border) { x.fillStyle = border; x.fillRect(0, 0, 1024, 200); x.fillStyle = bg; x.fillRect(9, 9, 1006, 182); } else { x.fillStyle = bg; x.fillRect(0, 0, 1024, 200); } }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const n = name.replace(' (Gärten der Welt)', ''); x.font = `700 ${n.length > 22 ? 66 : n.length > 16 ? 80 : 98}px "Helvetica Neue",Arial,sans-serif`; x.fillText(n, 512, 106, 970); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const COLTEX = { tiles: 'tiles', brick: 'brick', granite: 'granite', polished: 'polished', mosaic: 'mosaicfield', alu: 'alu', stripes: 'stripes' };
const COLMAT = { tiles: ['G3b_Tile', { roughness: 0.3 }], brick: ['G3b_Stone', { roughness: 0.85 }], granite: ['G3b_Stone', { roughness: 0.5 }], polished: ['G3b_Polished', { roughness: 0.12 }], mosaic: ['G3b_Tile', { roughness: 0.35 }], alu: ['G3b_Alu', { roughness: 0.34, metalness: 0.75 }], stripes: ['G3b_Tile', { roughness: 0.4 }], plain: ['G3b_Plaster', { roughness: 0.6 }], paint: ['G3b_Paint', { roughness: 0.42, metalness: 0.12 }] };

export function buildLook(kit, m, st, cs, x0, x1, H, railY) {
  const L = lookOf(st), W = cs.wall, side = cs.plat.length > 1, S = MaterialBase.station, len = x1 - x0, cx = (x0 + x1) / 2, C = L.ceil, tall = TALL[C.t] || H;
  // ── Walls ──
  const spec = { W: 3, H: 4.4, y0: -0.2, hi: 1, ...L.wall }; delete spec.pic; const tw = S.wall(spec), wall = std('G3b_Wall_' + st.line + '_' + st.id, { map: tw, bumpMap: tw, bumpScale: spec.t === 'plain' ? 0.3 : 1.1, roughness: /panel|plain/.test(spec.t) ? 0.42 : spec.t === 'brick' ? 0.85 : 0.26 }); wall.userData.g3b = 'wall';
  for (const s of [-1, 1]) { kit.wallX(wall, x0, x1, -0.18, H, s * W, -s); kit.wallX(m.concrete, x0, x1, railY - 0.3, -0.18, s * W, -s, 4, 4, 0); kit.box(m.dark, len, 0.05, 0.05, cx, -0.18, s * (W - 0.02)); }
  // ── The name ──
  if (L.sign) { const ws = std('Line_WallSign_' + st.line + st.id, { map: nameTex(st.name, L.sign), roughness: 0.35, transparent: L.sign[0].length > 7, depthWrite: L.sign[0].length <= 7 }), bare = L.sign[0].length > 7; for (const x of [-24, 0, 24]) for (const s of [-1, 1]) { kit.plane(ws, bare ? 4.0 : 4.2, bare ? 0.6 : 0.82, new THREE.Matrix4().makeRotationY(s > 0 ? Math.PI : 0).setPosition(x, 1.85, s * (W - (bare ? 0.012 : 0.045)))); if (!bare) kit.box(m.dark, 4.24, 0.86, 0.035, x, 1.85, s * (W - 0.02)); } }
  // ── Ceiling ──
  const flatT = ['kappen', 'coffered', 'panel', 'wood'].includes(C.t) ? C.t : 'flat', cm = C.t === 'stars' ? null : std('G3b_Ceil', { map: S.ceiling({ t: flatT, c: C.c }), roughness: C.t === 'panel' ? 0.5 : 0.92 }); if (cm) cm.userData.g3b = 'ceiling'; const bm = C.beam ? std('G3b_Beam', { color: C.beam, roughness: 0.7 }) : cm, soft = std('G3b_Plaster', { color: C.c || '#e8e6de', roughness: 0.9 });
  const across = (step, w, h, y = H) => { for (let x = -Math.floor((len / 2 - 0.3) / step) * step; x < len / 2; x += step) kit.box(bm, w, h, 2 * W, cx + x, y - h / 2, 0); }, along = (w, h, z, y = H, mat = bm) => kit.box(mat, len, h, w, cx, y - h / 2, z), profile = (P, rib) => { kit.add(cm, surfaceStrip(P, x0, x1)); for (const [x, d] of [[x0, 1], [x1, -1]]) kit.add(soft, cap(P, x + d * 0.01, H - 0.9, d)); if (rib) for (let x = x0 + 1.5; x < x1; x += rib) { const Q = P.map(([z, y]) => [z * 0.985, y - 0.16]); kit.add(bm, surfaceStrip(Q, x - 0.17, x + 0.17)); for (const d of [-1, 1]) kit.add(bm, ribSide(P, Q, x + d * 0.17, d)); } };
  const ribSide = (P, Q, x, d) => { const V = [], N = [], U = []; for (let i = 0; i < P.length - 1; i++) { const q = [P[i], P[i + 1], Q[i + 1], Q[i]]; for (const k of d > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { V.push(x, q[k][1], q[k][0]); N.push(d, 0, 0); U.push(0, 0); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
  const steel = L.col[0] === 'steel', girder = (w, h) => { if (L.col[0] !== 'none' && !side) along(w, h, 0); };
  if (C.t === 'stars') { /* LineWorld.vault draws the sky of Museumsinsel */ }
  else if (C.t === 'twin') profile([...arc(-W, 0, 3.3, 2.3), ...arc(0, W, 3.3, 2.3).slice(1)], 9);
  else if (C.t === 'vault') { const P = arc(-W, W, 3.2, 2.8, 22); profile(P, 3); for (let i = 3; i < P.length - 3; i += 4) kit.box(bm, len, 0.16, 0.22, cx, P[i][1] - 0.08, P[i][0]); }
  else if (C.t === 'hall') { const P = [[-W, H], [-W, 5.6], ...Array.from({ length: 6 }, (_, i) => { const a = i / 5 * Math.PI / 2; return [-W + 0.9 - Math.cos(a) * 0.9, 5.5 + Math.sin(a) * 0.9]; }), ...Array.from({ length: 6 }, (_, i) => { const a = (1 - i / 5) * Math.PI / 2; return [W - 0.9 + Math.cos(a) * 0.9, 5.5 + Math.sin(a) * 0.9]; }), [W, 5.6], [W, H]]; for (const s of [-1, 1]) kit.wallX(soft, x0, x1, H, 5.6, s * W, -s); profile(P.slice(2, -2), 0); for (let x = x0 + 4.5; x < x1; x += 4.5) kit.box(bm, 0.36, 0.34, 2 * W - 0.8, x, 6.4 - 0.17, 0); kit.box(bm, len, 0.4, 0.5, cx, 6.2, 0); }
  else if (C.t === 'butterfly') { profile([[-W, 3.5], [-W + 0.5, 3.66], [-5.2, 3.76], [-4.2, 3.74], [-0.9, 3.3], [0.9, 3.3], [4.2, 3.74], [5.2, 3.76], [W - 0.5, 3.66], [W, 3.5]], 0); }
  else if (C.t === 'twinflat') { profile([...arc(-W, 0, 3.48, 0.3, 10), ...arc(0, W, 3.48, 0.3, 10).slice(1)], 0); }
  else {
    kit.flat(cm, x0, x1, -W, W, H, false, 3); const n = C.t;
    if (n === 'kappen') { across(1.5, 0.13, 0.2); girder(0.34, 0.36); } if (n === 'coffered') { across(3, 0.24, 0.26); for (const z of [-0.72, -0.36, 0, 0.36, 0.72]) along(0.2, 0.22, z * W); }
    if (n === 'beams') { across(4.5, 0.42, 0.3); girder(0.5, 0.34); } if (n === 'coved') { for (const s of [-1, 1]) kit.add(soft, surfaceStrip((s > 0 ? x => x : x => x.reverse().map(([z, y]) => [-z, y]))(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [W - 0.75 + Math.sin(a) * 0.75, H - 0.75 + Math.cos(a) * 0.75 - 0.002]; })), x0, x1)); girder(steel ? 0.36 : 0.56, 0.26); }
    if (n === 'panel') { for (const z of [-3.6, 3.6]) kit.box(m.dark, len, 0.02, 0.12, cx, H - 0.012, z); if (!steel) girder(0.9, 0.16); } if (n === 'flat' && C.girder) along(0.95, 0.42, 0, H, soft); else if (n === 'flat' && steel) girder(0.4, 0.24);
    if (n === 'round') for (let x = x0 + 1.6; x < x1; x += 2.4) for (const z of [-4.8, -2.4, 0, 2.4, 4.8]) { const g = new THREE.CylinderGeometry(0.86, 0.98, 0.16, 20); g.translate(x, H - 0.09, z); kit.add(bm, g); const q = new THREE.CylinderGeometry(0.66, 0.66, 0.02, 20); q.translate(x, H - 0.175, z); kit.add(soft, q); }
    if (n === 'baffles') { for (let x = x0 + 0.6; x < x1; x += 1.2) kit.box(bm, 0.09, 0.4, 2 * W, x, H - 0.2, 0); for (const z of [-5, -2.5, 2.5, 5]) along(0.09, 0.4, z); }
    if (n === 'wood') { across(3, 0.26, 0.3); for (const z of [-4.6, 0, 4.6]) along(0.3, 0.34, z); } if (n === 'dark') { across(4.5, 0.5, 0.36); for (const [z, r] of [[-3.1, 0.06], [-2.8, 0.09], [2.9, 0.09], [3.2, 0.05], [0.7, 0.07]]) { const g = new THREE.CylinderGeometry(r, r, len, 10); g.rotateZ(Math.PI / 2); g.translate(cx, H - 0.5, z); kit.add(m.steel, g); } }
    if (C.stars) for (let i = 0; i < 160; i++) { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.012, 6); g.translate(x0 + ((i * 37.7) % len), H - 0.008, -W + ((i * 5.31) % (2 * W))); kit.add(m.lamp, g); }
  }
  // ── Pillars ──
  const [shape, matName, colour, w = 0.6, o = {}] = L.col;
  if (shape !== 'none') {
    const h = C.t === 'hall' ? 6.0 : C.t === 'twin' ? 3.32 : C.t === 'butterfly' ? 3.3 : C.t === 'twinflat' ? 3.48 : H, [mn, mo] = COLMAT[matName] || COLMAT.plain, tx = COLTEX[matName] ? S.column({ t: COLTEX[matName], c: colour, c2: o.c2 }) : null, mat = std(mn, tx ? { map: tx, ...mo } : { color: colour, ...mo }), capM = o.cap ? std('G3b_Cap', { color: o.cap, roughness: 0.4, metalness: /^#(b8923c|c9a24b)$/.test(o.cap) ? 0.7 : 0.05, ...(o.lit ? { emissive: '#fff6e4', emissiveIntensity: 0.9 } : {}) }) : null, foot = std('G3b_Foot', { color: '#5b5a55', roughness: 0.6 }), rows = side ? [0] : o.rows === 2 ? [-1.95, 1.95] : [0], ww = side ? Math.min(w, 0.36) : w;
    for (let x = x0 + 4.5; x < x1; x += 9) for (const z of rows) {
      let g; if (shape === 'steel') g = pillarGeometry('steel', ww, h).clone(); else if (shape === 'square') { g = pillarGeometry('block', ww, h).clone(); if (o.wide && !side) g.scale(o.wide / ww * 0.6, 1, 1); } else { const seg = { round: 28, oct: 8, hex: 6, oval: 28 }[shape] || 28; g = new THREE.CylinderGeometry(ww / 2, ww / 2, h, seg, 1, true); if (seg < 10) { g = g.toNonIndexed(); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2 % 1.0001); } if (shape === 'oval') g.scale(1.7, 1, 0.85); if (shape === 'hex') g.rotateY(Math.PI / 6); if (shape === 'oct') g.rotateY(Math.PI / 8); }
      g.translate(x, h / 2, z); kit.add(mat, g); if (shape === 'steel') continue; const r = ww / 2, sx = shape === 'oval' ? 1.7 : o.wide && !side ? o.wide / ww * 0.6 : 1;
      const ring = (M, y, hh, q) => { if (shape === 'square') kit.box(M, (ww + q) * sx, hh, ww + q, x, y, z); else { const c = new THREE.CylinderGeometry(r + q / 2, r + q / 2, hh, shape === 'oct' ? 8 : shape === 'hex' ? 6 : 28); if (shape === 'oval') c.scale(1.6, 1, 0.9); if (shape === 'hex') c.rotateY(Math.PI / 6); if (shape === 'oct') c.rotateY(Math.PI / 8); c.translate(x, y, z); kit.add(M, c); } };
      ring(foot, 0.06, 0.12, 0.05); if (o.mushroom && !side) { const c = new THREE.CylinderGeometry(1.75, r * 1.02, 0.85, 28, 1, true); c.translate(x, h - 0.425, z); kit.add(o.cap ? capM : mat, c); } else if (capM) { ring(capM, h - (C.t === 'hall' ? 0.6 : 0.3), 0.26, 0.16); if (o.cap2) ring(std('G3b_Cap', { color: o.cap2, roughness: 0.25, metalness: 0.05 }), h - (C.t === 'hall' ? 1.0 : 0.62), 0.3, 0.06); }
    }
  }
  // ── Lamps ──
  const [ly, lz] = lampsOf(st), rows = side ? [-5.2, 5.2] : [-lz, lz], top = tall > H ? (C.t === 'twin' ? 5.4 : tall - 0.1) : H;
  if (L.lamps === 'tubes') for (let x = x0 + 2; x < x1; x += 4) for (const z of rows) { const y = tall > H ? ly : ly + 0.03; kit.box(m.lamp, 1.5, 0.05, 0.09, x, y, z); kit.box(m.dark, 1.62, 0.07, 0.2, x, y + 0.065, z); }
  if (L.lamps === 'band') for (const z of rows) { kit.box(m.lamp, len - 1, 0.03, 0.11, cx, ly, z); kit.box(m.dark, len - 0.9, 0.09, 0.17, cx, ly + 0.055, z); }
  if (L.lamps === 'disc') for (let x = x0 + 2.25; x < x1; x += 4.5) for (const z of rows) { const g = new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24); g.translate(x, H - 0.2, z); kit.add(m.lamp, g); const q = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24); q.translate(x, H - 0.115, z); kit.add(m.dark, q); }
  if (L.lamps === 'globe') for (let x = x0 + 2.25; x < x1; x += 4.5) for (const z of rows) { const g = new THREE.SphereGeometry(0.17, 16, 12); g.translate(x, ly - 0.05, z); kit.add(m.lamp, g); kit.box(m.steel, 0.025, top - ly - 0.1, 0.025, x, (top + ly) / 2 + 0.05, z); }
  if (L.lamps === 'chandelier') { const brass = std('G3b_Brass', { color: '#b8923c', roughness: 0.3, metalness: 0.85 }); for (let x = x0 + 9; x < x1; x += 9) for (const z of rows) { const ring = new THREE.TorusGeometry(0.62, 0.035, 8, 28); ring.rotateX(Math.PI / 2); ring.translate(x, ly, z); kit.add(brass, ring); kit.box(brass, 0.035, top - ly, 0.035, x, (top + ly) / 2, z); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, g = new THREE.SphereGeometry(0.1, 12, 9); g.translate(x + Math.cos(a) * 0.62, ly + 0.1, z + Math.sin(a) * 0.62); kit.add(m.lamp, g); } for (const q of [0, Math.PI / 2]) kit.box(brass, 1.24, 0.02, 0.02, x, ly, z, 0, q); } }
  void surface;
}
