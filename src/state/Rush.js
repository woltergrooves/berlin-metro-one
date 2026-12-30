// Berlin Life — Rush (23 Dec 2026, roadmap 8d): how full the streets are. Inside the Ringbahn the big streets jam on working days, worst around 8:15 and 17:00; the
// U-Bahn does not notice. It follows from the clock and the weekday only, so it is the same for everybody.
// One source for the traffic you see (CityLife.js), the way by car (RouteWorker.js, a worker: nothing from the page in here) and people who talk about it (data/rides.js).
const RING = [[-1166, -3338], [624, -3275], [1280, -2778], [2178, -2230], [3211, -987], [3903, -374], [4496, 633], [4065, 1941], [3527, 2968], [3070, 5281], [2193, 5613], [1373, 5797], [-1800, 5319], [-3022, 4724], [-3993, 4381], [-4693, 4482], [-5488, 4515], [-6678, 4182], [-7429, 3220], [-8039, 2418], [-8510, 1810], [-8465, 1055], [-8412, -123], [-7297, -1399], [-5272, -1791], [-4254, -1975], [-2649, -2722]];   // the 27 stations of the S41
/** Inside the Ringbahn? City metres. */
export function inRing(x, z) { let r = false; for (let i = 0, j = RING.length - 1; i < RING.length; j = i++) { const [a, b] = RING[i], [c, d] = RING[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) r = !r; } return r; }
/** 0 = the road is free, 1 = nothing moves. Minutes of the day (may run past midnight), weekday 0 = Monday. */
export function jam(minute, weekday) {
  const h = minute / 60 % 24, bump = (c, w) => Math.exp(-((h - c) ** 2) / w); if ((weekday + Math.floor(minute / 1440)) % 7 > 4) return 0;
  const day = Math.max(0, Math.min(1, (h - 6) / 1.2, (20 - h) / 1.5)); return Math.max(bump(8.25, 2.4), bump(17, 4), 0.5 * day);
}
/** What is left of the speed on a street of this class (the motorway has no lights and keeps moving longest): 0 motorway … 3 secondary, 4 tertiary, 5 and up side streets. */
export const crawl = (cls, j) => 1 - j * (!cls ? 0.42 : cls <= 3 ? 0.68 : cls === 4 ? 0.5 : 0.25);
