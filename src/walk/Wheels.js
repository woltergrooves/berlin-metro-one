// Berlin Life — walk/Wheels: a bike, a scooter or a car: take it, get on, park it.
import { TARIFF } from '../city/CityDrive.js';
import { game, city, local, setPos } from './City.js';
import { drive, law, night2 } from './World.js';
import { showBar, fade } from './Screen.js';

/** A car that is not yours. Whoever sees it calls the police; a driver who has to get out always does. */
export function take(o) { const theft = o.kind === 'car' && !o.q.mine, [x, z] = local(), w = theft && law.witness(x, z); mount(o); if (!theft || !drive.kind) return; drive.hot = true; drive.seen = !!w; drive.since = performance.now(); if (w) law.report('steal', x, z, { by: w }); else { game.ui?.notify?.('Nobody saw you take it'); night2.garage?.hint(); } }
/** The car stays with somebody else; you stand next to it. */
export function give(x, z) { fade(true, ''); setTimeout(() => { drive.drop(); game.player.__speed = city.life.speed = 0; resetCam(); setPos(...city.stream.freeNear(x, z, false)); showBar(true); setTimeout(() => fade(false), 200); }, 90); }
/** Off you go on it or in it. */
export function mount(o) { if ((globalThis.BerlinStreet?.balance?.() ?? 0) < TARIFF[o.kind].start) return game.ui?.notify?.('Not enough money to unlock it'); drive.start(o); game.player.pitch = o.kind === 'car' ? 0 : -0.1; if (o.kind === 'bike') game.player.yaw = o.q[3] - Math.PI / 2; if (o.kind !== 'car') setPos(...city.stream.free(o.q[0], o.q[2]) ? [o.q[0], o.q[2]] : local()); showBar(true); game.ui?.notify?.(o.say ? o.say : o.kind === 'bike' ? 'Stick up: pedal · down: brake · sideways: steer' : o.kind === 'car' ? 'Stick up: drive · down: brake and reverse · sideways: steer · View: into the driver\'s seat' : 'Stick up: go · down: brake · sideways: steer'); }
const SHARED = { where: 'Sharing', src: 'sharing' };
export function park() { if (!drive.kind) return; const c = drive.cost(), k = TARIFF[drive.kind].name, m = drive.metres, [x, z] = local(), at = drive.stop(x, z, game.player.yaw); game.player.__speed = city.life.speed = 0; resetCam(); setPos(...at); if (c && !(globalThis.BerlinStreet?.charge?.(c, `the ${k}`, SHARED))) { const b = globalThis.BerlinStreet?.balance?.() || 0; globalThis.BerlinStreet?.charge?.(b, `the ${k}`, SHARED); } game.ui?.notify?.(`Parked · ${(m / 1000).toFixed(1)} km${c ? ` · €${(c / 100).toFixed(2)}` : ''}`); showBar(true); }
export function resetCam() { const c = game.camera; c.rotation.z = 0; c.fov = 68; drive.f = undefined; c.updateProjectionMatrix(); }
