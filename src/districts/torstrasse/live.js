// Berlin Life — torstrasse/live: what is awake when you are here: the plates you can read, and the fence of the building site at 224 to 228 (a wall you bump into).
import { plates } from './marks.js';
const FENCE = [[-1320.2, -905.7, -1337.5, -899.4], [-1337.5, -899.4, -1356, -894.4]];
export function create(ctx) {
  const S = ctx.city.stream, held = new Map();
  return {
    update(dt, eye, x, z) { void dt; void eye; if (Math.hypot(x + 1338, z + 900) > 170) return; for (const q of FENCE) { const t = S.tileAt?.(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } },
    at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates`,
  };
}
