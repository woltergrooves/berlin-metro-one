// Berlin Life — life/Chats: who writes to you, and when (roadmap 9d). At most two people a day, and never while you drive. Texts: src/data/chats.js.
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { CHATS } from '../data/chats.js';
import { regie } from '../systems/Regie.js';
import { section } from './save.js';
import { send } from './mail.js';
export const P = section('phone', () => ({ last: {}, n: {}, fines: 0, calls: {}, wiped: 0 }));
export class Chats {
  constructor(o) { this.o = o; }
  known() { const s = this.o.game.metroEconomy, E = this.o.life2(); return Object.keys(CHATS).filter(id => s?.contacts?.[id]?.met || (E?.save.people[id]?.met && (E.save.people[id].bond || 0) >= 2)); }
  /** Once a lived day everybody who has something to say asks for a moment. Regie.js lets two a day through (Contacts.js asks for Miro, Lea and Deniz). */
  update() { const D = clock.livedDay; if (this.d === D) return; this.d = D; for (const id of this.known()) if (!/^(miro|lea|deniz)$/.test(id) && (P.n[id] || 0) < CHATS[id].length && chance('chat:' + id, 'today') < 0.4) regie.ask({ id: `daily:${id}`, channel: 'mail', group: `mail:${id}`, who: id, days: 1 }); }
  /** It is this person's turn. → true when there was something new to say */
  letter(id) { const n = P.n[id] || 0, L = CHATS[id]; if (!L || n >= L.length || !send(id, L[n][0])) return false; this.o.game.metroEconomy.messages[0].q = n; P.n[id] = n + 1; P.last[id] = clock.livedDay; P.store(); return true; }
}
