// Berlin Life — koenigsheide/live: what you can do here. The park railway (dienst.js) · a morning at the stable and one lap on the jog cart (renn.js) · birds with binoculars at the Baggersee,
// swimming in the lake of the FEZ (see.js) · the organ of 1755 and the hall of the museum (rooms.js) · the model park on your knees · an evening outside the fence of the stage · the top row
// of the old grandstand. Everything follows clock, weekday and season.
// save: { rounds, best, lok, duty, stall: { day, n }, laps, birds, birdDay, organ, mini, park, zaun }
import { THREE, Build, M } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { season } from '../../state/Season.js';
import { Timetable as TT } from '../../state/Timetable.js';
import { Track, Train, ambient, backIn, running, service, onTrack, EVERY, TIMES } from './bahn.js';
import { lineside, Lantern, WUHL_YAW } from './halt.js';
import { Duty, rank } from './dienst.js';
import { Morning, STABLE_DOOR, TRIB } from './renn.js';
import { Lake, SEAT, BADESTELLE } from './see.js';
import { Hall, Kirche } from './rooms.js';
import { MUS_DOOR, MUSEUM, KIRCHE_DOOR, KIRCHE_YAW, THEATER_DOOR, STEIN } from './karlshorst.js';
import { noThings, PARK_BOX, PARK, TOR_MINI, KASSE, ZAUN, BUEHNE, FEZ, BRUNNEN } from './heide.js';
import { clearTrees, eur, rnd, PI, TAU, clamp } from './lib.js';
import { Snd } from './sounds.js';

