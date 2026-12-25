// Berlin Life — museum/index: the door to the two picture galleries. A district asks ticket(ctx, 'gg' | 'ang', door) → { text, fn } for the yellow button.
// The rooms, the works and the voices are only fetched when you stand at the door, so walking past costs nothing.
let mod = null, asked = false, tries = 0;
const load = () => { if (asked) return; asked = true; import('./tickets.js').then(m => { mod = m; }, e => { console.error('[Museum]', e); setTimeout(() => { asked = false; }, 4000 * ++tries); }); };
export function ticket(ctx, which, door) { load(); return mod ? mod.ticket(ctx, which, door) : { text: '🖼️ …', fn: () => {} }; }
