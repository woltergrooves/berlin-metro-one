// Berlin Life — Game State 2.0, stap 4: één klok (roadmap fase 1)
//
// Er was eerst geen gedeelde tijd:
//   - de zichtbare klok + dag/nacht (fase 12): 1 spelminuut per seconde,
//     begon altijd om 08:15 en werd niet opgeslagen;
//   - de Berlin Life-klok (`BerlinLife.state.clock`): weekdag + minuut, 0,4 spelminuut per seconde,
//     wél opgeslagen; bepaalt openingstijden en weekdagen van activiteiten;
//   - de woningdag (`metro-economy-v2`.home.day): telt bij middernacht van de zichtbare klok en bij slapen.
//
// Nu is er één klok. Gekozen (26 oktober 2026): de Berlin Life-klok is leidend, een nieuwe save
// begint 's ochtends (08:15). Pace since 28 Dec 2026: a game minute takes six seconds, a day 2 hours and 24 minutes.
//
// Two things do not want to become slower with the day: what is in your blood (body) and how much there is to do (STRETCH: Limit.js, RegieRules.js).
//
//   dayNumber   speldag 1, 2, 3 … (= "Dag N" in het save-scherm en de woning)
//   minute      0–1439 binnen de dag
//   weekday     0 = maandag … 6 = zondag
//   livedDay    a new day AND 480 seconds (eight minutes) really played since the last one: story, the house, everything "per day". Sleeping a hundred nights in a row is one lived day
//   body        minutes for what is in your blood (High.js): goes on half a minute a second, however long a day takes, and with every jump of the clock
//   played      seconds really played (older text calls them minutes; the pace of the day does not change them). Only tick() counts: sleeping, waiting and jobs that move the clock do not (Limit.js, the own Späti)
//
// core/Game.js laat hem lopen (elk beeld); de oude plekken lezen en schrijven via deze klok.
import { readSection, writeSection } from './Store.js';
import { safeParse } from './SaveFormat.js';

export const MINUTES_PER_SECOND = 1 / 6;   // a day takes 144 real minutes (28 Dec 2026; before that 48, and 24 until 25 Dec)
export const STRETCH = 2880;   // played seconds after which work and visitors begin again, also when it is still the same day
const BODY = 0.5;   // minutes a second
export const NEW_GAME_MINUTE = 8 * 60 + 15;
const LIVED = 480, SAVE_MS = 10000;   // played seconds that make a day count; the whole save is written at most this often while time just passes
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const getItem = k => { try { return localStorage.getItem(k); } catch { return null; } };
const mod = (v, m) => ((v % m) + m) % m;

/** [number of lived days, day and played minutes when the last one began]. An older save has lived all its days. */
const livedOf = (q, day, played) => (Array.isArray(q) && q.length === 3 && q.every(v => num(v) !== null) ? [...q] : [day, day, played]);

function initial() {
  const own = readSection('clock');
  if (own && num(own.dayNumber) !== null && num(own.minute) !== null) {
    const dayNumber = Math.max(1, Math.floor(own.dayNumber)), played = Math.max(0, num(own.played) ?? 0);
    return { dayNumber, minute: mod(own.minute, 1440), totalMinutes: num(own.totalMinutes) ?? 0, played, extra: Math.max(0, num(own.extra) ?? 0), lived: livedOf(own.lived, dayNumber, played), weekdayOffset: mod(Math.floor(num(own.weekdayOffset) ?? 0), 7), source: 'save' };
  }
  // Bestaande save van vóór stap 4: Berlin Life-klok (weekdag + minuut) en woningdag samenvoegen.
  const life = safeParse(getItem('berlinLifeCoreV1'))?.clock;
  const homeDay = num(safeParse(getItem('metro-economy-v2'))?.home?.day);
  if (life || homeDay !== null) {
    const dayNumber = Math.max(1, Math.floor(homeDay ?? 1));
    const weekday = num(life?.day) !== null ? mod(Math.floor(life.day), 7) : mod(dayNumber - 1, 7);
    return { dayNumber, minute: num(life?.minute) !== null ? mod(life.minute, 1440) : NEW_GAME_MINUTE, totalMinutes: num(life?.totalMinutes) ?? 0, played: 0, extra: 0, lived: livedOf(null, dayNumber, 0), weekdayOffset: mod(weekday - (dayNumber - 1), 7), source: 'migratie' };
  }
  return { dayNumber: 1, minute: NEW_GAME_MINUTE, totalMinutes: 0, played: 0, extra: 0, lived: [1, 1, 0], weekdayOffset: 0, source: 'nieuw' };
}

const t = initial();
const source = t.source;
delete t.source;
const listeners = new Set();
let liveTill = 0, lastSaved = 0, dirty = false, lastHour = Math.floor(t.minute / 60), lastDay = t.dayNumber;

function save() {
  dirty = false;
  lastSaved = Date.now();
  writeSection('clock', { dayNumber: t.dayNumber, minute: Math.round(t.minute * 100) / 100, totalMinutes: Math.round(t.totalMinutes), played: Math.round(t.played * 100) / 100, extra: Math.round(t.extra * 100) / 100, lived: t.lived, weekdayOffset: t.weekdayOffset });
}
function changed(force = false) {
  dirty = true;
  if (t.dayNumber !== t.lived[1] && t.played - t.lived[2] >= LIVED) { t.lived = [t.lived[0] + 1, t.dayNumber, Math.round(t.played * 100) / 100]; force = true; }
  const hour = Math.floor(t.minute / 60);
  const dayChanged = t.dayNumber !== lastDay;
  if (force || dayChanged || hour !== lastHour || Date.now() - lastSaved > SAVE_MS) save();
  if (dayChanged || hour !== lastHour || force) {
    lastHour = hour; lastDay = t.dayNumber;
    for (const fn of listeners) { try { fn(clock); } catch (e) { console.error('[Berlin Life] clock listener', e); } }
  }
}
addEventListener('pagehide', () => dirty && save());
document.addEventListener('visibilitychange', () => { if (document.hidden && dirty) save(); });

