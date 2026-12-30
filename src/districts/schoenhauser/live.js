// Berlin Life — schoenhauser/live: what is awake when you are here: the plates you can read, and the walls of number 9 (the survey does not know that house).
import { plates } from './marks.js';
import { STRIPED } from './extras.js';
export const create = ctx => {
  let t = 0, tile = null; const S = ctx.city.stream, [X, Z] = STRIPED[0];
  return {
    update(dt) { if ((t -= dt) > 0) return; t = 1; if (!S.loaded(X, Z, 60)) { tile = null; return; } const now = S.tileAt?.(X, Z) ?? 1; if (tile === now) return; tile = now; for (let i = 0; i < 4; i++) S.block(...STRIPED[i], ...STRIPED[(i + 1) % 4]); },
    at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates`,
  };
};
