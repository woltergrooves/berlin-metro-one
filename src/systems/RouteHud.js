// Berlin Life — routeaanwijzing in de HUD (9 nov 2026). Enige eigenaar van #routeHudV1.
//
// Kies je in de BVG-app (telefoon → lijnenplan/routeplanner) een bestemming, dan blijft de route in beeld zonder de
// telefoon steeds te openen: een balkje bovenin met de lijn die je nu moet nemen, de richting, het aantal haltes en waar
// je uitstapt of overstapt. Rijdend: "nog 3 haltes", "stap uit bij de volgende halte", waarschuwing bij de verkeerde
// richting. Aangekomen: ✓ en na een paar seconden weg. Tik = BVG-app openen, × = route stoppen.
// Rekent met PhoneNetz (zelfde routeplanner, zelfde bestemming: BerlinPhoneNetz.dest).
import { Tick } from '../state/Tick.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const status = { updates: 0, shown: false, text: '', arrived: 0 };
let el = null, arrivedAt = 0, arrivedFor = null;

const CSS = `
#routeHudV1{position:fixed;z-index:30;left:50%;top:max(58px,calc(env(safe-area-inset-top) + 48px));transform:translateX(-50%);width:min(460px,64vw);
  display:none;align-items:center;gap:9px;box-sizing:border-box;padding:6px 6px 6px 9px;border-radius:13px;border:1px solid rgba(255,255,255,.14);
  background:rgba(8,8,8,.66);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#fff;font:13px -apple-system,system-ui,Arial,sans-serif;pointer-events:auto}
#routeHudV1.warn{border-color:#ff9f0a;background:rgba(60,30,0,.72)}
#routeHudV1.done{border-color:#30d158}
#routeHudV1 .rh-c{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:24px;padding:0 6px;border-radius:5px;font:800 13px Arial;box-sizing:border-box}
#routeHudV1 .rh-t{flex:1;min-width:0;line-height:1.25}
#routeHudV1 .rh-t b{font-weight:700}
#routeHudV1 .rh-t small{display:block;color:#b8b8bf;font-size:11.5px}
#routeHudV1 .rh-x{flex:none;width:30px;height:30px;border:0;border-radius:9px;background:#ffffff1c;color:#fff;font:600 16px Arial;padding:0}
`;

function ensure() {
  if (el && el.isConnected) return el;
  const host = document.querySelector('#hud') || document.body;
  if (!document.querySelector('#routeHudCss')) { const st = document.createElement('style'); st.id = 'routeHudCss'; st.textContent = CSS; document.head.appendChild(st); }
  el = document.createElement('div'); el.id = 'routeHudV1'; el.setAttribute('role', 'status');
  el.innerHTML = '<span class="rh-c"></span><div class="rh-t"></div><button class="rh-x" aria-label="Stop route">×</button>';
  el.querySelector('.rh-x').addEventListener('click', e => { e.stopPropagation(); stop(); });
  el.addEventListener('click', openPlanner);
  // Geen joystick/kijken starten als je op het balkje tikt.
  for (const ev of ['touchstart', 'pointerdown', 'mousedown']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  host.appendChild(el);
  return el;
}

// Plek bepalen (9 nov, melding speler: het balkje viel onder het halte-overzicht linksboven): alle zichtbare
// HUD-elementen bovenin die horizontaal overlappen met het balkje → het balkje komt eronder (8 px ruimte).
function layout(e) {
  const W = innerWidth, H = innerHeight, bw = e.offsetWidth || Math.min(460, W * 0.64), x0 = (W - bw) / 2, x1 = x0 + bw;
  const safe = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
  let top = Math.max(10, safe + 8);
  const cands = [...document.querySelectorAll('#hud .topbar, #hud .topbar *, #hud > *, body > *')];
  const rects = [];
  for (const c of cands) {
    if (c === e || c.contains(e) || e.contains(c) || c.id === 'leftZone' || c.id === 'rightZone' || c.id === 'hint' || c.id === 'toast') continue;
    const r = c.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.width > W * 0.8 || r.height > H * 0.5 || r.top > H * 0.45 || r.bottom < 0) continue;
    const cs = getComputedStyle(c);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    rects.push(r);
  }
  // Herhalen: onder het ene element kan het volgende staan (stationsvak → ritbalk).
  for (let k = 0; k < 6; k++) {
    let moved = false;
    for (const r of rects) if (r.left < x1 && r.right > x0 && r.bottom > top && r.top < top + (e.offsetHeight || 44)) { top = r.bottom + 8; moved = true; }
    if (!moved) break;
  }
  const px = Math.round(top) + 'px';
  if (e.style.top !== px) e.style.top = px;
  status.top = Math.round(top);
}
addEventListener('resize', () => { if (el && status.shown) layout(el); });

