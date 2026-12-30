// Berlin Life — Places: what you can do at the real places of Berlin (shops, cafés, sights, clubs …) and the wallet of the open city.
//
// No screens here: you do things at the place itself. Interior.js builds the inside of a shop from `items` and calls buy(); Walk3D.js shows
// one button at the door of a sight, park, theatre or club and calls outdoors(). Only a talk (story) and the bag open a sheet.
// Places come from OpenStreetMap: public/assets/places/<station>.json (tools/places/osm2places.py) and the shop signs in the city tiles.
// Kept in the save, section `street`: stamps, visits, clubs. Console: BerlinStreet.status().
import { Tick } from '../state/Tick.js';
import { readSection, writeSection } from '../state/Store.js';
import { money } from '../state/Money.js';
import { DISTRICT_ITEMS } from '../districts/index.js';
import { THINGS } from '../data/self.js';
import { GUARD } from '../data/economy.js';
import { BAG } from '../data/drugs.js';
import { self } from '../state/Self.js';
import { Discovery } from '../city/Discovery.js';
import { clock } from '../state/Clock.js';
import { goods } from '../state/Goods.js';
import { KINDS as SORTS } from '../data/collect.js';

const ECON_KEY = 'metro-economy-v2';
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '');
const euro = c => `€${((c || 0) / 100).toFixed(2)}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ── Kinds of places: looks, opening hours (the end may be > 24) and what you can do ──
// items: [id, name, price in cents, emoji]. What you buy goes into the bag.
/** What they are called in Amsterdam. */
const AMS = { spati: 'Avondwinkel', bakery: 'Bakkerij', imbiss: 'Snackbar', market: 'Markt' };
const KINDS = {
  spati:  { label: 'Späti', emoji: '🏪', color: '#f2c230', group: 'eten', hours: [6, 26], pfand: true, items: [
    ['mate', 'Club-Mate', 220, '🧉'], ['sterni', 'Sternburg', 130, '🍺'], ['pfeffi', 'Peppermint schnapps', 150, '🌱'], ['wasser', 'Wasser', 120, '💧'], ['cola', 'Cola', 180, '🥤'], ['chips', 'Chips', 250, '🥔'], ['kaugummi', 'Kaugummi', 100, '🟢'], ['schirm', 'Umbrella', 690, '☂️'], ['taschenlampe', 'Torch', 790, '🔦']] },
  super:  { label: 'Supermarkt', emoji: '🛒', color: '#f2c230', group: 'eten', hours: [7, 22], pfand: true, items: [
    ['broetchen', 'Brötchen', 45, '🥖'], ['banane', 'Banane', 35, '🍌'], ['wasser', 'Wasser', 50, '💧'], ['pasta', 'Pasta', 129, '🍝'], ['kaese', 'Käse', 249, '🧀'], ['hundefutter', 'Hundefutter', 650, '🦴'], ['katzenfutter', 'Katzenfutter', 550, '🐟']] },
  bakery: { label: 'Bäckerei', emoji: '🥐', color: '#e8a54b', group: 'eten', hours: [6, 18], items: [
    ['kaffee', 'Kaffee', 280, '☕'], ['brezel', 'Brezel', 160, '🥨'], ['croissant', 'Croissant', 220, '🥐'], ['franzbroetchen', 'Franzbrötchen', 240, '🥯']] },
  cafe:   { label: 'Café', emoji: '☕', color: '#c98a5a', group: 'eten', hours: [8, 19], sit: 20, items: [
    ['cappuccino', 'Cappuccino', 340, '☕'], ['flatwhite', 'Flat White', 380, '☕'], ['kuchen', 'Kuchen', 390, '🍰']] },
  imbiss: { label: 'Imbiss', emoji: '🥙', color: '#e07b39', group: 'eten', hours: [10, 28], items: [
    ['doener', 'Döner', 700, '🥙'], ['duerum', 'Dürüm', 780, '🌯'], ['currywurst', 'Currywurst', 450, '🌭'], ['pommes', 'Pommes', 350, '🍟'], ['ayran', 'Ayran', 180, '🥛']] },
  restaurant: { label: 'Restaurant', emoji: '🍽️', color: '#d9694a', group: 'eten', hours: [12, 23], meal: { cost: 1450, minutes: 60 } },
  bar:    { label: 'Bar', emoji: '🍻', color: '#b0569c', group: 'uit', hours: [17, 27], sit: 30, items: [
    ['bier', 'Bier', 450, '🍺'], ['radler', 'Radler', 420, '🍋'], ['korn', 'Korn', 300, '🥃'], ['longdrink', 'Long drink', 850, '🍹'], ['sekt', 'Sekt', 500, '🥂'], ['mate', 'Club-Mate', 350, '🧉']] },
  club:   { label: 'Club', emoji: '🎧', color: '#7c4dbd', group: 'uit', hours: [23, 31], club: { cost: 1500, minutes: 180 } },
  mall:   { label: 'Department store', emoji: '🏬', color: '#4f8fd6', group: 'winkel', hours: [10, 20], sit: 30, items: [
    ['parfum', 'Parfum', 3900, '🧴'], ['pralinen', 'Pralinen', 1290, '🍫'], ['schal', 'Schal', 2900, '🧣'], ['jacket', 'Jacke', 8900, '🧥'], ['schirm', 'Umbrella', 1490, '☂️']] },
  clothes:{ label: 'Clothing', emoji: '👕', color: '#4f8fd6', group: 'winkel', hours: [11, 20], items: [
    ['shirt', 'Vintage Shirt', 1800, '👕'], ['cap', 'Cap', 1400, '🧢'], ['tote', 'Tote Bag', 900, '👜'], ['jacket', 'Jacke', 4500, '🧥'], ['spray', 'Spray can', 590, '🎨']] },
  books:  { label: 'Books & records', emoji: '📚', color: '#4f8fd6', group: 'winkel', hours: [10, 20], items: [
    ['buch', 'Buch', 1200, '📕'], ['platte', 'Schallplatte', 2200, '💿'], ['postkarte', 'Postkarte', 150, '💌']] },
  culture:{ label: 'Culture', emoji: '🎭', color: '#3fa7a0', group: 'zien', hours: [10, 23], ticket: { cost: 1200, minutes: 90 } },
  sight:  { label: 'Sight', emoji: '📸', color: '#2fa36b', group: 'zien', hours: null, stamp: true },
  park:   { label: 'Park', emoji: '🌳', color: '#3b9a4a', group: 'zien', hours: null, rest: 30 },
  market: { label: 'Markt', emoji: '🧺', color: '#c9a23a', group: 'winkel', hours: [9, 18], items: [
    ['obst', 'Obst', 300, '🍎'], ['gemuese', 'Gemüse', 350, '🥕'], ['blumen', 'Blumen', 600, '💐']] },
  fair:   { label: 'Markt', emoji: '🎪', color: '#c9a23a', group: 'winkel', hours: null, items: [   // stalls of CityFairs.js
    ['gluehwein', 'Glühwein', 450, '🍷'], ['bratwurst', 'Bratwurst', 450, '🌭'], ['mandeln', 'Gebrannte Mandeln', 500, '🥜'], ['lebkuchen', 'Lebkuchenherz', 600, '💝'], ['kerze', 'Kerze', 900, '🕯️'], ['stern', 'Herrnhuter Stern', 1900, '⭐'], ['bier', 'Bier', 450, '🍺'], ['caipi', 'Caipirinha', 700, '🍹'], ['goezleme', 'Gözleme', 500, '🫓'], ['mais', 'Maiskolben', 350, '🌽'], ['koefte', 'Köfte im Brot', 500, '🥙'], ['limo', 'Limonade', 350, '🍋'],
    ['stoff', 'Two metres of cloth', 800, '🧵'], ['oliven', 'Oliven', 400, '🫒'], ['obst', 'Obst', 200, '🍎'], ['gemuese', 'Gemüse', 200, '🥕'], ['platte', 'Schallplatte', 800, '💿'], ['buch', 'Buch', 300, '📕'], ['postkarte', 'Old postcard', 100, '💌'], ['shirt', 'Second-hand shirt', 700, '👕'], ['lampe', 'DDR-Lampe', 2500, '💡'], ['kram', 'Something. Nobody knows what', 200, '🎁'], ['schluessel', 'Box of old keys', 500, '🗝️']] },
};
// Names for things from older systems (same bag).
KINDS.fair.items.push(...DISTRICT_ITEMS);   // whatever the stalls and people of a district sell: buy({ kind: 'fair', name }, id)
for (const [id, n, e] of [['tierspray', 'Animal spray', '💨'], ['schlaeger', 'Baseball bat', '⚾'], ['stock', 'Telescopic baton', '🦯'], ['knall', 'Blank gun', '💥']]) KINDS.fair.items.push([id, n, GUARD[id], e]);   // Herr Wuttke has them (life/Guard.js)
KINDS.fair.items.push(['akkordeon', 'Accordion', 24000, '🪗']);   // from Frau Zipperling (data/years.js); nobody sells it
const OLD_ITEMS = { mate: ['Club-Mate', '🧉'], wasser: ['Wasser', '💧'], cola: ['Cola', '🥤'], chips: ['Chips', '🥔'], riegel: ['Schokoriegel', '🍫'], kaugummi: ['Kaugummi', '🟢'], delivery_package: ['Parcel (delivery)', '📦'] };
const ITEM_NAMES = { ...OLD_ITEMS };
for (const k of Object.values(KINDS)) for (const [id, n, , e] of k.items || []) ITEM_NAMES[id] ??= [n, e];
Object.assign(ITEM_NAMES, BAG);   // what has no price card (data/drugs.js)
Object.assign(ITEM_NAMES, THINGS);   // what you brought with you (roadmap 13b)


let game = null, ui = null;
const status = { installed: false, packs: 0, buys: 0, stamps: 0, lastError: null }, packCache = new Map(), packs = new Map();

// ── Save and wallet ──
const street = () => { const s = readSection('street') || {}; s.stamps ??= {}; s.visits ??= {}; s.clubs ??= {}; return s; };
const saveStreet = s => writeSection('street', s);
function econ() { let s = game?.metroEconomy; if (!s) { try { s = JSON.parse(localStorage.getItem(ECON_KEY) || 'null'); } catch { s = null; } } if (!s) return null; s.surfaceItems ??= {}; s.pfand ??= 0; return s; }
function saveEcon(s) {
  if (!s) return; try { localStorage.setItem(ECON_KEY, JSON.stringify(s)); } catch {}
  if (game.economy) { game.economy.collectedPfand = s.pfand || 0; game.economy.hasTicket = !!s.ticket; }
  game.ui?.updateEconomy?.({ balanceCents: s.balanceCents || 0, hasTicket: !!s.ticket, collectedPfand: s.pfand || 0, ticketCents: 400 }); document.dispatchEvent(new CustomEvent('metro-economy-changed'));
}
/** Everything the city asks for goes through here. o = { where, src } for the cash book (Money.js). */
function pay(cents, what, o) {
  const s = econ(); if (!s) { notify('Wallet not available'); return false; }
  if (money.balance < cents) { notify(`Still need ${euro(cents - money.balance)} for ${what}`); return false; }
  if (!money.pay(cents, { label: what, src: 'city', ...o })) return false; saveEcon(s); return true;
}
const minuteOfDay = () => { const m = clock.minute; return Number.isFinite(m) ? m : 720; }, passTime = min => { try { clock.pass(min); } catch {} }, dayNumber = () => clock.dayNumber || 1, notify = msg => game?.ui?.notify?.(msg);
function isOpen(kind) { const h = KINDS[kind]?.hours; if (!h) return true; const m = minuteOfDay() / 60; return (m >= h[0] && m < h[1]) || (m + 24 >= h[0] && m + 24 < h[1]); }
const opens = kind => `${String((KINDS[kind]?.hours?.[0] ?? 0) % 24).padStart(2, '0')}:00`;

// ── Places of a station ──
async function loadPack(name) {
  const key = norm(name); if (!packCache.has(key)) packCache.set(key, (async () => { try { const r = await fetch(`assets/places/${key}.json`); if (r.ok) { const p = await r.json(); status.packs++; packs.set(key, p); return p; } } catch (e) { status.lastError = String(e); } return null; })());
  return packCache.get(key);
}
const at = (station, i) => { const p = packs.get(norm(station))?.places?.[i]; return p ? Object.assign(p, { station }) : null; };
const stampKey = p => `${norm(p.name)}@${Math.round(p.lat * 1e4)},${Math.round(p.lon * 1e4)}`;
function facts(p) {
  const f = [];
  if (p.start_date) f.push(`Since ${p.start_date}`);
  if (p.architect) f.push(`Architect: ${p.architect}`);
  if (p.artist_name) f.push(`Artist: ${p.artist_name}`);
  if (p.historic) f.push(({ memorial: 'Memorial', monument: 'Monument', building: 'Historic building', church: 'Church', bridge: 'Historic bridge', city_gate: 'City gate', wayside_cross: 'Wayside cross', memorial_plaque: 'Memorial plaque', stolperstein: 'Stolperstein' })[p.historic] || 'Historic site');
  if (p.memorial === 'stolperstein' && !p.historic) f.push('Stolperstein');
  if (p.cuisine) f.push(p.cuisine.replace(/_/g, ' ').replace(/;/g, ', '));
  if (p.opening_hours) f.push(`Opening hours (OSM): ${p.opening_hours}`);
  return f;
}
function wikiUrl(p) {
  if (p.wikipedia) { const [lang, ...t] = p.wikipedia.split(':'); return `https://${lang.length <= 3 ? lang : 'de'}.wikipedia.org/wiki/${encodeURIComponent(t.join(':') || lang)}`; }
  if (p.wikidata) return `https://www.wikidata.org/wiki/${p.wikidata}`;
  return null;
}
function visit(p) { const s = street(), k = stampKey(p); s.visits[k] = (s.visits[k] || 0) + 1; saveStreet(s); }

