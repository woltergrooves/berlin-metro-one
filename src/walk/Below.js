// Berlin Life — walk/Below: while you are still below ground: the street above gets ready, the map knows where you are, and a train that comes to daylight goes on in the city.
import { Timetable as TT } from '../state/Timetable.js';
import { H } from '../city/CityHeights.js';
import { you, status } from './Player.js';
import { game, city, build } from './City.js';
import { arrive } from './Arrive.js';
import { target, mine, job, aimAt } from './Way.js';
import { map, makeMap } from './OnMap.js';
import { life2 } from './World.js';
import { fade } from './Screen.js';

let seen = '', since = 0, warm = null;
export function ahead(p) {
  const t = performance.now(); if (t - (ahead.t || 0) < 60 || you.inside) return; ahead.t = t; const riding2 = p.__lineTrain || p.activeTrain || p.__u8Active, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, ref = riding2 ? null : p.__line ? [p.__line, p.__lineStation] : i !== null ? ['U8', i] : p.currentStation ? ['U2', game.stations.indexOf(p.currentStation)] : null, k = ref ? ref.join() : ''; if (k !== seen) { seen = k; since = t; warm = null; return; }
  if (!k || t - since < 2500 || warm === 'done') return; const c = build(); c.root.visible = false; you.idleSince = t; if (!c.stations.places.length) return; if (!warm) { const pl = c.stations.find(ref[0], ref[1], ''), e = pl && c.stations.arrival(pl, ref[0]); if (!e) { warm = 'done'; return; } warm = [e.x, e.z]; status.warm = (status.warm || 0) + 1; }
  c.stream.update(...warm); c.stream.finish(2); if (!c.stream.loaded(...warm, 90)) return; if (!c.compiled) { c.compiled = true; game.renderer.compileAsync?.(c.root, game.camera, game.scene)?.catch?.(() => {}); } if (!c.stream.queue.length && !c.stream.jobs.size) warm = 'done';
}
export let under = null;
export function below(p) {
  const t = performance.now(); if (t - (below.t || 0) < 60) { if (under && city) map?.tick(t); return; } below.t = t; const w = !globalThis.BerlinSpeedTest?.on && globalThis.BerlinRealService?.where(), D = document.documentElement; if (!w) { D.classList.remove('bl-metro'); under = null; return; }
  under = w; if (!city) { if (t - (below.at ||= t) < 1800) return; build(); city.root.visible = false; } you.idleSince = t; if (!city.stations.places.length || !city.rail.lines) return; makeMap(); if (!target && (mine || job)) aimAt(); D.classList.add('bl-metro'); map.tick(t); void p;
}
/** Daylight ahead: the city there gets ready while you are still in the tunnel. */
export function near3(w) { const c = build(); if (game.player.__walk3d || !c.stations.places.length) return; c.root.visible = false; you.idleSince = performance.now(); c.stream.update(w.x, w.z); H.update(w.x, w.z); c.stream.finish(2); }
/** The train you are in comes to daylight: the ride goes on in the city, in the same train. */
export async function surface(id, x, z) {
  if (surface.busy || life2?.talk || !city?.rail.lines || !city.stream.loaded(x, z, 90)) return false; { const { l, P, t } = TT.trip(id); if (TT.at(l, TT.where(l, P, t)[0])[2] < 0) return false; }   // by the timetable it is still in the tunnel: up there you would stand without a train
  surface.busy = true;
  try { fade(true, ''); await new Promise(r => setTimeout(r, 90)); if (game.player.__walk3d) return false; const { l } = TT.trip(id); TT.run(true); you.ctx = { name: 'Berlin', line: l.ref, returnKind: 'u8', index: 18 }; const go = arrive(x, z, true); city.rail.lastNear = 0; city.rail.start({ id, l }); you.riding = { yaw: null }; status.rides++; await go; document.documentElement.classList.remove('bl-metro'); under = null; return true; } catch (e) { console.error('[City] daylight', e); return false; } finally { setTimeout(() => fade(false), 60); setTimeout(() => { surface.busy = false; }, 1500); }
}
