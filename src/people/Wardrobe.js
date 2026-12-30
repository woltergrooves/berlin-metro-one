// Berlin Life — people/Wardrobe: you, as others see you. Clothes, hats, the double that wears them, and mirrors (moved here from districts/city_west/wear.js, roadmap 13b).
//   wearing()        what you have on now: { on, hat, look }  (save: districts.city_west, written by the wardrobe, the wheel and the mirror)
//   new Double(kit)  your own figure with everything on it: put(parent), update(dt, state), drop(). Used by mirrors, gestures (street/Gestures.js) and the picture on your papers
//   new Mirror(…)    in a shop, with a real space behind the wall · new Glass(…) on any wall, no hole needed
import * as THREE from 'three';
import { People } from './People.js';
import { self } from '../state/Self.js';
import { LOOKS, PLAIN } from '../data/self.js';
import { readSection, writeSection } from '../state/Store.js';

/** n name · p price in cents · bag what it counts as in the bag · top, legs colours · x what is added to the figure · smart 0–3 · warm 0–3 · where it is sold */
export const WEAR = {
  own:     { n: 'Your own clothes', p: 0, top: null, legs: null, x: [], smart: 0, warm: 1 },
  white:   { n: 'White shirt', p: 5900, bag: 'shirt', top: '#ece9e2', legs: '#23262c', x: ['collar'], smart: 1, warm: 0, where: 'store' },
  navy:    { n: 'Navy jumper', p: 7900, bag: 'shirt', top: '#22314d', legs: '#3a4048', x: [], smart: 1, warm: 1, where: 'store' },
  rain:    { n: 'Yellow raincoat', p: 9900, bag: 'jacket', top: '#e0b02c', legs: '#2f4056', x: ['coat', 'hood'], smart: 0, warm: 1, where: 'store' },
  coat:    { n: 'Winter coat', p: 18900, bag: 'jacket', top: '#3b3230', legs: '#23262c', x: ['coat', 'fur'], smart: 2, warm: 3, where: 'store' },
  leather: { n: 'Leather jacket, older than you', p: 6500, bag: 'jacket', top: '#17181b', legs: '#1c1d21', x: ['lapel'], smart: 0, warm: 2, where: 'second' },
  parrot:  { n: 'Shirt with parrots', p: 1800, bag: 'shirt', top: '#1f9a83', legs: '#d8cdb0', x: ['parrots'], smart: 0, warm: 0, where: 'second' },
  track:   { n: 'Tracksuit top, 1987', p: 2200, bag: 'jacket', top: '#b3262e', legs: '#b3262e', x: ['stripes'], smart: 0, warm: 1, where: 'second' },
  loden:   { n: 'Green loden coat', p: 4500, bag: 'jacket', top: '#3f5238', legs: '#4a4036', x: ['coat'], smart: 1, warm: 3, where: 'second' },
  suit:    { n: 'Suit, made for you', p: 32000, bag: 'jacket', top: '#262b36', legs: '#262b36', x: ['lapel', 'shirt', 'tie', 'tails'], smart: 3, warm: 1, where: 'tailor' },
  // work clothes (life/Career.js): you put them on for a shift, nobody sells them
  w_crew:   { n: 'Black, with CREW on the back', p: 0, top: '#17181a', legs: '#1c1d20', x: [], smart: 0, warm: 0 }, w_chef: { n: 'White jacket, not for long', p: 0, top: '#ece9e0', legs: '#2a2d31', x: ['collar'], smart: 0, warm: 0 }, w_waist: { n: 'White shirt, dark waistcoat', p: 0, top: '#23262c', legs: '#1c1d21', x: ['collar'], smart: 2, warm: 0 }, w_porter: { n: 'Red jacket with one button', p: 0, top: '#8a1f24', legs: '#1c1d21', x: ['lapel'], smart: 2, warm: 1 }, w_black: { n: 'Black, so that nobody sees you', p: 0, top: '#101113', legs: '#101113', x: [], smart: 0, warm: 1 }, w_grey: { n: 'Grey dust coat', p: 0, top: '#8a8d8c', legs: '#4a4d50', x: ['coat'], smart: 0, warm: 1 }, w_blue: { n: 'Blue overalls', p: 0, top: '#2f4f7a', legs: '#2f4f7a', x: [], smart: 0, warm: 1 },
  jacket:  { n: 'Your jacket', p: 4500, bag: 'jacket', top: '#2d3540', legs: null, x: ['lapel'], smart: 0, warm: 2, loose: 1 },
  shirt:   { n: 'Your shirt', p: 1800, bag: 'shirt', top: '#b8472f', legs: null, x: ['collar'], smart: 0, warm: 0, loose: 1 },
};
export const HATS = { none: { n: 'No hat', p: 0 }, cap: { n: 'Cap', p: 1400, col: '#1f3f6e' }, cw_hat: { n: 'Felt hat', p: 4900, col: '#4a3a2c' }, schal: { n: 'Scarf', p: 2900, col: '#8f2f3a' } };

