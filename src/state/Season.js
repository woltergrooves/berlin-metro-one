// Berlin Life — Season (23 Dec 2026, roadmap 13): what day of the year it is in Berlin, when the sun rises, and the weather of this moment.
//   weather   Bright Sky (https://brightsky.dev), open data of the Deutscher Wetterdienst, no key, asked every quarter of an hour. Without a network:
//             the usual weather for the month, chosen by the date, so that everybody sees the same.
//   date      the real one. The clock of the game only decides the hour and the day of the week.
//   season.*  leaf 0 bare … 1 full · autumn 0 … 1 · snow lying 0 … 1 · wet 0 … 1 · rain, snowing 0 … 1 · fog 0 … 1 · grey (overcast) 0 … 1 · temp °C
// To try something: BerlinSeason.set({ date: '05-01', weather: 'snow' }) or the buttons in the test menu; BerlinSeason.set() goes back to the real thing.
import * as THREE from 'three';
import { clock } from './Clock.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, DAY = 864e5, KEY = 'berlin-season';
const MEAN = [1.4, 2.3, 5.6, 10.6, 15.2, 18.6, 20.4, 19.9, 15.6, 10.4, 5.5, 2.4], h1 = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
const PRESET = { clear: { grey: 0.05 }, grey: { grey: 1 }, rain: { grey: 1, rain: 0.7, wet: 1 }, storm: { grey: 1, rain: 1, wet: 1, wind: 45 }, snow: { grey: 1, snowing: 0.7, snow: 0.85, temp: -2 }, winter: { grey: 0.1, snow: 0.9, temp: -5 }, fog: { grey: 1, fog: 0.8 } };
let over = {}; try { over = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* the real thing */ }

/** Shared by every material: x snow lying, y wet, z leaf, w autumn. All zero under the ground and indoors. */
export const SKYW = Object.assign(new THREE.Vector4(0, 0, 1, 0), { clone() { return this; } });
for (const n of ['standard', 'physical', 'lambert']) { const l = THREE.ShaderLib[n]; l.uniforms.bsW = { value: SKYW }; l.fragmentShader = 'uniform vec4 bsW;\n' + l.fragmentShader; }
// Snow lies on everything that looks up. (Walls, streets and trees have their own: CityMaterials.js.)
THREE.ShaderChunk.normal_fragment_maps += '\n#if defined( STANDARD ) && ! defined( NO_SNOW )\n if ( bsW.x > 0.01 ) { float bsU = dot( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ); float bsK = smoothstep( 0.62, 0.86, bsU ) * bsW.x; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.80, 0.84, 0.90 ), bsK ); }\n#endif\n';

