// Berlin Life — walk/Rooms: inside: a Späti, any other shop, or your flat. And gates into a yard.
import { SpaetiRoom } from '../street/SpaetiRoom.js';
import { Interior } from '../street/Interior.js';
import { NAV } from '../city/CityStream.js';
import { HomeView } from '../street/HomeView.js';
import { ROOM, you, status } from './Player.js';
import { game, city, local, setPos } from './City.js';
import { drive } from './World.js';
import { action, showBar, fade } from './Screen.js';

export let room = null, shop = null;
/** Through a gate into a yard, or back out. */
export function through(to, name) { fade(true, name); setTimeout(() => { setPos(to.x, to.z); if (city.stream.nav(to.x, to.z) === NAV.house) setPos(...city.stream.freeNear(to.x, to.z, false)); game.player.yaw = to.yaw + Math.PI; game.player.pitch = 0; setTimeout(() => fade(false), 160); }, 90); }
export let insideAt = [0, 0], roomKey = '', sight = null;   // sight: the real street in the windows of your own flat (HomeView.js)
function makeRoom(p) {
  const key = p.kind + '|' + p.name; if (room && key === roomKey) return; room?.dispose(); roomKey = key; if (p.make) { room = p.make(); return; } const S = globalThis.BerlinStreet, info = S.kind(p.kind) || {}, o = { kind: p.kind, name: p.name, info, items: info.items || [], buy: id => S.buy(p, id), act: id => S.act(p, id), pfand: () => S.pfand(), home: game.home, upgrades: game.homeUpgradesV1, say: t => game.ui?.notify?.(t) }; room = p.kind === 'spati' ? new SpaetiRoom(o) : new Interior(o);
}
export function goInside(p, door) {
  if (you.inside || !p || drive?.kind) return; shop = { p, name: p.name, x: door.x, z: door.z, yaw: door.yaw }; fade(true, p.name);
  setTimeout(() => { try { makeRoom(p); const [x, z] = local(); insideAt = [Math.round(x), Math.round(z)]; room.group.position.set(insideAt[0], ROOM.y, insideAt[1]); if (room.group.parent !== city.root) city.root.add(room.group); room.group.visible = true; if (room.sight) (sight ||= new HomeView({ city, game })).start(room); you.inside = game.player.__walkInside = true; document.documentElement.classList.add('bl-inside'); status.shops = (status.shops || 0) + 1; const e = room.entry(); setPos(e[0] + insideAt[0], e[1] + insideAt[1]); game.player.yaw = e[2]; game.player.pitch = -0.1; showBar(true); } catch (e) { status.error = String(e); console.error('[City] room', e); } finally { setTimeout(() => fade(false), 120); } }, 60);
}
/** From one room straight into the next: door = where you come out now ({ x, z, yaw }), otherwise the one you came in by. */
export function goOn(p, door = null) {
  if (!you.inside || goOn.busy) return; goOn.busy = true; fade(true, p.name); setTimeout(() => { try { room.group.visible = false; room.music?.stop?.(); sight?.stop(); shop = { ...shop, ...door, p, name: p.name }; makeRoom(p); room.group.position.set(insideAt[0], ROOM.y, insideAt[1]); city.root.add(room.group); room.group.visible = true; const e = room.entry(); setPos(e[0] + insideAt[0], e[1] + insideAt[1]); game.player.yaw = e[2]; game.player.pitch = -0.05; action('', null); } catch (e) { status.error = String(e); console.error('[City] room', e); } finally { goOn.busy = false; setTimeout(() => fade(false), 140); } }, 90);
}
/** Out of the room without the street: into a train (Airport.js). */
export function hush() { if (!you.inside) return; you.sit?.up(true); sight?.stop(); you.inside = game.player.__walkInside = false; document.documentElement.classList.remove('bl-inside'); room.group.visible = false; room.music?.stop?.(); globalThis.BerlinStreet?.closeSheet?.(); }
export function goOutside() { you.sit?.up(true); fade(true, ''); sight?.stop(); you.inside = game.player.__walkInside = false; document.documentElement.classList.remove('bl-inside'); room.group.visible = false; room.music?.stop?.(); globalThis.BerlinStreet?.closeSheet?.(); action('', null); const nx = Math.sin(shop.yaw), nz = Math.cos(shop.yaw); setPos(...city.stream.freeNear(shop.x + nx * 1.2, shop.z + nz * 1.2)); game.player.yaw = Math.atan2(-nx, -nz); game.player.pitch = 0; showBar(true); setTimeout(() => fade(false), 160); }
