// Berlin Life — Encounters: things that happen on the street (22 Dec 2026, roadmap step 3).
//
// One system decides what happens: by kind of place (SPOT), hour, weekday and district (DISTRICTS). New things need content only:
//   src/data/encounters.js   scenes that come and go        src/data/regulars.js   people with a name, a place and a day of their own
//   src/data/rides.js        people on trains, trams and buses (OnTheWay.js)
// There is no menu. You walk up to somebody, the one yellow button starts it, and everything is said and chosen in the 3D world (Bubble.js).
// A scene is an async function: `const a = await c.ask('Text', ['Yes', 'No'])` → 0, 1. Walking away ends it (the promise never comes back).
// Choices have consequences: money, time, your name in the district (rep, kept by src/state/Memory.js), and things that come back on a later day (c.later).
// Save: section `encounters` { rep, seen, flags, queue, people, last }. Console: BerlinStreetLife.status(), .force('busker'), .people().
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { childSize } from '../people/People.js';
import { Props } from '../state/Props.js';
import { Kit } from './RoomKit.js';
import { Bubble, Board } from './Bubble.js';
import { readSection, writeSection } from '../state/Store.js';
import { clock } from '../state/Clock.js';
import { SCENES as MITTE, QUEUED as QUEUED1 } from '../data/encounters.js';
import { SCENES_BERLIN, QUEUED_BERLIN } from '../data/encountersBerlin.js';
import { SCENES_STRANGE, QUEUED_STRANGE } from '../data/strange.js';
import { REGULARS as REGULARS1 } from '../data/regulars.js';
import { onDistrict, DISTRICT_FACES } from '../districts/index.js';
import { BUILD } from './EncounterKit.js';
import { StreetMusic } from '../systems/StreetMusic.js';
import { QUEUED_RIDES } from '../data/rides.js';
import { QUEUED_LIFE } from '../data/years.js';
import { OnTheWay } from './OnTheWay.js';
import { memory, districtOf, standing } from '../state/Memory.js';
import { regie } from '../systems/Regie.js';
import { self } from '../state/Self.js';
import { chance, dice, pick, moment } from '../state/Chance.js';
import { KNOWN } from '../data/self.js';
export { districtOf };

const SCENES = [...MITTE, ...SCENES_BERLIN, ...SCENES_STRANGE], QUEUED = { ...QUEUED1, ...QUEUED_BERLIN, ...QUEUED_RIDES, ...QUEUED_LIFE, ...QUEUED_STRANGE }, REGULARS = [...REGULARS1], FACES = [...REGULARS1, ...DISTRICT_FACES], TOWN = 'ABCDEFMSPR-', SPOT = { play: /^(swing|slide|seesaw|tower|spring)$/, pitch: /^(goal|hoop)$/, hut: /^hut$/, pier: /^pier$/, market: /^market$/ };
// how much happens by kind of block: the old quarters are never quiet, the forest nearly always
const LIVELY = { A: 1, B: 0.95, C: 0.9, M: 0.8, F: 0.65, E: 0.7, D: 0.65, S: 0.6, P: 0.8, O: 0.7, K: 0.8, G: 0.45, V: 0.4, I: 0.45, Z: 0.5, L: 0.35, W: 0.4, Y: 0.6, R: 0.4 };
/** Luck goes by square of the map (Chance.js): friends who stand near each other get the same scene in the same spot. */
const cell = (x, z, m) => `${Math.round(x / m)},${Math.round(z / m)}`;
const GONE = Symbol('gone'), euro = c => `€${(c / 100).toFixed(2)}`, angle = a => Math.atan2(Math.sin(a), Math.cos(a));

