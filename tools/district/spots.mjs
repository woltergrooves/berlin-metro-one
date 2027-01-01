// The buttons of a district on calm.js as plain data (for the tools): spotsOf(id) → [{ p: [x, z], r, text }]
import { pathToFileURL } from 'node:url'; import path from 'node:path'; await import('../street/tiles.mjs');
export async function spotsOf(id) {
  const d = (await import(pathToFileURL(path.join(import.meta.dirname, '../../src/districts', id, 'index.js')).href)).default; if (!d.create) return []; const C = { minute: 720, dayNumber: 9, cityDay: 9, livedDay: 9, weekday: 2 }, root = { add() {}, position: { x: 0, z: 0 }, traverse() {}, removeFromParent() {} };
  const o = { city: { root, stream: { tileAt: () => null } }, clock: C, season: { month: 6, temp: 20, rain: 0, snow: 0 }, game: { player: { position: {} } }, save: {}, store() {}, say() {}, title: () => ({ show() {} }), hour: 12 }; const live = d.create(o); return (live.list?.() || []).map(s => ({ p: s.p, r: s.r, text: typeof s.text === 'string' ? s.text : '…' }));
}
