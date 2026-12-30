// Berlin Life — CityUsers (23 Dec 2026, roadmap 12): people who use the city, by hour, weather and kind of block.
//   playground  children who run about, one grown-up who watches · pitch  a few who play, with a ball · table tennis · benches · gardens  somebody who works there
//   piers  an angler · lawns  people on a blanket when it is warm · umbrellas when it rains
// Same people as everywhere (Crowd.js), at most 6 (phone) or 11 at a time; the pavement gets fewer of them for it (CityLife.extra).
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { People } from '../people/People.js';
import { season } from '../state/Season.js';
import { merged } from './CityPlaces.js';
import { look } from '../state/Chance.js';
import { clock } from '../state/Clock.js';

const hash = (x, z, k = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 31.7) * 43758.5453; return s - Math.floor(s); }, TAU = Math.PI * 2, bell = (h, m, w) => Math.exp(-((h - m) ** 2) / (w * w));
/** Who walks here, by kind of block (CityStream.kind); everybody else may come as well. */
export const WHO = { M: ['m_suit', 'f_office', 'm_suit', 'f_sweater'], E: ['m_old', 'f_old', 'm_hoodie', 'f_long', 'm_parka'], D: ['f_old', 'm_old', 'f_sweater', 'm_shirt'], V: ['f_office', 'm_old', 'm_suit', 'f_stripe'], G: ['f_old', 'm_shirt', 'f_stripe', 'm_old'], K: ['m_old', 'f_old', 'f_stripe'], A: ['f_long', 'm_hoodie', 'f_stripe', 'm_shirt', 'f_club', 'm_club'], B: ['f_long', 'm_hoodie', 'f_stripe', 'm_parka'], I: ['m_parka', 'm_shirt', 'm_hoodie'], P: ['f_stripe', 'm_hoodie', 'f_long', 'm_old'], Z: ['f_old', 'm_old'], S: ['f_office', 'm_hoodie', 'f_long', 'm_shirt'] };
/** How many of them, compared with a street in Mitte. */
export const BUSY = { A: 1.1, B: 1, C: 0.95, M: 1.1, S: 0.8, F: 0.75, E: 0.8, D: 0.65, P: 0.9, O: 0.6, G: 0.35, V: 0.3, K: 0.4, I: 0.32, R: 0.5, Z: 0.25, L: 0.25, W: 0.16, Y: 0.4 };
const COLD = ['m_parka', 'f_sweater', 'f_office', 'm_suit', 'm_old', 'f_old', 'm_hoodie'], NIGHT = ['m_club', 'f_club', 'm_hoodie', 'f_long', 'm_parka'];
/** R: the dice of this place (Chance.js). */
export function who(letter, h, R) { const r = R(); if (season.winter && r < 0.55) return R.of(COLD); if ((h > 21 || h < 5) && r < 0.6) return R.of(NIGHT); const l = WHO[letter]; return l && r < 0.7 ? R.of(l) : null; }

