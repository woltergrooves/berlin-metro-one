// Berlin Life — Neukölln/life: what moves, sounds and answers in this district while you are near (index.js → create).
//   concrete under your feet (ground.js) · windsocks, kites, skaters and sail boards on the runways · barbecue, gardeners, larks · fountains, swallows
//   doors: airport hall, apron, gate, kite container, your own Späti · the trail of secrets. Everything follows from clock, weather and wind.
import { THREE, M, Build } from '../kit.js';
import { clock } from '../../state/Clock.js';
import { season } from '../../state/Season.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { Ambience } from '../../systems/Ambience.js';
import { paint, RUNWAYS } from './ground.js';
import { SOCKS, BBQ, BOX, BOARDS, MEADOWS, BEDS, KX, KZ } from './field.js';
import { DOOR, APRON } from './airport.js';
import { KP } from './town.js';
import { inside } from './walls.js';
import { B, wind, windYaw } from './wind.js';
import { Flyer, KiteRoom, MyKite } from './kite.js';
import { Roll, boardMesh } from './roll.js';
import { Hall } from './hall.js';
import { ShopRoom, front, SPAETI } from './shoproom.js';
import * as S from './shop.js';
import * as Trail from './trail.js';

const TAU = Math.PI * 2, rnd = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); }, GATE = { x: -1260.6, z: 4656.4, a: [-1271, 4650], b: [-1249, 4663] }, near = (x, z, X, Z, r) => Math.hypot(x - X, z - Z) < r;
/** Where somebody is on a runway: t metres from the western end, o metres to the side. */
const on = (r, t, o) => { const D = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), ux = (r.b[0] - r.a[0]) / D, uz = (r.b[1] - r.a[1]) / D; return [r.a[0] + ux * t - uz * o, r.a[1] + uz * t + ux * o, D]; };

