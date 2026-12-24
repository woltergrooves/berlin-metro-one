// Berlin Life — Place: where the player is below ground. One place for the flags that everything else reads.
//   p.activeTrain                         in this U2 train
//   p.__u8Active, p.__u8ActiveTrainId     in this U8 train ('A' or 'B'); __u8LocalX / __u8LocalZ = where in it
//   p.__u8FullStation                     on this U8 platform (number of the stop), else null
//   p.__u8Area                            between the hall of Alexanderplatz and the U8 below it
//   p.__line, p.__lineStation, …          on one of the newer lines (lines/LineRuntime.js)
//   p.__walk3d                            outside, in the open city (street/Walk3D.js)
import { U8_ALEX_INDEX, stopX } from '../data/u8.js';

const atAlex = p => p.currentStation?.id === 'alexanderplatz';

/** On (or on the way to) a U8 platform: the number of the stop. null = somewhere else, or in a train. */
export function u8Stop(p) {
  if (p.__line || p.__u8Active || p.activeTrain) return null;
  if (Number.isInteger(p.__u8FullStation)) return p.__u8FullStation;
  return p.__u8Area || (atAlex(p) && p.position.x >= 23 && p.position.z - p.currentStation.z >= 40) ? U8_ALEX_INDEX : null;
}
/** Which line you are on: 'U2', 'U8', the id of a newer line, or null outside. */
export function lineOf(p) {
  if (p.__walk3d) return null;
  if (p.__line) return p.__line;
  return p.__u8Active || u8Stop(p) !== null ? 'U8' : 'U2';
}
/** Let go of the U8 (and of the U2 train): before you are put down somewhere else. */
export function leaveU8(p) {
  p.activeTrain = null; p.__u8Active = false; p.__u8Area = false; p.__u8FullStation = null;
  p.__u8ActiveTrainId = null; p.__u8LocalX = null; p.__u8LocalZ = null; p.__openAirStation = false;
}
/** Stand on a U8 platform, dx metres from its middle (Alexanderplatz: the stairs come down on the west side). */
export function standOnU8(p, index, dx, z, eye) {
  leaveU8(p); p.__line = null; p.__u8FullStation = index; p.__u8Area = true; p.position.set(stopX(index) + dx, eye, z); p.pitch = 0;
}
