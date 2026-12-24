// Berlin Life — walk/Flight: flying over the city (GOD menu, key F, the map), and the first time you ever come up.
import { NAV } from '../city/CityStream.js';
import { CityFly } from '../city/CityFly.js';
import { you } from './Player.js';
import { game, city, build, local, setPos } from './City.js';
import { origin } from './Arrive.js';
import { camera } from './Feet.js';
import { title } from './Frame.js';
import { drive } from './World.js';
import { action, showBar } from './Screen.js';

export let fly = null;
export function endFly() { fly.stop(); game.player.__flyH = 0; game.player.__speed = 0; camera(true); }
export async function flyOn(h = 40) {
  if (fly?.on) return land(); const p = game.player; if (you.riding || you.inside || you.auto || drive?.kind || you.perch) { game.ui?.notify?.('Get out first, then fly'); return false; }
  if (!p.__walk3d) { const o = origin(); if (!o?.under) { game.ui?.notify?.('Get off the train first, then fly'); return false; } build(); await city.stations.ready; const q = city.stations.places.find(k => k.l.some(l => l[0] === o.under[0] && l[1] === o.under[1])); await globalThis.BerlinWalk3D.teleport(...(q ? [q.x, q.z] : [81, -300])); }
  fly ||= new CityFly(city); fly.start(h); fly.done = () => { if (fly.on) land(); }; const c = game.camera; c.near = 0.3; c.far = 16000; c.updateProjectionMatrix(); showBar(true); game.ui?.notify?.('🪂 Flying · stick: go where you look · higher = faster'); return true;
}
/** The flight by itself to a point (map: "Fly there"). */
export async function flyTo(x, z, name) { if (drive?.kind) return game.ui?.notify?.('Park first, then fly'); if (!fly?.on && !(await flyOn(0))) return; fly.glide(x, z, local()); game.ui?.notify?.(`🪂 ${name || 'On the way'} · push the stick to take over`); }
export function skipFlight() { const a = fly.auto; if (!a) return; fly.auto = null; const { x, z } = a; endFly(); globalThis.BerlinWalk3D.teleport(x, z); }
/** The first time you ever come up the stairs: down from the sky, over the roofs, to the exit where you belong. */
export function firstLook(q, yaw) {
  try { if (localStorage.getItem('berlin-first-look')) return false; localStorage.setItem('berlin-first-look', '1'); } catch { return false; } if (globalThis.BerlinSpeedTest?.on || city.stream.low) return false;
  fly ||= new CityFly(city); fly.start(0); const c = game.camera; c.near = 0.3; c.far = 16000; c.updateProjectionMatrix(); const s = Math.sin(yaw), k = Math.cos(yaw); fly.done = () => { if (fly.on) { endFly(); setPos(...q); game.player.yaw = yaw; game.player.pitch = 0; action('', null); showBar(true); } }; fly.glide(q[0], q[1], local(), { x: q[0] + s * 620, z: q[1] + k * 620, h: 330 }); game.player.yaw = yaw; game.player.pitch = -0.35; setPos(q[0] + s * 620, q[1] + k * 620); title().show('Berlin', 'You are down there somewhere.', 6500); return true;
}
export function land() { const [x, z] = local(); if (!city.stream.loaded(x, z, 20)) { game.ui?.notify?.('Wait a moment, the street below is loading'); return false; } endFly(); const q = city.stream.freeNear(x, z); if (city.stream.nav(...q) === NAV.water || city.stream.nav(...q) < 0) { fly.start(Math.max(6, fly.h)); game.ui?.notify?.('No ground to stand on here'); return false; } setPos(...q); game.player.pitch = 0; action('', null); showBar(true); return true; }
