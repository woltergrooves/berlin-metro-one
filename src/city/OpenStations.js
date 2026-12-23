// Berlin Life — OpenStations (23 Dec 2026): which stations stand in the open city itself (public/assets/city/platforms.json, tools/city/build_platforms.mjs).
// Small on purpose: also asked by the metro (RealService.js, LineRuntime.js by way of Walk3D). Drawing and standing: CityPlatforms.js.
export const DATA = { list: null, ready: fetch(new URL('/assets/city/platforms.json', location.href).href).then(r => { if (!r.ok) throw new Error('platforms ' + r.status); return r.json(); }).then(j => (DATA.list = j)).catch(e => { console.error('[City] platforms', e); return (DATA.list = []); }) };
export const hasOpen = (line, i) => !!DATA.list?.some(s => s.line === line && s.i === i);
/** For CityWorker: the space of the platforms and tracks near a tile, [x, z, floor, nx, nz, from, to] every 3 m. Walls of the survey get an opening there. */
export function halls(cx, cz) { const L = []; for (const s of DATA.list || []) if (Math.abs(s.x - cx) < 420 && Math.abs(s.z - cz) < 420) for (const p of s.p) for (const q of p.s) L.push([q[0], q[1], q[2], q[3], q[4], p.two ? -2 : -2.7, p.two ? q[6] + 3.4 : q[6] + 0.2]); return L.length ? L : null; }
