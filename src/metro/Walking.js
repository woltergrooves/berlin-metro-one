// Berlin Life — Walking: where your feet can go below ground, and which train you are in. The open city moves you itself (street/Walk3D.js).
// Every frame one of these takes the step, the first that says it is his:
//   the newer lines (lines/LineRuntime.js) · the foot of the stairs at Alexanderplatz · the last steps to the street (Exits.js) · the U8 · the hall of Alexanderplatz · the U2
// All heights are of your eyes: CONFIG.player.eyeHeight above the floor.
import { CONFIG } from '../config.js';
import { computeMoveDelta } from '../core/motion.js';
import { U8_ALEX_INDEX, U8_Y, U8_PLATFORM_MIN_Z, U8_PLATFORM_MAX_Z, stopX } from '../data/u8.js';
import { WORLDS } from '../lines/LineTrains.js';
import { leaving } from './Exits.js';
import { SLOPE } from './ExitStairs.js';

const EYE = CONFIG.player.eyeHeight, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HALL = 4.2;
const step = (p, delta) => { const f = p.input.moveY, s = p.input.moveX; return Math.hypot(f, s) < 0.02 ? null : computeMoveDelta({ yaw: p.yaw, strafe: s, forward: f, speed: CONFIG.player.speed, delta }); };

// ── Alexanderplatz: the areas, x in the world and z seen from the U2 station (Hub.js builds the same) ──
const AREAS = {
  u8: { x: [41, 81], z: [42.4, 55.6], y: () => U8_Y }, down: { x: [23, 42], z: [44.3, 53.7], y: x => clamp(HALL - (HALL - U8_Y) * (x - 24) / 16.5, U8_Y, HALL) }, connector: { x: [5.8, 25.5], z: [44, 54], y: () => HALL },
  up: { x: [0.72, 4.38], z: [26, 44.2], y: (x, z) => clamp(HALL * (z - 26) / 18, 0, HALL) }, hall: { x: [-1.35, 6.45], z: [28, 67.5], y: () => HALL },
};
/** The area at this spot. high = you are upstairs: the hall lies above the end of the platform. */
export function areaAt(x, z, high) { for (const [id, a] of Object.entries(AREAS)) if (x >= a.x[0] && x <= a.x[1] && z >= a.z[0] && z <= a.z[1] && (id !== 'hall' || high)) return id; return null; }
/** Railings stand along the stairs: between them and the hall you pass only at the top. */
const passes = (a, b, z) => a === b || !(a === 'up' && b === 'hall' || a === 'hall' && b === 'up') || z >= 43.6;

function stairFoot(p, m) {
  if (p.activeTrain || p.__u8Active || p.currentStation.id !== 'alexanderplatz' || Number.isInteger(p.__u8FullStation) && p.__u8FullStation !== U8_ALEX_INDEX) return false;
  const o = p.position, z0 = p.currentStation.z, rz = o.z - z0; if (!m || o.x < 0.45 || o.x > 4.65 || rz < 22 || rz > 32.5) return false; const z = rz + m.z, x = z >= 26 ? clamp(o.x + m.x, 0.72, 4.38) : o.x + m.x;
  o.set(x, EYE + HALL * clamp((z - 26) / 18, 0, 1), z0 + z); if (z < 26) { p.__u8Area = false; p.__u8FullStation = null; p.__u8ActiveTrainId = null; } return true;
}
function hall(p, m) {
  if (p.activeTrain || p.currentStation.id !== 'alexanderplatz') return false; const o = p.position, z0 = p.currentStation.z, here = areaAt(o.x, o.z - z0, o.y - EYE > 2.5); if (!here) return false; if (!m) return true;
  const a = AREAS[here], high = o.y - EYE > 2.5; let x = o.x + m.x, z = o.z - z0 + m.z, to = areaAt(x, z, high || here === 'up' && z > 43.6); if (!to || !passes(here, to, z)) { x = clamp(x, ...a.x); z = clamp(z, ...a.z); to = areaAt(x, z, high); if (!to || !passes(here, to, z)) { x = o.x; to = here; } }
  o.set(x, EYE + AREAS[to].y(x, z), z0 + z); return true;
}

