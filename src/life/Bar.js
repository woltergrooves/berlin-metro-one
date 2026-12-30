// Berlin Life — life/Bar: behind the bar and in front of the night (roadmap 25). One door in Manteuffelstraße, two trades. Words, drinks, acts: data/bar.js. Rooms: barrooms.js. Pay: work.done('bar') and work.done('promoter').
//   the bar      Irmi lets you behind the counter. A guest says once what it shall be: remember it, pour the beer yourself (open the tap, close it when the foam sits on the line), bring it. Asking again, waiting and wrong glasses cost
//   promoter     Zora Vielhaber: choose who plays, where and for how much. What she says about them tells you how many come and on which days. Five posters on the columns, then be there on the evening itself, 21 to 2
//                How well it went = how full the room was, how many queued for nothing, and three things that happen on the evening
// Save section `bar`: met, zo, show { act, hall, price, day (of the city), up [columns done], seed }, best, nights
import { ACTS, COLUMNS, DOOR, DRINKS, EVENING, GUESTS, HALLS, IRMI, PRICES, TROUBLE, WHEN, ZORA } from '../data/bar.js';
import { clock } from '../state/Clock.js';
import { later, opens } from '../state/Hours.js';
import { dice } from '../state/Chance.js';
import { crew } from '../state/Crew.js';
import { AFTER, NIGHT } from '../data/nightlife.js';
import { drawPoster } from './poster.js';
import { self } from '../state/Self.js';
import { high } from '../state/High.js';
import { paid, work } from '../state/Work.js';
import { years } from '../state/Years.js';
import { Fronts } from './Fronts.js';
import { THREE, bond, euro, note } from './Talk.js';
import { section } from './save.js';

const B = section('bar', () => ({ met: 0, zo: 0, show: null, best: 0, nights: 0 })), hour = () => clock.minute / 60, mix = (L, r) => L.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./barrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Bar] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
export const open = () => opens(WHEN).open;
/** Who plays and where. 'own' = your collective (state/Crew.js, roadmap 41): it borrows this machinery, the columns, the halls and the evening, and the boiler house is only for it. */
const HOUSE = { n: 'the boiler house across the yard', cap: 500, W: 20, D: 27, H: 7, wall: '#7a4a3a' }, actOf = s => (s.act === 'own' ? crew.act() : ACTS[s.act]), hallOf = s => HALLS[s.hall] || HOUSE, up = s => Math.max(s.act === 'own' ? 2 : 0, s.up.length);
/** An order as words: "two Pils and a Mate". */
export const words = L => { const n = new Map(); for (const id of L) n.set(id, (n.get(id) || 0) + 1); const P = [...n].map(([id, k]) => (k === 1 ? `${id === 'water' || id === 'wine' || id === 'korn' ? 'one' : 'a'} ${DRINKS[id].n}` : `${['', '', 'two', 'three', 'four'][k]} ${DRINKS[id].many}`)); return P.length > 1 ? `${P.slice(0, -1).join(', ')} and ${P.at(-1)}` : P[0]; };
/** How many people come: the act, the day, the price, the posters. Without a roof over it: the hall is taken off in Bar.night. */
export const drawn = (act, wd, price, up) => Math.round(act.draw * (act.on.includes(wd) ? 1 : 0.5) * (price === PRICES[0] ? 1.15 : price === PRICES[1] ? 1 : act.size > 1 ? 0.88 : 0.68) * (0.55 + 0.09 * up));
/** 0 … 1: full is best, half empty is sad, and whoever stands outside in vain tells everybody. Dear is only right when they come all the same. */
export const worth = (want, cap, price) => { const came = Math.min(cap, want), full = came / cap, out = Math.max(0, want - cap) / cap; return Math.max(0, Math.min(1, full ** 0.8 * (price === PRICES[2] ? 1.06 : price === PRICES[0] ? 0.9 : 1) - Math.min(0.35, out * 0.7))); };

