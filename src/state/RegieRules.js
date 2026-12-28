// Berlin Life — RegieRules: who may come to you now, and who goes first (roadmap 8g, block 2b). Only rules and numbers, no clock and no page, so that tools/regie/check.mjs can play weeks with them. Used by systems/Regie.js.
// Sizes   danger   police, inspector            big    a dinner, the sale of the house            scene    somebody wants something from you            small    a message that buzzes, a caller
//         What you do yourself (walking up to somebody, looking in a shop) never asks and never counts. Post, wages and a dot on the phone are silent.
// A state is a plain object: { t0, away, till, log [[t, size]], scenes [day, n, t], mail [day, n, t], big [day, t], who { id: day }, life, turn { group: t } }. t = played seconds, day = lived day.
// What may happen on one day begins again after 48 played minutes (stretch), because a day on the clock takes three times that.
export const REST = { danger: 90, fine: 180, big: 240, scene: 90, small: 30 };
export const BUDGET = { window: 600, all: 4, scenes: 3, day: 5, mail: 3, bigDays: 3, bigPlay: 2100, start: 45, story: 60, back: 300, hour: 3600, hold: 90, late: 720, closing: 180, stretch: 2880 };
const today = (e, day, t) => (e[0] === day && !(t - e[2] >= BUDGET.stretch) ? e[1] : 0);
/** What you can be busy with. own = it belongs to this work; ride = people in the same train. */
const BUSY = ['drive', 'work', 'match'];

export const fresh = (t = 0, away = 0) => ({ t0: t, away, till: 0, log: [], scenes: [0, 0], mail: [0, 0], big: [-9, -1e9], who: {}, life: 0, turn: {} });
/** You have opened the game again. away = real seconds since you last played. */
export const reopen = (s, t, away) => Object.assign(s, { t0: t, away });
const seen = (s, t, scenes) => s.log.filter(([a, k]) => t - a < BUDGET.window && k !== 'danger' && (!scenes || k !== 'small')).length;

/** May this begin now? o: { t, day, busy: [], date: an appointment with an hour, story: it lay ready before, own, ride, who, life, mail, filler: anybody in the street, ready: how many things from the story lie ready } → '' = yes, else the reason */
export function why(s, size, { t, day, busy = [], date, story, own, ride, who, life, mail, filler, ready = 0 }) {
  if (busy.includes('chase') && !own) return 'chase'; if (size === 'danger') return ''; if (busy.includes('talk')) return 'talk'; if (busy.includes('quiet') && !date) return 'quiet';
  if (!own && BUSY.some(b => busy.includes(b)) || busy.includes('ride') && !ride && !own) return 'busy'; if (t < s.till) return 'rest'; if (who && story && s.who[who] === day) return 'person'; if (life && s.life === day) return 'life';
  if (size === 'big' && (day - s.big[0] < BUDGET.bigDays || t - s.big[1] < BUDGET.bigPlay)) return 'big'; if (date) return '';
  const open = t - s.t0; if (open < (s.away > BUDGET.hour ? (story ? BUDGET.story : BUDGET.back) : BUDGET.start)) return 'start'; if (mail && today(s.mail, day, t) >= BUDGET.mail) return 'mail'; if (seen(s, t) >= BUDGET.all) return 'budget';
  if (size !== 'small' && (seen(s, t, true) >= BUDGET.scenes || today(s.scenes, day, t) >= BUDGET.day)) return 'budget';
  if (filler && today(s.scenes, day, t) >= BUDGET.day - Math.min(BUDGET.day - 1, ready)) return 'story'; return '';   // strangers do not use up the places of the story
}
/** It has begun. */
export function took(s, size, { t, day, who, story, life, mail, group }) {
  s.log = s.log.filter(([a]) => t - a < BUDGET.window); s.log.push([t, size]); if (size === 'scene' || size === 'big') { if (!today(s.scenes, day, t)) s.scenes = [day, 0, t]; s.scenes[1]++; } if (mail) { if (!today(s.mail, day, t)) s.mail = [day, 0, t]; s.mail[1]++; }
  if (size === 'big') s.big = [day, t]; if (who && story) s.who[who] = day; if (life) s.life = day; if (group) s.turn[group] = t; s.till = Math.max(s.till, t + REST.small);
}
/** It is over: what kind of rest follows. */
export const over = (s, kind, t) => { s.till = Math.max(s.till, t + (REST[kind] ?? REST.small)); };
/** Who goes first. r: { size, date, until (played seconds), since, story, group } */
export function rank(s, r, t) { return r.size === 'danger' ? 0 : r.date ? 1 : r.size === 'big' || r.until - t < BUDGET.closing ? 2 : r.story && t - r.since > BUDGET.late ? 3 : 4; }
export const order = (s, L, t) => [...L].sort((a, b) => rank(s, a, t) - rank(s, b, t) || (s.turn[a.group] ?? -1) - (s.turn[b.group] ?? -1) || a.since - b.since);