function openPlanner() {
  document.querySelector('#phoneBtnV2')?.click();
  setTimeout(() => globalThis.BerlinPhoneSkin?.openApp?.('map'), 60);
}
function stop() { globalThis.BerlinPhoneNetz?.setDest(null); arrivedFor = null; hide(); }
function hide() { if (el) el.style.display = 'none'; status.shown = false; }

/** Op welke lijn(wereld) sta of rijd je nu? */
function currentLine(p) {
  if (p.__line) return p.__line;
  if (Number.isInteger(p.__u8FullStation) || p.__u8Area) return 'U8';
  if (p.activeTrain) return p.activeTrain.line || 'U2';
  return p.currentStation ? 'U2' : null;
}
/** Rijdend: { tl, dir, line } van de trein waarin je zit, anders null. */
function ride(p) {
  if (p.__lineTrain) return { tl: p.__lineTrain.timeline, dir: p.__lineTrain.direction, line: p.__line };
const t = p.activeTrain || globalThis.__berlinMetroGame.metro.trainU8; if (t) return { tl: t.timeline, dir: t.direction, line: t.line };
  return null;
}

function show(chipId, html, cls = '') {
  const N = globalThis.BerlinPhoneNetz, e = ensure(), c = e.querySelector('.rh-c');
  if (chipId) { c.style.display = ''; c.textContent = N.label?.[chipId] || chipId; c.style.background = N.colors?.[chipId] || '#555'; c.style.color = N.text?.[chipId] || '#fff'; }
  else { c.style.display = 'none'; }
  const t = e.querySelector('.rh-t'); if (t.innerHTML !== html) t.innerHTML = html;
  e.className = cls;
  e.style.display = 'flex';
  layout(e);
  status.shown = true; status.text = t.textContent;
}

const haltes = n => `${n} ${n === 1 ? 'stop' : 'stops'}`;
const then = (r, k) => r.legs[k] ? ` · then <b>${esc(r.legs[k].chip || r.legs[k].line)}</b> towards ${esc(r.legs[k].dir)}` : '';

/** On the street: which station to walk to, then the first train. Riding above ground: where to get off. */
function outside(N, dest) {
  const r = N.planHere(dest), o = r?.origin; if (!r) return hide(); const leg = r.legs[0], w = r.walk, mins = `±${Math.max(1, r.minutes)} min`;
  if (!leg) { if (!w?.min && !o.ride) { if (arrivedFor !== dest) { arrivedFor = dest; arrivedAt = performance.now(); status.arrived++; } if (performance.now() - arrivedAt > 8000) return stop(); return show(null, `✓ Arrived at <b>${esc(dest)}</b><small>Route complete</small>`, 'done'); } return show(null, o.ride ? `Stay on until <b>${esc(dest)}</b><small>You are on the ${esc(o.ride)}</small>` : `Walk to <b>${esc(dest)}</b><small>${w.min} min on foot, quicker than any train</small>`); }
  arrivedFor = null; const next = `<b>${esc(leg.chip || leg.line)}</b> towards ${esc(leg.dir)}`;
  if (o.ride) return o.ride === (leg.chip || leg.line) || leg.line === 'S5' && /^S[3579]$/.test(o.ride) ? show(leg.chip || leg.line, `Stay on to <b>${esc(leg.to)}</b><small>${r.legs[1] ? `change there to the ${esc(r.legs[1].chip || r.legs[1].line)}` : esc(dest)} · ${mins}</small>`) : show(leg.chip || leg.line, `Get off at <b>${esc(leg.from)}</b><small>then ${next} · ${mins}</small>`);
  return show(leg.chip || leg.line, w?.min ? `Walk to <b>${esc(w.n)}</b> · ${w.min} min<small>then ${next} · get off at ${esc(leg.to)} · ${mins}</small>` : `Down the stairs, take the ${next}<small>${haltes(leg.stops)} · get off at ${esc(leg.to)}${then(r, 1)} · ${mins}</small>`);
}

