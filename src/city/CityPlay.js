// Berlin Life — CityPlay (Dec 2026): things to do in the open city. No menu: a cargo bike at the station starts a food run, a flag starts a
// time trial (CityPoints.js), and people wave at you when you drive a car. Courier and taxi work with real places and streets, time trials past
// real stations, and sixty sights to find. Money goes through BerlinStreet (wallet), progress is kept in the save (section `sandbox`).
import { special } from '../state/SpecialDay.js';
import { clock } from '../state/Clock.js';
import { inRing, jam } from '../state/Rush.js';
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { readSection, writeSection } from '../state/Store.js';
import { work, paid } from '../state/Work.js';
import { limit } from '../state/Limit.js';
import { regie } from '../systems/Regie.js';
import { chance, dice, pick, moment } from '../state/Chance.js';
import { SIGHTS } from '../data/discoveries.js';
const RACES = [
  { id: 'kreuzberg', name: 'Under the Hochbahn', way: ['Kottbusser Tor', 'Görlitzer Bahnhof', 'Schlesisches Tor', 'Warschauer Straße'] },
  { id: 'mitte', name: 'Mitte mile', way: ['Alexanderplatz', 'Hackescher Markt', 'Friedrichstraße', 'Brandenburger Tor'] },
  { id: 'kudamm', name: "Ku'damm sprint", way: ['Wittenbergplatz', 'Kurfürstendamm', 'Uhlandstraße'] },
  { id: 'pberg', name: 'Prenzlauer Berg climb', way: ['Rosa-Luxemburg-Platz', 'Senefelderplatz', 'Eberswalder Straße', 'Schönhauser Allee'] },
  { id: 'neukoelln', name: 'Neukölln run', way: ['Hermannplatz', 'Boddinstraße', 'Leinestraße', 'Hermannstraße'] },
  { id: 'wedding', name: 'Wedding straight', way: ['Leopoldplatz', 'Seestraße', 'Rehberge', 'Afrikanische Straße'] },
  { id: 'moabit', name: 'Moabit bend', way: ['Hansaplatz', 'Turmstraße', 'Birkenstraße', 'Westhafen'] },
  { id: 'schoeneberg', name: 'Schöneberg slalom', way: ['Nollendorfplatz', 'Eisenacher Straße', 'Bayerischer Platz', 'Rathaus Schöneberg'] },
  { id: 'tempelhof', name: 'Along the airfield', way: ['Platz der Luftbrücke', 'Paradestraße', 'Tempelhof', 'Alt-Tempelhof'] },
  { id: 'fhain', name: 'The long avenue', way: ['Strausberger Platz', 'Weberwiese', 'Frankfurter Tor', 'Samariterstraße'] },
  { id: 'reinickendorf', name: 'Up in the north', way: ['Franz-Neumann-Platz', 'Residenzstraße', 'Paracelsus-Bad', 'Lindauer Allee'] },
  { id: 'spandau', name: 'Spandau rush', way: ['Rathaus Spandau', 'Altstadt Spandau', 'Zitadelle', 'Haselhorst'] },
  { id: 'steglitz', name: 'Steglitz sprint', way: ['Friedrich-Wilhelm-Platz', 'Walther-Schreiber-Platz', 'Schloßstraße', 'Rathaus Steglitz'] },
  { id: 'dahlem', name: 'Villas and speed bumps', way: ['Podbielskiallee', 'Dahlem-Dorf', 'Freie Universität (Thielplatz)', 'Oskar-Helene-Heim'] },
  { id: 'gropius', name: 'Between the towers', way: ['Britz-Süd', 'Johannisthaler Chaussee', 'Lipschitzallee', 'Wutzkyallee'] },
  { id: 'hellersdorf', name: 'Hellersdorf blocks', way: ['Kienberg (Gärten der Welt)', 'Cottbusser Platz', 'Hellersdorf', 'Louis-Lewin-Straße'] },
  { id: 'lichtenberg', name: 'Lichtenberg line', way: ['Magdalenenstraße', 'Lichtenberg', 'Friedrichsfelde', 'Tierpark'] },
];
const RANK = [[0, 'Newcomer'], [15, 'Kiez regular'], [45, 'Local'], [100, 'Berliner'], [200, 'Original Berliner Schnauze']], euro = c => `€${(c / 100).toFixed(2)}`, mmss = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const CSS = `#cityPlay{position:fixed;left:max(12px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 84px);z-index:28;display:none;align-items:center;gap:9px;max-width:min(330px,calc(100vw - 150px));box-sizing:border-box;background:#14171cee;color:#fff;border-radius:6px;padding:8px 6px 8px 11px;font:700 13px/1.3 system-ui,-apple-system,Arial;box-shadow:0 3px 12px #0006}html.bl-walk3d #cityPlay.on{display:flex}html.bl-map #cityPlay,html.bl-sheet #cityPlay{display:none!important}
#cityPlay span{flex:1;min-width:0}#cityPlay b{display:block;overflow-wrap:break-word}#cityPlay small{color:#c3c9d1;font:600 12px system-ui,-apple-system,Arial;font-variant-numeric:tabular-nums}#cityPlay small.late{color:#ff9d7a}#cityPlay button{flex:none;width:34px;height:34px;border:0;background:none;color:#aab2bc;font-size:15px;cursor:pointer}`;

