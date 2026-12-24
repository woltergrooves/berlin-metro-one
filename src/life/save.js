// Berlin Life — life/save: one section of the save as an object you can change (docs/FOUNDATION.md; every name has a line in state/Owner.js).
//   const S = section('story', () => ({ on: false }));  S.on = true; S.store()
// The objects are made when the code loads, but what is in them is read when the city is built (Life → reload): only then you have chosen a save.
import { readSection, writeSection } from '../state/Store.js';
export const all = new Map();
export function section(name, fresh) {
  if (all.has(name)) return all.get(name)[0]; const o = fresh(); Object.defineProperty(o, 'store', { enumerable: false, value: () => writeSection(name, o) }); all.set(name, [o, fresh]); return o;
}
export function reload() { for (const [name, [o, fresh]] of all) { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, fresh(), readSection(name) || {}); } }