/** What you have on. Something you no longer own counts as your own clothes. */
export function wearing() { const c = readSection('districts')?.city_west, on = WEAR[c?.on] ? c.on : 'own', hat = HATS[c?.hat] ? c.hat : 'none'; return { on, hat, look: WEAR[on] }; }
/** Everything you could put on: your own things, what you bought, and a jacket or a shirt out of an ordinary shop. */
export function closet() { const c = readSection('districts')?.city_west, own = (c?.own || []).filter(i => WEAR[i]), S = globalThis.BerlinStreet, L = ['own', ...own]; for (const b of ['jacket', 'shirt']) if ((S?.has(b) || 0) > own.filter(i => WEAR[i].bag === b).length) L.push(b); return { all: L, hats: ['none', ...['cap', 'cw_hat', 'schal'].filter(i => S?.has(i))] }; }
export function putOn({ on, hat }) { const D = readSection('districts') || {}, c = (D.city_west ||= {}); c.own ||= []; c.on ||= 'own'; c.hat ||= 'none'; if (on) c.on = on; if (hat) c.hat = hat; writeSection('districts', D); const E = globalThis.BerlinStreetLife; if (E?.save?.flags) E.flag('cwLook', c.on); }
/** The colours of your figure now: your own, and over them the clothes. */
export function colours() { const l = self.look(), w = wearing().look, c = k => LOOKS[k][1][l[k]] || null; return { skin: c('skin'), hair: c('hair'), shoes: c('shoes'), top: w.top || c('top'), legs: w.legs || c('legs') }; }
export const sleeve = () => colours().top || PLAIN.sleeve;
/** 0 … 100: what you make of yourself, and what the clothes add. */
export const chic = () => Math.min(100, self.val('looks') + wearing().look.smart * 7 + (wearing().hat === 'cw_hat' ? 4 : 0));

