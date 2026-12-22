// Berlin Life — CityDrive (Dec 2026): take a shared e-scooter or a parked car and drive through the open city.
// Scooter: first person, up to 22 km/h. Car: camera behind it, up to 58 km/h, slower off the road, brakes by itself for people.
// The vehicle is the very one that stood there; it stays where you leave it (until the tile is thrown away).
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { contactShadow } from '../people/People.js';
const LEN = { car_hatch: 4.1, car_sedan: 4.7, car_wagon: 4.8, car_van: 5.1, car_old: 4.4, car_suv: 4.7 }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const TARIFF = { scooter: { start: 100, minute: 25, name: 'e-scooter' }, car: { start: 100, minute: 39, name: 'car' } };

export class CityDrive {
  constructor(city) { this.city = city; this.kind = null; this.v = 0; this.a = 0; this.stats = { rides: 0, bumps: 0, metres: 0 }; }
  /** The free vehicle within reach: { kind, t, i, q } */
  find(x, z) {
    let b = null, bd = 1.9; for (const [t, L] of this.city.life.lists) { if (t.d > 12) continue; (L.scooter || []).forEach((q, i) => { const d = Math.hypot(q[0] - x, q[2] - z); if (d < bd) { bd = d; b = { kind: 'scooter', t, i, q }; } }); (t.parked || []).forEach((q, i) => { const dx = x - q[0], dz = z - q[2]; if (dx * dx + dz * dz > 20) return; const c = Math.cos(q[3]), s = -Math.sin(q[3]), u = Math.max(0, Math.abs(dx * c + dz * s) - LEN[q[6]] / 2), w = Math.max(0, Math.abs(-dx * s + dz * c) - 0.92), d = Math.hypot(u, w) + 0.5; if (d < bd) { bd = d; b = { kind: 'car', t, i, q }; } }); } return b;
  }
  start(o) {
    const { life, root } = this.city; this.kind = o.kind; this.q = o.q; this.v = 0; this.steer = 0; this.t0 = performance.now(); this.orbit = 0; this.pit = 0; this.stats.rides++; this.metres = 0; this.bumps = 0;
    if (o.kind === 'scooter') { const L = life.lists.get(o.t); L.scooter.splice(L.scooter.indexOf(o.q), 1); this.name = 'scooter'; this.a = null; this.col = null; } else { o.t.parked.splice(o.t.parked.indexOf(o.q), 1); for (const s of o.q.seg || []) s[0] = s[2] = 1e9; this.name = o.q[6]; this.col = o.q[5]; this.x = o.q[0]; this.z = o.q[2]; this.a = -o.q[3]; this.ly = undefined; this.R = undefined; const to = this.lane(); this.out = to && { from: [this.x, this.z, this.a], to, t: 0 }; }
    life.at = null; life.pk = null; this.pool = (this.pools ||= {})[this.name] ||= Props.pool(root, this.name, 1, { cast: false }); if (!this.blob) { const b = contactShadow(); this.blob = new THREE.Mesh(b.geometry, b.material); this.blob.renderOrder = 1; root.add(this.blob); } this.blob.visible = true; this.sound(true);
  }
  /** Out of the parking bay: the nearest free spot on the right-hand lane, pointing the way the traffic goes. */
  lane() {
    let b = null, bd = 15; for (const [t, L] of this.city.life.lists) { void L; if (t.d > 20) continue; for (const e of t.edges || []) if (e.cls < 9) for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, k = clamp(((this.x - ax) * dx + (this.z - az) * dz) / (l * l), 0, 1), d = Math.hypot(this.x - ax - dx * k, this.z - az - dz * k); if (d >= bd) continue;
      for (const dir of e.one ? [1] : Math.cos(Math.atan2(dz, dx) - this.a) >= 0 ? [1, -1] : [-1, 1]) { let ok = null; const a = Math.atan2(dz * dir, dx * dir), off = e.one ? 0 : Math.max(1.3, Math.min(2.6, (e.w || 6) / 4)); for (const f of [0, 4, -4, 8, -8, 12]) { const x = ax + dx * k + Math.cos(a) * f - Math.sin(a) * off, z = az + dz * k + Math.sin(a) * f + Math.cos(a) * off; if (this.city.stream.nav(x, z) === 1 && !this.hits(x, z, a) && !this.city.life.cars.some(c => Math.hypot(c.x - x, c.z - z) < 7)) { ok = [x, z, a]; break; } } if (ok) { bd = d; b = ok; break; } } } } return b;
  }
  cost() { const m = Math.max(1, Math.ceil((performance.now() - this.t0) / 60000)), T = TARIFF[this.kind]; return T.start + m * T.minute; }
  /** Leaves the vehicle here; gives the place where you stand next to it. */
  stop(x, z, yaw) {
    const { life, stream } = this.city, k = this.kind, t = stream.tileAt(k === 'car' ? this.x : x, k === 'car' ? this.z : z); let at = [x, z];
    if (t && life.lists.has(t)) {
      if (k === 'scooter') { const c = Math.cos(yaw), s = -Math.sin(yaw), L = life.lists.get(t); (L.scooter ||= []).push([x + c * 0.7, stream.nav(x, z) === 1 ? 0 : 0.1, z + s * 0.7, yaw, 1, null]); }
      else { const q = [this.x, 0, this.z, -this.a, 1, this.col, this.name], h = LEN[this.name] / 2, c = Math.cos(this.a), s = Math.sin(this.a), P = [[h, 0.9], [h, -0.9], [-h, -0.9], [-h, 0.9]].map(([u, v]) => [this.x + u * c - v * s, this.z + u * s + v * c]); for (const side of [-1.45, 1.45, -2, 2]) { const px = this.x - s * side, pz = this.z + c * side; if (stream.free(px, pz)) { at = [px, pz]; break; } } q.seg = P.map((p, i) => stream.block(...p, ...P[(i + 1) % 4])).filter(Boolean); t.parked.push(q); }
    }
    life.at = null; life.pk = null; this.drop(); return at;
  }
  /** Handlebar as you see it from above: stem, bar, grips, brake lever and a small display. */
  bar() {
    if (this.hb) return this.hb; const g = new THREE.Group(), h = new THREE.Group(), std = (c, r = 0.5, m = 0.2) => { const q = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); q.userData.outdoor = true; return q; }, dark = std('#23272b', 0.6), body = std('#e9ebe6', 0.35), acc = std('#2fae5b', 0.4), rub = std('#111315', 0.95, 0), add = (geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); h.add(o); return o; };
    h.position.set(0, 0, -0.86); add(new THREE.CylinderGeometry(0.024, 0.03, 1.22, 12), body, 0, 0.8, -0.02, 0.07); add(new THREE.CylinderGeometry(0.033, 0.033, 0.16, 12), acc, 0, 1.28, 0.012, 0.07); add(new THREE.CylinderGeometry(0.0135, 0.0135, 0.5, 10), dark, 0, 1.4, 0.02, 0, Math.PI / 2); for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.0185, 0.0185, 0.13, 12), rub, s * 0.245, 1.4, 0.02, 0, Math.PI / 2); add(new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 6), dark, s * 0.2, 1.385, -0.04, 0, Math.PI / 2 + s * 0.12); }
    add(new THREE.BoxGeometry(0.105, 0.026, 0.085), dark, 0, 1.425, 0.012, 0.5); const c = document.createElement('canvas'); c.width = 128; c.height = 96; this.dt = new THREE.CanvasTexture(c); this.dt.colorSpace = THREE.SRGBColorSpace; const d = add(new THREE.PlaneGeometry(0.088, 0.066), new THREE.MeshBasicMaterial({ map: this.dt, toneMapped: false }), 0, 1.4395, 0.0185, -Math.PI / 2 + 0.5); d.material.userData.outdoor = true; this.dc = c; g.add(h); g.name = 'City_Handlebar'; this.city.root.add(g); return (this.hb = g);
  }
  dial(v) { if (v === this.dv) return; this.dv = v; const g = this.dc.getContext('2d'); g.fillStyle = '#0d1412'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#eafff0'; g.textAlign = 'center'; g.font = '800 58px system-ui,Arial'; g.fillText(v, 64, 60); g.font = '600 18px system-ui,Arial'; g.fillStyle = '#7fd8a0'; g.fillText('km/h', 64, 84); this.dt.needsUpdate = true; }
  drop() { this.pool?.set([]); if (this.hb) this.hb.visible = false; if (this.blob) this.blob.visible = false; this.kind = null; this.v = 0; this.sound(false); }
  get speed() { return Math.abs(this.v); }
  /** For the traffic: the car you drive is a car like the others. */
  asCar() { return this.kind === 'car' ? { x: this.x, z: this.z, a: this.a, v: Math.max(0, this.v), h: { len: LEN[this.name] }, bus: true } : null; }

  // ── Scooter ── returns the new [x, z]; the player's yaw is the heading
  scooter(p, dt, x, z) {
    const S = this.city.stream, f = p.input.moveY, s = p.input.moveX, n = S.nav(x, z), top = (n === 1 || n === 2 || n === 6 ? 6.1 : 3.4), want = f > 0.05 ? f * top : f < -0.05 ? -1.1 : 0, rate = want > this.v ? 2.6 : f < -0.05 ? 7 : 1.7; this.v += clamp(want - this.v, -rate * dt, rate * dt);
    this.steer += (s - this.steer) * Math.min(1, dt * 7); p.yaw -= this.steer * dt * (0.7 + Math.min(1, this.speed / 2) * 0.95) * (this.v < -0.1 ? -1 : 1);
    const N = Math.max(1, Math.ceil(this.speed * dt / 0.15)); for (let i = 0; i < N; i++) { const [a, b, hit] = S.resolve(x, z, x - Math.sin(p.yaw) * this.v * dt / N, z - Math.cos(p.yaw) * this.v * dt / N, 0.4); if (hit && Math.hypot(a - x, b - z) < this.speed * dt / N * 0.6) { if (this.v > 2.5) this.bump(); this.v *= 0.25; } this.metres += Math.hypot(a - x, b - z); x = a; z = b; }
    const c = Math.cos(p.yaw + Math.PI / 2), q = -Math.sin(p.yaw + Math.PI / 2), y = S.nav(x, z) === 1 ? 0 : 0.1; this.pool.set([[x + c * 0.72, y, z + q * 0.72, p.yaw - this.steer * 0.05, 1, null]]); const b = this.bar(); b.visible = true; b.position.set(x, y, z); b.rotation.y = p.yaw; b.children[0].rotation.y = -this.steer * 0.32; this.blob.position.set(x + c * 0.5, 0.115, z + q * 0.5); this.blob.rotation.y = p.yaw + Math.PI / 2; this.blob.scale.set(1.2, 1, 0.5); this.dial(Math.round(this.speed * 3.6)); this.hum(); return [x, z];
  }
  // ── Car ──
  hits(x, z, a) { const S = this.city.stream, h = LEN[this.name] / 2 - 0.12, c = Math.cos(a), s = Math.sin(a); let n = 0; for (const [u, v] of [[h, 0.72], [h, 0], [h, -0.72], [-h, 0.72], [-h, 0], [-h, -0.72], [0, 0.78], [0, -0.78], [h / 2, 0.76], [h / 2, -0.76], [-h / 2, 0.76], [-h / 2, -0.76]]) if (!S.free(x + u * c - v * s, z + u * s + v * c, 0.14)) n++; return n; }
  car(p, dt) {
    if (this.out) { const o = this.out, k = Math.min(1, (o.t += Math.min(dt, 0.06)) / 1.5), e = k * k * (3 - 2 * k); this.x = o.from[0] + (o.to[0] - o.from[0]) * e; this.z = o.from[1] + (o.to[1] - o.from[1]) * e; this.a = o.from[2] + wrap(o.to[2] - o.from[2]) * e; if (k >= 1) this.out = null; this.show(p, dt); return [this.x, this.z]; }
    const { life, stream } = this.city, f = p.input.moveY, s = p.input.moveX, L = LEN[this.name], n = stream.nav(this.x, this.z), top = n === 1 ? 16 : n === 5 || n === 0 ? 5 : 7;
    let want = f > 0.06 ? f * top : f < -0.06 ? (this.v > 0.6 ? 0 : f * 3.4) : 0, rate = f > 0.06 ? (this.v > want ? 5 : 3.6) : f < -0.06 ? (this.v > 0.6 ? 9 : 3) : 1.5; const cx = Math.cos(this.a), cz = Math.sin(this.a);
    if (this.v > 0.3) for (const q of life.people) { const dx = q.w.pos.x - this.x, dz = q.w.pos.z - this.z, u = dx * cx + dz * cz - L / 2, w = Math.abs(-dx * cz + dz * cx); if (u > -1 && u < 1.6 + this.v * this.v / 13 && w < 1.5) { want = 0; rate = 11; q.w.target = null; this.brake = performance.now(); } }   // always stops for people
    this.v += clamp(want - this.v, -rate * dt, rate * dt); this.steer += (s - this.steer) * Math.min(1, dt * 6); const wheel = this.steer * 0.62 / (1 + this.speed * 0.085), N = Math.max(1, Math.ceil(this.speed * dt / 0.25));
    for (let i = 0; i < N; i++) {
      const d = this.v * dt / N, a = this.a + d / (L * 0.58) * Math.tan(wheel), x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d; let hit = 0; for (const o of life.cars) { const dx = o.x - x, dz = o.z - z; if (dx * dx + dz * dz > 40) continue; const c = Math.cos(o.a), q = Math.sin(o.a), u = Math.max(0, Math.abs(dx * c + dz * q) - o.h.len / 2), w = Math.max(0, Math.abs(-dx * q + dz * c) - 0.9); if (Math.hypot(u, w) < 1.05 && (dx * Math.cos(a) + dz * Math.sin(a)) * d > 0) { hit = 99; o.v = 0; } }
      const now = hit ? 0 : this.hits(this.x, this.z, this.a); if (!hit) { const h = this.hits(x, z, a); hit = h > now || (h && h === now && !this.free0) ? h : 0; this.free0 = h > 0; } if (hit) { if (this.speed > 3) this.bump(); this.v *= -0.18; break; } this.metres += Math.abs(d); this.x = x; this.z = z; this.a = a;
    }
    this.show(p, dt); return [this.x, this.z];
  }
  show(p, dt) {
    const L = LEN[this.name];
    // looking around: the view swings back behind the car when you drive
    const back = -this.a - Math.PI / 2; if (this.ly !== undefined) { this.orbit = wrap(this.orbit + wrap(p.yaw - this.ly)); this.pit = clamp(this.pit + p.pitch - this.lp, -0.35, 0.5); } if (this.speed > 1) { const k = Math.exp(-dt * 1.1); this.orbit *= k; this.pit *= k; } p.yaw = this.ly = back + this.orbit; p.pitch = this.lp = 0;
    this.pool.set([[this.x, 0, this.z, -this.a, 1, this.col]]); this.blob.position.set(this.x, 0.02, this.z); this.blob.rotation.y = -this.a; this.blob.scale.set(L * 1.16, 1, 2.4); this.hum();
  }
  bump() { this.bumps++; this.stats.bumps++; if (!this.ac) return; const g = this.ac.createGain(), o = this.ac.createOscillator(), t = this.ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(this.ac.destination); o.start(t); o.stop(t + 0.22); }
  /** Just before drawing: camera behind the car, or a slight lean on the scooter. */
  camera(cam, root, dt) {
    if (this.kind === 'scooter') { cam.rotation.z = -this.steer * Math.min(1, this.speed / 5) * 0.055; cam.position.y += 0.12; this.fov(cam, 68 + this.speed * 0.9, dt); return; } const S = this.city.stream, a = this.a + Math.PI - this.orbit, H = 2.35 + this.pit * 3.5; let R = 6.3; for (let r = 2; r < 7; r += 0.6) if (S.nav(this.x + Math.cos(a) * r, this.z + Math.sin(a) * r) === 3) { R = Math.max(2.4, r - 0.9); break; } this.R = this.R === undefined ? R : this.R + (R - this.R) * Math.min(1, dt * (R < this.R ? 12 : 2.5)); cam.position.set(root.x + this.x + Math.cos(a) * this.R, root.y + Math.max(0.7, H), root.z + this.z + Math.sin(a) * this.R); cam.rotation.set(-0.16 - this.pit * 0.42, -this.a - Math.PI / 2 + this.orbit, 0, 'YXZ'); this.fov(cam, 62 + this.speed * 0.75, dt);
  }
  fov(cam, f, dt) { this.f = (this.f ?? cam.fov) + (f - (this.f ?? cam.fov)) * Math.min(1, dt * 3); if (Math.abs(cam.fov - this.f) > 0.05) { cam.fov = this.f; cam.updateProjectionMatrix(); } }
  // ── Electric hum and wind ──
  sound(on) { try { if (localStorage.getItem('berlin-engine') === '0') return; if (!on) { this.vol?.gain.setTargetAtTime(0, this.ac.currentTime, 0.15); return; } const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!this.ac) { const c = this.ac = new AC(), v = this.vol = c.createGain(), lp = this.lp2 = c.createBiquadFilter(); lp.type = 'lowpass'; v.gain.value = 0; this.o1 = c.createOscillator(); this.o2 = c.createOscillator(); this.o1.type = 'sawtooth'; this.o2.type = 'triangle'; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.createBufferSource(); n.buffer = b; n.loop = true; const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 420; nf.Q.value = 0.5; this.ng = c.createGain(); this.ng.gain.value = 0; this.o1.connect(lp); this.o2.connect(lp); lp.connect(v).connect(c.destination); n.connect(nf).connect(this.ng).connect(c.destination); this.o1.start(); this.o2.start(); n.start(); } this.ac.resume?.(); } catch { this.ac = null; } }
  hum() { if (!this.ac) return; const t = this.ac.currentTime, v = this.speed, car = this.kind === 'car', f = car ? 48 + v * 11 : 120 + v * 44; this.o1.frequency.setTargetAtTime(f, t, 0.08); this.o2.frequency.setTargetAtTime(f * (car ? 2.01 : 1.5), t, 0.08); this.lp2.frequency.setTargetAtTime(car ? 240 + v * 40 : 500 + v * 120, t, 0.1); this.vol.gain.setTargetAtTime((car ? 0.05 : 0.018) * Math.min(1, 0.25 + v / 5), t, 0.12); this.ng.gain.setTargetAtTime(Math.min(0.07, v * v * 0.0006), t, 0.2); }
  quiet() { if (this.ac) { this.vol.gain.setTargetAtTime(0, this.ac.currentTime, 0.1); this.ng.gain.setTargetAtTime(0, this.ac.currentTime, 0.1); } }
}