// ── U8 ──
function onU8(p, m, trains, zc) {
  if (p.activeTrain) return false; const o = p.position, eye = EYE + U8_Y, mx = m?.x || 0, mz = m?.z || 0;
  if (p.__u8Active) {
    const t = trains.find(q => q.id === p.__u8ActiveTrainId); if (!t) return false; const side = t.platformSide, x = clamp((p.__u8LocalX ?? o.x - t.x) + mx, -10.7, 10.7), door = !p.air && t.canUseDoors && t.nearDoor(t.x + x), z = clamp((p.__u8LocalZ ?? o.z - t.z) + mz, door && side < 0 ? -3.3 : -1.28, door && side > 0 ? 3.3 : 1.28);
    o.set(t.x + x, eye, t.z + z); if (door && z * side > 2.6) { p.__u8Active = false; p.__u8ActiveTrainId = null; p.__u8FullStation = t.currentStationIndex; p.__u8Area = true; p.__u8LocalX = p.__u8LocalZ = null; } else { p.__u8LocalX = x; p.__u8LocalZ = z; } return true;
  }
  const rz = o.z - zc + 49; let i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null; if (i === null && p.currentStation.id === 'alexanderplatz' && o.x >= 41 && o.x <= 85 && rz >= 40.2 && rz <= 57.8 && o.y < 0) i = U8_ALEX_INDEX; if (i === null) return false;
  if (i === U8_ALEX_INDEX && o.x <= 43 && o.x + mx <= 43 && rz >= 44.3 && rz <= 53.7) { p.__u8FullStation = null; return false; }   // the foot of the stairs: hall()
  const cx = stopX(i), x = clamp(o.x + mx, cx - 24, cx + 24), open = p.air ? [] : trains.filter(t => t.currentStationIndex === i && t.canUseDoors && t.nearDoor(x)); let lo = zc - 49 + U8_PLATFORM_MIN_Z, hi = zc - 49 + U8_PLATFORM_MAX_Z; for (const t of open) if (t.platformSide > 0) lo = t.z - 1.28; else hi = t.z + 1.28;
  o.set(x, eye, clamp(o.z + mz, lo, hi)); p.__u8FullStation = i; p.__u8Area = true;
  for (const t of open) if (Math.abs(x - t.x) <= 10.7 && Math.abs(o.z - t.z) < 1.65) { p.__u8Active = true; p.__u8ActiveTrainId = t.id; p.__u8FullStation = null; p.__u8LocalX = x - t.x; p.__u8LocalZ = o.z - t.z; break; } return true;
}

// ── U2 ──
function onU2(p, m, trains) {
  const o = p.position, t = p.activeTrain;
  if (t) {
    o.z += t.moved; if (!m) return; const z = o.z + m.z, door = !p.air && t.doorsOpen && t.isDoorCorridor(z), x = clamp(o.x + m.x - t.trackX, door && t.doorSide < 0 ? -11.3 : -1.4, door && t.doorSide > 0 ? 11.3 : 1.4);
    o.x = t.trackX + x; o.z = t.group.position.z + clamp(z - t.group.position.z, -11.2, 11.2); if (door && x * t.doorSide > 1.65) p.activeTrain = null; return;
  }
  if (m) {
    const st = p.route[p.nearestStationIndex(o.z + m.z)], z = o.z + m.z, rz = z - st.z; if (Math.abs(rz) > 35.5) return; let lo = -1.85, hi = 7.2; if (!p.air) for (const q of trains) if (q.state === 'boarding' && q.isAtStation(st.z) && q.isDoorCorridor(z)) { if (q.doorSide > 0) lo = q.trackX - 1.4; else hi = q.trackX + 1.4; }
    let x = clamp(o.x + m.x, lo, hi); if (st.id === 'alexanderplatz' && rz > 25.9 && x > 0.3 && x < 4.8) x = o.x <= 2.55 ? 0.3 : 4.8;   // beside the stairs to the hall is a wall
    o.set(x, EYE, st.z + clamp(rz, -34, 34));
  }
  if (p.air) return; for (const q of trains) if (q.state === 'boarding' && Math.abs(o.x - q.trackX) < 1.65 && Math.abs(o.z - q.group.position.z) < 11.7) { p.activeTrain = q; return; }
}
/** Up the slope to the street exit. */
function slope(p, zc) {
  const o = p.position, up = (S, v) => S.rise * clamp((v - S.from) / (S.to - S.from), 0, 1); if (p.activeTrain || p.__u8Active) return;
  if (Number.isInteger(p.__u8FullStation)) { const S = SLOPE.u8, x = o.x - stopX(p.__u8FullStation); if (p.__u8FullStation !== U8_ALEX_INDEX) o.y = EYE + U8_Y + (Math.abs(o.z - zc) <= S.z ? up(S, x) : 0); }
  else if (p.currentStation.id !== 'alexanderplatz') { const S = SLOPE.u2; o.y = EYE + (o.x >= S.x[0] && o.x <= S.x[1] ? up(S, o.z - p.currentStation.z) : 0); }
}

/** game.metro = { u2: trains, u8: trains, zc } */
export function walk(game, p, delta) {
  if (p.__line) { WORLDS[p.__line]?.api.walk(p, delta); return; } const m = step(p, delta), { u2, u8, zc } = game.metro;
  if (!stairFoot(p, m) && !leaving(game, p, m, zc - 49)) { if (!onU8(p, m, u8, zc) && !hall(p, m)) onU2(p, m, u2); if (!p.__walk3d) slope(p, zc); }
  p.__u8Area = !!p.__u8Active || !Number.isInteger(p.__u8FullStation) && p.currentStation?.id === 'alexanderplatz' && !p.activeTrain && ['connector', 'down', 'u8'].includes(areaAt(p.position.x, p.position.z - p.currentStation.z, true)) || p.__u8FullStation === U8_ALEX_INDEX;
}
