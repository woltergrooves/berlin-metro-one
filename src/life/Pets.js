// Berlin Life — life/Pets: the dog and the cat in your life (roadmap 13g). What they are is in state/Pets.js, who they are in data/pets.js, their bodies in people/Animals.js.
//   Tierheim   Hausvaterweg in Falkenberg: twenty animals, ten minutes with each, three questions, then one comes home with you (life/shelter.js)
//   Den        at home: a basket, a bowl, and animals that walk about the room by themselves, whichever home it is
//   walk       take the lead from the basket: the dog walks in front of you through the real street, waits at shops, and hides nothing. Not in trains and cars: there it comes along and you do not see it
// Phone: Me → Pets (phone/MePage.js). Console: BerlinDev.Pets.status(), BerlinStory.pets.give('dackel')
import { ANIMALS, ASKED, BREEDS, GIFTS, NEIGHBOUR, STEP } from '../data/pets.js';
import { PETS } from '../data/economy.js';
import { pets } from '../state/Pets.js';
import { years } from '../state/Years.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { limit } from '../state/Limit.js';
import { self } from '../state/Self.js';
import { work } from '../state/Work.js';
import { Kit } from '../street/RoomKit.js';
import { NAV } from '../city/CityStream.js';
import { LookSheet } from '../ui/LookSheet.js';
import { HOURS } from '../data/jobs.js';
import { opens } from '../state/Hours.js';
import { Fronts } from './Fronts.js';
import { THREE, euro, note } from './Talk.js';
import { S as story } from './story.js';
import { send } from './mail.js';
import { bark, miaow, purr } from './petsound.js';

