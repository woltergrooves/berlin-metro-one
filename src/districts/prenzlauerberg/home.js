// Berlin Life — Prenzlauer Berg/home: your own flat as a room. Sleeping, sitting, music, heating, the post, and putting your things where you want them.
// Save (section districts.prenzlauerberg): flat, next (rent day), debt, sub, store [ids], put { flat: [[id, x, z, quarter turns]] }, warm (day), wg (wg.js), move, offer, seen (viewing.js)
//   Arranging: the red toolbox by the door. Look at a free spot, press: the first thing stands there; press again for the next one; look away and it stays.
//   Look at a thing that stands and press: you carry it, it goes where you look, press to put it down. It turns its back to the wall by itself.
import { THREE } from '../kit.js';
import { Room } from '../Room.js';
import { StreetMusic } from '../../systems/StreetMusic.js';
import { clock } from '../../state/Clock.js';
import { limit } from '../../state/Limit.js';
import { readSection } from '../../state/Store.js';
import { FLATS, weekly } from './flats.js';
import { FURN, piece } from './furniture.js';
import { Talk } from './talk.js';

const euro = c => `€${(c / 100).toFixed(c % 100 ? 2 : 0)}`, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), angle = a => Math.atan2(Math.sin(a), Math.cos(a));
export const putOf = (s, id) => ((s.put ||= {})[id] ||= []);
/** Rent: called now and then while you are in the district; catches up whatever weeks went by. */
export function rent(s, ctx) {
  const f = FLATS[s.flat]; if (!f || !(clock.dayNumber >= s.next) || readSection('lost')?.on) return; let n = 0, paid = 0; const due = weekly(s); while (clock.dayNumber >= s.next) { s.next += 7; n++; if (s.sub) ctx.earn(10000, 'Rent from the tuba student', { where: 'Rosa-Luxemburg-Platz', kind: 'rent' }); const have = Math.min(due, ctx.money()), got = have > 0 && ctx.pay(have, 'the rent', { where: f.short, kind: 'rent' }) ? have : 0; if (got === due) paid++; else s.debt = (s.debt || 0) + due - got; } ctx.store(); ctx.say(paid === n ? `🏠 ${f.short} · rent ${euro(due * n)}${s.sub ? ' · subtenant paid €' + n * 100 : ''}` : `🏠 Rent for ${f.short} is open: ${euro(s.debt)}. The landlord writes in capital letters.`); if (paid < n) ctx.rep(-2, '');
}

