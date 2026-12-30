import { ping } from '../phone/ping.js';
import { Tick } from '../state/Tick.js';
import { readSection } from '../state/Store.js';
// Contacten (Miro, Lea, Deniz) — fase 1 stap 5: vervangt ContactsV1 + ContactsV2.
//
// Wat hiervan overbleef in het live spel:
// - De praatkaartjes van V1 en V2 werden allebei elke 90 ms weggehaald door Phase16StabilityV2
//   (dat had een eigen praatknop). Die kaartjes zijn dus vervallen.
// - Het enige zichtbare effect: elke speldag een bericht van ieder contact dat je hebt ontmoet.
//   Dat gebeurt nu bij een nieuwe dag op de centrale klok, niet meer via een timer van 1,2 s.
// - "Ontmoet" (met) bepaalt zichtbaarheid; `unlocked` volgt `met` (alleen nog voor oude saves).
import { clock } from '../state/Clock.js';
import { memory } from '../state/Memory.js';
import { regie } from './Regie.js';

const KEY = 'metro-economy-v2';
const IDS = ['miro', 'lea', 'deniz'];

function read(game) {
  if (game.metroEconomy) return game.metroEconomy;
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}

function ensure(s) {
  if (!s) return null;
  s.contacts ??= {};
  s.messages ??= [];
  for (const id of IDS) {
    const st = (s.contacts[id] ??= { met: false, relationship: 0, lastTalkDay: 0, unlocked: false });
    st.unlocked = !!st.met; memory.wire(st, 'relationship', id);   // one bond for everybody: Memory.js
  }
  return s;
}

function save(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  document.dispatchEvent(new CustomEvent('metro-contacts-changed'));
  document.dispatchEvent(new CustomEvent('metro-economy-changed'));
}

function addMessage(s, id, text, day) {
  const mid = `${id}:${day}:${text}`;
  if (s.messages.some(m => m.id === mid)) return false;
  s.messages.unshift({ id: mid, from: id, text, day, read: false, at: Date.now() });
  s.messages = s.messages.slice(0, 30); if (s.contacts?.[id]?.met) ping('schnack', text, { from: id });
  return true;
}

function dailyText(id, s, day) {
  if (id === 'miro') return day % 2 ? `Day ${day}: I've got courier runs from Alexander again today.` : 'If you need money: check the Späti. New runs.';
  if (id === 'lea' && readSection('story')?.on) return 'I heard you on the stairs. Third step, it is always the third step.';
  if (id === 'lea') return (s.home?.nextRentDay - day) <= 1 ? 'Small reminder: rent is coming up.' : 'All quiet in the Altbau today.';
  const m = clock.minute;
  return (m >= 1320 || m < 360) ? 'Kotti is still awake. Night work comes later.' : 'I\'ll be around Kotti tonight.';
}

/** Once a lived day everybody you know would like to write. Regie.js lets two of them through. */
function daily(game) {
  const s = ensure(read(game));
  if (!s) return;
  const day = clock.livedDay;
  if (s.contacts.__asked === day) return;
  s.contacts.__asked = day;
  for (const id of IDS) if (s.contacts[id].met) regie.ask({ id: `daily:${id}`, channel: 'mail', group: `mail:${id}`, who: id, days: 1 });   // two a day, in turn: Regie.js
  save(s);
}

function install(game) {
  if (game.__contacts) return;
  game.__contacts = true;
  if (!ensure(read(game))) return;
  regie.on('mail', r => { if (globalThis.BerlinStory?.town?.letter(r) || globalThis.BerlinStory?.career?.letter(r) || globalThis.BerlinStory?.night?.letter(r) || globalThis.BerlinStory?.football?.letter(r) || globalThis.BerlinStory?.trade?.letter(r) || globalThis.BerlinStory?.paper?.letter(r) || globalThis.BerlinStory?.tales?.letter(r) || globalThis.BerlinStory?.house?.letter(r) || globalThis.BerlinStory?.living?.letter(r) || globalThis.BerlinStory?.coup?.letter(r)) return; if (globalThis.BerlinStory?.chats?.letter(r.who)) return; if (!IDS.includes(r.who)) return; const q = ensure(read(game)); if (q && addMessage(q, r.who, r.text || dailyText(r.who, q, clock.dayNumber), clock.dayNumber)) save(q); });
  daily(game);
  clock.subscribe(() => daily(game));
  game.contactsVersion = 'merged';
}

(async () => {
  for (let i = 0; i < 500; i++) {
    const g = globalThis.__berlinMetroGame;
    if (g?.player && g?.ui) { install(g); return; }
    await Tick.sleep(100,'boot.Contacts');
  }
})().catch(e => console.error('[Metro] Contacts failed', e));