const HOUSE = { id: 'shelter', door: [9508.57, -5380.67, 2.752], name: 'Tierheim Berlin', sub: 'Hunde, Katzen, eine Gans', col: '#3f7a5a', sign: '#3f7a5a', ink: '#ffffff', map: { icon: 'paw', open: () => open(), label: () => `Dogs and cats · ${open() ? 'Open until 18:00' : 'Opens at 10:00'}` } }, open = () => opens(HOURS.shelter).open;
const G = () => globalThis.__berlinMetroGame, one = (L, key) => L[Math.floor(chance('pets:' + key, 'say') * L.length) % L.length], angle = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), he = p => (ANIMALS[p.k]?.she ? 'She' : 'He'), him = p => (ANIMALS[p.k]?.she ? 'her' : 'him'), its = p => (ANIMALS[p.k]?.she ? 'her' : 'his');
let lib = null, asked = false, heard = false;
/** Bodies and the hall are only fetched when there is somebody to see. */
const fetchLib = () => { if (!asked) { asked = true; Promise.all([import('../people/Animals.js'), import('./shelter.js')]).then(([a, s]) => { lib = { ...a, ...s }; }).catch(e => { console.warn('[Pets] not loaded', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return lib; };

export class Pets {
  constructor(o) {
    this.o = o; this.t = 0; this.fronts = new Fronts(o, [HOUSE]); this.fresh();
    if (!heard) { heard = true; pets.on((what, p) => { if (what === 'fed' || what === 'walked') { send('next door', one(NEIGHBOUR[what], p.id + ':' + clock.dayNumber).replace('%s', p.name), { name: what === 'fed' ? 'Ilse' : 'Herr Brandt' }); years.mark(what === 'fed' ? 'fed' : 'lent'); } if (what === 'walk') note(`🐕 ${p.name} has had ${its(p)} walk. Everything else today is extra`); if (what === 'closer') note(`${p.cat ? '🐈' : '🐕'} ${p.name}: ${STEP[pets.step(p)].toLowerCase()}`); if (what === 'new') { years.mark('newpet'); years.marks.petname = p.name; years.store(); } }); }
  }
  fresh() { pets.reload(); this.drop(); this.den?.drop(); this.den = null; }
  /** For the test menu and the checks: an animal without the way there. */
  give(k, name) { const o = pets.list.find(p => !!p.cat === !!BREEDS[k].cat); if (o) pets.back(o.id); globalThis.BerlinStreet?.earn(PETS.fee[BREEDS[k].cat ? 'cat' : 'dog'], 'Test: for the Tierheim', { src: 'pets' }); return pets.adopt(k, name); }
  onMap() { return this.fronts.onMap(); }
  sleep() { this.body?.hide(); this.line?.scale.setScalar(0.0001); }
  away() { this.sleep(); }

  // ── In the street ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); if (Math.hypot(HOUSE.x - x, HOUSE.z - z) < 120) fetchLib(); this.den?.drop(); this.den = null; const p = pets.out; if (!p) return void (this.body && this.drop()); if (!fetchLib()) return; if (years.data && this.o.life?.jail?.locked) return void pets.take(null); this.walk(Math.min(dt, 0.1), x, z, p);
  }
  drop() { this.body?.drop(); this.body = null; this.line?.removeFromParent(); this.line?.geometry.dispose(); this.line = null; this.poo?.g.removeFromParent(); this.poo = null; this.stick?.g?.removeFromParent(); this.stick = null; }
  walk(dt, x, z, p) {
    const D = this.o.drive() || {}, st = this.o.city.stream, yaw = this.o.game.player.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), v = this.at0 ? Math.hypot(x - this.at0[0], z - this.at0[1]) / Math.max(dt, 0.001) : 0; this.at0 = [x, z]; this.v = (this.v || 0) + (Math.min(v, 14) - (this.v || 0)) * clamp(dt * 4); this.still = this.v < 0.25 ? (this.still || 0) + dt : 0;
    if (!this.body || this.body.pet !== p.id || this.body.col !== p.col) { this.drop(); this.body = new lib.Animal(this.o.city.root, p.k, { collar: p.col }); Object.assign(this.body, { pet: p.id, col: p.col, far: 1e9 }); this.mood = 'go'; this.next = 260 + chance('pets:way', p.id) * 300; this.m = 0; }
    const A = this.body, { S, L } = A.q.p, may = (a, b) => st.free(a, b, 0.16), small = S < 0.4; if (D.kind && (D.kind !== 'bike' || small || this.v > 7)) { A.hide(); this.line?.scale.setScalar(0.0001); A.far = 1e9; return; }
    if (A.far > 26 || !A.g.visible) { const q = st.freeNear(x - fx * 1.2 - fz * 0.6, z - fz * 1.2 + fx * 0.6); A.put(q[0], q[1], Math.atan2(fx, fz), 0.1); }
    const ground = st.nav(A.x, A.z) === NAV.road ? 0.004 : 0.104; A.gy = (A.gy ?? ground) + (ground - (A.gy ?? ground)) * clamp(dt * 9); A.far = Math.hypot(A.x - x, A.z - z); const to = Math.atan2(x - A.x, z - A.z); let mode = 'stand', happy = 0.45, lookAt = null, top = Math.max(S * 3.2, this.v * 1.3) + clamp(A.far - 2.4, 0, 4) * 1.6, goal = [x + fx * 2.3 + fz * 0.75, z + fz * 2.3 - fx * 0.75];
    const step = Math.min(3, this.v * dt); if (A.far < 6 && D.kind !== 'car') { this.m += step; this.sum = (this.sum || 0) + step; if (this.sum > 25) { pets.walked(p, this.sum); years.mark('dogkm', this.sum / 1000); years.marks.petname = p.name; this.sum = 0; } }
    if (this.stick) { const q = this.stick; q.t += dt; if (q.how === 'fly') { const k = Math.min(1, q.t / 0.9); q.g.position.set(q.a[0] + (q.b[0] - q.a[0]) * k, 0.14 + (1 - k) * 1.2 + Math.sin(k * Math.PI) * 1.5, q.a[1] + (q.b[1] - q.a[1]) * k); q.g.rotation.set(q.t * 9, q.t * 7, 0.4); if (k === 1) q.how = 'run'; } goal = q.how === 'back' ? [x + fx * 0.9, z + fz * 0.9] : q.b; top = S * 9 + 1.5; happy = 1; const d = Math.hypot(A.x - goal[0], A.z - goal[1]); if (q.how === 'run' && d < 0.5) q.how = 'back'; else if (q.how === 'back' && A.far < 1.7 || q.t > 14) { q.g.removeFromParent(); this.stick = null; if (q.t <= 14) { pets.love(p, 2); note(chance('pets:stick', Math.round(this.m)) < 0.3 ? `🪵 ${p.name} has brought a stick. It is a different one` : `🪵 ${p.name} puts the stick on your foot and looks at it, and at you`); } } if (q.how === 'back') { q.g.position.set(A.x + Math.sin(A.yaw) * L * 0.85, A.y + S * 0.92, A.z + Math.cos(A.yaw) * L * 0.85); q.g.rotation.set(0, A.yaw, 0); } }
    else if (this.squat > 0) { this.squat -= dt; goal = null; mode = 'sit'; happy = 0; lookAt = this.squat > 1.6 ? null : to; if (this.squat <= 0) this.leave(A, S); }
    else if (this.m > this.next && this.v < 3 && !this.poo) { this.next = this.m + 620 + chance('pets:way', `${p.id}:${Math.round(this.m)}`) * 500; this.squat = 4.2; note(`🐕 ${p.name} has stopped and looks thoughtfully into the distance`); }
    else if (this.still > 1.2) { const q = Math.floor((this.still - 1.2) / 7) % 4; if (q === 0) { mode = 'sniff'; goal = [x + fx * 1.7 + fz * 1.0, z + fz * 1.7 - fx * 1.0]; } else { goal = null; mode = q === 1 ? 'sit' : q === 2 ? 'stand' : 'lie'; lookAt = to; happy = 0.6; } }
    if (goal && !this.stick && A.far > 1 && (goal[0] - x) * (A.x - x) + (goal[1] - z) * (A.z - z) < 0) goal = [x + fz * 1.15 + fx * 0.8, z - fx * 1.15 + fz * 0.8];   // from behind you: round you, not through you
    if (goal) { const left = A.to(dt, goal[0], goal[1], top, may); if (left < 0.25) A.v *= 0.8; if (mode === 'sniff' && left > 0.4) mode = 'stand'; if (left > 1.5 && A.v < 0.05) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > 2.5) { this.stuck = 0; A.far = 1e9; } } else this.stuck = 0; } else { A.v = 0; if (lookAt !== null && mode === 'sit') A.yaw += angle(to - A.yaw) * clamp(dt * 2); }
    A.pose(dt, { mode, happy: p.b > 49 ? Math.max(happy, 0.6) : happy, look: lookAt, y: A.gy }); this.lead(A, x, z, fx, fz, !this.stick);
    if (this.poo) { const q = this.poo; if (Math.hypot(q.x - x, q.z - z) > 17) { q.g.removeFromParent(); this.poo = null; if (!q.left) { globalThis.BerlinStreetLife?.rep(-1, 'Left something lying'); note(`💩 Behind you a voice: “Excuse me! ${p.name} has lost something!”`); } } }
    if (!this.told && this.m > 60 && p.b < 26) { this.told = 1; note(`🐕 Look at ${p.name} from close by, and the yellow button is for ${him(p)}`); }
  }
  leave(A, S) { const k = (this.kit ||= new Kit(this.fronts.root)), g = new THREE.Group(), r = 0.02 + S * 0.035; [[0, 0, 1], [r * 0.8, r * 0.3, 0.85], [-r * 0.3, r * 0.9, 0.75], [0.1 * r, 0.5 * r, 0.6]].forEach(([x, z, s], i) => k.mesh((k.lump ||= new THREE.SphereGeometry(1, 10, 8)), k.c('#4a3320', 0.7), x, r * (0.6 + (i === 3 ? 0.9 : 0)), z, g).scale.set(r * s, r * s * 0.7, r * s)); const x = A.x - Math.sin(A.yaw) * A.q.p.L * 0.7, z = A.z - Math.cos(A.yaw) * A.q.p.L * 0.7; g.position.set(x, A.y, z); this.o.city.root.add(g); this.poo = { g, x, z }; }
  /** The lead: a red ribbon from the collar to your hand, longer when there is room. */
  lead(A, x, z, fx, fz, on) {
    const N = 12; if (!this.line) { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N; i++) for (const o of [0, 2]) { const a = i * 4 + o; I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 12), 3)); g.setIndex(I); const m = new THREE.MeshBasicMaterial({ name: 'City_Lead', color: '#a5251f', side: THREE.DoubleSide }); m.userData.outdoor = true; this.line = new THREE.Mesh(g, m); this.line.frustumCulled = false; this.o.city.root.add(this.line); }
    this.line.scale.setScalar(on && A.far < 5 ? 1 : 0.0001); if (!on) return; const n = A.q.p, a = [A.x + Math.sin(A.yaw) * n.L * 0.5, A.y + n.S * (A.k.sit > 0.5 ? 1.12 : 1.02), A.z + Math.cos(A.yaw) * n.L * 0.5], b = [x + fx * 0.32 + fz * -0.24, 1.02, z + fz * 0.32 + fx * 0.24], P = this.line.geometry.attributes.position, sag = clamp(1 - Math.hypot(a[0] - b[0], a[2] - b[2]) / 3) * 0.5; for (let i = 0; i <= N; i++) { const t = i / N, X = a[0] + (b[0] - a[0]) * t, Y = Math.max(A.y + 0.02, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag), Z = a[2] + (b[2] - a[2]) * t, w = 0.006; P.setXYZ(i * 4, X, Y - w, Z); P.setXYZ(i * 4 + 1, X, Y + w, Z); P.setXYZ(i * 4 + 2, X - w * fz, Y, Z + w * fx); P.setXYZ(i * 4 + 3, X + w * fz, Y, Z - w * fx); } P.needsUpdate = true;
  }
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; if (this.fronts.at(x, z)) return open() ? { text: '🐾 Into the Tierheim', fn: () => this.shelter() } : { text: '🐾 Tierheim · opens at 10:00', fn: () => note('Behind the door twenty voices say that you should come back at ten') };
    const p = pets.out, A = this.body; if (!p || !A) return null; const q = this.poo; if (q && Math.hypot(q.x - x, q.z - z) < 1.9) return { text: 'Pick it up', fn: () => { q.g.removeFromParent(); this.poo = null; self.feel('mood', 1); note(pets.first('bag') ? '💩 In the bag. A lady nods at you from the other side of the street. You belong here now' : '💩 In the bag'); } };
    if (this.stick || this.v > 0.6 || A.far > 2.9) return null; const yaw = this.o.game.player.yaw, off = Math.abs(angle(Math.atan2(-(A.x - x), -(A.z - z)) - yaw)); if (off > 0.42) return null; if (!pets.data.today['s' + p.id]) return { text: `Stroke ${p.name}`, fn: () => this.stroke(p, A) };
    const n = this.o.city.stream.nav(x, z); if (n === NAV.green || n === NAV.path) return { text: '🪵 Throw a stick', fn: () => this.toss(x, z, yaw) }; return null;
  }
  toss(x, z, yaw) { const S = this.o.city.stream; let b = null; for (const r of [13, 10, 7, 5]) { const q = [x - Math.sin(yaw) * r, z - Math.cos(yaw) * r]; if (S.free(q[0], q[1], 0.3) && S.nav(...q) !== NAV.water && S.nav(...q) !== NAV.road) { b = q; break; } } if (!b) return note('Not here. There is something in the way, and it belongs to somebody'); const k = (this.kit ||= new Kit(this.fronts.root)), g = new THREE.Group(); k.box(k.c('#6a4a2c', 0.9), 0.42, 0.025, 0.025, 0, 0, 0, g); this.o.city.root.add(g); this.stick = { g, a: [x, z], b, t: 0, how: 'fly' }; bark(this.body.height, 0.18, 1); }
  stroke(p, A) { if (pets.first('s' + p.id)) { pets.love(p, 3); self.feel('mood', 2); } if (p.cat) purr(); else bark(A.height, 0.12, 1); A.glad = 5; const B = ANIMALS[p.k], n = (this.n = (this.n || 0) + 1); note(p.met++ ? `${p.cat ? '🐈' : '🐕'} ${p.name} ${B.home[n % B.home.length]}` : B.meet); pets.store(); }

  // ── The Tierheim ──
  shelter() { const L = fetchLib(); if (!L) return void note('The door sticks. Behind it somebody is looking for the key'); const T = this; this.o.enter(() => new L.Shelter({ gone: k => pets.list.some(p => p.k === k), spots: r => T.hall(r) }), 'Tierheim Berlin', this.fronts.door('shelter')); }
  hall(r) {
    const T = this, boss = r.person({ x: 4.45, z: 9.9, yaw: -Math.PI / 2, kind: 'f_sweater', seed: 7401, name: 'Frau Wendt' }), vet = r.person({ x: -3.9, z: 10.9, yaw: 0.5, kind: 'm_shirt', seed: 7402, name: 'The vet' }), met = pets.data.f;
    r.spot(2.6, 1.3, 9.8, () => (work.left('keeper') && years.has('keeper') ? `Help out · about ${euro(work.offer('keeper').pay)}` : 'Talk to Frau Wendt'), () => r.play(async c => {
      if (years.has('keeper')) { if (!work.left('keeper')) return void await c.ask('“That was enough for this week. The goose needs a rest from you as well.”', ['See you soon']); if (await c.ask('“You have the paper from the evening school? Good. We have no gloves in your size and no time.” Three hours.', ['Give me the bucket', 'Not today'])) return; return T.o.life?.years?.shift(r, c, 'keeper', boss); }
      const k = await c.ask(pets.list.length ? `“And how is ${pets.list[0].name}?” She asks it as if she could see through you.` : '“Hello. Quietly, please, they have just stopped. Everybody here has a card. Read it, and then take your time. They have time.”', ['What do I have to know?', 'What does it cost?', 'Can I work here?', 'I will look around']);
      if (k === 0) await c.ask('“A bowl, a basket, food for a few days. A dog wants to go out once a day, you do not need to be a marathon runner. A cat wants nothing. That is the difficult thing about her.”', ['And if I am away?']) === 0 && await c.ask('“Then somebody in the house looks in. In Berlin there is always somebody who has a key. You never asked for it, but they have it.”', ['Good to know']); if (k === 1) await c.ask(`“${euro(PETS.fee.dog)} for a dog, ${euro(PETS.fee.cat)} for a cat. That is not the price. That is what the vaccinations cost. For a dog the city then wants its tax: ${euro(PETS.tax)} every four weeks. For cats it wants nothing. It is afraid of them.”`, ['Understandable']); if (k === 2) await c.ask('“With a paper from the Volkshochschule in Gipsstraße, animal care, four lessons. Then you can come and get bitten properly.”', ['I will think about it']);
    }, boss), 2.4);
    r.spot(-3.9, 1.1, 9.4, () => (pets.list.length ? `Check-up for ${pets.list[0].name} · ${euro(PETS.vet)}` : 'Talk to the vet'), () => r.play(async c => {
      const p = pets.list[0]; if (!p) return void await c.ask('He is holding a hamster. The hamster is holding him. “It is a stalemate,” he says.', ['Good luck']); if (!limit.left('vet')) return void await c.ask('“Healthy an hour ago, healthy now. I do not charge for that.”', ['Thank you']); if (!c.pay(PETS.vet, `Check-up for ${p.name}`, { src: 'pets' })) return void await c.ask('“Come back when you have it. It is nothing bad. It is only an animal that looks at me.”', ['I see']); limit.use('vet'); pets.love(p, 5); c.time(20);
      await c.ask([`He listens to ${him(p)} for a long time. “A heart like a small tractor,” he says. “A good tractor.”`, `“Teeth: good. Ears: good. Opinion of me: poor.” ${p.name} looks at the wall.`, `“How old is ${p.name}?” ${pets.years(p)}. “In dog years that is nonsense,” he says. “Everybody asks. Healthy.”`][Math.floor(chance('pets:vet', p.id) * 3) % 3], ['That is good to hear']);
    }, vet), 2.2);
    for (const [k, A] of Object.entries(ANIMALS)) { const q = T.pen(k), B = BREEDS[k]; r.spot(q.x + (q.dog ? 0.1 : -0.1), 1.1, q.z, () => (pets.list.some(p => p.k === k) ? '' : `${A.name} · ${B.n}`), () => r.play(async c => {
      const she = A.she ? 'She' : 'He', w = A.she ? 'her' : 'him'; for (;;) { const known = met['m:' + k], L = [`Ten minutes with ${A.name}`, `Why does ${A.she ? 'she' : 'he'} belong to Berlin?`, `Take ${w} home · ${euro(PETS.fee[B.cat ? 'cat' : 'dog'])}`, 'Another time'], a = await c.think(`${A.name}. ${B.n}, ${A.age} years old. ${A.line}`, L); if (a === 3) return; if (a === 1) { await c.think(A.berlin, ['I see']); continue; }
        if (a === 0) { c.time(10); met['m:' + k] = 1; pets.store(); const o = r.pets?.get(k); if (o) { o.met = 1; if (B.cat) purr(); else bark(B.S, 0.25, 2); } self.feel('mood', known ? 0 : 2); await c.think(A.meet, [`Hello, ${A.name}`]); continue; }
        if (!known) { await c.ask(`“Without having met? ${she} has a say in this as well,” calls Frau Wendt from the counter. “Ten minutes. Then we will talk.”`, ['Of course'], null, 'Frau Wendt'); continue; } if (await T.adopt(c, k, r)) return; return; }
    }), 1.9); }
  }
  pen(k) { return lib?.penOf ? lib.penOf(k) : { x: 0, z: 0, dog: 1 }; }
  async adopt(c, k, r) {
    const A = ANIMALS[k], B = BREEDS[k], cat = !!B.cat, say = (t, L) => c.ask(t, L, null, 'Frau Wendt'); if (story.on && !story.key) return void await say('“Where do you live?” You think about it. “Then first the key, and then the animal,” she says kindly. “In that order.”', ['That is fair']); if (!pets.free(k)) return void await say(`“You have a ${cat ? 'cat' : 'dog'} already. One of each, that is the rule of the house. ${pets.list.find(p => !!p.cat === cat).name} would tell you the same.”`, ['Probably']);
    if (!limit.left('adopt')) return void await say('“Sleep on it. It is a good sign when somebody comes back.”', ['Until tomorrow']); let ok = 0; for (const [i, [q, L, yes, no]] of ASKED.entries()) { const turn = Math.floor(chance('pets:ask', k + i) * 3), M = L.map((_, n) => (n + turn) % 3), a = M[await say(q, M.map(n => L[n]))]; if (a === 0) ok++; await say(a === 0 ? yes : no, ['…']); } if (ok < 2) { limit.use('adopt'); return void await say(`“I believe that you like ${A.name}. I do not believe yet that you have thought about it. Come back tomorrow, and we will say no more about today.”`, ['Until tomorrow']); }
    const fee = PETS.fee[cat ? 'cat' : 'dog']; if (await say(`“Good. Sign here, here, and the paw goes there. ${euro(fee)}, please.”`, [`Pay ${euro(fee)}`, 'I need a night'])) return; if (c.money() < fee) return void await say('You count. It is not enough. “We are open until six every day,” she says. “And nobody else has asked.”', ['I will come back']);
    const name = await LookSheet.ask({ title: 'The name', text: `The card says ${A.name}. You may keep that. ${A.she ? 'She' : 'He'} listens to it about half of the time.`, value: A.name, ok: 'That is the name', max: 18 }), p = pets.adopt(k, name || A.name); if (!p) return void await say('“The machine does not want your card. It does not like anybody.”', ['I will come back']); if (/^kaiser$/i.test(p.name)) await say('She looks at her screen. “Kaiser? There is already one at Rosa-Luxemburg-Platz. Registered in 1993. He must be very old by now. Nobody here has ever seen him.”', ['Strange']);
    await say(cat ? `She puts ${p.name} into a basket with a lid. “Our driver goes past your place. When you are home, ${A.she ? 'she' : 'he'} is home. Do not run after ${A.she ? 'her' : 'him'}. Sit down. That is all.” Food for three days is in the bag.` : `She puts the lead into your hand. ${p.name} looks at the lead, at the door, and at you. “Well then,” says Frau Wendt. “Go.” Food for three days is already on its way.`, [`Come on, ${p.name}`.slice(0, 60)]); if (!cat) { pets.take(p); note(`🐕 ${p.name} goes with you. ${he(p)} walks in front, you hold the lead`); } else note(`🐈 ${p.name} is waiting at home. Waiting is perhaps the wrong word`); void r; return true;
  }

  // ── Indoors ── every frame while you are in any room (life/index.js)
  inside(dt, room, eye) {
    const id = homeOf(room), here = id && id === pets.place(); if (this.den && this.den.room !== room) { this.den.drop(); this.den = null; } if (!here) { if (pets.out && this.body && this.waits !== room) { this.waits = room; if (pets.first('wait')) note(`🐕 ${pets.out.name} waits outside the door and tells everybody about you`); } return; }
    if (!pets.list.length) return; if (!fetchLib()) return; if (!this.den) { if (pets.out) { pets.take(null); this.drop(); } this.den = new Den(this, room); } this.den.update(Math.min(dt, 0.1), eye);
  }
  test() { this.o.city.root.add?.(new THREE.Group()); }
}
/** Which of your homes this room is, or ''. */
export function homeOf(r) { if (!r) return ''; if (r.kind === 'flat' && r.fixed || r.plant && r.glass && r.name === 'Your flat') return 'rosa'; if (r.mode === 'home' && r.P && r.id) return r.id; return r.f && r.fixed && !r.show && typeof r.id === 'string' && r.ctx ? 'pb:' + r.id : ''; }

