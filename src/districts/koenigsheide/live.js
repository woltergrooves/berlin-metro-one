// stub
import { THREE } from '../kit.js';
import { Timetable as TT } from '../../state/Timetable.js';
import { Track, Train, ambient, train, running, onTrack, ROUND } from './bahn.js';
import { lineside, Lantern } from './halt.js';
import { Duty } from './dienst.js';
import { clearTrees } from './lib.js';
import { noThings, PARK_BOX } from './heide.js';
export const ITEMS = [];
export function create(ctx) {
  const root = new THREE.Group(); ctx.city.root.add(root); const S = ctx.city.stream, T = new Track(root), duty = new Duty(ctx, root); root.add(lineside()); duty.lantern = new Lantern(root, 9377, 6121, 0); let bahn = null;
  return { duty, update(dt, eye, x, z) { for (let i = 0; i < 4; i++) T.update(x, z); noThings(S, PARK_BOX); clearTrees(S, x, z, 180, (a, b) => onTrack(a, b, 2.2)); duty.lantern.update(dt); duty.update(dt, eye); if (!duty.on) { bahn ||= new Train(root, {}); ambient(bahn, 0); bahn.update(dt, 0, eye); } else if (bahn) { bahn.drop(); bahn = null; } },
    at(x, z) { return Math.hypot(x - 9774, z - 5877) < 6 ? { text: 'Duty', fn: () => duty.start('cond', { k: 'season' }, 0) } : null; }, sleep() { root.removeFromParent(); T.drop(); duty.drop(); }, status: () => (duty.on ? `${duty.on.state} s ${duty.on.s.toFixed(0)} v ${duty.on.v.toFixed(1)} ${duty.on.got}/${duty.on.max}` : 'on') };
}
void TT; void train; void running; void ROUND;
