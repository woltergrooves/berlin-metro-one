// Berlin Life — mauerpark/live: what you can do here. The big swings on top of the slope with the west in front of you · karaoke in the amphitheatre on Sunday afternoons from April to October, three to seven: listen, or go
// down and sing yourself (press when the crowd breathes in) · one board about the wall, facts only. The songs do not exist, nobody sings words.
// save: { swing, swings, sang, best, day }
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { THREE, Build, M } from '../kit.js';
import { PI, rnd, near, clamp, rider, Snd } from './lib.js';
import { PARK, tell, STAGE, DOWN, SOUTH, BOARD, SWINGS, PIVOT, ROPE, seats } from './park.js';

const at = (s, out, along) => [STAGE[0] - DOWN[0] * out + SOUTH[0] * along, s, STAGE[1] - DOWN[1] * out + SOUTH[1] * along], READ = [BOARD[0] + DOWN[0] * 1.5, BOARD[1] + DOWN[1] * 1.5], UP = Math.atan2(-DOWN[0], -DOWN[1]), MIKE = at(0, 0, 0), HOST = at(0, -2.6, 3.4);
export function create(ctx) {
  const S = ctx.city.stream, save = ctx.save, root = new THREE.Group(); root.name = 'District_Mauerpark'; ctx.city.root.add(root); const title = (t, l, ms = 9000) => ctx.title().show(t, l, ms), ride = rider(ctx), many = new StillCrowd(root, { max: 200, shadow: false }), SEATS = seats(); let px = 0, pz = 0, slow = 0, key = '', cast = [], gear = null, bar = 0, sing = null, swing = null, t0 = 0;
  // ── Karaoke ──
  const dry = () => ctx.season.rain < 0.2 && ctx.season.snow < 0.1 && ctx.season.temp > 9, on = () => ctx.clock.weekday === 6 && ctx.season.month >= 4 && ctx.season.month <= 10 && ctx.hour >= 15 && ctx.hour < 19 && dry(), song = () => ctx.clock.dayNumber * 60 + Math.floor((ctx.clock.minute % 1440) / 6);
  const crowd = () => { const h = ctx.hour, k = clamp(Math.sin((h - 14.2) / 5.4 * PI) * 1.05, 0.25, 0.92), L = []; SEATS.forEach(([x, z, y, r, i]) => { for (const s of [-0.38, 0.38]) if (L.length < 165 && rnd(x, z, s) < k * (1 - r * 0.045)) L.push([x + Math.cos(y) * s, 0, z - Math.sin(y) * s, y + (rnd(i, r, s) - 0.5) * 0.5, 'sit', Math.floor(rnd(z, x, s) * 9000)]); }); for (let i = 0; i < 16; i++) { const a = at(0, 5.6 + rnd(i) * 1.8, (i - 7.5) * 0.95), yaw = Math.atan2(DOWN[0], DOWN[1]) + (rnd(i, 3) - 0.5) * 0.6; if (rnd(i, 5) < k) L.push([a[0], 0, a[2], yaw, i % 3 ? 'dance' : 'talk', 4000 + i * 37]); } return L; };
  const open = () => {
    if (gear) return; gear = new THREE.Group(); root.add(gear); const k = new Build(), b = at(0, -4.4, 0); k.at(b[0] - 0, 0, b[2], UP); for (const s of [-1.5, 1.5]) k.box('#23262a', 0.62, 1.1, 0.5, s, 0, 0).cyl('#3d4146', 0.2, 0.2, 0.04, s, 0.42, 0.24, 14).cyl('#6a6f74', 0.02, 0.02, 0.7, s, 1.1, 0, 6); k.box('#8a3f2c', 1.5, 0.75, 0.8, 0, 0.25, -0.2).box('#c9b38a', 1.6, 0.05, 0.9, 0, 1, -0.2).box('#2b3036', 0.5, 0.32, 0.04, 0, 1.06, -0.1); for (const s of [-0.65, 0.65]) k.add(new THREE.TorusGeometry(0.33, 0.035, 6, 18), '#1f2224', s * 1.2, 0.33, 0.28); k.spire('#d9a62e', 1.7, 0.6, 0, 2.35, -0.2, 8).cyl('#8f8a80', 0.03, 0.03, 1.4, 0, 1.05, -0.4, 6); k.at(); const m = k.mesh(M.plain()); gear.add(m);
    const w = (q, yaw, kind, seed, o = {}) => { const p = new Walker(root, { x: q[0], y: 0, z: q[2], yaw, kind, seed }); Object.assign(p, o); cast.push(p); return p; }; w(HOST, UP - 0.4, 'm_old', 31001, { talk: true }); w(MIKE, UP, ['f_stripe', 'm_shirt', 'f_long', 'm_hoodie', 'f_club', 'm_suit'][song() % 6], 31100 + song() % 97, { talk: true });
  };
  const shut = () => { if (!gear) return; gear.traverse(o => o.geometry?.dispose()); gear.removeFromParent(); gear = null; cast.forEach(w => w.drop()); cast = []; many.clear(); many.update(0); key = ''; };
  const loud = () => clamp(1 - Math.hypot(px - STAGE[0], pz - STAGE[1]) / 130) ** 1.5;
  /** Your turn: seven breaths, each one is a chance to come in at the right moment. */
  const LEN = 34, step = () => { const u = (sing.t - 3) % 4.2; return sing.t > 3 && sing.t < 32.4 ? { n: Math.floor((sing.t - 3) / 4.2), now: u > 1.5 && u < 3.1 } : { n: -1, now: false }; };
  const button = () => { if (!sing) return null; const s = step(); return { text: sing.t < 3 ? '🎤 …' : s.now && sing.last !== s.n ? '🎤 Now!' : sing.last === s.n ? (sing.hit[s.n] ? '🎤 Yes!' : '🎤 Never mind') : '🎤 Breathe in', fn: () => { if (sing.t < 3 || s.n < 0 || sing.last === s.n) return; sing.last = s.n; sing.hit[s.n] = s.now ? 1 : 0; if (s.now) Snd.applause(0.22 + 0.08 * s.n, 1); } }; };
  const done = () => {
    const n = Object.values(sing.hit).reduce((a, b) => a + b, 0), first = !save.sang; save.sang = (save.sang || 0) + 1; save.best = Math.max(save.best || 0, n); save.day = ctx.clock.dayNumber; sing = null; bar = 3; ctx.store(); ctx.time(6); Snd.applause(0.4 + n * 0.09, 4);
    ctx.rep(first ? 3 : n > 5 ? 2 : 1, first ? 'You sang in the Mauerpark' : ''); title(n > 5 ? 'They stand up' : n > 2 ? 'They clap along' : 'They clap', n > 5 ? 'All the way to the last row, and there it is people with a pushchair and a cake. Somebody you have never seen before shouts your name. He has it nearly right.' : n > 2 ? 'The first three rows know the chorus better than you do. That helps. The man with the bicycle holds his hand out for the microphone, and then does not take it yet.' : 'You were a little ahead of the music, and then for a long time behind it. Nobody goes home. That is the whole idea of this hill.', 11000);
  };
  const go = () => { if (save.day === ctx.clock.dayNumber) return void title('One each', '“You have been, my friend. There are fourteen people on the list, and one of them has brought his mother.”', 6500); sing = { t: 0, last: -1, hit: {} }; bar = 0; title('Your turn', 'He gives you the microphone. It is warm. Press when the button says so, that is when they all breathe in.', 6500); ride({ n: 'karaoke', x: MIKE[0], z: MIKE[2], yaw: UP, look: 0, f: t => { sing && (sing.t = t); return { x: 0, y: 1.62 + Math.sin(t * 3.2) * 0.012, z: 0, turn: 0, pitch: 0.06, end: t > LEN }; } }, button); };
  // ── Swings ──
  const mount = i => { const s = SWINGS[i], e = ROPE - 0.85, n = (save.swings = (save.swings || 0) + 1); swing = { i, a: 0 }; if (save.swing !== ctx.clock.dayNumber) { save.swing = ctx.clock.dayNumber; ctx.time(5); if (n === 1) ctx.rep(1, 'You swung over the edge of the hill'); } ctx.store(); const h = ctx.hour; title('Facing west', h > 17 && h < 22 ? 'The sun goes down behind the railway, and for a moment every time it is in front of your shoes.' : ['The road, the lawn, behind them the roofs of Wedding. At the top nothing holds you for half a second.', 'Lean back when you go forward. You still know how.', 'Under you the hill drops away, and that makes a small swing a big one.'][n % 3], 8000);
    ride({ n: 'swing-mp', x: s[0], z: s[1], yaw: Math.atan2(...DOWN), look: 0, f: t => { const A = Math.min(0.86, 0.12 + t * 0.055) * (t > 40 ? clamp((47 - t) / 7) : 1), a = A * Math.sin(t * 1.72); if (swing) { if (swing.a < 0 !== a < 0) Snd.creak(A); swing.a = a; } return { x: 0, y: PIVOT - Math.cos(a) * e - 0.1, z: Math.sin(a) * e, turn: 0, pitch: a * 0.35, end: t > 47 }; } }); };
  return {
    update(dt, eye, x, z) {
      px = x; pz = z; const act = ctx.ground().act; if (sing && act?.n !== 'karaoke') done(); if (swing && act?.n !== 'swing-mp') swing = null; t0 += dt;
      const W = ctx.city.marks?.live.get(PARK)?.userData.swings; if (W) W.forEach((m, i) => { m.rotation.x = swing?.i === i ? -swing.a : -Math.sin(t0 * 1.7 + i * 2) * 0.035; });
      const d = Math.hypot(x - STAGE[0], z - STAGE[1]); if (gear) { for (const w of cast) w.update(dt, eye, 70); if (cast[1]?.fig?.root) cast[1].fig.root.visible = !sing; many.update(dt, performance.now() / 600); if ((bar -= dt) <= 0) { bar = 4.8; const n = song(), part = Math.floor(t0 / 4.8) % 6; if (sing || part < 5) Snd.bars(sing ? 777 + n : n, part, sing ? 0.75 : loud()); else Snd.applause(loud() * 0.9); } }
      if ((slow -= dt) > 0) return; slow = 1; if (d < 420) tell(S); if (on() && d < 300) { open(); const k = ctx.clock.dayNumber + ':' + Math.floor(ctx.hour * 3); if (k !== key) { key = k; many.set(crowd()); } } else if (!sing) shut();
    },
    at(x, z) {
      if (z < -2750 || z > -2520) return null; if (near(x, z, READ, 2.6)) return { text: 'Read: the wall', fn: () => title('Hinterlandmauer', 'From 1961 to 1989 the border between East and West Berlin ran through this park. This is what is left of the rear wall on the eastern side. Between it and the wall towards the west lay the border strip, with a patrol road, lamps and watchtowers. People were shot dead along this border. The park was opened in 1994, five years after the border.', 17000) };
      for (let i = 0; i < 2; i++) if (near(x, z, SWINGS[i], 3)) return { text: 'Sit on the big swing', fn: () => mount(i) };
      if (on() && near(x, z, [MIKE[0], MIKE[2]], 6.5)) return { text: '🎤 Step forward and sing', fn: go }; if (near(x, z, STAGE, 8)) return { text: 'Amphitheatre', fn: () => title('Amphitheatre', on() ? 'He came with a bicycle, a battery and two loudspeakers, and asked who dares.' : 'Nine rows of stone and nobody on them. On Sundays from April to October, three to seven in the afternoon, people stand down here and sing in front of everybody. Not when it rains.', 8500) }; return null;
    },
    sleep() { shut(); many.dispose(); root.removeFromParent(); sing = swing = null; }, status: () => ({ karaoke: on(), crowd: many.L.length }),
  };
}