/** At home. A net of points over the floor says where an animal can walk, in every room there is. */
class Den {
  constructor(own, room) {
    this.own = own; this.room = room; this.s = 0.24; this.t = 0; const k = (this.kit = new Kit(room.group)), g = (this.g = new THREE.Group()); room.group.add(g); this.net(); this.L = pets.list.map((p, i) => ({ p, i, path: [], act: 'curl', pause: 2 + i * 3 })); this.spots = []; const nook = this.nooks(this.L.length * 2 + 1);
    this.L.forEach((q, i) => {
      const { p } = q, B = BREEDS[p.k], r = Math.max(0.24, B.L * 0.72), b = (q.bed = nook[i] || this.cells[0]), f = (q.food = nook[this.L.length + i] || this.cells[1] || b), c = k.c(p.cat ? '#7a5a8a' : '#4f6a7a', 0.95); k.mesh(new THREE.TorusGeometry(r, 0.055, 8, 26).rotateX(Math.PI / 2), c, b[0], 0.055, b[1], g); k.mesh(new THREE.CylinderGeometry(r, r, 0.035, 26), k.c('#e6d9bd', 1), b[0], 0.02, b[1], g); const bowl = new THREE.CylinderGeometry(0.085, 0.105, 0.055, 20); k.mesh(bowl, k.c('#c9ccd0', 0.3, 0.7), f[0], 0.03, f[1], g); k.mesh(bowl, k.c('#4f86a8', 0.4), f[0] + 0.25, 0.03, f[1], g); k.mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.006, 18), k.c('#a9c6d6', 0.05), f[0] + 0.25, 0.057, f[1], g); q.fill = k.mesh(new THREE.SphereGeometry(0.072, 14, 8), k.c('#7a4a2a', 1), f[0], 0.05, f[1], g); q.fill.scale.y = 0.35; if (!p.cat) { const l = k.mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 24).rotateX(Math.PI / 2), k.c('#a5251f', 0.7), b[0] + r * 0.7, 0.125, b[1], g); l.scale.z = 0.7; }
      const add = (x, z, label, fn, reach = 1.7) => { const s = { x, y: 0.4, z, label, fn, reach, base: 0 }; room.spots.push(s); this.spots.push(s); return s; }, id = pets.food(p), has = () => (globalThis.BerlinStreet?.has?.(id) || 0) > 0;
      add(f[0], f[1], () => (p.bowl >= 2 ? '' : has() ? `Fill the bowl for ${p.name}` : p.bowl ? 'The bowl · enough for today' : 'The bowl is empty'), () => { if (pets.fill(p)) { note(`${p.cat ? '🐈' : '🐕'} Enough for ${p.bowl} days. ${p.name} was here before the first piece fell`); q.goal = 'eat'; q.path = this.way(q.A, q.food); } else note(p.bowl ? 'Today is covered. Supermarkets and the Späti have more' : `${p.cat ? 'Katzenfutter' : 'Hundefutter'} is in every supermarket and in the Späti. ${p.name} knows this, too`); });
      if (!p.cat) add(b[0], b[1], () => (pets.out ? 'Hang the lead up again' : `Take ${p.name} for a walk`), () => { if (pets.out) { pets.take(null); return note('The lead is back in the basket. A sigh, not from you'); } pets.take(p); q.goal = 'door'; q.path = this.way(q.A, this.door); bark(B.S, 0.25, 3); note(`🐕 ${p.name} is already at the door. ${he(p)} has been for years`); });
      q.A = new lib.Animal(room.group, p.k, { collar: p.col, shadow: true }); q.A.put(b[0], b[1], chance('den', p.k) * 6, 0.01); q.touch = add(b[0], b[1], () => (LookSheet.on ? '' : !pets.data.today['s' + p.id] ? `Stroke ${p.name}` : !pets.data.today['p' + p.id] ? `Play with ${p.name}` : `Look at ${p.name}`), () => this.touch(q), 2);
      if (chance('den:hello', p.k) < 0.8) { q.goal = 'you'; q.pause = 0; q.act = 'stand'; }
    }); const cat = pets.cat; if (cat && cat.b > 45 && chance('pets:gift', cat.k) < 0.22 && pets.first('gift')) note(`🐈 ${cat.name} has put something in front of your shoes: ${one(GIFTS, 'gift')}`); if (cat) { years.marks.catname = cat.name; }
  }
  /** Can an animal stand there? */
  ok(x, z, r = 0.2) { const R = this.room, P = R.P; if (Math.abs(x) > R.W / 2 - r - 0.06 || z > R.D / 2 - r - 0.1 || z < (P ? P.zw : -R.D / 2) + r + 0.08) return false; if (R.clear && R.f) return R.clear(x, z); return !R.blocks.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r); }
  net() {
    const R = this.room, s = this.s, e = R.entry(), nx = (this.nx = Math.ceil(R.W / s) + 1), nz = (this.nz = Math.ceil(R.D / s) + 1), ok = new Uint8Array(nx * nz); this.x0 = -R.W / 2; this.z0 = -R.D / 2; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[j * nx + i] = this.ok(this.x0 + i * s, this.z0 + j * s) ? 1 : 0; this.free = ok; let c = this.cell(e[0], e[1]); if (!ok[c]) { let b = 1e9, at = c; for (let i = 0; i < ok.length; i++) if (ok[i]) { const q = this.pos(i), d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < b) { b = d; at = i; } } c = at; } this.door = this.pos(c);
    const seen = new Uint8Array(nx * nz), Q = [c]; seen[c] = 1; for (let h = 0; h < Q.length; h++) for (const n of this.round(Q[h])) if (ok[n] && !seen[n]) { seen[n] = 1; Q.push(n); } this.free = seen; this.cells = Q.map(i => this.pos(i));
  }
  cell(x, z) { return Math.max(0, Math.min(this.nz - 1, Math.round((z - this.z0) / this.s))) * this.nx + Math.max(0, Math.min(this.nx - 1, Math.round((x - this.x0) / this.s))); }
  pos(i) { return [this.x0 + (i % this.nx) * this.s, this.z0 + Math.floor(i / this.nx) * this.s]; }
  round(i) { const x = i % this.nx, z = Math.floor(i / this.nx), L = []; if (x) L.push(i - 1); if (x < this.nx - 1) L.push(i + 1); if (z) L.push(i - this.nx); if (z < this.nz - 1) L.push(i + this.nx); return L; }
  /** Quiet places: against a wall, not on the way to the door, not where there is something else to do. */
  nooks(n) { const out = [], score = c => { let wall = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!this.free[this.cell(c[0] + a * 0.4, c[1] + b * 0.4)]) wall++; const d = Math.hypot(c[0] - this.door[0], c[1] - this.door[1]), s = Math.min(3, ...this.room.spots.map(q => Math.hypot(q.x - c[0], q.z - c[1]))); return wall * 1.1 + Math.min(d, 2.4) * 0.8 - Math.max(0, d - 5) * 0.3 + Math.min(s, 1.4) * 1.6; }; const L = this.cells.filter(c => Math.hypot(c[0] - this.door[0], c[1] - this.door[1]) > 1.1).map(c => [score(c), c]).sort((a, b) => b[0] - a[0]); for (const [, c] of L) { if (out.length >= n) break; if (out.every(o => Math.hypot(o[0] - c[0], o[1] - c[1]) > 1.15)) out.push(c); } return out; }
  /** The way from an animal to a point, round the furniture. */
  way(A, to) { const a = this.cell(A.x, A.z), b = this.cell(to[0], to[1]); if (a === b) return [to]; const from = new Int32Array(this.nx * this.nz).fill(-1), Q = [b]; from[b] = b; for (let h = 0; h < Q.length && from[a] < 0; h++) for (const n of this.round(Q[h])) if (from[n] < 0 && (this.free[n] || n === a)) { from[n] = Q[h]; Q.push(n); } if (from[a] < 0) return []; const P = []; for (let i = a, k = 0; i !== b && k < 900; k++) { i = from[i]; P.push(this.pos(i)); } P[P.length - 1] = to; const out = []; let c = [A.x, A.z]; for (let i = 0; i < P.length;) { let j = P.length - 1; while (j > i && !this.line(c, P[j])) j--; out.push(P[j]); c = P[j]; i = j + 1; } return out; }
  line(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.12); for (let i = 1; i < n; i++) if (!this.free[this.cell(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)]) return false; return true; }
  touch(q) {
    const { p, A } = q, B = BREEDS[p.k], L = ANIMALS[p.k].home; q.path = []; q.pause = 3; if (pets.first('s' + p.id)) { pets.love(p, 3); self.feel('mood', 2); if (p.cat) { purr(); years.mark('cat'); } else bark(B.S, 0.14, 1); q.act = 'sit'; q.glad = 6; note(p.cat ? `🐈 ${p.name} purrs. ${he(p)} decides when it is over` : `🐕 ${p.name} leans against your leg with ${its(p)} whole weight`); return; }
    if (pets.first('p' + p.id)) { clock.pass(10); pets.love(p, 3); self.feel('mood', 2); q.play = 6; q.glad = 9; if (p.cat) miaow(B.S, 0.16); else bark(B.S, 0.22, 2); note(p.cat ? `🐈 A piece of string. For ten minutes ${p.name} is a panther` : `🐕 Ten minutes with an old sock. ${p.name} has won, nine to nothing`); return; } p.met++; pets.store(); note(`${p.cat ? '🐈' : '🐕'} ${p.name} ${L[p.met % L.length]}`); void A;
  }
  pickSpot(q, n) { const L = this.cells; return L[Math.floor(chance('den:' + q.p.k, 'to' + n + ':' + Math.floor(clock.minute / 5)) * L.length) % L.length]; }
  update(dt, eye) {
    this.t += dt; for (const q of this.L) {
      const { p, A } = q, { S, L } = A.q.p, dist = Math.hypot(eye.x - A.x, eye.z - A.z), to = Math.atan2(eye.x - A.x, eye.z - A.z); q.fill.visible = p.bowl > 0 && (q.goal !== 'eat' || q.path.length > 0 || true); q.touch.x = A.x; q.touch.z = A.z; if (q.glad > 0) q.glad -= dt; let mode = q.act, speed = S * (q.play > 0 ? 8 : 2.6);
      if (q.play > 0) { q.play -= dt; if (!q.path.length) q.path = this.way(A, this.pickSpot(q, Math.floor(q.play * 2))); }
      if (q.path.length) { const g = q.path[0], end = q.path.length === 1, stop = q.goal === 'you' && dist < 0.75 + L * 0.7, d = stop ? 0 : A.to(dt, g[0], g[1], end ? speed : speed * 1.1); mode = 'stand'; q.wait = (q.wait || 0) + (A.v < 0.04 ? dt : -q.wait || 0); if (stop) { q.path = []; } else if (d < (end ? 0.12 : 0.2)) q.path.shift(); else if (q.wait > 3) { q.path = []; q.wait = 0; }
        if (!q.path.length) { A.v = 0; const w = q.goal; q.goal = ''; q.n = (q.n || 0) + 1; const r = chance('den:' + p.k, 'act' + q.n); q.act = w === 'eat' ? 'eat' : w === 'bed' ? 'curl' : w === 'you' ? (p.cat ? 'sit' : 'stand') : w === 'door' ? 'sit' : r < 0.45 ? 'sit' : r < 0.75 ? 'lie' : 'sniff'; q.pause = w === 'eat' ? 7 : w === 'bed' ? 26 : w === 'door' ? 40 : 5 + r * 9; if (w === 'eat') A.yaw = Math.atan2(q.food[0] - A.x, q.food[1] - A.z) || A.yaw; } }
      else { A.v = 0; if ((q.pause -= dt) <= 0) { const n = (q.n = (q.n || 0) + 1), r = chance('den:' + p.k, 'next' + n + ':' + Math.floor(clock.minute / 10)), G1 = q.goal === 'you' ? 'you' : r < 0.22 ? 'you' : r < 0.5 ? 'bed' : r < 0.6 && p.bowl > 0 ? 'eat' : 'some'; q.goal = G1; const goal = G1 === 'you' ? this.near(eye) : G1 === 'bed' ? q.bed : G1 === 'eat' ? this.near({ x: q.food[0], z: q.food[1] - 0.2 }) : this.pickSpot(q, n); q.path = this.way(A, goal); if (!q.path.length) q.pause = 4; } if ((mode === 'sit' || mode === 'stand') && dist < 2.6) A.yaw += angle(to - A.yaw) * clamp(dt * 1.6); }
      const up = Math.hypot(A.x - q.bed[0], A.z - q.bed[1]) < 0.2 ? 0.035 : 0.006; A.pose(dt, { mode, happy: q.glad > 0 ? 1 : dist < 3 ? 0.5 + p.b / 250 : 0.2, look: dist < 3.2 && mode !== 'curl' && mode !== 'eat' ? to : null, y: up });
    }
  }
  near(e) { let b = this.cells[0], d = 1e9; for (const c of this.cells) { const q = Math.hypot(c[0] - e.x, c[1] - e.z); if (q < d) { d = q; b = c; } } return b; }
  drop() { for (const q of this.L) q.A?.drop(); this.room.spots = this.room.spots.filter(s => !this.spots.includes(s)); this.g.removeFromParent(); this.kit.dispose(); }
}

