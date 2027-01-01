// Berlin Life — CityStations (Dec 2026): the stations of the game at their real place in the open city.
// Data: public/assets/city/stations.json (tools/city/build_rails.py): place → lines + street entrances from OpenStreetMap and the
// survey of the city. Stairs that lead down are really there: a tiled pit with steps, railings and the blue U or green S.
import { inAms } from './Amsterdam.js';
import * as THREE from 'three';
import { U } from './CityMaterials.js';
import { photo } from '../state/Outdoor.js';
import { Batch } from '../state/Surroundings.js';
import { Cuts } from './CityCuts.js';
import { DATA, hasOpen } from './OpenStations.js';
import { PLATFORM } from '../data/stationRoofs.js';
import { outsideHalls } from '../data/stationHalls.js';

const within = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const base = new URL('/assets/city/', location.href).href, LEN = 5.6, DEEP = 3.3, HALL = [[759, 600, 9, 5.2, 11.4]];   // Jannowitzbrücke: width and ridge from the survey, the rest by eye
export class CityStations {
  constructor(group, stream) { Object.assign(this, { group, stream }); stream.on((e, t) => e === 'add' && this.platforms(t)); this.places = []; this.live = new Map(); this.sign = new Map(); stream.stairs = null; this.ready = Promise.all([fetch(base + 'stations.json').then(r => r.json()), DATA.ready]).then(([j]) => { this.places = j; this.entries = j.flatMap(p => p.e.map((e, i) => ({ place: p, i, x: e[0], z: e[1], dir: e[2], up: !!e[3], ref: e[4], w: e[5], s: /^S/.test(p.l[0][0]) && !p.l.some(l => /^U/.test(l[0])) }))); this.raise(); stream.stairs = this.entries; return this; }); this.ready.catch(() => { stream.stairs = []; }); }
  /** Stations that stand in the open city (CityPlatforms.js): their entrances lead up, not down; the one next to a real staircase is only a sign. */
  raise() {
    for (const s of DATA.list || []) { const E = this.entries.filter(e => e.place.l.some(l => l[0] === s.line && l[1] === s.i)); if (E[0]?.place.l.every(l => hasOpen(l[0], l[1]))) for (const e of E) e.up = true; for (const p of s.p) for (const q of p.st) if (q.open) { const k = Math.min(p.s.length - 1, Math.max(0, Math.round((q.u + q.d * q.len) / 3))), a = p.s[k], v = q.v + q.w / 2, x = a[0] + a[3] * v, z = a[1] + a[4] * v; for (const e of E) if (e.up && Math.hypot(e.x - x, e.z - z) < 14) e.walk = true; } }
  }
  std(o) { const m = new THREE.MeshStandardMaterial({ roughness: 0.6, ...o }); m.userData.outdoor = true; return m; }
  find(line, idx, name) { const n = s => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''); return this.places.find(p => p.l.some(l => l[0] === line && l[1] === idx)) || this.places.find(p => n(p.n) === n(name)) || null; }
  /** Entrance to arrive at: the one closest to the platform of that line (or to a given street point). */
  arrival(place, line, at) { const l = place.l.find(q => q[0] === line) || place.l[0], c = at || [l[2], l[3]]; return this.entries.filter(e => e.place === place).sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1]))[0]; }
  /** `ams` = the ways in to the stations of Amsterdam (walk/Ams.js). */
  nearest(x, z) { let b = null, bd = 1e9; for (const e of (inAms(x) ? this.ams : this.entries) || []) { const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; b = e; } } return b && { e: b, d: bd }; }
  // ── Platforms above the street: slab, posts and a long roof on the real outline ──
  platforms(t) {
    if (!DATA.list) { DATA.ready.then(() => t.root && this.platforms(t)); return; } const own = (x, z) => DATA.list.some(s => Math.abs(s.x - x) < 200 && Math.abs(s.z - z) < 200 && s.p.some(p => p.s.some(a => { const m = (a[5] + a[6]) / 2; return Math.hypot(a[0] + a[3] * m - x, a[1] + a[4] * m - z) < 8; })));
    const B = new Batch(), G = new Batch(), C = h => new THREE.Color(h), CON = C('#a29d92'), STEEL = C('#4b6356'), ROOF = C('#8d978a'), up = new THREE.Vector3(0, 1, 0), dn = new THREE.Vector3(0, -1, 0); for (const p of t.meta.pl || []) {
      if (p[1]) continue; const q = []; for (let i = 3; i + 1 < p.length; i += 2) q.push([p[i] / 40, p[i + 1] / 40]); if (q.length < 3) continue; let A = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; A += a[0] * b[1] - b[0] * a[1]; }); if (Math.abs(A) / 2 < 60) continue; const cx = q.reduce((s, a) => s + a[0], 0) / q.length, cz = q.reduce((s, a) => s + a[1], 0) / q.length; if (own(cx + t.cx, cz + t.cz)) continue; const rail = PLATFORM[`${Math.round(cx + t.cx)},${Math.round(cz + t.cz)}`] || (p[0] ? 5.6 : 0), deep = rail ? 0 : Math.min(0, ...[[cx, cz], ...q].map(a => Cuts.at(a[0] + t.cx, a[1] + t.cz)).sort((a, b) => a - b).slice(1, 2)); if (!rail && deep > -1.5) continue; const y = (rail || deep) + 0.96, hall = HALL.find(h => Math.hypot(h[0] - cx - t.cx, h[1] - cz - t.cz) < 25), big = q.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1; return [x + (x - cx) / d * 0.8, z + (z - cz) / d * 0.8]; });
      const whole = q.map(a => [a[0] + t.cx, a[1] + t.cz]), free = outsideHalls(whole), covered = free.length !== 1 || free[0] !== whole, roofs = covered ? free.map(P => P.map(a => [a[0] - t.cx, a[1] - t.cz])) : [big];
      try { B.flat(q, y, CON); if (!hall) for (const r of roofs) B.flat(r, y + 3.7, ROOF); } catch { continue; } const side = (L, y0, y1, c, S = B) => L.forEach((a, i) => { const b = L[(i + 1) % L.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = new THREE.Vector3((b[1] - a[1]) / l * (A > 0 ? 1 : -1), 0, -(b[0] - a[0]) / l * (A > 0 ? 1 : -1)); S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, null, n); }); side(q, y - 0.9, y, CON); void up; void dn; if (hall) { this.vault(B, q, y, hall); continue; } for (const r of roofs) side(r, y + 3.35, y + 3.7, STEEL);
      q.forEach((a, i) => { const b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 3; s < l - 1; s += 7.5) { const x = a[0] + (b[0] - a[0]) * s / l, z = a[1] + (b[1] - a[1]) * s / l, ix = x + (cx - x) * 0.04, iz = z + (cz - z) * 0.04; if (covered && !roofs.some(r => within(r, ix, iz))) continue; B.box(ix, y + 1.85, iz, 0.2, 3.7, 0.2, STEEL); if (this.stream.nav(ix + t.cx, iz + t.cz) !== 1 && s % 15 < 7.5 && rail) B.box(ix, (y - 0.9) / 2, iz, 0.45, y - 0.9, 0.45, STEEL); } });
    }
    if (!B.p.length) return; const m = this._pm ||= Object.assign(this.std({ name: 'City_Platform', vertexColors: true, roughness: 0.7, side: THREE.DoubleSide })), o = B.mesh(m, 'City_Platform'); void G; o.castShadow = o.receiveShadow = true; t.root.add(o);
  }
  /** A hall over a platform and the track on both sides of it: walls of sheet and glass, a vaulted roof on steel ribs, open ends. h = [x, z, metres beyond the platform, height of the walls, of the ridge] above the floor. */
  vault(B, q, y, h) {
    const C = k => new THREE.Color(k), SHEET = C('#9a8f78'), PANE = C('#8fa6ac'), RIB = C('#4a5a54'), TOP = C('#6c716c'), UNDER = C('#d9d5c8'), up = new THREE.Vector3(0, 1, 0), dn = new THREE.Vector3(0, -1, 0); let a = null, b = null, d = 0; for (const m of q) for (const n of q) { const l = Math.hypot(m[0] - n[0], m[1] - n[1]); if (l > d) { d = l; a = m; b = n; } }
    const ux = (b[0] - a[0]) / d, uz = (b[1] - a[1]) / d, cut = s => { const V = []; q.forEach((m, i) => { const n = q[(i + 1) % q.length], f = (m[0] - a[0]) * ux + (m[1] - a[1]) * uz - s, g = (n[0] - a[0]) * ux + (n[1] - a[1]) * uz - s; if (f * g > 0 || f === g) return; const k = f / (f - g), x = m[0] + (n[0] - m[0]) * k, z = m[1] + (n[1] - m[1]) * k; V.push((x - a[0]) * -uz + (z - a[1]) * ux); }); return V.length ? (Math.min(...V) + Math.max(...V)) / 2 : 0; };
    const N = Math.max(4, Math.round((d - 16) / 6)), K = 8, rows = [...Array(N + 1)].map((_, i) => { const s = 8 + (d - 16) * i / N, v = cut(s); return [...Array(K + 1)].map((_, k) => { const th = Math.PI * k / K, o = v - Math.cos(th) * h[2], e = h[3] + Math.sin(th) * (h[4] - h[3]); return [a[0] + ux * s - uz * o, y + e, a[1] + uz * s + ux * o]; }); });
    const low = (p, e) => [p[0], y + e, p[2]], side = [new THREE.Vector3(uz, 0, -ux), new THREE.Vector3(-uz, 0, ux)];
    rows.forEach((r, i) => {
      const n = rows[i + 1]; for (const [k, w] of [[0, 0], [K, 1]]) { B.box(r[k][0], y + h[3] / 2 - 0.9, r[k][2], 0.3, h[3] + 1.8, 0.3, RIB); if (!n) continue; for (const [e0, e1, c] of [[-0.95, 1.2, SHEET], [1.2, h[3] - 0.5, PANE], [h[3] - 0.5, h[3], SHEET]]) B.quad(low(r[k], e0), low(n[k], e0), low(n[k], e1), low(r[k], e1), c, null, side[w]); }
      for (let k = 0; k < K; k++) { const in_ = p => [p[0], p[1] - 0.3, p[2]], f = [ux * 0.16, uz * 0.16], m = (p, s) => [p[0] + f[0] * s, p[1], p[2] + f[1] * s]; for (const s of [-1, 1]) B.quad(m(in_(r[k]), s), m(in_(r[k + 1]), s), m(r[k + 1], s), m(r[k], s), RIB, null, new THREE.Vector3(ux * s, 0, uz * s)); if (!n) continue; B.quad(r[k], n[k], n[k + 1], r[k + 1], k === 3 || k === 4 ? PANE : TOP, null, up); B.quad(in_(r[k]), in_(n[k]), in_(n[k + 1]), in_(r[k + 1]), UNDER, null, dn); }
    });
  }
  // ── Shared materials ──
  kit() {
    if (this.k) return this.k; const pit = this.std({ name: 'City_Pit', vertexColors: true, roughness: 0.45, map: photo('concrete_c', false) }); pit.map = null; pit.onBeforeCompile = s => {
      Object.assign(s.uniforms, { eye: U.eye }); s.vertexShader = 'attribute float aW; varying vec3 vWp; flat varying vec4 vO; flat varying float vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz; vO = vec4(modelMatrix[3].xz, modelMatrix[0].xz); vW = aW;');
      s.fragmentShader = 'uniform vec3 eye; varying vec3 vWp; flat varying vec4 vO; flat varying float vW;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vWp.y < .09 && eye.y > .12) { vec3 h = eye + (vWp - eye) * ((eye.y - .1) / (eye.y - vWp.y)); vec2 r = h.xz - vO.xy; float a = dot(r, vO.zw), b = dot(r, vec2(-vO.w, vO.z)); if (a < 0. || a > ${LEN.toFixed(1)} || abs(b) > vW * .5) discard; }
        diffuseColor.rgb *= mix(.42, 1., smoothstep(${(-DEEP).toFixed(1)}, .1, vWp.y)); { vec2 t = fract(vec2(vWp.x + vWp.z, vWp.y) / vec2(.3, .15)); diffuseColor.rgb *= .9 + .1 * step(.04, t.x) * step(.06, t.y); }`); };
    const metal = this.std({ name: 'City_EntranceMetal', vertexColors: true, metalness: 0.3, roughness: 0.45 }), glow = this.std({ name: 'City_PitLight', color: '#fff1d0', emissive: '#ffe9c0', emissiveIntensity: 0.9 }); return (this.k = { pit, metal, glow });
  }
  signTex(s, name) {
    const key = (s ? 'S' : 'U') + name; if (this.sign.has(key)) return this.sign.get(key); const c = document.createElement('canvas'); c.width = 512; c.height = 192; const x = c.getContext('2d'); x.fillStyle = s ? '#17803f' : '#1b4b9a'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#fff'; x.textBaseline = 'middle'; let fs = 58; do { x.font = `700 ${fs}px "Helvetica Neue", Arial, sans-serif`; fs -= 2; } while (x.measureText(name).width > 480); x.textAlign = 'center'; x.fillText(name, 256, 66); x.fillStyle = s ? '#17803f' : '#1b4b9a'; x.fillRect(0, 128, 64, 64); x.fillStyle = '#fff'; x.font = '900 54px Arial'; x.fillText(s ? 'S' : 'U', 32, 162);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 6; const m = this.std({ name: 'City_StationSign', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.15, roughness: 0.35 }); this.sign.set(key, m); return m;
  }
  make(e) {
    const g = new THREE.Group(), K = this.kit(), w = e.w, P = [], N = [], C = [], W = [], geos = [], col = h => new THREE.Color(h), put = (B, a, b, c, d, n, cl) => { for (const v of [a, b, c, a, c, d]) { B.p.push(...v); B.n.push(...n); B.c.push(cl.r, cl.g, cl.b); B.w.push(w); } }; g.name = 'City_Entrance'; g.position.set(e.x, 0, e.z); g.rotation.y = -e.dir; const pit = { p: P, n: N, c: C, w: W }, met = { p: [], n: [], c: [], w: [] }, box = (x, y, z, a, b, c, cl) => { const h = [a / 2, b / 2, c / 2]; for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const n = [0, 0, 0]; n[i] = s; const u = (i + 1) % 3, v = (i + 2) % 3, q = (p, r) => { const o = [x, y, z]; o[i] += h[i] * s; o[u] += h[u] * p; o[v] += h[v] * r; return o; }; if (s > 0) put(met, q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), n, cl); else put(met, q(-1, 1), q(1, 1), q(1, -1), q(-1, -1), n, cl); } };
    const DK = col('#2b3033'), BL = col(e.s ? '#17803f' : '#1b4b9a'), ST = col('#a9a398'), hw = w / 2;
    if (!e.up) {
      const n = 16, dx = LEN / n, dy = DEEP / n, TILE = col('#e6dfc8'), ED = col('#c9c3b6'), RI = col('#8d877c'); for (let i = 0; i < n; i++) { const x = i * dx, y = 0.1 - i * dy; put(pit, [x, y - dy, hw], [x + dx, y - dy, hw], [x + dx, y - dy, -hw], [x, y - dy, -hw], [0, 1, 0], i % 1 ? ED : ED); put(pit, [x, y - dy, -hw], [x, y - dy, hw], [x, y, hw], [x, y, -hw], [1, 0, 0], RI); }
      put(pit, [0, 0.1, -hw], [0, -DEEP, -hw], [LEN, -DEEP, -hw], [LEN, 0.1, -hw], [0, 0, 1], TILE); put(pit, [LEN, 0.1, hw], [LEN, -DEEP, hw], [0, -DEEP, hw], [0, 0.1, hw], [0, 0, -1], TILE); put(pit, [LEN, 0.1, -hw], [LEN, -0.9, -hw], [LEN, -0.9, hw], [LEN, 0.1, hw], [-1, 0, 0], TILE); put(pit, [LEN, -0.9, -hw], [LEN, -DEEP, -hw], [LEN, -DEEP, hw], [LEN, -0.9, hw], [-1, 0, 0], col('#ffe2a8'));
      // railing and stone curb around three sides
      for (const s of [-1, 1]) { box(LEN / 2, 0.2, (hw + 0.12) * s, LEN + 0.4, 0.4, 0.22, ST); box(LEN / 2, 1.05, (hw + 0.12) * s, LEN + 0.3, 0.06, 0.06, DK); box(LEN / 2, 0.72, (hw + 0.12) * s, LEN + 0.3, 0.035, 0.035, DK); for (let i = 0; i <= 5; i++) box(i * LEN / 5, 0.72, (hw + 0.12) * s, 0.05, 0.7, 0.05, DK); } box(LEN + 0.12, 0.2, 0, 0.22, 0.4, w + 0.46, ST); box(LEN + 0.12, 1.05, 0, 0.06, 0.06, w + 0.3, DK); box(LEN + 0.12, 0.72, 0, 0.035, 0.035, w + 0.3, DK);
      const SX = 0.25, sz = hw + 0.42; box(SX, 1.7, sz, 0.1, 3.4, 0.1, DK); this.plates(g, e, SX, 3.05, sz, geos);
    } else { const sz = 0; box(-0.3, 1.7, sz + 1.2, 0.1, 3.4, 0.1, DK); this.plates(g, e, -0.3, 3.05, sz + 1.2, geos); void BL; }
    for (const [B, m, ro] of [[pit, K.pit, 502], [met, K.metal, 0]]) { if (!B.p.length) continue; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); q.setAttribute('aW', new THREE.Float32BufferAttribute(B.w, 1)); geos.push(q); const o = new THREE.Mesh(q, m); o.renderOrder = ro; o.castShadow = m === K.metal; o.receiveShadow = true; g.add(o); }
    this.group.add(g); return { g, geos };
  }
  plates(g, e, x, y, z, geos) {   // the cube with U/S on the mast and the name board under it
    const m = this.signTex(e.s, e.place.n), G = (w, h, u0, v0, u1, v1) => { const q = new THREE.PlaneGeometry(w, h); q.attributes.uv.array.set([u0, v1, u1, v1, u0, v0, u1, v0]); geos.push(q); return q; }, cube = G(0.72, 0.72, 0, 0, 0.125, 1 / 3), board = G(1.7, 0.42, 0, 1 / 3, 1, 1); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, p = new THREE.Mesh(cube, m); p.rotation.y = a; p.position.set(x + Math.sin(a) * 0.36, y + 0.55, z + Math.cos(a) * 0.36); g.add(p); } for (const s of [0, 1]) { const p = new THREE.Mesh(board, m); p.rotation.y = -Math.PI / 2 + s * Math.PI; p.position.set(x + (s ? 0.06 : -0.06), y - 0.12, z); g.add(p); }
  }
  update(x, z, night) {
    if (!this.entries) return; for (const e of this.entries) {
      const d = Math.hypot(e.x - x, e.z - z), o = this.live.get(e); if (d < 230 && !o) { if (!this.stream.loaded(e.x, e.z, 8)) continue; if (this.settle(e)) { this.live.set(e, this.make(e)); this.walls(e); } } else if (o && d > 300) { o.g.removeFromParent(); for (const q of o.geos) q.dispose(); this.live.delete(e); }
    }
    if (this.nw !== night) { this.nw = night; for (const m of this.sign.values()) m.emissiveIntensity = 0.12 + night * 0.75; }
  }
  /** Move an entrance that ended up inside a wall to the pavement in front of it. */
  settle(e) { if (e.ok) return true; const S = this.stream, bad = (x, z) => S.nav(x, z) === 3; if (e.up || bad(e.x, e.z)) { if (bad(e.x, e.z)) { e.up = true; const [x, z] = S.freeNear(e.x, e.z); e.dir = Math.atan2(e.z - z, e.x - x); e.x = x; e.z = z; } } else { const c = Math.cos(e.dir), s = Math.sin(e.dir); let n = 0; for (let k = 1; k < 6; k++) if (bad(e.x + c * k, e.z + s * k) || S.nav(e.x + c * k, e.z + s * k) === 1) n++; if (n > 1) { let best = null; for (let k = 0; k < 8; k++) { const a = e.dir + k * Math.PI / 4; let q = 0; for (let r = 1; r < 6; r++) { const v = S.nav(e.x + Math.cos(a) * r, e.z + Math.sin(a) * r); if (v === 3) q += 2; else if (v === 1) q += 1; } if (!best || q < best[0]) best = [q, a]; } e.dir = best[1]; } } e.ok = true; return true; }
  walls(e) { if (e.up) return; const c = Math.cos(e.dir), s = Math.sin(e.dir), h = e.w / 2 + 0.12, L = (x, z) => [e.x + x * c - z * s, e.z + x * s + z * c], seg = (a, b) => this.stream.block(...a, ...b); seg(L(0, -h), L(LEN, -h)); seg(L(0, h), L(LEN, h)); seg(L(LEN + 0.1, -h), L(LEN + 0.1, h)); }
  /** Standing on the stairs? → { e, depth (m below the street), in } */
  stairs(x, z) { for (const e of this.live.keys()) { const c = Math.cos(e.dir), s = Math.sin(e.dir), dx = x - e.x, dz = z - e.z, a = dx * c + dz * s, b = -dx * s + dz * c; if (e.walk) continue; if (e.up) { if (Math.hypot(dx, dz) < 1.7) return { e, depth: 0, in: true }; } else if (a > 0 && a < LEN && Math.abs(b) < e.w / 2 + 0.2) return { e, depth: a / LEN * DEEP, in: a > 3.9 }; } return null; }
}
export const STAIRS = LEN;