/** Collars, coat tails, hats: small shapes that hang on the figure → group; body = on the hips, neck and head move with the bones. */
function extras(k, w, hat) {
  const g = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(); body.name = 'body'; neck.name = 'neck'; head.name = 'head'; g.add(body, neck, head); const c = k.c(w.top || '#444444', 0.95), dark = k.c(new THREE.Color(w.top || '#444444').multiplyScalar(0.72).getStyle(), 0.95), has = n => w.x.includes(n), two = m => { const q = m.clone(); q.side = THREE.DoubleSide; k.mats.push(q); return q; };
  if (has('coat')) { const s = k.mesh(new THREE.LatheGeometry([[0.31, -0.56], [0.285, -0.3], [0.235, -0.04], [0.2, 0.14], [0.215, 0.32]].map(p => new THREE.Vector2(...p)), 26, 0.16, Math.PI * 2 - 0.32), two(c), 0, 0, 0, body); s.scale.z = 0.8; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) k.mesh(new THREE.SphereGeometry(0.014, 8, 6), k.c('#1b1512', 0.3), q * 0.055, 0.24 - i * 0.14, 0.185, body); k.box(dark, 0.36, 0.045, 0.015, 0, 0.02, -0.19, body); }
  if (has('tails')) { const s = k.mesh(new THREE.LatheGeometry([[0.215, -0.16], [0.2, 0.02], [0.185, 0.16]].map(p => new THREE.Vector2(...p)), 22, 0.22, Math.PI * 2 - 0.44), two(c), 0, 0, 0, body); s.scale.z = 0.82; }
  if (has('fur')) { const t = k.mesh(new THREE.TorusGeometry(0.115, 0.05, 10, 22), k.c('#6d5a47', 1), 0, 0.02, 0.0, neck); t.rotation.x = Math.PI / 2 - 0.35; t.scale.set(1.15, 1, 1); } if (has('hood')) { const t = k.mesh(new THREE.SphereGeometry(0.15, 14, 10), c, 0, 0.0, -0.09, neck); t.scale.set(1.1, 0.7, 0.75); }
  if (has('collar') || has('shirt')) for (const q of [-1, 1]) { const o = k.box(k.c('#f4f2ec', 0.8), 0.075, 0.05, 0.012, q * 0.04, -0.035, 0.098, neck); o.rotation.set(-0.45, q * 0.35, q * -0.5); } if (has('shirt')) { const o = k.box(k.c('#f4f2ec', 0.8), 0.1, 0.24, 0.02, 0, -0.17, 0.128, neck); o.rotation.x = -0.12; } if (has('tie')) { const o = k.box(k.c('#7a1f2b', 0.6), 0.042, 0.28, 0.012, 0, -0.18, 0.145, neck); o.rotation.x = -0.1; k.box(k.c('#7a1f2b', 0.6), 0.05, 0.036, 0.02, 0, -0.045, 0.118, neck); }
  if (has('lapel')) for (const q of [-1, 1]) { const o = k.box(dark, 0.05, 0.25, 0.014, q * 0.075, -0.17, 0.133, neck); o.rotation.set(-0.12, 0, q * -0.2); } if (has('stripes')) for (const q of [-1, 1]) for (const e of [0, 1]) k.box(k.c('#f2f0ea'), 0.012, 0.34, 0.012, q * (0.13 + e * 0.022), -0.24, 0.115, neck);
  if (has('parrots')) for (let i = 0; i < 11; i++) { const a = i * 2.4, x = ((i * 37) % 24 - 12) / 85, y = -0.1 - ((i * 17) % 34) / 95, o = k.mesh(new THREE.SphereGeometry(0.02, 8, 6), k.c(['#e23b2e', '#f0c23a', '#2f6fd0', '#f4f0ea'][i % 4], 0.8), x, y, 0.128 - Math.abs(x) * 0.25, neck); o.scale.set(0.7, 1.7, 0.35); o.rotation.z = a; }
  const h = HATS[hat]; if (hat === 'cap') { const s = k.mesh(new THREE.SphereGeometry(0.108, 18, 10, 0, 7, 0, 1.57), k.c(h.col, 0.9), 0, 0.1, 0.0, head); s.scale.set(1, 0.9, 1.12); k.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 18, 1, false, -1.57, 3.14), k.c('#16305a', 0.9), 0, 0.11, 0.075, head); } else if (hat === 'cw_hat') { k.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 28), k.c(h.col, 1), 0, 0.08, 0, head).scale.z = 1.12; k.mesh(new THREE.LatheGeometry([[0.115, 0], [0.112, 0.07], [0.085, 0.115], [0, 0.1]].map(p => new THREE.Vector2(...p)), 24), k.c(h.col, 1), 0, 0.08, 0, head); k.mesh(new THREE.CylinderGeometry(0.117, 0.117, 0.03, 24, 1, true), k.c('#1c1815', 0.7), 0, 0.102, 0, head); } else if (hat === 'schal') { const t = k.mesh(new THREE.TorusGeometry(0.1, 0.042, 10, 22), k.c(h.col, 1), 0, 0.0, 0.01, neck); t.rotation.x = Math.PI / 2 - 0.25; k.box(k.c(h.col, 1), 0.085, 0.36, 0.03, 0.07, -0.2, 0.15, neck).rotation.z = 0.06; }
  return g;
}

