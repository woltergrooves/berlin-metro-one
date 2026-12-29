// Berlin Life — walk/Picture: how the picture of the city is drawn: only the city, with its own sky, camera and hills.
import * as THREE from 'three';
import { H } from '../city/CityHeights.js';
import { PostFX } from '../state/PostFX.js';
import { ROOM, you } from './Player.js';
import { city } from './City.js';
import { map } from './OnMap.js';
import { ground2, drive } from './World.js';
import { insideAt, sight } from './Rooms.js';

export function hookPicture(g) {
  const r = g.renderer, render = r.render, sky = new THREE.Color(); r.render = function (scene, camera) { if (scene === g.scene && map?.on) return; if (scene !== g.scene || !g.player.__walk3d) return render.call(this, scene, camera); if (ground2?.act && !you.inside) { const n = performance.now(); ground2.camera(camera, city.root.position, Math.min(0.1, (n - (ground2.ct || n)) / 1000)); ground2.ct = n; camera.updateMatrixWorld(); } if (drive?.kind) { const n = performance.now(); drive.camera(camera, city.root.position, Math.min(0.1, (n - (drive.ct || 0)) / 1000)); drive.ct = n; camera.updateMatrixWorld(); } const bg = scene.background; sky.copy(globalThis.BerlinRender?.sky || sky.setHex(0x9db7c5)); scene.background = sky; const all = scene.children, low = you.sit?.low || 0, up = (you.inside || !city ? 0 : H.begin(city.root, camera.position.x - city.root.position.x, camera.position.z - city.root.position.z, () => { r.shadowMap.needsUpdate = true; })) - low; camera.position.y += up; camera.updateMatrixWorld(); scene.children = all.filter(o => o === city?.root || o.userData.outside); try { if (you.inside && sight?.on) return sight.draw(r, g.drawDirect, scene, camera, insideAt, city.root.position.y + ROOM.y); return PostFX.on && !you.inside ? PostFX.render(r, g.drawDirect, scene, camera) : g.drawDirect(scene, camera); } finally { H.end(); camera.position.y -= up; camera.updateMatrixWorld(); scene.children = all; scene.background = bg; } };   // only the city: 14,000 objects of the underground stay out of it
}