// Nobody has a picnic here: sheep, goats and memorials [x, z, radius]
const NO_LAWN = [[6853, -494, 190], [1922, 8257, 34], [6980, 9110, 260], [-12122, 10240, 40], [4002, 3521, 300], [8810, 3880, 90], [-16710, 9225, 110], [-2938, 10958, 90], [5363, 659, 120]];
export class CityUsers {
  constructor(group, life) { Object.assign(this, { group, life, on: new Map(), wait: 0, t: 0 }); this.max = People.mobile() ? 6 : 11; }
  geo() {
    const mat = this.mat = new THREE.MeshStandardMaterial({ name: 'City_Users', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }); mat.userData.outdoor = true;
    const cone = new THREE.ConeGeometry(0.52, 0.2, 8, 1, true).translate(0, 0.86, 0), stick = new THREE.CylinderGeometry(0.008, 0.008, 0.95, 5).translate(0, 0.45, 0); this.brolly = new THREE.InstancedMesh(merged([[cone, '#ffffff'], [stick, '#8a8f94']]), mat, 24); this.brolly.name = 'City_Umbrellas';
    this.blanket = new THREE.InstancedMesh(merged([[new THREE.PlaneGeometry(1.9, 1.5).rotateX(-Math.PI / 2), '#ffffff'], [new THREE.BoxGeometry(0.34, 0.2, 0.24).translate(0.7, 0.1, 0.5), '#b9885a'], [new THREE.CylinderGeometry(0.035, 0.035, 0.24, 7).translate(0.35, 0.12, 0.55), '#33552f']]), mat, 8); this.blanket.name = 'City_Blankets';
    this.balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 2), new THREE.MeshStandardMaterial({ name: 'City_PlayBall', roughness: 0.6 }), 4); this.balls.material.userData.outdoor = true; this.balls.name = 'City_PlayBalls';
    this.rods = new THREE.InstancedMesh(merged([[new THREE.CylinderGeometry(0.004, 0.011, 3.1, 5).rotateX(1.05).translate(0, 0.78, 1.36), '#2c2620'], [new THREE.CylinderGeometry(0.0015, 0.0015, 1.5, 3).translate(0, 0.8, 2.7), '#d8dcdc']]), mat, 4); this.rods.name = 'City_Rods';
    for (const m of [this.brolly, this.blanket, this.balls, this.rods]) { m.count = 0; m.frustumCulled = false; m.castShadow = true; this.group.add(m); }
  }
  /** What people would do around here now → [distance, key, make()] */
  plans(h) {
    const e = this.life.eye, S = this.life.stream, L = [], dry = season.rain < 0.1 && season.snowing < 0.1, off = clock.weekday > 4, add = (d, k, f, w = 1) => L.push([d - w * 12, k, f]), play = [];
    for (const [t] of this.life.lists) {
      if (t.d > 60) continue; for (const s of t.places?.spots || []) {
        const x = s[1] + t.cx, z = s[2] + t.cz, d = Math.hypot(x - e.x, z - e.z); if (d > 46) continue; const n = s[0], r = hash(x, z), key = `${n}${x.toFixed(1)},${z.toFixed(1)}`;
        if (/^(swing|slide|seesaw|nest|spring|round|tower)$/.test(n)) { if (dry && h > (off ? 9.5 : 14) && h < Math.min(20, season.down + 0.4) && season.temp > 3 && !play.some(q => Math.hypot(q[0] - x, q[1] - z) < 24)) { play.push([x, z]); add(d, 'play' + key, () => this.playground(x, z), 2); } }
        else if (n === 'goal' && !(this.life.pitch && Math.hypot(this.life.pitch[0] - x, this.life.pitch[1] - z) < 70) && dry && h > (off ? 10 : 15) && h < 22 && r < 0.75 && !L.some(q => q[1].startsWith('match') && q[4] && Math.hypot(q[4][0] - x, q[4][1] - z) < 30)) { const q = [d - 24, 'match' + key, () => this.match(x, z, s[4]), 0, [x, z]]; L.push(q); }
        else if (n === 'hoop' && dry && h > 14 && h < 22 && r < 0.5) add(d, key, () => this.match(x, z, s[4], true), 1.6);
        else if (n === 'tt' && dry && season.temp > 8 && h > 11 && h < 21 && r < 0.6) add(d, key, () => this.pingpong(x, z, s[4] || 0), 1.5);
        else if (n === 'hut' && season.month > 3 && season.month < 11 && dry && h > 9 && h < 19.5 && r < (off ? 0.7 : 0.4)) add(d, key, () => this.gardener(x, z, s[4] || 0), 1);
        else if (n === 'pier' && dry && h > 5.5 && h < 21 && r < 0.6 && season.temp > 2) add(d, key, () => this.angler(x, z), 1);
        else if ((n === 'picnic' || n === 'fire') && season.mild && h > 12 && h < 22 && r < 0.6) add(d, key, () => this.sitters(x, z, s[4] || 0, 0.75, 2), 1);
      }
    }
    if (dry && season.temp > 5 && h > 7.5 && h < 22.5) for (const [t, l] of this.life.lists) if (t.d < 45) for (const q of l.bench_city || []) { const d = Math.hypot(q[0] - e.x, q[2] - e.z); if (d < 40 && hash(q[0], q[2], Math.floor(h / 2)) < (season.mild ? 0.5 : 0.18)) add(d, `bench${q[0].toFixed(1)},${q[2].toFixed(1)}`, () => this.bench(q), 0.3); }
    if (season.temp > 17 && dry && h > 11 && h < season.down + 1) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const a = Math.floor(e.x / 15) + i, b = Math.floor(e.z / 15) + j, x = (a + 0.2 + hash(a, b) * 0.6) * 15, z = (b + 0.2 + hash(b, a) * 0.6) * 15, k = S.kind(x, z); if (!/[PWOY]/.test(k) || NO_LAWN.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) || hash(a, b, 5) > (season.hot ? 0.6 : 0.35) || S.nav(x, z) !== 5 || S.nav(x + 2, z) !== 5 || S.nav(x - 2, z) !== 5 || S.nav(x, z + 2) !== 5 || !S.free(x, z, 1.4)) continue; add(Math.hypot(x - e.x, z - e.z), `lawn${a},${b}`, () => this.picnic(x, z), 0.6); }
    return L.sort((p, q) => p[0] - q[0]);
  }
  man(x, z, o = {}) { const w = new Walker(this.group, { x, y: 0.1, z, yaw: o.yaw ?? hash(z, x) * TAU, speed: o.pace || 1.2, kind: o.kind || null, seed: Math.floor(hash(x, z, 9) * 1e6) }); Object.assign(w, o.set || {}); w.size = o.size || 1; w.act = o.act || null; return w; }
  near(x, z, r0, r1, k) { const S = this.life.stream; for (let i = 0; i < 12; i++) { const a = (hash(x, z, k) + i / 12) * TAU, r = r0 + (r1 - r0) * hash(z, x, k + i), X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r, n = S.nav(X, Z); if (n !== 1 && n !== 3 && n !== 4 && n >= 0 && S.free(X, Z, 0.45)) return [X, Z]; } return null; }
  // ── What they do: each returns { w: walkers, tick(dt) } ──
  playground(x, z) {
    const w = [], g = this.near(x, z, 4, 7, 1); if (g) w.push(this.man(...g, { kind: ['f_sweater', 'm_shirt', 'f_long', 'm_parka'][(hash(x, z) * 4) | 0], yaw: Math.atan2(x - g[0], z - g[1]), set: { phone: hash(z, x) > 0.5 } })); for (let i = 0; i < 3; i++) { const q = this.near(x, z, 1.5, 6, 3 + i); if (q) w.push(this.man(...q, { kind: ['f_stripe', 'm_hoodie', 'm_shirt', 'f_sweater'][(i + hash(x, z) * 4 | 0) % 4], size: 0.62 + 0.1 * hash(i, x), pace: 2.6, act: 'run' })); }
    return { w, tick: () => { for (const m of w) if (m.act && !m.target && look() < 0.012) { const q = this.near(x, z, 1, 8, look() * 99); if (q && !this.life.stream.crosses(m.pos.x, m.pos.z, ...q)) m.to(...q); } } };
  }
  match(x, z, yaw = 0, hoop = false) {   // whoever is closest to the ball goes for it and plays it on, now and then at the goal
    const fx = Math.sin(yaw), fz = Math.cos(yaw), w = [], cx = x + fx * (hoop ? 3.2 : 8), cz = z + fz * (hoop ? 3.2 : 8); for (let i = 0; i < (hoop ? 2 : People.mobile() ? 3 : 4); i++) { const a = i * 1.7 + 0.4, r = hoop ? 1.6 : 4.5; w.push(this.man(cx + Math.sin(a) * r, cz + Math.cos(a) * r, { kind: ['m_shirt', 'f_stripe', 'm_hoodie', 'f_long'][i], pace: 3.4 })); }
    const b = { x: cx, z: cz, y: 0.21, vx: 0, vz: 0, vy: 0, hoop }; let rest = 0; return { w, ball: b, tick: dt => {
      b.vy -= 9.8 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; if (b.y < 0.21) { b.y = 0.21; b.vy = b.vy < -1 ? -b.vy * 0.55 : 0; b.vx *= 1 - dt * 1.1; b.vz *= 1 - dt * 1.1; } const u = (b.x - x) * fx + (b.z - z) * fz, s = (b.x - x) * fz - (b.z - z) * fx; if (u < 0.2 || u > (hoop ? 8 : 20) || Math.abs(s) > (hoop ? 5 : 10)) { b.vx = b.vz = 0; b.x = cx; b.z = cz; b.y = 1.4; }
      if ((rest -= dt) > 0) return; const near = w.map(m => [Math.hypot(m.pos.x - b.x, m.pos.z - b.z), m]).sort((p, q) => p[0] - q[0]), [d, m] = near[0]; if (d < 0.75 && b.y < 1.3) { const goal = look() < 0.3 || hoop, o = goal ? { x: x + (look() - 0.5) * 1.6 * fz, z: z - (look() - 0.5) * 1.6 * fx } : near.at(-1)[1].pos, dx = o.x - b.x, dz = o.z - b.z, L = Math.hypot(dx, dz) || 1, v = hoop ? Math.sqrt(L * 5.2) : goal ? 11 : 4 + L * 0.5; b.vx = dx / L * v; b.vz = dz / L * v; b.vy = hoop ? 6.6 : goal ? 2.6 : 1; if (hoop) b.y = 1.9; rest = 0.7; m.target = null; } else if (!m.target || Math.hypot(m.target[0] - b.x, m.target[1] - b.z) > 0.6) m.to(b.x, b.z);
      for (const [, q] of near.slice(1)) if (!q.target && look() < 0.02) { const a = look() * TAU, r = hoop ? 2 : 6; q.to(cx + Math.sin(a) * r, cz + Math.cos(a) * r); } } };
  }
  pingpong(x, z, yaw) { const fx = Math.sin(yaw), fz = Math.cos(yaw), w = [1, -1].map((s, i) => this.man(x + fx * 1.85 * s, z + fz * 1.85 * s, { yaw: s > 0 ? yaw + Math.PI : yaw, kind: i ? 'f_stripe' : 'm_hoodie', set: { talk: true } })), b = { x, y: 1, z, hoop: false, small: true }; let t = 0; return { w, ball: b, tick: dt => { t += dt; const k = t % 1.5 / 1.5, u = k < 0.5 ? k * 4 - 1 : 3 - k * 4; b.x = x + fx * u * 1.5; b.z = z + fz * u * 1.5; b.y = 0.86 + Math.abs(Math.sin((1 - Math.abs(u)) * Math.PI * 1.1)) * 0.24; } }; }
  gardener(x, z, yaw) { const q = this.near(x, z, 2.2, 5, 4); if (!q) return null; const m = this.man(...q, { yaw: yaw + 2, kind: hash(x, z) > 0.5 ? 'm_old' : 'f_old', pace: 0.7 }); return { w: [m], tick: () => { if (!m.target && look() < 0.004) { const p = this.near(x, z, 1.8, 6, look() * 99); if (p && !this.life.stream.crosses(m.pos.x, m.pos.z, ...p)) m.to(...p); } } }; }
  angler(x, z) { const S = this.life.stream; let yaw = 0, b = 0; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; let n = 0; for (let r = 2; r < 12; r += 2) if (S.nav(x + Math.sin(a) * r, z + Math.cos(a) * r) === 4) n++; if (n > b) { b = n; yaw = a; } } if (!b) return null; const m = this.man(x, z, { yaw, kind: 'm_old' }); return { w: [m], rod: [x + Math.cos(yaw) * 0.25, z - Math.sin(yaw) * 0.25, yaw] }; }
  sitters(x, z, yaw, off, n) { const w = []; for (let i = 0; i < n; i++) { const s = i ? -1 : 1, X = x + Math.sin(yaw) * off * s, Z = z + Math.cos(yaw) * off * s; w.push(this.man(X, Z, { yaw: s > 0 ? yaw + Math.PI : yaw, set: { sit: true, seat: 0.45, talk: !i } })); } return { w }; }
  bench(q) { const two = hash(q[2], q[0]) > 0.6, w = []; for (let i = 0; i < (two ? 2 : 1); i++) { const s = two ? (i ? 0.42 : -0.42) : (hash(q[0], q[2]) - 0.5) * 0.8; w.push(this.man(q[0] + Math.cos(q[3]) * s + Math.sin(q[3]) * 0.12, q[2] - Math.sin(q[3]) * s + Math.cos(q[3]) * 0.12, { yaw: q[3], set: { sit: true, seat: 0.45, phone: !two && hash(q[2], q[0], 3) > 0.4, talk: two && !i } })); } return { w }; }
  picnic(x, z) { const a = hash(x, z) * TAU, w = [0, 1].map(i => { const s = i ? 1 : -1; return this.man(x + Math.cos(a) * 0.55 * s, z - Math.sin(a) * 0.55 * s, { yaw: a + s * 0.35 + (hash(z, x) > 0.5 ? 0 : Math.PI), kind: i ? 'f_stripe' : 'm_shirt', set: { sit: true, seat: 0.1, ground: true, talk: !i, phone: i && hash(x, z, 4) > 0.6 } }); }); return { w, cloth: [x, z, a, ['#a83a32', '#3f6a8a', '#d8b24a', '#5a7a4a', '#8a5a8a'][(hash(x, z, 2) * 5) | 0]] }; }
  // ── Every frame ──
  update(dt, minutes, away) {
    const h = (minutes / 60) % 24, e = this.life.eye; this.t += dt; if (!this.mat) this.geo();
    if ((this.wait -= dt) <= 0) {
      this.wait = 1.1; const P = away ? [] : this.plans(h), keep = new Map(); let n = 0; for (const p of P) { if (n >= this.max) break; const o = this.on.get(p[1]); if (o) { keep.set(p[1], o); n += o.w.length; } }
      for (const p of P) { if (n >= this.max) break; if (keep.has(p[1])) continue; const o = p[2](); if (!o) continue; keep.set(p[1], o); n += o.w.length; if (this.warm) break; } this.warm = true; for (const [k, o] of this.on) if (!keep.has(k)) for (const w of o.w) this.off(w); this.on = keep; this.count = n;
    }
    const M = (this.M ||= new THREE.Matrix4()), Q = (this.Q ||= new THREE.Quaternion()), V = (this.V ||= new THREE.Vector3()), O = (this.O ||= new THREE.Vector3(1, 1, 1)), Y = (this.Y ||= new THREE.Vector3(0, 1, 0)), C = (this.C ||= new THREE.Color()); let nb = 0, nc = 0, nr = 0;
    for (const o of this.on.values()) { o.tick?.(Math.min(dt, 0.06)); for (const w of o.w) { w.update(dt, e, 52); if (w.fig && w.fig.root.scale.x !== w.size) w.fig.root.scale.setScalar(w.size); } if (o.ball && nb < 4) this.balls.setMatrixAt(nb++, M.compose(V.set(o.ball.x, o.ball.y, o.ball.z), Q.identity(), O.setScalar(o.ball.small ? 0.19 : 1))); O.setScalar(1); if (o.cloth && nc < 8) { this.blanket.setMatrixAt(nc, M.compose(V.set(o.cloth[0], 0.125, o.cloth[1]), Q.setFromAxisAngle(Y, o.cloth[2]), O)); this.blanket.setColorAt(nc++, C.set(o.cloth[3])); } if (o.rod && nr < 4) this.rods.setMatrixAt(nr++, M.compose(V.set(o.rod[0], 0.3, o.rod[1]), Q.setFromAxisAngle(Y, o.rod[2]), O)); }
    for (const [m, n] of [[this.balls, nb], [this.blanket, nc], [this.rods, nr]]) { m.count = n; m.visible = n > 0; if (n) m.instanceMatrix.needsUpdate = true; } if (nc) this.blanket.instanceColor.needsUpdate = true; this.rainy(M, Q, V, O, Y, C);
  }
  rainy(M, Q, V, O, Y, C) { const B = this.brolly; let n = 0; if (season.rain > 0.12 || season.snowing > 0.45) for (const { w } of this.life.people) { if (n >= 24) break; const r = w.seed % 100; if (!w.fig || w.hurt || w.dist > 45 || r > 62) continue; const s = w.yaw; B.setMatrixAt(n, M.compose(V.set(w.pos.x - Math.cos(s) * 0.1, w.pos.y + 1.12, w.pos.z + Math.sin(s) * 0.1), Q.setFromAxisAngle(Y, s), O.setScalar(1))); B.setColorAt(n++, C.set(['#17191d', '#17191d', '#26344a', '#7a1f22', '#d9b52a', '#2f5a48', '#9aa0a6'][r % 7])); } B.count = n; B.visible = n > 0; if (n) { B.instanceMatrix.needsUpdate = true; B.instanceColor.needsUpdate = true; } }
  off(w) { if (w.fig) w.fig.root.scale.setScalar(1); w.drop(); }
  sleep() { for (const o of this.on.values()) for (const w of o.w) this.off(w); this.on.clear(); this.warm = false; }
}
void bell;
