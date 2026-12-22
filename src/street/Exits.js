// Berlin Life — Exits: the last steps of every U2, U8 and Alexanderplatz staircase lead into the open city (Walk3D → game.goOutside).
// The new lines have their own staircase in LineRuntime.toStreet. The signs above the stairs belong to UniversalStationExitV5.
import { Tick } from '../state/Tick.js';
import { CONFIG } from '../config.js';
import { computeMoveDelta } from '../core/motion.js';
import { U8_STOPS, U8_ALEX_INDEX, U8_PLATFORM_MIN_Z, U8_PLATFORM_MAX_Z, stopX } from '../systems/U8FullLineVisual.js';

const step = (p, delta) => { const f = p.input.moveY, s = p.input.moveX; return Math.hypot(f, s) < 0.02 ? null : computeMoveDelta({ yaw: p.yaw, strafe: s, forward: f, speed: CONFIG.player.speed, delta }); };

/** True when this module took over the step (standing on the last stairs, or going out). */
function leaving(game, p, delta) {
  if (p.activeTrain || p.__u8Active || p.__line) return false;
  const alex = game.stations.find(s => s.id === 'alexanderplatz'), st = p.currentStation, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, { x, z } = p.position;
  if (st?.id === 'alexanderplatz' && x >= 0.05 && x <= 5.2 && z - st.z >= 61.5 && z - st.z <= 67.6) {
    const m = step(p, delta); if (!m) return true; if (z - st.z + m.z <= 65.8) return false; game.goOutside({ line: 'U2/U8', name: 'Alexanderplatz', returnKind: 'alex' }); return true;
  }
  if (i !== null && i !== U8_ALEX_INDEX) {
    const cx = stopX(i), rz = z - alex.z; if (x < cx + 18.5 || rz < U8_PLATFORM_MIN_Z || rz > U8_PLATFORM_MAX_Z) return false;
    const m = step(p, delta); if (!m) return true; if (x + m.x <= cx + 21.6 || Math.abs(rz - 49) > 3.4) return false; game.goOutside({ line: 'U8', name: U8_STOPS[i].name, returnKind: 'u8', index: i }); return true;
  }
  if (i === null && st && st.id !== 'alexanderplatz' && z - st.z >= 28.5 && x >= 2.4) {
    const m = step(p, delta); if (!m) return true; if (z - st.z + m.z <= 31.7 || x + m.x <= 2.4) return false; game.goOutside({ line: 'U2', name: st.name, returnKind: 'u2', stationId: st.id }); return true;
  }
  return false;
}

(async () => {
  for (let i = 0; i < 500; i++) {
    const game = globalThis.__berlinMetroGame, p = game?.player;
    if (p && game.stations && Array.isArray(game.u8Trains)) {
      const base = p.updateMovement.bind(p);
      p.updateMovement = function (delta) { return game.goOutside && leaving(game, this, delta) ? undefined : base(delta); };
      game.__exits = true; return;
    }
    await Tick.sleep(100, 'boot.Exits');
  }
})().catch(e => console.error('[Berlin Life] exits', e));
