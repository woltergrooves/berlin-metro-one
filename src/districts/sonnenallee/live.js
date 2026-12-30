// Berlin Life — sonnenallee/live: what is awake when you are here: the plates you can read. The two trees right in front of number 42 are taken away, so that its onion domes can be seen.
import { clearTrees } from '../calm.js';
import { plates } from './marks.js';
let slow = 0;
export const create = ctx => ({ update(dt, eye, x, z) { if ((slow -= dt) > 0 || Math.hypot(x - 1493, z - 3798) > 260) return; slow = 2; clearTrees(ctx.city.stream, 1493, 3797, 14, (a, b) => Math.hypot(a - 1493, b - 3797) < 12); }, at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates` });
