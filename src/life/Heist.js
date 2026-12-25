// Berlin Life — life/Heist: a painting that is not yours (roadmap 24e, the hardest job of the game). Words: data/heist.js. The night itself and the stamp shop: nightroom.js. Prices: HEIST in economy.js.
//   beginning   Herr Zwirner, stamps, Stuttgarter Platz. He knows you when Dr. Brehm sent you (jail), or when you have looked at a third of all paintings closely
//   preparing   costs days, and nobody writes anything down for you: choose in the gallery itself, count steps on three days, a cleaner who has seen everything, a copy that has to dry
//   the night   between one and four, through the staff door. One mistake and it is the highest level of the police (kind `art`)
//   the size    up to 50 cm under your coat, up to 110 cm needs a car round the corner, more needs a van
//   afterwards  sell it (one of them can be a policeman), give it back for a reward, or put it on an easel at home. The wall stays empty, the paper writes about it, and the next night is harder
// Save section `heist`: phase 0 … 3, m (museum), id, days, mal, copy, tries, last, loot { m, id, day, home }, gone { id: { m, found, copy } }, met, deal
import { CARS, HEIST } from '../data/economy.js';
import { BUYERS, DEAL, FAMOUS, HOUSE, MAL, NEWS, SAID, SHOP, Z } from '../data/heist.js';
import { clock } from '../state/Clock.js';
import { opens } from '../state/Hours.js';
import { chance, dice } from '../state/Chance.js';
import { cars } from '../state/Cars.js';
import { memory } from '../state/Memory.js';
import { readSection } from '../state/Store.js';
import { self } from '../state/Self.js';
import { week } from '../state/Week.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { WORKS as GW } from '../museum/gg.works.js';
import { WORKS as AW } from '../museum/ang.works.js';
import { Fronts } from './Fronts.js';
import { Stand, note } from './Talk.js';
import * as THREE from 'three';
import { section } from './save.js';
import { send } from './mail.js';

const H = section('heist', () => ({ phase: 0, m: '', id: '', days: [], mal: 0, malDay: 0, copy: 0, tries: 0, last: 0, loot: null, gone: {}, met: 0, deal: 0, dealDay: 0, sold: 0, news: null, night: 0 }));
const AWAKE = [[1, 12, 127, 20, 46]], ALL = { gg: GW, ang: AW }, workOf = (m, id) => ALL[m]?.find(w => w.id === id) || null, hour = () => clock.minute / 60, size = w => Math.max(...w.cm), seen = () => Object.values(readSection('districts') || {}).reduce((a, d) => a + (d?.art?.gg?.length || 0) + (d?.art?.ang?.length || 0), 0);
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./nightroom.js').then(m => { R = m; }).catch(e => { console.warn('[Heist] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
/** What a buyer pays: cents. Famous ones bring more, and there are fewer people for them. */
export const worth = (w, copy) => { const [lo, hi] = copy ? HEIST.swap : HEIST.sell, q = Math.min(1, (FAMOUS.includes(w.id) ? 0.55 : 0.1) + dice('heist', w.id)() * 0.45); return Math.round((lo + (hi - lo) * q) / 1000) * 1000; };

