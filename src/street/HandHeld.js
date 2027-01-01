// Berlin Life — HandHeld (23 Dec 2026, roadmap 8b): what you hold and what it does. ItemWheel.js decides what you take.
//   eat, drink   out of the bag, two bites; a quicker step for a while, and an empty bottle is Pfand
//   umbrella     over your head: the rain stays off your eyes and drums on the cloth
//   torch        a beam where you look (state/Torch.js), above and below ground
//   ticket       in your hand with the minutes that are left; inspectors in the tram take a look
//   papers       licence, registration, Abo, visiting card (Papers.js). The button turns to the next one; with the visiting card in front of somebody you give it away
//   camera       a real picture of what you see, to keep on your own device; at a sight it earns the stamp as well
//   guard        what you defend yourself with (fists, spray, bat, baton, blank gun). The yellow button does it, life/Guard.js decides what follows
//   spray        your own tag on a wall, low on the wall, not at a shop with a name. It stays (save section `sprays`); people who see it think less of you
// The things stand in the game world just in front of the eyes (group with userData.outside: the open city draws it too), so light, fog and hills are right.
import { PostFX } from '../state/PostFX.js';
import * as THREE from 'three';
import { Kit, goods, GOODS } from './RoomKit.js';
import { paint } from './GraffitiArt.js';
import { held } from '../state/Held.js';
import { TORCH } from '../state/Torch.js';
import { season } from '../state/Season.js';
import { clock } from '../state/Clock.js';
import { readSection, writeSection } from '../state/Store.js';
import { noise } from './noise.js';
import { self } from '../state/Self.js';
import { papers } from './Papers.js';
import { sleep } from '../state/Sleep.js';
import { high } from '../state/High.js';
import { view as highView } from './HighView.js';
import { DRINK, DRUGS, bagId, kindOf } from '../data/drugs.js';