// ── Doing things. p = { name, kind, lat, lon, station? } ──
function buy(p, id) {
  const it = KINDS[p.kind]?.items?.find(x => x[0] === id); if (!it || !pay(it[2], it[1], { where: p.name, src: `shop:${p.kind}` })) return false;
  const s = econ(); if (!(id === 'platte' && globalThis.BerlinStory?.night?.bought(p, it[2]))) s.surfaceItems[id] = (s.surfaceItems[id] || 0) + 1; saveEcon(s); status.buys++; visit(p); globalThis.BerlinStory?.kiez?.bought(p, id); passTime(2); notify(`${it[3]} ${it[1]} · ${euro(it[2])}`); return true;
}
function act(p, a) {
  const k = KINDS[p.kind];
  if (a === 'pfand') { const s = econ(), n = s?.pfand || 0; if (!n) { notify('You have no empties with you'); return false; } s.pfand = 0; money.earn(n * 25, { label: `Pfand for ${n} bottle${n > 1 ? 's' : ''}`, where: p.name, src: 'pfand' }); saveEcon(s); passTime(3); visit(p); notify(`♻ ${n} bottles returned · +${euro(n * 25)}`); }
  else if (a === 'sit') { passTime(k.sit); visit(p); notify(`${k.sit} minutes at ${p.name}`); }
  else if (a === 'rest') { passTime(k.rest); self.feel('mood', 3); self.feel('health', 1); visit(p); notify(`🌳 Break at ${p.name}`); }
  else if (a === 'meal') { if (!pay(k.meal.cost, 'a meal', { where: p.name, src: 'shop:restaurant' })) return false; passTime(k.meal.minutes); visit(p); notify(`🍽️ Ate at ${p.name} · ${euro(k.meal.cost)}`); }
  else if (a === 'ticket') { if (!pay(k.ticket.cost, 'a ticket', { where: p.name, src: 'culture' })) return false; passTime(k.ticket.minutes); self.feel('smarts', 4); visit(p); notify(`🎟️ ${p.name} visited`); }
  else if (a === 'club') return clubDoor(p);
  else if (a === 'stamp') {
    const s = street(), key = stampKey(p); if (!s.stamps[key]) { s.stamps[key] = { name: p.name, station: p.station, day: dayNumber() }; saveStreet(s); status.stamps++; } visit(p); passTime(10); self.feel('smarts', 2);
    notify(`📸 Berlin Stamp: ${p.name}${facts(p)[0] ? ' · ' + facts(p)[0] : ''}`);
  }
  return true;
}
// The club door: early is easier, clothes help, and one roll of the dice per night.
function clubDoor(p) {
  const s = street(), key = `${stampKey(p)}:${dayNumber()}`; if (s.clubs[key] === 'no') { notify('The doorman remembers you from earlier tonight. Not today.'); return false; }
  const e = econ(), dressed = (e?.surfaceItems?.jacket || 0) + (e?.surfaceItems?.shirt || 0) > 0, h = minuteOfDay() / 60, late = (h >= 23 ? h - 23 : h + 1) / 8, roll = (hash(key) % 100) / 100, chance = 0.55 + (dressed ? 0.2 : 0) - late * 0.25; passTime(25);
  if (roll > chance) { s.clubs[key] = 'no'; saveStreet(s); notify('Doorman: „Heute nicht.“ You\'re not getting in tonight.'); return false; }
  if (!pay(KINDS.club.club.cost, 'the entry', { where: p.name, src: 'club' })) return false; s.clubs[key] = 'in'; saveStreet(s); passTime(KINDS.club.club.minutes); visit(p); notify(`🎧 Inside at ${p.name}! Three hours later you're back outside.`); return true;
}
const ROOMS = /^(spati|super|bakery|cafe|imbiss|restaurant|bar|mall|clothes|books|market)$/;
/** The one thing you can do at the door: { text, fn, room }. room = you can walk in. */
function outdoors(p) {
  const k = KINDS[p?.kind]; if (!k) return null; if (!isOpen(p.kind) && ROOMS.test(p.kind) && globalThis.BerlinStory?.kiez?.hasKey(p)) return { text: `Let yourself in · ${p.name}`, room: true }; if (!isOpen(p.kind)) return { text: `${p.name} · opens ${opens(p.kind)}`, fn: () => notify(`${p.name} is closed · opens ${opens(p.kind)}`) };
  if (ROOMS.test(p.kind)) return { text: `Go in · ${p.name}`, room: true }; if (k.club) return { text: `🎧 Queue at ${p.name} · ${euro(k.club.cost)}`, fn: () => act(p, 'club') }; if (k.ticket) return { text: `🎟️ ${p.name} · ${euro(k.ticket.cost)}`, fn: () => act(p, 'ticket') }; if (k.rest) return { text: `🌳 Take a break · ${k.rest} min`, fn: () => act(p, 'rest') };
  if (k.stamp) { if (!street().stamps[stampKey(p)]) return { text: `📸 ${p.name} · Berlin Stamp`, fn: () => act(p, 'stamp') }; const w = wikiUrl(p); return w ? { last: true, text: `📖 Read about ${p.name}`, fn: () => window.open(w, '_blank', 'noopener') } : null; } return null;
}
// Shop signs of the city tiles have their own kinds.
const fast = /d[oö]ner|kebab|kebap|imbiss|burger|pizza|curry|wurst|falafel|grill|asia|mcdonald|subway|kfc|pommes|gem[uü]se|bistro|wok|sushi/i;
function fromSign(s) { if (/^(clothes|books|mall|imbiss|restaurant)$/.test(s.what)) return s.what; const kind = { spaeti: 'spati', super: 'super', bakery: 'bakery', cafe: 'cafe', bar: 'bar' }[s.kind] || (s.kind === 'food' ? (fast.test(s.name) ? 'imbiss' : 'restaurant') : s.kind === 'shop' ? (/buch|book|platte|record|vinyl|comic/i.test(s.name) ? 'books' : /mode|fashion|vintage|second|kleid|wear|schuh|shoe|humana|jeans/i.test(s.name) ? 'clothes' : null) : null); return kind; }

