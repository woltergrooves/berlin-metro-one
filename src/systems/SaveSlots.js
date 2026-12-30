import { Tick } from '../state/Tick.js';
// Savegame-keuze bij het opstarten. Sinds Game State 2.0 stap 2 bewaart elk slot een volledige save
// in één formaat (zie src/state/SaveFormat.js). Kiezen doe je in het hoofdmenu (ui/TitleScreen.js).
import {
  REGISTRY_KEY, BACKUP_KEY, FORMAT, LEGACY_CANONICAL_KEYS, CANONICAL_KEYS, slotKeys,
  safeParse, emptyRegistry, migrateRegistry, migrateSlot, capture, describe, exportSlot, nextLife,
} from '../state/SaveFormat.js';
import { reloadStore } from '../state/Store.js';
import { clock } from '../state/Clock.js';
import { city } from '../state/City.js';
import { Title } from '../ui/TitleScreen.js';

const VERSION = 'Save Slots v2.0 (format 2)';
const getItem = k => { try { return localStorage.getItem(k); } catch { return null; } };
const setItem = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { console.warn('[Berlin Life] Saving failed', k, e?.name || e); return false; } };
const removeItem = k => { try { localStorage.removeItem(k); } catch {} };

function loadRegistry() {
  const raw = getItem(REGISTRY_KEY);
  const r = safeParse(raw, null);
  if (!r || r.schema !== 1) return emptyRegistry();
  const { registry, changed } = migrateRegistry(r, getItem);
  if (changed) {
    // Eénmalige reservekopie van het register zoals het was vóór formaat 2.
    if (raw && getItem(BACKUP_KEY) == null) setItem(BACKUP_KEY, raw);
    writeRegistry(registry);
    console.info('[Berlin Life] Saves converted to format', FORMAT, '·', Object.keys(registry.slots).join(', ') || 'no slots');
  }
  return registry;
}
function writeRegistry(r) { return setItem(REGISTRY_KEY, JSON.stringify(r)); }
function clearCanonical() { for (const key of CANONICAL_KEYS) removeItem(key); }
function restore(id, data) { clearCanonical(); for (const [k, v] of Object.entries(data || {})) setItem(k, v); }

const registry = loadRegistry();

// Oude saves van vóór de slots: bewaar ze één keer als testsave (ongewijzigd gedrag).
const legacy = {};
for (const k of LEGACY_CANONICAL_KEYS) { const v = getItem(k); if (v != null) legacy[k] = v; }
if (!registry.slots.test && Object.keys(legacy).length) {
  registry.slots.test = migrateSlot({ id: 'test', label: 'Kept test save', createdAt: Date.now(), updatedAt: Date.now(), data: legacy }, 'test', getItem).slot;
  writeRegistry(registry);
}

function syncActive() {
  const id = registry.active, slot = id && registry.slots[id];
  if (!slot) return;
  const data = capture(id, getItem), was = slot.data || {}, keys = Object.keys(data);
  if (slot.format === FORMAT && keys.length === Object.keys(was).length && keys.every(k => data[k] === was[k])) return;   // nothing new: no need to write every save again
  slot.data = data;
  slot.format = FORMAT;
  slot.updatedAt = slot.savedAt = Date.now();
  writeRegistry(registry);
}

const api = {
  version: VERSION,
  format: FORMAT,
  active: null,
  registry,
  /** Overzicht van alle saves. */
  list: () => Object.entries(registry.slots).map(([id, s]) => ({ id, label: s.label, active: id === registry.active, savedAt: s.savedAt || s.updatedAt, ...describe(s) })),
  /** Sla de actieve save nu meteen op. */
  saveNow: () => { syncActive(); return true; },
  /** Volledige save van een slot als object (voor export of controle). */
  exportSlot: (id = registry.active) => (registry.slots[id] ? exportSlot(registry.slots[id], id) : null),
};

const id = await Title.choose({ saves: api.list(), last: registry.active });
if (id === 'new') {
  // Een nieuwe normale save begint echt leeg: ook de economie en ontdekkingen van de vorige normale save (sleutels met '@main') gaan weg.
  clearCanonical();
  for (const k of slotKeys('main')) removeItem(k);
  registry.slots.main = { id: 'main', label: 'Normal save', format: FORMAT, createdAt: Date.now(), updatedAt: Date.now(), savedAt: Date.now(), data: {} };
  writeRegistry(registry);
} else {
  // Somebody got on the train (life/Lives.js): the same save goes on with the next one. One copy of the old life stays, when there is room for it.
  const slot = registry.slots[id], old = slot.data, next = nextLife(old);
  if (next) { for (const k of slotKeys(id)) removeItem(k); slot.data = next; slot.updatedAt = slot.savedAt = Date.now(); if (writeRegistry(registry)) { const k = `berlin-save-before-life@${id}`; removeItem(k); setItem(k, JSON.stringify({ at: Date.now(), slot: id, data: old })); if (setItem('berlin-room', 'x'.repeat(3e5))) removeItem('berlin-room'); else removeItem(k); } }
  restore(id, slot.data);
}
registry.active = id === 'new' ? 'main' : id; writeRegistry(registry);
reloadStore(); clock.reload(); city.reload(); clock.hold = true;
api.active = registry.active; window.BerlinSaveSlots = api;

Tick.every('saves.sync-active',1500,syncActive);
addEventListener('pagehide',syncActive);
addEventListener('beforeunload',syncActive);
document.addEventListener('visibilitychange',()=>{if(document.hidden)syncActive();});
console.info('[Berlin Life] '+VERSION+' loaded · active slot '+registry.active);
