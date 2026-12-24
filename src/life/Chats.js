// Berlin Life — life/Chats: who writes to you, and when (roadmap 9d). At most two people a day, and never while you drive. Texts: src/data/chats.js.
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { CHATS } from '../data/chats.js';
import { section } from './save.js';
import { send } from './mail.js';
export const P = section('phone', () => ({ last: {}, n: {}, fines: 0, calls: {}, wiped: 0 }));
export class Chats {
  constructor(o) { this.o = o; }
  known() { const s = this.o.game.metroEconomy, E = this.o.life2(); return Object.keys(CHATS).filter(id => s?.contacts?.[id]?.met || (E?.save.people[id]?.met && (E.save.people[id].bond || 0) >= 2)); }
  update() {
    const h = Math.floor(clock.minute / 60), key = clock.dayNumber * 24 + h; if (this.h === key) return; this.h = key; if (h < 9 || h > 22) return; const D = clock.dayNumber, L = this.known(); L.forEach((id, i) => { if (P.last[id] === D || (P.n[id] || 0) >= CHATS[id].length || (P.last[id] ?? -9) > D - 3) return; const at = 9 + Math.floor(chance('chat:' + id, 'hour') * 13); if (at !== h || chance('chat:' + id, 'today') > Math.min(0.5, 1.6 / L.length)) return; void i; const n = P.n[id] || 0; if (send(id, CHATS[id][n][0])) { const m = this.o.game.metroEconomy.messages[0]; m.q = n; P.n[id] = n + 1; P.last[id] = D; P.store(); } });
  }
}