// ── Talks and the bag: the only sheet ──
const CSS = `#bls-sheet{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:33000;display:none;width:min(560px,100vw);max-height:78dvh;box-sizing:border-box;flex-direction:column;background:linear-gradient(180deg,#fbfaf5,#ece9de);color:#17191c;border-radius:8px 8px 0 0;box-shadow:0 -8px 40px #000a;font:500 15px/1.45 "Helvetica Neue",Helvetica,Arial,system-ui,sans-serif}#bls-sheet.on{display:flex}@media(min-width:680px){#bls-sheet{bottom:24px;border-radius:8px}}
#bls-sheet header{display:flex;align-items:center;gap:8px;padding:14px 8px 6px 18px}#bls-sheet header b{flex:1;font-size:18px;letter-spacing:-.01em}#bls-sheet .x{width:44px;height:44px;border:0;background:none;font-size:17px;color:#555b62;cursor:pointer}
#bls-sheet .scroll{overflow:auto;-webkit-overflow-scrolling:touch;padding:0 18px calc(18px + env(safe-area-inset-bottom))}#bls-sheet p{margin:0 0 8px}#bls-sheet .muted{color:#5b6068;font-size:13px;margin:2px 0}
#bls-sheet .c{display:block;width:100%;margin:8px 0 0;padding:12px 14px;min-height:46px;border:0;border-radius:5px;background:#fff;box-shadow:0 0 0 1px #0000001f;color:inherit;font:700 15px/1.3 inherit;font-family:inherit;text-align:left;cursor:pointer}#bls-sheet .c small{display:block;color:#5b6068;font-weight:500}#bls-sheet .c.end{background:#f0c419}
#bls-sheet .r{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #0001}#bls-sheet .r i{font-style:normal;font-size:20px;width:28px;text-align:center}#bls-sheet .r span{flex:1}#bls-sheet .w{min-height:44px;padding:0 12px;border:0;border-radius:4px;background:#0000000f;color:#5b6068;font:600 13px/1.2 inherit;font-family:inherit;cursor:pointer}#bls-sheet .w.on{background:#f0c419;color:#17191c}#bls-sheet h4{margin:16px 0 2px;font-size:14px}`;
function sheet(title, html) {
  if (!ui) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const el = document.createElement('div'); el.id = 'bls-sheet'; el.innerHTML = '<header><b></b><button class="x" aria-label="Close">✕</button></header><div class="scroll"></div>'; for (const ev of ['pointerdown', 'touchstart', 'touchmove']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.append(el); ui = { el, title: el.querySelector('b'), body: el.querySelector('.scroll') }; el.querySelector('.x').onclick = closeSheet; }
  ui.title.textContent = title; ui.body.innerHTML = html; ui.body.scrollTop = 0; ui.el.classList.add('on'); document.documentElement.classList.add('bl-sheet');
}
function closeSheet() { ui?.el.classList.remove('on'); document.documentElement.classList.remove('bl-sheet'); }
/** Work, stories and questions on the sheet (city/Discovery.js). */
function story(id, view) {
  const v = view || Discovery.view(id); if (!v) return false;
  sheet(v.title || 'Story', `<p>${esc(v.text || '')}</p>${(v.extras || []).filter(Boolean).map(t => `<div class="muted">${esc(t)}</div>`).join('')}${(v.actions || []).map(o => `<button class="c" data-o="${esc(o.id)}">${esc(o.label)}${o.detail ? `<small>${esc(o.detail)}</small>` : ''}</button>`).join('')}<button class="c end">${v.actions?.length ? 'Not now' : 'Done'}</button>`);
  ui.body.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { let next = null; try { next = Discovery.choose(id, b.dataset.o); } catch (e) { console.error(e); } story(id, next || undefined); }; }); ui.body.querySelector('.end').onclick = closeSheet; return true;
}
/** Your name in the Kiez, who you know there and what you found (Encounters.js, Finds.js). */
function found() { const L = globalThis.BerlinStreetLife, F = globalThis.BerlinFinds; if (!L || !F) return ''; const w = L.known(); return `<h4>In the Kiez</h4><div class="r"><i>🤝</i><span>${esc(L.status().name)}<div class="muted">${w.length ? `You know ${esc(w.join(', '))}` : 'Nobody knows your name yet.'}</div></span></div>${[['photo', '📷', 'Old photos'], ['graffiti', '🎨', 'Graffiti'], ['yard', '🚪', 'Courtyards']].map(([k, e, n]) => `<div class="r"><i>${e}</i><span>${n}</span><b>${F.count(k)} / ${F.total(k)}</b></div>`).join('')}`; }
/** Everything of which no two are the same (state/Goods.js): records, and by kind what came after them (roadmap 43). */
function old() { return Object.entries(SORTS).filter(([k]) => k !== 'record').map(([k, [n, e]]) => { const L = goods.of(k); return L.length ? `<h4>${n} · ${L.length}</h4>${L.slice().reverse().map(g => `<div class="r"><i>${e}</i><span>${esc(goods.name(g))}<div class="muted">${esc(goods.how(g))}${g.from ? ` From ${esc(g.from)}.` : ''}</div></span></div>`).join('')}` : ''; }).join(''); }
function owned() { const L = goods.of('record'); return L.length ? `<h4>Records · ${L.length}</h4>${L.slice(-60).reverse().map(g => `<div class="r"><i>💿</i><span>${esc(goods.name(g))}<div class="muted">${esc(goods.how(g))}${g.from ? ` From ${esc(g.from)}.` : ''}</div></span></div>`).join('')}` : ''; }
function bag() {
  const s = econ(), items = Object.entries(s?.surfaceItems || {}).filter(([, n]) => n > 0), stamps = Object.values(street().stamps);
  const w = globalThis.BerlinWheel, sw = id => (w?.can(id) ? `<button class="w${w.has(id) ? ' on' : ''}" data-w="${esc(id)}" aria-pressed="${w.has(id)}">${w.has(id) ? 'In the wheel' : 'Not in the wheel'}</button>` : '');
  sheet('Bag', `<div class="muted">${euro(s?.balanceCents)} · ${s?.pfand || 0} empties for Pfand</div>${(w?.own() || []).map(([id, name, e]) => `<div class="r"><i>${e}</i><span>${name}</span>${sw(id)}</div>`).join('')}${items.map(([id, n]) => { const [name, e] = nameOf(id); return `<div class="r"><i>${e}</i><span>${esc(name)}</span>${sw(id)}<b>${n}</b></div>`; }).join('') || '<p class="muted">Nothing in it yet.</p>'}${owned()}${old()}${found()}<h4>Berlin Stamps · ${stamps.length}</h4>${stamps.slice(-40).reverse().map(x => `<div class="r"><i>📸</i><span>${esc(x.name)}<div class="muted">${esc(x.station || '')} · day ${x.day}</div></span></div>`).join('') || '<p class="muted">Collect them at the sights.</p>'}`);
  ui.body.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { if (!w.toggle(b.dataset.w)) return; const y = ui.body.scrollTop; bag(); ui.body.scrollTop = y; }; });
}
const nameOf = id => ITEM_NAMES[id] || [id.replaceAll('_', ' '), '📦'];

