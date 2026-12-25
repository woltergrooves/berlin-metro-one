// Berlin Life — museum/Look: looking closer. The eyes glide to a detail (you step in front of the picture, the view gets narrower), a card low in view says what there is
// to see, and after the details you hear the rest. Dragging looks round inside the picture, walking ends it. The camera always gets its old view back (end, stop).
import { THREE } from '../districts/kit.js';
import { Tick } from '../state/Tick.js';
import { clamp, mix } from './Shell.js';
import { SANS, wrap, inFront } from './Pictures.js';

const RAD = Math.PI / 180, turn = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => t * t * (3 - 2 * t);
/** A card in front of your eyes: above the button on a tablet, on the right on a phone lying down. Fixed to the camera, so it never trembles. */
export class Card {
  constructor(parent, game) {
    this.game = game; this.c = document.createElement('canvas'); this.x = this.c.getContext('2d'); this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.generateMipmaps = false; this.t.minFilter = THREE.LinearFilter; const m = this.m = new THREE.MeshBasicMaterial({ name: 'MuseumCard', map: this.t, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }); m.userData.outdoor = true; const o = this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.name = 'MuseumCard'; o.renderOrder = 890; o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; parent.add(o); this.k = 0; this.on = false; const L = new THREE.Matrix4();
    o.onBeforeRender = (r, s, cam) => { const h = Math.tan(cam.fov * RAD / 2) * 0.5, b = this.box; if (!b) return; L.makeScale(b.w * h, b.h * h, 1).setPosition(b.x * h, (b.y - (1 - this.k) * 0.05) * h, -0.5); o.matrixWorld.multiplyMatrices(cam.matrixWorld, L); };
  }
  static side() { return innerHeight < 560 && innerWidth > innerHeight; }
  /** Pixels from the lower edge to just above the yellow button: it stands higher on a phone held upright, and higher still above the bar of the iPhone. */
  static foot() { const b = document.getElementById('walk3dGo')?.getBoundingClientRect(); return Math.min(innerHeight * 0.55, Math.max(222, b?.height ? innerHeight - b.top + 14 : 0)); }
  show(head, text, foot = '') {
    const side = Card.side(), q = Math.min(2.5, Math.max(1.5, globalThis.devicePixelRatio || 1)), W = side ? Math.min(330, innerWidth * 0.35) : Math.min(620, innerWidth * 0.92), s = side ? 15.5 : 18.5, x = this.x, pad = side ? 14 : 20; x.font = `500 ${s}px ${SANS}`; const L = wrap(x, text, W - pad * 2), H = pad * 1.6 + s * 1.35 + L.length * s * 1.36 + (foot ? s * 1.1 : 0); this.c.width = Math.ceil(W * q); this.c.height = Math.ceil(H * q); this.t.dispose(); x.setTransform(q, 0, 0, q, 0, 0);
    x.fillStyle = 'rgba(248,246,240,.965)'; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, W, H, 9); else x.rect(0, 0, W, H); x.fill(); x.textBaseline = 'alphabetic'; x.fillStyle = '#7b5a1e'; x.font = `700 ${s * 0.76}px ${SANS}`; x.fillText(head, pad, pad * 0.75 + s * 0.8, W - pad * 2); x.fillStyle = '#17191c'; x.font = `500 ${s}px ${SANS}`; L.forEach((t, i) => x.fillText(t, pad, pad * 0.75 + s * 2.25 + i * s * 1.36)); if (foot) { x.fillStyle = '#6a7176'; x.font = `500 ${s * 0.74}px ${SANS}`; x.fillText(foot, pad, H - pad * 0.6); } this.t.needsUpdate = true;
    const u = 2 / innerHeight, a = innerWidth / innerHeight; this.box = side ? { w: W * u, h: H * u, x: a - W * u / 2 - Math.max(0.16, 60 * u), y: Math.max(-0.1, 0.62 - H * u / 2) } : { w: W * u, h: H * u, x: 0, y: -1 + Card.foot() * u + H * u / 2 }; if (!this.on) this.k = 0; this.on = true;
  }
  hide() { this.on = false; }
  update(dt) { this.k = clamp(this.k + (this.on ? dt * 4 : -dt * 6)); this.o.visible = this.k > 0.01; this.m.opacity = ease(this.k); }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.t.dispose(); this.m.dispose(); this.c.width = this.c.height = 1; }
}

