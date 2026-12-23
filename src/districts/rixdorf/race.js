// Berlin Life — rixdorf/race: Popráci, the straw bale race round the Richardplatz, as numbers only (no pictures in here, it runs in node). The real one is on a Saturday in September; the word is Czech and means
// after work. One round is 340 metres of cobbles. A bale rolls by itself for about as long as a good intention: it wants a push each time the red mark comes over the top, and in the bends it wants to go straight on.
import { line, clamp } from './lib.js';

export const TRACK = line([[2476, 5098.2], [2463.5, 5099.8], [2440, 5103], [2415.4, 5106.4], [2404.5, 5106.6], [2398.6, 5101.5], [2395.9, 5094.9], [2399.4, 5088.2], [2408.7, 5083.4], [2444.4, 5068.9], [2475.7, 5056.1], [2489.1, 5050.4], [2515.4, 5039.5], [2524.7, 5039.8], [2531.3, 5045], [2534.4, 5053], [2535.3, 5066], [2535.2, 5078], [2531.5, 5087], [2520.9, 5091.5], [2503, 5094.1]], true);
export const ROUND = TRACK.L, R = 0.75, HALF = 2.7, WIDTH = 1.25;
/** How sharp the way turns there: plus = to the left. */
export function curve(s) { const a = TRACK.at(s - 3)[2], b = TRACK.at(s + 3)[2]; return Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 6; }
/** Teams of the day. Names, colours of the shirts, how they start and how long they last. */
export const TEAMS = [['Kiehlufer', '#2f6f95', 1.02, 0.98], ['Rudower Rüben', '#a03a5a', 0.97, 1.03], ['Team Späti', '#e0a52a', 1.06, 0.9], ['Die Kegelbrüder', '#4f7a4a', 0.93, 1.05], ['Hinterhof 3', '#7a5a9a', 1, 0.97]];
export const bale = (w, s = 0) => ({ s, w, v: 0, wait: 0, hit: 0, legs: 1, t: 0, end: null, good: 0, all: 0 });
/** The mark on the bale: 0 = on top, in radians −π … π. */
export const mark = b => { const a = b.s / R; return Math.atan2(Math.sin(a), Math.cos(a)); };
/** One push. → 2 on the beat, 1 half, 0 against it, −1 too early to push again */
export function push(b) { if (b.wait > 0) return -1; const off = b.v < 0.7 ? 0 : Math.abs(mark(b) - 0.12), q = off < 0.6 ? 2 : off < 1.25 ? 1 : 0; b.v += [0.12, 0.72, 1][q] * (0.55 + 0.45 * b.legs); b.legs = clamp(b.legs - [0.14, 0.07, 0.045][q], 0.1, 1); b.wait = 0.42; b.all++; if (q === 2) b.good++; return q; }
/** steer −1 left … 1 right. wet = heavier straw. */
export function step(b, dt, steer = 0, wet = 0) {
  b.wait = Math.max(0, b.wait - dt); b.hit = Math.max(0, b.hit - dt); b.t += dt; b.legs = clamp(b.legs + dt * 0.034, 0, 1); b.v += ((b.v < 2.2 ? 1.2 : 0) - (0.05 + 0.055 * b.v + 0.024 * b.v * b.v) * (1 + wet * 0.35)) * dt; const k = curve(b.s); b.w += (steer * 1.55 * Math.min(1, b.v / 1.4) + k * b.v * b.v * 0.52) * dt;
  if (Math.abs(b.w) > HALF) { b.w = Math.sign(b.w) * HALF; if (b.v > 1.6 && !b.hit) { b.hit = 0.5; b.v *= 0.72; b.bump = 1; } else b.v = Math.max(1, b.v - dt * 0.8); } b.s += b.v * dt * (1 - clamp(k * b.w, -0.3, 0.3)); if (b.end === null && b.s >= ROUND) b.end = b.t; return b;
}
/** The other teams push by themselves: skill from the day, fade over the round. */
export function drive(b, dt, form, team, others) { const want = 3.95 * form * (b.s < ROUND * 0.5 ? team[2] : team[3]) * (1 - Math.min(0.32, Math.abs(curve(b.s + 4)) * 2.4)), free = !others.some(o => o !== b && o.s > b.s && o.s - b.s < 2.2 && Math.abs(o.w - b.w) < WIDTH); if (b.v < want && free && b.wait <= 0 && Math.abs(mark(b)) < 0.5) push(b); if (b.v < 0.8 && free) push(b); let lane = b.lane - Math.sign(curve(b.s + 6)) * Math.min(1, Math.abs(curve(b.s + 6)) * 9) * 0.6; if (!free) lane = b.w > 0 ? b.w - 1.6 : b.w + 1.6; step(b, dt, clamp((lane - b.w) * 1.4 - curve(b.s) * b.v * b.v * 0.33, -1, 1)); if (!free) b.v = Math.min(b.v, 2.6); return b; }
/** Two bales side by side: they bounce off each other. → true when it was the player's */
export function touch(a, b) { const ds = a.s - b.s, dw = a.w - b.w; if (Math.abs(ds) > 1.45 || Math.abs(dw) > WIDTH) return false; const p = (WIDTH - Math.abs(dw)) / 2 + 0.03, g = dw >= 0 ? 1 : -1; if (Math.abs(ds) < 1.1) { a.w = clamp(a.w + p * g, -HALF, HALF); b.w = clamp(b.w - p * g, -HALF, HALF); a.v *= 0.985; b.v *= 0.985; } else { const [f, r] = ds > 0 ? [a, b] : [b, a]; if (r.v > f.v) { const v = (r.v + f.v) / 2; r.v = v * 0.92; f.v = v; } } return !a.hit; }
export const clockOf = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${Math.floor(t * 10 % 10)}`;
/** Filled by live.js while the district is awake, read by the people of stories.js: your best time and how often you have won. */
export const LOG = { best: null, n: 0, win: 0 };
