// Berlin Life — the sign top left (redrawn 23 Dec 2026): where you are, like a street sign or a station sign, and under it one thin strip with day, time, money and only
// what you really have (ticket, bottles, a job). Look of everything else on the screen: src/ui/HudSkin.js. Names always fit: fit() there.
import { Tick } from '../state/Tick.js';
import { lineOf, u8Stop } from '../metro/Place.js';
import { U8_STOPS } from '../data/u8.js';
import { clock } from '../state/Clock.js';
import { installHudState } from './HudState.js';
const euro = c => `€${((c || 0) / 100).toFixed(2)}`, pad = n => String(n).padStart(2, '0');
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TICKET = svg('<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3z"/><path d="M14.500 7.500v9" stroke-dasharray="1.500 3"/>'), BOTTLE = svg('<path d="M10 2.500h4M10.500 3v5c0 1.500-2.500 2.500-2.500 5.500V20a1.500 1.500 0 0 0 1.500 1.500h5A1.500 1.500 0 0 0 16 20v-6.500c0-3-2.500-4-2.500-5.500V3M8 14h8"/>'), BAG = svg('<path d="M6 10a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9.500 6V4.500A1.500 1.500 0 0 1 11 3h2a1.500 1.500 0 0 1 1.500 1.500V6M6 13.500h12M12 13.500v2.500"/>');
const ticket = s => (s?.abo ? 'Abo' : !s?.ticket ? '' : s.ticket.type === 'AB' ? `${Math.max(0, Math.ceil(s.ticket.remainingMinutes || 0))} min` : `${Math.max(0, s.ticket.remainingStops || 0)} stops`);
/** Where you are: in a train the stop it stands at or has just left. */
function station(game) { const p = game.player; if (p.__walk3d) return globalThis.BerlinWalk3D?.status().name || 'Berlin'; if (p.__line) return globalThis.BerlinLines?.[p.__line]?.stations[p.__lineStation]?.name || 'Berlin'; const t = p.activeTrain || game.metro.trainU8, i = u8Stop(p); return t ? t.originName : i !== null ? U8_STOPS[i].name : p.currentStation.name; }
const line = game => (game.player.__walk3d ? globalThis.BerlinWalk3D?.status().riding || '' : lineOf(game.player));
const COLOUR = { U8: '#224f86', U2: '#da421e' };
export function installHudSign(game) {
  const h = document.createElement('div'); h.id = 'cleanHudV1'; h.innerHTML = `<div class="sign"><b id="hudModeV1"></b><b id="hudStationV1">Berlin</b></div><div class="strip"><span id="hudClockV1"></span><span id="hudMoneyV1"></span><span id="hudTicketV1" title="Ticket">${TICKET}<i></i></span><span id="hudPfandV1" title="Empty bottles">${BOTTLE}<i></i></span><button id="hudBagV1" type="button" aria-label="Your bag">${BAG}</button></div><div id="hudJobV1"><b id="hudJobRouteV1"></b><b id="hudJobTimeV1"></b></div>`; document.body.appendChild(h);
  const $ = id => h.querySelector('#' + id), bag = $('hudBagV1'); bag.onclick = e => { e.stopPropagation(); globalThis.BerlinStreet?.bag?.(); }; for (const ev of ['pointerdown', 'touchstart']) h.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  const text = (el, t) => { if (el.textContent !== t) el.textContent = t; }, tail = (id, t) => { const el = $(id); if (el.hidden === !!t) el.hidden = !t; text(el.lastChild, t); };
  function render() {
    const s = game.metroEconomy || {}, m = line(game), out = !!game.player.__walk3d, L = globalThis.BerlinLines?.[m]?.line, b = $('hudModeV1'); h.classList.toggle('street', out && !m); b.hidden = !m; text(b, m);
    if (m) { const tram = out && /^(M?\d|X)/.test(m); b.style.background = L?.color || COLOUR[m] || (tram ? '#c8102e' : /^S/.test(m) ? '#17803f' : '#224f86'); b.style.color = L?.textColor || '#fff'; }
    text($('hudStationV1'), station(game)); text($('hudClockV1'), `${clock.weekdayName.slice(0, 3)} ${clock.hhmm}`); text($('hudMoneyV1'), euro(s.balanceCents)); tail('hudTicketV1', ticket(s)); tail('hudPfandV1', s.pfand ? String(s.pfand) : '');
    const j = s.activeDelivery, on = j?.status === 'active', box = $('hudJobV1'); if (box.hidden === on) box.hidden = !on; if (on) { const sec = Math.ceil(game.kurier?.left() || 0); text($('hudJobRouteV1'), `${j.from} → ${j.to}`); text($('hudJobTimeV1'), `${Math.floor(sec / 60)}:${pad(sec % 60)}`); box.classList.toggle('late', sec < 60); }
  }
  let t = 0; Tick.frame('HudSign', { after() { if (t++ % 10 === 0) render(); } }); render(); installHudState(h);
}
