// Berlin Life — CityRail (Dec 2026): everything on fixed routes in the open city.
//   · tracks on viaducts and embankments along the real alignment (public/assets/city/rails_0.bct, tools/city/build_rails.py);
//   · U-Bahn and S-Bahn trains where the lines run above ground, trams and buses on their real routes (lines.json).
// Vehicles follow a timetable: where one is depends on the clock only, so they also exist when nobody looks.
// You can get on a tram, bus or train that stands at a stop, ride along through the city and get off at a stop.
import { special } from '../state/SpecialDay.js';
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { surface } from '../state/Surface.js';
import { Batch } from '../state/Surroundings.js';
import { Cuts, DEEP } from './CityCuts.js';
import { liftWay } from './CityLift.js';
import { Dips } from './Dips.js';
import { Timetable as TT } from '../state/Timetable.js';
import { CityTrains, UNIT, UNITS, DOORS, HALF } from './CityTrains.js';

const C = c => new THREE.Color(c), base = new URL('/assets/city/', location.href).href, CELL = 250;
const KIND = { r: { v: 60, dwell: 30, gap: 600, cars: 5, len: 26.6, w: 2.8, h: 4.5, y: 0.75, floor: 2.35 }, u: { v: 12.5, dwell: 26, gap: 300, cars: UNITS * 2, len: UNIT / 2, w: HALF * 2, h: 3.95, y: 0.25, floor: 0.7 }, l: { v: 15, dwell: 34, gap: 420, cars: 4, len: 18.4, w: 3.0, h: 3.6, y: 1.0, floor: 1.0 }, t: { v: 8.6, dwell: 22, gap: 420, cars: 5, len: 8.0, w: 2.4, h: 3.35, y: 0.32, floor: 0.4 }, b: { v: 7.6, dwell: 16, gap: 540, cars: 1, len: 12, w: 2.5, h: 4, y: 0.07, floor: 0.5 } };
/** Amsterdam: at tram of 30 m in white and blue, al metro of 116 m, ar train of the NS in yellow and blue. */
Object.assign(KIND, { at: { ...KIND.t, cars: 5, len: 5.95 }, al: { ...KIND.l, cars: 6, len: 19.4, w: 2.9, h: 3.7 }, ar: { ...KIND.r, cars: 6, len: 26.6 } }); const LOOK = { at: ['#f3f4f2', '#1f5fa8', '#1f5fa8'], al: ['#eceeee', '#1f5fa8', '#d8232a'], ar: ['#f8c61e', '#0b2f7a', '#0b2f7a'] }, skin = l => (l.ams ? 'a' + l.k : l.k);
const TRAM_TOP = '#f0d722';
/** Track at street level: every 8 m the depth of the cutting it lies in. */
function dig(P) { if (!P.some(p => p[2] < 0.35 && Cuts.at(p[0], p[1]) < 0) && !P.some((p, i) => i && Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 16 && Cuts.at((p[0] + P[i - 1][0]) / 2, (p[1] + P[i - 1][1]) / 2) < 0)) return P; const out = [], y = (x, z, h) => (h < 0.35 ? Cuts.at(x, z) || h : h); P.forEach((p, i) => { if (i) { const a = P[i - 1], n = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 8); for (let k = 1; k < n; k++) { const f = k / n, x = a[0] + (p[0] - a[0]) * f, z = a[1] + (p[1] - a[1]) * f; out.push([x, z, y(x, z, a[2] + (p[2] - a[2]) * f)]); } } out.push([p[0], p[1], y(p[0], p[1], p[2])]); }); return out; }
export class CityRail {
  constructor(group, stream) { Object.assign(this, { group, stream }); this.cells = new Map(); this.built = new Map(); this.lines = null; this.near = []; this.cars = []; this.t = 0; this.stats = { lines: 0, vehicles: 0, spans: 0 }; this.mats = {}; this.sides = new Map(); this.trains = new CityTrains(group); this.load(); }   // sides: `line|stop` → on which side the platform is (CityPlatforms.js)
  async load() {
    try {
      const [more0, moreA, buf, lines] = await Promise.all([fetch(base + 'rails_1.json').then(r => (r.ok ? r.json() : [])).catch(() => []), fetch(base + 'ams_rails.json').then(r => (r.ok ? r.json() : [])).catch(() => []), fetch(base + 'rails_0.bct').then(r => r.arrayBuffer()).then(async b => { const u = new Uint8Array(b); return u[0] === 0x1f ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }), TT.load()]), more = [...more0, ...moreA];
      const dv = new DataView(buf), n = dv.getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))).s, B = new Uint8Array(buf, 4 + n), u1 = k => B.subarray(m[k][2], m[k][2] + m[k][3]), d2 = k => { const [, c, o, l] = m[k], h = l >> 1, a = new Int32Array(c * 2); for (let w = 0; w < 2; w++) { let v = 0; for (let i = 0; i < c; i++) { const j = w * c + i; v = (v + (B[o + j] | B[o + h + j] << 8)) << 16 >> 16; a[i * 2 + w] = v; } } return a; };
      const K = u1('k'), N = u1('n'), O = d2('o'), V = d2('v'), H = u1('h'); let o = 0;
      for (let k = 0; k < K.length; k++) { const pts = []; for (let i = 0; i < N[k]; i++, o++) pts.push([V[o * 2] / 40 + O[k * 2], V[o * 2 + 1] / 40 + O[k * 2 + 1], H[o] / 20]); const w = { kind: K[k] & 3, cls: K[k] >> 2 & 3, side: !!(K[k] & 16), pts: liftWay(pts, lines) }; const c = Math.floor(O[k * 2] / CELL) * 4096 + Math.floor(O[k * 2 + 1] / CELL); (this.cells.get(c) || this.cells.set(c, []).get(c)).push(w); }
      for (const [kind, cls, q] of more) { const pts = []; for (let i = 0; i < q.length; i += 3) pts.push([q[i] / 10, q[i + 1] / 10, q[i + 2] / 10]); const c = Math.floor(pts[0][0] / CELL) * 4096 + Math.floor(pts[0][1] / CELL); (this.cells.get(c) || this.cells.set(c, []).get(c)).push({ kind, cls, side: false, pts: liftWay(pts, lines) }); }
      this.lines = lines; this.stats.lines = lines.length;
    } catch (e) { console.error('[City] rails', e); }
  }
  at(l, s, out) { return TT.at(l, s, out); }
  /** The same, but beyond the last stop the track goes straight on. */
  far(l, s, out) { TT.at(l, s, out); const d = s < 0 ? s : s > l.L ? s - l.L : 0; if (d) { const q = TT.at(l, d < 0 ? 4 : l.L - 4, [0, 0, 0]), n = Math.hypot(out[0] - q[0], out[1] - q[1]) || 1, k = Math.abs(d) / n; out[0] += (out[0] - q[0]) * k; out[1] += (out[1] - q[1]) * k; } return out; }
  /** The four units of a U-Bahn train as it stands or drives now: { x, y (rail), z, yaw, pitch, dx, dz } or null where it is in the tunnel. The train stands with its middle at the stop. */
  units(l, s) {
    const L = [], a = [0, 0, 0], b = [0, 0, 0]; for (let k = 0; k < UNITS; k++) { const m = s + (UNITS / 2 - k - 0.5) * UNIT; this.far(l, m + 8.6, a); this.far(l, m - 8.6, b); if (a[2] < 0 || b[2] < 0) { L.push(null); continue; } for (const p of [a, b]) if (p[2] < 0.35) p[2] = Cuts.at(p[0], p[1]) || p[2]; const dx = a[0] - b[0], dz = a[1] - b[1], n = Math.hypot(dx, dz) || 1; L.push({ x: (a[0] + b[0]) / 2, y: (a[2] + b[2]) / 2, z: (a[1] + b[1]) / 2, yaw: -Math.atan2(dz, dx), pitch: Math.atan2(a[2] - b[2], n), dx: dx / n, dz: dz / n }); } return L;
  }
  // ── Viaducts and embankments: built per cell of 250 m around you ──
  build(x, z) {
    const R = 700, a0 = Math.floor((x - R) / CELL), a1 = Math.floor((x + R) / CELL), b0 = Math.floor((z - R) / CELL), b1 = Math.floor((z + R) / CELL); let n = 0;
    for (const [c, m] of this.built) { const i = m.i, j = m.j; if (i < a0 - 1 || i > a1 + 1 || j < b0 - 1 || j > b1 + 1) { for (const q of m.list) { q.removeFromParent(); if (!q.isInstancedMesh) q.geometry.dispose(); else q.dispose(); } this.built.delete(c); } }
    // a piece made before the street under it was there does not know the roads it crosses: make it again once the ground is loaded
    const ground = (i, j) => { for (const u of [-20, CELL / 2, CELL + 20]) for (const v of [-20, CELL / 2, CELL + 20]) if (this.stream.nav(i * CELL + u, j * CELL + v) < 0) return false; return true; };
    for (const [c, m] of this.built) if (m.raw && ground(m.i, m.j)) { for (const q of m.list) { q.removeFromParent(); if (!q.isInstancedMesh) q.geometry.dispose(); else q.dispose(); } this.built.delete(c); break; }
    const want = []; for (let i = a0; i <= a1; i++) for (let j = b0; j <= b1; j++) { const c = i * 4096 + j; if (!this.built.has(c) && this.cells.has(c)) want.push([Math.hypot((i + 0.5) * CELL - x, (j + 0.5) * CELL - z), i, j, c]); } want.sort((p, q) => p[0] - q[0]);
    for (const [, i, j, c] of want) { if (n++ > 0) break; this.built.set(c, { i, j, raw: !ground(i, j), list: this.span(this.cells.get(c), i, j) }); }
  }
  span(ways, i, j) {
    const cx = (i + 0.5) * CELL, cz = (j + 0.5) * CELL, S = new Batch(), B = new Batch(), G = new Batch(), RL = new Batch(), west = cx < -40000, STEEL = C(west ? '#62696d' : '#4b6356'), DARK = C(west ? '#33383b' : '#2d3a33'), STONE = C('#8b8378'), BRICK = C('#86705f'), CON = C('#a7a298'), GRASS = C('#6f7f4c'), RAIL = C('#8d8a86'), BED = C('#6e675e'), cols = [];
    const run = (batch, a, b, o0, o1, y0a, y0b, y1a, y1b, col, up) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, P = (p, o, y) => [p[0] + nx * o, y, p[1] + nz * o]; batch.quad(P(a, o0, y0a), P(b, o0, y0b), P(b, o1, y1b), P(a, o1, y1a), col, null, up(nx, nz)); };
    for (const w of ways) {
      const pts = (w.kind === 3 ? w.pts : dig(w.pts)).map(p => [p[0] - cx, p[1] - cz, p[2]]), sub = w.kind === 0, steel = w.cls === 1 && (sub || w.kind === 3), hw = sub ? 1.95 : 2.35, seg = []; let acc = 4;
      for (let k = 1; k < pts.length; k++) {   // an embankment never stands across a street: there it is a bridge, or, where it is hardly higher than the street, only rails
        const a = pts[k - 1], b = pts[k], D = Math.hypot(b[0] - a[0], b[1] - a[1]); if (w.cls === 1 || Math.max(a[2], b[2]) < 0.35 || D < 0.2) { seg.push([a, b, w.cls]); continue; } const n = Math.ceil(D / 3), P = f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; let from = 0, was = null;
        for (let q = 0; q <= n; q++) { let c = null; if (q < n) { const m = P((q + 0.5) / n), v = [0, 2.5, -2.5].some(o => { const t = this.stream.nav(m[0] + cx + (b[1] - a[1]) / D * o, m[1] + cz - (b[0] - a[0]) / D * o); return t === 1 || t === 6; }); c = v ? (m[2] > 2.6 ? 1 : 9) : west && this.stream.nav(m[0] + cx, m[1] + cz) === 3 ? 9 : w.cls; } if (c !== was) { if (was !== null) seg.push([P(from / n), P(q / n), was]); from = q; was = c; } }
      }
      for (const [a, b, cls] of seg) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.2) continue; const low = Math.min(a[2], b[2]) < DEEP; if (!low && Math.max(a[2], b[2]) < 0.35) continue; const V = (x, y, z) => new THREE.Vector3(x, y, z), up = () => V(0, 1, 0), dn = () => V(0, -1, 0), ya = a[2], yb = b[2], T = steel ? S : B; if (cls === 9) continue;
        for (const r of [-0.72, 0.72]) { run(RL, a, b, r - 0.04, r + 0.04, ya + 0.14, yb + 0.14, ya + 0.14, yb + 0.14, RAIL, up); for (const s of [-1, 1]) run(RL, a, b, r + 0.04 * s, r + 0.04 * s, ya, yb, ya + 0.14, yb + 0.14, RAIL, (x, z) => V(x * s, 0, z * s)); }
        run(steel ? S : G, a, b, -hw, hw, ya, yb, ya, yb, steel ? DARK : BED, up);
        if (low) continue;   // in a cutting: only the track
        if (((w.cls === 1 && !steel) || (sub && cls === 2)) && L > 7 && Math.min(ya, yb) > 3.6) {   // Stadtbahn, and the U-Bahn where it stands high on masonry (Warschauer Straße): arcades of brick, a girder where a street or water passes
          const n = Math.max(1, Math.round(L / 9.5)), at = f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, ya + (yb - ya) * f], ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; for (let q = 0; q < n; q++) {
            const f0 = q / n, f1 = (q + 1) / n, m = at((f0 + f1) / 2), nv = this.stream.nav(m[0] + cx, m[1] + cz), open = nv === 1 || nv === 4 || nv === 3, A = at(f0), E = at(f1); run(B, A, E, -hw, hw, A[2] - (open ? 0.9 : 0.5), E[2] - (open ? 0.9 : 0.5), A[2] - (open ? 0.9 : 0.5), E[2] - (open ? 0.9 : 0.5), open ? CON : BRICK, dn);
            for (const s of [-1, 1]) { const out = (x, z) => V(x * s, 0, z * s); run(B, A, E, hw * s, hw * s, A[2] - (open ? 0.95 : 0.35), E[2] - (open ? 0.95 : 0.35), A[2] + 0.35, E[2] + 0.35, open ? STEEL : CON, out); if (open) continue; const cs = [0, 0.1, 0.1, 0.2, 0.33, 0.5, 0.67, 0.8, 0.9, 0.9, 1], h = c => (m[2] - 1.1) * (0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - (Math.abs(c * 2 - 1) / 0.8) ** 2))); for (let k2 = 0; k2 < 10; k2++) { const c0 = cs[k2], c1 = cs[k2 + 1]; if (c0 === c1) continue; const pier = c1 <= 0.1 || c0 >= 0.9, P = at(f0 + (f1 - f0) * c0), R = at(f0 + (f1 - f0) * c1), h0 = pier ? 0 : h(c0), h1 = pier ? 0 : h(c1); run(B, P, R, hw * s, hw * s, h0, h1, P[2] - 0.3, R[2] - 0.3, BRICK, out); if (!pier) run(B, P, R, 0, hw * s, h0, h1, h0, h1, BRICK, dn); } }
            if (!open) for (const e of [f0 + 0.1 / n, f1 - 0.1 / n]) { const p = at(e), s = e < (f0 + f1) / 2 ? 1 : -1, h = (m[2] - 1.1) * 0.42, qd = [[-hw, 0], [hw, 0], [hw, h], [-hw, h]].map(([o, y]) => [p[0] - uz * o, y, p[1] + ux * o]); B.quad(...qd, BRICK, null, V(ux * s, 0, uz * s)); if (s > 0) { const A1 = at(f0), r = 0.95; for (const o of [-hw + 0.3, 0, hw - 0.3]) { this.stream.block(A1[0] + cx - uz * o - ux * r, A1[1] + cz + ux * o - uz * r, A1[0] + cx - uz * o + ux * r, A1[1] + cz + ux * o + uz * r); } } }
          }
        } else if (cls === 1) {   // bridge or viaduct: open underneath
          const th = steel ? 1.35 : 0.95; run(T, a, b, -hw, hw, ya - th * (steel ? 0.2 : 1), yb - th * (steel ? 0.2 : 1), ya - th * (steel ? 0.2 : 1), yb - th * (steel ? 0.2 : 1), steel ? DARK : CON, dn);
          for (const s of [-1, 1]) { run(T, a, b, hw * s, hw * s, ya - th, yb - th, ya + 0.12, yb + 0.12, steel ? STEEL : CON, (x, z) => V(x * s, 0, z * s)); if (steel) { run(S, a, b, (hw - 0.35) * s, (hw - 0.35) * s, ya - th, yb - th, ya - 0.2, yb - 0.2, STEEL, (x, z) => V(-x * s, 0, -z * s)); for (const y of [-0.05 - th, -0.02]) run(S, a, b, (hw - 0.38) * s, (hw + 0.12) * s, ya + y, yb + y, ya + y, yb + y, STEEL, y < -0.5 ? dn : up); } }
          for (; acc < L; acc += steel ? 13 : 16) { const f = acc / L, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, y = ya + (yb - ya) * f - th, n = this.stream.nav(x + cx, z + cz); if (y < 2.4 || n === 1 || n === 4 || n === 3) continue; const rot = -Math.atan2(b[1] - a[1], b[0] - a[0]); if (steel) { S.box(x, y - 0.18, z, 0.45, 0.36, hw * 2, STEEL, rot); S.box(x, 0.3, z, 0.95, 0.6, 0.95, STONE, rot); S.box(x, y / 2, z, 0.42, y - 0.4, 0.42, STEEL, rot); S.box(x, y / 2, z, 0.56, y - 0.4, 0.2, STEEL, rot); } else B.box(x, y / 2, z, 1.1, y, hw * 1.5, CON, rot); cols.push([x + cx, z + cz]); } acc -= L;
        } else {   // embankment with walls of brick
          for (const s of [-1, 1]) { run(w.kind === 1 || w.kind === 2 || (sub && Math.min(ya, yb) > 2) ? B : G, a, b, (hw + 0.25) * s, (hw + 0.1) * s, 0, 0, ya, yb, BRICK, (x, z) => V(x * s, 0, z * s)); run(G, a, b, hw * s, (hw + 0.25) * s, ya + 0.02, yb + 0.02, ya + 0.02, yb + 0.02, CON, up); }
        }
      }
    }
    void GRASS; const M = this.mats, st = () => (M.steel ||= surface(Object.assign(new THREE.MeshStandardMaterial({ name: 'City_Steel', vertexColors: true, roughness: 0.55, metalness: 0.3 }), {}), 'paint', { dirt: 0.15 })), br = () => (M.brick ||= surface(new THREE.MeshStandardMaterial({ name: 'City_Brick', vertexColors: true, roughness: 0.9 }), 'brick', { dirt: 0.2 })), gr = () => (M.bed ||= surface(new THREE.MeshStandardMaterial({ name: 'City_Bed', vertexColors: true, roughness: 0.95 }), 'ballast', { c: 0.8 })), rl = () => (M.rail ||= new THREE.MeshStandardMaterial({ name: 'City_Rail', vertexColors: true, roughness: 0.35, metalness: 0.7 })), out = [];
    for (const [b, f, n] of [[S, st, 'City_ViaductSteel'], [B, br, 'City_Viaduct'], [G, gr, 'City_TrackBed'], [RL, rl, 'City_Rails']]) { if (!b.p.length) continue; const mat = f(); mat.userData.outdoor = true; const m = b.mesh(mat, n); m.position.set(cx, 0, cz); m.updateMatrix(); m.castShadow = n !== 'City_Rails'; m.receiveShadow = true; this.group.add(m); out.push(m); }
    for (const [x, z] of cols) { const r = 0.42; this.stream.block(x - r, z - r, x + r, z - r); this.stream.block(x + r, z - r, x + r, z + r); this.stream.block(x + r, z + r, x - r, z + r); this.stream.block(x - r, z + r, x - r, z - r); } this.stats.spans = this.built.size; return out;
  }
  // ── Vehicles ──
  model(k) {
    if (this.mats['v' + k]) return this.mats['v' + k]; const key = k, K = KIND[k], cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d'), W = 1024, H = 256; const pal = { u: ['#f0c800', '#f0c800', '#d9b400'], l: ['#8f1d1b', '#d9a441', '#8f1d1b'], t: ['#f4d400', '#f4f4f0', '#f4d400'], r: ['#c4121f', '#c4121f', '#8f0c16'], ...LOOK }[k], own = k in LOOK; if (own) k = k[1];
    // side: skirt, body, window band, roof edge
    g.fillStyle = pal[0]; g.fillRect(0, 0, W, H); if (k === 'l') { g.fillStyle = pal[1]; g.fillRect(0, 40, W, 96); } if (k === 't') { g.fillStyle = own ? pal[1] : '#f6f6f2'; g.fillRect(0, own ? 176 : 0, W, own ? 40 : 34); } g.fillStyle = '#1b2126'; g.fillRect(0, k === 't' ? 48 : 58, W, k === 't' ? 112 : 78); g.fillStyle = '#23272a'; g.fillRect(0, 238, W, 18);
    const gl = g.createLinearGradient(0, 50, 0, 150); gl.addColorStop(0, '#7f95a3'); gl.addColorStop(0.45, '#3a4750'); gl.addColorStop(1, '#222a30'); const nd = k === 't' ? 2 : 4; for (let i = 0; i < nd * 2 + 1; i++) { const w = W / (nd * 2 + 1), x = i * w; if (i % 2) { g.fillStyle = own ? pal[k === 'l' ? 2 : 1] : k === 'l' ? '#8f1d1b' : pal[0]; g.fillRect(x + 4, 34, w - 8, 204); g.fillStyle = '#15191c'; g.fillRect(x + w / 2 - 2, 34, 4, 204); g.fillStyle = gl; g.fillRect(x + 14, 54, w / 2 - 22, 110); g.fillRect(x + w / 2 + 8, 54, w / 2 - 22, 110); g.strokeStyle = '#00000055'; g.strokeRect(x + 4, 34, w - 8, 204); } else { g.fillStyle = gl; const q = 2; for (let j = 0; j < q; j++) g.fillRect(x + 6 + j * (w - 8) / q, k === 't' ? 54 : 64, (w - 8) / q - 8, k === 't' ? 98 : 66); } }
    if (k === 'r') { g.fillStyle = pal[0]; g.fillRect(0, 0, W, H); g.fillStyle = pal[2]; g.fillRect(0, 206, W, 18); if (own) { g.fillRect(0, 0, 104, H); g.fillRect(W - 104, 0, 104, H); } g.fillStyle = '#23272a'; g.fillRect(0, 228, W, 28); for (const y of [30, 128]) { g.fillStyle = '#15191c'; g.fillRect(120, y, W - 240, 56); for (let i = 0; i < 9; i++) { g.fillStyle = gl; g.fillRect(128 + i * 86, y + 4, 78, 48); } } for (const x of [24, W - 104]) { g.fillStyle = '#e9e6df'; g.fillRect(x, 96, 80, 118); g.fillStyle = '#15191c'; g.fillRect(x + 38, 96, 4, 118); g.fillStyle = gl; g.fillRect(x + 8, 108, 26, 60); g.fillRect(x + 46, 108, 26, 60); } g.fillStyle = '#fff'; g.font = '800 34px Arial'; g.textAlign = 'center'; if (!own) g.fillText('RE', W / 2, 112); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const em = document.createElement('canvas'); em.width = 256; em.height = 64; const e = em.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, 256, 64); e.fillStyle = '#ffe9c0'; if (k === 'r') { e.fillRect(30, 8, 196, 13); e.fillRect(30, 33, 196, 13); } else e.fillRect(0, 15, 256, 23); const et = new THREE.CanvasTexture(em); et.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshStandardMaterial({ name: 'City_Vehicle_' + key, map: tex, emissive: '#ffffff', emissiveMap: et, emissiveIntensity: 0, roughness: 0.32, metalness: 0.15, envMapIntensity: 1.2 }); mat.userData.outdoor = true;
    const P = [], N = [], T = [], I = [], L = K.len / 2 - 0.12, w = K.w / 2, h = K.h, q = (a, b, c, d, n, uv) => { const o = P.length / 3; for (const v of [a, b, c, d]) P.push(...v); for (let i = 0; i < 4; i++) N.push(...n); T.push(...uv.flat()); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }, sk = [0.02, 0.99], rf = [0.5, 0.965];
    for (const s of [1, -1]) { q([-L * s, 0, w * s], [L * s, 0, w * s], [L * s, h * 0.92, w * s], [-L * s, h * 0.92, w * s], [0, 0, s], [[0, 0], [1, 0], [1, 1], [0, 1]]); q([-L * s, h * 0.92, w * s], [L * s, h * 0.92, w * s], [L * s, h, w * 0.72 * s], [-L * s, h, w * 0.72 * s], [0, 0.7, 0.7 * s], [sk, sk, sk, sk]); q([L * s, 0, w * s], [L * s, 0, -w * s], [L * s, h, -w * s * 0.9], [L * s, h, w * s * 0.9], [s, 0, 0], [[0.0, 0], [0.105, 0], [0.105, 1], [0.0, 1]]); }
    q([-L, h, w * 0.72], [L, h, w * 0.72], [L, h, -w * 0.72], [-L, h, -w * 0.72], [0, 1, 0], [rf, rf, rf, rf]); q([-L, 0, -w], [L, 0, -w], [L, 0, w], [-L, 0, w], [0, -1, 0], [[0, 0.01], [0, 0.01], [0, 0.01], [0, 0.01]]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); geo.setIndex(I); const im = new THREE.InstancedMesh(geo, mat, 64); im.name = 'City_' + { u: 'UBahn', l: 'SBahn', t: 'Tram', r: 'Regio', at: 'TramA', al: 'MetroA', ar: 'TrainA' }[key]; im.count = 0; im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; this.group.add(im); return (this.mats['v' + key] = { im, mat, n: 0 });
  }
  update(dt, x, z, minutes, night) {
    if (!this.lines) return; this.t += dt; this.night = night; const now = performance.now();
    if (!this.lastNear || now - this.lastNear > 1500) { this.lastNear = now; const R = 520; this.near = this.lines.filter(l => l.box[0] < x + R && l.box[2] > x - R && l.box[1] < z + R && l.box[3] > z - R && l.p.some((p, i) => i % 3 === 0 && Math.abs(p[0] - x) < R + 200 && Math.abs(p[1] - z) < R + 200)); }
    if (this.cells.size && this.stream.cutsReady && (!this._b || now - this._b > 120)) { this._b = now; this.build(x, z); }
    const V = [];
    this.near.forEach(l => {
      if (!l.ams && !special.runs(l.k) && this.ride?.l !== l) return; TT.each(l, (id, pat, t) => { const [s, v, stop, nx] = TT.where(l, pat, t); const P = this.at(l, s, [0, 0, 0]); if ((Math.abs(P[0] - x) > 520 || Math.abs(P[1] - z) > 520) && this.ride?.id !== id) return; V.push({ id, l, s, v, stop, nx, t, pat, P }); });
    });
    this.queue(V, dt); this.vehicles = V; this.stats.vehicles = V.length; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), Q2 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), a = [0, 0, 0], b = [0, 0, 0], buses = []; const cnt = { u: 0, l: 0, t: 0, r: 0, at: 0, al: 0, ar: 0 }; this.cars = []; for (const o of V) if (o.l.k === 'u') { o.units = this.units(o.l, o.s); o.side = o.stop >= 0 ? this.sides.get(`${o.l.i}|${o.pat.idx[o.stop]}`) || 0 : 0; o.door = o.side ? TT.door(o.l, o.pat, o.t) : 0; } const good = this.trains.update(V, x, z, this.ride?.id, night);
    for (const o of V) {
      const { l, s, id } = o, sk = skin(l), K = KIND[sk]; o.pose = o.pose || null;
      for (let c = 0; c < K.cars; c++) {
        const U = l.k === 'u', sc = (U ? s + UNIT * UNITS / 2 : s) - (c + 0.5) * K.len; if (U) { this.far(l, sc + K.len * 0.36, a); this.far(l, sc - K.len * 0.36, b); } else { this.at(l, sc + K.len * 0.36, a); this.at(l, sc - K.len * 0.36, b); } if (a[2] < 0 || b[2] < 0 || sc < -K.len) continue; if (l.k !== 'b' && l.k !== 't') for (const p of [a, b]) if (p[2] < 0.35) p[2] = Cuts.at(p[0], p[1]) || p[2]; let ax = a[0], az = a[1], bx = b[0], bz = b[1]; const dx = ax - bx, dz = az - bz, L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
        if (l.k === 'b') { const w = this.lane(o, ax, az, nx, nz); ax += nx * w; az += nz * w; bx += nx * w; bz += nz * w; }
        if (l.k === 'b') { const q = this.shown.get(id); if (q && Dips.near(ax, az)) { q.low = Dips.level(q.low, (ax + bx) / 2, (az + bz) / 2); if (q.low) { a[2] = Dips.y(true, ax, az); b[2] = Dips.y(true, bx, bz); } } }   // on a motorway: down with the road
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, y = (a[2] + b[2]) / 2, yaw = -Math.atan2(dz, dx), pitch = Math.atan2(a[2] - b[2], L);
        if (y < 0.3 && y > -0.6 && l.k !== 'b' && l.k !== 't') { const n = this.stream.nav(mx, mz); if ((n === 3 || n === 1 && l.k !== 'r') && !(l.k === 'r' && this.ride?.id === id)) continue; }   // here the real track runs below the street
        if (c === 0 || !o.pose) o.pose = [mx, y, mz, yaw, dx / L, dz / L]; if (U && good?.has(o.id + '|' + (c >> 1))) continue; if (l.k === 'b') { const at = [mx, K.y + y, mz, yaw]; if (Math.abs(pitch) > 0.008) at.rot = Q.setFromAxisAngle(Y, yaw).multiply(Q2.setFromAxisAngle(Z, pitch)).clone(); buses.push(at); this.cars.push({ x: mx, z: mz, a: -yaw, v: o.v, h: { len: 12 }, bus: true, id, low: y < -0.05, y }); continue; }
        if (l.k === 't' && c % 2 === 0) this.cars.push({ x: mx, z: mz, a: -yaw, v: o.v, h: { len: 16 }, bus: true, id: id + '|' + c });
        const m = this.model(sk); if (m.n === undefined) m.n = 0; const i = cnt[sk]++; if (i < 64) { Q.setFromAxisAngle(Y, yaw).multiply(Q2.setFromAxisAngle(Z, pitch)); m.im.setMatrixAt(i, M.compose(pos.set(mx, y + K.y + (y > 0.3 || y < DEEP ? 0.1 : 0), mz), Q, one)); }
      }
    }
    for (const k in cnt) { const m = this.mats['v' + k]; if (!m) continue; m.im.count = Math.min(64, cnt[k]); m.im.visible = m.im.count > 0; m.im.instanceMatrix.needsUpdate = true; m.mat.emissiveIntensity = 0.04 + night * 0.9; }
    if (!this.busN) { this.busN = Props.pool(this.group, 'bus', 6, { cast: true }); this.busF = Props.pool(this.group, 'bus_lo', 24, {}); } buses.sort((p, q) => Math.hypot(p[0] - x, p[2] - z) - Math.hypot(q[0] - x, q[2] - z)); const nb = buses.filter(p => Math.hypot(p[0] - x, p[2] - z) < 60).slice(0, 6); this.busN.set(nb); this.busF.set(buses.slice(nb.length, nb.length + 24));
  }
  /** Trams and buses do not drive through what stands in front of them: cars before a red light, or each other. The plan (Timetable.js) goes on meanwhile, so whoever was held up drives a little faster until he is back on it. Only for the eye: it depends on the traffic around you. */
  queue(V, dt) {
    const M = (this.shown ||= new Map()), now = this.t, L = [], cars = this.traffic?.() || []; dt = Math.max(0.001, Math.min(0.1, dt));
    for (const o of V) { const k = o.l.k; if (k !== 't' && k !== 'b') continue; let q = M.get(o.id); if (!q || now - q.seen > 1.5) M.set(o.id, q = { s: o.s, low: undefined }); q.seen = now; const w = o.s - q.s; if (w < -0.5 || w > 90) q.s = o.s; const a = this.at(o.l, q.s, [0, 0, 0]), b = this.at(o.l, Math.max(0, q.s - 6), [0, 0, 0]), n = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, ux = (a[0] - b[0]) / n, uz = (a[1] - b[1]) / n, e = k === 'b' ? this._lane?.get(o.id)?.w ?? 2 : 0; Object.assign(q, { x: a[0] - uz * e, z: a[1] + ux * e, ux, uz, len: KIND[skin(o.l)].len * KIND[skin(o.l)].cars }); L.push([o, q]); }
    if (M.size > 200) for (const [id, q] of M) if (now - q.seen > 5) M.delete(id);
    for (const [o, q] of L) {
      const want = o.s - q.s; if (want <= 0) { o.s = Math.max(o.s, q.s); continue; } let free = 99; const see = (x, z, ux, uz, back, id) => { if (ux * q.ux + uz * q.uz < 0.6) return; const dx = x - q.x, dz = z - q.z, f = dx * q.ux + dz * q.uz; if (f > 60 || f < -0.4 || Math.abs(-dx * q.uz + dz * q.ux) > 1.7 || id && Math.abs(f) <= 0.4 && id > o.id) return; free = Math.min(free, f - back - 1.4); };
      if (want > 45) q.through = true; else if (want < 1) q.through = false; if (!q.through) { if (!q.low) for (const c of cars) if (!c.low && !c.dead) see(c.x, c.z, Math.cos(c.a), Math.sin(c.a), c.h.len / 2, 0); for (const [p, r] of L) if (p !== o) see(r.x, r.z, r.ux, r.uz, r.len, p.id); }   // held up for too long (a jam that does not move): on through it, as the timetable wants
      const go = Math.min(want, Math.max(0, free), (Math.max(o.v, 6) * 1.25 + 1) * dt); q.s += go; const lag = want - go; if (lag > 0.02) { o.s = q.s; o.P = this.at(o.l, o.s, [0, 0, 0]); } if (lag > 1.5) { o.v = go / dt; o.stop = -1; }
    }
  }
  /** Buses drive on the right half of the carriageway. */
  lane(o, x, z, nx, nz) { const L = (this._lane ||= new Map()); let q = L.get(o.id); if (!q) { if (L.size > 80) L.clear(); L.set(o.id, q = { w: 2, at: 0 }); } if (performance.now() - q.at > 300) { q.at = performance.now(); let r = 0; while (r < 9 && this.stream.nav(x + nx * r, z + nz * r) === 1) r += 0.75; q.goal = Math.max(0, Math.min(3.6, Math.max(r - 3.6, r * 0.42))); } q.w += ((q.goal ?? 2) - q.w) * 0.03; return q.w; }
  /** For the map: where every vehicle of the chosen kinds is now → [{ l, x, z, h, id }]. */
  fleet(minutes, kinds, box) {
    const out = [], P = [0, 0, 0]; for (const l of this.lines || []) { if (!kinds.includes(l.k) || !special.runs(l.k) || (box && (l.box[0] > box[2] || l.box[2] < box[0] || l.box[1] > box[3] || l.box[3] < box[1]))) continue; TT.each(l, (id, pat, t) => { const [s] = TT.where(l, pat, t); this.at(l, s, P); if (box && (P[0] < box[0] || P[0] > box[2] || P[1] < box[1] || P[1] > box[3])) return; out.push({ l, x: P[0], z: P[1], h: P[2], id, s }); }); } return out;
  }
  // ── Riding along ──
  board(x, z, y = 0) { let best = null, bd = 9; for (const o of this.vehicles || []) { if (!o.pose || o.stop < 0 || o.l.k === 'r' || Math.abs(o.pose[1] - y) > 3) continue; const K = KIND[skin(o.l)]; for (let c = 0; c < K.cars; c++) { const d = Math.hypot(o.pose[0] - o.pose[4] * c * K.len - x, o.pose[2] - o.pose[5] * c * K.len - z); if (d < bd) { bd = d; best = o; } } } return best; }
  /** o = the trip; at = { unit, ox, oz }: where you get in (U-Bahn), else near the front. */
  start(o, at = null) { this.ride = { id: o.id, l: o.l, unit: at?.unit ?? 0, ox: at?.ox ?? DOORS[3] - 1.4, oz: at?.oz ?? 0 }; }
  /** A door of a train that stands here with open doors, next to (x, z): { o, unit, ox, side, d } or null. */
  doorAt(x, z, y, reach = 2.6) {
    let b = null; for (const o of this.vehicles || []) { if (!o.units || o.door < 0.8) continue; o.units.forEach((u, unit) => { if (!u || Math.abs(u.y + 0.95 - y) > 1.2) return; const ax = x - u.x, az = z - u.z, al = ax * u.dx + az * u.dz, ac = -ax * u.dz + az * u.dx; if (Math.sign(ac) !== o.side || Math.abs(ac) > HALF + reach) return; for (const d of DOORS) { const e = Math.abs(al - d); if (e < 2.2 && (!b || e < b.e)) b = { o, unit, ox: d, side: o.side, e, d: Math.abs(ac) - HALF }; } }); } return b;
  }
  /** Walk about in the train: metres in the world. → true when you step out through an open door. */
  walk(mx, mz) {
    const R = this.ride, o = R && this.vehicles?.find(v => v.id === R.id), u = o?.units?.[R.unit]; if (!u) return false; const ox = R.ox + mx * u.dx + mz * u.dz, oz = R.oz - mx * u.dz + mz * u.dx, W = HALF - 0.42;
    if (o.door > 0.8 && Math.sign(oz) === o.side && Math.abs(oz) > W && DOORS.some(d => Math.abs(ox - d) < 0.8)) return true; R.ox = Math.max(-11, Math.min(11, ox)); R.oz = Math.max(-W, Math.min(W, oz)); return false;
  }
  /** Where the passenger is now: { pos, yaw, stop, next, line } or null when the ride is over. */
  passenger() {
    const R = this.ride; if (!R) return null; let o = this.vehicles?.find(v => v.id === R.id);
    if (!o && /^S4[12]$/.test(R.l.ref)) { o = this.vehicles?.find(v => v.l === R.l && v.s < 60 && v.t < 60); if (o) R.id = o.id; }   // once round the ring: the next round
    const u = o?.units ? o.units[R.unit] : null; if (o && u) return (R.last = { x: u.x + u.dx * R.ox - u.dz * R.oz, z: u.z + u.dz * R.ox + u.dx * R.oz, y: u.y + Math.sin(u.pitch) * R.ox + 1.1, yaw: Math.atan2(-u.dx, -u.dz), stop: o.stop >= 0 ? o.l.stops[o.pat.idx[o.stop]][1] : null, at: o.stop >= 0 ? o.pat.idx[o.stop] : -1, door: o.door, next: o.l.stops[o.pat.idx[o.nx]][1], line: o.l.ref, to: TT.dest(o.l, o.pat), kind: 'u', h: u.y, side: [-u.dz * (o.side || 1), u.dx * (o.side || 1)], end: o.stop === o.pat.idx.length - 1, id: o.id, s: o.s });
    if (!o || o.units || !o.pose) return R.last ? { ...R.last, over: true, under: !!o, id: R.id } : null; const K = KIND[skin(o.l)], p = o.pose, f = K.len / 2 - (o.l.k === 'b' ? 1.4 : 0.9), name = k => o.l.stops[o.pat.idx[k]][1];
    return (R.last = { x: p[0] + p[4] * f, z: p[2] + p[5] * f, y: p[1] + K.y + K.floor, yaw: Math.atan2(-p[4], -p[5]), stop: o.stop >= 0 ? name(o.stop) : null, next: name(o.nx), line: o.l.ref, to: TT.dest(o.l, o.pat), kind: o.l.k, ams: !!o.l.ams, h: p[1], side: [-p[5], p[4]], end: o.stop === o.pat.idx.length - 1, id: o.id, s: o.s });
  }
  sleep() { this.trains.sleep(); for (const k of ['u', 'l', 't', 'r']) if (this.mats['v' + k]) this.mats['v' + k].im.visible = false; }
}
void TRAM_TOP;