onDistrict(d => { SCENES.push(...(d.scenes || [])); Object.assign(QUEUED, d.queued); REGULARS.push(...(d.regulars || [])); });   // a district brings its own scenes and people when its code arrives
export class Encounters {
  /** o: { city, game, go(x, z, name), stop(), cityOf, place() → name of the station you are near } */
  constructor(o) {
    Object.assign(this, o); this.root = new THREE.Group(); this.root.name = 'Encounters'; o.city.root.add(this.root); this.kit = new Kit(this.root); this.live = new Map(); this.music = new StreetMusic(); this.t = 0; this.walked = 60; this.need = 45; this.quiet = 0;
    const s = readSection('encounters') || {}; this.save = { rep: 0, seen: {}, flags: {}, queue: [], people: {}, ...s }; for (const q of this.save.queue) if (!q.live) { q.live = 1; const n = q.until - q.day; q.day = clock.livedDay + Math.max(0, q.day - clock.dayNumber); q.until = q.day + Math.max(1, n); } memory.start(s, id => { const r = FACES.find(q => q.id === id)?.day?.[0]; return r && districtOf(r[2], r[3])[0]; }); Object.defineProperty(this.save, 'rep', { enumerable: true, get: () => memory.here, set: v => { memory.small(v - memory.here); } }); this.bubble = new Bubble({ parent: this.root, player: o.game.player, camera: o.game.camera }); this.shoutBoard = new Board(this.root); this.shoutT = 0; this.talk = null; this.head = new THREE.Vector3(); this.aboard = new OnTheWay(this);
    addEventListener('pointerdown', e => { this.down = [e.clientX, e.clientY, performance.now()]; }, true); addEventListener('pointerup', e => { const d = this.down; if (!d || !this.bubble.on || e.target?.closest?.('button') || performance.now() - d[2] > 350 || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12) return; const i = this.bubble.hit(e.clientX, e.clientY); if (i >= 0) { this.bubble.sel = i; this.choose(i); } }, true);
  }
  store() { writeSection('encounters', this.save); }
  flag(k, v) { this.save.flags[k] = v; this.store(); }
  /** Something that comes back: `in` lived days from now, for `days`. Lived days (Clock.js): sleeping on and on lets nothing slip by. */
  later({ s, in: i = 0, days = 6, id, ...q }) { const day = clock.livedDay + i; this.save.queue.push({ id: id || `${s}-${day}-${Math.round(performance.now())}`, s, live: 1, day, until: day + days, ...q }); this.store(); }
  get street() { return globalThis.BerlinStreet; }
  say(t) { this.game.ui?.notify?.(t); }
  person(id) { return memory.wire(this.save.people[id] ||= { met: 0, bond: 0, last: 0, n: 0, k: {} }, 'bond', id); }
  /** Your name where you are goes up or down. */
  rep(n, why) { const E = this, a = standing(memory.here); memory.small(n); const b = standing(memory.here); E.store(); if (why) E.say(`${n > 0 ? '👍' : '👎'} ${why}`); if (a !== b) setTimeout(() => E.say(`Your name in ${memory.place}: ${b}`), 2600); }
  // ── Where: a kind of place near (x, z), between r0 and r1 metres, rather ahead of you than behind ──
  spot(kinds, x, z, r0, r1, def = null) {
    const S = this.city.stream, L = this.city.life, yaw = this.game.player.yaw, ok = (a, b, r = 0.75) => { const n = S.nav(a, b); return (n === 2 || n === 6) && S.free(a, b, r); }, d = (a, b) => Math.hypot(a - x, b - z), far = (a, b) => { const q = d(a, b); return q > r0 && q < r1; }, ahead = (a, b) => (clock.shared ? 0 : 0.7) * -Math.cos(angle(Math.atan2(a - x, b - z) - yaw)), clear = (a, b) => { for (const o of this.live.values()) if (Math.hypot(o.x - a, o.z - b) < 14) return false; for (const e of this.city.stations.live.keys()) if (Math.hypot(e.x - a, e.z - b) < 6.5) return false; for (const q of this.points?.()?.live.values() || []) if (Math.hypot(q.x - a, q.z - b) < 5) return false; for (const q of full) if (Math.hypot(q[0] - a, q[2] - b) < 2.7) return false; return true; };
    const day = moment(360), full = []; for (const [t, l] of L.lists) if (t.d < r1 + 10) for (const k of ['cafe', 'parasol', 'planter', 'cabinet', 'dumpster']) for (const q of l[k] || []) if (far(q[0], q[2])) full.push(q);
    const C = [], add = (a, b, w, face) => { if (far(a, b) && ok(a, b) && clear(a, b)) C.push([a, b, w + ahead(a, b) + chance(`${a.toFixed(1)},${b.toFixed(1)}`, 'spot', day) * 0.8, face]); }, wallYaw = (a, b) => { let best = null; for (let k = 0; k < 16; k++) { const q = k * Math.PI / 8; for (let r = 0.8; r < 4; r += 0.4) if (!S.free(a - Math.sin(q) * r, b - Math.cos(q) * r, 0.1)) { if (!best || r < best[0]) best = [r, q]; break; } } return best ? best[1] : Math.atan2(x - a, z - b); };
    for (const kind of kinds) {
      if (kind === 'shop' || /^(cafe|spaeti|bar|food|bakery)$/.test(kind)) { for (const [t] of L.lists) if (t.d < r1) for (const p of t.pois || []) if (kind === 'shop' || p.kind === kind) for (const s of [2.6, -2.6]) add(p.x + Math.sin(p.yaw) * 1.7 + Math.cos(p.yaw) * s, p.z + Math.cos(p.yaw) * 1.7 - Math.sin(p.yaw) * s, 0.6, p.yaw); }
      else if (SPOT[kind]) { for (const [t] of L.lists) if (t.d < r1) for (const q of t.places?.spots || []) if (SPOT[kind].test(q[0])) for (let i = 0, R = dice(`${q[1] + t.cx},${q[2] + t.cz}`, kind, day); i < 6; i++) { const a = R() * 6.28, r = R.from(1.8, 4.5); add(q[1] + t.cx + Math.sin(a) * r, q[2] + t.cz + Math.cos(a) * r, 1.4, null); } if (C.length) break; }
      else if (kind === 'station') { for (const e of this.city.stations.entries || []) if (d(e.x, e.z) < r1 + 20) for (let k = 0, R = dice(`${e.x},${e.z}`, kind, day); k < 6; k++) { const q = R() * 6.28, r = R.from(8, 18); add(e.x + Math.sin(q) * r, e.z + Math.cos(q) * r, 0.5, Math.atan2(e.x - (e.x + Math.sin(q) * r), e.z - (e.z + Math.cos(q) * r))); } }
      else if (/^(stop|bench|stand|litfass)$/.test(kind)) { const n = { stop: ['xbus', 'shelter'], bench: ['bench_city'], stand: ['stand'], litfass: ['xlitfass'] }[kind]; for (const [t, l] of L.lists) if (t.d < r1) for (const k of n) for (const q of l[k] || []) if (far(q[0], q[2])) for (let i = 0, R = dice(`${q[0]},${q[2]}`, kind, day); i < 4; i++) { const a = R() * 6.28; add(q[0] + Math.sin(a) * 1.5, q[2] + Math.cos(a) * 1.5, 0.5, a); } }
      else for (let i = 0, N = 2 * Math.ceil(r1 / 24) + 1, i0 = Math.round(x / 24) - (N >> 1), j0 = Math.round(z / 24) - (N >> 1), R; i < N * N * 3; i++) { const u = (i / 3 | 0) % N + i0, v = (i / 3 / N | 0) + j0; if (i % 3 === 0) R = dice(`${u},${v}`, kind, day); const px = (u + R() - 0.5) * 24, pz = (v + R() - 0.5) * 24; if (!far(px, pz) || !ok(px, pz, kind === 'plaza' ? 2.6 : 0.8)) continue; const n = [0, 1, 2, 3, 4, 5, 6, 7].map(k => S.nav(px + Math.sin(k * 0.785) * 5, pz + Math.cos(k * 0.785) * 5)); if (kind === 'plaza' && n.some(v => v === 1 || v === 3 || v < 0)) continue; if (kind === 'green' && !n.includes(5)) continue; if (kind === 'water' && !n.includes(4)) continue; if (kind === 'wall' && !n.includes(3)) continue; add(px, pz, 0, kind === 'plaza' || kind === 'green' ? Math.atan2(x - px, z - pz) : wallYaw(px, pz)); }
    }
    if (!C.length) return null; C.sort((a, b) => b[2] - a[2]); let best = null; for (const q of C.slice(0, 14)) { const o = this.fit(def, { x: q[0], z: q[1], yaw: q[3] ?? Math.atan2(x - q[0], z - q[1]) }); if (!best || o.bad < best.bad) best = o; if (!o.bad) break; } return best;
  }
  /** Where somebody with a fixed place really stands: there, or the nearest bit of pavement or grass that is free and not at the kerb. */
  stand(x, z) { const S = this.city.stream; if (S.free(x, z, 0.6) && S.nav(x, z) !== 1) return [x, z]; for (let r = 1; r < 24; r += 0.75) for (let i = 0, n = Math.max(8, Math.round(r * 4)); i < n; i++) { const t = i * 6.2832 / n, a = x + Math.cos(t) * r, b = z + Math.sin(t) * r, k = S.nav(a, b); if ((k === 2 || k === 5 || k === 6) && S.free(a, b, 0.75) && ![[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([e, f]) => S.nav(a + e, b + f) === 1)) return [a, b]; } return S.freeNear(x, z); }
  /** Turns a scene until everybody and everything in it stands beside the carriageway and not in a wall → { x, z, yaw, bad = what still does not }. */
  fit(def, at) {
    const S = this.city.stream, P = [[0, 0], ...(Array.isArray(def?.cast) ? def.cast.map(p => p.at || [0, 0]) : []), ...(Array.isArray(def?.props) ? def.props.map(p => [p[1], p[2]]) : [])]; let best = { ...at, bad: 99 };
    for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.2, -2.2, 3.14]) { const yaw = at.yaw + t, c = Math.cos(yaw), s = Math.sin(yaw); let bad = 0; for (const [u, v] of P) { const a = at.x + u * c + v * s, b = at.z - u * s + v * c, n = S.nav(a, b); if (n === 1 || n === 4 || [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([e, f]) => S.nav(a + e, b + f) === 1) || !S.free(a, b, 0.25) || S.crosses(at.x, at.z, a, b)) bad++; } if (bad < best.bad) best = { ...at, yaw, bad }; if (!bad) break; } return best;
  }
  // ── What: every scene that fits this hour, day and district ──
  fits(s, x, z) { const h = clock.minute / 60, [a, b] = s.hours || [0, 24], day = clock.dayNumber, seen = this.save.seen[s.id]; if (!(h >= a && h < b || h + 24 >= a && h + 24 < b)) return false; if (s.days && !s.days.includes(clock.weekday)) return false; if (s.only && !s.only.includes(districtOf(x, z)[0])) return false; if (!(s.zone || TOWN).includes(this.city.stream.kind(x, z)) && !(s.at?.[0] in SPOT && !s.zone?.includes('Y') && s.zone === undefined)) return false; if (seen && day - seen[1] < (clock.shared ? 1 : s.again ?? 2)) return false; if (this.skip?.id === s.id && performance.now() < this.skip.t) return false; return !s.when || s.when(this.save, this); }
  /** Every scene throws its own number here and now, and the highest comes first (weight w: number ** (1 / w)). So it does not matter that one of two friends cannot get some of them. Alone, what you have seen comes less often. */
  choice(x, z) { const here = cell(x, z, 150), now = moment(360); return SCENES.filter(s => this.fits(s, x, z)).map(s => [s, chance(here, s.id, now) ** ((1 + (clock.shared ? 0 : this.save.seen[s.id]?.[0] || 0) * 0.6) / (s.w || 1))]).sort((p, q) => q[1] - p[1] || (p[0].id < q[0].id ? -1 : 1)).map(q => q[0]); }
  plan(x, z) {
    const S = this.city.stream, h = clock.minute / 60;
    for (const [k, o] of this.live) { const d = Math.hypot(o.x - x, o.z - z); if (o.talking) continue; if (d > (o.fixed ? 190 : 125) || o.done && (d > 45 || !o.cast.length && !o.stay)) this.drop(k); }
    // people with a name: they stand where their day says
    for (const r of REGULARS) { if (this.out?.has(r.id)) { const k = 'p:' + r.id; if (this.live.has(k) && !this.live.get(k).talking) this.drop(k); continue; } const slot = r.day.find(q => (h >= q[0] && h < q[1]) || (h + 24 >= q[0] && h + 24 < q[1])), key = 'p:' + r.id, o = this.live.get(key); if (o) { if (!o.talking && o.slot !== slot && Math.hypot(o.x - x, o.z - z) > 26) this.drop(key); continue; } if (!slot || r.when && !r.when(this.save)) continue; const [, , px, pz, more] = slot; if (Math.hypot(px - x, pz - z) > 95 || !S.loaded(px, pz, 12)) continue; const q = this.stand(px, pz); this.add(key, { ...r, ...more, reg: r, cast: [{ k: r.k, seed: r.seed, ...r.pose, ...more?.pose }], label: () => (this.person(r.id).met ? `Talk to ${r.name}` : r.stranger) }, { x: q[0], z: q[1], yaw: more?.yaw ?? Math.atan2(x - q[0], z - q[1]) }, { fixed: true, slot }); }
    // things that come back
    const lived = clock.livedDay; this.save.queue = this.save.queue.filter(q => lived <= q.until);
    for (const q of this.save.queue) { const key = 'q:' + q.id; if (this.live.has(key) || lived < q.day) continue; const s = QUEUED[q.s]; if (!s || s.hours && !(h >= s.hours[0] && h < s.hours[1])) continue; let at = null; if (q.x !== undefined) { if (Math.hypot(q.x - x, q.z - z) > 85 || !S.loaded(q.x, q.z, 12)) continue; const f = S.freeNear(q.x, q.z); at = { x: f[0], z: f[1], yaw: q.yaw ?? Math.atan2(x - f[0], z - f[1]) }; } else { if (this.walked < 30 || [...this.live.values()].some(o => !o.fixed && !o.done)) continue; at = this.spot(s.at || ['walk'], x, z, 22, 60, s); if (at) this.walked = 0; } if (at) this.add(key, s, at, { q, fixed: q.x !== undefined }); }
    // something new, every few streets
    const dens = Math.max(districtOf(x, z)[3] * 0.8, LIVELY[S.kind(x, z)] ?? 0.4); if (this.walked < this.need / dens || [...this.live.values()].filter(o => !o.fixed && !o.done).length >= 1 || this.quiet > performance.now()) return;
    for (const s of this.choice(x, z).slice(0, 9)) { const at = this.spot(s.at || ['walk'], x, z, 24, 72, s); if (!at) continue; this.add('s:' + s.id, s, at); this.walked = 0; this.need = 55 + 55 * chance(cell(x, z, 150), 'need', moment(360)); return; } this.walked = this.need / dens - 12;
  }
  add(key, def, at, more = {}) {
    const g = new THREE.Group(), o = { key, def, reg: def.reg, x: at.x, z: at.z, yaw: at.yaw, g, cast: [], data: more.q?.data || {}, t: 0, ...more }; g.position.set(o.x, 0.1, o.z); g.rotation.y = o.yaw; const c = Math.cos(o.yaw), s = Math.sin(o.yaw); o.world = (dx, dz) => [o.x + dx * c + dz * s, o.z - dx * s + dz * c];
    for (const p of typeof def.cast === 'function' ? def.cast(o.data) : def.cast || []) { const [x, z] = o.world(...(p.at || [0, 0])), w = new Walker(this.root, { x, y: 0.1, z, yaw: o.yaw + (p.face || 0), kind: p.k, seed: p.seed ?? (chance(`${key}@${cell(x, z, 1)}`, 'who') * 9e5) | 0, speed: p.pace || 1.35 }); w.home = w.yaw; w.p = p; w.sit = !!p.sit; w.seat = p.seat; w.pose = p.pose; w.act = p.act; w.bubbleName = p.name; w.size = childSize(p.name || def.reg?.name, p.age); if (p.hold) BUILD[p.hold]?.(this.kit, (w.held = new THREE.Group())); o.cast.push(w); }
    for (const [n, px, pz, yaw = 0, ...rest] of typeof def.props === 'function' ? def.props(o.data) : def.props || []) { const b = new THREE.Group(); b.position.set(px, 0, pz); b.rotation.y = yaw; if (BUILD[n]) { BUILD[n](this.kit, b, ...rest); this.kit.bake(b); } else Props.scatter(b, n, [[0, 0, 0, 0, rest[0] || 1, rest[1]]], { cast: true }); g.add(b); (o.props ||= {})[n] = b; }
    this.root.add(g); this.live.set(key, o); def.enter?.(o, this); return o;
  }
  drop(key) { const o = this.live.get(key); if (!o) return; for (const w of o.cast) { w.held?.removeFromParent(); w.drop(); } o.g.removeFromParent(); this.live.delete(key); if (this.sound === o) { this.sound = null; this.music.stop(); } if (!o.used && !o.fixed && key.startsWith('s:')) this.skip = { id: o.def.id, t: performance.now() + 240000 }; }
  // ── Every frame ──
  update(dt, eye, x, z) {
    this.eye = eye; const p = this.game.player; if (this.px !== undefined) { const m = Math.hypot(x - this.px, z - this.pz); if (m < 20) this.walked += m; } this.px = x; this.pz = z; memory.at(x, z); if ((this.t += dt) > 0.5) { this.t = 0; this.plan(x, z); }
    let music = null, md = 45; for (const o of this.live.values()) {
      o.t += dt; const d = Math.hypot(o.x - x, o.z - z); for (const w of o.cast) { if (w.gone) { w.update(dt, eye, 80); continue; } const near = d < (o.talking ? 9 : 4.5) && !w.p.still; if (!w.target) w.face = near && !w.sit ? Math.atan2(x - w.pos.x, z - w.pos.z) : w.home; w.phone = !!w.p.phone && d > 5 && !o.talking; w.talk = o.talking ? o.speaker === w : !!w.p.chat; w.update(dt, eye, 80); this.hold(w); }
      if (o.def.music && !o.done && d < md) { md = d; music = o; } o.def.tick?.(o, dt, this, d);
      if (!o.called && !o.talking && !o.done && o.cast[0] && d < (o.reg ? 8 : 7.5) && !this.talk && this.free(o)) { o.called = true; const t = o.reg ? this.greet(o.reg) : o.def.call && pick([].concat(o.def.call)); if (t) { if (!o.reg) regie.took('scene', { story: !!(o.q || o.own), group: o.q || o.own ? 'story' : 'street' }); this.shout(o.cast[0], t); } }
    }
    if (music !== this.sound) { this.sound = music; music ? this.music.play(music.def.music) : this.music.stop(); } if (music) this.music.place(md, angle(Math.atan2(music.x - x, music.z - z) - p.yaw - Math.PI));
    const T = this.talk; if (T) { const o = T.o; if (Math.hypot(T.ax() - x, T.az() - z) > (T.reach || 5.2)) this.abort(); else { const A = this.anchor(T.who, o); if (this.bubble.on) { this.bubble.anchor = A; this.bubble.update(dt, eye); } T.mode?.tick?.(dt, x, z); } }
    this.calls(dt, eye);
  }
  /** May they speak to you now (Regie.js)? People with a name may always say hello, except while something else is going on. Whoever is not allowed to just stands there: you can still walk up to them. */
  free(o) { return o.reg ? !regie.busy('chase') : regie.may('scene', { story: !!(o.q || o.own), filler: !(o.q || o.own), ready: this.ready }); }
  /** How many things that come back lie ready today. */
  get ready() { return this.save.queue.filter(q => q.day <= clock.livedDay && !/letter$/.test(q.s)).length; }
  /** What somebody has just called out hangs over their head for a moment. */
  calls(dt, eye) {
    if (this.shoutT > 0) { this.shoutT -= dt; const A = this.anchor(this.shoutBy), d = Math.hypot(A.x - eye.x, A.z - eye.z); if (this.shoutT <= 0 || this.bubble.on || d > 14 || d < 0.6) { this.shoutT = 0; this.shoutBoard.hide(); } else { const wide = Math.min(0.62, 1.5 / Math.max(1.6, d)); this.shoutBoard.put(eye, Math.atan2(A.x - eye.x, A.z - eye.z), Math.atan2(A.y + 0.42 - eye.y, d) + wide * this.shoutBoard.h / 2048, wide, Math.min(d, 3)); } }
  }
  /** Things in somebody's hands move with the figure. */
  hold(w) { if (!w.held) return; if (!w.fig) { w.held.removeFromParent(); return; } if (w.held.parent !== w.fig.root) w.fig.root.add(w.held); const b = w.held.userData.bow; if (b) { const q = 0.13 + 0.12 * (w.fig.stroke || 0); b.position.set(0.1 - q * 0.68, 1.5, 0.24 + q * 0.73); } }
  anchor(w, o) { if (w) return { x: w.pos.x, y: (w.sit ? 1.25 : 1.68) * (w.size || 1) + 0.1 + (w.aboard ? w.pos.y : 0), z: w.pos.z }; return { x: o.x, y: o.def.high ?? 0.6, z: o.z }; }
  shout(w, text) { this.shoutBy = w; this.shoutT = 3.6; this.shoutBoard.draw(text, w.bubbleName || '', 'say'); }
  greet(r) { const m = this.person(r.id); if (!m.met) return r.call; const kn = self.known(); if (kn && chance('known:' + r.id, 'hello') < 0.3) { const L = KNOWN[kn.role].greet; return L[clock.livedDay % L.length]; } const away = clock.dayNumber - m.last; return r.hello?.(m, away, this.save) || (away > 2 ? `There you are again!` : 'Hey, you!'); }
  // ── The one button ──
  at(x, z) {
    const T = this.talk; if (T) { if (T.mode) { const t = T.mode.label(x, z); return { text: t, fn: () => T.mode?.press(x, z), hold: true }; } if (this.bubble.on) return { text: this.bubble.answers[this.bubble.sel], fn: () => this.choose(this.bubble.sel), hold: true }; return { text: '', hold: true }; }
    if (regie.busy('chase')) return null;   // no chat to shake off the police
    let b = null, bd = 9; for (const o of this.live.values()) { if (o.done || !o.def.talk) continue; let d = Math.hypot(o.x - x, o.z - z); for (const w of o.cast) d = Math.min(d, Math.hypot(w.pos.x - x, w.pos.z - z)); if (d < (o.def.reach || 2.8) && d < bd) { bd = d; b = o; } } if (!b) return null; const l = b.def.label, text = typeof l === 'function' ? l(b.data, this) : l; return text ? { text, fn: () => this.begin(b) } : null;
  }
  choose(i) { const T = this.talk; if (!T?.answer) return; const f = T.answer; T.answer = null; this.bubble.close(); f(i); }
  begin(o) {
    if (this.talk) return; const c = this.context(o); this.talk = { o, who: o.cast[0] || null, ax: () => (this.talk?.who?.pos.x ?? o.x), az: () => (this.talk?.who?.pos.z ?? o.z), reach: o.def.stayNear }; o.talking = true; this.shoutT = 0; this.shoutBoard.hide(); this.mark(o); const me = o.reg ? this.person(o.reg.id) : null, day = clock.dayNumber;
    if (me) { c.away = me.met ? day - me.last : 0; c.first = !me.met; if (me.last !== day) { me.bond += me.met ? 1 : 0; me.n++; } me.last = day; }
    Promise.resolve().then(async () => { if (o.reg && await globalThis.BerlinStory?.extra(o.reg.id, c, me)) return; return o.def.talk(c, me); }).catch(e => { if (e !== GONE) console.error('[Encounters]', o.key, e); }).finally(() => { if (me) { me.met = 1; me.who = o.reg.name; } this.end(o); });
  }
  mark(o) { if (o.used) return; o.used = true; if (o.key.startsWith('s:')) { const s = (this.save.seen[o.def.id] ||= [0, 0]); s[0]++; s[1] = clock.dayNumber; } if (o.q) this.save.queue = this.save.queue.filter(q => q !== o.q); this.store(); }
  end(o) { o.talking = false; o.speaker = null; if (!o.reg) o.done = true; else o.called = true; if (this.talk?.o === o) { this.talk = null; this.bubble.close(); } this.quiet = performance.now() + 9000; if (o.key !== 'x:police') regie.over(o.reg ? 'small' : 'scene'); this.store(); }
  abort() { const T = this.talk; if (!T) return; const f = T.reject; this.bubble.close(); T.answer = null; T.mode = null; if (T.o.def.left) try { T.o.def.left(this.context(T.o)); } catch (e) { console.error(e); } if (f) f(GONE); else this.end(T.o); this.talk = null; }
  /** Somebody cannot wait any longer (the police): you are pulled out of the talk, and what was said here is not lost: it comes again tomorrow. */
  interrupt() { const T = this.talk; if (!T) return; const o = T.o, day = clock.livedDay; if (o.q) this.save.queue.push({ ...o.q, day: day + 1, until: Math.max(o.q.until, day + 6) }); else if (o.key.startsWith('s:') && this.save.seen[o.def.id]) this.save.seen[o.def.id][1] = clock.dayNumber - 9; this.abort(); }
  /** What a scene can do. */
  context(o) {
    const E = this, book = q => ({ where: o.reg ? (E.person(o.reg.id).met || o.told ? o.reg.name : o.reg.stranger || 'On the street') : o.def.title || 'On the street', src: o.key, ...q }), need = () => { if (E.talk?.o !== o) throw GONE; return E.talk; }, wait = f => new Promise((ok, no) => { const T = need(); T.reject = no; f(T, v => { T.reject = null; ok(v); }); }), S = () => E.street;
    const c = {
      o, data: o.data, day: clock.dayNumber, cityDay: clock.cityDay, hour: clock.minute / 60, night: (clock.minute / 60 > 21 || clock.minute / 60 < 6), save: E.save, E,
      /** Say something and wait for an answer → its number. No answers: just go on. */
      ask: (text, answers = ['Go on'], who = 0) => wait((T, ok) => { const w = o.cast[who] || null; T.who = w; o.speaker = w; T.answer = ok; E.bubble.open(text, who === null || !w ? o.def.title || '' : w.bubbleName || (o.reg ? (E.person(o.reg.id).met || o.told ? o.reg.name : '') : ''), answers, E.anchor(w, o)); }),
      think: (text, answers) => wait((T, ok) => { T.who = null; T.answer = ok; E.bubble.open(text, '', answers || ['Go on'], E.anchor(null, o)); }),
      wait: s => wait((T, ok) => { let t = s; T.mode = { label: () => '', press() {}, tick: dt => { if ((t -= dt) <= 0) { T.mode = null; ok(); } } }; }),
      /** You point somewhere: look that way and press. null = you say you don't know. */
      point: (text, who = 0) => wait((T, ok) => { const w = o.cast[who]; T.who = w; o.speaker = w; E.bubble.open(text, w.bubbleName || '', [], E.anchor(w, o)); const p = E.game.player, away = () => Math.abs(angle(Math.atan2(w.pos.x - E.px, w.pos.z - E.pz) - p.yaw - Math.PI)) > 0.55; T.mode = { label: () => (away() ? '👉 Point this way' : 'Look the right way, or: “No idea, sorry”'), press: () => { const a = away() ? angle(p.yaw + Math.PI) : null; T.mode = null; E.bubble.close(); ok(a); } }; }),
      /** You take a picture: what is in it? → { people, sight } */
      photo: (text, sight) => wait((T, ok) => { T.reach = 13; T.who = o.cast[0]; E.bubble.open(text, o.cast[0].bubbleName || '', [], E.anchor(o.cast[0], o)); setTimeout(() => { if (E.talk === T && T.mode) E.bubble.close(); }, 4200); const cam = E.game.camera, v = new THREE.Vector3(), r = E.city.root.position, see = (x, y, z, m = 0.86) => { v.set(x + r.x, y, z + r.z).project(cam); return v.z < 1 && Math.abs(v.x) < m && Math.abs(v.y) < 0.95; }; T.mode = { label: () => '📷 Take the picture', press: () => { const n = o.cast.filter(w => see(w.pos.x, 1.6, w.pos.z)).length, s = see(...sight); T.mode = null; E.bubble.close(); E.flash(); T.reach = 6.5; ok({ people: n / o.cast.length, sight: s, far: Math.hypot(o.cast[0].pos.x - E.px, o.cast[0].pos.z - E.pz) }); } }; }),
      /** A game of rhythm: press when the ball comes back. → how many you got */
      rally: (n, A, B, speed = 1.15) => wait((T, ok) => { T.reach = 7; const ball = E.ball(); let i = 0, hits = 0, t = 0, mine = false, hit = false, D = speed; T.mode = { label: () => (mine && t > D * 0.42 ? '🏓 Now!' : mine ? '🏓 Wait …' : `🏓 ${hits} of ${n}`), press: () => { if (mine && !hit) { hit = Math.abs(t - D) < 0.3; if (hit) E.music.tick(1.25); else T.mode.miss = true; } }, tick: dt => { t += dt; const k = Math.min(1.12, t / D), a = mine ? A : B, b = mine ? B : A; ball.position.set(a[0] + (b[0] - a[0]) * k, 1.02 + Math.abs(Math.sin(k * Math.PI * 1.5)) * 0.32 * (1 - k * 0.35), a[1] + (b[1] - a[1]) * k); if (mine ? hit && t >= D || !hit && t > D + 0.3 : t >= D) { if (mine) { i++; if (hit) hits++; if (!hit || i >= n) { ball.visible = false; T.mode = null; ok(hits); return; } D = Math.max(0.62, D * 0.94); } else E.music.tick(1); mine = !mine; hit = false; t = 0; } } }; ball.visible = true; }),
      pay: (cents, what, q) => S()?.charge(cents, what, book(q)) ?? false, earn: (cents, why, q) => { S()?.earn(cents, why, book(q)); if (why) E.say(`${why} · +${euro(cents)}`); }, money: () => S()?.balance() || 0,
      rep: (n, why) => E.rep(n, why),
      time: min => { try { clock.pass(min); } catch {} }, note: t => E.say(t), has: id => (E.game.metroEconomy?.surfaceItems?.[id] || 0) > 0, give: (id, n = 1) => { const s = E.game.metroEconomy; if (!s) return; s.surfaceItems ??= {}; s.surfaceItems[id] = (s.surfaceItems[id] || 0) + n; S()?.earn(0); }, take: id => { const s = E.game.metroEconomy; if (!(s?.surfaceItems?.[id] > 0)) return false; s.surfaceItems[id]--; S()?.earn(0); return true; }, pfand: n => S()?.addPfand(n), bottles: () => S()?.pfand() || 0, dropPfand: n => { const s = E.game.metroEconomy; if (!s || (s.pfand || 0) < n) return false; s.pfand -= n; S()?.earn(0); return true; },
      flag: (k, v = true) => { E.save.flags[k] = v; E.store(); }, is: k => E.save.flags[k], find: (kind, id) => globalThis.BerlinFinds?.add(kind, id),
      /** Something that happens later: { s: scene in QUEUED, in: days, x, z, data, days: how long it stays } */
      later: q => E.later({ s: q.s, in: q.in, days: q.days, x: q.x, z: q.z, yaw: q.yaw, data: q.data || {} }),
      /** Is somebody looking who could tell? Big things only count when they were seen: c.deed('wallet', -5, { seen: c.seen() }), and c.mend('wallet') when you put it right (Memory.js) */
      seen: () => !!globalThis.BerlinWalk3D?.law?.()?.witness(E.px, E.pz), deed: (k, w, q) => memory.deed(k, w, q), mend: k => memory.mend(k), memory,
      /** A house door between r0 and r1 metres from here → { x, z, name } */
      door: (r0, r1) => E.door(o.x, o.z, r0, r1), go: (x, z, name) => E.go(x, z, name), arrived: () => E.stop?.(), nearest: kind => E.city.stations.places.map(p => [Math.hypot(p.x - o.x, p.z - o.z), p]).filter(q => kind !== 'far' || q[0] > 160).sort((a, b) => a[0] - b[0]),
      stay: () => { o.stay = true; }, leave: (who = null, pace = 1.4) => { if (o.aboard) { o.leave = true; return; } o.cast.forEach((w, i) => { if (who !== null && who !== i) return; w.p = { ...w.p, still: true }; w.sit = false; w.pose = null; w.gone = true; w.pace = pace; E.stroll(w); }); }, walk: (who, dx, dz) => { const w = o.cast[who]; w.sit = false; w.to(...o.world(dx, dz)); }, hide: n => { if (o.props?.[n]) o.props[n].visible = false; }, show: n => { if (o.props?.[n]) o.props[n].visible = true; }, drop: () => E.drop(o.key), told: () => { o.told = true; }, sound: () => E.music,
    }; return c;
  }
  door(x, z, r0, r1) { const D = [], R = dice(cell(x, z, 5), `door ${r0}`); for (const [t] of this.city.life.lists) for (let i = 0; i < t.doors.length; i += 2) { const a = t.doors[i] + t.cx, b = t.doors[i + 1] + t.cz, d = Math.hypot(a - x, b - z); if (d > r0 && d < r1) D.push([a, b, t]); } D.sort((p, q) => p[0] - q[0] || p[1] - q[1]); for (let i = 0; i < 40 && D.length; i++) { const q = R.of(D), [a, b] = this.city.stream.freeNear(q[0], q[1]); if (Math.hypot(a - q[0], b - q[1]) > 4) continue; const n = this.city.life.street(a, b) || ''; if (n) return { x: a, z: b, yaw: Math.atan2(a - q[0], b - q[1]), name: `${n} ${1 + ((Math.abs(a * 7 + b * 3) | 0) % 96)}` }; } return null; }
  stroll(w) { const S = this.city.stream, R = dice(`walker ${w.seed}`, 'away'); let best = null; for (let k = 0; k < 24; k++) { const a = k * 0.262, x = w.pos.x + Math.sin(a) * 24, z = w.pos.z + Math.cos(a) * 24, n = S.nav(x, z); if (n !== 2 && n !== 6 || S.crosses(w.pos.x, w.pos.z, x, z)) continue; let q = R() * 4 + Math.hypot(x - this.px, z - this.pz) * 0.4; for (let r = 4; r < 24; r += 4) if (S.nav(w.pos.x + Math.sin(a) * r, w.pos.z + Math.cos(a) * r) === 1) q -= 3; if (!best || q > best[0]) best = [q, x, z]; } if (best) w.to(best[1], best[2]); }
  ball() { if (!this._ball) { const k = this.kit; this._ball = k.mesh(new THREE.SphereGeometry(0.026, 12, 8), k.c('#fff6e0', 0.5), 0, 0, 0, this.root); this._ball.scale.setScalar(1.6); } return this._ball; }
  flash() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:50;pointer-events:none;transition:opacity .35s'; document.body.append(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = 0; })); setTimeout(() => d.remove(), 420); this.music.tick(0.6); }
  // ── In a tram, bus or train (OnTheWay.js) ──
  ride(dt, R) { this.aboard.update(dt, R); this.px = R.x; this.pz = R.z; memory.at(R.x, R.z); }
  rideOver() { this.aboard.over(); }
  sleep() { this.abort(); this.rideOver(); for (const k of [...this.live.keys()]) this.drop(k); this.music.stop(); this.shoutBoard.hide(); this.walked = 40; this.px = undefined; }
  queued(id) { return QUEUED[id]; }
  /** Balloons hang in the same group as the people who talk. */
  seatBubble(root) { for (const b of [this.bubble.say, ...this.bubble.ans, this.shoutBoard]) if (b.o.parent !== root) root.add(b.o); }
  force(id) { const s = SCENES.find(q => q.id === id) || QUEUED[id], at = this.spot(s.at || ['walk'], this.px, this.pz, 3, 40, s) || this.spot(['walk'], this.px, this.pz, 3, 40, s); if (!at) return null; for (const [k, o] of this.live) if (!o.fixed) this.drop(k); return this.add('s:' + id, { id, ...s }, at); }
  /** For the map: the people you know, where they are at this hour. */
  onMap() { const h = clock.minute / 60, L = []; for (const r of FACES) { if (!this.save.people[r.id]?.met) continue; const q = r.day.find(d => (h >= d[0] && h < d[1]) || (h + 24 >= d[0] && h + 24 < d[1])); if (q) L.push({ k: 'people', name: r.name, x: q[2], z: q[3], icon: 'person', label: 'Here now' }); } return L; }
  /** For the phone: everybody who knows you, the closest first, and where they are now if they are out. */
  friends() { const now = this.onMap(), L = []; for (const [id, m] of Object.entries(this.save.people)) { const n = FACES.find(r => r.id === id)?.name || m.who; if (!m.met || !n || L.some(q => q.name === n)) continue; const p = now.find(q => q.name === n); L.push({ id, name: n, bond: memory.bond(id), at: p ? [p.x, p.z] : null }); } return L.sort((a, b) => b.bond - a.bond || (b.at ? 1 : 0) - (a.at ? 1 : 0)); }
  /** Figure and name of a regular, for the times when they are somewhere else than usual (life/Town.js, `out`: who is on the way with you). */
  face(id) { const r = FACES.find(q => q.id === id); return r?.k ? { k: r.k, seed: r.seed, name: r.name } : null; }
  /** Interesting people you have not met yet, where they are at this hour (app Discover, when you know the neighbourhood). */
  strangers() { const h = clock.minute / 60; return FACES.filter(r => !this.save.people[r.id]?.met && r.stranger && (!r.when || r.when(this.save))).map(r => [r, r.day.find(d => (h >= d[0] && h < d[1]) || (h + 24 >= d[0] && h + 24 < d[1]))]).filter(q => q[1]).map(([r, q]) => ({ n: r.stranger, x: q[2], z: q[3] })); }
  known() { return FACES.filter(r => this.save.people[r.id]?.met).map(r => r.name); }
  status() { return { rep: memory.here, name: `${memory.place}: ${standing(memory.here)}`, live: [...this.live].map(([k, o]) => `${k} ${Math.round(Math.hypot(o.x - this.px, o.z - this.pz))} m`), queue: this.save.queue, seen: this.save.seen, walked: Math.round(this.walked), need: Math.round(this.need) }; }
}
