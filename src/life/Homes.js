// Berlin Life — life/Homes: flats and houses all over Berlin (roadmap 13e). What you own is in state/Homes.js, where they are and what everybody says in data/homes.js, the rooms in homeroom.js.
//   doors      every address that is on offer this week, and every home of yours, has a front door (or a gate) in the real street; a board next to it when it is to let or for sale
//   viewing    asked for on the site Wohnungszoo or at the board, then you go there: three questions, and to let there are ten others in the room
//   home       sleep, put things away, work, music, look out: the window shows the real street from the real height (street/HomeView.js) · a garage for the kinds that have one
//   let        a flat you own can be let: rent on Monday, and once in a while somebody writes
// Phone: phone/HomesPage.js and the site in WebPage.js. Console: BerlinStory.homes.status(), .show('da1')
import { ADDR, AGENTS, ASK, BANK, DOING, KIND, QUEUE, SAID, TENANT } from '../data/homes.js';
import { LET, LOAN } from '../data/economy.js';
import { homes } from '../state/Homes.js';
import { cars } from '../state/Cars.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { cityClock } from '../state/City.js';
import { limit } from '../state/Limit.js';
import { memory } from '../state/Memory.js';
import { money } from '../state/Money.js';
import { self } from '../state/Self.js';
import { season } from '../state/Season.js';
import { sleep } from '../state/Sleep.js';
import { kitchen } from './kitchen.js';
import { week } from '../state/Week.js';
import { work, paid } from '../state/Work.js';
import { Kit } from '../street/RoomKit.js';
import { StreetMusic } from '../systems/StreetMusic.js';
import { LookSheet } from '../ui/LookSheet.js';
import { THREE, euro, note } from './Talk.js';
import { registered } from './story.js';
import { send } from './mail.js';