export class Double {
  constructor(kit) { this.kit = kit; this.f = null; this.key = ''; this.p = new THREE.Vector3(); this.order = 0; }
  /** → true when there is a figure (the model may still be loading). */
  put(parent) {
    const l = self.look(), w = wearing(), key = JSON.stringify([l, w.on, w.hat, w.look.top, w.look.legs]); if (this.f && this.key === key) { if (this.f.root.parent !== parent) parent.add(this.f.root); return true; }
    const f = People.spawn({ kind: l.who, seed: 5, plain: true }); if (!f) return !!this.f; this.drop(); this.key = key; this.f = f; f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0); f.pockets = false; f.wear(colours()); this.x = extras(this.kit, w.look, w.hat); f.root.add(this.x); f.bits = [this.x]; parent.add(f.root); if (this.order) f.root.traverse(o => { o.renderOrder = this.order; }); return true;
  }
  update(dt, state) { const f = this.f; if (!f) return; f.update(dt, state); f.root.updateMatrixWorld(true); const at = (n, o, dy, dz = 0) => { f.root.worldToLocal(this.p.setFromMatrixPosition(f.bones[n].matrixWorld)); o.position.set(this.p.x, this.p.y + dy, this.p.z + dz); }, [b, n, h] = this.x.children; at('pelvis', b, 0.03, 0.01); at('neck_01', n, 0.02, 0.015); at('head', h, 0.06, 0.02); }
  drop() { if (!this.f) return; const f = this.f; this.f = null; this.key = ''; if (this.order) f.root.traverse(o => { o.renderOrder = 0; }); f.shadow.renderOrder = 1; f.release(); }
}

/** What stands on the other side of the glass does what you do. */
class Behind {
  constructor(kit, w) { this.double = new Double(kit); this.w = w; this.v = 0; this.reach = 7; }
  /** eye in the axes of the glass: x across, z in front of it. yaw = where you look, 0 = straight into the glass. */
  step(dt, g, x, d, yaw) {
    const show = d > 0 && d < this.reach && Math.abs(x) < 5; if (!this.double.put(g) || !this.double.f) return; const r = this.double.f.root; r.visible = show; if (!show) return; const v = Math.hypot(x - (this.lx ?? x), d - (this.ld ?? d)) / Math.max(dt, 0.001); this.lx = x; this.ld = d; this.v += (Math.min(2, v) - this.v) * Math.min(1, dt * 6);
    r.position.set(Math.max(-this.w / 2 - 1, Math.min(this.w / 2 + 1, x)), 0, -Math.min(3.5, Math.max(0.45, d))); r.rotation.y = -yaw; this.double.update(dt, { speed: this.v > 0.15 ? this.v : 0, lod: 1, look: 0, act: this.act });
  }
}
export class Mirror {
  /** The glass is the plane z = `z` in the room, centre x, looking to +z; behind it must be a niche (see niche()). */
  constructor(room, closet_, { x, z, w = 1.5 }) { Object.assign(this, { room, x, z, w }); this.g = new THREE.Group(); this.g.position.set(x, 0, z); room.group.add(this.g); this.b = new Behind(room.kit, w); void closet_; }
  /** Glass, frame and the space behind it, seen from the room. */
  static niche(k, g, x, z0, w, { h = 2.25, floor = '#8a7a66', wall = '#cfc8ba', frame = '#5a3c24', deep = 4 } = {}) { const W = k.c(wall, 0.92), F = k.c(frame, 0.45), z = z0 - 0.12; k.box(k.c(floor, 0.8), w + 3, 0.06, deep, x, -0.03, z - deep / 2 - 0.02, g); k.box(W, w + 3, 3.2, 0.06, x, 1.6, z - deep, g); for (const s of [-1, 1]) { k.box(W, 0.06, 3.2, deep, x + s * (w / 2 + 1.5), 1.6, z - deep / 2, g); k.box(F, 0.09, h + 0.1, 0.09, x + s * (w / 2 + 0.03), h / 2 + 0.05, z0 + 0.03, g); } k.box(k.c('#e9e4d8', 0.9), w + 3, 0.06, deep, x, 3.2, z - deep / 2, g); k.box(F, w + 0.2, 0.1, 0.1, x, h + 0.08, z0 + 0.03, g); k.box(F, w + 0.2, 0.06, 0.1, x, 0.03, z0 + 0.03, g); const p = k.mesh(new THREE.PlaneGeometry(w, h), k.mat({ color: '#cfe0e6', transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.4, depthWrite: false }), x, h / 2 + 0.05, z0 + 0.01, g); p.userData.keep = true; }
  update(dt, eye) { this.b.step(dt, this.g, eye.x - this.x, eye.z - this.z, this.room.ctx?.game?.player?.yaw || 0); }
  drop() { this.b.double.drop(); }
}
let punch = null;
/** A mirror on a wall without a hole in it. When you stand in front of it the depth of the glass is wiped (`punch`), and what is drawn after that can be seen through the wall, in the frame only.
 *  Nothing may stand between you and the glass: there it would be wiped as well. That is why it only opens when you are near. */
