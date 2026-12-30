// Berlin Life — life/Acts: twenty-eight things to do inside the Ring (claude/PLAN-activiteiten.md): the döner shift when the clubs empty, bingo at Nollendorfplatz, a night in a hotel lobby. Nobody sends you. You come past, or somebody mentions it.
//   Everything about an act stands in data/acts.js: where, when, who, what happens. This file only plays it: outside in the street (Stand, small yellow signs) or behind a door of its own (Fronts, JobRoom).
//   A beat   say (a talk, script.js) · read (somebody stands in front of you, what do you do) · carry · order · time (the button tells you what you see, press when it is right) · go (walk there yourself, sometimes with people behind you)
//   You may walk away at any moment and lose nothing. What you did well is in the pay or in the mood, never in a list. Once a lived day each.
// Save section `acts`: n { id: times }, f { flag: value }, art [[title, kind, until day]] your posters that still hang in the city
import { THREE, Stand, Talker, bond, note } from './Talk.js';
import { Fronts } from './Fronts.js';
import { section } from './save.js';
import { tell } from './script.js';
import { Kit } from '../street/RoomKit.js';
import { Walker } from '../people/Crowd.js';
import { ACTS, POSTER } from '../data/acts.js';
import { LOOKS } from '../data/self.js';
import { chance, dice } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { high } from '../state/High.js';
import { opens } from '../state/Hours.js';
import { limit } from '../state/Limit.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { work, paid } from '../state/Work.js';
import { years } from '../state/Years.js';
import { you } from '../walk/Player.js';

export const S = section('acts', () => ({ n: {}, f: {}, art: [] }));
const low = t => t[0].toLowerCase() + t.slice(1), cap = t => t[0].toUpperCase() + t.slice(1), mean = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0.7);
/** Is it on now: hours, days, months, weather. */
export const open = a => opens(a.w).open && (!a.ok || a.ok(season));
let JobRoom = null, asked = false; const load = () => { if (asked) return; asked = true; import('./jobroom.js').then(m => { JobRoom = m.JobRoom; }).catch(e => { asked = false; console.error('[Acts]', e); }); };