/** A lark: high, fast, never the same twice. Worked out note by note, nothing is loaded. */
class Lark {
  constructor() { this.t = 0; }
  update(dt, x, z) {
    const on = season.md >= 301 && season.md <= 715 && season.rain < 0.1 && clock.minute / 60 > season.rise - 0.5 && clock.minute / 60 < season.down - 1; let d = 1e9; if (on) for (const p of MEADOWS) { const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length; d = Math.min(d, inside(p, x, z) ? 0 : Math.hypot(cx - x, cz - z) - 160); } if (d > 90 || (this.t -= dt) > 0) return; const c = Ambience.ctx; if (!c || c.state !== 'running' || document.hidden) { this.t = 1; return; }
    const g = c.createGain(), o = c.createOscillator(), n = 9 + Math.floor(Math.random() * 14), f0 = 2900 + Math.random() * 900; o.type = 'sine'; g.gain.value = 0; let t = c.currentTime + 0.02; const v = 0.02 * Math.max(0.15, 1 - Math.max(0, d) / 90); for (let i = 0; i < n; i++) { const l = 0.035 + Math.random() * 0.05, a = f0 * (0.85 + Math.random() * 0.5); o.frequency.setValueAtTime(a, t); o.frequency.linearRampToValueAtTime(a * (0.8 + Math.random() * 0.45), t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + l * 0.3); g.gain.linearRampToValueAtTime(0, t + l); t += l + 0.012; } o.connect(g).connect(Ambience.master); o.start(); o.stop(t + 0.05); this.t = t - c.currentTime + Math.random() * 0.9;
  }
}
export function create(ctx) {
  B.ctx = ctx; const root = new THREE.Group(); root.name = 'Neukoelln'; ctx.city.root.add(root); const stream = ctx.city.stream, S0 = () => ctx.save, now = () => clock.dayNumber * 24 + clock.minute / 60, kite = new MyKite(ctx, root), roll = new Roll(ctx, root), lark = new Lark(), mobile = matchMedia?.('(pointer:coarse)').matches; let t = 0, slow = 0, px = 0, pz = 0, shopKey = '', shopFront = null;
  // ── Windsocks ──
  const sock = (() => { const g = new THREE.CylinderGeometry(0.16, 0.42, 3.4, 12, 10, true).rotateX(-Math.PI / 2).translate(0, 0, 1.7), c = new Float32Array(g.attributes.position.count * 3), a = new THREE.Color('#d8532a'), b = new THREE.Color('#f2efe6'), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = Math.floor(p.getZ(i) / 0.69) % 2 ? b : a; c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.MeshStandardMaterial({ name: 'Windsock', vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }); m.userData.outdoor = true; return [g, m]; })(); const socks = SOCKS.map(([x, z]) => { const m = new THREE.Mesh(...sock); m.position.set(x, 6.3, z); m.rotation.order = 'YXZ'; m.castShadow = true; root.add(m); return m; });
  // ── Fountains of the Körnerpark: one high jet, a ring of small ones ──
  const jets = new THREE.Group(); { const b = new Build(); b.cyl('#dcecf0', 0.1, 0.03, 5.4, 52.6, 0.6, 0, 8).cyl('#dcecf0', 0.5, 0.1, 1.6, 52.6, 4.4, 0, 10); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.bar('#dcecf0', [52.6 + Math.cos(a) * 7.6, 0.2, Math.sin(a) * 7.6], [52.6 + Math.cos(a) * 4.6, 2, Math.sin(a) * 4.6], 0.05).bar('#dcecf0', [52.6 + Math.cos(a) * 4.6, 2, Math.sin(a) * 4.6], [52.6 + Math.cos(a) * 2.6, 0.2, Math.sin(a) * 2.6], 0.07); } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.cyl('#dcecf0', 0.03, 0.05, 0.9, -40 + i * 10, 0.2, s * 14.7, 6); const m = b.mesh(M.clear(), false); jets.add(m); jets.position.set(KP.x, 0.05, KP.z); jets.rotation.y = KP.yaw; root.add(jets); }
  // ── People on the runways: they stand on boards, so they glide · two of them with a kite in the sky ──
  const gliders = []; const make = i => { const r = i % 2 ? RUNWAYS.south : RUNWAYS.north, w = new Walker(root, { x: 0, y: 0.17, z: 0, seed: 5200 + i * 17, kind: ['m_hoodie', 'f_stripe', 'm_shirt', 'f_sweater', 'm_parka'][i % 5] }), b = boardMesh(['#e8743a', '#2f86c4', '#e9b43a', '#4fa05a', '#8a5ac0'][i % 5]); root.add(b); const q = { r, w, b, i, sail: i < 2, v: i < 2 ? 7.5 : 3.4 + rnd(i) * 1.8, o: (rnd(i, 3) - 0.5) * 26 }; if (q.sail) q.f = new Flyer(root, { form: 'delta', a: [0, 2][i], b: [1, 5][i] }, 2.3); return q; }, free = q => { q.w.drop(); q.b.removeFromParent(); q.b.traverse(o => o.geometry?.dispose()); q.f?.drop(); };
  const still = new StillCrowd(root, { max: mobile ? 46 : 80, shadow: !mobile }); let crowdKey = '';
  function crowd(x, z) {   // who sits, stands and digs, by hour and weather
    const h = clock.minute / 60, warm = season.temp > 15 && season.rain < 0.1, L = [], k = `${Math.floor(h)}|${Math.round(x / 60)}|${Math.round(z / 60)}|${warm}|${stream.tiles.size}`; if (k === crowdKey) return; crowdKey = k; const add = (X, Z, y, pose, s) => { if (stream.free(X, Z, 0.3)) L.push([X, 0.08, Z, y, pose, Math.floor(rnd(X, Z) * 9000) + (s || 0)]); };
    if (h > 11 && h < Math.min(22.5, season.down + 1.5) && warm) for (const [bx, bz] of BBQ) if (near(x, z, bx, bz, 260)) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2.2 + Math.sqrt(i) * 3.3, X = bx + Math.sin(a) * r, Z = bz + Math.cos(a) * r, g = Math.round((X - bx) / 9) * 9 + bx; add(X, Z, Math.atan2(g - X, bz - Z), i % 4 === 0 ? 'stand' : i % 4 === 1 ? 'talk' : 'floor'); }
    if (h > 9 && h < season.down + 0.5 && near(x, z, KX, KZ, 170) && season.temp > 6 && season.rain < 0.3) { BEDS.forEach(([X, Z, a, , s], i) => { if (rnd(s, clock.dayNumber) < (warm ? 0.2 : 0.06)) add(X + Math.sin(a) * 1.1, Z + Math.cos(a) * 1.1, a + Math.PI, i % 3 ? 'stand' : 'talk'); }); if (warm) for (let i = 0; i < 6; i++) L.push([487 + (i % 3 - 1) * 1.6 + (i > 2 ? 0.3 : 0), 0.24, 5010 + (i > 2 ? 0.98 : -0.98), i > 2 ? Math.PI : 0, 'sit', 300 + i]); }
    if (h > 10 && h < season.down + 0.6 && near(x, z, KP.x, KP.z, 170) && season.temp > 9) for (let i = 0; i < 22; i++) { const u = -40 + i * 3.7, v = (i % 2 ? 1 : -1) * (i % 5 ? 23.5 : 8), c = Math.cos(KP.yaw), s = Math.sin(KP.yaw); if (rnd(i, clock.dayNumber) < (warm ? 0.8 : 0.35)) add(KP.x + u * c + v * s, KP.z - u * s + v * c, KP.yaw + (v > 0 ? Math.PI : 0), i % 5 ? ['talk', 'stand', 'phone'][i % 3] : 'floor'); }
    if (h > 8 && h < 18.5 && clock.weekday < 6 && near(x, z, 1043, 3608, 150)) for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, v = -31 + (i >> 1) * 6.6, u = s * (2.4 + rnd(i) * 1.2), c = Math.cos(0.49), q = Math.sin(0.49); add(1043 + u * c + v * q, 3608 - u * q + v * c, 0.49 + s * Math.PI / 2 + (rnd(i, 2) - 0.5), i % 3 ? 'stand' : 'talk'); }
    still.set(L);
  }
  // ── Erwin and Edda, once they have found each other: afternoons on the deck of the garden ──
  let pair = null; const couple = (x, z) => { const T = Trail.T(), h = clock.minute / 60, six = T.step === 6 && !T.done && h > 17.4 && h < 19.5 && near(x, z, Trail.CLOCK.x, Trail.CLOCK.z, 80), later = T.done && h > 14 && h < 18.5 && season.temp > 8 && near(x, z, KX, KZ, 80), want = six ? 'six' : later ? 'garden' : ''; if ((pair?.k || '') === want) return; if (pair) for (const w of pair.w) w.drop(); pair = null; if (!want) return; const [X, Z, a] = six ? [Trail.CLOCK.x, Trail.CLOCK.z, 0.6] : [Trail.BENCH.x, Trail.BENCH.z, 0.14]; pair = { k: want, w: [[-0.5, 'm_old', 4501, 0.9], [0.5, 'f_old', 4502, -0.9]].map(([o, kind, seed, f]) => { const w = new Walker(root, { x: X + Math.cos(a) * o, y: six ? 0.1 : 0.24, z: Z - Math.sin(a) * o, yaw: a + f, kind, seed }); w.talk = kind === 'm_old'; return w; }) }; };
  // ── Your shop ──
  B.shop = { get: () => S0().shop || null, take(price, part) { const s = S0(); if (s.shop) return s.shop; s.shop = S.open(clock.dayNumber, clock.minute / 60, price, clock.dayNumber % S.NAMES.length); s.shop.owe = part; s.shop.paid = price - part; ctx.store(); shopKey = ''; return s.shop; }, offer: r => S.offer(r), place: SPAETI };
  const facade = (x, z) => { const s = S0().shop, d = Math.hypot(SPAETI.x - x, SPAETI.z - z), k = d < 260 ? (s ? `${s.name}|${s.deco.join()}` : 'empty') : ''; if (k === shopKey) return; shopKey = k; if (shopFront) { shopFront.removeFromParent(); shopFront.traverse(o => { o.geometry?.dispose(); if (o.material && !o.material.userData.shared) o.material.dispose(); }); shopFront = null; } if (k) root.add(shopFront = front(s)); };
  const run = () => { const s = S0().shop; if (!s || now() - s.t < 1) return; S.run(s, now(), { temp: season.temp, rain: season.rain, snow: season.snowing, weekday: clock.weekday, md: season.md }, clock.played); ctx.store(); };
  const hallRoom = () => ctx.enterRoom(() => new Hall({ ctx, locker: () => Trail.locker(ctx), apron: () => { ctx.leaveRoom(); setTimeout(() => ctx.through({ x: APRON.x + Math.sin(APRON.yaw) * 2.2, z: APRON.z + Math.cos(APRON.yaw) * 2.2, yaw: APRON.yaw }, 'Vorfeld'), 260); } }), 'Zentralflughafen', DOOR);
  const swallows = () => { for (const [l, g] of ctx.city.marks?.live || []) if (l.n === 'Hermannplatz') return g.userData.swallows; return null; };
  return {
    update(dt, eye, x, z, night) {
      t += dt; px = x; pz = z; const w = wind(t), dir = windYaw(); kite.update(dt, eye, x, z); roll.update(dt, eye, x, z); lark.update(dt, x, z);
      if ((slow -= dt) <= 0) { slow = 0.5; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) paint(stream, x + i * 230, z + j * 230); facade(x, z); run(); crowd(x, z); couple(x, z); const h = clock.minute / 60, out = x > -1500 && x < 700 && z > 4700 && z < 5600 && h > 8.5 && h < Math.min(21.5, season.down + 0.8) && season.rain < 0.25 && season.snow < 0.3; const n = out ? (season.temp > 14 ? mobile ? 5 : 7 : 3) : 0; while (gliders.length < n) gliders.push(make(gliders.length)); while (gliders.length > n) free(gliders.pop()); }
      for (const [i, m] of socks.entries()) { const g = Math.min(1, w / 8.5); m.rotation.set((1 - g) * 1.25 + Math.sin(t * 5 + i) * 0.04 * g, dir + Math.sin(t * 1.3 + i) * 0.12, 0); }
      const sea = season.month > 3 && season.month < 11; jets.visible = sea && near(x, z, KP.x, KP.z, 260) && !(night > 0.9 && clock.minute / 60 < 6); if (jets.visible) jets.children[0].scale.y = 1 + Math.sin(t * 7) * 0.03 + Math.sin(t * 2.3) * 0.05; const sw = swallows(); if (sw) sw.rotation.y = Math.sin(t * 0.13) * 2 + t * Math.min(0.5, w * 0.05);
      for (const q of gliders) {   // round and round: from one end to the other, a wide turn, and back
        const D = on(q.r, 0, 0)[2], L = D - 60, c = ((t * q.v + q.i * 431 + clock.dayNumber * 97) % (L * 2)), back = c > L, u = 30 + (back ? L * 2 - c : c), o = q.o + Math.sin(c * 0.021 + q.i) * 3 * (q.sail ? 2 : 1), [X, Z] = on(q.r, u, back ? -o : o), [X2, Z2] = on(q.r, u + (back ? -2 : 2), (back ? -1 : 1) * (q.o + Math.sin((c + 2) * 0.021 + q.i) * 3 * (q.sail ? 2 : 1))), a = Math.atan2(X2 - X, Z2 - Z); if (roll.on && near(X, Z, x, z, 2.2)) q.o = q.o > 0 ? -9 : 9; q.w.pos.set(X, 0.17, Z); q.w.yaw = q.w.face = a + (q.sail ? 0.5 : 0.9); const d = Math.hypot(X - x, Z - z); q.w.update(dt, eye, 120); q.b.visible = d < 160; q.b.position.set(X, 0.05, Z); q.b.rotation.y = a;
        if (q.f) { const v = d < 700; for (const m of [q.f.g, q.f.line, q.f.tail]) m.visible = v; if (v) { const az = dir + Math.sin(t * 0.31 + q.i * 2) * 0.55, el = 0.62 + Math.sin(t * 0.62 + q.i) * 0.22, H = new THREE.Vector3(X, 1.25, Z), P = new THREE.Vector3(X + Math.sin(az) * Math.cos(el) * 26, 1.25 + Math.sin(el) * 26, Z + Math.cos(az) * Math.cos(el) * 26), s = Math.cos(t * 0.31 + q.i * 2); q.f.set(H, P, new THREE.Vector3(Math.cos(az) * s, 0.8, -Math.sin(az) * s), dt); } }
      }
      still.update(dt); if (pair) for (const k of pair.w) k.update(dt, eye, 60);
    },
    at(x, z) {
      const s = S0(), a = kite.at(x, z) || roll.at(x, z); if (a) return { ...a, hold: true }; const u = Trail.at(ctx, x, z); if (u) return u;
      if (near(x, z, DOOR.x, DOOR.z, 5)) { const h = clock.minute / 60; return h > 8 && h < 20 ? { text: '🚪 Into the airport', fn: hallRoom } : { text: 'The hall is open from eight to eight', fn: () => ctx.say('Behind the glass one single lamp. The night watchman raises his cup') }; } if (near(x, z, APRON.x, APRON.z, 4)) return { text: '🚪 Back into the hall', fn: hallRoom };
      if (near(x, z, GATE.x, GATE.z, 7)) { const out = Math.hypot(x - GATE.a[0], z - GATE.a[1]) < Math.hypot(x - GATE.b[0], z - GATE.b[1]), q = out ? GATE.b : GATE.a; return { text: out ? 'Through the gate to the field' : 'Through the gate to the apron', fn: () => ctx.through({ x: q[0], z: q[1], yaw: out ? 1.05 : -2.1 }, out ? 'Tempelhofer Feld' : 'Vorfeld') }; }
      if (near(x, z, SPAETI.x + Math.sin(SPAETI.yaw) * 1.4 + Math.cos(SPAETI.yaw) * 1.25, SPAETI.z + Math.cos(SPAETI.yaw) * 1.4 - Math.sin(SPAETI.yaw) * 1.25, 2.2)) return s.shop ? { text: `🏪 ${S.NAMES[s.shop.name]} · your shop`, fn: () => ctx.enterRoom(() => { const r = new ShopRoom(ctx, s.shop, () => ctx.store()); r.changed = () => { shopKey = ''; }; return r; }, S.NAMES[s.shop.name], { x: SPAETI.x + Math.cos(SPAETI.yaw) * 1.25, z: SPAETI.z - Math.sin(SPAETI.yaw) * 1.25, yaw: SPAETI.yaw }) } : null;
      if (near(x, z, BOX.x, BOX.z + 1, 3.6)) return { text: '🪁 Into the kite container', fn: () => ctx.enterRoom(() => new KiteRoom(ctx), 'Drachenwerft', { x: BOX.x, z: BOX.z + 0.6, yaw: BOX.yaw }) };
      const lost = s.kite?.lost; if (lost && near(x, z, lost[0], lost[1], 9)) return { text: '🪁 There it hangs. Climb up', fn: () => { delete s.kite.lost; s.kite.torn = 1; ctx.store(); clock.pass(12); ctx.say('🪁 One stick, two scratches, three people who gave advice. Juri will mend it'); } };
      for (const [X, Z, n, l] of BOARDS) if (near(x, z, X, Z, 1.9)) return { text: 'Read the board', fn: () => ctx.title().show(n, l, 9000) };
      if (s.kite && !lost && x > -1420 && x < 620 && z > 4880 && z < 5400 && (inside([[-1420, 4940], [560, 4850], [560, 4910], [-1420, 5010]], x, z) || inside([[-1430, 5355], [690, 5320], [690, 5380], [-1430, 5415]], x, z)) && ctx.game.player.pitch > 0.12) return s.kite.torn ? { text: '🪁 A stick is broken. Juri mends it', fn: () => ctx.go(BOX.x, BOX.z + 1, 'Drachenwerft') } : { text: `🪁 Let the kite up · ${Math.round(wind(t) * 3.6)} km/h`, fn: () => kite.start(x, z) };
      return null;
    },
    sleep() { kite.on?.f.drop(); kite.on = null; roll.on?.m.removeFromParent(); roll.on = null; for (const q of gliders) free(q); gliders.length = 0; if (pair) for (const w of pair.w) w.drop(); still.dispose(); root.traverse(o => { o.geometry?.dispose?.(); }); root.removeFromParent(); if (B.ctx === ctx) B.ctx = null; B.shop = null; },
    status: () => ({ gliders: gliders.length, crowd: still.L.length, shop: S0().shop ? S0().shop.till : null, trail: Trail.T().step, at: [Math.round(px), Math.round(pz)] }),
  };
}