export const ITEMS = [['kh-loch', 'Punched ticket of the park railway', 450, '🎫'], ['kh-eis', 'Two scoops from the Prinzenviertel', 340, '🍨'], ['kh-wurst', 'Bockwurst from the grandstand', 380, '🌭']];
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, hm = m => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
/** Points on the platform at Wuhlheide, u metres along it. */
const PL = u => [9757.7 + 0.8058 * u + 0.72, 5870.3 + 0.5922 * u - 0.98], CAB = PL(9), SEATS = PL(20), TAIL = PL(35), STAND = [7772.5, 5082.6], TOP = [7762.4, 5087.6];

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Koenigsheide'; ctx.city.root.add(root); const S = ctx.city.stream, C = ctx.clock, save = ctx.save, title = (t, l, ms = 7500) => ctx.title().show(t, l, ms), me = ctx.game.player;
  const track = new Track(root), duty = new Duty(ctx, root), stable = new Morning(ctx, root), lake = new Lake(ctx, root); root.add(lineside()); duty.lantern = new Lantern(root, 9377.4, 6121.2, 0.3); let px = 0, pz = 0, slow = 0, bahn = null, mila = null, fans = null, water = null, beat = 0, beatN = 0, timer = 0;
  const wd = () => C.weekday, h = () => ctx.hour, on = () => running(wd(), h()), sec = () => TT.S;

  // ── Wuhlheide station ──
  const wait = n => { ctx.time(n); TT.again?.(); ctx.say(`It comes round the bend at ${hm(C.minute)}`); };
  function station(x, z) {
    const s = on(); if (!s) { const t = service(wd()); if (!near(x, z, SEATS, 7) && !near(x, z, TAIL, 5) && !near(x, z, CAB, 5)) return null; return { text: t ? `🚂 Park railway: from ${t.hours[0]} to ${t.hours[1]}` : '🚂 Park railway: no trains today', fn: () => title('Parkeisenbahn Wuhlheide', TIMES[season.md >= 320 && season.md <= 1031 ? 'season' : season.md >= 1201 && season.md <= 1223 ? 'santa' : 'school'], 9000) }; }
    const c = near(x, z, CAB, 3.6), a = near(x, z, SEATS, 4.6), t = near(x, z, TAIL, 5.2); if (!c && !a && !t) return null; const b = backIn(sec()); if (b > 0) { const n = Math.ceil(b / 60); return { text: `⏱ The train is in the forest · wait ${n} min`, fn: () => wait(n) }; }
    const no = Math.floor(sec() / EVERY) + 1; if (t) return { text: s.k === 'school' ? '📯 Training run: on duty as conductor' : '📯 On duty as conductor', fn: () => duty.start('cond', s, no) }; if (c) return (save.rounds || 0) >= 2 ? { text: '🚂 Into the cab', fn: () => duty.start('lok', s, no) } : { text: 'The engine', fn: () => title('Two rounds first', `“Whoever wants to drive has to know what it is like at the other end,” says Frau Petzold. In the service book you are ${rank(save.rounds || 0)}.`) };
    const p = s.k === 'santa' ? 600 : 450; return s.k === 'school' ? { text: 'Training run: play a passenger', fn: () => duty.start('pass', s, no) } : { text: `🎫 Once round the forest · ${eur(p)}`, fn: () => { if (ctx.pay(p, 'the park railway')) duty.start('pass', s, no); } };
  }
  // ── Model park: April to October ──
  const parkOpen = () => season.month >= 4 && season.month <= 10 && h() >= 10 && h() < 17, kneel = () => { save.mini = (save.mini || 0) + 1; ctx.store(); const G = ctx.ground(), a = 0.55, x = TOR_MINI[0] + Math.sin(a) * 2.7, z = TOR_MINI[1] + Math.cos(a) * 2.7; hold({ n: 'mini', x, z, yaw: a, t: 0, f: t => { const k = Math.min(1, t / 1.4), e = k * k * (3 - 2 * k); return { x: Math.sin(t * 0.22) * 0.16 * e, y: 1.6 - e * 1.2, z: -e * 0.9, turn: PI, pitch: 0.02 * e }; } }, 'Get up again'); void G; title('Unter den Linden, without a queue', save.mini === 1 ? 'From down here it is twenty-six metres high again. A beetle walks through the middle, where once only the Kaiser was allowed to.' : 'No bus tours today. Only grass, and a very large bee over the Pariser Platz.', 8000); };
  /** The eyes stay somewhere until you press the button. */
  function hold(act, text) { const G = ctx.ground(); if (!G.kzAt) { const own = G.at.bind(G); G.kzAt = true; G.at = (x, z) => { const b = G.act?.kz?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.kz = () => ({ text, fn: () => G.stop() }); G.act = act; }
  // ── The stage: concerts on Fridays and Saturdays from mid May to mid September, heard from outside ──
  const concert = () => season.md >= 515 && season.md <= 915 && (wd() === 4 || wd() === 5) && h() >= 19 && h() < 22.5;
  const fence = () => { if (save.zaun !== C.dayNumber) { save.zaun = C.dayNumber; ctx.rep(1, ''); } ctx.store(); ctx.time(25); title('Outside the fence', ['From here you hear the bass, the people, and every third word. Somebody next to you sings the other two.', 'Seventeen thousand sing in there. Out here fourteen, but with more conviction.', 'A man has brought a folding chair and a cushion. “Best seats,” he says. “And I am home before all of them.”', 'Between two songs you hear an owl. It is not in time.'][C.dayNumber % 4], 8500); };

  const seat = () => { hold({ n: 'stand', x: TOP[0], z: TOP[1], yaw: 0, t: 0, f: () => ({ x: 0, y: 8.6, z: 0, turn: PI / 2 - 0.27, pitch: -0.12 }) }, 'Down again'); title('Top row', h() < 10 ? 'Two carts in the mist, and nobody who shouts. Whoever sat here in 1935 had a hat.' : 'Twelve hundred metres of sand and one man with a rake. He has been at it since this morning, or since 1945.', 8500); };
  const jets = () => { const g = new THREE.Group(), k = new Build(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.4 + i * 0.42, y = 5.9 - i * 0.55; for (let j = 0; j < 5; j++) { const q = a + j * TAU / 5, P = [0, 1, 2, 3].map(n => [Math.cos(a) * r + Math.cos(q) * n * 0.5, Math.max(0.35, y + 0.5 * n - 0.62 * n * n), Math.sin(a) * r + Math.sin(q) * n * 0.5]); for (let n = 0; n < 3; n++) k.bar('#e6f1f4', P[n], P[n + 1], 0.05); } } g.add(k.mesh(M.clear(), false)); g.position.set(BRUNNEN[0], 0, BRUNNEN[1]); root.add(g); return g; };
  const drop = g => { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); return null; };

  return {
    duty, stable, lake,
    update(dt, eye, x, z, night) {
      px = x; pz = z; duty.update(dt, eye); duty.lantern.update(dt); stable.update(dt, eye, x, z, h()); lake.update(dt, x, z); const rail = x > 8450 && z > 5600; if (rail) track.update(x, z);
      if (bahn && !duty.on) { const q = ambient(bahn, sec()); bahn.update(dt, q.v, eye); } mila?.update(dt, eye, 60); if (fans) fans.update(dt);
      const c = concert(), d = Math.hypot(x - BUEHNE[0], z - BUEHNE[1]); if (c && d < 420 && (beat -= dt) < 0) { beat = 0.52; Snd.bowl(beatN++); }
      if ((slow -= dt) > 0) return; slow = 0.8; if (rail) { clearTrees(S, x, z, 190, (a, b) => onTrack(a, b, 2.4)); } if (near(x, z, PARK, 420)) noThings(S, PARK_BOX); if (near(x, z, TRIB, 420)) clearTrees(S, 7966, 5090, 330, (a, b) => trackSand(a, b));
      const s = on(), k = s && (s.k === 'santa' || wd() === 6) ? 's' + s.k : s ? 'd' : ''; if (bahn && (!rail || duty.on || bahn.key !== k)) { bahn.drop(); bahn = null; } if (!bahn && k && rail && !duty.on) { bahn = new Train(root, { steam: k !== 'd', santa: s.k === 'santa', seed: C.dayNumber % 97, full: s.k === 'school' ? 0.15 : 0.5 }); bahn.key = k; }
      const m = s && near(x, z, SEATS, 110); if (m && !mila) mila = new Walker(root, { x: PL(28)[0], y: 0.35, z: PL(28)[1], yaw: WUHL_YAW + PI, kind: 'f_stripe', seed: 9905 }); else if (!m && mila) { mila.drop(); mila = null; }
      const f = c && near(x, z, ZAUN, 200); if (f && !fans) { fans = new StillCrowd(root, { max: 16, shadow: false }); fans.set(Array.from({ length: 14 }, (_, i) => [ZAUN[0] + 3.2 + rnd(i) * 7, 0.1, ZAUN[1] - 9 + i * 1.4 + rnd(i, 1), -PI / 2 + (rnd(i, 2) - 0.5) * 0.8, i % 3 === 0 ? 'dance' : i % 3 === 1 ? 'talk' : 'floor', i * 3 + 1])); } else if (!f && fans) { fans.dispose(); fans = null; }
      const w = season.month >= 5 && season.month <= 9 && h() >= 9 && h() < 21 && near(x, z, BRUNNEN, 260); if (w && !water) water = jets(); else if (!w && water) water = drop(water); void night;
    },
    at(x, z) {
      if (duty.on || stable.ride) return null;
      if (z > 5600) {
        if (x > 9700) return station(x, z);
        if (near(x, z, KASSE, 4)) return parkOpen() ? save.park === C.dayNumber ? { text: 'Modellpark: come in', fn: () => title('Modellpark', 'Berlin and Brandenburg at one to twenty-five. You are forty-four metres tall today. Please mind the churches.') } : { text: `🏰 Modellpark · ${eur(450)}`, fn: () => { if (ctx.pay(450, 'the model park')) { save.park = C.dayNumber; ctx.store(); title('Modellpark', 'Berlin and Brandenburg at one to twenty-five. You are forty-four metres tall today. Please mind the churches.'); } } } : { text: '🏰 Modellpark: closed', fn: () => title('Modellpark', 'April to October, 10 to 17. In winter the cathedrals wear plastic sheets.') };
        if (near(x, z, TOR_MINI, 3.4)) return { text: 'Kneel down in front of the gate', fn: kneel }; if (near(x, z, ZAUN, 9)) return concert() ? { text: '🎶 Stay and listen (25 min)', fn: fence } : { text: 'Parkbühne Wuhlheide', fn: () => title('Parkbühne Wuhlheide', 'Concerts are on Friday and Saturday evenings in summer. Now a blackbird has the stage, all seventeen thousand seats, and no support act.') };
        if (Math.hypot(x - BADESTELLE[0], z - BADESTELLE[1]) < 170 && lake.swimming(h())) for (let k = 0; k < 8; k++) if (S.nav(x + Math.sin(k * 0.785) * 2.6, z + Math.cos(k * 0.785) * 2.6) === 4) return { text: '🏊 Swim in the Badesee', fn: () => lake.swim(x, z) };
        return null;
      }
      if (x < 8250) {
        if (near(x, z, STABLE_DOOR, 4.6)) return stable.at(h()); if (near(x, z, STAND, 6)) return { text: 'Up to the top row', fn: seat }; if (near(x, z, STEIN, 3.6)) return { text: 'Read the stone', fn: () => title('Kolonie Karlshorst', 'Founded on 25 May 1895. Four of the first houses still stand in this street: numbers 3, 7, 8 and 10.', 9000) };
        if (near(x, z, KIRCHE_DOOR, 3.6)) { const o = wd() >= 3 && h() >= 11 && h() < 17; return o ? { text: '⛪ Into the church', fn: () => ctx.enterRoom(() => new Kirche(ctx, h() >= 14), 'Zur frohen Botschaft', { x: KIRCHE_DOOR[0], z: KIRCHE_DOOR[1], yaw: KIRCHE_YAW }) } : { text: '⛪ Church: closed', fn: () => title('Zur frohen Botschaft', 'Open from Thursday to Sunday, 11 to 17. The organist is in from two o’clock.') }; }
        if (near(x, z, THEATER_DOOR, 5)) return { text: 'Theater Karlshorst', fn: () => title('Theater Karlshorst', 'Opened in 1949 as the Haus der Offiziere of the Soviet troops. The doors are shut. If you put your ear to them you hear a very large room.', 9000) }; return null;
      }
      if (near(x, z, MUS_DOOR, 4)) return wd() >= 1 && h() >= 10 && h() < 18 ? { text: 'Museum Berlin-Karlshorst · the hall', fn: () => ctx.enterRoom(() => new Hall(ctx), 'Museum Berlin-Karlshorst', { x: MUS_DOOR[0], z: MUS_DOOR[1], yaw: Math.atan2(MUS_DOOR[0] - MUSEUM[0], MUS_DOOR[1] - MUSEUM[1]) }) } : { text: 'Museum Berlin-Karlshorst: closed', fn: () => title('Museum Berlin-Karlshorst', 'Tuesday to Sunday, 10 to 18. Entry is free.') };
      if (near(x, z, SEAT, 3.6) && lake.g) return h() > season.rise && h() < season.down ? { text: '🔭 Sit down with the binoculars (25 min)', fn: () => lake.sit() } : { text: '🔭 Too dark for birds', fn: () => ctx.say('Something in the reeds disagrees') }; return null;
    },
    sleep() { clearTimeout(timer); duty.drop(); stable.drop(); lake.clear(); track.drop(); bahn?.drop(); mila?.drop(); fans?.dispose(); if (water) drop(water); duty.lantern.drop(); root.removeFromParent(); root.traverse(o => o.isMesh && o.geometry?.dispose()); },
    status: () => ({ duty: duty.on ? `${duty.on.kind} ${duty.on.state} ${duty.on.i} s ${duty.on.s.toFixed(0)} v ${duty.on.v.toFixed(1)} ${duty.on.got}/${duty.on.max}` : null, train: bahn ? Math.round(bahn.s) : null, track: track.live.size, at: [Math.round(px), Math.round(pz)] }),
  };
}
const trackSand = (x, z) => { const u = (x - 7967) * Math.cos(0.42) - (z - 5090) * Math.sin(0.42), v = (x - 7967) * Math.sin(0.42) + (z - 5090) * Math.cos(0.42); const r = (u / 128) ** 4 + (v / 272) ** 4; return r < 1.02 && (u / 96) ** 4 + (v / 238) ** 4 > 1; };
void clamp; void FEZ;
