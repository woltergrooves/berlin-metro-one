// Berlin Life — Bubble: talking in the 3D world, without a menu.
// What somebody says hangs as a board above their head; your answers hang below it. The answer you look at is yellow, and the one yellow
// button (#walk3dGo) says and does it. You can also tap a board. Boards keep the same size on the screen whatever the distance.
import * as THREE from 'three';
import { self } from '../state/Self.js';

const FONT = '"Helvetica Neue",Helvetica,Arial,sans-serif', W = 1024, PAD = 34;
function lines(x, text, w) { const out = []; for (const part of String(text).split('\n')) { let q = ''; for (const s of part.split(' ')) { const t = q ? q + ' ' + s : s; if (x.measureText(t).width > w && q) { out.push(q); q = s; } else q = t; } out.push(q); } return out; }
/** What you say when you have had too much: only your own answers, and always readable. */
export const slur = (t, k) => (k < 0.38 ? t : t.replace(/s(?![hs])/g, 'sh').replace(/([aeiou])(?=[a-z]{3})/g, (m, v, i) => (k > 0.6 && i % 5 === 0 ? v + v : v)));
export class Board {
  constructor(parent) {
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = 512; this.x = this.c.getContext('2d'); this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.generateMipmaps = false; this.t.minFilter = THREE.LinearFilter;
    this.m = new THREE.MeshBasicMaterial({ name: 'Street_Board', map: this.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); this.m.userData.outdoor = true; this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.m); this.o.renderOrder = 900; this.o.visible = false; this.o.frustumCulled = false; parent.add(this.o); this.h = 0; this.key = '';
  }
  /** name = yellow strip on top (who speaks). kind: 'say' | 'answer' | 'on'. */
  draw(text, name, kind) {
    if (kind !== 'say') text = slur(text, self.body.tongue);
    const key = kind + '|' + name + '|' + text; if (key === this.key) return; this.key = key; const x = this.x, big = kind === 'say'; x.font = `${big ? 500 : 700} ${big ? 47 : 45}px ${FONT}`; const L = lines(x, text, W - PAD * 2 - (big ? 0 : 60)), lh = big ? 59 : 54, top = name ? 74 : 0, h = top + PAD * 1.5 + L.length * lh; this.h = h;
    if (this.c.height !== Math.ceil(h)) { this.c.height = Math.ceil(h); this.t.dispose(); } x.clearRect(0, 0, W, h); const r = 12; x.beginPath(); x.roundRect ? x.roundRect(0, 0, W, h, r) : x.rect(0, 0, W, h); x.fillStyle = kind === 'on' ? '#f0c419' : big ? '#fbfaf5' : 'rgba(20,23,28,.88)'; x.fill();
    if (name) { x.save(); x.clip(); x.fillStyle = '#f0c419'; x.fillRect(0, 0, W, top); x.restore(); x.fillStyle = '#17191c'; x.font = `800 41px ${FONT}`; x.textBaseline = 'middle'; x.fillText(name, PAD, top / 2 + 2); }
    x.font = `${big ? 500 : 700} ${big ? 47 : 45}px ${FONT}`; x.textBaseline = 'alphabetic'; x.fillStyle = kind === 'answer' ? '#fff' : '#17191c'; L.forEach((s, i) => x.fillText(s, PAD + (big ? 0 : 60), top + PAD * 0.72 + (i + 0.78) * lh)); if (!big) { x.font = `800 45px ${FONT}`; x.fillText('›', PAD, top + PAD * 0.72 + 0.76 * lh); } this.t.needsUpdate = true;
  }
  /** Straight in front of the eye at an angle; `wide` in radians. */
  put(eye, yaw, pitch, wide, dist = 1.4) { const w = 2 * Math.tan(wide / 2) * dist, h = w * this.h / W, c = Math.cos(pitch); this.o.position.set(eye.x + Math.sin(yaw) * c * dist, eye.y + Math.sin(pitch) * dist, eye.z + Math.cos(yaw) * c * dist); this.o.scale.set(w, h, 1); this.o.rotation.set(pitch, yaw + Math.PI, 0, 'YXZ'); this.o.visible = true; return h / dist; }
  hide() { this.o.visible = false; }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); this.t.dispose(); }
}
export class Bubble {
  /** o: { parent, player, camera } — parent in city metres, eye passed to update() in the same metres. */
  constructor(o) { Object.assign(this, o); this.say = new Board(o.parent); this.ans = Array.from({ length: 4 }, () => new Board(o.parent)); this.on = false; this.sel = 0; this.ray = new THREE.Raycaster(); }
  /** anchor: { x, y, z } of the mouth or thing. */
  open(text, name, answers, anchor) { this.text = text; this.name = name; this.answers = answers; this.anchor = anchor; this.on = true; this.sel = 0; this.turn = 0.45; this.p0 = this.player.pitch; this.moved = false; this.last = null; }
  close() { this.on = false; this.say.hide(); for (const a of this.ans) a.hide(); }
  update(dt, eye) {
    if (!this.on) return; const p = this.player, cam = this.camera, a = this.anchor, yaw = Math.atan2(a.x - eye.x, a.z - eye.z), fov = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(fov / 2) * cam.aspect), n = this.answers.length; while (this.ans.length < n) this.ans.push(new Board(this.say.o.parent || this.parent)); let wide = Math.min(hf * 0.88, 0.8);
    // turn towards who is talking, once and gently
    if (this.turn > 0) { const k = 1 - Math.exp(-dt * 9); this.turn -= dt; const want = yaw + Math.PI, d = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)); p.yaw += d * k; p.pitch += (-0.02 - p.pitch) * k; }
    this.say.draw(this.text, this.name, 'say'); const gap = 0.014, LOW = -fov * 0.2, HIGH = fov * 0.43; this.ans.forEach((b, i) => { if (i < n) b.draw(this.answers[i], '', i === this.sel ? 'on' : 'answer'); });
    // everything stays above the yellow button: too much text → a little smaller
    const tall = (this.say.h + this.ans.slice(0, n).reduce((s, b) => s + b.h * 0.92, 0)) * wide / W + gap * (n + 2), fit = Math.min(1, (HIGH - LOW) / tall), pw = wide * fit / W, hs = this.say.h * pw; wide *= fit;
    const H = this.ans.slice(0, n).map(b => b.h * pw * 0.92), sum = H.reduce((s, h) => s + h + gap, 0), top = Math.min(HIGH, Math.max(0.2, LOW + hs + sum + gap * 2)), face = Math.max(0.1, (a.y - eye.y) / Math.max(1, Math.hypot(a.x - eye.x, a.z - eye.z)) + 0.1); let t = Math.max(top, Math.min(HIGH, face + hs)); this.say.put(eye, yaw, t - hs / 2, wide); t = Math.min(t - hs - gap * 2, Math.max(-0.1, LOW + sum));
    const at = []; for (let i = 0; i < n; i++) { this.ans[i].put(eye, yaw, t - H[i] / 2, wide * 0.92); at.push(t - H[i] / 2); t -= H[i] + gap; } for (let i = n; i < this.ans.length; i++) this.ans[i].hide();
    // which answer: the one nearest to the middle of the picture; the list spans what you can reach by looking up and down a little
    if (n > 1) { const look = p.pitch - (this.last ??= p.pitch); this.last = p.pitch; if (this.turn <= 0) { this.acc = (this.acc || 0) + look; const step = 0.075; if (this.acc > step) { this.sel = Math.max(0, this.sel - 1); this.acc = 0; } else if (this.acc < -step) { this.sel = Math.min(n - 1, this.sel + 1); this.acc = 0; } } else this.acc = 0; }
  }
  /** A tap on the screen: the board under it, or -1. */
  hit(cx, cy) { if (!this.on) return -1; const v = new THREE.Vector2(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); this.ray.setFromCamera(v, this.camera); const L = this.ans.slice(0, this.answers.length).map(b => b.o), h = this.ray.intersectObjects(L, false)[0]; return h ? L.indexOf(h.object) : -1; }
  dispose() { this.say.dispose(); for (const a of this.ans) a.dispose(); }
}