const S = () => globalThis.BerlinStreet, G = () => globalThis.__berlinMetroGame, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), NEAR = 170, OPEN = [600, 1140], pick = (L, key) => L[Math.floor(chance('homes:' + key, 'say') * L.length) % L.length], few = (L, n, key) => L.map((q, i) => [chance('homes:' + key, 'q' + i), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1]);
const up = n => (n ? `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'} floor` : 'ground floor');
let rooms = null, asked = false;
/** The rooms bring furniture and joinery along: fetched when you come near a door. */
const fetchRooms = () => { if (!asked) { asked = true; import('./homeroom.js').then(m => { rooms = m; }).catch(e => { console.warn('[Homes] rooms not loaded', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return rooms; };
let heard = false;

export class Homes {
  constructor(o) {
    homes.reload(); this.o = o; this.t = 0; this.live = new Map(); this.root = new THREE.Group(); this.root.name = 'Homes'; o.city.root.add(this.root); this.kit = new Kit(this.root);
    if (!heard) { heard = true; homes.on((what, e) => { if (what === 'lost' || what === 'out') send('bank', BANK[what].replace('%s', homes.name(e.id)), { name: what === 'lost' ? 'Havelkrone' : 'The house management' }); }); week.onSettled(() => this.letters()); }
  }
  get city() { return this.o.city; }
  fresh() { homes.reload(); for (const id of [...this.live.keys()]) this.drop(id); this.at0 = null; }
  /** This week's offers, asked for once an hour of the clock. */
  get offers() { const k = `${cityClock.day}|${homes.list.length}`; if (this.k !== k) { this.k = k; this.L = homes.offers(); } return this.L; }
  offer(id) { return this.offers.find(q => q.id === id) || null; }

  // ── In the street ──
  update(dt, x, z) {
    this.x = x; this.z = z; if ((this.t -= dt) > 0) return; this.t = 0.6; const d = homes.data, V = d.view; if (V && clock.dayNumber > V.day + 1) { d.view = null; homes.store(); } if (d.yes && clock.dayNumber > d.yes.until) { d.yes = null; homes.store(); send('agent', 'Three days are over. The flat has gone to the gentleman with the piano.', { name: 'Wohnungszoo' }); }
    const want = new Set([...this.offers.map(q => q.id), ...homes.list.map(e => e.id), V?.id, d.yes?.id].filter(id => id && Math.hypot(ADDR[id].door[0] - x, ADDR[id].door[1] - z) < NEAR)); for (const id of [...this.live.keys()]) if (!want.has(id) || this.live.get(id).how !== this.how(id)) this.drop(id);
    for (const id of want) if (!this.live.has(id) && this.city.stream.loaded(ADDR[id].door[0], ADDR[id].door[1], 25)) this.build(id); if (want.size && [...want].some(id => Math.hypot(ADDR[id].door[0] - x, ADDR[id].door[1] - z) < 90)) fetchRooms();
  }
  how(id) { return homes.get(id) ? 'mine' : this.offer(id)?.how || 'other'; }
  drop(id) { const o = this.live.get(id); if (!o) return; o.g.removeFromParent(); o.g.traverse(q => { if (q.isMesh && q.geometry !== this.kit.unit) q.geometry.dispose(); }); this.live.delete(id); }
  build(id) {
    const a = ADDR[id], how = this.how(id), k = this.kit, g = new THREE.Group(), b = new THREE.Group(), [x, z, yaw] = a.door; g.position.set(x, 0.1, z); g.rotation.y = yaw; (a.gate ? this.gate : this.door).call(this, k, b, a); k.bake(b); g.add(b);
    if (how !== 'mine' && how !== 'other') { const t = k.tex(512, 384, (c, w, h) => { c.fillStyle = how === 'rent' ? '#f0c419' : '#c8321f'; c.fillRect(0, 0, w, h); c.fillStyle = how === 'rent' ? '#17191c' : '#fff'; c.textAlign = 'center'; c.font = '900 66px Arial'; c.fillText(how === 'rent' ? 'ZU VERMIETEN' : 'ZU VERKAUFEN', w / 2, 100, w - 40); c.font = '800 54px Arial'; c.fillText(KIND[a.k].n, w / 2, 190, w - 50); c.font = '700 44px Arial'; c.fillText(how === 'rent' ? `${euro(homes.rent(id))} a week` : euro(homes.price(id)), w / 2, 262, w - 50); c.font = '600 36px Arial'; c.fillText('Wohnungszoo · ring here', w / 2, 334, w - 50); }), s = a.gate ? [1.5, 1.35, 0.1] : [1.72, 1.75, 0.1]; k.box(k.c('#e9e6dc', 0.7), 1.08, 0.82, 0.03, s[0], s[1], s[2] - 0.022, g); k.panel(1.02, 0.765, t, ...s, 0, g); }
    this.root.add(g); this.live.set(id, { g, how, x: x + Math.sin(yaw) * 1.1, z: z + Math.cos(yaw) * 1.1 });
  }
  /** A front door on the wall of the house: every kind its own colour, a panel with bells. */
  door(k, b, a) {
    const c = { wg: '#6a3a2a', platte: '#7d8a90', altbau: '#3f5a48', loft: '#33393d', dak: '#22272b' }[a.k] || '#4a2c1c', m = k.c(c, 0.45), l = k.c(new THREE.Color(c).multiplyScalar(1.35).getStyle(), 0.4), st = k.c('#d8cfbd', 0.8), pane = k.c('#27333b', 0.18, 0.25), modern = /platte|loft|dak/.test(a.k); k.box(st, 1.8, 2.8, 0.12, 0, 1.4, 0.05, b); k.box(m, 1.42, 2.5, 0.1, 0, 1.25, 0.1, b);
    if (modern) { k.box(pane, 0.9, 1.7, 0.03, 0.14, 1.35, 0.155, b); k.box(k.c('#c9ccd0', 0.3, 0.8), 0.04, 1.2, 0.05, -0.46, 1.2, 0.2, b); k.box(k.c('#9aa0a3', 0.6), 2.1, 0.09, 0.9, 0, 2.86, 0.45, b); } else { for (const s of [-1, 1]) { k.box(l, 0.58, 1.2, 0.05, s * 0.34, 0.78, 0.15, b); k.box(pane, 0.44, 0.72, 0.03, s * 0.34, 1.86, 0.155, b); } k.box(k.c('#c9a24b', 0.3, 0.9), 0.03, 0.18, 0.05, 0.06, 1.1, 0.19, b); k.box(st, 2.0, 0.14, 0.24, 0, 2.86, 0.12, b); } k.box(k.c('#b9b2a4', 0.9), 1.7, 0.1, 0.42, 0, 0.0, 0.24, b); k.box(k.mat({ color: '#ffe2ae' }, true), 0.34, 0.09, 0.1, 0, 2.66, 0.16, b);
    k.box(k.c('#c9ccd0', 0.3, 0.7), 0.26, 0.5, 0.03, -1.12, 1.45, 0.08, b); for (let i = 0; i < 10; i++) { k.box(k.c('#fbf8ee', 0.7), 0.13, 0.03, 0.01, -1.15, 1.27 + (i / 10) * 0.4, 0.098, b); k.box(k.c('#22252a'), 0.022, 0.022, 0.014, -1.035, 1.27 + (i / 10) * 0.4, 0.1, b); }
  }
  /** A gate in the fence, for a house with a garden. */
  gate(k, b, a) {
    const v = a.k === 'villa', p = k.c(v ? '#cfc6b2' : '#8a6a48', 0.85), i = k.c(v ? '#23282a' : '#e9e6de', 0.5, v ? 0.5 : 0), H = v ? 1.75 : 1.05; for (const s of [-1, 1]) { k.box(p, v ? 0.42 : 0.14, H + 0.15, v ? 0.42 : 0.14, s * 0.85, (H + 0.15) / 2, 0, b); if (v) { k.box(p, 0.54, 0.1, 0.54, s * 0.85, H + 0.2, 0, b); k.mesh(new THREE.SphereGeometry(0.15, 16, 12), k.mat({ color: '#ffe7b8' }, true), s * 0.85, H + 0.42, 0, b); } } for (let q = 0; q <= 9; q++) k.box(i, v ? 0.025 : 0.09, H - (v ? 0.1 * Math.abs(q - 4.5) / 4.5 : 0), 0.025, -0.58 + q * 0.129, H / 2 + 0.04, 0, b); for (const y of [0.25, H - 0.25]) k.box(i, 1.3, 0.05, 0.04, 0, y, 0.01, b); k.box(k.c('#1b4b9a', 0.5), 0.3, 0.24, 0.14, -0.85, v ? 1.2 : 0.85, v ? 0.28 : 0.14, b); k.box(k.c('#c9a24b', 0.3, 0.8), 0.05, 0.05, 0.04, 0.85, v ? 1.3 : 0.85, v ? 0.22 : 0.09, b);
  }
  hour() { return clock.minute >= OPEN[0] && clock.minute < OPEN[1]; }
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; for (const [id, o] of this.live) { if (Math.hypot(o.x - x, o.z - z) > 1.9) continue; const a = ADDR[id], e = homes.get(id), d = homes.data;
      if (e?.let) return { text: `Ring at ${a.street}`, fn: () => note(pick(['Nobody opens. A curtain moves in a friendly way', '“Everything is fine!” from inside. Something falls over', 'It smells of onions, all the way down here. They seem to like it'], id + 'ring')) };
      if (e) return { text: `🔑 Home · ${a.street}`, fn: () => this.enter(id) };
      if (d.yes?.id === id) return { text: this.hour() ? 'They said yes · go up and sign' : 'They said yes · come between 10 and 19', fn: () => (this.hour() ? this.enter(id, true) : note('🔔 Nobody there at this hour')) };
      if (d.view?.id === id && clock.dayNumber >= d.view.day) return { text: this.hour() ? `Viewing · ${up(a.fl)}` : 'Viewing · between 10 and 19', fn: () => (this.hour() ? this.enter(id, true) : note('🔔 Nobody there at this hour')) };
      const q = this.offer(id); return q ? { text: q.how === 'rent' ? '🪧 To let · read the board' : '🪧 For sale · read the board', fn: () => this.read(id, q) } : null; } return null;
  }
  /** The board next to the door. */
  read(id, q) {
    const a = ADDR[id], K = KIND[a.k], t = homes.terms(id); let said = ''; LookSheet.board({ title: a.street, html: () => `<h4>${esc(a.name)}</h4><p>${esc(K.n)} · ${esc(K.line)} · ${esc(up(a.fl))}</p><p>${esc(K.ad[id.charCodeAt(2) % K.ad.length])}</p><h4>${q.how === 'rent' ? `${euro(q.rent)} a week` : euro(q.price)}</h4><p>${q.how === 'rent' ? `Deposit ${euro(homes.deposit(id))}, you get it back.` : `With the bank: ${euro(t.own)} of your own, then ${euro(t.week)} a week.`}</p>${said ? `<p><b>${esc(said)}</b></p>` : '<button class="it" data-k="ring"><span>Ring the number on the board</span><i>📞</i></button>'}`, on: k => { if (k === 'ring') said = this.ask(id); } });
  }
  /** You want to see it: on the phone or at the board. → what they say */
  ask(id) {
    const d = homes.data, q = this.offer(id); if (homes.get(id)) return 'You live there already.'; if (!q) return 'That one has gone. It was there for almost a week.'; if (d.view?.id === id) return `You are on the list: ${d.view.day <= clock.dayNumber ? 'today' : 'tomorrow'}, 10:00 to 19:00.`; if (d.no[id] === clock.dayNumber) return 'They have seen you today. Tomorrow is another viewing.'; const late = clock.minute > OPEN[1] - 60; d.view = { id, how: q.how, day: clock.dayNumber + (late ? 1 : 0) }; homes.store(); this.t = 0; return `${late ? 'Tomorrow' : clock.minute < OPEN[0] ? 'Today from 10:00' : 'Come round now'}, until 19:00. ${q.how === 'rent' ? 'You are number eleven.' : 'You are the only one.'}`;
  }
  enter(id, view = false) {
    const a = ADDR[id], R = fetchRooms(); if (!R) return void note('The door sticks. Try again in a moment'); const [x, z, yaw] = a.door; this.o.enter(() => new R.HomeRoom({ id, mode: view ? 'view' : 'home', fill: r => (view ? this.show1(r) : this.live1(r)) }), a.street, { x, z, yaw });
  }

  // ── Viewing ──
  show1(r) {
    const { id, a, P } = r, d = homes.data, T = this, how = d.yes?.id === id ? d.yes.how : d.view?.how || this.offer(id)?.how || 'rent', wg = a.k === 'wg', C = P.crowd, hints = {}; let looked = 0, over = false; const A = wg ? AGENTS.wg : [pick(AGENTS[how], id)], who = A.map(([kind, seed, name], i) => { const w = r.person({ x: P.agent[0] + i * 0.85, z: P.agent[1] + i * 0.25, yaw: P.agent[2], kind, seed, name }); return w; }), agent = who[0], X = A[0];
    r.say(agent, () => (over ? 'Say goodbye' : d.yes?.id === id ? 'Sign the contract' : wg ? 'Sit down with them' : `Talk to ${X[2]}`), async c => {
      if (over) return void T.o.leave(); if (d.yes?.id === id) { over = await T.contract(c, id, how, agent); return; }
      const n = d.seen[id] || 0; d.seen[id] = n + 1; homes.store(); await c.ask(X[n ? 4 : 3], [n ? 'Good afternoon' : 'Hello']); let p = Math.min(2, n) + (looked ? 1 : 0); const Q = how === 'sale' ? ASK.sale : few(wg ? ASK.wg : ASK.rent, 3, `${id}:${clock.dayNumber}`);
      for (const [i, [q, L, hint]] of Q.entries()) { const k = await c.ask(q, L.map(l => l[0]), wg && i % 2 ? who[1] : agent); p += L[k][1] + (k === 0 && hint && hints[hint] ? 1 : 0); await c.ask(L[k][2], ['…']); }
      const name = memory.name(a.area) || 0; if (name > 7) { p += name > 24 ? 2 : 1; await c.ask('“And I have heard about you, in the street.” It was something good, apparently.', ['Oh?']); } if (name < -7) { p -= 2; await c.ask('“And I have heard about you, in the street.” The pen goes back into the pocket.', ['That was not me']); }
      c.time(20); if (how === 'rent' && p < (wg ? 6 : 7)) { d.no[id] = clock.dayNumber; d.view = null; homes.store(); over = true; return void await c.ask(pick(SAID.no, id), ['Thank you for your time']); }
      const why = how === 'rent' ? homes.can(id, 'rent', { registered: registered() }) : ''; if (why === 'paper' || why === 'poor') { d.no[id] = clock.dayNumber; homes.store(); over = true; return void await c.ask(SAID[why][0], ['I will come back']); }
      if (how === 'rent') await c.ask(pick(wg ? SAID.wg : SAID.yes, id), ['Really?']); d.yes = { id, how, until: clock.dayNumber + 3 }; d.view = null; homes.store(); over = await T.contract(c, id, how, agent);
    });
    if (how === 'rent') { const m = wg ? 3 : 10, W = few(QUEUE, wg ? 1 : 2, id + clock.dayNumber), F = [['f_long', 1401], ['m_hoodie', 1402]]; r.crowd(C.slice(0, m).filter((_, i) => i >= W.length).map(([x, z], i) => [x, 0, z, Math.atan2(P.agent[0] - x, P.agent[1] - z) + (i % 3 - 1) * 0.7, ['stand', 'phone', 'talk'][i % 3], 60 + i * 7])); W.forEach(([name, text, hint], i) => { const w = r.person({ x: C[i][0], z: C[i][1], yaw: i ? 2 : -2, kind: F[i][0], seed: F[i][1] + id.charCodeAt(2), name }); r.say(w, () => (hints[hint + name] ? '' : 'Talk while you wait'), async c => { await c.ask(text, ['Thank you, good luck']); hints[hint] = hints[hint + name] = 1; c.time(4); }); }); }
    r.spot(P.look[0], 1.4, P.zw + 0.2, 'Look out of the window', () => { looked = 1; note(pick(DOING.view[a.k], id)); }, 2.4);
  }
  /** Yes from them. Now it is about money. → true when it is over */
  async contract(c, id, how, w) {
    const a = ADDR[id], d = homes.data, reg = registered(), no = async (why, cash) => { await c.ask(why === 'black' ? SAID.black[0] : why === 'paper' ? SAID.paper[0] : why === 'poor' ? (cash ? SAID.poor[0] : BANK.no) : `“That is not all of it.” You count again. It does not become more. The offer stands until day ${d.yes.until}.`, ['I will come back'], why === 'poor' && !cash ? null : w); return true; };
    if (how === 'rent') { const D = homes.deposit(id), k = await c.ask(`${a.name}. ${euro(homes.rent(id))} every Monday, deposit ${euro(D)}. You sign here, here and on the back.`, [`Sign · ${euro(D)} deposit`, 'I need a night to think'], w); if (k) { await c.ask(`“Three days. Then it goes to the next one.”`, ['See you soon'], w); return true; } const why = homes.can(id, 'rent', { registered: reg }); if (why || !homes.sign(id)) return no(why || 'cash', true); return this.done(c, id, w); }
    let price = d.yes.price || homes.price(id); for (;;) {
      const t = homes.terms(id, price), all = homes.terms(id, price, true), k = await c.ask(`${euro(price)}, and ${euro(t.costs)} for the notary and the tax. With the bank: ${euro(t.own)} of your own today, then ${euro(t.week)} every Monday.`, [`With the bank · ${euro(t.own)} now`, `All at once · ${euro(all.own)}`, 'What about the price?', 'I need a night to think'], w); if (k === 3) { await c.ask('“Sleep on it. It is not going anywhere, it has a cellar.”', ['Until tomorrow'], w); return true; }
      if (k === 2) { const key = 'homeprice:' + id; if (d.yes.price || !limit.left(key)) { await c.ask('“We have talked about that. I enjoyed it. Once.”', ['All right'], w); continue; } limit.use(key); self.train?.('talk', 3); if (chance('home:' + id, 'haggle') < 0.35 + 0.07 * (self.skill?.('talk') || 0)) { price = d.yes.price = Math.round(price * (1 - LOAN.haggle) / 1000) * 1000; homes.store(); await c.ask(`A look at the ceiling, and the ceiling looks back. “${euro(price)}. Because of Denmark.”`, ['Thank you, Denmark'], w); } else await c.ask('“There is a couple from Munich who would pay more. They only do not like the colour of the sky.”', ['I like it'], w); continue; }
      const cash = k === 1, why = homes.can(id, 'sale', { registered: reg, price, cash }); if (why) return no(why, cash); if (!cash) await c.ask(BANK.yes, ['Thank you, Herr Lindner'], null); if (!homes.buy(id, { price, cash })) return no('cash', cash); return this.done(c, id, w);
    }
  }
  async done(c, id, w) { const a = ADDR[id]; homes.data.yes = homes.data.view = null; homes.store(); this.t = 0; self.feel?.('mood', 8); c.rep(2, 'You live here now'); globalThis.BerlinToday?.count?.('home'); await c.ask('The key is heavier than you thought. It turns the wrong way round, like all good keys.', ['It is mine'], w); note(`🔑 ${a.street} · ${homes.get(id).how === 'rent' ? 'your new home' : 'it belongs to you'}. The furniture has been brought up`); const T = this; setTimeout(() => { if (T.o.inside()) T.o.leave(); }, 900); return true; }

  // ── At home ──
  live1(r) {
    const { id, a, P } = r, e = homes.get(id), T = this, K = a.k; if (!e) return; const day = () => clock.dayNumber;
    this.o.life?.heist?.home?.(r);
    r.use('bed', 'Sleep until 08:00', () => { G()?.home?.sleep?.(8); self.feel?.('mood', { wg: 0, platte: 1, altbau: 2, loft: 2, dak: 3, water: 3, villa: 3 }[K]); }, 2.3); r.use('sit', () => sleep.sofa, () => { sleep.rest(); self.feel?.('mood', 1); note(DOING.rest[K]); }, 1.8);
    r.use('box', () => 'Open the wardrobe', () => T.wardrobe(e), 2); r.use('music', () => (r.music?.id ? 'Quiet, please' : 'Put some music on'), () => r.play2(StreetMusic, ['waltz', 'blues', 'folk'][(T.tune = ((T.tune ?? -1) + 1) % 3)], 'music')); r.use('piano', 'Play something (20 min)', () => { r.music?.stop?.(); r.play2(StreetMusic, 'waltz', 'piano'); clock.pass(20); self.feel?.('mood', 1); setTimeout(() => r.music?.stop?.(), 14000); note(clock.minute > 1320 || clock.minute < 480 ? 'Somebody knocks on a wall. In three-four time' : 'Outside a window opens. To hear better, you hope'); });
    r.use('desk', () => { if (!work.left('desk')) return 'No new addresses yet. Go out for a while'; const q = work.offer('desk'); return `${['Type addresses', 'Translate something', 'Translate, on your own laptop'][q.step]} for two hours · ${euro(q.pay)} on Friday`; }, () => { if (!work.left('desk')) return; clock.pass(120); const q = work.done('desk', { where: a.street, src: 'homes' }); note(`💻 Two hours of other people’s words · ${paid(q)}`); });
    r.spot(P.look[0], 1.4, Math.max(P.zw - 2.4, -P.D / 2), () => 'Look out for a while (10 min)', () => { clock.pass(10); self.feel?.('mood', 1); const L = DOING.view[K]; note(L[(day() + Math.floor(clock.minute / 90)) % L.length]); }, 2.1); r.spot(P.fire[0], 1, P.fire[1], () => kitchen.label(), () => kitchen.cook(r, () => { if (!S()?.charge(300, 'noodles, garlic, a lemon', { where: a.street, src: 'homes' })) return; clock.pass(30); self.feel?.('health', 1); note(['🍝 Noodles with garlic. The first dish of every new flat', '🥘 Lentils. They taste of last week in a good way', '🍳 Fried potatoes. The whole staircase knows'][day() % 3]); }), 1.9);
    if (homes.spec(id).bays) r.spot(P.door + 1.1, 1.3, P.D / 2 - 0.1, () => { const L = homes.garage(e); return L.length ? `🔑 Bring the ${cars.name(L[0])} to the door` : `🔑 Garage: room for ${homes.room(e)}. Drive up to the house`; }, () => { const c = homes.garage(e)[0]; if (!c) return void note(K === 'loft' ? 'The freight lift hums. It would like to carry something' : 'Drive up to your door, then the yellow button opens the garage'); T.out(c, a); }, 1.5);
    if (K === 'wg' && clock.minute > 480) { const b = day() % 2, [kind, seed, name] = AGENTS.wg[b], w = r.person({ x: 3.0, z: -0.2, yaw: PI2 * 0.6, kind, seed, name }), L = [['“Your shelf in the fridge has begun to smell of something. Congratulations.”', '“Somebody has rung for Falk. I said he is out. That is true, in a way.”', '“I have washed your cup. I did not mean to. It was among mine.”'], ['“The bathroom is free. It will not be again until Thursday.”', '“We are out of coffee. We are a flat share without coffee. Think about that.”', '“Do you hear that? No? Good. Then it was only mine.”']][b]; r.say(w, `Talk to ${name}`, async c => { await c.ask(L[day() % 3], ['Good to know', 'I live here now']); c.time(5); self.feel?.('mood', 1); }); }
    if (K === 'villa') r.spot(-0.6, 0.4, 2.2, () => (limit.left('buckets') ? 'Empty the buckets (10 min)' : ''), () => { limit.use('buckets'); clock.pass(10); self.feel?.('health', 1); note(season.rain > 0.1 ? 'Eleven buckets. When you come back to the first one it is full again' : 'Eleven buckets, all dry. You empty them anyway. One gets used to it'); }, 1.6);
    if (K === 'water') r.spot(2.9, 0.6, -3.3, () => (limit.left('canoe') ? 'Out on the water with the canoe (40 min)' : ''), () => { limit.use('canoe'); clock.pass(40); self.feel?.('mood', 3); self.feel?.('health', 2); note(season.temp < 6 ? 'It is so cold that the paddle steams. A coot swims next to you and asks itself something' : 'Forty minutes, one bay, two herons, no telephone'); }, 1.9); if (K === 'dak') r.spot(-2.35, 0.8, -3.1, () => 'Sit on the terrace (20 min)', () => { clock.pass(20); self.feel?.('mood', 2); const L = DOING.view.dak; note(L[(day() + 1) % L.length]); }, 1.8);
  }
  wardrobe(e) {
    const bag = () => G()?.metroEconomy?.surfaceItems || {}, name = id => { const q = S()?.thing?.(id); return q ? `${q[1] || ''} ${q[0]}`.trim() : id; }, row = (k, id, n, w) => `<button class="it" data-k="${k}" data-v="${esc(id)}"><span>${esc(name(id))}${n > 1 ? ` × ${n}` : ''}</span><i>${w}</i></button>`; e.box ||= {};
    LookSheet.board({ title: homes.name(e.id), done: () => { homes.store(); S()?.earn(0); }, html: () => { const B = Object.entries(e.box).filter(q => q[1] > 0), A = Object.entries(bag()).filter(([id, n]) => n > 0 && id !== 'delivery_package'); return `<h4>In the wardrobe</h4>${B.map(([id, n]) => row('out', id, n, 'Take out')).join('') || '<p>Three hangers and a smell of lavender.</p>'}<h4>In your bag</h4>${A.map(([id, n]) => row('in', id, n, 'Put in')).join('') || '<p>Nothing that needs a home.</p>'}`; }, on: (k, id) => { const b = bag(); if (k === 'in' && b[id] > 0) { e.box[id] = (e.box[id] || 0) + b[id]; delete b[id]; } if (k === 'out' && e.box[id] > 0) { b[id] = (b[id] || 0) + e.box[id]; delete e.box[id]; } homes.store(); S()?.earn(0); } });
  }
  // ── Garage ──
  wheel(x, z) { const D = this.o.drive(), c = D?.mine?.c; if (!c) return null; const e = homes.list.find(q => !q.let && homes.room(q) > 0 && Math.hypot(ADDR[q.id].door[0] - x, ADDR[q.id].door[1] - z) < 22); return e ? { text: ADDR[e.id].k === 'loft' ? 'Up in the freight lift' : 'Into your garage', fn: () => { globalThis.BerlinWalk3D?.park?.(); if (this.o.drive()?.kind) return; c.in = e.id; cars.store(); this.o.life.cars.t = 0; note(ADDR[e.id].k === 'loft' ? '🏭 The lift takes the car as if it were a chair' : '🅿️ The garage door comes down. Nobody will put anything under this wiper'); } } : null; }
  out(c, a) { delete c.in; [c.x, c.z] = [a.door[0] + Math.sin(a.door[2]) * 4, a.door[1] + Math.cos(a.door[2]) * 4]; c.bay = 1; c.look = null; cars.store(); if (this.o.life.cars) this.o.life.cars.t = 0; note(`🚗 The ${cars.name(c)} stands near the door`); }

  // ── Letting ──
  /** Once every three settled weeks somebody who lives in your flat writes. */
  letters() { for (const e of homes.list) { if (!e.let || week.n - (e.said ?? 0) < LET.every) continue; e.said = week.n; const i = Math.floor(chance('tenant:' + e.id, 'letter', week.n) * TENANT.length), [text, a, b] = TENANT[i], from = 'tenant-' + e.id; if (send(from, text, { name: `Tenant, ${homes.name(e.id)}` })) { const m = G().metroEconomy.messages[0]; m.q = 'x'; m.act = 'tenant'; m.home = e.id; m.ev = i; m.ask = [a, b].map(q => [`${q[0]}${q[1] ? ` · ${euro(q[1])}` : ''}`, q[3], 0]); } } homes.store(); }
  answered(act, i, m) { if (act !== 'tenant') return; const e = homes.get(m.home), q = TENANT[m.ev]?.[i + 1]; if (!e || !q) return; if (q[1] && !money.pay(q[1], { label: 'Repairs for your tenant', where: homes.name(e.id), src: 'homes', kind: 'rent' })) { note('Not enough money for that. You will have to put a bucket under it'); e.cond = Math.max(0.5, (e.cond ?? 1) - 0.05); } else e.cond = Math.round(Math.max(0.5, Math.min(1.1, (e.cond ?? 1) + q[2])) * 100) / 100; homes.store(); }

  // ── For everybody else ──
  /** Your front door, as a goal: null = Rosa-Luxemburg-Platz. */
  home() { const e = homes.main, a = e && ADDR[e.id]; return a ? { x: a.door[0], z: a.door[1], yaw: a.door[2], name: a.street, id: e.id } : null; }
  marks() { return homes.list.filter(e => !e.let).map(e => ({ name: `Home · ${homes.name(e.id)}`, x: ADDR[e.id].door[0], z: ADDR[e.id].door[1], icon: 'home', label: `${KIND[ADDR[e.id].k].n}, ${ADDR[e.id].area}`, far: 1e9 })); }
  onMap() { const d = homes.data, L = [], V = d.yes || d.view; if (V) { const a = ADDR[V.id]; L.push({ k: 'homes', name: d.yes ? `Sign for ${a.street}` : `Viewing · ${a.street}`, x: a.door[0], z: a.door[1], icon: 'flag', label: d.yes ? `Until day ${d.yes.until}, 10:00 to 19:00` : `${V.day > clock.dayNumber ? 'Tomorrow' : 'Today'}, 10:00 to 19:00` }); } for (const q of this.offers) if (q.id !== V?.id) L.push({ k: 'homes', name: `${q.how === 'rent' ? 'To let' : 'For sale'} · ${KIND[ADDR[q.id].k].n}`, x: ADDR[q.id].door[0], z: ADDR[q.id].door[1], icon: 'home', label: q.how === 'rent' ? `${euro(q.rent)} a week` : euro(q.price) }); return L; }
  /** Console: put a flat in front of you. */
  show(id) { homes.add(id, { how: 'rent', rent: homes.rent(id), dep: 0 }); return this.o.teleport(ADDR[id].door[0], ADDR[id].door[1]); }
  status() { return { ...homes.status(), doors: [...this.live.keys()] }; }
}
const PI2 = Math.PI * 2;
export { up as storey };