function update(game) {
  status.updates++;
  const N = globalThis.BerlinPhoneNetz, p = game?.player;
  const dest = N?.dest;
  if (!N || !p || !dest) { arrivedFor = null; return hide(); }
  const rd = ride(p), tl = rd?.tl;
  const moving = tl && tl.state === 'cruising';
  if (p.__walk3d) return outside(N, dest);
  const from = tl ? (moving ? tl.destinationName : tl.originName) : N.here(game);
  if (!from) return hide();
  const r = N.plan(from, dest);
  if (!r) return show(null, `🧭 No route to <b>${esc(dest)}</b><small>This stop can't be reached by train yet · tap for the BVG app</small>`);

  // Aangekomen (of bijna).
  if (!r.legs.length) {
    if (rd && moving) return show(rd.line, `Get off at the next stop: <b>${esc(dest)}</b><small>🧭 destination</small>`);
    if (rd) return show(rd.line, `<b>Get off now</b> · ${esc(dest)} ✓<small>🧭 destination reached</small>`, 'done');
    if (arrivedFor !== dest) { arrivedFor = dest; arrivedAt = performance.now(); status.arrived++; }
    if (performance.now() - arrivedAt > 8000) { stop(); return; }
    return show(null, `✓ Arrived at <b>${esc(dest)}</b><small>Route complete</small>`, 'done');
  }
  arrivedFor = null;
  const leg = r.legs[0], here = currentLine(p), mins = `±${Math.max(1, r.minutes)} min`;

  if (rd) {
    // In de trein. Andere lijn nodig → hier (of bij de volgende halte) overstappen.
    if (leg.line !== rd.line) {
      const what = `change to the <b>${esc(leg.chip || leg.line)}</b> towards ${esc(leg.dir)}`;
      return show(leg.chip || leg.line, moving ? `Get off at the next stop: <b>${esc(from)}</b><small>there ${what} · ${mins}</small>` : `<b>Get off now</b> · ${what}<small>${esc(from)} → ${esc(leg.to)} · ${haltes(leg.stops)} · ${mins}</small>`);
    }
    // Verkeerde richting? (alleen waar de haltevolgorde van de planner gelijk is aan die van de lijnwereld)
    if (rd.dir && leg.sign && rd.line !== 'U3' && rd.line !== 'U2' && rd.dir !== leg.sign) {
      return show(leg.chip || leg.line, `⚠ <b>Wrong direction</b> · get off ${moving ? 'at ' + esc(from) : 'now'}<small>take the ${esc(leg.chip || leg.line)} towards ${esc(leg.dir)} · ${esc(dest)}</small>`, 'warn');
    }
    const left = leg.stops + (moving ? 1 : 0);
    if (moving && leg.stops === 0) return show(leg.chip || leg.line, `Get off at the next stop: <b>${esc(leg.to)}</b><small>${r.legs[1] ? `change there to the ${esc(r.legs[1].chip || r.legs[1].line)} towards ${esc(r.legs[1].dir)}` : '🧭 destination'} · ${mins}</small>`);
    return show(leg.chip || leg.line, `Stay on · <b>${haltes(left)}</b> to go to ${esc(leg.to)}<small>${r.legs[1] ? `change there to the ${esc(r.legs[1].chip || r.legs[1].line)}` : '🧭 ' + esc(dest)} · ${mins}</small>`);
  }
  // Op het perron / in de hal.
  const shut = globalThis.BerlinRealService?.closed();
  if (shut) return show(leg.chip || leg.line, `<b>No more trains tonight</b><small>first ${esc(shut.line)} at ${shut.time} · M trams and buses run all night · 🧭 ${esc(dest)}</small>`, 'warn');
  const verb = here && here !== leg.line ? 'Transfer: take' : 'Take';
  return show(leg.chip || leg.line, `${verb} the <b>${esc(leg.chip || leg.line)}</b> towards <b>${esc(leg.dir)}</b><small>${haltes(leg.stops)} · get off at ${esc(leg.to)}${then(r, 1)} · ${mins}</small>`);
}

function install() {
  const game = globalThis.__berlinMetroGame;
  if (!game?.player || !globalThis.BerlinPhoneNetz) return false;
  Tick.every('route.hud', 700, () => { try { update(game); } catch (e) { status.error = String(e); } });
  (globalThis.BerlinDev ??= {}).RouteHud = { status: () => ({ ...status }), update: () => update(game), stop, open: openPlanner };
  return true;
}
Tick.until('route.hud.install', 500, install, 120000);
