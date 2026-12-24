// Berlin Life — life/mail: messages on your phone (roadmap 9d). One list for all apps, the same as before: metroEconomy.messages.
//   send('lea', 'Text', { app: 'taube', key: 'once' })     app: 'schnack' (friends, green) or 'taube' (secret, blue) · key: only once, ever
import { clock } from '../state/Clock.js';
import { memory } from '../state/Memory.js';
const G = () => globalThis.__berlinMetroGame;
export function send(from, text, { app = 'schnack', key = '', quiet = false, name = '' } = {}) {
  const s = G()?.metroEconomy; if (!s) return false; s.messages ??= []; const id = key ? `life:${key}` : `life:${from}:${clock.dayNumber}:${Math.floor(clock.minute)}:${s.messages.length}`; if (s.messages.some(m => m.id === id)) return false;
  s.messages.unshift({ id, from, text, day: clock.dayNumber, min: Math.floor(clock.minute), read: false, at: clock.dayNumber * 1440 + Math.floor(clock.minute), app, name }); s.messages = s.messages.slice(0, 60); globalThis.BerlinStreet?.earn(0); if (!quiet) G().ui?.notify?.(`${app === 'taube' ? '🕊️' : '💬'} ${name || from}: ${text.length > 60 ? text.slice(0, 57) + '…' : text}`); return true;
}
export const mine = (from, text, app = 'schnack') => { const s = G()?.metroEconomy; if (!s) return; s.messages ??= []; s.messages.unshift({ id: `me:${from}:${clock.dayNumber}:${Math.floor(clock.minute)}:${s.messages.length}`, from, text, me: true, day: clock.dayNumber, min: Math.floor(clock.minute), read: true, at: clock.dayNumber * 1440 + Math.floor(clock.minute), app }); s.messages = s.messages.slice(0, 60); globalThis.BerlinStreet?.earn(0); };
/** From now on you have the number of this person. */
export function meet(id) { const s = G()?.metroEconomy; if (!s) return; s.contacts ??= {}; const c = (s.contacts[id] ??= { met: false, relationship: 0, lastTalkDay: 0, unlocked: false }); memory.wire(c, 'relationship', id); if (!c.met) { c.met = c.unlocked = true; globalThis.BerlinStreet?.earn(0); } }
