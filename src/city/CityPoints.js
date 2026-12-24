// Berlin Life — CityPoints: everything on the street that you can walk up to, so that no list or menu is needed.
//   people     Miro (Alexanderplatz), Lea (Rosa-Luxemburg-Platz), Deniz (Kottbusser Tor) → a talk (ConversationCoreV4)
//   parcel     Miro's delivery job stands on the pavement next to him; somebody waits for it at the address (DeliveryJobs → game.kurier)
//   home       the front door of your flat                                (HomeBase, Interior 'flat')
//   posters    work and stories of the station, one poster each             (CityEpisodesV1, CityFlowV3 → BerlinStreet.story)
//   courier    a cargo bike at every station: food runs                     (CityPlay.courier)
//   flags      starts of the time trials                                    (CityPlay.race)
//   places     Weltzeituhr, Gendarmenmarkt, Wall … with their own puzzle    (CityClean → BerlinCityDiscovery)
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { Props } from '../state/Props.js';
import { Kit } from '../street/RoomKit.js';
import { readSection } from '../state/Store.js';

const MAIN = { Alexanderplatz: 'U2', 'Kottbusser Tor': 'U8' };   // the entrance where you come up from this line
const NEAR = 150, FAR = 210, WHO = { miro: ['m_hoodie', 61], lea: ['f_sweater', 412], deniz: ['m_parka', 733] }, euro = c => `€${(c / 100).toFixed(2)}`;
export class CityPoints {
  /** o: { city, game, play, goHome(door), cityOf(lat, lon) → [x, z] } */
  constructor(o) { Object.assign(this, o); this.root = new THREE.Group(); this.root.name = 'CityPoints'; o.city.root.add(this.root); this.kit = new Kit(this.root); this.live = new Map(); this.t = 0; }
  /** What should be here now. */
  wanted(x, z) {
    const L = [], { stations } = this.city, G = this.game, J = G.kurier, job = J?.active(), T = globalThis.BerlinTalk, seen = new Set();
    for (const q of stations.entries || []) {
      const n = q.place.n; if (seen.has(n) || Math.hypot(q.x - x, q.z - z) > NEAR) continue; seen.add(n); const e = stations.arrival(q.place, MAIN[n] || q.place.l[0]?.[0]) || q; const at = (id, r, more) => L.push({ id: `${id}@${n}`, e, r, ...more }), who = readSection('story')?.on ? null : T?.people[n];
      if (who) at(who.id, 5, { person: WHO[who.id], text: () => `Talk to ${who.name}`, fn: () => T.open(n), talks: true });
      if (n === 'Alexanderplatz' && !job) at('parcel', 6.5, { build: g => Props.scatter(g, 'carton', [[0, 0, 0, 0.2, 1.1], [0.02, 0.36, 0, -0.15, 0.85], [0.55, 0, 0.12, 0.9, 0.9]]), text: () => { const q = J?.offer(); return q ? `📦 Parcel to ${q.to} · ${euro(q.basePay)} + tip` : ''; }, fn: () => J.accept() });
      if (job?.to === n) at('address', 9, { person: ['f_office', 88], beam: true, text: () => '📦 Hand over the parcel', fn: () => J.finish() });
      at('courier', 8, { build: g => this.bike(g), text: () => (this.play.job ? '' : '🥡 Courier work · bring food to a front door'), fn: () => this.play.courier() });
      if (n === 'Rosa-Luxemburg-Platz') L.push({ id: 'home', e, door: true, text: () => '🏠 Go home', fn: () => { const o = this.live.get('home'); this.goHome({ x: o.x, z: o.z, yaw: o.yaw }); } });
      if (n === this.near?.()) (globalThis.BerlinStreet?.stories() || []).forEach((a, i) => at(a.id, 7 + i * 2.5, { build: g => this.poster(g, a), text: () => `${a.icon || '💼'} ${a.name}`, fn: () => globalThis.BerlinStreet.story(a.id) }));
    }
    for (const r of this.play.starts()) if (Math.hypot(r.x - x, r.z - z) < NEAR) L.push({ id: 'race:' + r.r.id, x: r.x, z: r.z, build: g => this.flag(g), text: () => (this.play.job ? '' : `🏁 ${r.r.name} → ${r.r.way.at(-1)}${r.best ? ' · best ' + r.best : ''}`), fn: () => this.play.race(r.r) });
    if (this.near?.()) for (const a of globalThis.BerlinCityDiscovery?.playable?.() || []) { const p = globalThis.BerlinCityDiscovery.geoPoint(a), [px, pz] = this.cityOf(p.lat, p.lng); L.push({ id: 'play:' + a.id, x: px, z: pz, bare: true, reach: 24, text: () => `${a.icon || '📍'} ${a.name}`, fn: () => globalThis.BerlinCityDiscovery.perform(a.id) }); }
    return L;
  }
  /** A free piece of pavement near an entrance, not on top of something else. */
  find(e, r0) {
    const S = this.city.stream, ok = (x, z) => { const n = S.nav(x, z); return (n === 2 || n === 6) && S.free(x, z, 0.7); }, clash = (x, z) => { for (const o of this.live.values()) if (Math.hypot(o.x - x, o.z - z) < 2.3) return true; for (const q of this.city.stations.live.keys()) if (Math.hypot(q.x - x, q.z - z) < 3.6 && q !== e) return true; const c = Math.cos(e.dir), s = Math.sin(e.dir), dx = x - e.x, dz = z - e.z, a = dx * c + dz * s, b = -dx * s + dz * c; return a > -3 && a < 8 && Math.abs(b) < e.w / 2 + 1.2; };
    for (let r = r0; r < r0 + 22; r += 1) for (let k = 0; k < 24; k++) { const a = e.dir + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.262, x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r; if (ok(x, z) && !clash(x, z)) return [x, z, Math.atan2(e.x - x, e.z - z)]; } return null;
  }
  /** A bare piece of wall about 30 m from the entrance, no shop in front: [x, z, yaw] flat against the façade. */
  frontDoor(e) {
    const S = this.city.stream, side = n => n === 2 || n === 6, shops = this.city.life.lists.keys ? [...this.city.life.lists.keys()].flatMap(t => t.pois || []) : [], hit = (x, z, ox, oz) => { for (let d = 0; d < 3.4; d += 0.06) if (!S.free(x - ox * d, z - oz * d, 0.1)) return d; return 9; };
    for (const r of [30, 27, 33, 24, 36, 21, 40, 44, 48, 53, 58, 64]) for (let k = 0; k < 40; k++) {
      const q = k / 40 * Math.PI * 2, x = e.x + Math.sin(q) * r, z = e.z + Math.cos(q) * r; if (!side(S.nav(x, z)) || shops.some(p => Math.hypot(p.x - x, p.z - z) < 4.5)) continue;
      for (let i = 0; i < 16; i++) {
        const a = i / 8 * Math.PI, ox = Math.sin(a), oz = Math.cos(a), tx = oz, tz = -ox; if (S.nav(x - ox * 3.6, z - oz * 3.6) !== 3 || !side(S.nav(x + ox * 1.2, z + oz * 1.2))) continue;
        const m = hit(x, z, ox, oz), p = hit(x + tx * 1.1, z + tz * 1.1, ox, oz), n = hit(x - tx * 1.1, z - tz * 1.1, ox, oz); if (m > 3 || p > 3.4 || n > 3.4 || Math.abs(p - n) > 0.9 || Math.abs((p + n) / 2 - m) > 0.12) continue;
        const nx = ox * 2.2 - tx * (n - p), nz = oz * 2.2 - tz * (n - p); return [x - ox * m, z - oz * m, Math.atan2(nx, nz)];
      }
    } return null;
  }
  add(d) {
    let at = d.x !== undefined ? [d.x, d.z, 0] : null; if (d.door && !this.city.stream.loaded(d.e.x, d.e.z, 95)) return; if (at && !d.bare) at = [...this.city.stream.freeNear(at[0], at[1]), 0]; if (!at) at = d.door ? this.frontDoor(d.e) : this.find(d.e, d.r); if (!at) return; const [x, z, yaw] = at, g = new THREE.Group(), o = { d, g, x, z, yaw };
    g.position.set(x, 0.1, z); g.rotation.y = yaw; if (d.door) this.door(g); d.build?.(g); if (d.beam) this.beam(g); if (d.person) o.who = new Walker(this.root, { x, y: 0.1, z, yaw, kind: d.person[0], seed: d.person[1] }); this.root.add(g); this.live.set(d.id, o);
  }
  drop(id) { const o = this.live.get(id); if (!o) return; o.who?.drop(); o.g.removeFromParent(); this.live.delete(id); }
  update(dt, eye, x, z) {
    this.t += dt; if (this.t > 0.6) { this.t = 0; const S = this.city.stream, W = new Map(this.wanted(x, z).map(d => [d.id, d])); for (const [id, o] of this.live) { const d = W.get(id); if (d) o.d = d; else if (!/^(home|race)/.test(id) || Math.hypot(o.x - x, o.z - z) > FAR) this.drop(id); } let n = 0; for (const [id, d] of W) if (!this.live.has(id) && n < 2 && S.loaded(d.e?.x ?? d.x, d.e?.z ?? d.z, 30)) { n++; this.add(d); } }
    for (const o of this.live.values()) { if (o.who) { const d = Math.hypot(o.x - x, o.z - z); o.who.face = d < 4 ? Math.atan2(x - o.x, z - o.z) : o.yaw; o.who.phone = d > 6; o.who.talk = d < 3 && !!o.d.talks && !!globalThis.BerlinTalk?.isOpen(); o.who.update(dt, eye, 90); if (o.g.userData.beam) { o.g.userData.beam.opacity = Math.max(0, Math.min(0.6, (d - 4) / 14)); o.g.userData.beam.visible = d > 4; } } }
  }
  /** The thing you are standing at. */
  at(x, z) { let b = null, bd = 9; for (const o of this.live.values()) { const d = Math.hypot(o.x - x, o.z - z), r = o.d.reach || 2.5; if (d > r) continue; const q = o.d.bare ? 5 + d / 10 : d; if (q < bd) { const text = o.d.text(); if (text) { bd = q; b = { text, fn: o.d.fn, bare: o.d.bare }; } } } return b; }
  homeDoor() { return this.live.get('home') || null; }
  sleep() { for (const id of [...this.live.keys()]) this.drop(id); }
  // ── Looks ──
  bike(g) { const k = this.kit, b = new THREE.Group(); Props.scatter(g, 'bike', [[0, 0, 0, 0]]); k.box(k.c('#12b5a6', 0.6), 0.44, 0.44, 0.44, 0, 0.98, -0.62, b); k.box(k.c('#0d8f84', 0.6), 0.46, 0.03, 0.46, 0, 1.2, -0.62, b); k.bake(b); g.add(b); const t = (this.boxTex ||= k.tex(256, 256, (x, w) => { x.fillStyle = '#12b5a6'; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 58px Arial'; x.fillText('KIEZ', w / 2, 118); x.fillText('KURIER', w / 2, 182, 226); })); for (const s of [-1, 1]) k.panel(0.42, 0.42, t, s * 0.225, 0.98, -0.62, s * Math.PI / 2, g); }
  poster(g, a) {
    const k = this.kit, b = new THREE.Group(), m = k.c('#2b3036', 0.5, 0.4); for (const s of [-1, 1]) k.box(m, 0.05, 2.0, 0.05, s * 0.52, 1.0, 0, b); k.box(m, 1.09, 1.42, 0.05, 0, 1.28, 0, b); k.bake(b); g.add(b);
    const t = k.tex(512, 680, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c419'; x.fillRect(0, 0, w, 210); x.fillStyle = '#17191c'; x.textAlign = 'center'; x.font = '120px system-ui'; x.fillText(a.icon || '💼', w / 2, 150); x.textAlign = 'left'; const wrap = (s, y, f, lh) => { x.font = f; let q = ''; for (const o of s.split(' ')) { if (x.measureText(q + o).width > w - 70) { x.fillText(q, 35, y); y += lh; q = ''; } q += o + ' '; } x.fillText(q, 35, y); return y + lh; }; const y = wrap(a.name, 285, '800 62px Arial', 66); x.fillStyle = '#4b5158'; wrap(a.detail || '', y + 12, '500 36px Arial', 46); }); for (const s of [0, Math.PI]) k.panel(0.98, 1.3, t, 0, 1.28, s ? -0.03 : 0.03, s, g);
  }
  flag(g) { const k = this.kit, b = new THREE.Group(); for (const s of [-1, 1]) k.box(k.c('#e8eaec', 0.4, 0.5), 0.06, 2.9, 0.06, s * 1.6, 1.45, 0, b); k.bake(b); g.add(b); const t = (this.flagTex ||= k.tex(512, 96, (x, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i + j) % 2 ? '#15171a' : '#fafafa'; x.fillRect(i * 16, j * 16, 16, 16); } x.fillStyle = '#fafafa'; x.fillRect(166, 14, 180, 68); x.fillStyle = '#15171a'; x.textAlign = 'center'; x.font = '900 56px Arial'; x.fillText('START', w / 2, 68); })); for (const s of [0, Math.PI]) k.panel(3.2, 0.6, t, 0, 2.6, s ? -0.01 : 0.01, s, g); }
  door(g) { const k = this.kit, b = new THREE.Group(), w = k.c('#4a2c1c', 0.5), l = k.c('#6b3f28', 0.45); k.box(k.c('#d8cfbd', 0.8), 1.7, 2.75, 0.12, 0, 1.37, 0.06, b); k.box(w, 1.34, 2.5, 0.1, 0, 1.25, 0.1, b); for (const s of [-1, 1]) { k.box(l, 0.56, 1.2, 0.05, s * 0.32, 0.78, 0.15, b); k.box(k.mat({ color: '#ffd892' }, true), 0.42, 0.72, 0.03, s * 0.32, 1.86, 0.155, b); } k.box(k.c('#c9a24b', 0.3, 0.9), 0.03, 0.18, 0.05, 0.06, 1.1, 0.19, b); k.bake(b); g.add(b); const t = k.tex(256, 128, (x, q, h) => { x.fillStyle = '#1b4b9a'; x.fillRect(0, 0, q, h); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(6, 6, q - 12, h - 12); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 82px Arial'; x.fillText('14', q / 2, 94); }); k.panel(0.44, 0.22, t, 0, 2.95, 0.08, 0, g, true); }
  beam(g) { const k = this.kit, t = (this.ray ||= k.tex(4, 64, x => { const q = x.createLinearGradient(0, 64, 0, 0); q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); })), m = k.mat({ map: t, color: '#f0b400', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.6 }, true); g.userData.beam = m; k.mesh(new THREE.CylinderGeometry(0.9, 0.9, 14, 24, 1, true).translate(0, 7, 0), m, 0, 0, 0, g).renderOrder = 530; }
}