export class Flat extends Room {
  /** o.show: you only look at it (viewing): nothing works, nothing of yours stands there. */
  constructor(ctx, id, o = {}) {
    const f = FLATS[id]; super({ name: f.name, W: f.W, D: f.D, H: f.H, door: f.door, wall: null, floor: null, ceiling: null }); this.ctx = ctx; this.f = f; this.id = id; this.show = !!o.show; this.fixed = f.blocks; this.lamps = []; this.build((k, g) => f.build(this, k, g)); this.talk = new Talk(this, ctx); this.things = new THREE.Group(); this.group.add(this.things); this.arr = false; this.hand = null; this.pick = null;
    if (!this.show) { this.tools(); this.fixtures(); this.refresh(); }
  }
  get s() { return this.ctx.save; }
  get list() { return putOf(this.s, this.id); }
  // ── Walking: inside the areas, not through the things ──
  open(x, z) { return this.f.areas.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d); }
  clear(x, z) { const r = 0.24; return this.open(x, z) && !this.fixed.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r) && !(this.solid || []).some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r); }
  resolve(x0, z0, x, z) { if (this.clear(x, z) || !this.clear(x0, z0) && this.open(x, z)) return [x, z]; if (this.clear(x, z0)) return [x, z0]; if (this.clear(x0, z)) return [x0, z]; return [x0, z0]; }
  entry() { if (!this.show) this.refresh(); this.came?.(); return this.f.entry; }
  // ── What stands here ──
  half(id, q) { const F = FURN[id]; return q % 2 ? [F.d / 2, F.w / 2] : [F.w / 2, F.d / 2]; }
  refresh() {
    const k = this.kit; this.toss(this.baked); for (const m of [...this.things.children]) m.removeFromParent(); this.solid = []; this.lamps = []; this.spots = this.spots.filter(s => !s.own); const all = new THREE.Group();
    this.list.forEach((p, i) => { const [id, x, z, q] = p, F = FURN[id]; if (!F || this.hand?.i === i) return; const g = piece(k, id), M = new THREE.Matrix4().makeRotationY(q * Math.PI / 2).setPosition(x, F.hang ? 1.62 : 0, z); g.updateMatrixWorld(true); const L = []; g.traverse(o => { if (o.isMesh) L.push(o); }); for (const o of L) { const w = o.matrixWorld.clone().premultiply(M); if (o.userData.lamp) o.userData.keep = true; all.add(o); w.decompose(o.position, o.quaternion, o.scale); if (o.userData.lamp) { o.material = o.material.clone(); this.lamps.push(o); o.userData.i = i; } } const [a, b] = this.half(id, q); if (!F.flat && !F.hang) this.solid.push([x - a, x + a, z - b, z + b]); this.use(p, i, F); });
    const n = k.geos.length; k.bake(all); this.baked = k.geos.slice(n); this.things.add(all); this.lampsNow();
  }
  /** Shapes that are no longer needed. */
  toss(L) { if (!L?.length) return; const S = new Set(L); this.kit.geos = this.kit.geos.filter(q => !S.has(q)); for (const q of L) q.dispose(); L.length = 0; }
  lampsNow() { const off = this.s.off ||= {}; for (const o of this.lamps) { o.userData.c ||= o.material.color.clone(); o.material.color.copy(o.userData.c).multiplyScalar(off[this.id + o.userData.i] ? 0.28 : 1); } }
  own(x, z, label, fn, reach = 1.7) { const s = this.spot(x, 1, z, label, fn, reach); s.own = true; return s; }
  use(p, i, F) {
    const [id, x, z, q] = p, fx = Math.sin(q * Math.PI / 2), fz = Math.cos(q * Math.PI / 2), c = this.ctx, X = x + fx * F.d * 0.2, Z = z + fz * F.d * 0.2;
    if (F.use === 'bed') { this.own(X, Z, () => 'Sleep until 08:00', () => this.sleep(id), 2.2); }
    else if (F.use === 'sit') this.own(X, Z, () => 'Sit down (15 min)', () => { c.time(15); c.say(['You sit. The house makes its noises: a pipe, a piano, somebody laughing on the stairs.', 'Fifteen minutes. The light has moved one floorboard further.', 'From here the room looks bigger. Or you look smaller.'][(clock.dayNumber + i) % 3]); }, 1.5);
    else if (F.use === 'lamp') this.own(X, Z, () => (this.s.off?.[this.id + i] ? 'Lamp on' : 'Lamp off'), () => { (this.s.off ||= {})[this.id + i] = !this.s.off[this.id + i]; c.store(); this.lampsNow(); }, 1.4);
    else if (F.use === 'music') this.own(X, Z, () => (this.music?.id ? 'Quiet, please' : id === 'radio' ? 'Turn the radio on' : 'Play a record'), () => { this.music ||= new StreetMusic(); if (this.music.id) this.music.stop(); else { this.tune = ((this.tune ?? -1) + 1) % 3; this.music.play(['waltz', 'blues', 'folk'][this.tune]); this.noise = [x, z]; } });
    else if (F.use === 'piano') this.own(X, Z, () => 'Play something (20 min)', () => { this.music ||= new StreetMusic(); this.music.play('waltz'); this.noise = [x, z]; c.time(20); setTimeout(() => this.music?.stop(), 14000); c.say(clock.minute > 1320 || clock.minute < 480 ? 'Downstairs a broom knocks on the ceiling. In three-four time.' : 'Somebody in the yard opens a window. To hear better, you hope.'); });
    else if (F.use === 'work') this.own(X, Z, () => (limit.left('desk') ? 'Work for two hours · +€24' : 'No new addresses yet. Go out for a while'), () => { if (!limit.left('desk')) return; limit.use('desk'); c.time(120); c.earn(2400, 'Addresses typed at home', { kind: 'pay' }); c.store(); c.say('💻 Addresses typed for a parcel company · +€24'); });
    else if (F.use === 'read') this.own(X, Z, () => 'Read a chapter (30 min)', () => { c.time(30); c.say(['A novel in which nobody finds a flat. You know how that feels.', 'A travel guide to Berlin from 1931. The tram fares were better.', 'Page 214. The gardener again. It is always the gardener.'][clock.dayNumber % 3]); });
    else if (F.use === 'clothes') this.own(X, Z, () => { const q2 = c.game.home?.info?.(); return q2?.items ? `Put ${q2.items} things away` : q2?.stored ? `Take your ${q2.stored} things` : ''; }, () => { const h = c.game.home; if (h?.info()?.items) h.storeItems(); else h?.takeItems(); });
  }
  sleep(id) {
    const c = this.ctx, cold = this.id === 'gross' && c.season.temp < 9 && this.s.warm !== clock.dayNumber; clock.nextMorning(8); rent(this.s, c); this.day?.(); c.store(); c.say(cold ? '🌅 08:00. You can see your breath. The stove looks at you.' : id === 'bett' ? '🌅 08:00. You slept like somebody with a real bed.' : id ? '🌅 08:00. The mattress and you have come to an agreement.' : '🌅 08:00. The floorboards have left their pattern on you.'); this.refresh();
  }
  /** What belongs to the flat: toolbox, letter box, tap, stove, balcony. */
  tools() {
    const k = this.kit, [ex, ez] = this.f.entry, g = new THREE.Group(), side = this.id === 'klein' ? -0.72 : 0.62; this.box = [ex + side, ez - 0.2]; const r = k.c('#c9311f', 0.4), m = k.c('#8d9094', 0.3, 0.7); k.box(r, 0.4, 0.17, 0.2, 0, 0.085, 0, g); k.box(m, 0.24, 0.02, 0.03, 0, 0.21, 0, g); for (const s of [-1, 1]) k.box(m, 0.015, 0.05, 0.02, s * 0.11, 0.19, 0, g); k.bake(g); g.position.set(this.box[0], 0, this.box[1]); g.rotation.y = 0.4; this.group.add(g);
    this.toolbox = this.spot(this.box[0], 0.1, this.box[1], () => (this.arr ? 'Done: put the tools away' : (this.s.store?.length ? `Arrange the rooms · ${this.s.store.length} things wait` : 'Arrange the rooms')), () => { this.arr = !this.arr; if (this.arr) this.ctx.say('Look at a free spot and press. Look at a thing and press to move it.'); else { this.keep(); this.ctx.store(); this.refresh(); } }, 1.8);
  }
  fixtures() {
    const c = this.ctx, s = this.s, f = this.f, L = this.id === 'klein' ? [3.3, 3.3] : this.id === 'wg' ? [-0.9, 4.5] : [-5.6, 5.1]; const k = this.kit, g = new THREE.Group(); k.box(k.c('#e9e2cc', 0.5), 0.34, 0.03, 0.24, 0, 0.9, 0, g); for (let i = 0; i < 3; i++) { const o = k.box(k.c(['#fbf8ee', '#e9d9b8', '#f4efe4'][i]), 0.2, 0.006, 0.12, i * 0.02 - 0.02, 0.92 + i * 0.007, 0, g); o.rotation.y = i * 0.4; } k.box(k.c('#7a5232'), 0.05, 0.9, 0.05, 0, 0.45, 0, g); k.bake(g); g.position.set(L[0], 0, L[1]); this.group.add(g);
    this.spot(L[0], 1, L[1], () => (s.debt ? `Pay the rent you owe · ${euro(s.debt)}` : `The post · rent ${euro(f.rent)} on day ${s.next ?? '…'}`), () => this.post(L), 1.5);
    if (this.id === 'gross') { this.spot(1.65, 1, -1.35, () => (s.warm === clock.dayNumber ? 'Sit by the stove (20 min)' : c.season.temp > 16 ? '' : 'Light the stove · coal €4'), () => { if (s.warm === clock.dayNumber) { c.time(20); c.say('The tiles are warm in the back like a big quiet animal.'); return; } if (!c.pay(400, 'a bundle of coal')) return; c.time(25); s.warm = clock.dayNumber; c.store(); c.say('🔥 Paper, wood, coal, patience. It draws.'); }, 1.6); this.spot(-4.1, 1, -6.9, () => (clock.minute < 600 ? 'Coffee on the balcony (15 min)' : 'Stand here a little (15 min)'), () => { c.time(15); const h = clock.minute / 60; c.say(h < 11 ? 'Below somebody pushes a cargo bike with three children and one cello.' : h < 18 ? 'The chestnuts of Kollwitzplatz, a brass band somewhere, glasses.' : 'One window after the other goes on across the street. You wave. One waves back.'); }, 1.5); }
    if (this.id === 'klein') { this.spot(-2.45, 1, 3.3, () => (s.wash === clock.dayNumber ? '' : 'Shower, with a view of the cooker'), () => { s.wash = clock.dayNumber; c.time(12); c.store(); c.say('🚿 While you wash your hair you can stir the soup. That is called an open floor plan.'); }, 1.4); this.spot(0.95, 1, -3.7, () => 'Look at the tower', () => { c.time(5); const h = clock.minute / 60; c.say(h > 18 || h < 7 ? 'In the round kitchens of the water tower the lights are on. Somewhere a round shelf is being measured again.' : 'Dicker Hermann, 1877. Round flats, straight furniture. It has never been easy there either.'); }, 1.5); }
    if (this.id !== 'wg') this.spot(this.id === 'klein' ? -3.0 : 3.75, 1, this.id === 'klein' ? 2.3 : 4.9, () => 'Cook something (30 min) · €3', () => { if (!c.pay(300, 'noodles, garlic, a lemon')) return; c.time(30); c.say(['🍝 Noodles with garlic. The first dish of every new flat.', '🥘 Lentils. They taste of last week in a good way.', '🍳 Fried potatoes. The whole staircase knows.'][clock.dayNumber % 3]); }, 1.7);
    this.floorbed = this.spot(f.bed[0], 0.3, f.bed[1], () => (this.list.some(p => FURN[p[0]]?.use === 'bed') ? '' : 'Sleep on the floor until 08:00'), () => this.sleep(null), 2);
  }
  post(L) {
    const c = this.ctx, s = this.s, f = this.f; if (s.debt) { const d = Math.min(s.debt, c.money()); if (d > 0 && c.pay(d, 'Rent from before', { where: f.short, kind: 'rent' })) { s.debt -= d; c.store(); c.say(s.debt ? `💶 ${euro(d)} paid, ${euro(s.debt)} to go` : '💶 Paid. The landlord goes back to small letters.'); } return; }
    this.talk.run([], async t => {
      const a = await t.ask(`${f.street}. ${f.size}. Rent ${euro(f.rent)} a week, next on day ${s.next}. Deposit ${euro(f.deposit)}, you get it back when you leave.${s.sub ? '\nIn your old flat at Rosa-Luxemburg-Platz lives a subtenant: a tuba student.' : ''}`, [s.sub ? 'The tuba student has to go' : 'Find a subtenant for the old flat', 'Give this flat up', 'Put it back'], null);
      if (a === 0) { s.sub = !s.sub; c.store(); await t.ask(s.sub ? 'A tuba student answers within four minutes. €100 a week, exactly what the old flat costs. Your key still fits. He only practises when you are not there, he says.' : 'He leaves on Sunday, with the tuba, and hugs you. The hug has a lot of metal in it.', ['Good'], null); }
      if (a === 1) { const b = await t.ask(`Give up ${f.short}? ${(q => (q.rest ? `The deposit does not cover what you owe: ${euro(q.rest)} goes with you to Rosa-Luxemburg-Platz.` : `You get ${euro(q.back)} deposit back${q.loan ? `, less the ${euro(q.loan)} from Jette and Tadek` : ''}.`))(settle(s, f))} Your things go into Wolle’s cellar, for free, because he likes chairs. You go back to Rosa-Luxemburg-Platz.`, ['No, I stay', 'Yes, hand over the keys'], null); if (b === 1) { leave(s, c); await t.ask('You sweep once more. An empty room always looks as if it had waited for that.', ['Close the door'], null); c.leaveRoom(); } }
    }, { at: { x: L[0], y: 1.35, z: L[1] } });
  }
  // ── Arranging ──
  aim(x, z, yaw) { const p = this.ctx.game.player.pitch || 0, d = clamp(p < -0.12 ? 1.62 / Math.tan(-p) : 3.2, 0.9, 4.2); for (let r = d; r > 0.7; r -= 0.2) { const a = x - Math.sin(yaw) * r, b = z - Math.cos(yaw) * r; if (this.roomAt(a, b)) return [a, b]; } return [x - Math.sin(yaw) * 0.9, z - Math.cos(yaw) * 0.9]; }
  roomAt(x, z) { return this.f.rooms.find(([a, b, c, d]) => x > a && x < b && z > c && z < d) || null; }
  /** Where this thing goes when you look there: with its back to the wall if one is near, else towards you. null = does not fit. */
  fit(id, x, z, ex, ez, skip = -1) {
    const R = this.roomAt(x, z), F = FURN[id]; if (!R) return null; const w = [[x - R[0], 1], [R[1] - x, 3], [z - R[2], 0], [R[3] - z, 2]].sort((a, b) => a[0] - b[0]), near = F.wall || w[0][0] < F.d / 2 + 0.45, q = near ? w[0][1] : (Math.round(Math.atan2(ex - x, ez - z) / (Math.PI / 2)) + 4) % 4, [a, b] = this.half(id, q); if (near) { const o = F.d / 2 + (F.hang ? 0.005 : 0.03); if (q === 1) x = R[0] + o; if (q === 3) x = R[1] - o; if (q === 0) z = R[2] + o; if (q === 2) z = R[3] - o; } if (R[1] - R[0] < a * 2 || R[3] - R[2] < b * 2) return null; x = clamp(x, R[0] + a, R[1] - a); z = clamp(z, R[2] + b, R[3] - b);
    if (F.flat) return [x, z, q]; const hit = (c, m = 0) => x + a > c[0] - m && x - a < c[1] + m && z + b > c[2] - m && z - b < c[3] + m; if (F.hang) return this.list.some((p, i) => i !== skip && FURN[p[0]]?.hang && p[3] === q && Math.hypot(p[1] - x, p[2] - z) < (FURN[p[0]].w + F.w) / 2) ? null : [x, z, q];
    if (this.fixed.some(c => hit(c)) || this.list.some((p, i) => { const G = FURN[p[0]]; if (i === skip || !G || G.flat || G.hang) return false; const [u, v] = this.half(p[0], p[3]); return hit([p[1] - u, p[1] + u, p[2] - v, p[2] + v], -0.02); })) return null; const door = this.f.areas.filter(r => (r[1] - r[0]) * (r[3] - r[2]) < 2.6); return door.some(c => hit(c, -0.05)) || Math.hypot(ex - x, ez - z) < Math.min(a, b) + 0.3 && hit([ex - 0.25, ex + 0.25, ez - 0.25, ez + 0.25]) ? null : [x, z, q];
  }
  ghost(id, at) { const key = id + (at ? at.join() : ''); if (this.gkey === key) return; this.gkey = key; if (!at) { this.gone(); return; } if (this.gid !== id) { this.gone(); this.gid = id; this.gkey = key; this.g = piece(this.kit, id); const n = this.kit.geos.length; this.kit.bake(this.g); this.gb = this.kit.geos.slice(n); this.group.add(this.g); } this.g.position.set(at[0], FURN[id].hang ? 1.62 : 0.02, at[1]); this.g.rotation.y = at[2] * Math.PI / 2; }
  gone() { this.g?.removeFromParent(); this.toss(this.gb); this.g = null; this.gid = null; this.gkey = ''; }
  /** What you were choosing stays where it is. */
  keep() { const P = this.pick, s = this.s; if (P) { const id = P.L[P.i]; if (id && P.at) { const n = s.store.indexOf(id); if (n >= 0) s.store.splice(n, 1); this.list.push([id, +P.at[0].toFixed(2), +P.at[1].toFixed(2), P.at[2]]); this.ctx.say(`${FURN[id].n} stays here.`); } this.pick = null; this.gone(); this.ctx.store(); this.refresh(); } if (this.hand) { this.hand = null; this.gone(); this.refresh(); } }
  arrange(x, z, yaw) {
    const A = this.aim(x, z, yaw), s = this.s, st = s.store ||= []; const T = this.toolbox, td = Math.hypot(T.x - x, T.z - z), ta = Math.abs(angle(Math.atan2(x - T.x, z - T.z) - yaw)); if (td < 1.8 && ta < 0.5) { this.keepSoon(); return T; }
    if (this.hand) { const h = this.hand, id = this.list[h.i][0], at = this.fit(id, A[0], A[1], x, z, h.i); if (at) { h.at = at; this.ghost(id, at); } return { label: () => (at ? `Put it down: ${FURN[id].n}` : 'It does not fit there'), fn: () => { if (!at) return; const p = this.list[h.i]; [p[1], p[2], p[3]] = [+at[0].toFixed(2), +at[1].toFixed(2), at[2]]; this.hand = null; this.gone(); this.ctx.store(); this.refresh(); } }; }
    if (this.pick) { const P = this.pick; if (Math.hypot(A[0] - P.x, A[1] - P.z) > 0.95 || Math.hypot(x - P.ex, z - P.ez) > 1.4) { this.keep(); return null; } const id = P.L[P.i]; return { label: () => (id ? `${FURN[id].n} · ${P.at ? 'look away and it stays' : 'too big for here'} · next ›` : 'Nothing here · next ›'), fn: () => { P.i = (P.i + 1) % P.L.length; this.show1(x, z); } }; }
    let b = -1, bd = 9; this.list.forEach((p, i) => { const F = FURN[p[0]]; if (!F) return; const d = Math.hypot(p[1] - A[0], p[2] - A[1]) - Math.max(F.w, F.d) * 0.35 + (F.flat ? 0.5 : 0); if (d < 0.35 && d < bd) { bd = d; b = i; } }); if (b >= 0) { const id = this.list[b][0]; return { label: () => `Move: ${FURN[id].n}`, fn: () => { this.hand = { i: b }; this.refresh(); this.ghost(id, this.list[b].slice(1)); } }; }
    if (!st.length) return { label: () => 'Everything is unpacked. Look at a thing to move it', fn: () => {} }; return { label: () => `Put something here · ${st.length} waiting`, fn: () => { this.pick = { x: A[0], z: A[1], ex: x, ez: z, L: [...new Set(st), null], i: 0 }; this.show1(x, z); } };
  }
  keepSoon() { if (this.pick) this.keep(); }
  show1(x, z) { const P = this.pick, id = P.L[P.i]; P.at = id ? this.fit(id, P.x, P.z, x, z) : null; this.ghost(id || '', P.at); }
  // ── Every frame ──
  focus(x, z, yaw) { if (this.talk.on) return this.talk.focus(); if (this.arr && !this.show) return (this.on = this.arrange(x, z, yaw)); return super.focus(x, z, yaw); }
  tick(dt, eye) {
    this.talk.update(dt, eye); const d = clamp(this.daylight ?? 1, 0, 1); for (const [A, L] of this.views || []) { A.color.setRGB(0.09 + 0.86 * d, 0.1 + 0.85 * d, 0.16 + 0.78 * d); L.opacity = clamp((0.55 - d) * 2.4, 0, 1); }
    if (this.kit.glowCoal) { const on = this.s.warm === clock.dayNumber && !this.show; this.kit.glowCoal.color.setRGB(on ? 1 : 0.18, on ? 0.42 + 0.12 * Math.sin(this.t * 7) : 0.1, on ? 0.12 : 0.06); } if (this.music?.id && this.noise) this.music.place(Math.hypot(this.noise[0] - eye.x, this.noise[1] - eye.z), 0); this.life?.(dt, eye);
  }
  closed() { this.talk.dispose(); }
}
/** What is left of the deposit: first the rent you owe, then what Jette and Tadek lent you. Debt that is still open is not forgotten, it moves with you (rest). */
const settle = (s, f) => { const d = s.debt || 0, left = Math.max(0, f.deposit - d), loan = Math.min(left, s.flat === 'wg' ? s.wg?.owe || 0 : 0); return { back: left - loan, loan, rest: Math.max(0, d - f.deposit) }; };
/** Out: deposit back, things to the cellar. */
export function leave(s, c) { const f = FLATS[s.flat]; if (!f) return; const { back, loan, rest } = settle(s, f); if (loan) s.wg.owe -= loan; s.debt = rest && !c.game.home?.owe?.(rest) ? rest : 0; if (back) c.earn(back, 'Deposit back', { where: f.short, kind: 'move' }); s.store = [...(s.store || []), ...putOf(s, f.id).map(p => p[0])]; s.put[f.id] = []; s.off = {}; s.flat = null; s.next = null; s.sub = false; c.store(); c.say(`🔑 ${f.short} handed over · ${rest ? `${euro(rest)} rent still to pay, the letter comes to Rosa-Luxemburg-Platz` : `deposit back ${euro(back)}`}`); }
