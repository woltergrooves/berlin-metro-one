// Berlin Life — PlayerController: your eyes and your feet. Where your feet can go: below ground metro/Walking.js, in the open city street/Walk3D.js (it hangs itself in front of updateMovement).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { computeLook } from './motion.js';
import { Jump } from './Jump.js';

export class PlayerController {
  /** route = the stations of the U2, step(player, delta) = walking below ground. */
  constructor(camera, input, route, step) {
    this.camera = camera; this.input = input; this.route = route; this.step = step; this.position = new THREE.Vector3(2.2, CONFIG.player.eyeHeight, 8); this.yaw = 0; this.pitch = 0;
    this.activeTrain = null;     // the U2 train you are in. The other lines: metro/Place.js
    this.air = false;            // off the ground (Jump.js): no boarding, no leaving a train
    this.jump = new Jump(this);
    this.onView = null;          // set by HandHeld.js: called when the camera of this frame is in place
  }
  nearestStationIndex(z = this.position.z) { return Math.max(0, Math.min(this.route.length - 1, Math.round((z - this.route[0].z) / CONFIG.train.stationSpacing))); }
  /** The nearest station of the U2. */
  get currentStation() { return this.route[this.nearestStationIndex()]; }

  update(delta) {
    const look = this.input.consumeLook(), next = computeLook({ yaw: this.yaw, pitch: this.pitch, lookX: look.x, lookY: look.y, sensitivity: CONFIG.player.lookSensitivity, maxPitch: CONFIG.player.maxPitch }); this.yaw = next.yaw; this.pitch = next.pitch;
    this.jump.step(delta); this.updateMovement(delta);
    this.camera.position.copy(this.position); this.camera.position.y += this.jump.eye; this.camera.rotation.set(this.pitch, this.yaw, this.camera.rotation.z, 'YXZ'); this.onView?.(delta);
  }
  updateMovement(delta) { this.step(this, delta); }
}