export class Look {
  /** g = Gallery */
  constructor(g) { this.g = g; this.o = null; this.base = 0; this.card = new Card(g.group, g.ctx.game); }
  get on() { return !!this.o; }
  start(o) {
    const { game } = this.g.ctx, cam = game.camera, w = o.w; if (!this.back) this.base = cam.fov; this.o = o; this.i = -1; this.S = [...(w.look || []).map(([x, y, k, text]) => ({ x: clamp(x), y: clamp(y), k: clamp(k || 3, 1.2, 9), text })), ...((w.more || []).length ? w.more : [w.line].filter(Boolean)).map(text => ({ hear: 1, text }))]; if (!this.S.length) this.S.push({ hear: 1, text: `${w.by || 'Unknown'}${w.year ? ', ' + w.year : ''}.` }); this.sum = 0; this.back = null;
    const p = this.g.me(), D = clamp(Math.max(o.H, o.W / cam.aspect) * 1.3 + 0.15, 1.05, 3.6), [x, z] = inFront(o, D); this.walk = { x0: p.x, z0: p.z, x, z }; this.pan = [0, 0]; this.next();
    Tick.cancel(this.watch); this.beat = performance.now(); this.watch = Tick.until('museum.eyes', 500, () => { if (!this.o && !this.back) return true; if (!document.hidden && performance.now() - this.beat > 1500) { this.stop(); return true; } return false; });   // taken away from here in the middle of it (phone, menu): normal eyes again
  }
  /** Straight ahead at the point (x, y) of the picture, how = the height you want to see in metres. */
  aim(s) { const o = this.o, e = o.edge, cam = this.g.ctx.game.camera, q = this.g.me(), u = o.u + (s.x - 0.5) * o.W, px = e.a[0] + e.r[0] * u, pz = e.a[1] + e.r[1] * u, py = o.y + (0.5 - s.y) * o.H, wx = this.walk.x, wz = this.walk.z, d = Math.hypot(px - wx, pz - wz) || 1, side = Card.side(), see = Math.max(o.H, o.W / (cam.aspect * (side ? s.k > 1 ? 0.62 : 0.5 : 0.94))) * 1.12 / s.k / (side ? 1 : s.k > 1 ? 0.8 : 0.58), fov = clamp(2 * Math.atan(see / 2 / Math.hypot(d, py - q.eye)) / RAD, 4, this.base), t = Math.tan(fov * RAD / 2), up = side ? 0.08 : s.k > 1 ? 0.2 : 0.37; return { yaw: Math.atan2(-(px - wx), -(pz - wz)) - (side ? Math.atan((s.k > 1 ? 0.24 : 0.36) * t * cam.aspect) : 0), pitch: Math.atan2(py - q.eye, d) - Math.atan(up * t), fov }; }
  label() { const a = this.S[this.i + 1]; if (!a) return 'Step back'; const eyes = this.S.filter(s => !s.hear).length; return a.hear ? (this.S[this.i]?.hear ? 'Go on listening' : 'Listen') : `Look on · ${this.i + 2} of ${eyes}`; }
  next() {
    const s = this.S[++this.i]; if (!s) return this.end(); const p = this.g.ctx.game.player, cam = this.g.ctx.game.camera, first = this.i === 0; this.from = { yaw: p.yaw, pitch: p.pitch, fov: cam.fov }; this.to = s.hear ? (this.S[this.i - 1]?.hear ? null : this.aim({ x: 0.5, y: 0.5, k: 1 })) : this.aim(s); if (this.to) this.to.yaw = p.yaw + turn(this.to.yaw - p.yaw); this.t = 0; this.T = first ? 1.5 : 1.15; this.pan = [0, 0]; this.set = null; this.card.show(s.hear ? `You hear · ${this.o.w.n}` : `${this.o.w.n} · ${this.i + 1} of ${this.S.filter(q => !q.hear).length}`, s.text); if (this.i === this.S.length - 1 || s.hear) this.g.saw(this.o);
  }
  update(dt) {
    this.beat = performance.now(); this.card.update(dt); const { player: p, camera: cam } = this.g.ctx.game; if (this.back) { const b = this.back; b.t = Math.min(1, b.t + dt / 0.7); const k = ease(b.t); this.lens(mix(b.fov, this.base, k)); p.pitch = mix(b.pitch, 0, k); if (b.t >= 1) this.back = null; return; }
    if (!this.o) return; const I = p.input; if (I && Math.hypot(I.moveX || 0, I.moveY || 0) > 0.35 && (this.sum += dt) > 0.12) return this.end(); if (!this.to) return; this.t = Math.min(1, this.t + dt / this.T); const k = ease(this.t);
    if (this.i === 0 && this.walk) { const w = this.walk, m = this.g.me(); if (!w.done) { const [x, z] = this.g.step(m.x, m.z, mix(w.x0, w.x, k), mix(w.z0, w.z, k), true); this.g.place(x, z); if (this.t >= 1) { w.done = true; if (Math.hypot(x - w.x, z - w.z) > 0.05) { w.x = x; w.z = z; this.from = { yaw: p.yaw, pitch: p.pitch, fov: cam.fov }; this.to = this.S[0].hear ? this.aim({ x: 0.5, y: 0.5, k: 1 }) : this.aim(this.S[0]); this.to.yaw = p.yaw + turn(this.to.yaw - p.yaw); this.t = 0; this.set = null; } } } }
    if (this.set) { const z = cam.fov / this.base; this.pan[0] = clamp(this.pan[0] + turn(p.yaw - this.set[0]) * z, -0.5 * z, 0.5 * z); this.pan[1] = clamp(this.pan[1] + (p.pitch - this.set[1]) * z, -0.4 * z, 0.4 * z); }
    p.yaw = mix(this.from.yaw, this.to.yaw, k) + this.pan[0]; p.pitch = mix(this.from.pitch, this.to.pitch, k) + this.pan[1]; this.set = [p.yaw, p.pitch]; this.lens(Math.exp(mix(Math.log(this.from.fov), Math.log(this.to.fov), k)));
  }
  lens(f) { const c = this.g.ctx.game.camera; if (Math.abs(c.fov - f) < 1e-4) return; c.fov = f; c.updateProjectionMatrix(); }
  /** Back to normal eyes, softly. */
  end() { if (!this.o) return; this.o = null; this.card.hide(); const { player: p, camera: c } = this.g.ctx.game; this.back = { t: 0, fov: c.fov, pitch: p.pitch }; }
  /** At once: you are leaving. */
  stop() { this.o = null; this.card.hide(); this.card.k = 0; this.card.o.visible = false; if (this.base) this.lens(this.base); this.back = null; }
  dispose() { this.stop(); this.card.dispose(); }
}
