// Berlin Life — Moves: gestures (roadmap 13b). You wave, sit down, dance, smoke, lean, take a picture of yourself, clap or shrug, and see yourself do it: the eyes go round you while it lasts.
//   moves.start('wave')   from the wheel (ItemWheel.js, page “Gestures”) or key G      walking ends it, and so does the yellow button      moves.on = which one
// The figure is people/Wardrobe.js (Double), the movements are ACTS in people/People.js. People close by react; what they think is kept by Memory.js, what it does to you by state/Self.js.
import * as THREE from 'three';
import { Kit } from './RoomKit.js';
import { Double } from '../people/Wardrobe.js';
import { self } from '../state/Self.js';
import { memory } from '../state/Memory.js';
import { clock } from '../state/Clock.js';
import { look } from '../state/Chance.js';
import { regie } from '../systems/Regie.js';

export const MOVES = [['wave', '👋', 'Wave'], ['sit', '🧘', 'Sit down'], ['dance', '🕺', 'Dance'], ['smoke', '🚬', 'Smoke'], ['lean', '🧱', 'Lean'], ['selfie', '🤳', 'Selfie'], ['clap', '👏', 'Clap'], ['shrug', '🤷', 'Shrug']];
const STOP = { wave: 'Stop waving', sit: 'Get up', dance: 'Stop dancing', smoke: 'Put it out', lean: 'Stand up straight', selfie: '📸 Take the picture', clap: 'Stop clapping', shrug: 'Enough shrugging' };
const SAY = {
  wave: ['Do we know each other? Never mind. Hello!', 'Hello! No idea who you are!', 'Is that for me?', 'Evening! Or whatever it is.', 'I am waving back now. This is where we are.'],
  cold: ['He means somebody else. She means somebody else. Somebody does.', 'Taxis are over there.'],
  dance: ['There is no music!', 'Go on, go on. I have time.', 'My knee used to do that.', 'Is that from the internet?', 'Mama, that person is broken.', 'At least one of us.'],
  smoke: ['Have you got one for me? No? Pity.', 'I stopped on Monday. Please blow this way.', 'My doctor lives in that window.'], platform: ['Not on the platform!', 'Smoking is only allowed in the yellow square. There is no yellow square.'],
  sit: ['Is everything all right down there?', 'Good spot. I had that one last year.'], lean: ['The house stands without you as well.', 'Waiting for somebody? Aren’t we all.'], clap: ['What did I miss?', 'Finally somebody notices.', 'Thank you. It was nothing.'], shrug: ['Exactly.', 'I ask myself that every day.'],
};
const W = () => globalThis.BerlinWalk3D, E = () => globalThis.BerlinStreetLife, V = new THREE.Vector3(), Q = new THREE.Vector3();