export const season = {
  temp: 10, wind: 10, grey: 0.4, rain: 0, snowing: 0, fog: 0, wet: 0, snow: 0, leaf: 1, autumn: 0, blossom: 0, rise: 6, down: 18, source: 'typical', text: '', rev: 0,
  /** Midnight of today in Berlin, as a Date in UTC (use getUTCMonth and so on). */
  get today() { const f = new Date(Date.now() + berlinOffset() * 36e5); if (over.date) { const [m, d] = over.date.split('-').map(Number); return new Date(Date.UTC(f.getUTCFullYear(), m - 1, d)); } return new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), f.getUTCDate())); },
  get month() { return season.today.getUTCMonth() + 1; }, get day() { return season.today.getUTCDate(); }, get year() { return season.today.getUTCFullYear(); },
  /** Month and day as a number: 1224 = Christmas Eve. */
  get md() { return season.month * 100 + season.day; },
  /** Warm enough to sit, lie and swim outside. */
  get mild() { return season.temp > 12 && season.rain < 0.15; }, get hot() { return season.temp > 21 && season.rain < 0.05; }, get winter() { return season.temp < 7; },
  /** 0 night … 1 the sun as high as it gets today. */
  light(h = clock.minute / 60) { const t = (h - season.rise) / (season.down - season.rise); return t < -0.06 || t > 1.06 ? 0 : clamp(Math.sin(clamp((t + 0.05) / 1.1) * Math.PI) * 1.25); },
  set(o) { over = o ? { ...over, ...o } : {}; try { if (o) localStorage.setItem(KEY, JSON.stringify(over)); else localStorage.removeItem(KEY); } catch { /* private mode */ } apply(); return season.status(); },
  get test() { return over; }, status: () => Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(season)).filter(([, d]) => 'value' in d && typeof d.value !== 'function').map(([k, d]) => [k, typeof d.value === 'number' ? Math.round(d.value * 100) / 100 : d.value])),
};
/** Last Sunday of a month (UTC date). */
const lastSunday = (y, m) => { const d = new Date(Date.UTC(y, m, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; };
function berlinOffset(t = Date.now()) { const y = new Date(t).getUTCFullYear(), a = +lastSunday(y, 3) + 36e5, b = +lastSunday(y, 10) + 36e5; return t >= a && t < b ? 2 : 1; }
/** The n-th day after Easter Sunday of this year (Whit Sunday = 49). */
export function easter(n = 0, y = season.year) { const a = y % 19, b = (y / 100) | 0, c = y % 100, d = b >> 2, e = b % 4, g = ((8 * b + 13) / 25) | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = ((a + 11 * h + 22 * l) / 451) | 0, p = h + l - 7 * m + 114; return new Date(Date.UTC(y, ((p / 31) | 0) - 1, (p % 31) + 1 + n)); }

let live = null, lying = null;
function sun() {
  const t = season.today, doy = (t - Date.UTC(t.getUTCFullYear(), 0, 0)) / DAY, f = 52.52 * Math.PI / 180, dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (doy - 81) / 365.25), b = 2 * Math.PI * (doy - 81) / 364, eot = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60, H = Math.acos(clamp((-0.0145 - Math.sin(f) * Math.sin(dec)) / (Math.cos(f) * Math.cos(dec)), -1, 1)) * 12 / Math.PI, noon = 12 + (15 - 13.4) / 15 - eot + berlinOffset(+t + 12 * 36e5) - 1;
  season.rise = noon - H; season.down = noon + H; season.high = Math.max(0.1, Math.sin(Math.PI / 2 - f + dec)); season.doy = doy;
}
function apply() {
  sun(); const d = season.doy, y = season.year, r = k => h1(d * 3.1 + y * 7.7 + k), M = season.month - 1, q = (season.day - 15) / 30, mean = q > 0 ? mix(MEAN[M], MEAN[(M + 1) % 12], q) : mix(MEAN[M], MEAN[(M + 11) % 12], -q);
  // leaves: out between 5 April and 10 May, turning from the end of September, gone by the end of November
  season.leaf = Math.min(step(95, 130, d), 1 - step(292, 332, d)); season.autumn = step(262, 305, d) * (season.leaf > 0 ? 1 : 0); season.blossom = Math.max(0, 1 - Math.abs(d - 108) / 12);
  let w = { temp: mean + (r(1) - 0.5) * 9, wind: 6 + r(2) * 22, grey: r(3) < 0.36 ? 0.1 : r(3) < 0.62 ? 0.5 : 1, rain: 0, snowing: 0, fog: 0, wet: 0, snow: 0 }; if (w.grey > 0.9 && r(4) > 0.55) { if (w.temp < 0.6) { w.snowing = 0.6; w.snow = 0.7; } else { w.rain = 0.25 + r(5) * 0.6; w.wet = 1; } } season.source = 'typical';
  if (live && !over.date) { w = { ...w, ...live, snow: lying ?? (live.snowing > 0 ? 0.35 : 0) }; season.source = 'live'; } if (over.weather && PRESET[over.weather]) { w = { ...w, rain: 0, snowing: 0, fog: 0, wet: 0, snow: 0, ...PRESET[over.weather] }; season.source = 'test'; }
  Object.assign(season, w); const s = season; s.text = `${Math.round(s.temp)}° · ${s.snowing > 0.05 ? 'snow' : s.rain > 0.5 ? 'heavy rain' : s.rain > 0.05 ? 'rain' : s.fog > 0.3 ? 'fog' : s.grey > 0.8 ? 'overcast' : s.grey > 0.35 ? 'cloudy' : 'clear'}`; s.rev++;
}
async function ask() {
  try {
    const u = 'https://api.brightsky.dev/', at = 'lat=52.52&lon=13.4', a = (await (await fetch(`${u}current_weather?${at}`)).json()).weather, p = Math.max((a.precipitation_10 || 0) * 6, (a.precipitation_30 || 0) * 2, a.precipitation_60 || 0), cold = a.temperature < 1, c = a.condition || '', vis = a.visibility ?? 20000, wetDay = p > 0 || /rain|sleet|thunder/.test(c);
    const drop = p > 0.03 || /rain|snow|sleet|hail|thunder/.test(c) ? clamp(0.18 + p / 4) : 0, snowy = /snow/.test(c) || cold && drop > 0 && !/rain/.test(c); live = { temp: a.temperature ?? 8, wind: a.wind_speed_10 ?? a.wind_speed_30 ?? 10, grey: clamp((a.cloud_cover ?? 60) / 100 * 1.08 - 0.08), rain: snowy ? 0 : drop, snowing: snowy ? drop : 0, fog: vis < 6000 ? clamp(1 - Math.log10(Math.max(vis, 60) / 60) / 2) : 0, wet: wetDay && !snowy ? 1 : c === 'fog' ? 0.35 : 0 };
    // what has fallen in the last four days decides whether snow is lying and whether the street is still wet
    const day = t => new Date(Date.now() + t * DAY).toISOString().slice(0, 10), L = (await (await fetch(`${u}weather?${at}&date=${day(-4)}&last_date=${day(1)}`)).json()).weather || []; let deep = 0, wet = 0; for (const q of L) { if (Date.parse(q.timestamp) > Date.now()) break; const t = q.temperature ?? 5, n = q.precipitation || 0; if (n > 0 && t < 0.8) deep += n; else { deep = Math.max(0, deep - Math.max(0, t) * 0.06 - n * 0.5); } wet = Math.max(0, Math.min(1, wet + n * 1.5) - (t > 12 ? 0.4 : 0.14)); } lying = clamp(deep / 3.5) > 0.06 ? clamp(0.25 + deep / 4) : 0; live.wet = Math.max(live.wet, wet); if (live.snowing > 0) lying = Math.max(lying, 0.3);
  } catch (e) { if (!live) console.info('[Berlin Life] weather: the usual one for this month', e?.message || ''); }
  apply();
}
apply(); void ask(); setInterval(() => { if (!document.hidden) void ask(); }, 15 * 60e3);
/** Called every frame by RenderBase: outside or not. */
export function weatherOn(out) { const s = season; if (out) SKYW.set(s.snow, s.wet, s.leaf, s.autumn); else SKYW.set(0, 0, 1, 0); }
globalThis.BerlinSeason = season;
