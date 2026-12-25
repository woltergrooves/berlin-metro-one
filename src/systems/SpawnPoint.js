// Berlin Life — SpawnPoint (23 Dec 2026): the only place that decides where you start.
//   New save                → in front of the Hauptbahnhof with a suitcase. After Start you make your character and choose: the first weeks, or your own flat straight away (ui/Creator.js, life/First.js).
//   Continue                → where you slept last (roadmap 13h, 25 Dec 2026): in front of your own door, of the hotel, or next to the car you slept in, wherever that stands now.
//   That bed is gone        → your own front door.
//   No bed yet, in prison, or set down somewhere by the Zufallstaxi → where this save stopped (goesOn in SaveFormat.js): the same platform, or the same spot in the street.
//   City will not load      → the platform of the U2 at Rosa-Luxemburg-Platz; the saved place is kept for the next time.
// Section 'location' of the save: { place: 'street', x, z, yaw, name } or { place: 'platform', line, id, name }. Until 23 Dec: { line, station }, still read.
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { readSection, writeSection } from '../state/Store.js';
import { People } from '../people/People.js';
import { Props } from '../state/Props.js';
import { cars } from '../state/Cars.js';
import { homes } from '../state/Homes.js';
import { goesOn } from '../state/SaveFormat.js';
import { sleep as rest } from '../state/Sleep.js';
import { ADDR } from '../data/homes.js';
import { StationModels } from '../metro/StationModels.js';
import { U8_STOPS, U8_ALEX_INDEX, stopX } from '../data/u8.js';

const HOME = 'Rosa-Luxemburg-Platz', sleep = ms => new Promise(r => setTimeout(r, ms)), W = () => globalThis.BerlinWalk3D, L = id => globalThis.BerlinLines?.[id];
const status = { started: false, at: null, error: null }; let game = null, last = '', skip = '';
async function until(fn, ms, what) { const t = performance.now(); for (;;) { const v = fn(); if (v) return v; if (performance.now() - t > ms) throw new Error(what + ' did not load'); await sleep(80); } }

/** Where you are now, in the words of the save. null = nowhere that counts (flying). */
export function here() {
  const p = game?.player, w = W(); if (!p) return null;
  const up = p.__walk3d && w?.standing?.(); if (up) { const s = up.line === 'U2' ? game.stations[up.i] : L(up.line)?.stations[up.i]; if (s) return { place: 'platform', line: up.line, id: s.id, name: up.n }; }
  if (p.__walk3d) { const at = w?.at(); if (!at || w.flying()) return null; return { place: 'street', x: Math.round(at[0] * 10) / 10, z: Math.round(at[1] * 10) / 10, yaw: Math.round(p.yaw * 100) / 100, name: w.status().name }; }
  const on = (line, s) => (s ? { place: 'platform', line, id: s.id, name: s.name } : null);
  if (p.__line) return on(p.__line, L(p.__line)?.stations[p.__lineStation]);
  const u8 = p.__u8Active ? game.metro.trainU8?.currentStationIndex : p.__u8FullStation; if (Number.isInteger(u8)) return on('U8', U8_STOPS[u8]); if (p.__u8Area) return on('U8', U8_STOPS[U8_ALEX_INDEX]);
  return on('U2', p.activeTrain ? game.stations[p.activeTrain.currentStationIndex] : p.currentStation);
}
function keep() { if (!status.started) return; const at = here(); if (!at) return; const k = JSON.stringify(at); if (k === last || k === skip) return; last = k; skip = ''; writeSection('location', at); }

