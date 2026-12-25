// Berlin Life — phone/Phone3D: the telephone as a thing in your left hand (24 Dec 2026). PhoneSkin.js owns what is on the glass, this file where the glass is.
//
//   phone, hand   real models in the game world, in the light of the place where you stand: sun, dusk, lamps, tunnel. Hand and sleeve: tools/people/build_hand.py
//   screen        stays a real page (sharp letters, scrolling, keyboard), laid on the glass every frame with the same perspective as the models
//   lens          the things in your hand are drawn with a longer lens than the city, otherwise a phone this close would be all perspective
//   in front      nothing in the city can stick through it: the depth of these models is pressed into the first bit of the depth range
//                 Drawn last of all (that is why the materials count as transparent): speech boards and arrows do not look at depth and would cover your hand
//   movement      comes up from your side, lights up, and then lies still so that you can read; a tap makes it give a little; lowers with a dark screen
//   walking       PhoneWalk.js says how far it is lowered: further away, down and on a wide screen to the left, so that the road stays free
// The matrix of the models is set at the moment of drawing (onBeforeRender), because hills, cars and trains still move the camera after the game has placed it.
// Console: BerlinDev.Phone3D.status(), .look({ pitch, yaw, roll }) to try another angle.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { Tick } from '../state/Tick.js';
import { self } from '../state/Self.js';
import { sleeve as own, wearing } from '../people/Wardrobe.js';
import { LOOKS, PLAIN } from '../data/self.js';
import { PhoneWalk } from './PhoneWalk.js';

/** Metres; the same numbers as in tools/people/build_hand.py. */
const W = 0.0712, H = 0.1492, T = 0.0082, R = 0.0115, BEZEL = 0.0024, AWAY = 0.42, FACE = T / 2 + 0.0001;
const REST = { pitch: -0.17, yaw: 0.15, roll: -0.025 };
/** The sleeve goes with what you wear (wardrobe of the City West, see HandHeld.js). */
const SLEEVE = { own: '#4c5661', rain: '#d9b21f', coat: '#3a3630', leather: '#1c1a19', track: '#27458c', loden: '#4a5638', suit: '#23262e', white: '#dcdcd6', navy: '#1f2a44', parrot: '#2f7f73' };
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const status = { hand: false, error: null, up: 0 };

