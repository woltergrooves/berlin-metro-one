// How smoothly the ordinary traffic drives, on the real streets with the real lights, without a page. Jerk = the push of the pedal changes by more than 30 m/s³ from one frame to the next.
//   node tools/street/traffic.mjs [seconds per street] [frames per second]     fails above 10 jerks per car per minute (before CarMotion.js: 60)
import { S, around, THREE, clock, log } from './town.mjs'; const { CityLife } = await import('../../src/city/CityLife.js'), { CitySignals } = await import('../../src/city/CitySignals.js');
const { Timetable: TT } = await import('../../src/state/Timetable.js'), { Lights } = await import('../../src/state/Lights.js'); await Lights.load('https://x.test/assets/city/lights.json'); TT.run(true);   // the lights run on the clock of the trams
const SECS = +(process.argv[2] || 90), dt = 1 / +(process.argv[3] || 30), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), WHERE = { torstrasse: [250, -300], kreuzberg: [600, 2900], pankow: [900, -2300], neukoelln: [2300, 4700], wedding: [-3000, -3200] };
let sd = 1; Math.random = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
clock.setWeekday?.(1); let bad = 0; const stuck = [];
for (const [lab, min, busy, most] of [['noon', 720, 0.8, 10], ['rush hour', 495, 1, 10]]) {
  const T = { n: 0, t: 0, v: 0, stop: 0, jerk: 0, hard: 0, over: 0, weave: 0, off: 0, gone: 0, cars: 0, f: 0 };
  for (const name in WHERE) {
    const [X, Z] = WHERE[name]; await around(X, Z, 330); const life = Object.create(CityLife.prototype); sd = 7;
    Object.assign(life, { stream: S, eye: new THREE.Vector3(X, 1.7, Z), cars: [], people: [], lists: new Map(), t: 0, mobile: true, stats: {}, riders: { list: [] }, riding: true, signals: new CitySignals(new THREE.Group()) }); for (const t of S.tiles.values()) { t.d = S.dist(t.i, t.j, X, Z); if (t.d < 400) life.prepare(t); }
    let e = null, bd = 1e9; const edges = [], masts = []; for (const [t, L] of life.lists) { edges.push(...t.edges || []); masts.push(...L.xlsa || []); } for (const q of edges) if (q.cls < 6) for (const p of q.p) { const d = Math.hypot(p[0] - X, p[1] - Z); if (d < bd) { bd = d; e = p; } } life.signals.build(masts, edges); life.sig = true; life.eye.set(e[0], 1.7, e[1]);
    const M = new Map(); for (let k = 0; k < SECS / dt; k++) {
      TT.skip(dt); life.signals.update(dt, ...e); life.t += dt; const had = new Set(life.cars); life.drive(dt, busy, [], min); if (k * dt < 15) continue; T.cars += life.cars.length; T.f++; for (const c of had) if (!life.cars.includes(c) && Math.hypot(c.x - e[0], c.z - e[1]) < 70) T.gone++;
      for (const c of life.cars) {
        const m = M.get(c), o = { v: c.v, a: c.a, s: m?.s || 0 }; M.set(c, o); if (!m || Math.hypot(c.x - e[0], c.z - e[1]) > 120) continue; o.acc = (c.v - m.v) / dt; const w = wrap(c.a - m.a) / dt; T.n++; T.t += dt; T.v += c.v; if (c.v < 0.3) T.stop++; if (m.acc !== undefined && Math.abs(o.acc - m.acc) / dt > 30) T.jerk++; if (o.acc < -3.5) T.hard++; if (Math.abs(w) > 0.05) { const s = Math.sign(w); if (o.s && s !== o.s) T.weave++; o.s = s; } if (S.nav(c.x, c.z) !== 1) T.off++;
        for (const q of life.cars) if (q !== c && q.seed > c.seed) { const dx = q.x - c.x, dz = q.z - c.z, f = Math.abs(dx * Math.cos(c.a) + dz * Math.sin(c.a)), l = Math.abs(-dx * Math.sin(c.a) + dz * Math.cos(c.a)); if (f < (c.h.len + q.h.len) / 2 - 0.3 && l < 1.6 && Math.cos(q.a - c.a) > 0.7 || f < 2.5 && l < 1.8) T.over++; }
      }
    }
    for (const c of life.cars) if (c.stuck > 30) stuck.push(`${name} ${lab}: ${c.street} (${c.x | 0}, ${c.z | 0}) ${c.stuck | 0} s`);
  }
  const m = T.t / 60, p = q => (100 * q / T.n).toFixed(2) + '%', j = T.jerk / m; log(`${lab}: ${(T.cars / T.f).toFixed(0)} cars, ${(T.v / T.n * 3.6).toFixed(0)} km/h, stands ${p(T.stop)}, jerks ${j.toFixed(1)} a minute, hard braking ${p(T.hard)}, weaves ${(T.weave / m).toFixed(1)} a minute, inside another car ${p(T.over)}, off the road ${p(T.off)}, vanished close by ${T.gone}`); if (j > most) bad++;
}
for (const s of stuck) log('  waits long: ' + s); if (bad) { log('JERKY'); process.exit(1); } process.exit(0);
