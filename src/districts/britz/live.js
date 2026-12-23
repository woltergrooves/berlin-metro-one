// Berlin Life — britz/live: what you can do here. The flat in the horseshoe (flat.js): scrape, mix, paint, four days · the Infostation with the model · up the Ideal-Hochhaus with
// Frau Kossack (roof.js) · the park railway (bahn.js) · the mill: ask, buy, let the brake go when there is wind · goats, sheep and geese on the paddock of the estate that come when you have
// feed · the sundial, which is right, and says by how much your clock is not · two street pumps · a way through the horseshoe. Everything follows clock, weekday, wind and season.
// save: { flat, bahn, roof, seenRoof, mill, goats: { n, day }, dial, pump }
import { Build, M, THREE } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { season } from '../../state/Season.js';
import { clamp, eur, hhmm, mix, rnd, PI, TAU } from './lib.js';
import { door, OUT, INN, PASS } from './taut.js';
import { SPOT, pump, VILLAGE_MARKS, MILL } from './village.js';
import { IDEAL_DOOR } from './towers.js';
import { DIAL, solar, bloom, BEDS } from './garten.js';
import { Bahn } from './bahn.js';
import { Roof } from './roof.js';
import { Flat } from './flat.js';
import { Info, Mill } from './rooms.js';
import { ROOMS } from './layers.js';
import { Snd } from './sounds.js';