export class Phone3D {
  /** modal = the layer over the game (shown = telephone in use), glass = the page that lies on the telephone. */
  constructor(game, modal, glass) {
    this.game = game; this.modal = modal; this.glass = glass; this.lens = { value: 1 }; this.up = 0; this.v = 0; this.tilt = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }; this.rest = { ...REST }; this.pose = new THREE.Matrix4(); this.key = ''; this.t = 0; this.open = false; this.walk = new PhoneWalk(game, modal, glass);
    this.fit(); addEventListener('resize', () => this.fit(), { passive: true }); addEventListener('orientationchange', () => setTimeout(() => this.fit(), 160), { passive: true });
    const press = e => { const b = this.box; this.tilt.tx = ((e.clientY - b.cy) / b.h) * 0.03; this.tilt.ty = ((e.clientX - b.cx) / b.h) * 0.06; }, free = () => { this.tilt.tx = this.tilt.ty = 0; }; glass.addEventListener('pointerdown', press, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, free, { passive: true });
    try { this.build(); } catch (e) { status.error = String(e); console.error('[Phone3D]', e); }   // without models the page still stands in its place
    Tick.frame('Phone3D', { before: () => this.step() }); this.load();
  }
  /** How big the telephone is in the picture, and where. */
  fit() {
    const c = this.game.renderer.domElement.getBoundingClientRect(), vw = c.width || innerWidth, vh = c.height || innerHeight, short = vh < 520 && vw > vh, h = short ? vh * 1.42 : Math.min(780, vh * 0.92, vw * 0.84 * H / W), k = h / H;
    // a phone on its side is too low for a whole telephone that you can read: there you hold it closer, the lower part is out of the picture and the page ends where the picture ends
    this.box = { cx: c.left + vw / 2, cy: c.top + vh / 2, vw, vh, h, f: h * AWAY / H, down: short ? (h / 2 - vh * 0.455) / k : vw < 600 ? -Math.min(16, Math.max(0, (vh - h) / 2 - 64)) / k : 0 };   // upright on a telephone: a little higher, the strip below is for your thumb
    // lowered, for walking: how much further away, where the top edge is (part of the picture), how far to the left
    const wide = vw > vh * 1.15, far = short ? 1.3 : 1.18, high = h / far / vh, top = wide ? 0.38 : Math.max(0.54, 1 - 0.8 * high), D = AWAY * far, px = D / this.box.f; this.low = { x: wide ? -0.2 * vw * px : 0, y: (0.5 - top - high * 0.485) * vh * px, z: -D };
    const w = Math.round((W - 2 * BEZEL) * k), hh = Math.round((H - 2 * BEZEL) * k), s = this.glass.style; this.px = { w, h: hh, m: (H - 2 * BEZEL) / hh }; s.width = w + 'px'; s.height = (short ? Math.round(vh * 0.92) : hh) + 'px'; this.glass.classList.toggle('short', short); s.setProperty('--round', `${((R - BEZEL) * k).toFixed(1)}px`); this.key = '';
  }
  // ── Models ──
  /** A material of its own lens, always in front. Heights of the city do not count for what you hold. */
  mat(name, o) {
    const m = new THREE.MeshStandardMaterial({ name: 'Phone_' + name, transparent: true, ...o }), lens = this.lens; m.defines = { ...m.defines, NO_SNOW: 1 }; m.userData.outdoor = true;
    m.onBeforeCompile = s => { s.uniforms.lens = lens; if (!s.vertexShader.includes('#include <project_vertex>')) throw new Error('Phone3D: shader'); s.vertexShader = 'uniform float lens;\n' + s.vertexShader.replace('#include <project_vertex>', 'float cityY = 0.0; vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 ); gl_Position = projectionMatrix * mvPosition; gl_Position.xy *= lens; gl_Position.z = ( gl_Position.z + gl_Position.w ) * 0.02 - gl_Position.w;'); };
    m.customProgramCacheKey = () => 'berlin-phone3d'; return m;
  }
  add(geo, m, name) {
    const o = new THREE.Mesh(geo, m); o.name = 'Phone_' + name; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = 1e6; const game = this.game;
    o.onBeforeRender = (r, scene, camera) => { if (camera === game.camera) o.matrixWorld.multiplyMatrices(camera.matrixWorld, this.pose); else o.matrixWorld.makeScale(0, 0, 0); }; this.root.add(o); return o;
  }
  build() {
    this.root = new THREE.Group(); this.root.name = 'Phone3D'; this.root.userData.outside = true; this.root.visible = false;
    const round = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
    const e = 0.0014, body = new THREE.ExtrudeGeometry(round(W - 2 * e, H - 2 * e, R - e), { depth: T - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 5, curveSegments: 14 }); body.translate(0, 0, -(T - 2 * e) / 2);
    const metal = this.mat('Frame', { color: '#7d8085', roughness: 0.34, metalness: 0.92 }), glass = this.mat('Glass', { color: '#050608', roughness: 0.12, metalness: 0 }); this.add(body, metal, 'Body');
    const front = new THREE.ShapeGeometry(round(W - 0.0014, H - 0.0014, R - 0.0007), 14); front.translate(0, 0, T / 2 + 0.00006); this.add(front, glass, 'Front');
    for (const [s, y, l] of [[-1, 0.0475, 0.0062], [-1, 0.0325, 0.0115], [-1, 0.0165, 0.0115], [1, 0.0265, 0.0185]]) { const g = new THREE.CapsuleGeometry(0.0013, l - 0.0026, 4, 10); g.scale(0.62, 1, 1); g.translate(s * (W / 2 + 0.0001), y, 0); this.add(g, metal, 'Button'); }
    this.game.scene.add(this.root);
  }
  async load() {
    await Tick.sleep(2500, 'boot.Phone3D'); if (!this.root) return;
    try {
      const g = await new GLTFLoader().loadAsync(new URL('/assets/people/phone_hand.glb', location.href).href), skin = g.scene.getObjectByName('Skin'), sleeve = g.scene.getObjectByName('Sleeve'), map = skin.material.map; map.anisotropy = 4;
      this.add(skin.geometry, this.skin = this.mat('Skin', { map, bumpMap: map, bumpScale: 0.6, roughness: 0.58, vertexColors: !!skin.geometry.attributes.color }), 'Hand'); this.cloth = this.mat('Sleeve', { color: SLEEVE.own, roughness: 0.96, vertexColors: true, side: THREE.DoubleSide }); this.add(sleeve.geometry, this.cloth, 'Sleeve'); status.hand = true; this.dress();
      await this.game.renderer.compileAsync?.(this.root, this.game.camera, this.game.scene);
    } catch (e) { status.error = String(e); console.warn('[Phone3D] hand', e); }
  }
  /** Your sleeve and your skin (state/Self.js). The hand is modelled in a light skin: darker is a colour over it. */
  dress() { const { on } = wearing(), l = self.look(), tone = LOOKS.skin[1][l.skin] || PLAIN.skin[l.who]; this.cloth?.color.set(on === 'own' ? own() : SLEEVE[on] || SLEEVE.own); if (this.skin) { const c = this.skin.color; if (!tone) c.set('#ffffff'); else { c.set(tone); c.r = Math.min(1.12, c.r / 0.69); c.g = Math.min(1.12, c.g / 0.4); c.b = Math.min(1.12, c.b / 0.27); } } }
  // ── Every frame, before the picture is drawn ──
  step() {
    const n = performance.now(), dt = Math.min(0.04, (n - (this.t || n)) / 1000); this.t = n; const open = this.modal.style.display === 'flex';
    if (open !== this.open) { this.open = open; document.documentElement.classList.toggle('bl-phone', open); if (open) { this.walk.reset(); this.fit(); this.dress(); this.key = ''; this.glass.classList.remove('lit'); } }
    this.walk.step(dt, open); if (!open && this.up <= 0) return; const T0 = this.tilt;
    if (calm) { this.up = open ? 1 : 0; this.v = 0; } else for (let i = 0; i < 4; i++) { const h = dt / 4, k = open ? 150 : 190; this.v += ((open ? 1 : -0.06) - this.up) * k * h - this.v * (open ? 19.5 : 27) * h; this.up += this.v * h; for (const [p, q, g] of [['x', 'vx', 'tx'], ['y', 'vy', 'ty']]) { T0[q] += (T0[g] - T0[p]) * 260 * h - T0[q] * 21 * h; T0[p] += T0[q] * h; } }
    if (open && Math.abs(1 - this.up) < 0.0006 && Math.abs(this.v) < 0.004) { this.up = 1; this.v = 0; } if (!open && this.up < 0) this.up = this.v = 0; for (const p of ['x', 'y']) if (!T0['t' + p] && Math.abs(T0[p]) < 0.0002 && Math.abs(T0['v' + p]) < 0.002) T0[p] = T0['v' + p] = 0;   // quite still, so that letters stay sharp
    status.up = this.up; if (this.root) this.root.visible = this.up > 0; if (this.up <= 0) return;
    if (open && this.up > 0.62) this.glass.classList.add('lit'); const key = `${this.up.toFixed(5)}|${T0.x.toFixed(5)}|${T0.y.toFixed(5)}|${this.walk.g.toFixed(5)}|${this.walk.x.toFixed(6)}|${this.walk.y.toFixed(6)}|${this.game.camera.fov}`; if (key === this.key) return; this.key = key; this.place();
  }
  place() {
    const q = this.up, d = 1 - q, r = this.rest, b = this.box, c = this.game.camera, s = this.walk, g = s.g, L = this.low, mix = (a, z) => a + (z - a) * g, low = (b.vh / b.h * H * 0.5 + 0.085) * mix(1, -L.z / AWAY);   // low = far enough down to be out of the picture
    const e = this._e ||= new THREE.Euler(0, 0, 0, 'YXZ'), Q = this._q ||= new THREE.Quaternion(), P = this._p ||= new THREE.Vector3(), S = this._s ||= new THREE.Vector3(1, 1, 1); e.set(r.pitch - 0.75 * d + this.tilt.x - g * (0.1 + Math.atan(L.y / L.z)), r.yaw + 0.55 * d + this.tilt.y + g * Math.atan(L.x / L.z), r.roll + 0.35 * d + s.roll, 'YXZ'); P.set(-0.045 * d + mix(0, L.x) + s.x, -low * d + mix(-b.down, L.y) * q + s.y, mix(-AWAY, L.z) - 0.03 * Math.sin(Math.min(1, Math.max(0, d)) * Math.PI)); this.pose.compose(P, Q.setFromEuler(e), S);
    this.lens.value = b.f / (b.vh / 2) * Math.tan(c.fov * Math.PI / 360) / (c.zoom || 1); if (!this.open) return;
    // the page on the glass: the same matrix and the same lens, written as a CSS matrix. u, v = pixels of the page from its top left corner
    const m = this.pose.elements, k = this.px.m, w = this.px.w, h = this.px.h, z0 = FACE, col = i => [m[i] * k, m[i + 1] * k, m[i + 2] * k], X = col(0), Y = col(4).map(v => -v), O = [0, 1, 2].map(i => m[12 + i] - X[i] * w / 2 - Y[i] * h / 2 + m[8 + i] * z0), at = ([x, y, z]) => [b.f * x - b.cx * z, -b.f * y - b.cy * z, 0, -z], M = [...at(X), ...at(Y), 0, 0, 1, 0, ...at(O)], n = M[15];
    this.glass.style.transform = `matrix3d(${M.map((v, i) => (i === 10 ? 1 : v / n).toPrecision(9)).join(',')})`; this.glass.style.setProperty('--shine', `${(50 + (e.y - r.yaw) * 160 + (e.x - r.pitch) * 90).toFixed(1)}%`);
  }
}
export const install = (game, modal, glass) => { const p = new Phone3D(game, modal, glass); (globalThis.BerlinDev ??= {}).Phone3D = { status: () => ({ ...status, open: p.open, lowered: p.walk.g }), look: o => { Object.assign(p.rest, o); p.key = ''; } }; return p; };