export const BerlinStreet = {
  load: loadPack, at, kind: k => (KINDS[k] && AMS[k] && (globalThis.BerlinWalk3D?.at?.()?.[0] ?? 0) < -40000 ? { ...KINDS[k], label: AMS[k] } : KINDS[k] || null), thing: id => ITEM_NAMES[id] || null, item: (k, id) => KINDS[k]?.items?.find(q => q[0] === id) || null, fromSign, isOpen, outdoors, buy, act, story, bag, closeSheet, sheetOpen: () => !!ui?.el.classList.contains('on'),
  /** Wallet for the open city: earn(cents, what, { where, src, kind }), charge(cents, what, { where, src }) → false when there is not enough. earn(0) = only save the bag. */
  earn: (c, what, o) => { const e = econ(); if (!e) return false; if (c) money.earn(c, { label: what, src: 'city', ...o }); saveEcon(e); return true; }, charge: pay, balance: () => money.balance, pfand: () => econ()?.pfand || 0,
  /** Things in the bag: how many, use one up, [name, emoji] (ItemWheel.js, HandHeld.js). */
  has: id => econ()?.surfaceItems?.[id] || 0, take: id => { const s = econ(); if (!(s?.surfaceItems?.[id] > 0)) return false; s.surfaceItems[id]--; saveEcon(s); return true; }, nameOf,
  /** Bottles picked up on the street (Walk3D). */
  addPfand: n => { const e = econ(); if (!e) return 0; e.pfand = (e.pfand || 0) + n; saveEcon(e); notify(`♻ ${n} empty bottle${n > 1 ? 's' : ''} · ${e.pfand} in your bag`); return e.pfand; },
  status: () => ({ ...status, stations: packs.size }),
};
globalThis.BerlinStreet = BerlinStreet;
(async () => {
  for (const k of Object.keys(localStorage)) if (/^metro-street-v41:|^berlin-sv-paid$|^berlin-walk3d$/.test(k)) localStorage.removeItem(k);   // leftovers of the old Google screens
  for (let i = 0; i < 900; i++) { const g = globalThis.__berlinMetroGame; if (g?.player && g.ui) { game = g; status.installed = true; return; } await Tick.sleep(150, 'boot.Places'); }
})().catch(e => console.error('[Berlin Life] Places', e));
