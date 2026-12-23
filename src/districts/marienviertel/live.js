// Berlin Life — marienviertel/live: what you can do here. Into St. Marienkirche (nave.js), sit on the rim of the Neptunbrunnen, throw a coin (once a day), read the boards. The bell strikes the hour, the clock on the tower shows the time of the game.
// save: { dance, organ, sat, coin, coins, rim, rims }
import { NIGHT, TIME, TAU, PI, near, clamp } from './lib.js';
import { THREE, M } from '../kit.js';
import { CHURCH, DOOR, DOOR_YAW, BOARD, O } from './church.js';
import { NEPTUN, N, TURN, READ, atBasin, running, tell } from './square.js';
import { Marien } from './nave.js';
import { Snd } from './sounds.js';

export function create(ctx) {
  const S = ctx.city.stream, title = (t, l, ms = 11000) => ctx.title().show(t, l, ms); let slow = 0, hour = Math.floor(ctx.hour), px = 0, pz = 0;
  const open = () => ctx.hour >= 10 && ctx.hour < 18;
  // ── The rim ──
  const turn = (x, z) => Math.atan2(z - N[1], x - N[0]) + TURN, wet = () => running(ctx.season.month, ctx.hour); let coin = null;
  const sit = (x, z) => { const q = Math.round((turn(x, z) - PI / 4) / (PI / 2)), a = PI / 4 + q * PI / 2 - TURN, C = Math.cos(a), s = Math.sin(a), to = Math.atan2(-C, -s); if (ctx.save.rim !== ctx.clock.dayNumber) { ctx.save.rim = ctx.clock.dayNumber; ctx.save.rims = (ctx.save.rims || 0) + 1; ctx.store(); ctx.time(5); title('On the rim', wet() ? ['Red granite, warm from the sun. Behind you four rivers talk at the same time.', 'A fine rain on your neck whenever the wind turns. You stay.', 'From here the church and the television tower stand next to each other like two people waiting for the same tram.'][ctx.save.rims % 3] : 'The water is off for the winter. The crocodile looks as if it had forgotten what it wanted to say.', 8000); }
    ctx.ground().act = { n: 'rim', x: N[0], z: N[1], yaw: 0, t: 0, look: 0, f: t => { const k = Math.min(1, t / 1.2), e = k * k * (3 - 2 * k), r = 10.3 - e * 1.45; return { x: C * r, y: 1.62 + 0.18 * e + Math.sin(t * 0.8) * 0.006, z: s * r, turn: to - PI, pitch: 0.02, end: t > 45 }; } }; };
  const toss = (x, z) => { if (!ctx.pay(10, 'the Neptunbrunnen')) return; const l = Math.hypot(x - N[0], z - N[1]) || 1, d = [(x - N[0]) / l, (z - N[1]) / l]; ctx.save.coin = ctx.clock.dayNumber; const n = (ctx.save.coins = (ctx.save.coins || 0) + 1); ctx.store(); coin ||= { m: new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 10).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(200 * 3).fill(0.75), 3)), M.metal()) }; Object.assign(coin, { t: 0, a: [x - d[0] * 0.6, 1.35, z - d[1] * 0.6], b: [N[0] + d[0] * 5.6, 0.8, N[1] + d[1] * 5.6] }); ctx.city.root.add(coin.m); Snd.coin(); if (n === 1) ctx.rep(1, 'Neptune owes you one'); title('Ten cents', wet() ? ['Neptune does not look. He has seen a lot of ten cents.', 'It goes past the turtle and lies next to a button and a Polish grosz.', 'You wished for something. Nobody has ever come back to complain here, says the man with the pretzels.', 'Plop. The seal goes on spouting.'][n % 4] : 'No water. It jumps twice on the stone and lies there. That counts too.', 7500); };

  return {
    update(dt, eye, x, z, night) {
      px = x; pz = z; NIGHT.value = night; TIME.value = (TIME.value + dt) % 600; if (coin?.m.parent) { coin.t += dt / 0.7; const { t, a, b, m } = coin; if (t > 1) m.removeFromParent(); else { m.position.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 4 * 1.1 * t * (1 - t), a[2] + (b[2] - a[2]) * t); m.rotation.x = t * TAU * 3; } } if ((slow -= dt) > 0) return; slow = 0.5; if (tell(S) && ctx.city.life?.grass) ctx.city.life.grass.at = null; { const u = ctx.city.marks?.live.get(NEPTUN)?.userData; if (u?.water) { const w = wet(); u.water[0].visible = u.water[1].visible = w; u.bush.visible = Math.hypot(x + 85, z + 40) < 240; } } ctx.city.marks?.live.get(CHURCH)?.userData.clock?.userData.show(ctx.clock.minute % 1440, night);
      const H = Math.floor(ctx.hour); if (H !== hour) { const one = (H - hour + 24) % 24 === 1; hour = H; const d = Math.hypot(px - O[0], pz - O[1]); if (one && d < 260 && H >= 8 && H <= 21) Snd.bell(H % 12 || 12, 0.13 * clamp(1 - d / 260) ** 1.4); }
    },
    at(x, z) {
      if (near(x, z, BOARD, 2.6)) return { text: 'Read: St. Marienkirche', fn: () => title('St. Marienkirche', 'First named in 1292, and still a parish church today. The foot of the walls is of fieldstone, the rest of brick. The green top of the tower was put on in 1789 and 1790 after a design by Carl Gotthard Langhans, who was building the Brandenburg Gate at the same time. All round it stood the narrow streets of the Marienviertel. They were cleared away after the war, for the open space you are standing in.', 17000) };
      if (near(x, z, DOOR, 3.8)) return open() ? { text: '⛪ St. Marienkirche', fn: () => ctx.enterRoom(() => new Marien(ctx), 'St. Marienkirche', { x: DOOR[0], z: DOOR[1], yaw: DOOR_YAW }) } : { text: '⛪ St. Marienkirche: 10 to 18', fn: () => title('St. Marienkirche', 'Closed. Open every day from ten in the morning until six.', 6000) };
      if (near(x, z, READ, 2.6)) return { text: 'Read: Neptunbrunnen', fn: () => title('Neptunbrunnen', 'Reinhold Begas finished it in 1891, and it stood in front of the palace, on the other side of the river. The city gave it to the emperor. Since 1969 it has been here. The four women on the rim are the Rhine, the Elbe, the Oder and the Vistula. The Vistula carries wood, the Rhine a net and grapes.', 15000) };
      if (atBasin(x, z) && !near(x, z, [-106, -31], 3)) { const a = turn(x, z), off = Math.abs(Math.sin(a * 2)); return off < 0.5 && ctx.save.coin !== ctx.clock.dayNumber ? { text: '🪙 Throw a coin · €0.10', fn: () => toss(x, z) } : { text: 'Sit on the rim', fn: () => sit(x, z) }; }
      return null;
    },
    sleep() { coin?.m.removeFromParent(); }, status: () => ({ open: open() }),
  };
}
