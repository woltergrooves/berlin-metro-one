// Berlin Life — scheunenviertel/live: what you can do here.
import { THREE } from '../kit.js';
import { Ways } from './ways.js';

export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Scheunenviertel'; ctx.city.root.add(root); const ways = new Ways(ctx);
  return { update(dt, eye, x, z) { ways.update(dt, x, z); }, at() { return null; }, sleep() { ways.drop(); root.removeFromParent(); }, status: () => ({}) };
}
