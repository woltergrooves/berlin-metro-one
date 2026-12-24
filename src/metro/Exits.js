// Berlin Life — Exits: the last steps of every U2, U8 and Alexanderplatz staircase lead into the open city (Walk3D → game.goOutside).
// The new lines have their own staircase in LineRuntime.toStreet. The stairs themselves: ExitStairs.js and Hub.js.
import { U8_STOPS, U8_ALEX_INDEX, U8_PLATFORM_MIN_Z, U8_PLATFORM_MAX_Z, stopX } from '../data/u8.js';

/** m = the step you want to take ({ x, z }) or null. True when this module took over (standing on the last stairs, or going out). */
export function leaving(game, p, m, alexZ) {
  if (!game.goOutside || p.activeTrain || p.__u8Active) return false; const st = p.currentStation, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, { x, z } = p.position;
  if (st.id === 'alexanderplatz' && x >= 0.05 && x <= 5.2 && z - st.z >= 61.5 && z - st.z <= 67.6) { if (!m) return true; if (z - st.z + m.z <= 65.8) return false; game.goOutside({ line: 'U2/U8', name: 'Alexanderplatz', returnKind: 'alex' }); return true; }
  if (i !== null && i !== U8_ALEX_INDEX) {
    const cx = stopX(i), rz = z - alexZ; if (x < cx + 18.5 || rz < U8_PLATFORM_MIN_Z || rz > U8_PLATFORM_MAX_Z) return false; if (!m) return true; if (x + m.x <= cx + 21.6 || Math.abs(rz - 49) > 3.4) return false;
    game.goOutside({ line: 'U8', name: U8_STOPS[i].name, returnKind: 'u8', index: i }); return true;
  }
  if (i === null && st.id !== 'alexanderplatz' && z - st.z >= 28.5 && x >= 2.4) { if (!m) return true; if (z - st.z + m.z <= 31.7 || x + m.x <= 2.4) return false; game.goOutside({ line: 'U2', name: st.name, returnKind: 'u2', stationId: st.id }); return true; }
  return false;
}
