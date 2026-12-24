// Berlin Life — city_west/wear: clothes. What there is, what it costs today, what you wear, how you look in the mirror and what people think of it.
// Saved in `save` of this district: own [ids], on (id), hat (id), who (your figure). In the bag every coat is a 'jacket' and every shirt a 'shirt', because other
// parts of the game look for exactly those two (club doors). The flag `cwLook` tells the street scenes what you have on.
import { People } from '../../people/People.js';
import { season } from '../../state/Season.js';
import { clock } from '../../state/Clock.js';
import { THREE } from '../kit.js';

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
  jacket:  { n: 'Your jacket', p: 4500, bag: 'jacket', top: '#2d3540', legs: null, x: ['lapel'], smart: 0, warm: 2, loose: 1 },
  shirt:   { n: 'Your shirt', p: 1800, bag: 'shirt', top: '#b8472f', legs: null, x: ['collar'], smart: 0, warm: 0, loose: 1 },
};
export const HATS = { none: { n: 'No hat', p: 0 }, cap: { n: 'Cap', p: 1400, col: '#1f3f6e' }, cw_hat: { n: 'Felt hat', p: 4900, col: '#4a3a2c' }, schal: { n: 'Scarf', p: 2900, col: '#8f2f3a' } };
const WHO = ['m_hoodie', 'f_long', 'm_old', 'f_stripe', 'm_club', 'f_office', 'm_shirt', 'f_club', 'm_parka', 'f_sweater', 'f_old'], hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ── What it costs today ── January and July: real sales. Warm things are cheap in summer, a few per cent up or down every day.
export const sale = () => season.month === 1 || season.month === 7;
export const drift = id => 1 + ((hash(id + clock.dayNumber) % 13) - 6) / 100;
export function price(base, id = '', warm = 0) { const m = season.month, day = drift(id), s = sale() ? 0.62 : 1, w = warm > 1 ? (m >= 5 && m <= 8 ? 0.8 : m >= 11 ? 1.08 : 1) : 1; return Math.max(100, Math.round(base * day * s * w / 100) * 100 - (base > 2000 ? 10 : 0)); }
export const euro = c => `€${(c / 100).toFixed(2)}`;

// ── What you own and wear ──
export class Closet {
  constructor(ctx) { this.ctx = ctx; const s = ctx.save; s.own ||= []; s.on ||= 'own'; s.hat ||= 'none'; s.who ||= WHO[0]; }
  get s() { return this.ctx.save; }
  /** Everything you can put on: bought here, and the jackets and shirts from other shops. */
  all() { const L = ['own', ...this.s.own]; for (const b of ['jacket', 'shirt']) if (this.ctx.has(b) > this.s.own.filter(i => WEAR[i]?.bag === b).length) L.push(b); return L; }
  hats() { return ['none', ...['cap', 'cw_hat', 'schal'].filter(i => this.ctx.has(i))]; }
  get on() { return WEAR[this.s.on] && this.all().includes(this.s.on) ? this.s.on : 'own'; }
  get hat() { return this.hats().includes(this.s.hat) ? this.s.hat : 'none'; }
  get look() { return WEAR[this.on]; }
  get warm() { return this.look.warm + (this.hat === 'none' ? 0 : 0.6); }
  put(id) { this.s.on = id; this.done(); }
  /** Next thing from the wardrobe. */
  next() { const L = this.all(), i = L.indexOf(this.on); this.put(L[(i + 1) % L.length]); return this.look.n; }
  nextHat() { const L = this.hats(), i = L.indexOf(this.hat); this.s.hat = L[(i + 1) % L.length]; this.done(); return HATS[this.s.hat].n; }
  nextWho() { this.s.who = WHO[(WHO.indexOf(this.s.who) + 1) % WHO.length]; this.done(); }
  done() { this.ctx.store(); const E = this.ctx.life2?.(); if (E?.save?.flags) { E.save.flags.cwLook = this.on; E.store(); } }
  has(id) { return this.s.own.includes(id); }
  buy(id, cents) { const w = WEAR[id]; if (this.has(id) || !this.ctx.pay(cents, w.n)) return false; this.s.own.push(id); this.ctx.give(w.bag); this.put(id); return true; }
  gift(id) { if (this.has(id)) return; this.s.own.push(id); this.ctx.give(WEAR[id].bag); this.done(); }
  drop(id) { const i = this.s.own.indexOf(id); if (i >= 0) this.s.own.splice(i, 1); this.ctx.take(WEAR[id].bag); this.done(); }
}

