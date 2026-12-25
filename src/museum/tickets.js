// Berlin Life — museum/tickets: the button at the door of a picture gallery: ticket(ctx, 'gg' | 'ang', { x, z, yaw }) → { text, fn }. Asked ten times a second, so it only compares numbers.
// A ticket is good for the whole day (ctx.save.art.day[id] = number of the day). Last tickets half an hour before closing. Who has one may go in until ten minutes before.
import { openToday } from './Gallery.js';
import { GG } from './gg.js';
import { ANG } from './ang.js';

const HOUSES = { gg: GG, ang: ANG }, LAST = 30, DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], euro = c => '€' + (c / 100).toFixed(2).replace(/\.00$/, ''), at = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`, turns = {};
const pick = (id, key, L = []) => { const n = turns[id + key] = (turns[id + key] ?? -1) + 1; return L[n % (L.length || 1)] || ''; };
export function ticket(ctx, which, door) {
  const M = HOUSES[which], { plan, say } = M, c = ctx.clock, h = openToday(plan, ctx), t = c.minute / 60, name = plan.name, shut = text => ({ text, fn: () => ctx.say(pick(which, 'shut', say.shut)) });
  if (!h) { let k = 1; while (k < 7 && !plan.hours[(c.weekday + k) % 7]) k++; return shut(`${name} · closed today, opens ${DAYS[(c.weekday + k) % 7]} ${at((plan.hours[(c.weekday + k) % 7] || [10])[0])}`); }
  if (t < h[0]) return shut(`${name} · opens at ${at(h[0])}`); if (t >= h[1]) return shut(`${name} · closed since ${at(h[1])}`);
  const mine = ctx.save?.art?.day?.[which] === c.dayNumber, left = (h[1] - t) * 60, go = () => ctx.enterRoom(() => M.make(ctx), name, door);
  if (mine) return left < 10 ? shut(`${name} · closes at ${at(h[1])}`) : { text: `🖼️ Go in · ${name}`, fn: go };
  if (left < LAST) return shut(`${name} · last tickets were at ${at(h[1] - LAST / 60)}`);
  return { text: `🎟️ ${name} · ${euro(plan.price)} for today`, fn: () => { if (ctx.save?.art?.day?.[which] === c.dayNumber) return go(); if (!ctx.pay(plan.price, M.the)) return ctx.say(pick(which, 'poor', say.desk?.poor)); const s = ctx.save; if (s) { ((s.art ||= {}).day ||= {})[which] = c.dayNumber; ctx.store?.(); } ctx.say(pick(which, 'thanks', say.desk?.thanks)); go(); } };
}