export class Heist {
  constructor(o) {
    this.o = o; this.t = 1; this.fronts = new Fronts(o, [{ id: 'stamps', ...SHOP, map: { icon: 'bag', open: () => opens(AWAKE).open, label: () => `Stamps · ${opens(AWAKE).open ? 'He is awake until 23:00' : 'He is asleep until 10:00'}` } }]); const S = this.o.city.stream, spot = (x, z) => { if (!S.loaded(x, z, 25)) return [x, z, 0]; const [a, b] = S.freeNear(x, z); return [a, b, 0.4]; };
    this.stands = [new Stand(o.life2, { id: 'malwina', name: 'Malwina', k: 'f_old', seed: 9620, label: () => (H.met ? 'Talk to Malwina' : 'Give her a light'), call: MAL.call, talk: c => this.malwina(c) }, () => { const h = HOUSE[H.m]; return h ? spot(...h.smoke) : null; }, () => H.phase === 2 && !!H.m && (hour() > 20.5 && hour() < 23.5 || hour() > 4.5 && hour() < 6.5), 90),
      ...BUYERS.map((B, i) => new Stand(o.life2, { id: `buyer-${i}`, cast: [{ k: B.who[0], seed: B.who[1], name: B.who[2] }], label: 'Say good evening', talk: c => this.buyer(c, B, i) }, () => spot(...B.at), () => H.deal === i + 1 && (hour() >= 22 || hour() < 3), 80))];
    week.onSettled(() => this.monday());
  }
  get work() { return workOf(H.m, H.id); }
  // ── In the gallery, by day (Gallery.js asks) ──
  /** Is this one not on the wall? */
  missing(id) { const q = H.gone[id]; return !!q && !!q.found; }
  /** The yellow button next to a painting, only when it means something to you. */
  focus(g) {
    if (H.phase < 1 || H.phase > 2 || !g.awake) return null; const m = g.me(), L = g.hall?.works || []; let b = null, bd = 3.4; for (const o of L) { const d = Math.hypot(o.x - m.x, o.z - m.z); if (d < bd && !o.gone) { bd = d; b = o; } } const now = performance.now();
    if (H.phase === 1) { if (!b || bd > 2.6 || size(b.w) > HEIST.most) { this.gaze = null; return null; } if (this.gaze?.o !== b) this.gaze = { o: b, t: now }; if (now - this.gaze.t < 7000) return null; return (this.g1 ||= { label: () => 'This one', fn: () => this.choose(g, this.gaze.o) }); }
    if (H.m !== g.plan.id || H.days.includes(clock.livedDay)) return null; const o = L.find(q => q.w.id === H.id); if (!o || Math.hypot(o.x - m.x, o.z - m.z) > 6) { this.count = null; return null; } if (this.count) { if (now - this.count > 16000) { this.count = null; H.days.push(clock.livedDay); H.store(); clock.pass(10); note(SAID.count[Math.min(2, H.days.length - 1)]); } return null; } return (this.g2 ||= { label: () => 'Count the guard’s steps', fn: () => { this.count = performance.now(); note('Stay here for a moment. Look as if you were looking'); } });
  }
  choose(g, o) { H.phase = 2; H.m = g.plan.id; H.id = o.w.id; H.days = []; H.mal = 0; H.copy = 0; H.store(); note(SAID.this.replace('%', o.w.n)); this.gaze = null; }
  // ── Every frame ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1.5; const p = this.fronts.L[0]; if (Math.hypot(p.x - x, p.z - z) < 90 || H.phase === 2 && HOUSE[H.m] && Math.hypot(HOUSE[H.m].door[0] - x, HOUSE[H.m].door[1] - z) < 140) rooms();
    for (const [id, q] of Object.entries(H.gone)) if (!q.found && clock.livedDay >= q.until) { q.found = 1; H.news = { k: 'gone', m: q.m, day: clock.livedDay }; H.store(); send('kiezblatt', SAID.gone[q.copy ? 1 : 0].replace('%', HOUSE[q.m].the), { name: 'Kiezblatt', key: `heist:${id}:${H.tries}` }); }
  }
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; if (this.fronts.at(x, z)) return { text: opens(AWAKE).open ? '📮 Go in · Briefmarken Zwirner' : 'Briefmarken Zwirner · asleep', fn: () => { if (!opens(AWAKE).open) return void note('Behind the shop somebody is snoring in a cultivated way'); this.shop(); } };
    const h = H.phase === 2 && HOUSE[H.m]; if (h && H.mal >= 3 && hour() >= 1 && hour() < 4 && H.night !== clock.livedDay && Math.hypot(h.door[0] - x, h.door[1] - z) < 7 && !this.o.law()?.case) return { text: '🌙 The staff door', fn: () => this.night(x, z) }; return null;
  }
  shop() { const M = rooms(); if (!M) return void note('The door sticks. Try again in a moment'); this.o.enter(() => new M.Stamps({ spots: r => r.say(r.z, () => (H.phase ? 'Talk to Herr Zwirner' : 'Look at stamps'), c => this.zwirner(c, r.z)) }), SHOP.name, this.fronts.door('stamps')); }
  // ── Zwirner ──
  async zwirner(c, w) {
    const say = (q, n = 0) => { const [t, A] = q; return c.ask(t.replace('%', n || ''), Array.isArray(A) ? A : [A], w); }, wait = HEIST.wait - (clock.livedDay - H.last);
    if (H.loot) return this.after(c, w, say); if (H.last && wait > 0) return void await say([Z.rest[0], [Z.rest[1]]]);
    if (!H.phase) {
      const flags = globalThis.BerlinStreetLife?.save?.flags || {}, eye = seen() >= HEIST.seen; if (!flags.zwirner && !eye) return void await say(Z.stamps); if (flags.zwirner) { await say(Z.tooth); await say(Z.tooth2); } else await say(Z.eye); await say(Z.offer); if (await say(Z.warn)) return; H.phase = 1; H.store(); await say(Z.how); await say(Z.how2); return;
    }
    if (H.phase === 1) return void await say(Z.wait); const k = this.work, days = H.copy > 0 ? H.copy + HEIST.days - clock.livedDay : 0;
    if (H.copy > 0) { if (days > 0) { await say(Z.busy); return void await c.ask(`“In ${days === 1 ? 'one day' : `${days} days`}.”`, ['All right'], w); } H.copy = -1; H.store(); await say(Z.ready); return; }
    const a = await say(H.copy < 0 ? [Z.prep[0], ['What do I still need?', 'I will stop this']] : Z.prep, k?.n); if (a === 0) { const L = []; if (H.days.length < 3) L.push(H.days.length ? `You have counted ${H.days.length === 1 ? 'once' : 'twice'}. Three times, on three days.` : 'Go there and count steps. On three different days.'); if (H.mal < 3) L.push('Somebody who sweeps there. Late in the evening they smoke outside.'); if (k && size(k) > 110) L.push('A van at the door, that thing is longer than you are.'); else if (k && size(k) > 50) L.push('A car round the corner. It does not fit under a coat.'); L.push('And the night. Between one and four people make mistakes. See that it is not you.'); return void await c.ask(`“${L.join(' ')}”`, ['I understand'], w); }
    if (H.copy >= 0 && a === 1) { if (await say(Z.copy)) return; if (!c.pay(HEIST.copy, 'A picture frame, says the receipt')) return; H.copy = clock.livedDay; H.store(); return; } H.phase = 1; H.m = H.id = ''; H.store(); await c.ask('“Very wise,” says Herr Zwirner. He looks a little disappointed. “If you ever fall in love again, you know where I am.”', ['Goodbye'], w);
  }
  async after(c, w, say) {
    const a = await say(Z.got); if (a === 0) { if (H.deal) return void await say([Z.buyer[0], 'I know'], BUYERS[H.deal - 1].where); if (H.dealDay && clock.livedDay < H.dealDay + 2) return void await say(Z.nobuyer); H.deal = 1 + Math.floor(chance('heist:buyer', String(H.sold + H.dealDay)) * BUYERS.length) % BUYERS.length; H.dealDay = clock.livedDay; H.store(); await say(Z.buyer, BUYERS[H.deal - 1].where); return void await say(Z.buyer2); }
    if (a === 1) { if (await say(Z.back)) return; const { m, id } = H.loot; this.done(); delete H.gone[id]; H.news = { k: 'back', m, day: clock.livedDay }; H.store(); await say(Z.back2); c.earn(HEIST.reward, 'A reward, anonymous'); globalThis.BerlinStreetLife?.rep?.(6, 'Somebody did the right thing'); years.mark('artback'); send('kiezblatt', SAID.back.replace('%', HOUSE[m].the), { name: 'Kiezblatt' }); return; } await say(Z.keep);
  }
  /** That painting is no longer with you. */
  done() { H.loot = null; H.phase = 0; H.m = H.id = ''; H.deal = 0; H.copy = 0; H.days = []; H.mal = 0; H.store(); }
  // ── Malwina ──
  async malwina(c) {
    const say = ([t, A]) => c.ask(t, Array.isArray(A) ? A : [A]); if (H.tries && H.last && clock.livedDay - H.last < 40 && !H.mal) { await say(MAL.after); } if (!H.met) { H.met = 1; H.malDay = clock.livedDay; if (await say(MAL.first)) { H.store(); return void await say(MAL.pushy); } H.mal = 1; H.store(); return void await say(MAL.one); }
    if (H.malDay === clock.livedDay && H.mal) return void await c.ask('“You again,” she says. “Twice on one day, people will talk.”', ['Good night']); H.malDay = clock.livedDay; if (!H.mal) { H.mal = 1; H.store(); return void await say(MAL.one); }
    if (H.mal === 1) { const a = await say(MAL.coffee); H.mal = 2; H.store(); if (!a) { await say(MAL.sunday); self.feel('mood', 3); c.rep(1); return; } await say(MAL.night); return; } if (H.mal === 2) { await say(MAL.night); const a = await say(MAL.key); H.mal = 3; H.store(); if (!a) await say(MAL.key2); return; } await c.ask('“Between one and four,” says Malwina to the bucket. “I have not said anything.”', ['Not a word']);
  }
  // ── The night ──
  night(x, z) {
    const M = rooms(), w = this.work; if (!M || !w) return void note('It is stuck. Try again'); H.night = clock.livedDay; H.store(); regie.took('danger'); const from = [x, z], copy = H.copy < 0; let end = false; const over = f => { if (end) return; end = true; f(); };
    this.o.enter(() => new M.Night({ w, know: H.days.length, help: H.mal >= 3, strict: H.tries, copy, spots() {}, got: () => note(SAID.quiet), alarm: () => note(SAID.alarm), caught: () => over(() => { note(SAID.seen); this.o.fade?.(true, ''); setTimeout(() => { this.o.leave?.(); this.fail(from); this.o.fade?.(false); }, 700); }), out: r => over(() => setTimeout(() => this.out(r, w, from), 600)) }), `Behind ${HOUSE[H.m].the}`, { x, z, yaw: 0 }); note(SAID.door);
  }
  fail([x, z]) { H.tries++; H.last = clock.livedDay; this.done(); this.alarm(x, z); }
  alarm(x, z) { this.o.law()?.report?.('art', x, z, { by: { cop: true } }); }
  out(r, w, [x, z]) {
    if (!r.loot) { if (r.alarm) { H.tries++; H.last = clock.livedDay; this.done(); this.alarm(x, z); } return; } H.tries++; H.last = clock.livedDay; const m = H.m, quiet = r.copy && !r.alarm; H.gone[w.id] = { m, copy: quiet ? 1 : 0, found: 0, until: quiet ? clock.livedDay + 4 + Math.floor(chance('heist', w.id) * 5) : clock.livedDay + 1 }; H.loot = { m, id: w.id, day: clock.livedDay, copy: quiet ? 1 : 0 }; H.phase = 3; H.store(); years.mark('art'); self.feel('mood', 12); if (r.alarm) return this.alarm(x, z); regie.over('danger');
    const big = size(w), near = cars.list.filter(c => Math.hypot(c.x - x, c.z - z) < 90).map(c => CARS[c.k].boot); if (big > 50 && !near.some(b => b >= (big > 110 ? 4 : 1))) { note(big > 110 ? SAID.big : SAID.mid); setTimeout(() => this.alarm(x, z), 9000); }
  }
  /** They have you: it goes back tonight. */
  strip() { if (!H.loot || H.loot.home) return; const id = H.loot.id; delete H.gone[id]; this.done(); }
  // ── Somebody who wants to buy it ──
  async buyer(c, B) {
    if (!H.loot) return void await c.ask('“You have nothing with you,” he says. “Then we do not know each other.”', ['Right']); const w = workOf(H.loot.m, H.loot.id), hot = FAMOUS.includes(w.id), cop = chance(`heist:cop:${H.dealDay}`, w.id) < (hot ? HEIST.cop[1] : HEIST.cop[0]), pay = Math.round(worth(w, H.loot.copy));
    await c.ask(B.hi, [B.ask]); const a = await c.ask(cop ? B.tell : B.real, DEAL.answers); H.deal = 0; H.dealDay = clock.livedDay; H.store(); if (a) return void await c.ask(DEAL.walk[0], [DEAL.walk[1]]); if (cop) { await c.ask(DEAL.cop[0], [DEAL.cop[1]]); const id = H.loot.id; delete H.gone[id]; this.done(); const [x, z] = this.o.at(); return this.alarm(x, z); }
    this.done(); H.sold++; H.store(); c.earn(pay, 'Old paper, private sale', { kind: 'black' }); years.mark('artsold'); await c.ask(DEAL.sold[0], [DEAL.sold[1]]);
  }
  // ── At home ──
  /** Homes.js fills a flat of yours. */
  home(r) {
    const L = H.loot; if (!L || L.home && L.home !== r.id) return; const [x, z, yaw = 0] = r.P.agent, w = workOf(L.m, L.id), show = () => { const k = r.kit, g = new THREE.Group(), [a, b] = w.cm.map(v => v / 100), y = Math.max(0.35, 1.45 - b / 2), wood = k.c('#8a6340', 0.7); for (const s of [-1, 1]) k.box(wood, 0.04, y + b + 0.25, 0.04, s * Math.min(0.5, a / 2 + 0.05), (y + b + 0.25) / 2, -0.05, g); k.box(wood, Math.max(0.5, a * 0.9), 0.04, 0.1, 0, y - 0.02, 0, g); k.box(k.c('#a8853c', 0.4, 0.5), a + 0.1, b + 0.1, 0.04, 0, y + b / 2, -0.02, g); const t = new THREE.TextureLoader().load(new URL(`/assets/art/${w.id}.webp`, location.href).href); t.colorSpace = THREE.SRGBColorSpace; k.panel(a, b, t, 0, y + b / 2, 0.005, 0, g); g.position.set(x, 0, z); g.rotation.y = yaw; r.group.add(g); this.easel = g; };
    if (L.home) show(); r.spot(x, 1.3, z, () => (!H.loot ? '' : H.loot.home ? 'Look at it (10 min)' : `Put “${w.n}” on an easel`.slice(0, 60)), () => { if (!H.loot) return; if (!H.loot.home) { H.loot.home = r.id; H.store(); show(); return void note('It looks at you. You had not thought about that'); } clock.pass(10); self.feel('mood', 3); note(w.line); }, 2.1); r.spot(x + 0.7, 0.6, z, () => (H.loot?.home ? 'Take it down' : ''), () => { if (!H.loot?.home) return; H.loot.home = ''; H.store(); this.easel?.removeFromParent(); note('Under the coat again. It has got used to it'); }, 1.3);
  }
  /** Every Monday somebody might have noticed it on your wall. */
  monday() { const L = H.loot; if (!L?.home || chance('heist:raid', String(week.n)) > HEIST.raid) return; const id = L.id; delete H.gone[id]; H.news = { k: 'back', m: L.m, day: clock.livedDay }; this.done(); memory.book?.(['art']); this.o.law()?.letter?.(HEIST.fine); send('lka', SAID.raid, { name: 'Landeskriminalamt' }); }
  /** What the paper writes: phone/WebPage.js. */
  paper() { const n = H.news; return n && clock.livedDay - n.day < 9 ? [NEWS[n.k][0], NEWS[n.k][1].replace('%', HOUSE[n.m].the)] : null; }
  onMap() { return H.phase || H.last ? this.fronts.onMap() : []; }
  sleep() { for (const s of this.stands) s.drop(); this.gaze = this.count = null; }
  async poke(rnd, tell) {
    const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, c = { ask: say, think: say, note: t => tell(t, 'note'), time() {}, rep() {}, has: () => false, take: () => true, give() {}, pay: () => rnd(4) > 0, earn() {}, money: () => 9e5 }, keep = JSON.stringify(H), m = rnd(2) ? 'gg' : 'ang', w = ALL[m][rnd(ALL[m].length)], f = globalThis.BerlinStreetLife?.save?.flags;
    if (f && rnd(2)) f.zwirner = true; Object.assign(H, { phase: rnd(3), m, id: w.id, days: [1, 2, 3].slice(rnd(4)), mal: rnd(4), malDay: -1, copy: [0, -1, clock.livedDay, clock.livedDay - 9][rnd(4)], last: rnd(3) ? 0 : clock.livedDay - rnd(40), met: rnd(2), loot: rnd(2) ? { m, id: w.id, day: 1, copy: rnd(2) } : null, deal: 0, dealDay: rnd(2) * -5 }); const B = rnd(3); await [() => this.zwirner(c, {}), () => this.malwina(c), () => this.buyer(c, BUYERS[B], B)][rnd(3)](); for (const k in H) delete H[k]; Object.assign(H, JSON.parse(keep)); H.store();
  }
}
