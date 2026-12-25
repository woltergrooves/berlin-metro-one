// Berlin Life — friedrichstrasse/live: what is awake when you are here: the plates you can read, and the walls of the block that the survey does not know (you cannot walk through it).
import { plates } from './marks.js';
import { BLOCK } from './plan.js';
export function create(ctx) {
  const S = ctx.city?.stream, held = new Map(), walls = BLOCK.map((a, i) => [...a, ...BLOCK[(i + 1) % BLOCK.length]]); let next = 0;
  return { update(dt, eye, x, z) { if ((next -= dt) > 0 || Math.hypot(x + 1360, z + 670) > 260) return; next = 1; for (const q of walls) { const t = S?.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } }, at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates` };
}