class Moves {
  constructor() { this.on = null; this.k = 0; this.game = null; }
  install(game, hand) {
    this.game = game; this.hand = hand; this.root = new THREE.Group(); this.root.name = 'Moves'; this.root.userData.outside = true; game.scene.add(this.root); this.kit = new Kit(this.root); this.double = new Double(this.kit); this.pos = new THREE.Vector3();
    const p = game.player, was = p.onView; p.onView = dt => { was?.(dt); if (this.on || this.k > 0) try { this.view(dt); } catch (e) { console.error('[Moves]', e); this.on = null; this.end(); } };
    addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(input|textarea|select)$/i.test(e.target?.tagName)) globalThis.BerlinWheel?.moves(); });
  }
  say(t) { this.game.ui?.notify?.(t); }
  /** The open city around you, in its own metres: { x, z, stream } or null (below ground, in a room). */
  outside() { const w = W(), p = this.game.player; if (!p.__walk3d || p.__walkInside || w?.standing?.()) return null; const c = w.city(), r = c.root.position; return { x: p.position.x - r.x, z: p.position.z - r.z, c, r }; }
  start(id) {
    const p = this.game.player, w = W(); if (p.__walk3d && w?.busy?.() || w?.wheel?.()) return this.say('Not while you are sitting in something'); if (regie.busy('chase')) return this.say('Now is not the moment'); if (E()?.talk) return this.say('You are talking to somebody'); if (p.air) return;
    if (this.on === id) return this.stop(); if (this.on || this.k > 0) this.end(); const o = this.outside(), room = p.__walk3d ? w?.hall?.() : null; this.yaw = p.yaw + Math.PI; this.seat = undefined; this.pos.set(p.position.x, p.position.y - 1.68, p.position.z);
    if (id === 'lean') { const q = o ? w.finds?.()?.wall(o.x, o.z, 0.5, 1.9) : room ? wallOf(room, p.position) : null; if (!q) return this.say('🧱 There is no wall here to lean on'); this.yaw = q[2]; this.pos.x = (o ? o.r.x : 0) + q[0] + Math.sin(q[2]) * 0.24; this.pos.z = (o ? o.r.z : 0) + q[1] + Math.cos(q[2]) * 0.24; }
    if (id === 'sit') { const b = o && bench(o); if (b) { this.seat = 0.45; this.yaw = b[2]; this.pos.x = o.r.x + b[0]; this.pos.z = o.r.z + b[1]; } else this.seat = 0.16; }
    this.hand?.away(); if (!this.double.put(this.root)) return this.say('One moment, you are still getting dressed'); this.on = id; this.k = 0; this.t = 0; this.did = {}; this.from = p.yaw; p.yaw = this.yaw; p.pitch = -0.1; this.yaw0 = p.yaw; this.smokes(id === 'smoke');   // you look at your own face
  }
  stop() { if (!this.on) return; this.on = null; }
  end() { const p = this.game.player; if (this.from !== undefined) { p.yaw += this.from - this.yaw0; p.pitch = 0; this.from = undefined; } this.k = 0; this.double.drop(); this.smokes(false); if (this.back) { this.back.act = null; this.back = null; } }
  /** The yellow button (life/Me.js outside). */
  at() { return this.on ? { text: STOP[this.on], fn: () => (this.on === 'selfie' ? this.hand?.shoot() : this.stop()), hold: true } : null; }
  // ── Every frame, after the camera of your own eyes ──
  view(dt) {
    const p = this.game.player, cam = this.game.camera, i = p.input, id = this.on; this.t += dt; if (id && (Math.hypot(i.moveX, i.moveY) > 0.3 || p.air || p.__walk3d && W()?.busy?.() || E()?.talk || Math.hypot(p.position.x - (this.px ?? p.position.x), p.position.z - (this.pz ?? p.position.z)) > 6)) this.stop(); this.px = p.position.x; this.pz = p.position.z;
    this.k = Math.max(0, Math.min(1, this.k + (this.on ? dt : -dt) / 0.45)); if (!this.on && this.k <= 0) { this.end(); this.px = undefined; cam.rotation.y = p.yaw; cam.rotation.x = p.pitch; return; } const f = this.double.f; if (!f) return; const act = id || this.was; this.was = act; const me = act === 'selfie';
    if (me) this.yaw = p.yaw; f.root.position.copy(this.pos); f.root.rotation.set(0, this.yaw, 0); f.root.visible = this.k > 0.25; this.double.update(dt, { speed: 0, act: this.on && act !== 'sit' ? act : null, sit: act === 'sit', seat: this.seat, lod: 1, look: me ? 0 : null });
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), cp = Math.cos(p.pitch), sp = Math.sin(p.pitch), h = act === 'sit' ? (this.seat > 0.3 ? 0.95 : 0.6) : me ? 1.58 * f.scale : 1.18; Q.set(this.pos.x, this.pos.y + h, this.pos.z); let far = me ? 0.86 : act === 'sit' ? 2.4 : 2.7; far = this.clear(Q, s * cp, -sp, c * cp, far); V.set(Q.x + s * cp * far + (me ? c * 0.16 : 0), Math.max(this.pos.y + 0.25, Q.y - sp * far), Q.z + c * cp * far - (me ? s * 0.16 : 0));
    const q = this.k * this.k * (3 - 2 * this.k); cam.position.lerp(V, q); this.puff(dt); if (id) this.react(id);
  }
  /** How far back the eyes can go before there is a wall. */
  clear(a, dx, dy, dz, far) {
    const o = this.outside(), p = this.game.player, r = p.__walk3d ? W()?.hall?.() : null; if (o) { for (let d = 0.6; d <= far; d += 0.3) if (!o.c.stream.free(a.x - o.r.x + dx * d, a.z - o.r.z + dz * d, 0.12)) return Math.max(0.7, d - 0.3); return far; }
    if (r) { let k = far; const { room: q, at } = r, x0 = a.x - at[0], z0 = a.z - at[1]; for (const [v, s, m] of [[x0, dx, (q.W || 6) / 2 - 0.12], [z0, dz, (q.D || 6) / 2 - 0.12]]) if (Math.abs(s) > 0.01) k = Math.min(k, Math.max(0.6, ((s > 0 ? m : -m) - v) / s)); return k; } return Math.min(far, 1.9);
  }
  // ── What it does ──
  once(k, at, fn) { if (this.t < at || this.did[k]) return; this.did[k] = 1; fn(); }
  react(id) {
    this.once('you', 6, () => { if (id === 'dance') { self.feel('mood', 4); self.feel('health', 1); if (this.outside() && self.f.danced !== clock.livedDay) { self.flag('danced', clock.livedDay); self.did('dance'); } } if (id === 'smoke') { self.feel('health', -3); self.feel('mood', 1); } if (id === 'sit' || id === 'lean') self.feel('mood', 2); });
    this.once('they', id === 'dance' || id === 'smoke' ? 3.2 : 1.1, () => this.them(id));
  }
  /** Whoever is near enough: turns round, waves back, says something. */
  them(id) {
    const o = this.outside(), S = E(); if (!o) return; let b = null, bd = id === 'wave' ? 12 : 7; const near = w => { if (!w?.fig) return; const d = Math.hypot(w.pos.x - o.x, w.pos.z - o.z); if (d < bd) { bd = d; b = w; } }; for (const q of o.c.life.people || []) near(q.w); for (const e of S?.live?.values() || []) if (!e.talking) for (const w of e.cast) near(w);
    if (id === 'clap' && S?.sound) { memory.small(1); self.feel('mood', 2); this.say('👏 For the music. They saw it'); } if (!b) return; if (!b.target) b.face = Math.atan2(o.x - b.pos.x, o.z - b.pos.z); const warm = look() < 0.62 + Math.min(0.25, memory.here / 100) + (self.val('mood') - 50) / 400;
    if (id === 'wave' && warm) { b.act = 'wave'; this.back = b; setTimeout(() => { if (b.act === 'wave') b.act = null; }, 2600); self.feel('mood', 1); } if (id === 'dance' && warm && look() < 0.35) { b.act = 'dance'; setTimeout(() => { if (b.act === 'dance') b.act = null; }, 6000); }
    if (!S || S.shoutT > 0 || S.talk || look() > 0.75) return; const L = id === 'wave' && !warm ? SAY.cold : SAY[id]; if (L) S.shout(b, L[(look() * L.length) | 0]);
  }
  // ── A cigarette ──
  smokes(on) {
    if (!on) { if (this.cig) this.cig.visible = false; return; } if (!this.cig) { const k = this.kit, g = (this.cig = new THREE.Group()), t = k.tex(64, 64, x => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(235,238,240,.55)'); q.addColorStop(1, 'rgba(235,238,240,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }); this.stick = new THREE.Group(); k.mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.07, 8), k.c('#f6f3ea', 0.9), 0, 0, 0, this.stick); k.mesh(new THREE.CylinderGeometry(0.0047, 0.0047, 0.02, 8), k.c('#c98a4a', 0.9), 0, -0.03, 0, this.stick); k.mesh(new THREE.SphereGeometry(0.0055, 8, 6), k.mat({ color: '#ff7a2e' }, true), 0, 0.036, 0, this.stick); g.add(this.stick); this.puffs = [0, 1, 2, 3, 4].map(i => { const m = k.mat({ map: t, transparent: true, depthWrite: false, opacity: 0 }, true), o = k.mesh(new THREE.PlaneGeometry(1, 1), m, 0, 0, 0, g); o.userData.t = i / 5; o.frustumCulled = false; return o; }); this.root.add(g); }
    this.cig.visible = true; if (self.f.smokes !== 1) { self.flag('smokes'); this.say('🚬 Somebody had one left for you'); }
  }
  puff() { const g = this.cig, f = this.double.f; if (!g?.visible || !f) return; g.visible = !!this.on; f.bones.hand_r.updateWorldMatrix(true, false); V.setFromMatrixPosition(f.bones.hand_r.matrixWorld); const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.stick.position.set(V.x + s * 0.06, V.y + 0.075, V.z + c * 0.06); this.stick.rotation.set(1.2, this.yaw, 0, 'YXZ'); for (const o of this.puffs) { const t = (this.t * 0.42 + o.userData.t) % 1; o.position.set(this.stick.position.x + s * 0.035 + Math.sin(t * 5 + o.userData.t * 9) * 0.03, this.stick.position.y + 0.02 + t * 0.5, this.stick.position.z + c * 0.035); o.scale.setScalar(0.03 + t * 0.16); o.material.opacity = Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.5; o.quaternion.copy(this.game.camera.quaternion); } }
}
/** The nearest wall of a room → [x, z, yaw away from it] in the metres of the game. */
function wallOf({ room: r, at }, p) { const x = p.x - at[0], z = p.z - at[1], w = (r.W || 6) / 2, d = (r.D || 6) / 2, L = [[w - x, w, z, -Math.PI / 2], [x + w, -w, z, Math.PI / 2], [d - z, x, d, Math.PI], [z + d, x, -d, 0]].sort((a, b) => a[0] - b[0])[0]; return L[0] < 1.7 ? [L[1] + at[0], L[2] + at[1], L[3]] : null; }
/** A bench within a step or two → [x, z, yaw]. You sit the way you were not looking: with your back to where you came from. */
function bench(o) { let b = null, bd = 1.9; for (const [t, L] of o.c.life.lists) { if (t.d > 6) continue; for (const q of L.bench_city || []) { const d = Math.hypot(q[0] - o.x, q[2] - o.z); if (d < bd) { bd = d; b = q; } } } if (!b) return null; const a = Math.atan2(o.x - b[0], o.z - b[2]), k = Math.cos(b[3] - a) > 0 ? b[3] : b[3] + Math.PI; return [b[0], b[2], k]; }
export const moves = new Moves();
globalThis.BerlinMoves = { start: id => moves.start(id), stop: () => moves.stop(), status: () => ({ on: moves.on, k: moves.k, figure: !!moves.double?.f }) };