/** Laat de tijd verder lopen (minuten, mag over middernacht). */
function advance(minutes) {
  if (!(minutes > 0)) return;
  t.minute += minutes;
  t.totalMinutes += minutes;
  while (t.minute >= 1440) { t.minute -= 1440; t.dayNumber += 1; }
  changed();
}

export const clock = {
  get dayNumber() { return t.dayNumber; },
  /** The day of the city you are in: alone your own day number, together that of the host. For everything that lies, stands or is said in the city; dayNumber is only for what is yours. */
  get cityDay() { return clock.host ?? t.dayNumber; },
  /** null, or the day number of the friend in whose city you are (step 14). */
  host: null,
  get minute() { return t.minute; },
  get totalMinutes() { return t.totalMinutes; },
  get played() { return t.played; },
  /** Minutes on the clock of your body (see above). Only for differences, never to show. */
  get body() { return t.dayNumber * 1440 + t.minute + t.extra; },
  /** Lived days (see above). */
  get livedDay() { return t.lived[0]; },
  get weekday() { return mod(t.dayNumber - 1 + t.weekdayOffset, 7); },
  get weekdayName() { return WEEKDAYS[clock.weekday]; },
  get hhmm() { const m = Math.floor(t.minute); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },
  /** Waar de tijd bij het laden vandaan kwam: 'save', 'migratie' of 'nieuw'. */
  source,
  /** null = the usual pace (MINUTES_PER_SECOND). A number = clock seconds per real second: in the metro and on a ride the clock follows the timetable (RealService.js). */
  pace: null,
  /** 0 = the usual pace stands still, without holding anything else (the speed test). */
  speed: 1,
  /** true = time stands still (while the game loads, SpawnPoint.js). */
  hold: false,
  /** Something here moves on the minutes of the clock itself (a football match, a trotting race): for the next moment a minute lasts a second, otherwise it would run in slow motion. Call it again every frame while you are there. */
  live() { liveTill = performance.now() + 900; },
  /** true = you share the city with friends (step 14). */
  shared: false,
  /** Read the time of the save that was just chosen. */
  reload() { const n = initial(); delete n.source; Object.assign(t, n); lastHour = Math.floor(t.minute / 60); lastDay = t.dayNumber; save(); },
  /** Eén frame/tick: echte seconden → spelminuten. Alleen de spellus roept dit aan. */
  tick(realSeconds, speed = clock.speed) { if (clock.hold) return; const s = Math.min(5, Math.max(0, realSeconds)) || 0; t.played += s; const m = clock.pace !== null ? s * clock.pace / 60 : s * (performance.now() < liveTill ? 1 : MINUTES_PER_SECOND) * speed; t.extra += Math.max(0, s * BODY * speed - m); advance(m); },
  advance,
  /** A little time goes by for something you do (a coffee, a talk, a bench). The only way in for that: together the city has one clock, and then this does nothing. */
  pass(minutes) { if (!clock.shared) advance(minutes); },
  /** Zet de klok op een uur van dezelfde dag (debugmenu). */
  setHour(h) { t.minute = mod(h * 60, 1440); changed(true); },
  /** Zet de minuut binnen dezelfde dag. */
  setMinute(m) { t.minute = mod(m, 1440); changed(true); },
  /** ± minuten; vooruit kan over middernacht, achteruit blijft binnen de dag (zoals voorheen). */
  addMinutes(m) { if (m >= 0) advance(m); else { t.minute = mod(t.minute + m, 1440); changed(true); } },
  /** Sleep until the next time it is `hour` o'clock. Going to bed at 1:00 is still the night of the same day: no day is lost. */
  nextMorning(hour = 8) { const to = hour * 60; t.totalMinutes += mod(to - t.minute, 1440) || 1440; if (t.minute >= to) t.dayNumber += 1; t.minute = to; changed(true); },
  /** Zet de speldag (bijv. als oude code home.day aanpast). */
  setDay(n) { const v = Math.max(1, Math.floor(Number(n))); if (Number.isFinite(v) && v !== t.dayNumber) { t.dayNumber = v; changed(true); } },
  /** Zet de weekdag zonder de speldag te veranderen. */
  setWeekday(w) { t.weekdayOffset = mod(Math.floor(w) - (t.dayNumber - 1), 7); changed(true); },
  /** Roep fn aan bij elk nieuw uur en elke nieuwe dag. */
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  saveNow: save,
};

/** Koppelt home.day aan de speldag. */
export function bindHomeDay(home) {
  if (!home || typeof home !== 'object') return home;
  const d = Object.getOwnPropertyDescriptor(home, 'day');
  if (d?.get?.__berlinClock) return home;
  const get = () => t.dayNumber;
  get.__berlinClock = true;
  Object.defineProperty(home, 'day', { configurable: true, enumerable: true, get, set: v => clock.setDay(v) });
  return home;
}

save();
(globalThis.BerlinDev ??= {}).Clock = clock;
console.info(`[Berlin Life] Game State 2.0 step 4: one clock · day ${t.dayNumber} (${clock.weekdayName}) ${clock.hhmm} · from ${source}`);