// ── What they say to it ──
export const REACT = {
  suit: ['Good evening. Oh. It is still afternoon.', 'Somebody is getting married. Or sued.', 'Chic. Who died?', 'That sits like it was made for you.', 'Are you from the hotel? No? Pity.'],
  coat: ['Now that is a coat.', 'You could sleep outside in that. Please do not.', 'My mother would like you.', 'Is that this year or a good year?'],
  leather: ['Kreuzberg is the other way.', 'My father had that one. Exactly that one.', 'You can hear that jacket.', 'Eighty-one, Oranienstrasse. I would know it anywhere.'],
  parrot: ['Are those parrots?', 'One of them just looked at me.', 'It is Tuesday somewhere in the Caribbean.', 'Brave. In this district. Brave.'],
  track: ['Second place, high jump, 1987?', 'Off to training?', 'Where did you leave the other four?', 'I had that in blue. I was slow in it.'],
  loden: ['Going hunting? The zoo is over there. Do not.', 'My uncle from Bavaria is looking for that coat.', 'Halali.'],
  rain: ['Now it will not rain. Thank you for that.', 'Ahoy.', 'I can see you from Potsdam.'],
  white: ['Do you work here? Where are the shoes?', 'White. With the curry stands here. Courage.'], navy: ['Looks like the North Sea.'],
  cold: ['Child, you will catch your death like that!', 'Is that all you have on?', 'I am freezing just from looking at you.', 'There is a sale in January. You are too early, and so is the frost.'],
  hot: ['A winter coat. In this weather. Are you smuggling something?', 'Take that off before you melt on my pavement.'],
  hat: ['A hat! That one still exists!'],
};