export class Bar {
  constructor(o) {
    this.o = o; this.t = 1; this.posts = new Map(); this.root = new THREE.Group(); this.root.name = 'LifeColumns'; o.city.root.add(this.root);
    this.fronts = new Fronts(o, [{ ...DOOR, map: { icon: 'glass', open, label: () => `Bar in Manteuffelstraße. Work behind the counter, and Zora, who makes evenings · ${opens(WHEN).text}${B.show ? ` · your evening: ${DAY[(B.show.day % 7 + 7 + clock.weekday - clock.dayNumber % 7) % 7]} at 21:00` : ''}` } }]);
  }
  /** The evening belongs to the day on which it begins: at one in the morning it is still yesterday. */
  get today() { return clock.dayNumber - (hour() < 6 ? 1 : 0); }
  get on() { const s = B.show; return !!s && s.day === this.today && (hour() >= 21 || hour() < 2); }
  // ── For the collective (life/Night.js) ──
  get show() { return B.show; }
  book(s) { B.show = s; B.store(); }
  keep() { B.store(); }
  update(dt, x, z) {
    this.fronts.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1.2; if (Math.hypot(this.fronts.L[0].x - x, this.fronts.L[0].z - z) < 90) rooms();
    const s = B.show; if (s && (this.today > s.day || (this.today === s.day && hour() >= 2 && hour() < 6))) this.missed(); for (const [i, [, a, b]] of COLUMNS.entries()) { const near = B.show && Math.hypot(a - x, b - z) < 160, g = this.posts.get(i); if (near && !g && this.o.city.stream.loaded(a, b, 12)) this.column(i); else if (!near && g) this.gone(i); }
  }
  // ── The columns with the posters ──
  column(i) {
    const [, a, b] = COLUMNS[i], [x, z] = this.o.city.stream.freeNear(a, b), g = new THREE.Group(), std = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), add = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.position.y = y; q.castShadow = q.receiveShadow = true; g.add(q); return q; }; g.position.set(x, 0.1, z); g.userData = { x, z };
    const green = std('#2f4a3c', 0.6); add(new THREE.CylinderGeometry(0.72, 0.76, 0.35, 28), green, 0.17); this.paper(add(new THREE.CylinderGeometry(0.66, 0.66, 2.5, 36, 1, true), std('#ffffff'), 1.6), i); add(new THREE.CylinderGeometry(0.8, 0.74, 0.16, 28), green, 2.92); add(new THREE.SphereGeometry(0.7, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), green, 3.0); add(new THREE.SphereGeometry(0.08, 12, 8), green, 3.42); this.root.add(g); this.posts.set(i, g);
  }
  paper(m, i) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 620; const x = c.getContext('2d'), done = B.show?.up.includes(i), A = B.show ? actOf(B.show) : ACTS[0], own = B.show?.act === 'own', N = [['#e8c23a', '#1b1d20', 'WOCHENMARKT'], ['#c8321f', '#f4efe0', 'ZIRKUS BRAVO'], ['#274a6a', '#f0d7a0', 'ORGEL UM ACHT'], ['#dfe6da', '#2f4a3c', 'FLOHMARKT']]; x.fillStyle = '#b9b09a'; x.fillRect(0, 0, 1024, 620);
    for (let q = 0; q < 8; q++) { const mine = done && q % 2 === 0; if (mine && own) { x.save(); x.translate(q * 128 + 4, 20); x.rotate(((q * 7 + i) % 5 - 2) * 0.008); drawPoster(x, 120, 580, crew.data, 'NACHTTARIF, HINTERHOF'); x.restore(); continue; } const [bg, ink, t] = mine ? ['#ff5a3c', '#17181a', A.n.toUpperCase()] : N[(q + i) % 4]; x.save(); x.translate(q * 128 + 64, 310); x.rotate(((q * 7 + i) % 5 - 2) * 0.008); x.fillStyle = bg; x.fillRect(-60, -290, 120, 580); x.fillStyle = ink; x.textAlign = 'center'; x.font = '900 30px Impact, Arial'; t.split(' ').forEach((w, k) => x.fillText(w, 0, -190 + k * 40, 108)); x.beginPath(); for (let r = 0; r < 6; r++) x.arc(0, 60, 10 + r * 8, r, r + 4.4); x.strokeStyle = ink; x.lineWidth = 4; x.stroke(); x.font = '700 17px Arial'; x.fillText(mine ? 'NACHTTARIF' : 'Eintritt frei', 0, 250, 108); x.restore(); }
    m.material.map?.dispose(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; m.material.map = t; m.material.needsUpdate = true; m.name = 'paper';
  }
  gone(i) { const g = this.posts.get(i); if (!g) return; g.removeFromParent(); g.traverse(q => { if (q.isMesh) { q.geometry.dispose(); q.material.map?.dispose(); q.material.dispose(); } }); this.posts.delete(i); }
  hang(i) { const s = B.show; if (!s || s.up.includes(i)) return; s.up.push(i); B.store(); clock.pass(10); const g = this.posts.get(i), m = g?.children.find(q => q.name === 'paper'); if (m) this.paper(m, i); const n = COLUMNS.length - s.up.length, next = COLUMNS.findIndex((_, k) => !s.up.includes(k)); note(n ? `📌 It is straight. Nearly. ${n} more` : '📌 That was the last one. Now the city has to do its part'); if (n && s.act !== 'own') globalThis.BerlinWalk3D?.goTo?.(COLUMNS[next][1], COLUMNS[next][2], `Column · ${COLUMNS[next][0]}`, { own: true }); }
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; if (B.show) for (const [i, g] of this.posts) if (!B.show.up.includes(i) && Math.hypot(g.userData.x - x, g.userData.z - z) < 2.4) return { text: `📌 Hang up the poster · ${actOf(B.show).n}`, fn: () => this.hang(i) };
    if (!this.fronts.at(x, z)) return null; return { text: open() ? '🍺 Go in · Nachttarif' : `Nachttarif · ${later(WHEN)}`, fn: () => (open() ? this.enter() : note('Dark. Somebody has written in the dust on the window: “soon”')) };
  }
  enter() { const M = rooms(); if (!M) return void note('The door sticks. Try again in a moment'); this.o.enter(() => new M.Bar({ drinks: DRINKS, spots: r => this.inside1(r), tick: (dt, r) => this.tick(dt, r) }), DOOR.name, this.fronts.door('bar')); }
  inside1(r) {
    this.shift = null; r.say(r.irmi, () => (this.shift ? '' : B.met ? 'Talk to Irmi' : 'Talk to the woman behind the counter'), c => this.irmi(c, r)); r.say(r.zora, () => (this.shift ? '' : B.zo ? 'Talk to Zora Vielhaber' : 'Talk to the woman with three telephones'), c => this.zora(c, r));
    r.spot(-2.4, 1.3, r.D / 2 - 0.1, () => (this.shift ? '' : this.on ? `Down to your evening · ${actOf(B.show).n}` : 'The door to the cellar'), () => (this.on ? this.night() : note('From below: somebody is tuning something that cannot be tuned')), 1.9); r.spot(4.8, 1.2, 3.6, () => (this.shift ? '' : 'A slot machine'), () => note('🎰 Out of order since 1998. It is the only one in Berlin that has never taken anything from anybody'), 1.6);
    const busy = () => this.shift && !r.talker.on, has = id => busy() && DRINKS[id].from <= this.shift.step; for (const [id, x] of R.TAPS) r.spot(x, 1.45, -1.72, () => (!has(id) ? '' : r.pour ? (r.pour.id === id ? 'Close the tap' : '') : `Pour ${DRINKS[id].n}`), () => this.pour(r, id), 1.7); for (const [id, x] of R.SHELF) r.spot(x, 1.35, -4.4, () => (has(id) && !r.pour ? `Take ${DRINKS[id].n}` : ''), () => this.take(r, id), 1.9);
    r.spot(-3.3, 1.1, -1.7, () => (busy() && r.held.length && !r.pour ? 'Into the sink with all of it' : ''), () => { this.shift.waste += r.held.length; r.tray([]); note('🚰 Gone. Irmi has heard it'); }, 1.6); for (let i = 0; i < 6; i++) r.spot(-3.6 + i * 1.44, 1.35, -0.5, () => this.label(r, i), () => this.serve(r, i), 2.3);
  }
  // ── Behind the counter ──
  async irmi(c, r) {
    const w = r.irmi, say = ([t, A]) => c.ask(t, Array.isArray(A) ? A : [A], w); if (!B.met) { if (await say(IRMI.met)) return; B.met = 1; B.store(); await say(IRMI.how); } const off = high.unfit(); if (off) return void await c.ask('Irmi looks into your eyes, first the left one, then the right one. “On that side of the counter,” she says. “Today you are a guest.”', ['Fair enough'], w); if (!work.left('bar')) return void await say(IRMI.none);
    const q = work.offer('bar'); if (q.n === 0 || q.n === 3 || q.n === 10 || q.n === 25) await c.ask(IRMI.steps[q.step], ['All right'], w); const a = await c.ask(`“€${(q.pay / 100).toFixed(2)} for the evening, and what they leave on the counter is yours. Come round here.”`, ['I am coming', 'How does it work again?', 'Not today'], w); if (a === 2) return; if (a === 1) await say(IRMI.how); this.begin(r, q.step);
  }
  begin(r, step) {
    const d = dice('bar', clock.dayNumber, work.times('bar')), n = [7, 8, 10, 12][step], ids = Object.keys(DRINKS).filter(k => DRINKS[k].from <= step), L = mix(GUESTS, d).slice(0, n).map((G, i) => ({ G, want: Array.from({ length: Math.min(4, 1 + (i > 0 ? 1 : 0) + (d() < 0.25 + step * 0.17 ? 1 : 0) + (step > 1 && d() < 0.3 ? 1 : 0)) }, () => d.of(ids)), i: -1, t: 0, heard: 0, again: 0, bad: 0, ok: false }));
    this.shift = { r, step, L, seat: Array(6).fill(null), next: 0, wait: 1.5, done: 0, sum: 0, waste: 0, foam: 0, beers: 0, trouble: step || work.times('bar') > 1 ? d.of(TROUBLE) : null, T: 0, fun: 0 }; r.tray([]); r.irmi.to(4.6, -3.9); note('🍺 Go behind the counter. The way in is on the right');
  }
  label(r, i) { const S = this.shift, g = S?.seat[i]; if (!g || !g.here || r.talker.on || r.pour) return ''; return !g.heard ? `What will it be? · ${g.G[1]}` : r.held.length ? `Put it in front of ${g.G[1]}` : `Ask ${g.G[1]} again`; }
  pour(r, id) {
    if (!r.pour && r.held.length >= 6) return void note('Your hands are full'); const f = r.glass(id); if (f === null) return; const S = this.shift; S.beers++; if (f < 0.55) { S.waste++; return void note('That is a sip. It goes back to where it came from'); } const q = f < 0.84 ? 0.5 : f <= 1.03 ? 1 : f < 1.15 ? 0.6 : 0.25; S.foam += q; r.tray([...r.held, id]);
    note(q === 1 ? '🍺 On the line' : f < 0.84 ? '🍺 A bit stingy' : q === 0.6 ? '🍺 A bit over the edge' : '🍺 Half of it is on the floor. Irmi hands you a cloth');
  }
  take(r, id) { if (r.held.length >= 6) return void note('Your hands are full'); r.tray([...r.held, id]); }
  serve(r, i) {
    const S = this.shift, g = S?.seat[i]; if (!g?.here) return; const w = r.stool[i], order = g.G[2].replace('{}', words(g.want).replace(/^./, q => q.toUpperCase()));
    if (!g.heard || !r.held.length) { if (g.heard) g.again++; g.heard = 1; return void r.play(async c => { await c.ask(g.again ? `${words(g.want).replace(/^./, q => q.toUpperCase())}. ${g.again > 1 ? 'Shall I write it down for you?' : 'It has not changed.'}` : order, ['Coming'], w); }, w); }
    const rest = [...r.held], miss = g.want.filter(id => { const k = rest.indexOf(id); if (k < 0) return true; rest.splice(k, 1); return false; }); if (miss.length) { g.bad++; return void note(miss.length < g.want.length ? `“And the rest?” asks ${g.G[1]}` : `“I did not say that.” ${g.G[1]} looks at the glasses`); }
    r.tray(rest); g.ok = true; S.sum += Math.max(0.2, 1 - g.again * 0.15 - g.bad * 0.2 - Math.max(0, g.t - 55) * 0.008); note(`✓ ${g.G[1]} · ${g.t < 45 ? 'quick and right' : 'right'}`); this.leave(i);
  }
  leave(i) { const S = this.shift, g = S.seat[i]; if (!g) return; S.seat[i] = null; g.here = false; S.r.free(i); S.done++; }
  tick(dt, r) {
    const S = this.shift; if (!S || S.r !== r) return; S.T += dt; if (r.talker.on) return; for (const [i, g] of S.seat.entries()) if (g?.here && (g.t += dt) > 130) { note(`${g.G[1]} has gone. The stool still turns a little`); this.leave(i); }
    if (S.trouble && S.done >= 2) { const q = S.trouble; S.trouble = null; return void r.play(async c => { const M = mix(q[1], dice('bar:trouble', clock.dayNumber)), a = await c.think(q[0], M); S.fun = M[a] === q[1][0] ? 1 : -1; await c.think(S.fun > 0 ? q[2] : 'It sorts itself out, but not nicely. Irmi says nothing. She polishes a glass that was already clean.', ['On we go']); }); }
    if ((S.wait -= dt) <= 0 && S.next < S.L.length) { const at = S.seat.map((g, i) => (g || r.stool[i] ? -1 : i)).filter(i => i >= 0), most = S.step > 1 ? 4 : S.step ? 3 : 2; if (at.length && S.seat.filter(Boolean).length < most) { const g = S.L[S.next++], i = at[(S.next * 5) % at.length]; S.seat[i] = g; g.i = i; r.seat(i, g.G, () => { g.here = true; }); S.wait = 16 - S.step * 2; } else S.wait = 2; } if (S.done >= S.L.length) this.close(r);
  }
  close(r) {
    const S = this.shift, ok = S.L.filter(g => g.ok).length, q = Math.max(0, Math.min(1, S.sum / S.L.length * 0.78 + (S.beers ? S.foam / S.beers : 0.8) * 0.14 + 0.08 + S.fun * 0.05 - S.waste * 0.02)); this.shift = null; r.tray([]); clock.pass(210); const p = work.done('bar', { q, label: 'Behind the bar', where: 'Nachttarif' }); years.mark('bar'); self.feel('mood', q > 0.7 ? 4 : 1); if (q > B.best) B.best = q; B.store(); note(`🍺 ${ok} of ${S.L.length} got what they wanted · ${paid(p)}`); r.irmi.to(3.3, -3.2); r.play(async c => { const [t, A] = p.up ? [IRMI.steps[work.offer('bar').step], 'Thank you'] : q > 0.85 ? IRMI.good : q < 0.45 ? IRMI.bad : IRMI.done; await c.ask(t, [A], r.irmi); }, r.irmi); if (q > 0.7) globalThis.BerlinStreetLife?.rep(2, 'You pour a good beer');
  }
  // ── In front of the night ──
  acts(step) { return mix(ACTS.map((a, i) => [i, a]).filter(([, a]) => a.size <= step), dice('zora', Math.floor(clock.dayNumber / 2))).slice(0, 3); }
  async zora(c, r) {
    const w = r.zora, say = ([t, A]) => c.ask(t, Array.isArray(A) ? A : [A], w), s = B.show; if (!B.zo) { if (await say(ZORA.met)) return; B.zo = 1; B.store(); await say(ZORA.how); }
    if (s) { if (this.on) { const a = await c.ask('“They are all here for you. Or for the music. Down the stairs.”', ['I am going', 'One moment'], w); if (!a) this.night(); return; } const left = COLUMNS.length - s.up.length; return void await c.ask(`“${actOf(s).n}, ${hallOf(s).n}, ${s.day === this.today ? 'tonight' : DAY[((s.day - clock.dayNumber + clock.weekday) % 7 + 7) % 7]} at nine. ${left ? `And ${left} of the posters ${left === 1 ? 'is' : 'are'} still under your arm.` : 'The posters are up. I have seen them. One of them is even straight.'}”`, ['I am on it'], w); }
    if (!work.left('promoter')) return void await say(ZORA.none); const q = work.offer('promoter'); if (q.n === 0 || q.n === 3 || q.n === 10 || q.n === 25) await c.ask(ZORA.steps[Math.min(q.step, 3)], ['Good'], w); const step = Math.min(2, q.step), L = this.acts(step), d0 = this.today + 1, wd = k => ((d0 + k - clock.dayNumber + clock.weekday) % 7 + 7) % 7;
    const a = await c.ask(`“Three would have time. ${L.map(([, x]) => `${x.n}: ${x.what}`).join('. ')}.”`, [...L.map(([, x]) => x.n), 'Not today'], w); if (a >= L.length) return; const [id, act] = L[a]; if (await c.ask(`“${act.n}. ${act.words}.”`, ['We will take them', 'Somebody else'], w)) return void this.again?.(c);
    const day = await c.ask('“And when? I can hold the room for these.”', [0, 1, 2, 3].map(k => `${DAY[wd(k)]}${k ? '' : ', tomorrow'}`), w), H = HALLS.slice(0, step + 1), hall = H.length > 1 ? await c.ask(`“Which room? ${H.map(h => `${h.n[0].toUpperCase()}${h.n.slice(1)}, ${h.cap}`).join('. ')}. Empty rooms echo, full ones sweat.”`, H.map(h => `${h.n} (${h.cap})`), w) : 0, price = await c.ask('“And at the door?”', [`${euro(PRICES[0])}, for everybody`, `${euro(PRICES[1])}, as usual`, `${euro(PRICES[2])}, they are worth it`], w);
    B.show = { act: id, hall, price: PRICES[price], day: d0 + day, up: [] }; B.store(); await c.ask(`“${DAY[wd(day)]}, nine in the evening. Here are the posters. Five columns, one each: ${COLUMNS.map(q => q[0]).join(', ')}. Without posters it is a private party.”`, ['Give me the tape'], w); note(ZORA.wait); globalThis.BerlinWalk3D?.goTo?.(COLUMNS[0][1], COLUMNS[0][2], `Column · ${COLUMNS[0][0]}`, { own: true });
  }
  result() { const s = B.show, act = actOf(s), hall = hallOf(s), wd = ((s.day - clock.dayNumber + clock.weekday) % 7 + 7) % 7, want = drawn(act, wd, s.price, up(s)); return { act, hall, want, came: Math.min(hall.cap, want), q: worth(want, hall.cap, s.price) }; }
  night() {
    const M = rooms(); if (!M || !B.show) return void note('Somebody is standing on the stairs. In a moment'); const q = this.result(), own = B.show.act === 'own', M2 = own ? crew.members : [], say = t => t.replace(/\{a\}/g, M2[0]?.n).replace(/\{b\}/g, M2[1]?.n || M2[0]?.n).replace(/\{n\}/g, crew.name), E = mix(own ? [...NIGHT.map(([t, A, e]) => [say(t), A.map(say), say(e)]), EVENING[1], EVENING[5]] : EVENING, dice('evening', B.show.day)).slice(0, 3); if (own) q.act.band = M2; this.eve = { q, E, ok: 0, i: 0, t: 5, over: false }; this.o.leave(); setTimeout(() => this.o.enter(() => new M.Cellar({ hall: q.hall, act: q.act, came: q.came, spots: r => { r.spot(-q.hall.W / 2 + 1.5, 1.3, q.hall.D / 2 - 1.2, () => (this.eve ? `At the door: ${q.came} of ${q.hall.cap}` : ''), () => note(q.want > q.hall.cap ? `🎟️ ${q.came} are in, ${q.want - q.hall.cap} went home again` : q.came < q.hall.cap * 0.5 ? `🎟️ ${q.came}. You can hear every single one` : `🎟️ ${q.came}, and it smells of wet jackets and good luck`), 2.4); }, tick: (dt, r) => this.evening(dt, r) }), q.act.n, this.fronts.door('bar')), 350);
  }
  evening(dt, r) {
    const V = this.eve; if (!V || V.over || r.talker.on || (V.t -= dt) > 0) return; if (V.i < V.E.length) { const [t, A, end] = V.E[V.i++]; V.t = 14; return void r.play(async c => { const L = mix(A, dice('evening:mix', V.i, B.show?.day || 0)), a = await c.think(t.replace('{act}', V.q.act.n), L), ok = L[a] === A[0]; if (ok) V.ok++; await c.think(ok ? end : 'It goes on somehow. But something in the room has slipped, and it does not slip back.', ['Go on']); }); }
    V.over = true; r.play(async c => { if (V.q.act.own) { const M2 = crew.members, L = AFTER[V.q.came > V.q.hall.cap * 0.7 ? 'full' : 'half']; await c.think(L[Math.floor(dice('after', B.show?.day || 0)() * L.length)].replace(/\{a\}/g, M2[0]?.n).replace(/\{b\}/g, M2[1]?.n || M2[0]?.n), ['One more minute']); } else await c.think(V.q.came > V.q.hall.cap * 0.8 ? 'The last song. They want another one, and another one after that. You stand at the back by the wall and nobody knows that it was you. You do.' : 'The last song. It was not full. But those who were here will say later that they were here.', ['Turn on the light']); this.settle(V.q, V.ok); setTimeout(() => this.o.leave(), 900); });
  }
  settle(q, ok) {
    if (!B.show) return; const own = B.show.act === 'own', k = Math.max(0, Math.min(1, q.q * 0.72 + ok / 3 * 0.28)); B.show = null; B.nights++; B.store(); for (const i of [...this.posts.keys()]) this.gone(i); clock.pass(120); const p = work.done('promoter', { q: k, part: own ? 0.8 : 1, label: own ? `${q.act.n}, your share` : q.act.n, where: q.hall.n }); this.eve = null; if (own) { const more = crew.after(k); for (const m of crew.members) bond('crew:' + m.id, 1); years.mark('ownnight'); if (more) setTimeout(() => note(`🎶 People talk about ${crew.name}. Next time it may be somewhere bigger`), 4200); } years.mark('promo'); self.feel('mood', k > 0.7 ? 7 : 2); note(`🎟️ ${q.came} of ${q.hall.cap}${q.want > q.hall.cap ? `, ${q.want - q.hall.cap} outside` : ''} · ${ok} of 3 kept calm · ${paid(p)}`); if (k > 0.6) globalThis.BerlinStreetLife?.rep(3, 'That was your evening');
  }
  /** It took place without you. */
  missed() { const q = this.result(), own = B.show.act === 'own'; B.show = null; B.store(); for (const i of [...this.posts.keys()]) this.gone(i); if (own) { crew.after(q.q * 0.5); return void this.o.life?.night?.missed(); } work.done('promoter', { q: q.q * 0.3, label: `${q.act.n}, without you`, where: q.hall.n }); note(ZORA.missed); }
  onMap() { return [...this.fronts.onMap(), ...(B.show ? COLUMNS.map(([n, x, z], i) => (B.show.up.includes(i) ? null : { k: 'work', name: `Column · ${n}`, x, z, icon: 'flag', label: `A poster for ${actOf(B.show).n} belongs here`, shut: false })).filter(Boolean) : [])]; }
  sleep() { this.shift = null; }
  async poke(rnd, tell) {
    const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, c = { ask: say, think: say, note: t => tell(t, 'note'), time() {}, rep() {}, pay: () => true, earn() {}, money: () => 9000 }, keep = JSON.stringify(B), r = { irmi: {}, zora: {}, stool: [] }, b = this.begin, n = this.night; this.begin = this.night = () => {};
    B.met = rnd(2); B.zo = rnd(2); if (rnd(3) === 0) B.show = { act: rnd(ACTS.length), hall: rnd(3), price: PRICES[rnd(3)], day: this.today + rnd(3), up: [0, 1, 2, 3, 4].slice(rnd(6)) }; const G = GUESTS[rnd(GUESTS.length)], ids = Object.keys(DRINKS); tell(G[2].replace('{}', words(Array.from({ length: 1 + rnd(4) }, () => ids[rnd(ids.length)]))), 'text'); for (const [t, A, e] of [...TROUBLE, ...EVENING]) { tell(t, 'text'); tell(e, 'text'); A.forEach(q => tell(q, 'answer')); }
    try { await [() => this.irmi(c, r), () => this.zora(c, r), () => B.show && this.result()][rnd(3)](); } finally { this.begin = b; this.night = n; for (const k in B) delete B[k]; Object.assign(B, JSON.parse(keep)); B.store(); }
  }
}