export const ITEMS = [['br-kuchen', 'Plum cake from the third staircase', 320, '🍰'], ['br-brot', 'Bread from the Britzer Mühle', 480, '🍞'], ['br-mehl', 'Mill flour, one kilo', 290, '🌾'], ['br-futter', 'Paper bag of goat feed', 100, '🥕']];
const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, FLAT = door(2), INFO = [2640.4, 7922.6], PUMPS = [[2469.4, 8015.6, 0.9], [SPOT.pump[0], SPOT.pump[1], 0.6]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** The fence of the paddock, four corners, and the place where you lean on it. */
const PEN = [[1908.8, 8237], [1944.6, 8264.9], [1935.1, 8277.2], [1899, 8249.3]], FEED = [1928.6, 8251.2], IDEAL_AT = [IDEAL_DOOR[0], IDEAL_DOOR[1]];

/** One animal of boxes and balls, looking to +z. kind 0 goat, 1 sheep, 2 goose. */
function beast(kind, col, dark) {
  const k = new Build(); if (kind === 2) { k.add(new THREE.SphereGeometry(0.2, 12, 8).scale(0.8, 0.8, 1.35), col, 0, 0.36, 0).cyl(col, 0.055, 0.045, 0.36, 0, 0.42, 0.2, 8).ball(col, 0.07, 0, 0.8, 0.22, 10).box('#d98a3a', 0.04, 0.03, 0.09, 0, 0.77, 0.31); for (const s of [-1, 1]) k.box('#d98a3a', 0.03, 0.2, 0.03, s * 0.07, 0, 0.02); return k.mesh(M.plain()); }
  const w = kind === 1; k.add(new THREE.SphereGeometry(0.3, 14, 10).scale(w ? 1 : 0.72, w ? 0.95 : 0.8, 1.55), col, 0, w ? 0.62 : 0.66, 0); for (const a of [-0.13, 0.13]) for (const b of [-0.28, 0.28]) k.box(w ? dark : col, 0.075, 0.46, 0.075, a, 0, b); k.bar(col, [0, 0.76, 0.34], [0, 1, 0.52], 0.17).add(new THREE.SphereGeometry(0.115, 12, 8).scale(0.85, 0.9, 1.5), w ? dark : col, 0, 1.04, 0.62); for (const s of [-1, 1]) { k.box(w ? dark : col, 0.13, 0.045, 0.06, s * 0.13, 1.08, 0.52); if (!w) k.bar('#6b5d4c', [s * 0.05, 1.12, 0.54], [s * 0.1, 1.34, 0.38], 0.035); } if (!w) k.box(dark, 0.05, 0.13, 0.04, 0, 0.84, 0.68); k.box(col, 0.07, 0.14, 0.06, 0, w ? 0.55 : 0.72, -0.48); return k.mesh(M.plain());
}

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Britz'; ctx.city.root.add(root); const S = ctx.city.stream, save = ctx.save, me = ctx.game.player, title = (t, l, ms = 7500) => ctx.title().show(t, l, ms); let px = 0, pz = 0, slow = 0, sail = 0, dead = false; const timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); };
  /** Your eyes go somewhere and the button says something of its own (the act of CityPlaces). */
  const ride = (act, button) => { const G = ctx.ground(); if (!G.britzAt) { const own = G.at.bind(G); G.britzAt = true; G.at = (x, z) => { const b = G.act?.britz?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.britz = button; G.act = act; return act; };
  const bahn = new Bahn(ctx, root, ride, title), roof = new Roof(ctx, root, ride, title), day = () => ctx.clock.dayNumber, wd = () => ctx.clock.weekday, h = () => ctx.hour, sun = () => season.month >= 4 && season.month <= 10;

  // ── The flat ──
  const flat = () => {
    const f = save.flat || {}, all = ROOMS.every(r => f.done?.[r.id]), into = open => ctx.enterRoom(() => new Flat(ctx, open), 'Lowise-Reuter-Ring · second staircase', { x: FLAT.x, z: FLAT.z, yaw: FLAT.yaw });
    if (wd() === 6) return all && h() >= 11 && h() < 16 ? { text: '🎨 Open flat, come in', fn: () => into(true) } : { text: '🎨 The flat of 1926', fn: () => title('A note on the door', all ? 'Open today from eleven to four. Please wipe your feet, the floor is older than you.' : 'Sunday is quiet day. From Monday to Saturday, nine to five, somebody is scraping in there. Please ring. H. Paulsen', 8000) };
    if (h() < 9 || h() >= 17) return { text: '🎨 The flat of 1926', fn: () => title('A note on the door', 'Restoration work, Monday to Saturday, nine to five. A second pair of hands is welcome. Paint clothes are not provided. H. Paulsen', 8000) }; return { text: f.day === day() || all ? '🎨 Ring at the flat' : f.job?.step ? '🎨 Go on with the wall' : `🎨 Help in the flat of 1926 · ${Object.keys(f.done || {}).length} of 4`, fn: () => into(false) };
  };
  const info = () => { const ok = sun() && (wd() === 4 || wd() === 6) && h() >= 14 && h() < 18; return ok ? { text: 'ℹ️ Infostation', fn: () => ctx.enterRoom(() => new Info(ctx), 'Infostation Hufeisensiedlung', { x: INFO[0], z: INFO[1], yaw: -PI / 2 }) } : { text: 'ℹ️ Infostation: closed', fn: () => title('Infostation Hufeisensiedlung', 'April to October, Friday and Sunday from two to six. In the window stands a model of the whole estate, and on it a cat.', 7500) }; };

  // ── Mill ──
  const mark = () => ctx.city.marks?.live.get(MILLM), MILLM = VILLAGE_MARKS.find(m => m.n === 'Britzer Mühle'); let vane = 0, loose = false; const millOpen = () => sun() ? h() >= 10 && h() < 18 : wd() >= 5 && h() >= 11 && h() < 15, windy = () => season.wind >= 15 && season.wind < 60, turning = () => millOpen() && (windy() || loose && season.wind >= 8);
  const millAt = () => (!millOpen() ? { text: 'Britzer Mühle: closed', fn: () => title('Britzer Mühle', sun() ? 'The miller comes at ten and goes at six. The mill stays.' : 'In winter Saturday and Sunday, eleven to three. A mill does not like frost in its joints.', 7000) } : { text: '🌾 Into the mill', fn: () => ctx.enterRoom(() => new Mill(ctx, turning()), 'Britzer Mühle', { x: SPOT.mill[0], z: SPOT.mill[1], yaw: 0 }) });
  const brake = () => { const w = Math.round(season.wind); if (windy()) return { text: 'Listen to the sails', fn: () => { Snd.sail(1); title(`${w} kilometres an hour`, 'Four sails, one after the other, like somebody turning very large pages.', 6000); } }; if (w < 8) return { text: 'The brake rope', fn: () => title(`${w} kilometres an hour`, '“You can pull as much as you like,” says the miller from the window. “Without wind it is a tower with ideas.”', 6500) }; return { text: loose ? 'Pull the brake' : 'Let the brake go', fn: () => { loose = !loose; Snd.creak(); if (loose) { title('It creaks, and then it goes', `${w} kilometres an hour, that is just enough to turn empty. The miller puts his head out and gives you a thumb.`, 7000); if (save.brake !== day()) { save.brake = day(); ctx.store(); ctx.rep(1); } } } }; };

  // ── Paddock ──
  let herd = null; const HERD = [[0, '#e9e2d2', '#c9bfa8'], [0, '#8a6a4c', '#4b3a2c'], [0, '#d9d0bd', '#6b5a48'], [0, '#5b5148', '#e4dccb'], [1, '#d8cfb9', '#4a423a'], [1, '#cfc5ae', '#4a423a'], [1, '#c9bda4', '#3d352e'], [2, '#f0ede4'], [2, '#eae6da'], [2, '#d5d2c8']], inPen = (u, v) => { const a = [mix(PEN[0][0], PEN[1][0], u), mix(PEN[0][1], PEN[1][1], u)], b = [mix(PEN[3][0], PEN[2][0], u), mix(PEN[3][1], PEN[2][1], u)]; return [mix(a[0], b[0], v), mix(a[1], b[1], v)]; }, penDay = () => h() >= 8 && h() < Math.min(19, season.down + 0.3);
  const beasts = dt => {
    const on = penDay() && near(px, pz, FEED, 130); if (!on) { if (herd) { for (const a of herd) { a.o.removeFromParent(); a.o.geometry.dispose(); } herd = null; } return; } const w = Math.floor(ctx.clock.minute / 3), come = near(px, pz, FEED, 14) && ctx.has('br-futter') > 0;
    if (!herd) herd = HERD.map(([k, c, d], i) => { const o = beast(k, c, d || c); root.add(o); const [x, z] = inPen(0.1 + rnd(i, w) * 0.8, 0.15 + rnd(i, w, 1) * 0.7); return { o, k, x, z, i, y: rnd(i) * TAU, big: 0.85 + rnd(i, 4) * 0.25 }; });
    for (const a of herd) { const eat = come && a.k < 2, [tx, tz] = eat ? inPen(0.3 + a.i * 0.085, 0.09 + (a.i % 2) * 0.05) : inPen(0.08 + rnd(a.i, w) * 0.84, 0.2 + rnd(a.i, w, 1) * 0.66), dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz), v = eat ? 1.9 : 0.5; let want = a.y; if (d > 0.25) { a.x += dx / d * Math.min(d, v * dt); a.z += dz / d * Math.min(d, v * dt); want = Math.atan2(dx, dz); } else if (eat) want = Math.atan2(px - a.x, pz - a.z); a.y += Math.atan2(Math.sin(want - a.y), Math.cos(want - a.y)) * Math.min(1, dt * 4); const t = Date.now() / 1000 + a.i * 3; a.o.position.set(a.x, 0.05 + (d > 0.25 ? Math.abs(Math.sin(t * v * 5)) * 0.03 : 0), a.z); a.o.rotation.set(d < 0.25 && !eat ? 0.16 + Math.sin(t * 1.4) * 0.05 : 0, a.y, 0); a.o.scale.setScalar(a.big); }
  };
  const goats = () => {
    if (!penDay()) return { text: 'The paddock', fn: () => title('Everybody is in the stable', 'You hear somebody chewing in there. It could also be two.', 6000) }; if (!(ctx.has('br-futter') > 0)) return { text: `🥕 Bag of feed · ${eur(100)}`, fn: () => { if (ctx.pay(100, 'goat feed')) { ctx.give('br-futter'); Snd.clunk(); title('The box with the slot', 'One bag, one euro. By the time you have it in your hand, four goats already know about it.', 6500); } } };
    return { text: '🐐 Feed them', fn: () => { ctx.take('br-futter'); Snd.goat(); later(Snd.chew, 700); const G = (save.goats ||= { n: 0 }); G.n++; const T = ['The brown one eats the feed. The white one eats the bag.', 'A sheep puts her head through the fence and leaves it there, in case.', 'The black one with the light beard looks at you for a long time. Then he takes the carrot, as if he were doing you a favour.', 'The geese have organised themselves. You have to give all three at once, or there is a discussion.', 'One of them has eaten your shopping list. You remember flour and something else.']; title(['Goats', 'A sheep', 'The boss', 'Geese', 'Paper'][(G.n - 1) % 5], T[(G.n - 1) % 5], 7000); if (G.day !== day()) { G.day = day(); if (G.n > 1) ctx.rep(1); } if (G.n === 10) ctx.rep(3, 'Ten bags. The goats talk about you'); ctx.store(); } };
  };

  // ── Sundial, flowers, pumps ──
  const dial = () => ({ text: '☀️ Read the sundial', fn: () => { const H = h(), t = solar(H), up = H > season.rise + 0.3 && H < season.down - 0.3, d = Math.round((H - t) * 60), D = Math.floor(d / 60); if (!up) return title('No sun', 'The sundial has closed. It is the only clock in Berlin that keeps to its working hours.', 6500); if (season.grey > 0.7) return title('Cloudy', `It must be about ${hhmm(t)} up there. Down here the mast has no shadow and no opinion.`, 6500); title(`The shadow says ${hhmm(t)}`, `Your clock says ${hhmm(H)}. The difference is ${D ? `${D} hour${D > 1 ? 's' : ''} and ` : ''}${Math.abs(d % 60)} minutes, and the sun is not the one that is wrong.${d > 60 ? ' One hour of it is summer time, the rest is because noon comes from Görlitz.' : ' Noon has to come over from Görlitz first, that takes a while.'}`, 9500); if (save.dial !== day()) { save.dial = day(); ctx.store(); ctx.time(2); } } });
  const FL = { tulip: ['Tulips', 'Eight hundred of them, and behind the hill there are more. An old man bends down to every colour and says good morning.'], dahlia: ['Dahlias', 'As big as plates, and they know it. A sign asks you not to pick any. Under it somebody has written: not even one?'], summer: ['Roses', 'Every bush has a name on a small plate. Most of them are countesses. One is called Uwe.'], green: ['Not yet', 'Green tips, close together. Give them two weeks and a little rain.'], bare: ['Earth', 'Forty thousand bulbs lie in this park and wait. You can stand here and be the only one who knows.'] };
  const flower = () => ({ text: '🌷 Look at the beds', fn: () => title(...FL[bloom()], 7500) });
  const PM = new Build(); for (const [x, z, y] of PUMPS) pump(PM, x, z, y); const pumps = PM.mesh(M.metal()); root.add(pumps); let pull = 0, last = 0; const pumping = i => ({ text: season.temp < 0 ? '🧊 The pump is frozen' : '💧 Pump', fn: () => { if (season.temp < 0) return title('Frozen', 'The lever moves by a centimetre. The pump lets you know that it is a pump and no hero.', 5500); const t = Date.now(); if (t - last > 5000) pull = 0; if (t - last < 350) return; last = t; Snd.pump(++pull); if (pull === 6) { const P = (save.pump ||= { n: 0 }); P.n++; ctx.store(); title(i ? 'Alt-Rudow, corner of Kappenstraße' : 'Straßenbrunnen, depth 21 metres', i ? 'On the sixth stroke it comes, ice cold and a little brown, then clear. A dog has been waiting for exactly you.' : 'On the sixth stroke it comes. Berlin has about two thousand of these, in case the other water stops one day. Not for drinking, says the sign. For feet it says nothing.', 8000); } } });

  // ── Through the horseshoe ──
  const ways = PASS.map(i => { const a = OUT[i], b = INN[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { out: [a[0] - n[0] * 2, a[1] - n[1] * 2], in: [b[0] + n[0] * 2.2, b[1] + n[1] * 2.2], yaw: Math.atan2(-n[0], -n[1]) }; }), pass = (x, z) => { for (const w of ways) for (const [p, q, y, t] of [[w.out, w.in, w.yaw, 'Into the horseshoe'], [w.in, w.out, w.yaw + PI, 'Out to the street']]) if (near(x, z, p, 2.6)) return { text: `Through the passage · ${t.toLowerCase()}`, fn: () => { Snd.clunk(); ctx.through({ x: q[0], z: q[1], yaw: y }, t); } }; return null; };
  let key = null; const keyed = () => { const on = near(px, pz, IDEAL_AT, 120) && roof.open && !roof.on; if (on && !key) key = new Walker(root, { x: IDEAL_AT[0] + 1.7, y: 0.1, z: IDEAL_AT[1] + 0.6, yaw: PI - 0.5, kind: 'f_long', seed: 10520 }); else if (!on && key) { key.drop(); key = null; } };

  return {
    update(dt, eye, x, z) {
      px = x; pz = z; bahn.update(dt, eye, x, z); roof.update(dt, eye); key?.update(dt, eye, 50); const m = near(x, z, [MILL.x, MILL.z], 1500) && mark(); if (m?.userData.sails) { const v = turning() ? clamp(season.wind / 22, 0.5, 1.5) : 0; vane += (v - vane) * Math.min(1, dt * 0.35); m.userData.sails.rotation.z -= vane * dt * 1.15; m.userData.wheel.rotation.x += dt * season.wind * 0.05; if (vane > 0.25 && near(x, z, [MILL.x, MILL.z], 45)) { sail -= dt * vane; if (sail < 0) { sail = 1.36; Snd.sail(0.7 * (1 - Math.hypot(x - MILL.x, z - MILL.z) / 60)); } } }
      beasts(dt); if ((slow -= dt) > 0) return; slow = 0.8; keyed();
    },
    at(x, z) {
      if (roof.on || bahn.mine) return null;
      if (z < 8330 && x > 2300) { if (near(x, z, [FLAT.x, FLAT.z], 3.4)) return flat(); if (near(x, z, INFO, 3.6)) return info(); if (near(x, z, PUMPS[0], 3)) return pumping(0); return pass(x, z); }
      if (x < 1500) { const b = bahn.at(x, z); if (b) return b; if (near(x, z, [DIAL.x, DIAL.z], 11.5)) return dial(); if (BEDS.some(q => near(x, z, q, 5.5))) return flower(); }
      if (near(x, z, SPOT.mill, 3.2)) return millAt(); if (near(x, z, [MILL.x - 8.8, MILL.z - 3], 3.2)) return brake(); if (near(x, z, FEED, 4.2)) return goats(); if (near(x, z, IDEAL_AT, 3.8)) return roof.open ? { text: '🔑 Up to the roof with Frau Kossack', fn: () => { key?.drop(); key = null; roof.start(); } } : { text: '🔑 The roof', fn: () => title('Fritz-Erler-Allee 120', 'Frau Kossack has the key, and Frau Kossack has gone home. From nine in the morning until the sun is down.', 7000) }; if (near(x, z, PUMPS[1], 3)) return pumping(1); return null;
    },
    status: () => ({ train: !!bahn.g, herd: herd?.length || 0, roof: roof.on, turning: turning(), wind: Math.round(season.wind) }),
    sleep() { dead = true; for (const t of timers) clearTimeout(t); bahn.drop(); roof.sleep(); key?.drop(); if (herd) for (const a of herd) a.o.geometry.dispose(); pumps.geometry.dispose(); root.removeFromParent(); },
  };
}