// ── The mirror: a figure of People.js behind the wall, on the other side of the glass, doing what you do ──
const lin = v => Math.max(0.02, Math.pow(v, 2.2));
function dress(f, look) {   // the same shader as in People.js, with our own colours
  const old = f.meshes[0].material, a = f.info.avg || {}, U = { uTopTile: { value: new THREE.Vector4(0.5, 0, 0.5, 0.5) }, uBottomTile: { value: new THREE.Vector4(0, 0.5, 0.5, 0.5) }, uTop: { value: new THREE.Vector4() }, uBottom: { value: new THREE.Vector4() }, uAvg: { value: new THREE.Vector2(lin(a.top ?? 0.4), lin(a.bottom ?? 0.3)) } };
  for (const [k, c] of [['uTop', look.top], ['uBottom', look.legs]]) if (c) { const q = new THREE.Color(c); U[k].value.set(q.r, q.g, q.b, 1); }
  const m = new THREE.MeshStandardMaterial({ name: 'Person', map: old.map, roughness: 0.86, alphaTest: 0.42, side: THREE.DoubleSide }); m.userData.people = true; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.fragmentShader = 'uniform vec4 uTopTile,uBottomTile,uTop,uBottom; uniform vec2 uAvg;\nbool inTile(vec2 p, vec4 t){return p.x>t.x&&p.y>t.y&&p.x<t.x+t.z&&p.y<t.y+t.w;}\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat pl = dot(diffuseColor.rgb, vec3(.2126,.7152,.0722));\nif (uTop.a > .5 && inTile(vMapUv, uTopTile)) diffuseColor.rgb = uTop.rgb * clamp(pl / uAvg.x, .12, 2.2);\nelse if (uBottom.a > .5 && inTile(vMapUv, uBottomTile)) diffuseColor.rgb = uBottom.rgb * clamp(pl / uAvg.y, .12, 2.2);'); }; m.customProgramCacheKey = () => 'cw-person'; for (const x of f.meshes) x.material = m; return m;
}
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
export class Mirror {
  /** The glass is the plane z = `z` in the room, centre x, looking to +z; behind it must be a niche (see niche()). */
  constructor(room, closet, { x, z, w = 1.5, side = 1 }) { Object.assign(this, { room, closet, x, z, w, side }); this.g = new THREE.Group(); room.group.add(this.g); this.f = null; this.key = ''; this.v = 0; this.p = new THREE.Vector3(); this.q = new THREE.Vector3(); }
  /** Glass, frame and the space behind it, seen from the room. */
  static niche(k, g, x, z0, w, { h = 2.25, floor = '#8a7a66', wall = '#cfc8ba', frame = '#5a3c24', deep = 4 } = {}) { const W = k.c(wall, 0.92), F = k.c(frame, 0.45), z = z0 - 0.12; k.box(k.c(floor, 0.8), w + 3, 0.06, deep, x, -0.03, z - deep / 2 - 0.02, g); k.box(W, w + 3, 3.2, 0.06, x, 1.6, z - deep, g); for (const s of [-1, 1]) { k.box(W, 0.06, 3.2, deep, x + s * (w / 2 + 1.5), 1.6, z - deep / 2, g); k.box(F, 0.09, h + 0.1, 0.09, x + s * (w / 2 + 0.03), h / 2 + 0.05, z0 + 0.03, g); } k.box(k.c('#e9e4d8', 0.9), w + 3, 0.06, deep, x, 3.2, z - deep / 2, g); k.box(F, w + 0.2, 0.1, 0.1, x, h + 0.08, z0 + 0.03, g); k.box(F, w + 0.2, 0.06, 0.1, x, 0.03, z0 + 0.03, g); const p = k.mesh(new THREE.PlaneGeometry(w, h), k.mat({ color: '#cfe0e6', transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.4, depthWrite: false }), x, h / 2 + 0.05, z0 + 0.01, g); p.userData.keep = true; }
  make() { const c = this.closet, key = `${c.on}|${c.hat}|${c.s.who}`; if (this.f && this.key === key) return; const f = People.spawn({ kind: c.s.who, seed: 5, plain: true }); if (!f) return; this.drop(); this.key = key; this.f = f; this.g.add(f.root); this.m = dress(f, c.look); f.pockets = false; this.x0 = extras(this.room.kit, c.look, c.hat); f.root.add(this.x0); }
  update(dt, eye) {
    this.make(); const f = this.f; if (!f) return; const d = eye.z - this.z, show = d > 0 && d < 7 && Math.abs(eye.x - this.x) < 5; f.root.visible = show; if (!show) return; const pl = this.room.ctx?.game?.player, yaw = pl?.yaw || 0, v = Math.hypot(eye.x - (this.lx ?? eye.x), eye.z - (this.lz ?? eye.z)) / Math.max(dt, 0.001); this.lx = eye.x; this.lz = eye.z; this.v += (Math.min(2, v) - this.v) * Math.min(1, dt * 6);
    f.root.position.set(Math.max(this.x - this.w / 2 - 1, Math.min(this.x + this.w / 2 + 1, eye.x)), 0, this.z - Math.min(3.5, Math.max(0.45, d))); f.root.rotation.y = -yaw; f.update(dt, { speed: this.v > 0.15 ? this.v : 0, lod: 1, look: 0 });
    f.root.updateMatrixWorld(true); const at = (n, o, dy, dz = 0) => { f.root.worldToLocal(this.p.setFromMatrixPosition(f.bones[n].matrixWorld)); o.position.set(this.p.x, this.p.y + dy, this.p.z + dz); }; const [b, n, h] = this.x0.children; at('pelvis', b, 0.03, 0.01); at('neck_01', n, 0.02, 0.015); at('head', h, 0.06, 0.02);
  }
  drop() { if (!this.f) return; this.x0.removeFromParent(); this.f.release(); this.m.dispose(); this.f = null; }
}
