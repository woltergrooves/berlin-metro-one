// Berlin Life — the big station halls (1 Jan 2027, roadmap B8): where they stand. Used by districts/stationhalls (the halls) and CityStations.js (no second roof on a platform inside one).
// { x, z, a (degrees from east towards south), t: [from, to] along the tracks, s: [from, to] across }. Measured in the surface model of the city (DOM 2025, dl-de/zero, one point per metre).
export const SPANDAU = { x: -14207.7, z: -2005, a: 16.35, t: [-375, 41], s: [-37, 17.5] }, OSTBAHNHOF = { x: 1812, z: 1016, a: 36, t: [-108, 100], s: [-26, 70] }, SUEDKREUZ = { x: -3020, z: 4790, a: 70.5, t: [-91, 95], s: [-25, 22.5] };
export const HALLS = [SPANDAU, OSTBAHNHOF, SUEDKREUZ];
/** What of an outline [[x, z], …] (city metres) lies before and behind the halls: a list of outlines, the whole one when no hall is near. */
export function outsideHalls(P) {
  for (const h of HALLS) {
    const c = Math.cos(h.a * Math.PI / 180), s = Math.sin(h.a * Math.PI / 180), T = p => (p[0] - h.x) * c + (p[1] - h.z) * s, S = p => -(p[0] - h.x) * s + (p[1] - h.z) * c, mid = P.reduce((q, p) => q + S(p), 0) / P.length;
    if (mid < h.s[0] || mid > h.s[1] || P.every(p => T(p) < h.t[0]) || P.every(p => T(p) > h.t[1])) continue;
    const cut = f => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if (a * b < 0) { const k = a / (a - b); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } }); return o; };
    return [cut(p => h.t[0] - T(p)), cut(p => T(p) - h.t[1])].filter(o => o.length > 2 && Math.max(...o.map(T)) - Math.min(...o.map(T)) > 4);
  }
  return [P];
}