export class Acts {
  constructor(o) {
    this.o = o; this.t = 0; this.run = null; this.crew = []; this.path = []; this.eye = new THREE.Vector3(); const T = this, IN = ACTS.filter(a => a.room), OUT = ACTS.filter(a => !a.room);
    this.fronts = new Fronts(o, IN.map(a => ({ id: a.id, door: a.door, name: a.sign[0], sub: a.sign[1], col: a.sign[2], sign: a.sign[3], ink: a.sign[4], map: { icon: a.icon, label: () => `${a.what}. ${opens(a.w).text}`, open: () => open(a) } })));
    this.stands = OUT.map(a => new Stand(o.life2, { id: 'act:' + a.id, title: a.n, high: 1.5, reach: 3, stayNear: 6, music: a.music, props: a.props, label: () => (limit.left('act:' + a.id) ? a.label : `Talk to ${a.host.n}`), call: a.call ? [a.call] : undefined, cast: [{ k: a.host.k, seed: a.host.seed, name: a.host.n, still: true }, ...(a.cast || []).map(([k, x, z, face, more], i) => ({ k, seed: a.host.seed + i + 1, at: [x, z], face, still: true, ...more }))], talk: c => T.meet(c, a) }, () => [a.at[0], a.at[1], a.at[2] || 0], () => open(a) || this.run?.a === a, 110));
    this.art = [0, 1, 2, 3, 4, 5].map(i => new Stand(o.life2, { id: `act-art${i}`, title: POSTER.title, high: 1.3, reach: 1.8, label: POSTER.label, cast: [], get props() { return [['poster', 0, 0, 0, S.art[i]?.[0] || '', POSTER.sub, POSTER.colour[S.art[i]?.[1] || 0]]]; }, talk: async c => { await c.ask(POSTER.see[Math.floor(chance('art', i, clock.livedDay) * POSTER.see.length)].replace('{t}', S.art[i]?.[0] || ''), ['Walk on'], null); } }, () => POSTER.at[i], () => (S.art[i]?.[2] || 0) >= clock.livedDay, 80));
  }
  fresh() { this.stop(); for (const s of [...this.stands, ...this.art]) s.drop(); }
  // ── Beginning ──
  has(a) { return { has: k => (k === 'again' ? (S.n[a.id] || 0) > 0 : !!S.f[k]), flag: (k, v) => { S.f[k] = v; S.store(); }, id: 'act:' + a.id, bond: (i, n) => bond(i, n), feel: (k, n) => self.feel(k, n), fill: t => this.fill(t) }; }
  fill(t) { const a = this.run?.a; return t.replace(/\{(\w+)\}/g, (m, k) => (k === 'host' ? a?.host.n.split(' ')[0] === 'Frau' || a?.host.n.startsWith('Herr') || a?.host.n.startsWith('Dr') ? a.host.n : a?.host.n.split(' ')[0] || m : k === 'mate' ? a?.mates?.[this.pal].n || a?.host.n : S.f[k] ?? m)); }
  /** Which of the two in the room speaks now. */
  get pal() { return Math.max(0, this.run?.i ?? 0) % 2; }
  /** Outside: somebody stands there. */
  async meet(c, a) {
    c.stay?.(); const n = S.n[a.id] || 0, p = this.o.life2()?.person?.('act:' + a.id); if (p) { p.met = 1; p.who = a.host.n; } if (!limit.left('act:' + a.id) || this.run) return void await c.ask(a.done, ['See you'], 0); const r = await tell(c, n ? a.again : a.hi, this.has(a)); if (r.end || r.q === 1) return; if (a.cost && !c.pay(a.cost, a.n)) return void await c.ask('“Come back when your pockets are heavier,” you hear. It is not meant badly.', ['All right'], 0); setTimeout(() => this.begin(a), 60);
  }
  enter(a) {
    if (!JobRoom) { load(); return void note('Somebody is coming to the door'); } const T = this; this.stop(); this.o.enter(() => new JobRoom({ C: { n: a.n, room: a.room, boss: a.host }, mates: a.mates, tick: (dt, r) => T.inRoom(dt, r), spots(r) {
      T.room = r; r.act = a; r.say(r.boss, () => (T.run ? '' : `Talk to ${a.host.n}`), c => T.ask(c, a, r)); for (const w of r.mates) r.say(w, () => (T.run ? '' : `Talk to ${w.m.n}`), async c => { S.f['t' + a.id] = (S.f['t' + a.id] || 0) + 1; S.store(); await c.ask(w.m.talk[S.f['t' + a.id] % w.m.talk.length], ['Go on'], w, w.m.n); }); for (const s of Object.keys(a.room.at)) r.spot(r.at0[s][0], 1.35, r.at0[s][1], () => T.label(s), () => T.press(s), 2.5); if (a.song) r.tune?.(a.song);
    } }), `${a.n} ${clock.dayNumber}`, this.fronts.door(a.id));
  }
  async ask(c, a, r) { const n = S.n[a.id] || 0; if (!limit.left('act:' + a.id)) return void await c.ask(a.done, ['See you'], r.boss, a.host.n); const q = await tell(c, n ? a.again : a.hi, { ...this.has(a), who: i => [r.boss, ...r.mates][i] }); if (q.end || q.q === 1) return; if (a.cost && !c.pay(a.cost, a.n)) return void await c.ask('“Next time, then,” you hear. “Sitting down costs nothing.”', ['All right'], r.boss, a.host.n); this.start = a; }
  begin(a, room = null) {
    this.stop(); if (a.wear && room) note('👕 Somebody gives you what one wears here'); const R = dice('act ' + a.id, S.n[a.id] || 0, clock.dayNumber); this.run = { a, i: -1, score: [], R, wait: 0.6, room, last: { x: a.at[0], z: a.at[1] }, at: room ? null : this.places(a) }; if (!room && !this.talker) this.talker = new Talker({ parent: this.o.city.root, reach: 0, where: a.n, src: 'act' }); if (this.talker) this.talker.where = a.n;
  }
  /** The signs in the street: near the one who asked you, on ground where you can stand. */
  places(a) {
    const L = {}, st = this.o.city.stream, busy = [[a.at[0], a.at[1]]], good = (x, z) => st.free(x, z, 0.7) && st.nav(x, z) !== 1 && busy.every(q => Math.hypot(q[0] - x, q[1] - z) > 2.6);
    for (const [k, [n, x, z]] of Object.entries(a.pts || {})) { const far = Math.abs(x) + Math.abs(z) > 200, X = far ? x : a.at[0] + x, Z = far ? z : a.at[1] + z; let q = null; for (let r = 0; r < 26 && !q; r += 1.6) for (let i = 0; i < (r ? 16 : 1) && !q; i++) { const t = i * 0.3927 + x, u = X + Math.cos(t) * r, v = Z + Math.sin(t) * r; if (good(u, v)) q = [u, v]; } q ||= st.freeNear(X, Z); busy.push(q); L[k] = { n, x: q[0], z: q[1], far, X, Z }; } return L;
  }
  /** A place further off is only known when its street is there. */
  settle(p) { const st = this.o.city.stream; if (!p.far || p.sure || !st.loaded(p.X, p.Z, 25)) return; p.sure = 1; if (!st.free(p.X, p.Z, 0.7) || st.nav(p.X, p.Z) === 1) [p.x, p.z] = st.freeNear(p.X, p.Z); else [p.x, p.z] = [p.X, p.Z]; this.signs(); }
  // ── Playing ──
  talk(fn, end = () => {}) { const r = this.run.room; if (r) return r.play(fn, r.boss, end); const h = this.host(); return this.talker.play(fn, h, end); }
  host() { const q = this.run.a, o = this.stands.find(s => s.def.id === 'act:' + q.id)?.o; return o?.cast[0] || null; }
  who(i) { const R = this.run; if (!R) return null; return R.room ? [R.room.boss, ...R.room.mates][i] : this.stands.find(s => s.def.id === 'act:' + R.a.id)?.o?.cast[i] || null; }
  next() {
    const R = this.run, a = R.a, L = a.L; R.task = null; if (++R.i >= L.length) return this.finish(); if (R.i) clock.pass(a.min ?? 8); const b = L[R.i], k = b[0], then = () => { if (this.run === R) { this.leaveGuest(); R.wait = 0.9; } };
    if (k === 'say') return void this.talk(async c => { const q = await tell(c, b.slice(1), { ...this.has(a), who: i => this.near(this.who(i)) }); if (q.q !== null) R.score.push(q.q); if (q.end) R.i = L.length; }, then);
    if (k === 'read') { const w = this.guest(b[5]); R.ask = () => this.talk(c => this.read(c, b, w), then); R.wait = w ? 3 : 0.1; return; }
    if (k === 'go') { if (b[4]) this.follow(b[4]); const p = R.at[b[1]]; const set = () => { if (this.run !== R) return; R.task = { k, to: b[1], label: b[2], text: b[3] }; if (p.far) this.o.goTo?.(p.x, p.z, p.n); this.signs(); }; if (b[5]) this.talk(async c => { await c.ask(b[5], ['Go'], this.near(this.who(0))); }, set); else set(); return; }
    const task = k === 'carry' ? { k, what: b[1], from: b[2], to: b[3], held: false, miss: 0 } : k === 'order' ? { k, L: b[2], n: 0, miss: 0 } : { k: 'time', st: b[1], verb: b[2], looks: b[3], right: b[4], i: 0, t: 0, dwell: b[3].map((_, i) => (i === b[4] ? 2.5 : 1.7) + R.R() * 1.8) }, text = k === 'carry' ? b[4] : k === 'order' ? b[1] : b[5];
    const m = text.includes('{mate}') && a.mates ? 1 + this.pal : 0; const line = this.fill(text); this.talk(async c => { await c.ask(line, ['All right'], this.near(this.who(m)), m ? a.mates[m - 1].n : a.host.n); }, () => { if (this.run === R) { R.task = task; this.signs(); } });
  }
  /** Whoever speaks and is too far away to be seen is only heard. */
  near(w) { if (!w || !this.run || this.run.room) return w; return Math.hypot(w.pos.x - this.x, w.pos.z - this.z) < 7 ? w : null; }
  async read(c, b, w) { const R = this.run; if (!R) return; const o = b[2].map((_, i) => [R.R(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]), i = o[await c.ask(this.fill(b[1]), o.map(q => b[2][q]), w)]; R.score.push(b[3][i]); await c.ask(b[4][i], ['Go on'], null); if (b[3][i] >= 0.8) self.train('talk', 1); }
  /** Somebody comes up to you. */
  guest(kind) { const R = this.run; if (!kind) return null; const seed = 9700 + Math.floor(R.R() * 280); if (R.room) return R.room.guest(kind, seed); this.leaveGuest(); const y = this.o.game.player.yaw, st = this.o.city.stream, [x, z] = st.freeNear(this.x - Math.sin(y) * 7 + 1.5, this.z - Math.cos(y) * 7), w = new Walker(this.o.city.root, { x, y: 0.1, z, kind, seed, speed: 1.5 }); w.name = w.bubbleName = ''; w.to(this.x - Math.sin(y) * 1.9, this.z - Math.cos(y) * 1.9); this.visitor = w; return w; }
  leaveGuest() { const R = this.run; if (R?.room) return void R.room.leaveGuest?.(); const w = this.visitor; if (!w) return; this.visitor = null; w.to(w.pos.x + 9, w.pos.z + 5); this.gone = [w, 9]; }
  follow(L) { this.drops(); this.path = []; this.crew = L.map((k, i) => { const w = new Walker(this.o.city.root, { x: this.x + 0.8 + i * 0.5, y: 0.1, z: this.z + 1 + (i % 2), kind: k, seed: 9640 + i * 7, speed: 1.5 }); return w; }); }
  drops() { for (const w of this.crew) w.drop(); this.crew = []; }
  // ── The one button ──
  label(s) { const R = this.run, T = R?.task; if (!T || R.room?.talker.on) return ''; const n = this.nameOf(s); if (T.k === 'go') return s === T.to ? T.label : ''; if (T.k === 'time') return s === T.st ? `${T.looks[T.i]} · ${T.verb}` : ''; if (T.k === 'carry') return T.held ? `Put it down · ${n}` : `Take it here · ${n}`; return `Now ${n}`; }
  nameOf(s) { const R = this.run; return R.room ? R.a.room.at[s][0] : R.at[s].n; }
  press(s) {
    const R = this.run, T = R?.task; if (!T) return; const say = t => note(t); if (T.k === 'go') { R.last = R.at[s]; R.task = null; this.signs(); if (this.crew.length) R.score.push(1); if (T.text) this.talk(async c => { const q = await tell(c, T.text, { ...this.has(R.a), who: i => this.near(this.who(i)) }); if (q.q !== null) R.score.push(q.q); }, () => { if (this.run === R) R.wait = 0.8; }); else R.wait = 0.6; return; }
    if (T.k === 'time') { const d = Math.abs(T.i - T.right); return this.result(d ? (d === 1 ? 0.5 : 0.15) : 1, d ? (T.i < T.right ? 'A moment too early' : 'A little too late') : '✓ Exactly then'); }
    if (T.k === 'carry') { if (s !== (T.held ? T.to : T.from)) { T.miss++; return say(T.held ? 'It does not belong there' : 'There is nothing like that here'); } if (!T.held) { T.held = true; return say(`You have it: ${T.what}`); } return this.result(1 - T.miss * 0.3, '✓ There it belongs'); }
    if (s !== T.L[T.n]) { T.miss++; return say('Not that. Not yet'); } if (++T.n < T.L.length) return say(`✓ ${cap(this.nameOf(s))}`); this.result(1 - T.miss * 0.3, '✓ In that order');
  }
  result(q, t) { const R = this.run; R.task = null; R.score.push(Math.max(0.05, q)); note(t); R.wait = 1.3; this.signs(); }
  /** Yellow boards on a stick, only while something is to be done with them. */
  signs() { this.g?.removeFromParent(); this.kit?.dispose(); this.g = this.kit = null; const R = this.run, T = R?.task; if (!T || R.room) return; const K = T.k === 'go' ? [T.to] : T.k === 'time' ? [T.st] : Object.keys(R.at).filter(k => !R.at[k].far), g = (this.g = new THREE.Group()); this.o.city.root.add(g); const k = (this.kit = new Kit(g)); for (const s of K) { const p = R.at[s], b = new THREE.Group(), t = k.tex(512, 128, (x, w, h) => { x.fillStyle = '#f0c419'; x.fillRect(0, 0, w, h); x.fillStyle = '#17191c'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 64; do { x.font = `800 ${z}px "Helvetica Neue", Arial`; z -= 4; } while (x.measureText(p.n).width > w - 36 && z > 22); x.fillText(p.n, w / 2, h / 2 + 3); }); k.box(k.c('#3a3f42', 0.5, 0.4), 0.05, 2.1, 0.05, 0, 1.05, 0, b); k.mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 18), k.c('#3a3f42', 0.6), 0, 0.035, 0, b); for (const y of [0, Math.PI]) k.panel(1.15, 0.29, t, 0, 2.1, Math.cos(y) * 0.03, y, b, true); b.position.set(p.x, 0.1, p.z); b.rotation.y = Math.atan2(this.x - p.x, this.z - p.z); g.add(b); } }
  tickTask(dt) { const T = this.run?.task; if (T?.k !== 'time') return; T.t += dt; if (T.t > T.dwell[T.i]) { T.t = 0; if (++T.i > 4) this.result(0.1, 'Too late. It has decided by itself'); } }
  beat(dt, on) { const R = this.run; if (!R || on) return; if (R.wait > 0 && !R.task && (R.wait -= dt) <= 0) { const f = R.ask; if (f) { R.ask = null; f(); } else this.next(); } }
  // ── The end ──
  finish() {
    const R = this.run, a = R.a, q = mean(R.score), w = q > 0.75 ? 0 : q > 0.45 ? 1 : 2; this.signs(); this.talk(async c => {
      this.earn(a, q); await this.extraEnd(c, a, q); const t = a.end[w]; await c.ask(this.fill(t), ['See you'], this.near(this.who(0)), a.host.n);
    }, () => { if (this.run === R) this.stop(); });
  }
  earn(a, q) {
    limit.use('act:' + a.id); S.n[a.id] = (S.n[a.id] || 0) + 1; S.store(); bond('act:' + a.id, q > 0.45 ? 2 : 1); self.feel('mood', a.mood ?? (q > 0.6 ? 6 : 3)); town.step(a.s || low(a.n)); if (S.n[a.id] === 1) years.mark('outing'); if (a.rep) globalThis.BerlinStreetLife?.rep(q > 0.45 ? a.rep : 0, a.n); if (a.drink) high.drink(a.drink); if (a.give && q > 0.45) { const s = globalThis.__berlinMetroGame?.metroEconomy; if (s) { s.surfaceItems ??= {}; s.surfaceItems[a.give] = (s.surfaceItems[a.give] || 0) + 1; globalThis.BerlinStreet?.earn(0); } }
    if (a.pay) { if (work.left('gig')) note(`💶 ${paid(work.done('gig', { q, part: a.pay, label: a.n, where: a.area }))}`); else note('Enough paid work for this week. This one you did for the fun of it'); }
  }
  /** Three acts leave something behind. */
  async extraEnd(c, a) {
    if (a.id === 'siebdruck') { const i = await c.ask(POSTER.which, POSTER.titles, null), j = await c.ask(POSTER.hue, POSTER.hues, null), day = clock.livedDay + 14, n = (S.f.artn || 0) % 2 * 3; S.f.artn = (S.f.artn || 0) + 1; for (let k = 0; k < 3; k++) S.art[n + k] = [POSTER.titles[i], j, day]; for (let k = 0; k < 6; k++) S.art[k] ||= ['', 0, 0]; S.store(); await c.ask(POSTER.hang, ['Good'], null); }
    if (a.id === 'barbier') { const H = LOOKS.hair[1], now = self.look().hair || 0, L = [1, 2, 3].map(k => (now + k) % H.length), i = await c.ask('He turns the chair to the mirror. “And the colour? Hair is like a flat. From time to time one has to paint it.”', ['Leave it as it is', 'A shade darker or lighter, you decide', 'Something that my mother would notice', 'Surprise me'], null); if (i) { self.set({ hair: L[i - 1] }); await c.ask('You look into the mirror. Somebody looks back who has slept better than you.', ['Hello'], null); } }
    if (a.id === 'studio') { const i = await c.ask('“It needs a name,” says Matti. “Do not think. Say something.”', ['Ersatzverkehr', 'Third Floor, Rear', 'Nobody at Kotti', 'Not Before Four'], null); S.f.song = ['Ersatzverkehr', 'Third Floor, Rear', 'Nobody at Kotti', 'Not Before Four'][i]; S.store(); }
  }
  /** Everything put away. Whoever goes in the middle of it has done nothing wrong. */
  stop() { const R = this.run; this.run = null; this.start = null; this.talker?.abort(); this.signs(); this.drops(); if (this.visitor) { this.visitor.drop(); this.visitor = null; } if (R?.room) R.room.leaveGuest?.(); }
  left() { const R = this.run; if (!R) return; const n = R.score.length; this.stop(); if (n > 2 && R.a.pay && limit.left('act:' + R.a.id) && work.left('gig')) { limit.use('act:' + R.a.id); note(`You have gone. 💶 ${paid(work.done('gig', { q: mean(R.score), part: R.a.pay * Math.min(1, n / R.a.L.length), label: R.a.n, where: R.a.area }))}`); } else note('You have walked on. Nobody minds'); }
  // ── The parts of Life ──
  inRoom(dt, r) { if (this.start && !r.talker.on) { const a = this.start; this.start = null; this.begin(a, r); return; } if (this.run?.room !== r) return; this.tickTask(dt); this.beat(dt, r.talker.on || r.who?.target); }
  update(dt, x, z) {
    this.x = x; this.z = z; this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); for (const s of this.art) s.update(dt, x, z); if (this.run?.room) this.left();
    const g = this.o.game; g.camera.getWorldPosition(this.eye); this.eye.sub(this.o.city.root.position); const e = this.eye, R = this.run; if (this.gone) { this.gone[0].update(dt, e, 50); if ((this.gone[1] -= dt) < 0) { this.gone[0].drop(); this.gone = null; } } if ((this.t -= dt) < 0) { this.t = 2; if (this.fronts.L.some(p => Math.hypot(p.x - x, p.z - z) < 90)) load(); } if (!R) return;
    for (const p of Object.values(R.at)) this.settle(p); const T = R.task, a = R.a, d = Math.hypot(a.at[0] - x, a.at[1] - z), p = T?.k === 'go' && R.at[T.to]; if (this.o.drive()?.kind && !a.far || (a.far ? Math.hypot((p || R.last || { x }).x - x, (p || R.last || { z }).z - z) > 2500 : d > (a.reach || 130))) return this.left();
    this.talker.update(dt, e); this.visitor?.update(dt, e, 50); this.trail(dt, x, z, e); if (T?.k === 'time') { const q = R.at[T.st]; if (Math.hypot(q.x - x, q.z - z) < 4) this.tickTask(dt); } this.beat(dt, this.talker.on || this.visitor?.target);
  }
  /** Those behind you walk where you walked. */
  trail(dt, x, z, e) { if (!this.crew.length) return; const P = this.path, l = P.at(-1); if (!l || Math.hypot(l[0] - x, l[1] - z) > 0.8) { P.push([x, z]); if (P.length > 40) P.shift(); } this.crew.forEach((w, i) => { const q = P[Math.max(0, P.length - 3 - i)] || [x, z], d = Math.hypot(w.pos.x - q[0], w.pos.z - q[1]); if (Math.hypot(w.pos.x - x, w.pos.z - z) > 30) { w.pos.set(q[0], 0.1, q[1]); w.target = null; } else if (d > 0.8) { w.pace = Math.min(4.3, 1.2 + d * 0.5); w.to(...q); } w.update(dt, e, 55); }); }
  inside(dt, room) { if (this.run && this.run.room !== room && !this.run.a.far) this.left(); }
  away() { if (this.run && !this.run.a.far) this.left(); }
  at(x, z, hold) {
    const R = this.run; if (R && !R.room) { const a = this.talker?.at(); if (a) return a; if (hold) return null; if (R.task) for (const [k, p] of Object.entries(R.at)) if (Math.hypot(p.x - x, p.z - z) < (p.far ? 5 : 2.1)) { const t = this.label(k); if (t) return { text: t, fn: () => this.press(k) }; } }
    if (hold || you.inside || this.o.busy()) return null; const p = this.fronts.at(x, z); if (!p) return null; const a = ACTS.find(q => q.id === p.id); return open(a) ? { text: a.label, fn: () => this.enter(a) } : { text: `${a.n} · ${low(opens(a.w).text)}`, fn: () => note(`${a.sign[0]}: ${low(opens(a.w).text)}`) };
  }
  sleep() { this.stop(); }
  onMap() { return ACTS.filter(a => a.room || opens(a.w).open && (!a.ok || a.ok(season))).map(a => ({ k: 'fun', name: a.n, x: a.at[0], z: a.at[1], icon: a.icon, label: `${a.what}. ${opens(a.w).text}`, shut: !open(a) })); }
}
