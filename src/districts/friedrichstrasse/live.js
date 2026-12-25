// Berlin Life — friedrichstrasse/live: what is awake when you are here: the plates you can read.
import { plates } from './marks.js';
export function create(ctx) { return { update() {}, at(x, z) { for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return { text: `Read: ${p.title}`, fn: () => ctx.title().show(p.title, p.text, 13000) }; return null; }, sleep() {}, status: () => `${plates.length} plates` }; }
