// Berlin Life — HomeView: the real city through the window of your own flat (roadmap 13e). No painted street: the houses, trees, trams, people, weather and light that stand there.
// The room itself stands far below the street, like every room. So one picture is made in two goes: first the city, seen from where your eyes would be on that floor of that house, then the room
// over it. The windows of the room are holes. What stands between your eyes and the front of the house (floors, party walls) is cut away by tilting the near plane of the camera onto the front.
//   room.sight = { x, z, yaw: the piece of front and which way it looks, y: height of the floor above the street, back: metres that the edge z = −D/2 of the room lies behind the front (less than nothing: a balcony or terrace sticks out), open: 1 = the house ends under this floor, nothing to cut away }, room.D
// Walk3D.js: start(room) on the way in, frame(…) every frame, draw(…) in place of the ordinary picture, stop() on the way out.
import * as THREE from 'three';
import { U } from '../city/CityMaterials.js';
import { H } from '../city/CityHeights.js';
import { CityFly } from '../city/CityFly.js';
import { RenderBase } from '../state/RenderBase.js';

const PI = Math.PI, HIGH = 18, cam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), n = new THREE.Vector3(), p = new THREE.Vector3(), c4 = new THREE.Vector4(), q4 = new THREE.Vector4(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), eye = new THREE.Vector3(), gone = new THREE.Vector3(), feet = new THREE.Vector3();
export class HomeView {
  /** o: { city, game } */
  constructor(o) { Object.assign(this, o); this.on = null; this.seen = true; }
  start(room) {
    const s = room.sight; this.stop(); if (!s) return; this.on = s; this.room = room; this.sin = Math.sin(s.yaw); this.cos = Math.cos(s.yaw); this.game.player.__sight = feet; if (s.y > HIGH) { this.game.player.__flyH = s.y; this.fly ||= new CityFly(this.city); this.fly.start(0); this.fly.h = s.y; }
  }
  stop() { if (!this.on) return; if (this.fly?.on) { this.fly.stop(); this.fly.h = 0; } const p0 = this.game.player; p0.__sight = null; p0.__flyH = 0; this.on = this.room = null; this.game.renderer.shadowMap.needsUpdate = true; }
  /** From a spot in the room to city metres. out = metres in front of the front of the house, less than nothing = inside. */
  place(x, z, to) { const s = this.on, out = -z - this.room.D / 2 - (s.back || 0); to.set(s.x + this.sin * out - this.cos * x, 0, s.z + this.cos * out + this.sin * x); return out; }
  /** Every frame inside: the street goes on. e = your eyes in the room. more(x, z, eye) = what else has to live (Walk3D.js). */
  frame(dt, e, { minute, night, t, more }) {
    const s = this.on, { stream, stations, life, rail, marks, plats } = this.city, R = this.city.root.position; this.place(e.x, e.z, eye); eye.y = s.y + e.y; feet.set(R.x + eye.x, 1.78, R.z + eye.z); const { x, z } = eye;
    U.eye.value.set(R.x + x, eye.y, R.z + z); stream.update(x, z); H.update(x, z); H.follow(x, z); this.fly?.on && this.fly.update(x, z); life.riding = false; life.mine = null; life.update(dt, eye, minute, night, rail.cars); stations.update(x, z, night); plats.update(dt, eye, x, z); marks.update(x, z, t); more?.(x, z, eye);
  }
  /** draw(scene, camera): the plain picture · at = where the room stands in city metres, y = its floor */
  draw(r, draw, scene, camera, at, y) {
    const s = this.on, root = this.city.root, R = root.position, room = this.room.group, sky = scene.background; e0.copy(camera.position); const lx = e0.x - R.x - at[0], lz = e0.z - R.z - at[1], out = this.place(lx, lz, p); n.set(this.sin, 0, this.cos);
    cam.fov = camera.fov; cam.aspect = camera.aspect; cam.near = s.y > HIGH ? 0.3 : 0.14; cam.far = s.y > HIGH ? 16000 : 4200; cam.updateProjectionMatrix(); cam.quaternion.setFromAxisAngle(UP, s.yaw + PI).multiply(camera.getWorldQuaternion(turn)); cam.position.set(R.x + p.x, s.y + e0.y - y, R.z + p.z);
    const up = H.begin(root, p.x, p.z, () => { r.shadowMap.needsUpdate = true; }); cam.position.y += up; cam.updateMatrixWorld(true); let see = true;
    if (out < -0.02 && !s.open) see = this.cut();
    if (see) {
      const dome = scene.children.find(o => o.name === 'SkyDome'); if (dome) { gone.copy(dome.position); dome.position.copy(cam.position); } room.visible = false; try { draw(scene, cam); } finally { room.visible = true; if (dome) { dome.position.copy(gone); dome.updateMatrixWorld(); } H.end(); }
    } else H.end();
    // the room over it: only the room and what you hold, in the light of the room
    if ((this.tidy = (this.tidy || 0) - 1) < 0) { this.tidy = 60; room.traverse(o => { if (o.isMesh) o.receiveShadow = false; }); }
    const all = root.children, auto = r.autoClear, sh = r.shadowMap.autoUpdate, top = scene.children; root.children = [room]; scene.children = top.filter(o => o === root || o.isLight || o.name !== 'SkyDome' && o.userData.outside); if (see) { scene.background = null; r.autoClear = false; r.clearDepth(); } r.shadowMap.autoUpdate = false;
    try { RenderBase.indoor(() => draw(scene, camera), this.room.cosy || 0); } finally { root.children = all; scene.children = top; scene.background = sky; r.autoClear = auto; r.shadowMap.autoUpdate = sh; } this.seen = see;
  }
  /** The near plane of the camera onto the front of the house (Lengyel). → false when nothing of the outside can be in the picture. */
  cut() {
    const s = this.on, R = this.city.root.position; p.set(R.x + s.x + n.x * 0.05, 0, R.z + s.z + n.z * 0.05); plane.setFromNormalAndCoplanarPoint(n, p).applyMatrix4(cam.matrixWorldInverse); c4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const m = cam.projectionMatrix.elements;
    q4.set((Math.sign(c4.x) + m[8]) / m[0], (Math.sign(c4.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); const d = c4.dot(q4); if (d < 1e-4) return false; c4.multiplyScalar(2 / d); m[2] = c4.x; m[6] = c4.y; m[10] = c4.z + 1; m[14] = c4.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); return true;
  }
}
const e0 = new THREE.Vector3();
