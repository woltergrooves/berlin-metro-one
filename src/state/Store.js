// Berlin Life — Game State 2.0: opslag van de centrale state in 'berlin-state-v2'.
// Eén object met secties (wallet, clock …). Elke module werkt alleen zijn eigen sectie bij.
import { STATE_KEY, safeParse } from './SaveFormat.js';
import { owner } from './Owner.js';

let cache = null, wrote = 0;
function load() {
  if (cache) return cache;
  let raw = null;
  try { raw = localStorage.getItem(STATE_KEY); } catch {}
  const v = safeParse(raw);
  cache = v && typeof v === 'object' ? v : {}; wrote = cache.updatedAt || 0;
  return cache;
}

/** Forget what was read. SaveSlotBootV1 calls this after the choice: some modules read the store before it, and then the game played last would be written into the chosen save. */
export function reloadStore() { cache = null; }

let told = 0;
/** Saving did not work (storage full or switched off): say so on the screen, at most once in five minutes. */
export function saveFailed(key, e) {
  console.warn('[Berlin Life] Saving failed', key, e?.name || e);
  const ui = globalThis.__berlinMetroGame?.ui; if (!ui?.notify || told && Date.now() - told < 3e5) return;
  told = Date.now(); ui.notify('⚠️ This device has no room left: the game cannot be saved. Delete an old save or free some space');
}

/** When this save was last written before it was opened (City.js: how long were you away?). */
export const lastWrite = () => { load(); return wrote; };
/** Every section has an owner (Owner.js). Without one it is not read and not written. */
const known = name => { if (owner(name)) return true; console.error(`[Berlin Life] section "${name}" has no owner: add it to src/state/Owner.js`); return false; };

/** Lees een sectie (of null). */
export function readSection(name) { return known(name) ? load()[name] ?? null : null; }

/** Schrijf een sectie en sla het geheel op. later = true: only put it there, the next write saves it (Money.js: line and balance in one go). */
export function writeSection(name, value, later) {
  if (!known(name)) return;
  const s = load();
  s.schema = 2;
  s[name] = value;
  if (later) return;
  s.updatedAt = Date.now();
  try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) { saveFailed(STATE_KEY, e); }
}
