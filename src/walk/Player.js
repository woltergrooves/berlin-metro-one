// Berlin Life — walk/Player: you in the open city. Shared by all parts of src/walk.
import * as THREE from 'three';
import { CONFIG } from '../config.js';

export const AREA = new THREE.Vector3(-3000, 0, -14000), ROOM = new THREE.Vector3(0, -60, 0), EYE = CONFIG.player.eyeHeight;
export const status = { installed: false, enters: 0, leaves: 0, blocked: 0, rides: 0, error: null };
/** Where and how you are out here. Everybody reads it, and more than one part changes it; everything else belongs to one file. */
export const you = {
  ctx: null,   // the exit you came up from, and so where the stairs lead back to
  inside: false,   // in a room
  riding: null,   // on a train, tram or bus, or a taxi
  perch: null,   // on something above the street: a platform, a roof, a tower
  auto: null,   // walking a stair or through a gate by yourself
  stairY: 0,   // how far down the stairs
  sit: null,   // on a chair at a table: { low: how much lower the camera is, at() the button, up() } (life/Seat.js)
  idleSince: 0,   // since when the city is not looked at
};