export class CityPlay {
  /** o: { mine() → your own car or null, city, me() → {x,z}, vehicle() → null|'scooter'|'car', bumps(), go(x,z,name), stop(), notify(text) } */
  constructor(o) {
    Object.assign(this, o); this.job = null; this.save = { points: 0, sights: [], best: {}, courier: 0, taxi: 0, ...(readSection('sandbox') || {}) }; this.found = new Set(this.save.sights);
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const p = this.pill = document.createElement('div'); p.id = 'cityPlay'; p.innerHTML = '<span><b></b><small></small></span><button aria-label="Stop">✕</button>'; p.querySelector('button').onclick = () => this.quit('Stopped'); for (const e of [p]) for (const ev of ['pointerdown', 'touchstart']) e.addEventListener(ev, x => x.stopPropagation(), { passive: true }); document.body.prepend(p);
    const g = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, 0.5, 0), c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.12, 'rgba(255,255,255,.34)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64); const t = new THREE.CanvasTexture(c);
    const m = new THREE.MeshBasicMaterial({ name: 'City_Beacon', map: t, color: '#2f7bff', transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }); m.userData.outdoor = true; this.beam = new THREE.Mesh(g, m); this.beam.visible = false; this.beam.renderOrder = 530; this.city.root.add(this.beam);
  }
  store() { this.save.sights = [...this.found]; writeSection('sandbox', this.save); }
  rank() { let r = RANK[0]; for (const q of RANK) if (this.save.points >= q[0]) r = q; return r; }
  earn(cents, points, text, label, where) { if (cents) globalThis.BerlinStreet?.earn?.(cents, label, { where, src: `play:${where.toLowerCase()}` }); this.score(points, cents ? `${text} · +${euro(cents)}` : text); }
  /** A job from economy.js: what it pays, what it counts, and what the screen says. */
  wage(id, points, text, o) { const a = work.offer(id, o.part), r = work.done(id, { ...o, more: a.pay * (Math.max(o.rush || 1, special.pay) - 1) }); this.score(points, `${text} · ${paid(r)}`); if (r.up) setTimeout(() => this.notify(id === 'food' ? ['', '🥡 They trust you: from now on two orders in one go', '🥡 Three orders in one go. The bag closes just about'][work.offer(id).step] : '⭐ From now on it pays better'), 5200); return r; }
  score(points, text) { const a = this.rank()[1]; this.save.points += points; this.store(); this.notify(text); const b = this.rank()[1]; if (a !== b) setTimeout(() => this.notify(`⭐ New rank: ${b}`), 2600); }
  light(x, z, r = 1.5, colour = '#2f7bff', h = 16) { const b = this.beam; b.visible = x !== null; if (x === null) return; b.position.set(x, 0, z); b.scale.set(r, h, r); b.material.color.set(colour); }
  aim(x, z, name, r, colour) { this.light(x, z, r, colour); this.go(x, z, name); }
  /** Starts of the time trials: [{ r, x, z, best }]. */
  starts() { return (this.first ||= RACES.map(r => { const p = this.place(r.way[0]), e = p && this.city.stations.entries.filter(q => q.place === p)[0]; return p && { r, x: (e?.x ?? p.x), z: (e?.z ?? p.z) }; }).filter(Boolean)).map(q => ({ ...q, best: this.save.best[q.r.id] ? mmss(this.save.best[q.r.id]) : '' })); }
  /** Own cars race in their class (state/Cars.js, klass): a time of its own, and gold is what is good for that car. m/s over the whole way: bronze, silver, gold */
  bar(k) { return ({ E: [4.4, 6.4, 8.2], D: [4.9, 7.1, 9.2], C: [5.4, 7.9, 10.1], B: [5.9, 8.7, 11.2], A: [6.4, 9.4, 12.2], S: [7, 10.1, 13.2], 'S+': [7.5, 10.9, 14.2] })[k] || [2.8, 4, 5]; }
  place(n) { return this.city.stations.places.find(p => p.n === n); }
  quit(text) { const j = this.job; if (!j) return; j.walker?.drop(); this.job = null; j.end instanceof Function && j.end(); this.light(null); this.stop(); this.pill.classList.remove('on'); if (text) this.notify(text); }
  streetOf(t, x, z) { let b = '', bd = 45; for (const e of t.edges || []) if (e.name && e.cls < 8) for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], dx = bx - ax, dz = bz - az, q = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * q, z - az - dz * q); if (d < bd) { bd = d; b = e.name; } } return b; }
  // ── Courier ──
  courier() {
    if (this.job) return; work.times('food', this.save.courier); if (!work.left('food')) return this.notify('🥡 No more orders for you today · the kitchens know you by now'); const me = this.me(), S = this.city.stream, shops = [], doors = []; for (const [t] of this.city.life.lists) { for (const p of t.pois) if (/food|cafe|bakery|super/.test(p.kind)) { const x = p.x + Math.sin(p.yaw) * 1.6, z = p.z + Math.cos(p.yaw) * 1.6, d = Math.hypot(x - me.x, z - me.z); if (d < 460 && S.free(x, z)) shops.push([d, x, z, p.name]); } for (let i = 0; i < t.doors.length; i += 2) doors.push([t.doors[i] + t.cx, t.doors[i + 1] + t.cz, t]); }
    if (!shops.length) return this.notify('No kitchen nearby · try a busier street'); shops.sort((a, b) => a[0] - b[0]); const R = dice(`food:${this.save.courier}`, 'order', moment(120)), s = R.of(shops.slice(0, 8)), far = doors.filter(d => { const l = Math.hypot(d[0] - s[1], d[1] - s[2]); return l > 240 && l < 780; }); let d = null; for (let i = 0; i < 40 && !d && far.length; i++) { const q = R.of(far), [x, z] = S.freeNear(q[0], q[1]); if (Math.hypot(x - q[0], z - q[1]) < 5) { const n = this.streetOf(q[2], x, z); if (n) d = { x, z, name: `${n} ${1 + ((Math.abs(x * 7 + z * 3) | 0) % 96)}` }; } }
    if (!d) return this.notify('No orders here right now'); const l = Math.hypot(d.x - s[1], d.z - s[2]), n = work.offer('food').step, more = []; let all = l; for (let i = 0, p = d; i < 60 && more.length < n; i++) { const q = doors[Math.floor(chance(`food:${this.save.courier}`, i) * doors.length)], [x, z] = S.freeNear(q[0], q[1]), m = Math.hypot(x - p.x, z - p.z); if (m < 110 || m > 420 || Math.hypot(x - q[0], z - q[1]) > 5) continue; const e = this.streetOf(q[2], x, z); if (!e) continue; p = { x, z, len: m, name: `${e} ${1 + ((Math.abs(x * 7 + z * 3) | 0) % 96)}` }; more.push(p); all += m; }   // later on two or three doors in one round
    const part = Math.max(0.8, Math.min(1.25, all / (430 + 260 * n))); this.job = { kind: 'courier', step: 0, shop: s[3], x: s[1], z: s[2], to: d, more, len: l, part, pay: work.offer('food', part).pay, limit: 45 * (1 + more.length) + all * 1.35 / 3.1 }; this.aim(s[1], s[2], s[3], 1.5, '#f0b400'); this.notify(`🥡 ${more.length ? `${more.length + 1} orders` : 'Order'} at ${s[3]} · ${euro(this.job.pay)}`);
  }
  // ── Taxi: somebody waves while you drive. Stop next to them, or drive on. ──
  taxi() {
    work.times('taxi', this.save.taxi); if (!work.left('taxi')) return; const me = this.me(), R = dice(`${Math.round(me.x / 200)},${Math.round(me.z / 200)}`, 'fare', moment(40)), S = this.city.stream, L = []; for (const [t] of this.city.life.lists) for (const e of t.edges || []) if (e.cls < 7 && e.name) { const i = 1 + ((chance(`${e.p[0]}`, 'fare', moment(40)) * (e.p.length - 1)) | 0), a = e.p[i - 1], b = e.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.hypot(b[0] - me.x, b[1] - me.z); if (d < 110 || d > 460) continue; for (let r = 2; r < 16; r++) { const x = b[0] - (b[1] - a[1]) / l * r, z = b[1] + (b[0] - a[0]) / l * r; if (S.nav(x, z) === 2 && S.nav(x + (b[1] - a[1]) / l * 1.2, z - (b[0] - a[0]) / l * 1.2) !== 3 && S.free(x, z)) { L.push({ x, z, name: e.name }); break; } } }
    if (!L.length) return; L.sort((p, q) => p.x - q.x || p.z - q.z); const p = R.of(L), T = [...this.city.stations.places.map(q => ({ name: q.n, x: q.x, z: q.z })), ...SIGHTS].map(q => [Math.hypot(q.x - p.x, q.z - p.z), q]).filter(q => q[0] > 700 && q[0] < 3400), [l, to] = R.of(T);
    const w = new Walker(this.city.root, { x: p.x, y: 0.1, z: p.z, yaw: R() * 6.28, speed: 1.3, seed: 1 + ((R() * 2e9) | 0) }); w.phone = true; this.job = { kind: 'taxi', step: 0, x: p.x, z: p.z, to, len: l, part: Math.max(0.75, Math.min(1.35, (430 + l * 0.3) / 940)), pay: work.offer('taxi', Math.max(0.75, Math.min(1.35, (430 + l * 0.3) / 940))).pay, walker: w, limit: 60 + l * 1.4 / 7 * (inRing(p.x, p.z) ? 1 + 2 * jam(clock.minute, clock.weekday) : 1) }; this.light(p.x, p.z, 1.6, '#f0b400', 9); if (!this.toldTaxi) { this.toldTaxi = true; this.notify(`🚕 Somebody is waving in ${p.name} · stop next to them to earn money`); }
  }
  // ── Time trial ──
  race(r) {
    const P = r.way.map(n => this.place(n)).filter(Boolean).map(p => { const e = this.city.stations.entries.filter(e => e.place === p)[0]; return { name: p.n, x: e?.x ?? p.x, z: e?.z ?? p.z }; }); if (P.length < 2 || this.job) return; let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
    this.job = { kind: 'race', r, P, step: 0, len: l * 1.28 }; this.aim(P[0].x, P[0].z, `Start · ${P[0].name}`, 9, '#36c275'); this.notify(`🏁 ${r.name} · go to the start`);
  }
  // ── Every frame ──
  update(dt, eye) {
    const t = performance.now(), me = this.me(); if (t - (this.st || 0) > 900) { this.st = t; for (const s of SIGHTS) if (!this.found.has(s.name) && Math.hypot(s.x - me.x, s.z - me.z) < s.r) { this.found.add(s.name); const n = this.found.size; this.earn(n % 10 ? 100 : 1500, n % 10 ? 2 : 10, `📸 ${s.name} · sight ${n} of ${SIGHTS.length}`, s.name, 'Sights'); break; } }
    const b = this.beam; if (b.visible) b.material.opacity = 0.75 + Math.sin(t / 260) * 0.2; const j = this.job; if (!j) { if (this.vehicle() !== 'car' || regie.busy('chase')) this.hail = t + 9000; else if (t > (this.hail || 0)) { this.hail = t + 20000; this.taxi(); } return; } if (j.tick) { try { j.tick(t, me, dt); } catch (e) { console.error('[City] job', e); this.quit('Stopped'); } if (this.job === j && t - (this.pt || 0) > 200) { this.pt = t; const [a, s] = this.pill.querySelectorAll('b,small'); [a.textContent, s.textContent] = j.text(); s.className = ''; this.pill.classList.add('on'); } return; }   // a job of somebody else (CityNightRace.js)
    if (j.walker) { j.walker.update(dt, eye, 80); j.walker.face = j.walker.yaw = Math.atan2(me.x - j.x, me.z - j.z); }
    const left = j.end ? (j.end - t) / 1000 : null, d = (x, z) => Math.hypot(x - me.x, z - me.z), v = this.vehicle();
    if (j.kind === 'courier') {
      if (j.step === 0 && d(j.x, j.z) < 4.5) { j.step = 1; j.t0 = t; j.end = t + j.limit * 1000; this.aim(j.to.x, j.to.z, j.to.name, 1.5); this.notify(`Picked up · bring it to ${j.to.name}`); }
      else if (j.step === 1 && d(j.to.x, j.to.z) < 4.5) { if (j.more.length) { j.to = j.more.shift(); this.aim(j.to.x, j.to.z, j.to.name, 1.5); this.notify(`🥡 “Guten Appetit!” · next door: ${j.to.name}`); return; } const good = Math.min(1, Math.max(0, left / j.limit * 1.6)), tip = left > 0 ? work.offer('food').tip * 1.7 * good : 0; this.quit(); this.save.courier++; this.wage('food', 3 + work.offer('food').step, tip ? `🥡 Delivered in time · tip ${euro(Math.round(tip / 10) * 10)}` : '🥡 Delivered', { part: j.part, q: left > 0 ? 0.7 + 0.3 * good : left > -60 ? 0.5 : 0, tip, label: `Food to ${j.to.name}`, where: 'Courier', src: 'play:courier' }); }
    } else if (j.kind === 'taxi') {
      if (j.step === 0 && (v !== 'car' || d(j.x, j.z) > 620)) { this.hail = t + 25000; return this.quit(); } if (v !== 'car') return this.quit('You left the car · ride cancelled'); if (j.step === 0 && d(j.x, j.z) < 9 && this.speed() < 1.2) { j.step = 1; j.walker.drop(); j.walker = null; j.end = t + j.limit * 1000; j.b0 = this.bumps(); this.aim(j.to.x, j.to.z, j.to.name, 5); this.notify(`"${pick(['Hallo', 'Morjen', 'Tach', 'Guten Tag'])}! To ${j.to.name}, please."`); }
      else if (j.step === 1 && d(j.to.x, j.to.z) < (j.to.r || 0) * 0.5 + 24 && this.speed() < 1.2) { const n = this.bumps() - j.b0; j.done = true; j.rough = n; const tip = Math.max(0, Math.round((j.pay * (left > 0 ? 0.24 : 0.1) - n * 90) / 10) * 10); this.quit(); this.save.taxi++; if (j.kutsche) this.wage('kutsche', 4, n > 2 ? '🚕 "That was a rough ride."' : tip ? `🚕 "Danke!" Tip ${euro(tip)}` : '🚕 Arrived', { part: j.part, rush: j.rush, q: Math.max(0.2, (left > 0 ? 0.85 : 0.6) - n * 0.15), tip, label: `Ride to ${j.to.name}`, where: 'Kutsche', src: 'play:kutsche' }); else this.wage('taxi', 4, n > 2 ? '🚕 "That was a rough ride."' : tip ? `🚕 "Danke!" Tip ${euro(tip)}` : '🚕 Arrived', { part: j.part, q: Math.max(0.2, (left > 0 ? 0.85 : 0.6) - n * 0.15), tip, label: `Ride to ${j.to.name}`, where: 'Taxi', src: 'play:taxi' }); }
    } else if (j.kind === 'race') {
      const c = j.P[j.step]; if (d(c.x, c.z) < 11) { j.step++; if (j.step === 1) { j.t0 = t; j.v = v; j.klass = this.mine?.()?.klass || ''; this.notify(j.klass ? `GO! · class ${j.klass}` : 'GO!'); } if (j.step === j.P.length) { const s = (t - j.t0) / 1000, m = j.len / s, K = this.mine?.()?.klass === j.klass ? j.klass : '', B = this.bar(K), key = K ? `${j.r.id}:${K}` : j.r.id, medal = m > B[2] ? ['🥇 Gold', 900] : m > B[1] ? ['🥈 Silver', 500] : m > B[0] ? ['🥉 Bronze', 250] : ['Finished', 80], old = this.save.best[key]; this.quit(); if (!old || s < old) this.save.best[key] = s; if (K) medal[0] += ` in class ${K}`; const money = limit.left(`trial:${j.r.id}`) ? medal[1] : 0; if (money) limit.use(`trial:${j.r.id}`); this.earn(money, old ? 3 : 6, `${medal[0]} · ${mmss(s)}${old && s < old ? ' · new best' : ''}`, `${medal[0]} · ${j.r.name}`, 'Time trial'); return; } const n = j.P[j.step]; this.aim(n.x, n.z, n.name, 9, '#36c275'); }
    }
    if (t - (this.pt || 0) > 250 && this.job && (this.job.kind !== 'taxi' || this.job.step)) { this.pt = t; const [a, s] = this.pill.querySelectorAll('b,small'), late = left !== null && left < 0; a.textContent = j.kind === 'race' ? `🏁 ${j.r.name}` : j.kind === 'taxi' ? `🚕 ${j.step ? j.to.name : 'Pick up the passenger'}` : `🥡 ${j.step ? j.to.name : j.shop}`; s.textContent = j.kind === 'race' ? (j.t0 ? `${mmss((t - j.t0) / 1000)} · ${j.step} of ${j.P.length}` : 'Go to the start') : j.step ? `${late ? 'late' : mmss(left)} · ${euro(j.pay)}${late ? '' : ' + tip'}` : j.kind === 'taxi' ? `Stop next to them · ${euro(j.pay)}` : `Collect the order · ${euro(j.pay)}`; s.className = late ? 'late' : ''; this.pill.classList.add('on'); }
  }
  sleep() { if (this.job) this.quit(); this.beam.visible = false; }
  sights() { return SIGHTS.map(s => ({ name: s.name, x: s.x, z: s.z, done: this.found.has(s.name) })); }
}
