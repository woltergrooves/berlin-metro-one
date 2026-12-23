// Berlin Life — Friedrichshain: what moves and what you can do while you are here. Wakes up with the district (docs/DISTRICTS.md, create).
import { THREE } from '../kit.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { NIGHT, city, rnd } from './mats.js';
import { Gallery, blocks as wallBlocks } from './wall.js';
import { BRIDGE, blocks as bridgeBlocks } from './bridge.js';
import { PLANT, DOOR_V, CONE, coneR, PANES, TABLES, PUMPS, doorAt, blocks as workBlocks } from './works.js';
import { Booth } from './music.js';
import { Club } from './club.js';
import { link, QUEUE, TAIL, isNight, isOpen, nightNo } from './story.js';

const PI = Math.PI, DOOR = doorAt(0.6), DRUM = city(PLANT, -44.4, 19), BARS = [3126.2, 1446.1], DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export function create(ctx) {
  const root = ctx.city.root, S = ctx.city.stream, gallery = new Gallery(root), booth = new Booth(), g = new THREE.Group(); g.name = 'Fhain_Live'; root.add(g); link.ctx = ctx; let room = null, t = 0, slow = 0, wasIn = false, px = 0, pz = 0, said = 0;
  const crowd = new StillCrowd(g, { max: 90, shadow: false }), groups = [wallBlocks(), bridgeBlocks(), workBlocks()], set = new WeakMap();
  let who = '';
  const club = () => (ctx.save.club ||= {}), seen = i => { const c = club(); c.wall ||= []; if (!c.wall.includes(i)) { c.wall.push(i); ctx.store(); } return c.wall.length; };
  link.enter = () => { const s = club(), n = nightNo(); if (s.last !== n) { s.last = n; s.visits = (s.visits || 0) + 1; ctx.store(); } const make = () => (room = new Club({ ctx, booth, night: n, mode: 'guest', free: s.job === n || (s.jobs || 0) > 0 && s.slot > 0, kolbe: (ctx.life2()?.save?.people?.kolbe?.k?.part || 0) > 4 })); if (s.job === n) ctx.save.job = { night: n, mood: s.mood || 0 }; ctx.enterRoom(make, 'Dritte Schicht' + '\u200b'.repeat(n % 9), { x: DOOR.x, z: DOOR.z, yaw: DOOR.yaw }); };
  /** Walls to bump into belong to a tile and go when it goes. */
  const walls = (x, z) => { groups.forEach((L, k) => { for (const q of L) { if (Math.hypot(q[0] - x, q[1] - z) > 160) continue; const a = S.tileAt(q[0], q[1]); if (!a?.done) continue; let w = set.get(a); if (!w) set.set(a, (w = new Set())); if (w.has(k + ':' + q[0] + q[1] + q[2] + q[3])) continue; if (S.block(...q)) w.add(k + ':' + q[0] + q[1] + q[2] + q[3]); } }); };
  const people = (x, z) => {   // who stands, sits and lies about at the place you are
    const h = ctx.hour, C = ctx.season, L = [], warm = C.temp > 12 && C.rain < 0.1; let k = ''; if (Math.hypot(x - PLANT.x, z - PLANT.z) < 130 && isOpen()) { k = 'q' + Math.floor(h * 2); const n = h > 22 || h < 4 ? 11 : h < 5.5 ? 6 : 2; for (const q of QUEUE.slice(0, n)) if (Math.hypot(q[0] - x, q[1] - z) > 0.7) L.push([q[0], 0.1, q[1], q[2], q[3], q[4]]); }
    else if (Math.hypot(x - 3112, z - 1450) < 110 && warm && (h > 15 || h < 1)) { k = 'g' + Math.floor(h * 2); const f = Math.min(1, Math.max(0.25, 1 - Math.abs(h - 20.5) / 6)) * (ctx.clock.weekday > 3 ? 1 : 0.7); TABLES.forEach(([a, b, y], i) => { for (const s of [-1, 1]) for (const u of [-0.7, 0, 0.7]) if (rnd(i * 7 + u * 3, s, Math.floor(h * 2)) < f * 0.72) { const c = Math.cos(y), e = Math.sin(y); L.push([a + u * c + s * 0.62 * e, 0.1, b - u * e + s * 0.62 * c, y + (s > 0 ? PI : 0), 'sit', i * 13 + Math.round(u * 10) + s * 5]); } }); for (let i = 0; i < 9 * f; i++) L.push([3123.8 - rnd(i, 1) * 3, 0.1, 1440.5 + i * 1.35, 1.9 + rnd(i, 2), i % 2 ? 'talk' : 'stand', i * 41]); }
    else if (Math.hypot(x - 3480, z - 1030) < 120 && warm && C.temp > 16 && h > 11 && h < 21.5) { k = 'b' + Math.floor(h); for (let i = 0; i < 190 && L.length < 60; i++) { const a = 3452 + rnd(i, 5) * 62, b = 1006 + rnd(i, 6) * 56; if (S.nav(a, b) !== 5 || rnd(i, 7) > 0.75 || !S.free(a, b, 0.5)) continue; const y = rnd(i, 8) * 6.28; L.push([a, 0.1, b, y, 'floor', i * 17]); if (rnd(i, 9) > 0.4) L.push([a + Math.sin(y + 0.5) * 1.05, 0.1, b + Math.cos(y + 0.5) * 1.05, y + PI, 'floor', i * 19]); } }
    if (k && k + L.length === who) return; who = k ? k + L.length : ''; crowd.set(L);
  };
  const climb = () => { if (!ctx.pay(600, 'the climb')) return; const T = 23, a0 = 1.35 + 0.7, top = 16.6; ctx.time(20); ctx.ground().act = { n: 'climb', x: CONE.x, z: CONE.z, yaw: 0, t: 0, f: s => { const up = Math.min(1, s / T), down = Math.max(0, Math.min(1, (s - T - 10) / 7)), h = top * (up * (1 - down)) + (up < 1 ? Math.sin(s * 4.2) * 0.05 : 0), a = a0 + Math.sin(up * 5) * 0.5, r = coneR(h + 1.2) + 0.52 + Math.sin(down * PI) * 1.6, o = Math.min(1, Math.max(0, (s - T) / 2.2)) * (1 - Math.min(1, Math.max(0, down * 4))); return { x: Math.sin(a) * r, y: h + 1.62, z: Math.cos(a) * r, turn: a - PI + o * PI, pitch: up < 1 ? 0.5 : o * -0.1, end: down >= 1 }; } }; ctx.say('🧗 Left hand, right foot. Do not look down yet'); const c = club(); c.climb = (c.climb || 0) + 1; ctx.store(); if (c.climb === 1) ctx.rep(1); };
  return {
    update(dt, eye, x, z, night) {
      px = x; pz = z; NIGHT.value = night; t += dt; gallery.update(dt, x, z, night); if ((slow -= dt) <= 0) { slow = 0.7; walls(x, z); people(x, z); }
      crowd.update(dt); if (room && wasIn === false && ctx.game.player.__walkInside) wasIn = true;
      // the works at night: you hear the floor through the wall before you see the door
      const d = Math.hypot(DOOR.x - x, DOOR.z - z), on = isOpen(); if (room?.set) { room.set = null; room.mode = 'guest'; booth.stop(); ctx.say('🎚️ You walked away from the desk. Juno has taken over'); } if (on && d < 95) { booth.house(true); booth.place(0.5 * (1 - d / 95) ** 2, d < 5 ? 0.16 : 0.05); booth.update(dt); } else if (booth.auto && !ctx.game.player.__walkInside) booth.stop();
      const p = on ? 0.05 + booth.pulse * 0.5 : 0, c = booth.lead?.track?.c || '#ff6a3c'; if (d < 500 || said) { PANES.emissive.set(on ? c : '#ffb46a').multiplyScalar(on ? (booth.live ? p : 0.12 + 0.1 * Math.sin(t * 3)) : night * 0.05); said = d < 500; }
    },
    at(x, z) {
      const s = ctx.save.club || {}, n = nightNo(), d = Math.hypot(DOOR.x - x, DOOR.z - z);
      if (d < 2.2) { if (isOpen()) return s.pass === n ? { text: 'Go in · Dritte Schicht', fn: () => link.enter() } : { text: 'Red door. Ask Wanda first', fn: () => ctx.say('🚪 There is no handle on this side. There is Wanda') }; return { text: 'Read the note on the red door', fn: () => ctx.title().show('Dritte Schicht', isNight() ? `Tonight the works are asleep. Next shift: ${DAYS[3]}, 22:00.` : 'Night shift Thursday to Sunday, 22:00 to 7:00. No list, no pictures, no hurry.', 6500) }; }
      if (isOpen() && Math.hypot(TAIL[0] - x, TAIL[1] - z) < 2.6 && s.queued !== n && s.pass !== n && s.no !== n) return { text: 'Stand in line (25 min)', fn: () => { const c = club(); c.queued = n; ctx.store(); ctx.time(25); ctx.say('🧍 “First time?” asks the one in front. “Juno plays. When Juno plays, the needle goes up to 52.”'); setTimeout(() => ctx.say('🚪 You are at the front. Go and talk to Wanda'), 5200); } };
      if (Math.hypot(DRUM[0] - x, DRUM[1] - z) < 1.7) return { text: 'Buy ear plugs · €2.00', fn: () => { if (ctx.pay(200, 'ear plugs')) { ctx.give('ohrstoepsel'); ctx.say('🎧 Yellow. You still hear everything, only longer'); } } };
      const e = Math.hypot(CONE.x - x, CONE.z - z); if (e > 5 && e < 9.4 && ctx.hour > 9 && ctx.hour < 22) { const a = Math.atan2(x - CONE.x, z - CONE.z); if (Math.abs(Math.atan2(Math.sin(a - 1.35), Math.cos(a - 1.35))) < 1.1) return ctx.season.rain > 0.3 ? { text: 'Too wet to climb today', fn: () => ctx.say('🧗 “Wet concrete. Come back when it is boring outside.”') } : { text: 'Climb the bunker · €6.00', fn: climb }; }
      if (Math.hypot(BARS[0] - x, BARS[1] - z) < 2.6 && (ctx.hour > 14 || ctx.hour < 1)) return ctx.season.temp > 12 ? { text: 'A beer from the container · €4.20', fn: () => { if (ctx.pay(420, 'the beer')) { ctx.give('bier'); ctx.time(5); ctx.say(['🍺 “Deposit is in it. Table is where there is room.”', '🍺 “Not cold? Then drink slower. No, faster.”', '🍺 “To the railway. It built this and never came to collect it.”'][Math.floor(rnd(ctx.clock.dayNumber, Math.floor(ctx.hour)) * 3)]); } } } : { text: 'Mulled apple juice · €3.50', fn: () => { if (ctx.pay(350, 'the apple juice')) { ctx.time(5); ctx.say('🍎 Hot. You hold it more than you drink it'); } } };
      for (const [a, b] of PUMPS) if (Math.hypot(a - x, b - z) < 1.8) return { text: 'Work the pump', fn: () => { const c = club(), fresh = c.pump !== ctx.clock.dayNumber; c.pump = ctx.clock.dayNumber; ctx.store(); ctx.time(4); if (fresh) ctx.rep(1); ctx.say(!fresh ? '💧 The tree has had enough for today' : ctx.season.temp > 22 ? '💧 Forty strokes, one bucket, one happy lime tree. A dog queues up' : '💧 It coughs, it groans, then it remembers what it is for'); } };
      const p = gallery.at(x, z); if (p) return { text: 'Look at the picture', fn: () => { const k = seen(p.i); ctx.title().show(p.m[0], p.m[1], 6500); if (k === 10) ctx.rep(2, 'Ten pictures, and you stopped for every one'); if (k === 40) ctx.rep(4, 'Forty pictures. The Wall knows you'); } };
      const c = Math.cos(BRIDGE.yaw), q = Math.sin(BRIDGE.yaw), u = (x - BRIDGE.x) * c - (z - BRIDGE.z) * q, v = (x - BRIDGE.x) * q + (z - BRIDGE.z) * c; if (Math.abs(u) < 9 && v > 8 && v < 10.6) return { text: 'Lean on the railing', fn: () => { ctx.time(3); ctx.title().show(ctx.hour < 5 || ctx.hour > 21 ? 'The river at night' : 'The river', ctx.hour < 5 || ctx.hour > 21 ? 'All the lights are in it twice. One of each is yours.' : 'It comes from the Lusatian hills and has all the time in the world.', 6000); } };
      return null;
    },
    status: () => ({ club: { open: isOpen(), night: nightNo(), house: booth.auto, live: booth.live, vol: +booth.vol.toFixed(2) }, wall: gallery.done, people: crowd.L.length, at: [Math.round(px), Math.round(pz)] }),
    sleep() { gallery.drop(); booth.drop(); crowd.dispose(); g.removeFromParent(); link.enter = null; link.ctx = null; },
  };
}