async function platform(line, id) {
  const list = line === 'U2' ? game.stations : line === 'U8' ? U8_STOPS : (await until(() => L(line)?.enter && L(line), 40000, line)).stations, i = list.findIndex(s => s.id === id && !s.shared); if (i < 0) throw new Error(`no station ${line} ${id}`);
  await W().platform(line, line === 'U8' ? list[i].id : i, list[i].name); if (line === 'U8' && i !== U8_ALEX_INDEX) game.player.position.x = stopX(i) + 8;   // not with your nose against the ticket machine
  return { text: `${list[i].name} · ${line}` };
}
const door = (x, z, yaw, name) => ({ place: 'street', x: x + Math.sin(yaw) * 1.8, z: z + Math.cos(yaw) * 1.8, yaw: Math.atan2(-Math.sin(yaw), -Math.cos(yaw)), name }), flat = id => door(...ADDR[id].door, `Home · ${ADDR[id].street}`);
/** Where you begin: { place: 'street', … }, 'home' = the front door at Rosa-Luxemburg-Platz, or the saved place. */
export function start(loc = readSection('location')) {
  const st = { jail: readSection('jail'), lost: readSection('lost'), story: readSection('story'), sleep: readSection('sleep'), clock: readSection('clock') }; if (goesOn(st)) return loc; homes.reload(); cars.reload(); rest.reload(); const b = rest.bed, pb = readSection('districts')?.prenzlauerberg;
  if (b?.k === 'car') { const c = cars.get(b.id); if (c?.in && ADDR[c.in]) return flat(c.in); if (c) return { place: 'street', x: c.x, z: c.z, yaw: b.yaw || 0, name: `Your ${cars.name(c)}` }; }
  if (b?.k === 'hotel' || b?.k === 'home' && (b.id === 'rosa' ? !homes.sub && !pb?.sub : b.id === 'pb' ? !!pb?.flat : homes.get(b.id) && !homes.get(b.id).let)) return door(b.x, b.z, b.yaw, b.name);
  return homes.main ? flat(homes.main.id) : 'home';
}
async function put(loc) {
  await until(() => W()?.status().installed, 60000, 'The city');
  W().mine()?.reload();
  if (loc === 'home') { await W().home(); return { text: `Home · ${HOME}` }; }
  if (loc?.place === 'street') { await W().spawn(loc.x, loc.z, loc.yaw); return { text: loc.name || 'Berlin' }; }
  if (loc?.line) return platform(loc.line, loc.id ?? loc.station);
  if (clock.dayNumber > 1 || clock.totalMinutes > 60) { await W().home(); return { text: `Home · ${HOME}` }; }   // an older save without a place: the suitcase and the sixty euros are not for you
  await W().first(); return { text: 'Berlin Hauptbahnhof' };
}
/** Smooth enough to begin: ten quick pictures in a row, and the station has its model. Never waits longer than ms. */
async function calm(ms) { const t0 = performance.now(); let n = 0, t = t0; while (n < 10 && performance.now() - t0 < ms) { await new Promise(requestAnimationFrame); const q = performance.now(), b = !game.player.__walk3d && StationModels.check(); n = q - t < 90 && !(b && (b.queued || b.loading)) ? n + 1 : 0; t = q; } }

export async function begin(ui) {
  game = await until(() => globalThis.__berlinMetroGame?.player && globalThis.__berlinMetroGame, 60000, 'The game'); const loc = start(); let note = '';
  const jobs = [['Berliners', People.preload()], ['Stations', Props.load('station')], ['Streets', Props.load('street')], ['Cars', Props.load('cars')], ['Shops', Props.load('shop')]]; let n = 0; ui.set(56, 'People, trains and cars'); for (const [name, p] of jobs) void Promise.resolve(p).catch(() => {}).then(() => { n++; ui.set(56 + n * 4, name); });
  await Promise.race([Promise.allSettled(jobs.map(j => j[1])), sleep(90000)]);
  ui.set(78, loc ? `Back to ${loc === 'home' ? 'your front door' : loc.name || 'where you were'}` : 'Berlin Hauptbahnhof');
  let at; try { at = await Promise.race([put(loc), sleep(120000).then(() => { throw new Error('too slow'); })]); } catch (e) {
    status.error = String(e); console.error('[Berlin Life] spawn', e); const s = game.stations.find(q => q.name === HOME); at = await platform('U2', s.id); skip = JSON.stringify(here()); note = 'The place where you slept could not be loaded. You start on the platform at home; your save is kept.';
  }
  ui.set(92, 'Last details'); await calm(12000); status.at = at.text;
  await ui.ready(at.text, note); clock.hold = false; status.started = true; last = loc && !skip ? JSON.stringify(here()) : '';
  Tick.every('spawn.keep', 2500, keep); addEventListener('pagehide', keep); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
}
(globalThis.BerlinDev ??= {}).Spawn = { status: () => ({ ...status }), here, start };
