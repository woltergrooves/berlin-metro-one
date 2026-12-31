// Berlin Life — danziger/live: what is awake when you are here: the plates you can read, and the walls of number 67, which the survey does not know yet: you bump into them like into any other house.
import { plates } from './marks.js';
const HOUSE = [[1052.4, -2224.7], [1070.5, -2219.6], [1074.2, -2232.7], [1056.1, -2237.8]];
export const create = ctx => {
  const S = ctx.city?.stream, seen = new Set();
  return { update() { for (let i = 0; S?.tileAt && S.block && i < 4; i++) { const a = HOUSE[i], b = HOUSE[(i + 1) % 4], q = S.tileAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (!q?.done || seen.has(q)) continue; seen.add(q); HOUSE.forEach((p, k) => { const r = HOUSE[(k + 1) % 4]; S.block(p[0], p[1], r[0], r[1]); }); } }, at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates` };
};