const set = (s, v) => Object.fromEntries(s.split(' ').map(id => [id, v]));
/** What you can do with a thing from the bag. Only what is in here fits in the wheel. */
export const USE = {
  ...set('chips broetchen banane kaese brezel croissant franzbroetchen kuchen doener duerum currywurst pommes pralinen obst bratwurst mandeln goezleme mais koefte oliven baklava brot fisch fischbroetchen kimchi bunnem phobo momos empanada pulled stadionwurst spaetzle tiramisu drachenfrucht sauerteig cw_torte cw_lachs cw_auster wd_brisket wd_fisch wd_schnitzel wd_oliven wd_kaese wd_brot bergkaese', 'eat'),
  ...set('mate wasser cola kaffee cappuccino flatwhite filterkaffee caphesua ayran limo sterni bier radler becherbier hallenbier gluehwein caipi wd_wein pfeffi korn longdrink sekt', 'drink'), ...Object.fromEntries(Object.keys(DRUGS).map(k => [bagId(k), 'take'])),
  schirm: 'umbrella', cw_schirm: 'umbrella', taschenlampe: 'torch', jacket: 'wear', shirt: 'wear', cap: 'hat', cw_hat: 'hat', schal: 'hat', spray: 'spray', ticket: 'ticket', camera: 'camera', papers: 'papers', ...set('fists tierspray schlaeger stock knall', 'guard'),
};
const AWAKE = set('mate cola kaffee cappuccino flatwhite filterkaffee caphesua', 1), BOTTLE = set('mate wasser cola limo sterni', 1), SPRAYS = 6, TAGS = 5, KEEP = 60, FRESH = /^(banane|obst|fisch|brot|wasser|oliven|gemuese|cw_lachs|wd_fisch|momos|kimchi|drachenfrucht)$/;
/** What hangs in the wardrobe of city_west/wear.js as a jacket and as a shirt, and how it is called. */
const CLOTHES = { jacket: { rain: 'Yellow raincoat', coat: 'Winter coat', leather: 'Leather jacket', track: 'Tracksuit top', loden: 'Loden coat', suit: 'The suit' }, shirt: { white: 'White shirt', navy: 'Navy jumper', parrot: 'Parrots' } };
const S = () => globalThis.BerlinStreet, W = () => globalThis.BerlinWalk3D, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class HandHeld {
  constructor(game) {
    this.game = game; this.player = game.player; this.root = new THREE.Group(); this.root.name = 'HandHeld'; this.root.userData.outside = true; game.scene.add(this.root); this.kit = new Kit(this.root); this.models = new Map(); this.now = null; this.bite = null; this.t = 0; this.live = new Map(); this.art = new Map(); this.walls = null;
    const s = readSection('sprays'); this.sprays = Array.isArray(s?.list) ? s.list : []; this.left = s?.left ?? SPRAYS; this.player.onView = dt => { try { this.view(dt); } catch (e) { if (!this.broken) console.error('[Hand]', e); this.broken = true; this.root.visible = false; } };
  }
  say(t) { this.game.ui?.notify?.(t); }
  get ticket() { const t = this.game.metroEconomy?.ticket; if (!t) return null; if (t.abo) return { text: 'BVG-Abo', rest: 'valid everywhere' }; const n = t.type === 'AB' ? t.remainingMinutes ?? 0 : t.remainingStops ?? 0; return n > 0.05 ? { text: t.type === 'AB' ? 'Berlin AB' : 'Kurzstrecke', rest: t.type === 'AB' ? `${Math.ceil(n)} min left` : `${n} stop${n === 1 ? '' : 's'} left` } : null; }
  // ── Taking and putting away ──
  /** From the wheel. id = thing in the bag, 'ticket' or 'camera'. */
  use(id) {
    const what = USE[id]; if (!what) return; if (W()?.wheel?.()) return this.say('Hands on the wheel · park first'); if (what === 'eat' || what === 'drink' || what === 'take') return this.consume(id, what); if (what === 'wear' || what === 'hat') return this.dress(id, what); if (held.id === what && (what !== 'guard' || held.what === id)) return this.away();
    if (W()?.busy?.()) return this.say('You need your hands free for that'); if (what === 'ticket' && !this.ticket) return this.say('No valid ticket · buy one at a machine or on the tram'); if (what === 'papers' && !papers().length) return this.say('🪪 No papers yet. Somebody would have to ask you who you are first');
    this.away(); if (this.bite) { this.bite.g.visible = false; this.bite = null; } held.id = what; held.what = what === 'guard' ? id : null; this.id = id; this.now = this.model(what === 'umbrella' ? 'open' : id); this.now.visible = true; this.rise = 0; noise(0.09, what === 'umbrella' ? 500 : 1800, 0.05);
    if (what === 'camera') { this.finder(true); this.say('📷 Tap the button for a picture'); } else if (what === 'spray') this.say('🎨 Stand in front of a wall and tap the button'); else if (what === 'umbrella' && season.rain < 0.05 && season.snowing < 0.05) this.say('☂️ It is not even raining');
    if (what === 'ticket') this.show(); if (what === 'papers') { this.sheet = 0; this.leaf(); }
  }
  away() { if (this.now) this.now.visible = false; this.now = null; this.finder(false); held.id = held.what = null; held.dry = false; TORCH.x = 0; }
  /** A short tap on the button while you hold something: → true when that did something. */
  act() { if (held.id === 'papers') return this.turn(); if (held.id === 'camera') { this.shoot(); return true; } if (held.id === 'spray') { this.spray(); return true; } if (held.id) { this.away(); return true; } return false; }
  /** Something else on: strangers and the police remember a coat, not a face (Memory.js). Again = the next one, or off. */
  dress(id, what) {
    const D = readSection('districts') || {}, c = (D.city_west ||= {}); c.own ||= []; c.on ||= 'own'; c.hat ||= 'none'; let name; if (what === 'hat') { c.hat = c.hat === id ? 'none' : id; name = c.hat === 'none' ? 'Nothing on your head' : `${S()?.nameOf(id)[0]} on`; }
    else { const K = CLOTHES[id], L = c.own.filter(q => K[q]), all = ['own', ...L, ...((S()?.has(id) || 0) > L.length ? [id] : [])], i = all.indexOf(c.on); c.on = all[(i < 0 ? 1 : i + 1) % all.length] || 'own'; name = c.on === 'own' ? 'Back in your own clothes' : `${K[c.on] || (id === 'jacket' ? 'The other jacket' : 'The other shirt')} on`; }
    writeSection('districts', D); const E = globalThis.BerlinStreetLife; if (E?.save?.flags) { E.flag('cwLook', c.on); } noise(0.25, 1400, 0.04, 0.5); this.say(`🧥 ${name}`);
  }
  consume(id, what) {
    if (this.bite) return; if (what === 'take' && (globalThis.BerlinStreetLife?.talk || W()?.law?.()?.case)) return this.say('Not now. Somebody is looking at your hands'); if (!S()?.take(id)) return this.say('Nothing left of that'); const name = S().nameOf(id)[0]; this.back = held.id && this.id; this.away(); const g = this.model(id, what); g.visible = true; g.scale.setScalar(g.userData.s * 0.78); this.bite = { g, t: 0, what, n: 0 };
    const empty = BOTTLE[id] ? 1 : 0; if (AWAKE[id]) { held.boost(1.18, 180); sleep.coffee(); } else if (what === 'eat') held.boost(1.1, 240); const drink = DRINK.pm[id]; if (what === 'take') { high.take(kindOf(id)); return; } if (drink) high.drink(id);
    self.feel('mood', drink ? 3 : 2); self.feel('health', FRESH.test(id) ? 2 : drink ? -2 : what === 'eat' ? 0.5 : 0);
    this.say(AWAKE[id] ? `${name} · wide awake, a quicker step for three minutes` : what === 'eat' ? `${name} · that gives you legs for four minutes` : `Prost · ${name}`); if (empty) setTimeout(() => S()?.addPfand(1), 2600);
  }
  // ── Models ──
  model(id, what) {
    let g = this.models.get(id); if (g) return g; const k = this.kit;
    if (id === 'open') g = this.umbrella(); else if (id === 'ticket') g = this.paper(); else if (id === 'papers') g = this.wallet(); else if (id === 'camera' || id === 'fists') g = new THREE.Group(); else if (what === 'take') g = goods(k, 'pocket'); else { g = goods(k, GOODS[id] ? id : what === 'drink' ? 'kaffee' : 'broetchen'); }
    g.userData.s = g.scale.x; g.traverse(o => { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; }); this.root.add(g); this.models.set(id, g); return g;
  }
  /** Open umbrella: eight ribs, seen from below. Origin = the hand. */
  umbrella() {
    const k = this.kit, g = new THREE.Group(), b = new THREE.Group(), P = [], I = [], N = 8, R = 0.62, rows = 5, y = r => 0.72 - 0.19 * (r / R) ** 2; for (let j = 0; j <= rows; j++) for (let i = 0; i <= N * 4; i++) { const a = i / (N * 4) * Math.PI * 2, f = Math.abs(((i / 4) % 1) - 0.5) * 2, r = R * j / rows * (1 - (1 - f) * 0.07 * j / rows); P.push(Math.cos(a) * r, y(r) + (1 - f) * 0.012 * j, Math.sin(a) * r); }
    const n = N * 4 + 1; for (let j = 0; j < rows; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); k.mesh(q, k.mat({ color: '#23282f', roughness: 0.95, side: THREE.DoubleSide }), 0, 0, 0, g);
    const steel = k.c('#b4b9bd', 0.35, 0.8); k.mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.78, 8), steel, 0, 0.38, 0, b); k.mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.11, 12), k.c('#6a4327', 0.6), 0, 0.0, 0, b);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, u = new THREE.Vector3(Math.cos(a) * R * 0.5, y(R * 0.5) - 0.012, Math.sin(a) * R * 0.5), v = new THREE.Vector3(0, 0.44, 0), e = new THREE.Vector3(Math.cos(a) * R, y(R) - 0.006, Math.sin(a) * R); for (const [s, t] of [[v, u], [u, e]]) { const o = k.mesh(new THREE.CylinderGeometry(0.0028, 0.0028, s.distanceTo(t), 5), steel, 0, 0, 0, b); o.position.copy(s).lerp(t, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t.clone().sub(s).normalize()); } }
    k.bake(b); g.add(b); return g;
  }
  paper() { const k = this.kit, g = new THREE.Group(), c = this.pc = document.createElement('canvas'); c.width = 256; c.height = 400; this.pt = new THREE.CanvasTexture(c); this.pt.colorSpace = THREE.SRGBColorSpace; k.mesh(new THREE.PlaneGeometry(0.075, 0.117), k.mat({ map: this.pt, roughness: 0.8, side: THREE.DoubleSide }), 0, 0.08, 0, g); return g; }
  print() {
    const t = this.ticket, key = t ? t.text + t.rest : ''; if (key === this.pk) return; this.pk = key; const x = this.pc.getContext('2d'); x.fillStyle = '#f7f4ea'; x.fillRect(0, 0, 256, 400); x.fillStyle = '#f0c419'; x.fillRect(0, 0, 256, 62); x.fillStyle = '#17191c'; x.textAlign = 'center'; x.font = '900 34px Arial'; x.fillText('FAHRSCHEIN', 128, 43, 236); x.font = '800 40px Arial'; x.fillText(t?.text || 'abgelaufen', 128, 128, 236); x.font = '600 28px Arial'; x.fillText(t?.rest || '—', 128, 176, 236); x.strokeStyle = '#c8321f'; x.lineWidth = 4; x.save(); x.translate(128, 262); x.rotate(-0.12); x.strokeRect(-92, -30, 184, 60); x.fillStyle = '#c8321f'; x.font = '800 25px monospace'; x.fillText('ENTWERTET', 0, 9); x.restore(); x.fillStyle = '#17191c'; for (let i = 0; i < 46; i++) x.fillRect(18 + i * 4.8, 330, 1 + (i * 7) % 4, 48); this.pt.needsUpdate = true;
  }
  // ── Papers ──
  wallet() { const k = this.kit, g = new THREE.Group(), c = (this.wc = document.createElement('canvas')); c.width = 460; c.height = 290; this.wt = new THREE.CanvasTexture(c); this.wt.colorSpace = THREE.SRGBColorSpace; this.wt.anisotropy = 4; k.mesh(new THREE.PlaneGeometry(0.125, 0.0788), k.mat({ map: this.wt, roughness: 0.6, side: THREE.DoubleSide }), 0, 0.06, 0, g); return g; }
  leaf() { const L = papers(), p = L[this.sheet % L.length]; if (!p) return this.away(); const x = this.wc.getContext('2d'); x.save(); x.textAlign = 'left'; p.draw(x, 460, 290); x.restore(); this.wt.needsUpdate = true; this.shown = p.id; this.say(`🪪 ${p.name}${p.id === 'card' ? ' · hold it out to somebody and tap' : ''}`); }
  turn() { if (this.shown === 'card' && this.hand()) return true; const n = papers().length; if (++this.sheet >= n) { this.sheet = 0; this.away(); return true; } this.leaf(); return true; }
  /** Your card for whoever stands in front of you: once for everybody with a name, three a day for strangers. */
  hand() {
    const E = globalThis.BerlinStreetLife, at = W()?.at?.(); if (!E || !at || W().inside() || E.talk) return false; const yaw = this.player.yaw; let b = null, bd = 3; const near = (w, o) => { const dx = w.pos.x - at[0], dz = w.pos.z - at[1], d = Math.hypot(dx, dz); if (w.fig && d < bd && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (d || 1) > 0.6) { bd = d; b = { w, o }; } }; for (const o of E.live.values()) for (const w of o.cast) near(w, o); for (const q of W().life()?.people || []) near(q.w, null); if (!b) return false; const reg = b.o?.reg, k = reg ? `card:${reg.id}` : ''; b.w.face = Math.atan2(at[0] - b.w.pos.x, at[1] - b.w.pos.z);
    if (reg) { if (self.f[k]) { E.shout(b.w, 'I have one already. It is on my fridge.'); return true; } self.flag(k); E.person(reg.id).bond++; E.shout(b.w, ['With a card! I feel like a bank.', 'Nice paper. I will show it to everybody.', 'And what do I do with that? … I will keep it.'][reg.id.length % 3]); self.train('talk', 3); return true; }
    const [d, n] = self.f.given || [0, 0], c = d === clock.livedDay ? n : 0; if (c >= 3) { this.say('🪪 That was the last one for today'); return true; } self.flag('given', [clock.livedDay, c + 1]); if (!self.f.cardDay && c === 0) self.flag('cardDay', clock.livedDay); self.train('talk', 3); E.shout(b.w, ['Thank you. I collect these.', 'Is this a parking ticket?', 'I will write to you. No. But I will think about it.', 'Oh. I have none. Take a chewing gum.'][(clock.livedDay + c) % 4]); return true;
  }
  /** The inspectors in the tram are waiting for exactly this. */
  show() { this.pk = null; this.print(); const L = globalThis.BerlinStreetLife; if (L?.bubble?.on && L.bubble.answers?.[0] === 'Show your ticket') setTimeout(() => L.bubble.on && L.choose(0), 700); }
  // ── Every frame, with the camera in place ──
  view(dt) {
    const p = this.player, c = this.game.camera, outside = p.__walk3d && !p.__walkInside, busy = p.__walk3d && !!W()?.busy?.(); this.t += dt; highView(dt, this.game, busy);
    { const j = (performance.now() - held.jolt) / 420; if (held.jolt && j < 1) { const q = Math.sin(j * Math.PI) * (1 - j); c.rotation.z += q * 0.16; c.rotation.x -= q * 0.1; } } if (p.__walk3d) this.tags(dt); else if (this.live.size) for (const [, m] of this.live) m.visible = false; if (busy && held.id) this.away(); this.root.visible = !!(this.now || this.bite); held.dry = held.id === 'umbrella' && outside; TORCH.x = held.id === 'torch' ? 15 : 0; if (!this.root.visible) return;
    this.root.position.copy(c.position); this.root.rotation.set(0, p.yaw, 0); const f = this.player.input, walk = Math.min(1, Math.hypot(f.moveX, f.moveY)), bob = Math.sin(this.t * 8.5) * 0.006 * walk, w = clamp(c.aspect, 0.5, 1.6), put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { const s = Math.sin(p.pitch), q = Math.cos(p.pitch); g.position.set(x, y * q - z * s, z * q + y * s); g.rotation.set(p.pitch + rx, ry, rz, 'YXZ'); };
    if (this.bite) { const b = this.bite, k = (b.t += dt) / 1.9, up = Math.sin(clamp(k * 1.25, 0, 1) * Math.PI * 0.5), nib = Math.sin(clamp((k - 0.35) * 1.8, 0, 1) * Math.PI * 2) ** 2; put(b.g, 0.14 * w * (1 - up * 0.45), -0.46 + up * 0.2 + nib * 0.07, -0.5 + nib * 0.13, b.what === 'drink' ? nib * 0.9 : 0.3, 0.4); const bites = k > 0.75 ? 2 : k > 0.48 ? 1 : 0; if (bites > b.n) { b.n = bites; noise(b.what === 'drink' ? 0.16 : 0.07, b.what === 'drink' ? 420 : 1500, 0.07, 2); if (b.what === 'eat') b.g.scale.setScalar(b.g.userData.s * (0.78 - bites * 0.17)); } if (k >= 1) { b.g.visible = false; this.bite = null; if (this.back && !held.id) { const id = this.back; this.back = null; this.use(id); } } return; }
    const g = this.now; if (!g) return; this.rise = Math.min(1, (this.rise || 0) + dt * 4); const lift = (1 - this.rise) ** 2 * -0.3; g.visible = held.id !== 'umbrella' || outside;
    if (held.id === 'umbrella') { g.position.set(0.2, -0.32 + lift + bob, -0.33); g.rotation.set(-0.1, 0, 0.1); }   // stays upright when you look up or down
    else if (held.id === 'torch') put(g, 0.17 * w, -0.2 + lift + bob, -0.42, -Math.PI / 2 + 0.06, 0, -0.1); else if (held.id === 'ticket') { put(g, 0.09 * w, -0.2 + lift + bob, -0.36, -0.12, -0.18); if ((this.pn = (this.pn || 0) + dt) > 1) { this.pn = 0; this.print(); } }
    else if (held.id === 'guard') { const k = Math.max(0, 1 - (performance.now() - held.strike) / 380), sw = Math.sin(k * Math.PI), far = held.what === 'tierspray' || held.what === 'knall'; put(g, (far ? 0.13 : 0.24) * w - sw * (far ? 0 : 0.3), -0.27 + lift + bob + (far ? 0.05 : sw * 0.14), -0.5 - (far ? 0 : sw * 0.16), far ? -0.02 + (held.what === 'knall' ? sw * 0.5 : 0) : 0.35 - sw * 1.25, far ? 0 : 0.2, far ? 0 : -0.35 + sw * 0.9); }
    else if (held.id === 'papers') put(g, 0.05 * w, -0.17 + lift + bob, -0.3, -0.16, -0.12); else if (held.id === 'spray') { const s = this.hiss > 0 ? Math.sin(this.t * 9) * 0.05 : 0; this.hiss = Math.max(0, (this.hiss || 0) - dt); put(g, 0.17 * w + s, -0.25 + lift + bob + (this.hiss > 0 ? 0.07 : 0), -0.46, 0.05, 1.3); }
  }
  // ── Camera ──
  finder(on) {
    if (!this.vf) { if (!on) return; const st = document.createElement('style'); st.textContent = `#blFinder{position:fixed;inset:max(7vh,env(safe-area-inset-top)) 9vw;z-index:28;pointer-events:none;display:none}#blFinder i{position:absolute;width:34px;height:34px;border:3px solid #fffd;filter:drop-shadow(0 0 2px #000a)}#blFinder i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}#blFinder i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}#blFinder i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}#blFinder i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
#blFlash{position:fixed;inset:0;z-index:29;background:#fff;opacity:0;pointer-events:none}#blPhoto{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom,0px) + 170px);z-index:16019;background:#fbfaf5;padding:7px 7px 6px;border-radius:3px;box-shadow:0 8px 26px #000a;transform:rotate(-3deg);width:min(210px,42vw);font:700 13px var(--hudfont,"Helvetica Neue",Arial,sans-serif);color:#17191c}#blPhoto img{display:block;width:100%;border-radius:1px}#blPhoto div{display:flex;gap:6px;margin-top:6px}#blPhoto button{flex:1;min-height:44px;border:0;border-radius:4px;background:#1b4b9a;color:#fff;font:inherit;cursor:pointer}#blPhoto button+button{background:#dcd8cb;color:#17191c;flex:0 0 44px}`; document.head.append(st); this.vf = document.createElement('div'); this.vf.id = 'blFinder'; this.vf.innerHTML = '<i></i><i></i><i></i><i></i>'; this.fl = document.createElement('div'); this.fl.id = 'blFlash'; document.body.append(this.vf, this.fl); }
    this.vf.style.display = on ? 'block' : 'none';
  }
  shoot() {
    if (this.busyShot) return; this.busyShot = true; setTimeout(() => { this.busyShot = false; }, 700); const { renderer: r, scene, camera } = this.game, src = r.domElement; const c = document.createElement('canvas'), k = Math.min(1, 1600 / Math.max(src.width, src.height)); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
    try { PostFX.photo(() => r.render(scene, camera)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); } catch (e) { console.warn('[Hand] picture', e); return; }   // the picture has to be taken straight after drawing
    noise(0.05, 2600, 0.12, 1.2); setTimeout(() => noise(0.05, 1500, 0.09, 1.2), 90); this.fl.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }); W()?.press?.(/^(📸|📷 Take the picture)/);
    c.toBlob(b => { if (b) this.polaroid(b); }, 'image/jpeg', 0.92);
  }
  polaroid(blob) {
    this.drop?.(); const el = document.createElement('div'), url = URL.createObjectURL(blob), n = `berlin-life-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.jpg`, file = new File([blob], n, { type: 'image/jpeg' }); el.id = 'blPhoto'; el.innerHTML = '<img alt="Your picture"><div><button>Save</button><button aria-label="Throw away">✕</button></div>'; el.querySelector('img').src = url; const [keep, no] = el.querySelectorAll('button'), t = setTimeout(() => this.drop?.(), 9000); this.drop = () => { clearTimeout(t); el.remove(); URL.revokeObjectURL(url); this.drop = null; };
    for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); no.onclick = () => this.drop?.();
    keep.onclick = async () => { clearTimeout(t); try { if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else { const a = document.createElement('a'); a.href = url; a.download = n; a.click(); } } catch (e) { if (e?.name !== 'AbortError') this.say('The picture could not be saved'); } setTimeout(() => this.drop?.(), 400); }; document.body.append(el);
  }
  // ── Spray ──
  spray() {
    if (this.hiss > 0) return; const at = W()?.at?.(), F = W()?.finds?.(); if (!at || !F || W().inside()) return this.say('Not in here. Outside, on a wall'); const yaw = this.player.yaw; let w = null; for (const d of [0, 0.7, 1.4]) { const q = F.wall(at[0] - Math.sin(yaw) * d, at[1] - Math.cos(yaw) * d, 0.78, 1); if (q && Math.cos(yaw - q[2]) > 0.5) { w = q; break; } } if (!w) return this.say('No bare wall in front of you'); if (this.sprays.some(q => Math.hypot(q[0] - w[0], q[1] - w[1]) < 1.5)) return this.say('Somebody was here before. You, in fact');
    const s = [Math.round(w[0] * 100) / 100, Math.round(w[1] * 100) / 100, Math.round(w[2] * 1000) / 1000, Math.floor(Math.abs(w[0] * 7 + w[1] * 13)) % TAGS, clock.dayNumber]; this.sprays.push(s); while (this.sprays.length > KEEP) this.unhang(this.sprays.shift()); this.hiss = 1.3; noise(1.25, 5200, 0.09, 0.5); this.hang(s, true); self.did('tag');
    if (--this.left <= 0) { this.left = SPRAYS; S()?.take(this.id); this.say('🎨 That was the last of the can'); if (!S()?.has(this.id)) setTimeout(() => held.id === 'spray' && this.away(), 1400); } this.store();
    const L = globalThis.BerlinStreetLife, seen = (W().life()?.people || []).some(q => Math.hypot(q.w.pos.x - at[0], q.w.pos.z - at[1]) < 13); if (seen && L?.save) { L.rep(-2); setTimeout(() => this.say('👎 Somebody saw that. „Ick gloob, et hackt!“'), 1500); }
  }
  store() { writeSection('sprays', { list: this.sprays, left: this.left }); }
  tags(dt) {
    if ((this.tt = (this.tt || 0) - dt) > 0) { for (const m of this.live.values()) if (m.userData.in < 1) { m.userData.in = Math.min(1, m.userData.in + dt / 1.2); m.material.opacity = m.userData.in; } return; } this.tt = 0.5; const at = W()?.at?.(), root = W()?.city?.()?.root; if (!at || !root) return; if (this.walls !== root) { this.walls = root; for (const m of this.live.values()) root.add(m); }
    for (const s of this.sprays) { const near = Math.hypot(s[0] - at[0], s[1] - at[1]) < 90, m = this.live.get(s); if (near && !m) this.hang(s); else if (m && !near) this.unhang(s); else if (m) m.visible = true; }
  }
  hang(s, fresh = false) {
    const root = W()?.city?.()?.root; if (!root) return; let a = this.art.get(s[3]); if (!a) { const c = document.createElement('canvas'), k = paint('tag' + s[3], c), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 6; this.art.set(s[3], a = { t, k }); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45 * a.k), new THREE.MeshStandardMaterial({ map: a.t, transparent: true, roughness: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, opacity: fresh ? 0 : 1 })); m.material.userData.outdoor = true; m.name = 'City_MyTag'; m.position.set(s[0] + Math.sin(s[2]) * 0.05, 0.1 + 0.42 + 1.45 * a.k / 2, s[1] + Math.cos(s[2]) * 0.05); m.rotation.y = s[2]; m.renderOrder = 3; m.receiveShadow = true; m.userData.in = fresh ? 0 : 1; root.add(m); this.live.set(s, m);
  }
  unhang(s) { const m = this.live.get(s); if (!m) return; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); this.live.delete(s); }
}