export class Glass {
  /** yaw 0 = looks to +z (it hangs on the wall at −z). x, z = the middle of the glass on the wall */
  constructor(room, { x, z, yaw = 0, w = 0.8, h = 1.9, y = 0.12, wall = '#cfc6b2', floor = '#9a7248', frame = '#5a3c24', near = 3.4 }) {
    Object.assign(this, { x, z, yaw, near, open: false }); const k = room.kit, g = (this.g = new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = yaw; g.name = 'Glass'; room.group.add(g); const F = k.c(frame, 0.45);
    for (const s of [-1, 1]) k.box(F, 0.06, h + 0.12, 0.05, s * (w / 2 + 0.03), y + h / 2, 0.03, g); k.box(F, w + 0.12, 0.06, 0.05, 0, y + h + 0.03, 0.03, g); k.box(F, w + 0.12, 0.06, 0.05, 0, y - 0.03, 0.03, g); this.dull = k.mesh(new THREE.PlaneGeometry(w, h), k.mat({ color: '#9fb0b6', roughness: 0.18, metalness: 0.35 }), 0, y + h / 2, 0.012, g);
    punch ||= Object.assign(new THREE.ShaderMaterial({ name: 'MirrorPunch', depthFunc: THREE.AlwaysDepth, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(.62,.66,.66,1.); gl_FragDepth = 1.; }' }), { userData: { outdoor: true } });
    const p = (this.hole = new THREE.Mesh(new THREE.PlaneGeometry(w, h), punch)); k.geos.push(p.geometry); p.position.set(0, y + h / 2, 0.014); p.renderOrder = 1; p.visible = false; g.add(p);
    const n = (this.n = new THREE.Group()), W = k.c(wall, 0.92); n.visible = false; g.add(n); k.box(k.c(floor, 0.8), 4.4, 0.06, 4.4, 0, -0.03, -2.2, n); k.box(W, 4.4, 3, 0.06, 0, 1.5, -4.2, n); for (const s of [-1, 1]) k.box(W, 0.06, 3, 4.4, s * 2.2, 1.5, -2.2, n); k.box(k.c('#ece7da', 0.9), 4.4, 0.06, 4.4, 0, 3, -2.2, n); n.traverse(o => { o.renderOrder = 2; });
    this.b = new Behind(k, w); this.b.double.order = 2; this.b.reach = near;
  }
  /** You turn so that the glass and the board of LookSheet.js fit next to each other. */
  aim(p) { if (!this.eye) return; const wide = innerWidth > innerHeight, dx = this.x - this.eye.x, dz = this.z - this.eye.z, hf = Math.atan(Math.tan(34 * Math.PI / 180) * innerWidth / innerHeight); p.yaw = Math.atan2(-dx, -dz) - (wide ? Math.min(0.42, hf * 0.42) : 0); p.pitch = wide ? -0.16 : -0.5; }
  /** Where you are, in the axes of the glass. */
  local(eye) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = eye.x - this.x, dz = eye.z - this.z; return [dx * c - dz * s, dx * s + dz * c]; }
  update(dt, eye, yaw) { const [x, d] = this.local(eye), on = d > 0.05 && d < this.near && Math.abs(x) < 2.2 && !globalThis.BerlinMoves?.status().on; this.eye = eye; if (on !== this.open) { this.open = on; this.hole.visible = this.n.visible = on; this.dull.visible = !on; if (this.b.double.f) this.b.double.f.root.visible = on; } if (on) { this.b.step(dt, this.n, x, d, yaw - this.yaw); if (this.b.double.f) this.b.double.f.shadow.visible = false; } }
  drop() { this.b.double.drop(); }
}

/** A passport picture of you, as a canvas (128 × 160): drawn once for every look. null while the figure is loading. */
let shot = { key: '', c: null };
export function portrait() {
  const g = globalThis.__berlinMetroGame, key = JSON.stringify([self.look(), wearing().on]); if (shot.key === key) return shot.c; if (!g?.renderer || !g.drawDirect) return null; const root = new THREE.Group(), geos = [], mats = [], kit = { mats, mesh(geo, m, x = 0, y = 0, z = 0, p = root) { geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; }, c(col, rough = 0.7, metal = 0) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }); m.userData.outdoor = true; mats.push(m); return m; }, box(m, a, b, c, x, y, z, p) { return kit.mesh(new THREE.BoxGeometry(a, b, c), m, x, y, z, p); } };
  const d = new Double(kit); if (!d.put(root) || !d.f) return null; const r = g.renderer, W = 128, H = 160, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, W / H, 0.1, 10), rt = new THREE.WebGLRenderTarget(W * 2, H * 2), px = new Uint8Array(W * H * 16), was = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; let c = null;
  try {
    for (let i = 0; i < 30; i++) { d.f.lookT = 9; d.f.lookTo = [0, 0]; d.update(0.1, { speed: 0, lod: 1, look: 0, act: 'stand' }); } d.f.shadow.visible = false; scene.background = new THREE.Color('#c3ccd1'); scene.add(root, new THREE.HemisphereLight('#ffffff', '#9a9488', 2.4)); const sun = new THREE.DirectionalLight('#fff4e4', 1.8); sun.position.set(1, 2, 4); scene.add(sun); root.updateMatrixWorld(true); const h = new THREE.Vector3().setFromMatrixPosition(d.f.bones.head.matrixWorld); cam.position.set(h.x, h.y + 0.06, h.z + 1.35); cam.lookAt(h.x, h.y + 0.015, h.z); r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt); g.drawDirect(scene, cam); r.readRenderTargetPixels(rt, 0, 0, W * 2, H * 2, px); c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'), im = x.createImageData(W * 2, H * 2); for (let y = 0; y < H * 2; y++) for (let i = 0; i < W * 2; i++) { const a = ((H * 2 - 1 - y) * W * 2 + i) * 4, b = (y * W * 2 + i) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = 255 * (px[a + k] / 255) ** (1 / 2.2); im.data[b + 3] = 255; } x.putImageData(im, 0, 0); shot = { key, c };
  } catch (e) { console.warn('[Wardrobe] portrait', e); } finally { r.setRenderTarget(was); r.shadowMap.autoUpdate = auto; d.drop(); rt.dispose(); for (const q of [...geos, ...mats]) q.dispose(); } return c;
}
