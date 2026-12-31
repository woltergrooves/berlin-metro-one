// Berlin Life — CityMaterials (Dec 2026): the few materials the whole city is drawn with.
//   walls   façades per building period, roofs, garden walls   (texture array, colour per house, lit windows at night)
//   rail    the same with holes: fences and balcony railings
//   ground  yards, parks and paths from the cover picture of a tile
//   street  carriageway, setts, pavement slabs, paint, kerbs, water — painted in order, flat
//   trees   far trees (pictures that turn with you)          far  the skyline
// All have userData.outdoor: MaterialBase leaves them alone. Uniforms shared by all: U (night, time, eye).
import * as THREE from 'three';
import { W as WARE, WARES, prepareWares } from './CityWares.js';
import { clock } from '../state/Clock.js';
import '../state/LeanLight.js'; import { SKYW } from '../state/Season.js';   // every material below knows bsW: snow lying, wet, leaves, autumn

const NOON = new THREE.Vector3(0.2, 0.8, 0.5);
// How much of the city is awake, by the clock and so the same for everybody: share of the windows with a light at [hour, homes, shop windows, offices, bars and cafés, lights in stairwells].
const AWAKE = [[0, 0.17, 0.42, 0.05, 0.9, 0.2], [1, 0.1, 0.34, 0.03, 0.7, 0.13], [2.5, 0.05, 0.3, 0.02, 0.4, 0.08], [4.5, 0.05, 0.3, 0.02, 0.15, 0.08], [6, 0.2, 0.4, 0.1, 0.25, 0.4], [7.5, 0.4, 0.75, 0.4, 0.8, 0.6], [9, 0.32, 1, 0.75, 0.9, 0.5], [16, 0.3, 1, 0.75, 0.95, 0.5], [18, 0.4, 1, 0.55, 1, 0.65], [20, 0.47, 0.92, 0.24, 1, 0.6], [21.5, 0.44, 0.75, 0.14, 1, 0.5], [22.5, 0.34, 0.6, 0.09, 1, 0.4], [23.3, 0.25, 0.5, 0.06, 0.97, 0.3], [24, 0.17, 0.42, 0.05, 0.9, 0.2]];
const wake = new THREE.Vector4(), wake2 = new THREE.Vector2(); let wakeAt = -1;
/** wake: homes, shops, offices, and a number that changes every four minutes (the light on the stairs goes out by itself). wake2: bars, stairwells. */
function awake() { const m = Math.floor(clock.minute); if (m === wakeAt) return; wakeAt = m; const h = m / 60; let i = 0; while (i < AWAKE.length - 2 && h >= AWAKE[i + 1][0]) i++; const a = AWAKE[i], b = AWAKE[i + 1], t = (h - a[0]) / (b[0] - a[0]), v = k => a[k] + (b[k] - a[k]) * t; wake.set(v(1), v(2), v(3), Math.floor(m / 4)); wake2.set(v(4), v(5)); }
/** Set before the first material is made: windows with depth, rooms behind shop windows, grain on the walls (off on the low setting). */
export const LOOK3D = { deep: true };
export const U = { ams: { value: 0 }, night: { value: 0 }, time: { value: 0 }, eye: { value: new THREE.Vector3() }, treeNear: { value: 45 }, treeBand: { value: 9 }, rain: { value: 0 }, gaps: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, lampP: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, lampC: { value: Array.from({ length: 10 }, () => new THREE.Vector3()) }, facC: { value: null }, facN: { value: null }, gndC: { value: null }, gndN: { value: null }, treeT: { value: null }, bareT: { value: null }, twigT: { value: null }, sun: { get value() { return globalThis.BerlinRender?.sun || NOON; } }, wake: { get value() { awake(); return wake; } }, wake2: { get value() { awake(); return wake2; } } };
const mats = {};
function array(d, srgb) { const t = new THREE.DataArrayTexture(d.data, d.size, d.size, d.depth); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; }
export function setArrays(a) { const old = [U.facC.value, U.facN.value, U.gndC.value, U.gndN.value]; setTimeout(() => old.forEach(t => t?.dispose()), 500); U.facC.value = array(a[0], true); U.facN.value = array(a[1], false); U.gndC.value = array(a[2], true); U.gndN.value = array(a[3], false); if (LOOK3D.deep) prepareWares(); }
const std = (name, extra) => { const m = new THREE.MeshStandardMaterial({ name, roughness: 0.9, metalness: 0, ...extra }); Object.assign(m.defines, { NO_METAL: '', NO_STATION: '' }); m.userData.outdoor = true; return m; };   // nothing here is metal, and no station lamp reaches it: LeanLight.js, StationLight.js
/** The colour of a roof in the data is the mean of the whole roof on an air photograph: red tiles and grey felt together came out pink. Flat roofs go back to grey felt, slopes that were reddish back to tiles, dark brown ones stay brown (seen on the oblique photographs of 2025: Berlin is red and grey). */
const ROOFC = `vec3 roofC(vec3 t, float up) { float l = dot(t, vec3(.3, .59, .11)), w = (t.r - .5 * (t.g + t.b)) / max(l, .02), slope = smoothstep(.978, .9, up), red = smoothstep(.07, .36, w), green = smoothstep(.05, .22, (t.g - max(t.r, t.b)) / max(l, .02));
  vec3 grey = l * vec3(.99, 1., 1.02) * mix(.72, .62, slope), felt = mix(grey, t, .22 + .5 * green), tile = vec3(.375, .125, .09) * clamp(l / .3, .55, 1.25); tile = mix(tile, t * vec3(1.25, 1.3, 1.35), smoothstep(3.6, 2.5, t.r / max(t.g, .004)) * smoothstep(.14, .08, l)); return mix(felt, mix(mix(grey, t, .45 + .4 * green), tile, red), slope); }\n`;
const HASH = 'float h1(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n';
/** Colours of window frames that a house can ask for by name (FRAMES in the shader; 0 = the frame as painted). LAMPS is shader, shared with districts/street.js: which light burns behind window w (column, storey) of the house hs (0 to 1) when a share of them is awake. rgb colour, a how bright (0 = dark). Two windows side by side are one
 * flat: some flats are out tonight, some storeys go to bed early. Every window has its own bedtime, so they go out one by one. stairs: one lamp for the whole stairwell, on for some minutes. */
export const FRAME = ['own', 'white', 'cream', 'brown', 'green', 'grey', 'black', 'ox'];
export const LAMPS = HASH + `const vec3 FRAMES[8] = vec3[8](vec3(.8), vec3(.82, .82, .79), vec3(.72, .63, .45), vec3(.19, .105, .055), vec3(.09, .155, .115), vec3(.27, .29, .3), vec3(.05, .052, .055), vec3(.25, .06, .045));
uniform vec4 wake; uniform vec2 wake2;
vec4 lampOf(vec2 w, float hs, float awk, float tm) { vec2 f = vec2(floor((w.x + floor(hs * 7.) + w.y) * .5), w.y); float a = h1(f * 1.7 + hs * 91.3 + .5), b = h1(w + hs * 57.1 + 3.1), c = h1(f.yx * 2.3 + hs * 33.7 + 9.1), e = h1(w.yx * 3.1 + hs * 17.9 + 5.7);
  if (b > awk * (.72 + .56 * h1(vec2(w.y + 2., hs * 71.))) * (a < .34 ? .3 : 1.36)) return vec4(0.); c = c * .8 + e * .2; float k = .38 + .72 * e * e;
  if (e > .93) return vec4(.40, .58, 1., .5 + .5 * h1(vec2(floor(tm * 2.6 + b * 40.), e)));   // television
  if (e < .012) return vec4(1., .32, .72, .8);
  return vec4(c < .3 ? vec3(1., .58, .25) : c < .6 ? vec3(1., .71, .41) : c < .82 ? vec3(1., .85, .64) : vec3(.88, .95, 1.), k); }
vec4 stairs(float hs) { return h1(vec2(mod(wake.w, 97.) + 3., hs * 213.)) < wake2.y ? vec4(1., .9, .66, .8) : vec4(0.); }
`;

// Behind a shop window: a room of one bay with shelves, a lit ceiling and things in the window, traced per pixel (no extra triangles).
const ROOM = `vec2 fuv(vec2 p, float r, float L) { vec2 uv = p / 8.; uv.y = ((r < 1. ? r : 1. + mod(r - 1., 7.)) + p.y - r) / 8.; uv.y = 1. - uv.y; return uv; }
vec3 shelf(vec2 q, float s, float k) { float rw = floor(q.y / .42), f = fract(q.y / .42); vec2 c = vec2(floor(q.x / .17), rw); float r = h1(c + s), hh = .45 + .42 * h1(c.yx + s + 4.); vec3 w = vec3(.46, .4, .33); if (q.y > 2.15) return w * 1.15; if (f < .07) return vec3(.3, .2, .12); vec3 it = f < hh && fract(q.x / .17) > .1 && r > .12 ? ware(h1(c + s + 9.)) * (.75 + .5 * f) : w * .5; return mix(mix(w * .55, ware(r), .35), it, k); }
// always drawn as from one spot in front of the middle of the window (SHOPEYE, CityWares.js): followed from the player's own eye, the narrow rooms seemed to change shape as you walked past
vec3 shopRoom(vec2 p, vec3 d, float s, float far, int kind, float mpp) {
  float k = smoothstep(26., 9., far), H = 3.1, W = 3., Z = 3.2 + 2.4 * h1(vec2(s, 2.)); d.xy += vec2(d.x < 0. ? -1e-3 : 1e-3, d.y < 0. ? -1e-3 : 1e-3); vec3 o = vec3(p, 0.), t3 = vec3((d.x > 0. ? W - o.x : -o.x) / d.x, (d.y > 0. ? H - o.y : -o.y) / d.y, Z / d.z); float t = min(t3.x, min(t3.y, t3.z)); vec3 h = o + d * t, c;
  float kd = kind == 1 || kind == 13 ? .9 : kind == 4 || kind == 9 || kind == 3 ? .7 : kind == 10 || kind == 12 || kind == 14 ? .5 : .1; vec3 warm = mix(vec3(1., .82, .6), vec3(.95, .97, 1.), step(.6, h1(vec2(s, 5.))));
  if (t == t3.y) { if (d.y > 0.) { vec2 g = abs(fract(vec2(h.x / 1.5, h.z / 1.4)) - .5); c = vec3(.5) + warm * 1.7 * step(g.x, .1) * step(g.y, .36); } else { vec2 g = fract(h.xz / .5); c = vec3(.34, .27, .2) * (.8 + .3 * h1(floor(h.xz / .5) + s)) * (.86 + .14 * step(.03, min(g.x, g.y))); } }
  else { vec2 q = t == t3.z ? h.xy : h.zy; float sd = t == t3.z ? s : s + 31.;
    if (kd < .34) c = shelf(q, sd, k);                                                       // a shop with shelves
    else if (kd < .56) { vec2 e = vec2(floor(q.x / 1.1), 1.), g = vec2(fract(q.x / 1.1) - .5, q.y - 1.6); c = vec3(.78, .76, .72); if (abs(g.x) < .3 && abs(g.y) < .42) { c = abs(g.x) > .27 || abs(g.y) > .39 ? vec3(.1) : mix(ware(h1(e + sd)), ware(h1(e * 3. + sd)), step(.5, h1(floor(vec2(g.x, g.y) * 9.) + sd))); } }   // a gallery
    else if (kd < .8) { c = q.y < 1.15 ? vec3(.2, .13, .08) * (.8 + .3 * step(.06, fract(q.x / .28))) : vec3(.42, .4, .36) * (.9 + .2 * h1(floor(vec2(q.x / .3 + .5 * mod(floor(q.y / .1), 2.), q.y / .1)))); if (t == t3.z && q.y > 1.5 && q.y < 2.1) c = shelf(vec2(q.x, q.y - .24), sd, k); }   // a café: panelling and tiles
    else { c = vec3(.62, .6, .57); if (q.y > .5 && q.y < 1.7) { float r = h1(vec2(floor(q.x / .07), sd)); c = ware(r * .9) * (.6 + .5 * fract(q.x / .07)); } else if (abs(q.y - 1.74) < .02) c = vec3(.1); }   // clothes on a rail
    if (t != t3.z) c *= .8; }
  c *= warm * (.62 + .38 * smoothstep(0., 2.6, h.y)) * mix(1., .62, h.z / Z);
  // the display: what this shop sells (CityWares.js), one row half a metre behind the glass, for a café the tables a little further in, and a darker row behind it
  float t1 = (kind == 9 ? 1.05 : .5) / d.z, t2 = (kind == 9 ? 2.1 : 1.15) / d.z, y0 = WY[kind]; vec3 lamp = warm * .85;
  if (t2 < t) { vec3 q = o + d * t2; if (q.x > .1 && q.x < W - .1) { vec4 g = goods(q.xy + vec2(.75, kind == 9 || kind == 1 ? 0. : -.16), kind, s + 7., mpp * 1.3); c = mix(c, g.rgb * lamp * .55, g.a); } }
  if (t1 < t) { vec3 q = o + d * t1; if (q.x > .06 && q.x < W - .06) { if (kind != 9 && kind != 14 && q.y < y0) c = vec3(.42, .38, .32) * warm * (.4 + .35 * q.y / y0); vec4 g = goods(q.xy, kind, s, mpp); c = mix(c, g.rgb * lamp * 1.15, g.a); } }
  return c;
}
`;
// Behind the other windows: somebody's room, with a lamp, a picture, a cupboard or books (of = 1: an office), and in front of it, 12 cm behind the glass, what hangs or stands in the window: curtains, a blind, half a net
// curtain, slats, now and then a plant. w = the opening (left, right, sill, top), s = which window. dress gives that cloth alone (a = how much of the view it takes); flat_ the whole, cl as in dress.
export const FLAT = `vec3 ware(float r) { return r < .2 ? vec3(.62, .16, .1) : r < .38 ? vec3(.75, .55, .2) : r < .54 ? vec3(.16, .3, .42) : r < .7 ? vec3(.7, .66, .56) : r < .85 ? vec3(.2, .36, .2) : vec3(.34, .18, .3); }
vec4 dress(vec2 p, float s, vec4 w, float of) { float hw = (w.y - w.x) * .5, u = abs(p.x - w.x - hw) / hw, v = (p.y - w.z) / (w.w - w.z), m = h1(vec2(s, 21.)), h = h1(vec2(s, 25.)), a = 0.; vec3 c = h1(vec2(s, 23.)) < .68 ? vec3(.88, .85, .78) : mix(ware(h1(vec2(s, 24.))), vec3(.55, .52, .47), .45) * 1.25; float fold = .82 + .18 * sin(p.x * 44. + 2. * sin(p.y * 2. + s));
  if (of > .5) return m > .62 ? vec4(vec3(.74, .74, .71) * (.86 + .14 * step(.3, fract(p.y / .12))), .62 * step(.85 * h, v)) : vec4(0.);
  if (m > .87) a = .8; else if (m > .62) a = .76 * smoothstep(.50, .56, u + .05 * sin(v * 3.1) * h); else if (m > .52) { a = .85 * step(.25 + .6 * h, v); fold = 1.; c = mix(c, vec3(.8, .77, .7), .5); } else if (m > .43) a = .5 * step(v, .42 + .2 * h) * (.8 + .2 * step(.5, fract(p.x * 9.))); c *= fold;
  if (h1(vec2(s, 31.)) < .2 && v < .5) { vec2 g = p - vec2(w.x + hw + (h1(vec2(s, 32.)) - .5) * 1.1 * hw, w.z); float R = .13 + .12 * h1(vec2(s, 33.)), r = length((g - vec2(0., .12 + R)) * vec2(1., .85)), t = atan(g.x, g.y - .12 - R); if (abs(g.x) < .075 - .02 * (1. - g.y / .13) && g.y < .13) return vec4(ware(h1(vec2(s, 34.))) * .8, .95); if (r < R * (.62 + .38 * abs(sin(t * 3.5 + s)))) return vec4(vec3(.1, .2, .06) * (.7 + .9 * h1(floor(g * 40.) + s)), .95); }
  return vec4(c, a); }
vec3 flat_(vec2 p, vec3 d, float s, vec4 w, float of, out float cl) {
  float hw = (w.y - w.x) * .5, H = max(2.9, w.w + .25), W = max(3.6, hw * 2. + .5), Z = 3.2 + 1.7 * h1(vec2(s, 3.)), r = h1(vec2(s, 11.)); d.xy += vec2(d.x < 0. ? -1e-3 : 1e-3, d.y < 0. ? -1e-3 : 1e-3); vec3 o = vec3(p.x - w.x - hw + W * .5, p.y, 0.), t3 = vec3((d.x > 0. ? W - o.x : -o.x) / d.x, (d.y > 0. ? H - o.y : -o.y) / d.y, Z / d.z); float t = min(t3.x, min(t3.y, t3.z)); vec3 h = o + d * t, c;
  vec3 wl = of > .5 ? vec3(.72, .73, .72) : r < .3 ? vec3(.74, .7, .62) : r < .5 ? vec3(.6, .68, .64) : r < .7 ? vec3(.8, .78, .73) : r < .85 ? vec3(.68, .5, .4) : vec3(.5, .58, .68);
  if (t == t3.y) c = d.y > 0. ? vec3(.86) + (of > .5 ? 1.6 * step(abs(fract(h.x / 1.8) - .5), .07) * step(abs(fract(h.z / 1.6) - .5), .4) : 2.6 * step(.5, h1(vec2(s, 12.))) * smoothstep(.34, .22, length(h.xz - vec2(W * (.3 + .4 * h1(vec2(s, 13.))), Z * .5)))) : vec3(.42, .28, .17) * (.8 + .3 * h1(floor(h.xz / vec2(.14, 1.3)) + s));
  else if (t == t3.z) { c = wl; vec2 g = abs(h.xy - vec2(1. + 1.4 * h1(vec2(s, 6.)), 1.65)); if (g.x < .4 && g.y < .3) c = g.x > .36 || g.y > .26 ? vec3(.1) : mix(ware(h1(vec2(s, 1.))), ware(h1(vec2(s, 2.))), step(h.y - 1.65, .5 * (h.x - 1.6))); else if (h.y < (r > .6 ? 2.05 : .95) && abs(h.x - W * (.3 + .4 * h1(vec2(s, 9.)))) < (r > .6 ? .55 : 1.)) c = ware(h1(vec2(s, 7.))) * .8; }
  else { c = wl * .86; if (h1(vec2(s, 8.)) > .45 && h.y < 2.1 && h.z > .9 && h.z < 2.5) c = fract(h.y / .34) < .1 ? vec3(.3, .2, .13) : ware(h1(vec2(floor(h.z / .07), floor(h.y / .34) + s))) * .75; }
  c *= .5 + .5 * smoothstep(0., 2.5, h.y); if (of < .5 && h1(vec2(s, 12.)) < .34) { vec3 L = vec3(W * (.25 + .5 * h1(vec2(s, 13.))), H - .5 - .5 * h1(vec2(s, 14.)), Z * (.3 + .4 * h1(vec2(s, 15.)))) - o; float q = dot(L, d) / dot(d, d); if (q < t && length((d * q - L) * vec3(1., 1.4, 1.)) < .11 + .1 * h1(vec2(s, 16.))) c = vec3(1.9); }   // the lamp over the table
  vec4 k = dress(p + d.xy * .12 / d.z, s, w, of); cl = k.a; return mix(c, k.rgb, cl);
}
`;
/** What you can only see from nearby (rooms behind the windows, tags, cracks in the asphalt) stops at 80 metres. A piece of the city that lies further away as a whole is drawn with a
 * program that does not know about it (deep = false): exactly the same picture, much less to carry per pixel. CityStream.js chooses; NEARBY leaves room for a camera behind the car. */
export const NEARBY = 110;
// Where the openings of a painted sheet lie, by sheet: left, right, sill, top in metres, and which of its eight columns are the stairwell (15 = none).
const OPEN = { 0: [0.98, 2.02, 0.7, 2.6, 2], 1: [0.66, 2.34, 0.95, 2.45, 3], 2: [0.75, 2.25, 0.95, 2.35, 4], 3: [0.66, 2.4, 1.05, 2.45, 1], 4: [0.75, 2.25, 0.4, 2.9, 3], 5: [0.27, 2.73, 0.8, 3.2, 15], 6: [0.66, 2.73, 0.68, 2.8, 15], 7: [0.9, 2.1, 0.95, 2.35, 15], 8: [0.85, 2.15, 0.72, 2.55, 3], 11: [0.93, 2.07, 0.68, 2.7, 4], 12: [1, 2, 0.75, 2.55, 3] };
const OPENA = { ...OPEN, 0: [0.66, 2.34, 0.48, 2.82, 3], 1: [0.46, 2.54, 0.8, 2.63, 3], 2: [0.42, 2.58, 0.77, 2.58, 15], 4: [0.23, 2.77, 0.27, 3.08, 15], 7: [0.62, 2.38, 1.04, 2.52, 15], 8: [0.66, 2.34, 0.48, 2.82, 3], 12: [0.84, 2.16, 0.66, 2.58, 3] };   // the sheets of Amsterdam (build_facades_ams.py)
const opening = (O, a) => `const vec4 WIN${a}[13] = vec4[13](${Array.from({ length: 13 }, (_, i) => `vec4(${(O[i] || O[0]).slice(0, 4).map(v => v.toFixed(2))})`)}); const float STAIR${a}[13] = float[13](${Array.from({ length: 13 }, (_, i) => (O[i] || O[5])[4].toFixed(1))});\n`;
const OPENING = opening(OPEN, '') + opening(OPENA, 'A') + 'uniform float ams;\n';
const DRYLIGHT = '{ reflectedLight.indirectSpecular *= .25; vec3 iD = reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse = mix(iD, vec3(dot(iD, vec3(.3, .5, .2))) * vec3(1.03, 1., .96), .6) * 2.2; }';
/** Light on the carriageway and the pavement. Wet: the sky by Fresnel, darker where the mirrored ray ends in a house (the picture of the tile knows where houses are), and in the evening long streaks of the nearest lamps, traffic lights and cars (lights()) and of the shop windows (glowT, read where the mirrored ray meets the glass). */
const WETLIGHT = `if (gWet < .01) { if (gR > .1) ${DRYLIGHT} }
else { vec3 vD = normalize(vWp - eye), nn = normalize(mix(vec3(0., 1., 0.), gN, max(gPud, .35))), rW = reflect(vD, nn); rW.y = max(rW.y, .015); float fdl = length(vWp - eye), blk = .45;
#ifdef DEEP
  { float rl = length(rW.xz), k = rl / rW.y; vec2 to = rW.xz / max(rl, .01); float b1 = smoothstep(.80, .54, texture2D(aoT, (vQ + to * min(19. * k, 46.)) / 500. + .5).r), b2 = smoothstep(.80, .54, texture2D(aoT, (vQ + to * min(9. * k, 24.)) / 500. + .5).r); blk = mix(blk, mix(.2 + .3 * b1 + .3 * b2, smoothstep(.35, .65, max(b1, b2)), gPud), smoothstep(105., 70., fdl)); }
#endif
  vec3 sp = reflectedLight.indirectSpecular; float sl = dot(sp, vec3(.3, .5, .2)); sp = mix(mix(sp, vec3(sl), .45), vec3(1.05, 1., .94) * sl * .32, blk); vec3 iD = reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse = mix(iD, vec3(dot(iD, vec3(.3, .5, .2))) * vec3(1.03, 1., .96), .6) * mix(2.2, 1.3, gPud); reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular * .25, sp * mix(vL.x < .5 && vC.w < 9.5 ? .62 : .95, 1.05, gPud), gWet);
#ifdef DEEP
  if (night > .02 && fdl < 80.) { float a2 = mix(.026, .0016, gPud), gJ2 = clamp(gJ * 6., 0., 1.), nv = max(-dot(nn, vD), .02), F0 = .03 + .97 * pow(1. - nv, 5.); vec3 sum = vec3(0.);
    for (int i = 0; i < 10; i++) { if (lampP[i].w <= 0.) break; vec3 L = lampP[i].xyz - vWp; float d2 = dot(L, L); L *= inversesqrt(d2); vec3 hv = normalize(L - vD); float nh = max(dot(nn, hv), 0.), q = nh * nh * (a2 - 1.) + 1.; sum += lampC[i] * lampP[i].w * min(a2 / (3.1416 * q * q) * (.03 + .97 * pow(1. - max(dot(hv, L), 0.), 5.)) / (4. * mix(nv, 1., .12)) / (d2 + 4.) * 60., .42 + .5 * gPud) * (.72 + .5 * gJ2); }
    vec2 rd = rW.xz / rW.y; vec3 g3 = vec3(0.); for (int i = 0; i < 3; i++) { vec2 w = vWp.xz + rd * (i == 0 ? .8 : i == 1 ? 1.7 : 2.7); vec2 fe = abs(w - eye.xz); float gf = 1. - smoothstep(44., 58., max(fe.x, fe.y)); vec2 gw = texture(glowT, (w - shopO) / 128.).rg; g3 += vec3(1., .77, .5) * (gw.r * gw.r * wake.y + gw.g * gw.g * wake2.x) * gf; }
    reflectedLight.indirectSpecular += (sum + g3 * F0 * .5) * night * gWet * smoothstep(80., 55., fdl); }
#endif
}`;
// The lights that a wet street mirrors in the evening: the ten that count most from where you stand, from the pictures that CityLife.js and CitySignals.js draw anyway. A light that drops out of the ten fades first.
const LAMP = { City_LampGlow: null, City_SignalLens: null, City_CarLights: null }, lampAt = { frame: -1, look: 0 }, LC = new THREE.Color();
function lights(r, scene, camera) {
  if (r.info.render.frame === lampAt.frame) return; lampAt.frame = r.info.render.frame; const P = U.lampP.value, C = U.lampC.value, now = performance.now(); if (U.night.value < 0.02 || SKYW.y < 0.01) { P[0].w = 0; return; }
  if (Object.values(LAMP).some(o => !o?.parent) && now > lampAt.look) { lampAt.look = now + 3000; scene.traverse(o => { if (o.isInstancedMesh && o.material.name in LAMP) LAMP[o.material.name] = o; }); }
  const E = U.eye.value, f = camera.matrixWorld.elements, L = []; for (const n in LAMP) { const o = LAMP[n]; if (!o?.parent || !o.visible) continue; const g = o.matrixWorld.elements, m = o.instanceMatrix.array, c = o.instanceColor?.array, lamp = n === 'City_LampGlow', car = n === 'City_CarLights';
    for (let i = 0; i < o.count; i++) { const k = i * 16, x = m[k + 12] + g[12], y = m[k + 13] + g[13], z = m[k + 14] + g[14], dx = x - E.x, dz = z - E.z, d = Math.hypot(dx, dz); if (d > 75 || d < 0.5 || (dx * -f[8] + dz * -f[10]) / d < 0.35) continue; let s = lamp ? 1 : car ? 0.4 : 0.3; if (c) { LC.fromArray(c, i * 3); if (!lamp && Math.max(LC.r, LC.g, LC.b) < 0.25) continue; if (car && LC.g < 0.4) s *= 0.3; } else LC.set(lamp ? '#ffca8a' : '#ffffff'); if (!lamp) { const q = Math.hypot(m[k + 8], m[k + 10]) || 1, a = -(m[k + 8] * dx + m[k + 10] * dz) / q / d; if (a < 0.1) continue; s *= a; }
      s *= 1 - Math.max(0, d - 50) / 25; L.push([s / (6 + d), x, y, z, s, LC.r, LC.g, LC.b]); } }
  L.sort((a, b) => b[0] - a[0]); const cut = L[10]?.[0] || 0; for (let i = 0; i < 10; i++) { const q = L[i]; if (!q) { P[i].w = 0; continue; } P[i].set(q[1], q[2], q[3], Math.max(1e-4, q[4] * Math.min(1, (q[0] - cut) / (q[0] * 0.3)))); C[i].set(q[5], q[6], q[7]); }
}
/** Walls in the shade take the brightness of the sky, not its blue: grey plaster stays grey (night: as it was). */
export const PLASTER = '{ vec3 al = max(diffuseColor.rgb, vec3(.004)), E = reflectedLight.indirectDiffuse / al; reflectedLight.indirectDiffuse = al * mix(E, dot(E, vec3(.3, .5, .2)) * vec3(1.02, 1., .97), .6 * (1. - night)); }';
/** How much is written on the walls and how dirty they are, by neighbourhood: [x, z, radius, how much] (wearAt in districts/streetdetail.js; here for the painted fronts of the whole city). */
export const ROUGH = [[900, 2300, 1900, 1], [1700, 3800, 1700, 0.9], [3100, 900, 1600, 0.85], [-2200, -3900, 1800, 0.7], [700, -2500, 1500, 0.55]];
const DIRTY = `uniform vec2 shopO; varying float vDirt; float dirtAt(vec2 p) { float w = p.x < -4000. ? .12 : .3; ${ROUGH.map(([x, z, r, k]) => `w = max(w, ${k.toFixed(2)} * clamp(1.5 - length(p - vec2(${x}., ${z}.)) / ${r}., 0., 1.));`).join(' ')} return w; }\n`;
function wallsMat(holes, deep = LOOK3D.deep) {
  const m = std(holes ? 'City_Rails' : 'City_Walls', { side: holes ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { night: U.night, time: U.time, facC: U.facC, facN: U.facN, gndC: U.gndC, gndN: U.gndN, ams: U.ams, sunW: U.sun, eye: U.eye, gaps: U.gaps, wake: U.wake, wake2: U.wake2 }, holes || !deep ? null : WARE);
    s.vertexShader = (holes || !deep ? '' : DIRTY) + 'attribute vec2 aU; attribute vec4 aK; attribute vec3 aT; varying vec2 vU; varying vec3 vT, vWn, vWp; flat varying vec3 vL; varying float vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU / 256.;' + (holes ? '' : ' if (position.y == 0.) { transformed.y -= 24.; vU.y -= .18; }') + ' vL = aK.xyz; vG = aK.w / 255.; vT = pow(mix(vec3(dot(aT, vec3(.3, .55, .15))), aT, aK.x > 13.5 && aK.x < 15.5 ? 1. : .74), vec3(1.9)); vWn = normal; vWp = (modelMatrix * vec4(position, 1.)).xyz;' + (holes || !deep ? '' : ' vDirt = dirtAt(vWp.xz - shopO);'));
    s.fragmentShader = (!holes && deep ? '#define DEEP\nvarying float vDirt;\n' : '') + 'precision highp sampler2DArray; uniform sampler2DArray facC, facN, gndC, gndN; uniform float night, time; uniform vec3 sunW, eye; varying vec2 vU; varying vec3 vT, vWn, vWp; flat varying vec3 vL; varying float vG; vec4 fN; float lit; vec3 litC; float shd; vec3 room; float inR; vec3 aptL, tagC; float aptK, tagK, shopOn;\n' + (holes ? HASH : LAMPS + OPENING) + ROOFC + (holes ? 'uniform vec4 gaps[12];\n' : deep ? WARES + FLAT + ROOM : '') + s.fragmentShader
      .replace('#include <color_fragment>', holes ? `
        if (vWp.y < 2.2) for (int i = 0; i < 12; i++) { if (gaps[i].z <= 0.) break; if (distance(vWp.xz, gaps[i].xy) < gaps[i].z) discard; }   // run down by a car (CityPhysics.js)
        { vec2 q = vec2(vU.x * 3., vU.y); float w = fwidth(q.x) * 1.2, bar = abs(fract(q.x / .13) - .5) * .13; float a = vL.x > 17.5 ? step(.86, q.y) + step(abs(q.y - .45), .06) + step(abs(fract(q.x / 1.6) - .5) * 1.6, .035) : 1. - smoothstep(.009, .009 + w, bar); a += step(.955, q.y) + step(q.y, .05); { float k = smoothstep(.05, .11, w); if (k > 0. && a < 1.) a = mix(a, step(.62, fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584))))), k); }   // far away a third of the dots: no moiré, no solid wall
          if (a < .4) discard; diffuseColor.rgb = vT; fN = vec4(.5, .5, .45, 0.); lit = 0.; shd = 1.; inR = 0.; }` : `
        { float L = vL.x; vec2 uv = vU / 8., dx = dFdx(uv), dy = dFdy(uv), fwU = (abs(dx) + abs(dy)) * 8.; bool near = L > 19.5; if (near) L -= 3.; if (L < 13. && L != 10.) { float r = floor(vU.y); uv.y = ((r < 1. ? r : 1. + mod(r - 1., 7.)) + vU.y - r) / 8.; } bool hedge = !near && L > 18.5; if (hedge) { uv = vU * 1.7 / 8.; L = 16.; }
          if (!near && L > 15.5) { vec3 An = abs(vWn); vec3 Wm = mod(vWp, 480.); uv = (An.y > .6 ? Wm.xz : An.x > An.z ? Wm.zy : Wm.xy) / 6.; dx = dFdx(uv); dy = dFdy(uv); if (abs(dx.x) + abs(dy.x) + abs(dx.y) + abs(dy.y) > 2.) dx = dy = vec2(.002); }
          uv.y = 1. - uv.y; vec4 c = textureGrad(facC, vec3(uv, L), dx, dy); bool own = true; vec3 t = vT; shd = 1.; inR = 0.; room = aptL = tagC = vec3(0.); aptK = tagK = 0.; shopOn = 1.; int Li = int(clamp(L, 0., 12.) + .5); float hs = vL.y / 251., col8 = mod(floor(vU.x), 8.), ofc = L > 4.5 && L < 6.5 ? 1. : 0.; bool up1 = vU.y >= 1., home = up1 || L > .5 && L != 4. && L != 5. && L != 11., stair = L < 12.5 && home && (col8 == (ams > .5 ? STAIRA[Li] : STAIR[Li]) || L > 2.5 && L < 3.5 && col8 == 6.) && h1(vec2(hs * 97., 8.)) < (L < .5 || L > 7.5 && L < 11.5 ? .35 : .9);
#ifdef DEEP
          { float far = length(vViewPosition); vec3 Nw = normalize(vWn), Tw = vec3(Nw.z, 0., -Nw.x), D = vWp - eye; float dn = max(-dot(D, Nw), far * .12); vec3 R3 = vec3(dot(D, Tw), D.y, dn) / far;
            bool deep = !near && L < 12.5 && L != 9. && L != 10. && far < 80. && abs(Nw.y) < .02; if (!(deep && c.a < .5)) { fN = textureGrad(facN, vec3(uv, L), dx, dy); } own = false;   // an opening reads its own, further on
            if (deep) {
              float row = floor(vU.y); vec2 p = vU;
              if (c.a < .5) {   // the opening lies back from the wall: look past its edge
                float dp = .19 * smoothstep(80., 45., far); vec2 of = clamp(vec2(R3.x / 3., R3.y / 3.4) / R3.z * dp, -.1, .1); p = vU + of; vec4 c2 = textureGrad(facC, vec3(fuv(p, row, L), L), dx, dy);
                if (c2.a < .5) { c = c2; fN = textureGrad(facN, vec3(fuv(p, row, L), L), dx, dy); if (far < 32. && fN.w > .35 && L != 5. && L != 6.) { float k = (1. - smoothstep(.12, .45, textureGrad(facN, vec3(fuv(p + of * .42, row, L), L), dx, dy).a)) * smoothstep(32., 20., far); if (k > .01) c.rgb = mix(c.rgb, textureGrad(facC, vec3(fuv(p + of * .42, row, L), L), dx, dy).rgb * (of.y > 0. ? .32 : .58), k); fN = mix(fN, vec4(.5, .5, .8, 0.), k); } vec3 S3 = vec3(dot(sunW, Tw), sunW.y, dot(sunW, Nw)); if (S3.z > .02) { vec2 q = p + clamp(vec2(S3.x / 3., S3.y / 3.4) / max(S3.z, .1) * dp, -.16, .16); shd = 1. - smoothstep(.35, .65, textureLod(facC, vec3(fuv(q, row, L), L), 0.).a); } }
                else { float side = textureLod(facC, vec3(fuv(vec2(p.x, vU.y), row, L), L), 0.).a; c = vec4(vec3(side > .5 ? .46 : of.y > 0. ? .3 : .6), .9); fN = vec4(.5, .5, .9, 0.); shd = side > .5 || of.y > 0. ? .25 : .8; }
              } else if (far < 16.) { vec2 g = vec2(vU.x * 3., vU.y * 3.4); float k = smoothstep(16., 6., far), a = texture(gndC, vec3(g * .55, 1.)).g / .49, b = texture(gndC, vec3(g.yx * .17, 1.)).g / .49; c.rgb *= mix(1., a * mix(1., b, .5), .5 * k); fN.xy += (texture(gndN, vec3(g * .55, 1.)).xy - .5) * .45 * k; }
              if (vU.y < 1. && vL.z > 3.5 && mod(vL.z, 2.) > .5 && fN.w > .3 && fN.z < .2 && far < 55. && (L < .5 || L == 4. || L == 5. || L == 11.)) { int kn = shopKind(vWp.xz + Tw.xz * (floor(p.x) + .5 - vU.x) * 3., floor((floor(p.x) + vL.y * 13.) / 2.)); shopOn = step(h1(vec2(floor(p.x) + vL.y * 7., 0.) + .5), kn == 4 || kn == 9 || kn == 5 ? wake2.x : wake.y); room = shopRoom(vec2(fract(p.x) * 3., p.y * 3.4), normalize(vec3(fract(p.x) * 3. - 1.5, p.y * 3.4 - 1.6, SHOPEYE)), floor(p.x) + vL.y * 13., far, kn, max(fwU.y * 3.4, fwU.x * 1.4)); inR = smoothstep(55., 38., far); c.rgb = mix(c.rgb, vec3(.012), inR); }
              else if (home && fN.w > .3 && fN.z < .2 && far < 46. && L != 9.) { float cl = 0.; vec2 wp = vec2(fract(p.x) * 3., (p.y - row) * 3.4); if (stair) aptL = vec3(.5, .47, .4) * (.7 + .3 * step(.5, fract(wp.y / 1.7 + wp.x * .35))); else aptL = flat_(wp, normalize(vec3(R3.xy, max(R3.z, .05))), floor(p.x) + row * 17. + floor(vL.y * 97.), ams > .5 ? WINA[Li] : WIN[Li], ofc, cl); aptK = smoothstep(46., 24., far); c.rgb = mix(c.rgb, aptL * mix(.06, .32, cl), aptK * .85); }
              else if (vU.y < 1. && c.a > .5 && mod(vL.z, 2.) > .5 && far < 40. && L < 4.5) {   // tags, one every fifteen metres or so
                vec2 q = vec2(vU.x * 3., vU.y * 3.4); float ce = floor(q.x / 2.3), r = h1(vec2(ce, floor(vL.y * 57.) + 3.)); if (r < .15) { vec2 g = vec2((fract(q.x / 2.3) - .5) * 4.6 / (.7 + .9 * h1(vec2(ce, 6.))), (q.y - 1.05 - .5 * h1(vec2(ce, 5.))) * 3.6); float f = .5 * sin(g.x * 7. + r * 90.) + .3 * sin(g.x * 17. + r * 400.) + .18 * sin(g.x * 29.), ln = smoothstep(.16, .06, abs(g.y - f)) * step(abs(g.x), .95) + smoothstep(.08, .02, abs(g.y + .9 + g.x * .12)) * step(abs(g.x), .8); tagC = r < .06 ? vec3(.02) : r < .09 ? vec3(.5, .52, .54) : r < .12 ? vec3(.04, .09, .4) : vec3(.4, .03, .05); tagK = min(ln, 1.) * .82 * smoothstep(40., 24., far); } }
              if (c.a > .5 && L != 5. && L != 6.) {   // dirt: what splashes up from the pavement, what runs down under the sills; in the rain the foot and the weather side (west) get darker, the wall right under a sill stays dry
                float gx = vU.x * 3., i7 = floor(gx * 7.), f7 = fract(gx * 7.), nx = mix(h1(vec2(i7, vL.y + 2.)), h1(vec2(i7 + 1., vL.y + 2.)), f7 * f7 * (3. - 2. * f7)), y = max(vWp.y, 0.), dk = smoothstep(75., 50., far), run = 0., dry = 0.; vec4 w = ams > .5 ? WINA[Li] : WIN[Li];
                if (home && !stair) { float fx = fract(vU.x) * 3., dy = w.z - (vU.y - row) * 3.4; if (dy > 0.) { float un = smoothstep(w.x - .14, w.x + .02, fx) * smoothstep(w.y + .14, w.y - .02, fx); run = un * exp(-dy * 1.5) * smoothstep(.3, .85, nx) * (.45 + .55 * smoothstep(.3, .0, min(fx - w.x, w.y - fx))); dry = un * smoothstep(.6, .1, dy); } }
                c.rgb *= 1. - (.40 * smoothstep(1., .0, y + .55 * nx) + .34 * run) * (.4 + .6 * vDirt) * dk * vec3(.92, 1., 1.07);
                if (bsW.y > .01) c.rgb *= 1. - bsW.y * dk * (.24 * smoothstep(1.5, .1, y + .8 * nx) + .15 * smoothstep(.1, .9, dot(Nw, vec3(-.9, 0., .43))) * (.5 + .5 * nx) * (1. - .8 * dry)); }
            } }
#endif
          if (own) fN = textureGrad(facN, vec3(uv, L), dx, dy);

          { float fr = fract(vL.z) * 16., fk = (1. - c.a) * (1. - smoothstep(.2, .5, fN.w)); if (!near && up1 && fk > .02 && (L < 2.5 || L > 7.5 && L < 8.5 || L > 10.5 && L < 12.5)) { if (fr < .5) { float h = h1(vec2(floor(vL.y) + 3., 77.)); fr = h < .72 ? 1. : h < .85 ? 2. : h < .94 ? 3. : 4.; } if (fr > 1.5) c.rgb = mix(c.rgb, dot(c.rgb, vec3(.33)) * FRAMES[int(clamp(fr + .1, 1., 7.))] * 1.35, fk * .9); } }
          if (L < .5 && vU.y < 1. && c.a < .4 && fN.w < .3) { float cn = floor(mod(vU.x, 8.)), h = h1(vec2(floor(vU.x) * 3. + 1., vL.y + 5.)); if (cn != 2. && cn != 5. && cn != 7.) { vec3 p = h < .2 ? vec3(.03, .06, .045) : h < .4 ? vec3(.028, .028, .03) : h < .55 ? vec3(.11, .018, .02) : h < .7 ? vec3(.13, .075, .04) : h < .85 ? vec3(.3, .28, .23) : vec3(.03, .055, .1); c.rgb = mix(vec3(dot(p, vec3(.3, .59, .11))), p, .72) * clamp(dot(c.rgb, vec3(.3, .59, .11)) / .045, .55, 1.25); } }   // every shop front its own paint
          float roof = step(13.5, L) * step(L, 15.5); if (roof > .5) t = roofC(t, vWn.y); else { float tl = dot(t, vec3(.3, .59, .11)), ts = max(t.r, max(t.g, t.b)) - min(t.r, min(t.g, t.b)); t = mix(t, vec3(tl) * vec3(1.005, 1.005, .99), .62 * (1. - smoothstep(.14, .34, ts / max(tl, .02) * .5)) * smoothstep(.12, .4, tl)) * 1.08; } c.rgb *= mix(vec3(1.), t * mix(1.5, 1.6, roof), roof > .5 ? 1. : c.a); c.rgb = mix(c.rgb, tagC, tagK);
          float st = mod(vL.z, 2.); float sh = mix(st > .5 ? .8 : .6, 1., smoothstep(0., st > .5 ? .34 : .8, vG)); c.rgb *= roof > .5 ? 1. : sh; if (hedge) { vec2 hq = (abs(vWn.y) > .5 ? vWp.xz : vec2(vWp.x + vWp.z, vWp.y)) / 1.3; vec3 lf = texture(gndC, vec3(hq, 7.)).rgb, l2 = texture(gndC, vec3(hq * 2.7 + .3, 7.)).rgb; c.rgb = lf * l2 * 9. * vec3(.62, .8, .5) * mix(.45, 1.1, vG); fN = vec4(texture(gndN, vec3(hq, 7.)).xy, .95, 0.); }
          if (bsW.x > .01) { float up = smoothstep(.3, .62, vWn.y), sn = texture(gndC, vec3(mod(vWp.xz, 480.) * .21, 8.)).g / .36; c.rgb = mix(c.rgb, vec3(.70, .745, .81), up * smoothstep(0., .3, bsW.x * 1.25 - .28 * sn)); fN.z = mix(fN.z, .9, up * bsW.x); }
          diffuseColor.rgb = c.rgb * mix(1., .8, bsW.y * roof); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .38 * night);   // by lamplight colours are paler
          // one light per window, by house and by hour
          lit = 0.; litC = vec3(0.); if (night > 0.) { vec2 cell = vec2(floor(vU.x) + vL.y * 7., floor(vU.y)); float r1 = h1(cell + .5), r2 = h1(cell.yx + 9.1 + vL.y); bool shop = vU.y < 1. && st > .5 && vL.z > 3.5 && (L < .5 || L > 3.5 && L < 5.5);
            if (shop) { lit = inR > .5 ? 0. : step(r1, wake.y) * (.45 + .4 * r2) * (.45 + .55 * clamp(vU.y * 1.6, 0., 1.)); litC = mix(vec3(1., .74, .46), vec3(.95, .96, 1.), step(.6, r2)); }
            else { vec4 lm = stair ? stairs(floor(hs * 40.) / 40.) : lampOf(vec2(floor(vU.x), floor(vU.y)), hs, min(1., night * 1.5) * (near ? .5 * (wake.x + wake.z) : ofc > .5 ? wake.z : wake.x), time); lit = lm.a; litC = lm.rgb; }
            lit *= fN.w * night; litC = mix(litC, litC * aptL * 2.1, aptK);
          if (near) { bool sh2 = L < 17.5 && fract(vU.y / 8.) * 8. > 2. && fract(vU.y / 8.) * 8. < 3.; if (sh2) { lit = fN.w * night * (.75 + .35 * r2); litC = vec3(1., .84, .62); } litC *= .16 + 1.5 * dot(c.rgb, vec3(.3, .5, .2)); } if (vL.z > 7.5) { lit = night * 1.5; litC = vec3(1., .9, .72); } } }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(fN.z, .04, 1.);')
      .replace('#include <normal_fragment_maps>', holes ? '' : `{ vec3 N = normalize(vWn), T = abs(N.y) > .985 ? vec3(1., 0., 0.) : normalize(abs(N.y) < .02 ? vec3(N.z, 0., -N.x) : vec3(-N.z, 0., N.x)), B = abs(N.y) < .02 ? vec3(0., 1., 0.) : cross(N, T) * (N.y > .985 ? 1. : 1.); vec2 n = (fN.xy * 2. - 1.) * clamp(1.25 - length(vViewPosition) / 130., 0., 1.) * smoothstep(.12, .3, fN.z); normal = normalize((viewMatrix * vec4(normalize(N + T * n.x + B * n.y), 0.)).xyz); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += litC * lit * 1.35 + room * inR * mix(.27, mix(.09, 1.1, shopOn), night);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= shd; reflectedLight.directSpecular *= shd; ${PLASTER}
        { float gl = smoothstep(.5, .1, roughnessFactor); if (gl <= 0.) reflectedLight.indirectSpecular *= .35; else { vec3 vD = normalize(vWp - eye), rW = reflect(vD, normalize(vWn)); float az = atan(rW.x, rW.z) * 5. + vL.y, sk = .34 + .2 * h1(vec2(floor(az), 3.)); sk = smoothstep(sk - .04, sk + .04, rW.y + vWp.y * .012);   // low down a pane shows the house across the street, higher up the sky
          float dl = 1. - night; vec3 across = mix(vec3(.17, .15, .125), vec3(.27, .235, .19), h1(vec2(floor(az), 7.))) * dl * .55; float fr = .06 + .94 * pow(1. - max(-dot(vD, normalize(vWn)), 0.), 5.);
          reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular * .35, mix(across * (fr * 1.6 + .02), reflectedLight.indirectSpecular * mix(.55, 1.05, smoothstep(.05, .8, vG)), sk), gl); } }`);
  };
  m.customProgramCacheKey = () => 'city-walls' + holes + deep; return m;
}
// kind → [layer, metres per repeat, r, g, b, roughness]
const K = []; const k = (i, l, t, r, g, b, ro = 0.93) => { K[i] = [l, t, r, g, b, ro]; };
k(0, 0, 3.2, 1.86, 1.86, 1.82, .88); k(8, 3, .92, .96, .94, .91, .9);   // 8 = the gutter: a row of small setts along the kerb
 k(1, 1, 3, .9, .89, .87); k(2, 2, 1.9, 1.12, 1.1, 1.07, .8); k(3, 3, 1.6, 1.05, 1.02, .99); k(4, 0, 3.2, 1.8, 1.76, 1.7); k(5, 1, 3, .82, .81, .79); k(6, 2, 1.9, 1.02, 1, .97, .85); k(7, 3, 1.6, 1.02, .95, .9);
k(10, 4, 1.05, 1.1, 1.08, 1.03); k(11, 5, 1.25, .84, .83, .81); k(12, 3, 1.6, 1.02, .98, .94); k(13, 2, 1.35, .9, .88, .85); k(14, 6, 2.0, .84, .79, .71); k(15, 0, 3, 1.5, 1.48, 1.46); k(16, 3, 1.3, 1.42, .74, .62); k(17, 3, 1.6, .95, .93, .9); k(18, 7, 2.2, .95, 1, .9); k(19, 6, 1.8, .62, .6, .56);
k(30, 0, 9, .1, .14, .13, .07); k(31, 1, 3, 1.75, 1.75, 1.7, .7); k(32, 1, 1.1, .74, .73, .71, .8); k(33, 1, 1.1, 1.12, 1.1, 1.06, .8); k(34, 1, 9, .95, .93, .9, .28); k(35, 6, 1.5, .5, .45, .4);
// Surfaces of PlaceMesh (SURF): here r, g, b is the colour itself, the picture only gives the grain.
k(36, 8, 1.1, .56, .45, .30, .97); k(37, 7, 1.7, .082, .155, .042, .95); k(38, 7, .9, .05, .15, .055, .9); k(39, 8, 1.4, .42, .15, .08, .95); k(40, 1, .8, .36, .10, .07, .85); k(41, 1, .8, .07, .16, .31, .85); k(42, 1, 1.6, .16, .16, .165, .9); k(43, 8, .7, .42, .39, .34, .95);
k(44, 1, 3, .05, .28, .34, .06); k(45, 1, 1.2, .33, .24, .16, .8); k(46, 8, .6, .15, .095, .055, .97); k(47, 8, 1.9, .23, .17, .11, .97); k(48, 1, 1, .7, .7, .68, .8); k(49, 1, .4, .55, .37, .11, .28); k(50, 1, 1, .035, .035, .035, .8); k(51, 1, .5, .29, .085, .065, .9);
const arr = (n, f) => `const ${n[0]} ${n[1]}[${K.length}] = ${n[0]}[${K.length}](${Array.from({ length: K.length }, (_, i) => f(K[i] || K[0])).join(',')});\n`, F = v => Number(v).toFixed(3);
const GCOMMON = 'precision highp sampler2DArray; uniform float ams; uniform sampler2DArray gndC, gndN; uniform sampler2D aoT; varying vec3 vWp; varying vec2 vQ; vec3 gN; float gR, gWet = 0., gPud = 0., gTr = 0., gDip = 0., gJ = 0.;\n' + HASH;
// Berlin asphalt: mended squares with a tar edge, cracks of a few millimetres, iron covers; chewing gum on the slabs. Fixed to the tile (vQ), up to 40 m away.
const WORN = `float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }
vec3 worn(vec3 c, vec2 p, float aa, float fd, inout float ro) {
  vec2 ce = floor(p / 9.), lo = (fract(p / 9.) - .5) * 9.; float r = h1(ce + .5), ed0 = 9., fade = smoothstep(75., 45., fd);
  if (r < .4) { float an = h1(ce + 7.) * 3.1416; lo += (vec2(h1(ce + 1.), h1(ce + 2.)) - .5) * 3.; lo = mat2(cos(an), sin(an), -sin(an), cos(an)) * lo; vec2 e = abs(lo) - vec2(.5 + 2.1 * h1(ce + 3.), .35 + .7 * h1(ce + 4.)); float ed = ed0 = max(e.x, e.y); c *= mix(1., r < .24 ? .74 : 1.14, (1. - smoothstep(-aa, aa, ed)) * fade); c = mix(c, vec3(.022), (1. - smoothstep(.018, .026 + aa, abs(ed))) * clamp(.05 / aa, 0., 1.) * .7 * fade); }
  if (r < .24) gDip = .13 * (1. - smoothstep(-.25, .05, ed0));
  if (fd < 34.) {
    ce = floor(p / 5.7); r = h1(ce + 51.); if (r < .34) { float an = h1(ce + 57.) * 3.1416, len = .8 + 1.5 * h1(ce + 52.); lo = (fract(p / 5.7) - .5) * 5.7; lo = mat2(cos(an), sin(an), -sin(an), cos(an)) * lo; if (abs(lo.x) < len && abs(lo.y) < .7) {   // a crack: a thread that wanders, with a side branch
      float x = lo.x * 1.7, i = floor(x), j = floor(x * 4.3), k = fract(x), q = fract(x * 4.3), y = .30 * (mix(h1(vec2(i, r * 91.)), h1(vec2(i + 1., r * 91.)), k * k * (3. - 2. * k)) - .5) + .07 * (mix(h1(vec2(j, r * 57.)), h1(vec2(j + 1., r * 57.)), q) - .5), w = (.0015 + .007 * h1(ce + 53.)) * (1. - abs(lo.x) / len), ds = abs(lo.y - y); if (r < .15 && lo.x > 0.) ds = min(ds, abs(lo.y - y - .55 * lo.x));
      c *= 1. - smoothstep(34., 16., fd) * (.72 * (1. - smoothstep(w, w + aa, ds)) * clamp(2. * w / aa, 0., 1.) + .10 * smoothstep(.07, .0, ds)); } }
    ce = floor(p / 15.); if (h1(ce + 31.) < .42) { lo = (fract(p / 15.) - .5) * 15. + (vec2(h1(ce + 32.), h1(ce + 33.)) - .5) * 8.; float l = length(lo), k = 1. - smoothstep(.33, .335 + aa, l); if (l < .5) { float w = step(.5, fract(lo.x / .07)) * step(.5, fract(lo.y / .07)), rim = smoothstep(.27, .275 + aa, l) * (1. - smoothstep(.295, .3 + aa, l)); vec3 iron = vec3(.105, .1, .095) * mix(.75 + .7 * w, 1., clamp(aa * 40., 0., 1.)) * (1. - .65 * rim); c = mix(c * (1. - .35 * (1. - smoothstep(.36, .46, l))), iron, k); ro = mix(ro, .46, k); } } }
  return c;
}
/** The carriageway: d = metres to the kerb, st = which street, m = metres from its middle, bu = traffic. Wheel tracks per lane, seams between two strips of asphalt, dirt and leaves in the gutter. */
vec3 road(vec3 c, vec2 p, float d, float m, float st, float bu, float fall, float fd, float aa, inout float ro) {
  c *= mix(vec3(.80, .81, .83), vec3(1.2, 1.17, 1.12), st); float soft = smoothstep(140., 60., fd), l = abs(fract(m / 3.3) - .5), rough = soft * bu > 0. ? vn(p * .31) * .6 + vn(p * 1.7 + 3.) * .4 : 0.;
  float tr = smoothstep(.13, .03, abs(l - .235)) * smoothstep(.5, 1.4, d) * bu * soft * mix(.5, 1., rough); gTr = tr; c *= 1. - .2 * tr; ro -= .16 * tr; c *= 1. - .13 * smoothstep(.09, .0, l) * smoothstep(.8, 1.5, d) * bu * soft * rough;
  if (fd < 45.) { float sm = abs(fract(m / 3.3 + .5) - .5) * 3.3, on = smoothstep(.50, .56, vn(p * .045 + 11. + st * 40.)) * smoothstep(1.2, 1.8, d) * step(.01, bu); c *= mix(1., .84 + .26 * h1(vec2(floor(m / 3.3), floor(st * 97.))), on * smoothstep(45., 30., fd)); c = mix(c, vec3(.028), (1. - smoothstep(.016, .026 + aa, sm)) * clamp(.045 / aa, 0., 1.) * on * .6 * smoothstep(45., 25., fd)); }
  if (fd < 30.) { vec2 ce = floor(p / 1.9); float r = h1(ce + 61.), pk = smoothstep(.5, .9, d) * smoothstep(2.5, 1.9, d); if (r < .05 + .30 * pk + .10 * bu * smoothstep(.12, .0, l)) { vec2 o = (fract(p / 1.9) - .5) * 1.9 + (vec2(h1(ce + 62.), h1(ce + 63.)) - .5) * .9; float R = .05 + .17 * h1(ce + 64.), a = atan(o.y, o.x), q = length(o) + R * .22 * sin(a * 3. + r * 200.) + R * .1 * sin(a * 7. + r * 90.), k = smoothstep(R, R * .35, q) * smoothstep(30., 18., fd); c *= 1. - .42 * k; ro -= .14 * k; } }   // oil: where cars are parked and in the middle of the lane
  float e = smoothstep(1.15, .05, d + (vn(p * .8) - .5) * .9); c = mix(c, c * vec3(.60, .555, .49), e * .8 * smoothstep(200., 90., fd)); ro += .06 * e;
  if (fd < 40. && e > .05) { vec2 g = mat2(.8, .6, -.6, .8) * p * 8.5, ce = floor(g), o = fract(g) - .5 - (vec2(h1(ce + 5.), h1(ce + 7.)) - .5) * .5; float r = h1(ce + 2.), an = r * 90., lf = step(1. - e * (.02 + .5 * fall), r) * step(length(mat2(cos(an), sin(an), -sin(an), cos(an)) * o * vec2(1., 1.9)), .3); c = mix(c, mix(vec3(.16, .085, .03), vec3(.30, .19, .05), h1(ce + 9.)) * mix(.55, 1.1, fall), lf * .85 * smoothstep(40., 22., fd)); }
  return c;
}
/** The pavement: slabs that were not all laid in the same year, the worn way in the middle, dirt along the kerb. */
vec3 pave(vec3 c, vec2 p, float d, float shade, float fd) {
  float f = smoothstep(90., 40., fd); if (f <= 0.) return c; float r = vn(p * .22) * .55 + vn(p * 1.1 + 4.) * .45; c *= mix(1., mix(.86, 1.12, r), f); c = mix(c, c * vec3(.74, .72, .68), f * .8 * smoothstep(.55, .0, d + (r - .5) * .5));
  c = mix(c, c * vec3(.80, .79, .76), f * smoothstep(.62, .45, shade + (r - .5) * .12)); return c;
}
vec3 gum(vec3 c, vec2 p, float aa, float fd) { vec2 ce = floor(p / .42); float r = h1(ce + 3.); if (r < .17) { float l = length((fract(p / .42) - .5) * .42 + (vec2(h1(ce + 5.), h1(ce + 6.)) - .5) * .26), R = .01 + .018 * h1(ce + 8.); c *= mix(1., r < .1 ? .72 : 1.18, (1. - smoothstep(R, R + .004 + aa, l)) * clamp(R / aa, 0., 1.) * smoothstep(12., 6., fd)); } return c; }
`;
/** Everything PlaceMesh.js builds: plain colours with a little wear. */
export function thingMat() {
  if (mats.thing) return mats.thing; const m = std('City_Things', { roughness: 0.78, envMapIntensity: 0.8 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { gndC: U.gndC }); s.vertexShader = 'attribute vec3 aT; varying vec3 vT, vWp, vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = pow(aT, vec3(2.2)); vWn = normal; vWp = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray gndC; varying vec3 vT, vWp, vWn;\n' + s.fragmentShader.replace('#include <color_fragment>', '{ vec3 a = abs(vWn); vec2 q = a.y > .6 ? vWp.xz : a.x > a.z ? vWp.zy : vWp.xy; float g = texture(gndC, vec3(mod(q, 480.) * .9, 1.)).g / .49; diffuseColor.rgb = vT * mix(1., g, .35) * mix(.8, 1., smoothstep(0., .5, vWp.y - floor(vWp.y / 1000.) * 1000.)); }'); };
  m.customProgramCacheKey = () => 'city-things'; return (mats.thing = m);
}
/** Railway cutting (CutMesh.js): ballast between the tracks, grass and earth on the slopes, concrete at the edge of a bridge. */
export function cutMat() {
  if (mats.cut) return mats.cut; const m = std('City_Cutting', { roughness: 0.95 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gndC: U.gndC }); s.vertexShader = 'attribute float aS; varying float vS; varying vec3 vWp, vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS; vWn = normal; vWp = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray gndC; varying float vS; varying vec3 vWp, vWn;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      { vec2 q = vWp.xz; vec3 n = normalize(vWn); float grain = texture(gndC, vec3(q * .23, 8.)).g / .36, big = texture(gndC, vec3(q * .021, 1.)).g / .49; vec3 c;
        if (vS > 2.5) { vec3 a = vec3(dot(texture(gndC, vec3(q / 3.2, 0.)).rgb, vec3(.333))) * vec3(1.9, 1.86, 1.8) * mix(1., big, .5); c = vS > 4.5 ? vec3(9., 8.4, 7.) : vS > 3.5 ? vec3(.62) * mix(.8, 1., grain) : a; }
        else if (vS > .75) { vec2 w = vS > 1.5 ? q : vec2(abs(n.x) > abs(n.z) ? q.y : q.x, vWp.y); c = texture(gndC, vec3(w / 3., 1.)).rgb * mix(vec3(.95, .92, .86), vec3(.62, .6, .56), smoothstep(.4, 1.1, texture(gndC, vec3(w.x * .35, w.y * .06, 8.)).g / .36)); if (vS > 1.5) c *= .5; }
        else { vec3 st = texture(gndC, vec3(q / 1.5, 6.)).rgb * vec3(.62, .57, .52), gr = texture(gndC, vec3(q / 2.1, 7.)).rgb * vec3(2., 1.85, 1.6) * mix(1., grain, .35), so = texture(gndC, vec3(q / 2.4, 8.)).rgb; float t = smoothstep(.12, .42, vS + (grain - 1.) * .1); c = mix(mix(gr, so, smoothstep(.95, 1.5, big * grain)), st, t); }
        diffuseColor.rgb = c * mix(.62, 1., smoothstep(-7., 0., vWp.y)); }`);
  };
  m.customProgramCacheKey = () => 'city-cut'; return (mats.cut = m);
}
export function groundMat(cover, ao, street, cut = null, deep = LOOK3D.deep) {   // one per tile: the pictures differ, the program is shared
  const m = std(street ? 'City_Street' : 'City_Ground', { depthWrite: false }); if (street && deep) m.onBeforeRender = lights;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gndC: U.gndC, gndN: U.gndN, ams: U.ams, aoT: { value: ao }, covT: { value: cover }, time: U.time, rain: U.rain, night: U.night, eye: U.eye, cutT: { value: cut } }, street && deep ? { glowT: WARE.glowT, shopO: WARE.shopO, wake: U.wake, wake2: U.wake2, lampP: U.lampP, lampC: U.lampC } : null);
    s.vertexShader = (street ? 'uniform float ams; attribute float aS; flat varying vec4 vC; flat varying vec3 vL;\n' + arr(['vec3', 'KL'], q => `vec3(${F(q[0])},${F(1 / q[1])},${F(q[5])})`) + arr(['vec3', 'KC'], q => `vec3(${F(q[2])},${F(q[3])},${F(q[4])})`) : '') + 'varying vec3 vWp; varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz; vWp = (modelMatrix * vec4(position, 1.)).xyz;' + (street ? 'int ki = int(aS + .5); vC = vec4(KC[ki], aS); vL = KL[ki]; if (ams > .5) vL.y *= vL.x == 3. ? .37 : vL.x == 5. ? .667 : 1.;' : ''));
    s.fragmentShader = (street && deep ? '#define DEEP\n' : '') + (cut ? 'uniform sampler2D cutT;\n' : '') + GCOMMON + (street ? WORN : '') + (street ? 'flat varying vec4 vC; flat varying vec3 vL; uniform float time, rain, night; uniform vec3 eye;\n' + (deep ? 'uniform sampler2D glowT; uniform vec2 shopO, wake2; uniform vec4 wake;\n' : '') : 'uniform sampler2D covT;\n') + s.fragmentShader
      .replace('#include <color_fragment>', street ? `
        vec2 q = vWp.xz; float kind = vC.w; vec4 a0 = texture2D(aoT, vQ / 500. + .5);
        if (kind > 29.5 && kind < 30.5) {   // water lies lower: look down into the basin
          vec3 d = normalize(vWp - eye); vec2 h = d.xz / max(-d.y, .02) * mix(.8, 1.45, ams); float hl = length(h), wet = texture2D(aoT, (vQ + h) / 500. + .5).g; if (hl > 60.) wet = 1.; float cal = clamp(14. / (hl + 8.), .12, 1.); vec2 w = q + h;
          vec2 r = vec2(sin(w.x * 1.3 + time * .9) + sin(w.y * 2.1 - time * 1.1 + w.x * .6), cos(w.y * 1.7 + time * .8) + sin(w.x * 2.6 + time * 1.3)) * .012 + (textureLod(gndN, vec3(w * .11 + time * .012, 6.), 1.).xy - .5) * .16; r *= cal; gN = vec3(r.x, 1., r.y); gR = .07;
          diffuseColor.rgb = vec3(.030, .046, .040); if (wet < .45) { vec4 st = texture(gndC, vec3((q + h * .5) * .5, ams > .5 ? 3. : 2.)); diffuseColor.rgb = st.rgb * mix(.55, .26, ams); gR = .9; gN = vec3(0., 1., 0.); }
        } else {
          vec2 p = q * vL.y; if (ams < .5 && kind > 9.5 && kind < 10.5) p = mat2(.7071, .7071, -.7071, .7071) * p; vec4 c = texture(gndC, vec3(p, vL.x)); vec3 n = texture(gndN, vec3(p, vL.x)).xyz * 2. - 1.; gJ = c.g;
          float big = texture(gndC, vec3(q * .021, 1.)).g / .49, mid = texture(gndC, vec3(q.yx * .083 + .3, 8.)).g / .36; c.rgb *= mix(1., big * mix(1., mid, .5), kind < 9.5 ? .55 : .42);
          if (kind > 30.5 && kind < 31.5) c.rgb = mix(vec3(.40), vec3(.74), smoothstep(.42, .72, mid));   // paint, a little worn
          diffuseColor.rgb = c.rgb * vC.rgb; gN = vec3(n.x, n.z, -n.y); gR = vL.z;
          if (kind > 35.5) {   // pitches, sand, water, wood (PlaceMesh.js)
            float gr = dot(texture(gndC, vec3(p, vL.x)).rgb, vec3(.3, .55, .15)) / (vL.x > 7.5 ? .36 : vL.x > 6.5 ? .29 : .49), am = kind > 47.5 && kind < 48.5 ? .25 : .8; diffuseColor.rgb = vC.rgb * mix(1., gr, am) * mix(1., mid, .25);
            if (kind < 37.5 && kind > 36.5) diffuseColor.rgb *= mix(.88, 1.14, smoothstep(.46, .54, abs(fract(q.x / 11.) - .5) * 2.));
            if (kind > 44.5 && kind < 45.5) { float b = (q.x * .8 + q.y * .6) / .15, w = fwidth(b); diffuseColor.rgb *= (.8 + .4 * h1(vec2(floor(b), 2.))) * mix(1., .35, (1. - smoothstep(.04, .04 + w, abs(fract(b) - .5) * 2. - .9 + .04)) < .5 ? 1. - clamp(w, 0., 1.) : 0.); }
            if (kind > 43.5 && kind < 44.5) { vec2 r = (textureLod(gndN, vec3(q * .4 + time * .05, 6.), 1.).xy + textureLod(gndN, vec3(q.yx * .27 - time * .04, 6.), 1.).xy - 1.) * .35; gN = normalize(vec3(r.x, 1., r.y)); diffuseColor.rgb *= .85 + .5 * smoothstep(.02, .2, length(r)); }
          }
          float fd = length(vWp - eye), aa = max(fwidth(vQ.x), fwidth(vQ.y)) + .0015;
          if (vL.x < .5 && kind < 9.5) { diffuseColor.rgb = road(diffuseColor.rgb, vQ, a0.b * 12.75, a0.a * 15.94, fract(a0.g / .1505 * .999), a0.a > .98 ? 0. : a0.g > .148 ? 1. : .35, bsW.w, fd, aa, gR);
#ifdef DEEP
            if (fd < 22.) { vec3 sp = vec3(q * 1.37, 0.); diffuseColor.rgb *= mix(1., clamp(texture(gndC, sp).g / max(textureLod(gndC, sp, 7.).g, .02), .45, 1.9), .55 * smoothstep(22., 8., fd)); }
#endif
          }
          if (kind > 9.5 && kind < 17.5) diffuseColor.rgb = pave(diffuseColor.rgb, vQ, a0.b * 12.75, a0.r, fd);
          if (kind > 32.5 && kind < 33.5 && fd < 30.) { float j = abs(fract(q.x * .8 + q.y * .6) - .5) * 1.; diffuseColor.rgb *= mix(1., .55, (1. - smoothstep(.006, .012 + aa, .5 - j)) * clamp(.02 / aa, 0., 1.)) * mix(.86, 1.1, h1(vec2(floor(q.x * .8 + q.y * .6 + .5), 4.))); }
#ifdef DEEP
          { if (vL.x < .5 && kind < 9.5 && fd < 75.) diffuseColor.rgb = worn(diffuseColor.rgb, vQ, aa, fd, gR); else if (kind > 9.5 && kind < 13.5 && fd < 12.) diffuseColor.rgb = gum(diffuseColor.rgb, vQ, aa, fd); }
#endif
        }
        diffuseColor.rgb *= mix(1., a0.r, .3);
        if ((kind < 29.5 || kind > 30.5) && (bsW.x > .01 || bsW.y > .01)) {   // wet or snow
          float fdw = length(vWp - eye), dk = a0.b * 12.75, asph = vL.x < .5 && kind < 9.5 ? 1. : 0., wt = bsW.y * (kind > 43.5 && kind < 44.5 ? 0. : 1.), nz = vn(vQ * .23) * .65 + vn(vQ * .9 + 7.) * .35 + (kind < 9.5 ? .13 * smoothstep(1.4, .1, dk) : 0.);
          if (wt > .01) { float fade = smoothstep(90., 60., fdw), damp = 0., hold = kind < 13.5 || kind > 35.5 && kind < 43.5 ? 0. : .12;
#ifdef DEEP
            // where water stands: h = lie of the ground, lower at the kerb, in wheel tracks, in mended squares and in the joints between stones. It dries from the edges inwards
            float h = nz * .72 + vn(vQ * 3.3 + 3.) * .28, low = asph > .5 ? .25 * smoothstep(1.15, .2, dk) + .10 * gTr + gDip : kind < 9.5 ? .16 * smoothstep(1.15, .2, dk) : .05 * smoothstep(.7, .1, dk) + .02; if (asph < .5 && fdw < 40.) low += .22 * clamp(1. - gJ / max(textureLod(gndC, vec3(vQ * vL.y, vL.x), 7.).g, .01), -.5, 1.) * smoothstep(40., 15., fdw);
            if (asph > .5) low += .025 * clamp(gJ * 16. - 1., -1., 1.) * smoothstep(30., 8., fdw); float lvl = h + low - hold - .80 - .25 * (1. - wt); gPud = smoothstep(.0, .035, lvl) * fade; damp = smoothstep(-.13, .0, lvl); gWet = clamp((wt - (1. - wt) * 1.6 * (1. - h)) * 1.6 + damp * wt, 0., 1.); if (kind > 9.5 && kind < 17.5) gWet *= mix(.3, 1., smoothstep(.50, .60, a0.r + (h - .5) * .1));   // the foot of a house keeps the pavement dry
#else
            gPud = smoothstep(.70, .77, nz - hold) * smoothstep(.35, .9, wt) * fade; gWet = wt;
#endif
            float dull = gR > .5 ? 1. : .4; diffuseColor.rgb *= mix(1., .54, gWet * dull) * mix(1., .80, damp * dull * wt) * mix(1., .62, gPud); gR = mix(gR, .40 - .07 * gTr, gWet * .92); gR = mix(gR, .05, gPud); gN = mix(gN, vec3(0., 1., 0.), .45 * gWet);
            if (gPud > .01) { vec2 rp = vec2(0.);
#ifdef DEEP
              if (rain > .02 && fdw < 18.) for (int i = 0; i < 2; i++) { vec2 g = vQ * 3.4 + float(i) * 17.3, ce = floor(g); float ph = fract(time * 1.5 + h1(ce + 5.)), r = h1(ce + floor(time * 1.5 + h1(ce + 5.))); if (r < rain * .8) { vec2 l = fract(g) - .5 - (vec2(h1(ce + 2.), h1(ce + 3.)) - .5) * .5; float dd = length(l), w = dd - ph * .42; rp += l / max(dd, .01) * sin(w * 60.) * smoothstep(.08, .0, abs(w)) * (1. - ph) * .16 * smoothstep(18., 7., fdw); } }
#endif
              gN = normalize(mix(gN, vec3(rp.x, 1., rp.y), gPud)); } }
          if (bsW.x > .01) { float road = kind < 9.5 ? 1. : 0., walk = kind > 9.5 && kind < 13.5 ? 1. : 0., k = smoothstep(.0, .35, bsW.x * 1.15 - nz * (road > .5 ? 1.95 : walk > .5 ? 1.35 : .25)) * (road > .5 ? .7 : .94); vec3 sc = mix(vec3(.40, .425, .46), vec3(.30, .30, .30), road * .6 + walk * .25) * mix(.88, 1.08, vn(vQ * 5.)); diffuseColor.rgb = mix(diffuseColor.rgb, sc, k); gR = mix(gR, .9, k); gN = normalize(mix(gN, vec3((vn(vQ * 3.) - .5) * .35, 1., (vn(vQ * 3. + 9.) - .5) * .35), k)); }
        }` : `
        vec2 q = vWp.xz; vec4 cv = texture2D(covT, vec2(vQ.x / 500. + .5, vQ.y / 500. + .5)); float a0 = texture2D(aoT, vQ / 500. + .5).r; vec2 w = vec2(fwidth(cv.r), fwidth(cv.g)) + .06;
        vec3 big = texture(gndC, vec3(q * .019, 7.)).rgb / .30; float grain = texture(gndC, vec3(q * .23, 8.)).g / .36;
        float g = smoothstep(.5 - w.x, .5 + w.x, cv.r + (grain - 1.) * .18), pth = smoothstep(.5 - w.y, .5 + w.y, cv.g), so = smoothstep(.4, .6, cv.b + (grain - 1.) * .2);
        vec4 c = texture(gndC, vec3(q / 2.6, 1.)); vec3 n = texture(gndN, vec3(q / 2.6, 1.)).xyz; c.rgb *= vec3(.80, .785, .76);
        if (g > .01) { vec4 c2 = texture(gndC, vec3(q / 2.1, 7.)); c2.rgb *= mix(vec3(1.), big, .55) * mix(1., grain, .35) * vec3(2.15, 2.0, 1.75); float dry = smoothstep(.95, 1.35, texture(gndC, vec3(q * .031 + .37, 8.)).g / .36 * mix(1., grain, .3)); c2.rgb = mix(c2.rgb, c2.rgb * vec3(1.5, 1.16, .82), dry * .75); c = mix(c, c2, g); n = mix(n, texture(gndN, vec3(q / 2.1, 7.)).xyz, g); }
        if (so > .01) { c = mix(c, texture(gndC, vec3(q / 2.4, 8.)), so); n = mix(n, texture(gndN, vec3(q / 2.4, 8.)).xyz, so); }
        if (pth > .01) { c = mix(c, texture(gndC, vec3(q / 1.7, 6.)) * vec4(.92, .9, .84, 1.), pth); n = mix(n, texture(gndN, vec3(q / 1.7, 6.)).xyz, pth); }
        n = n * 2. - 1.; gN = vec3(n.x, n.z, -n.y); gR = .95; float bare = 1. - bsW.z; if (g > .01) { float lm = dot(c.rgb, vec3(.3, .6, .1)); c.rgb = mix(c.rgb, lm * vec3(1.22, 1.02, .52), g * (.5 * bare + .25 * bsW.w)); float lf = texture(gndC, vec3(q * .83 + .2, 8.)).g / .36 * texture(gndC, vec3(q * 2.3, 6.)).g / .4; c.rgb = mix(c.rgb, mix(vec3(.30, .15, .035), vec3(.38, .24, .05), fract(lf * 7.)), smoothstep(1.02, 1.3, lf * (.75 + .5 * bsW.w)) * bsW.w * .8); }
        diffuseColor.rgb = c.rgb * mix(1., a0, .3) * mix(1., .72, bsW.y); gR = mix(gR, .6, bsW.y);
        if (bsW.x > .01) { float k = smoothstep(.0, .3, bsW.x * 1.2 - grain * .22 - pth * .28); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.40, .425, .465) * mix(.9, 1.08, grain * .5), k); gN = normalize(mix(gN, vec3(gN.x * .5, 1., gN.z * .5), k)); }`)
      .replace('#include <emissivemap_fragment>', street && deep ? `if (night > 0.) { vec2 fe = abs(vWp.xz - eye.xz); float gf = 1. - smoothstep(42., 56., max(fe.x, fe.y)); if (gf > 0.) { vec2 gw = texture(glowT, (vWp.xz - shopO) / 128.).rg; totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .77, .5) * (gw.r * wake.y + gw.g * wake2.x) * night * gf * 2.1; } }` : '')
      .replace('void main() {', cut ? 'void main() { if (texture2D(cutT, vQ / 500. + .5).r > .5) discard;' : 'void main() {')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(normalize(mix(vec3(0., 1., 0.), gN, gR < .1 ? 1. : gPud > .1 ? .9 : clamp(1. - length(vViewPosition) / 55., 0., 1.) * .8)), 0.)).xyz);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= ' + (street ? 'a0.r' : 'a0') + '; ' + (street ? WETLIGHT : 'if (gR > .1) ' + DRYLIGHT)).replace('#include <common>', street && deep ? '#include <common>\nuniform vec4 lampP[10]; uniform vec3 lampC[10];' : '#include <common>');
  };
  m.customProgramCacheKey = () => 'city-ground' + street + !!cut + deep; return m;
}
export const walls = () => (mats.walls ||= wallsMat(false)), wallsFar = () => (walls(), LOOK3D.deep ? (mats.wallsFar ||= wallsMat(false, false)) : mats.walls), rails = () => (mats.rails ||= wallsMat(true));

// Far trees: one quad each, turned towards you; the near ones are real (CityLife). Between treeNear − treeBand and treeNear the one dissolves into the other, pixel by pixel: every pixel shows
// exactly one of the two. Both are measured from where the camera is NOW, so a tree is never missing between two refills of the near ones.
const DITHER = 'float treeDots() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }\n';
export function treesMat() {
  if (mats.trees) return mats.trees; const m = new THREE.MeshLambertMaterial({ name: 'City_TreesFar', alphaTest: 0.42, side: THREE.DoubleSide }); m.userData.outdoor = true;
  if (!U.bareT.value) { const t = U.bareT.value = new THREE.TextureLoader().load(new URL('/assets/city/tex/trees_bare.webp', location.href).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; } if (!U.treeT.value) { const t = U.treeT.value = new THREE.TextureLoader().load(new URL('/assets/city/tex/trees.webp', location.href).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { treeT: U.treeT, bareT: U.bareT, eye: U.eye, treeNear: U.treeNear, treeBand: U.treeBand });
    s.vertexShader = 'attribute vec4 iA; attribute float iS; uniform vec3 eye; uniform float treeNear, treeBand; varying vec2 vU; varying float vTn, vTs, vTy, vTf;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 wb = (modelMatrix * vec4(iA.x, 0., iA.y, 1.)).xyz; vec2 to = eye.xz - wb.xz; float dd = length(to); to /= max(dd, .01); vec3 objectNormal = normalize(vec3(to.x + to.y * position.x * 1.2, .25 + position.y * .9, to.y - to.x * position.x * 1.2));`)
      .replace('#include <begin_vertex>', `vTf = smoothstep(treeNear - treeBand, treeNear, dd); float keep = step(.001, vTf); float ry = fract(iA.x * 7.31 + iA.y * 3.17); vec3 transformed = vec3(iA.x, -.05, iA.y) + (vec3(to.y, 0., -to.x) * position.x * (ry > .5 ? 1. : -1.) * iA.w * 1.12 + vec3(0., position.y * iA.z, 0.)) * keep;
        vU = vec2((mod(iS, 4.) + position.x + .5) / 4., 1. - (floor(iS / 4.) + 1. - position.y) / 3.); vTn = .82 + ry * .32; vTs = abs(iS - 6.) < .5 ? 1. : 0.; vTy = position.y;`);
    s.fragmentShader = DITHER + 'uniform sampler2D treeT, bareT; varying vec2 vU; varying float vTn, vTs, vTy, vTf;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if (vTf < .999 && treeDots() >= vTf) discard; vec4 tc = texture2D(treeT, vU); float tl = dot(tc.rgb, vec3(.3, .6, .1)); diffuseColor = vec4(mix(vec3(tl) * vec3(.98, 1., .9), tc.rgb, .58) * vTn * .64, tc.a); if (vTs < .5) { vec2 tq = floor(vU * vec2(420., 315.)); float th = fract(sin(dot(tq, vec2(12.99, 78.23))) * 43758.5); diffuseColor.rgb = mix(diffuseColor.rgb, tl * mix(vec3(2.1, 1.25, .3), vec3(1.9, .75, .2), step(.98, vTn)), bsW.w * .85 * step(.25, tc.g * 3.)); if (th > bsW.z * 1.02) { vec4 bt = texture2D(bareT, vU); diffuseColor = vec4(mix(bt.rgb * vTn * 1.5, vec3(.5, .53, .57), bsW.x * .55 * smoothstep(.2, .7, vTy)), bt.a * 1.25); } else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .48, .53), bsW.x * .7); } else { diffuseColor.rgb = mix(vec3(tl), diffuseColor.rgb, .55) * .72; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .48, .53), bsW.x * .55 * vTy); }').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;');
  };
  m.customProgramCacheKey = () => 'city-trees2'; return (mats.trees = m);
}
// Crowns close by: leaf cards, lit as one volume.
export function crownsMat() {
  const m = new THREE.MeshLambertMaterial({ name: 'City_Crowns', alphaTest: 0.45, side: THREE.DoubleSide }); m.userData.outdoor = true; const t = m.map = new THREE.TextureLoader().load(new URL('/assets/city/tex/leaves.webp', location.href).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const w = U.twigT.value ||= new THREE.TextureLoader().load(new URL('/assets/city/tex/twigs.webp', location.href).href); w.colorSpace = THREE.SRGBColorSpace; w.anisotropy = 4;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { twigT: U.twigT, eye: U.eye, treeNear: U.treeNear, treeBand: U.treeBand });
    s.vertexShader = 'attribute float aG; uniform vec3 eye; uniform float treeNear, treeBand; varying float vTf; flat varying vec3 vL; varying vec3 vC;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvTf = smoothstep(treeNear - treeBand, treeNear, distance(eye.xz, (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xz)); if (vTf > .999) gl_Position = vec4(0., 0., -2., 1.);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = position; vec2 li = vec2(float(gl_VertexID / 4), floor(instanceMatrix[3].x * 7.) + 3.); vL = vec3(fract(sin(dot(li, vec2(12.99, 78.23))) * 43758.5), aG, fract(instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 1.3));');
    s.fragmentShader = DITHER + 'uniform sampler2D twigT; varying float vTf; flat varying vec3 vL; varying vec3 vC;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if (vTf > .001 && treeDots() < vTf) discard;\n#include <map_fragment>').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;').replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))) * vec3(1.02, 1., .72), diffuseColor.rgb, .5) * 1.26; diffuseColor.rgb *= mix(.5, 1.25, smoothstep(.25, .95, length(vC))) * mix(.62, 1.12, smoothstep(-.8, .7, vC.y));
      { float ev = step(5.5, vL.y) * step(vL.y, 6.5), lm = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, lm * mix(vec3(2.3, 1.45, .3), vec3(2.2, .85, .22), smoothstep(.35, .75, vL.z)) * (.8 + .5 * vL.x), bsW.w * (1. - ev) * smoothstep(-.1, .5, bsW.w * 1.4 - vL.x * .6));
        if (vL.x > bsW.z && ev < .5) { vec4 tw = texture2D(twigT, vL.z > .5 ? vMapUv : vec2(1. - vMapUv.x, vMapUv.y)); diffuseColor = vec4(mix(tw.rgb * (1.7 + .9 * vL.x), vec3(.55, .58, .63), bsW.x * .7 * step(.4, vL.x)), min(1., tw.a * 1.6)); }
        else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .58, .64), bsW.x * .7 * smoothstep(-.3, .6, vC.y)); }`);
  };
  m.customProgramCacheKey = () => 'city-crowns2'; return m;
}
/** Trunks of the near trees: gone where the flat tree, which has a trunk of its own, has taken over. */
export function trunkFade(m) { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = function (s, r) { f.call(this, s, r); Object.assign(s.uniforms, { eye: U.eye, treeNear: U.treeNear }); s.vertexShader = 'uniform vec3 eye; uniform float treeNear;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nif (distance(eye.xz, (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xz) > treeNear) gl_Position = vec4(0., 0., -2., 1.);'); }; m.customProgramCacheKey = () => k + 'trunkfade'; return m; }
export function crownGeometry(n = 132) {
  const P = [], N = [], T = [], I = [], q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), d = new THREE.Vector3(); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y), lobe = 0.5 + 0.5 * Math.sin(a * 3 + y * 4) * Math.cos(y * 5 - a * 2), R = i % 5 ? 0.62 + 0.3 * lobe : 0.38, w = 0.15 + 0.085 * r(); d.set(Math.cos(a) * k, y, Math.sin(a) * k); q.setFromUnitVectors(z, v.copy(d).add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.5)).normalize()); const o = P.length / 3, c = r() * 6.28; for (const [u, w2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set((u * Math.cos(c) - w2 * Math.sin(c)) * w, (u * Math.sin(c) + w2 * Math.cos(c)) * w, 0).applyQuaternion(q).addScaledVector(d, R); P.push(v.x, v.y, v.z); v.y += 0.15; v.normalize(); N.push(v.x, v.y, v.z); T.push(u / 2 + 0.5, w2 / 2 + 0.5); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g;
}
// The skyline: simple blocks with a hint of windows.
export function farMat() {
  if (mats.far) return mats.far; const m = new THREE.MeshLambertMaterial({ name: 'City_Far' }); m.userData.outdoor = true;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { night: U.night, wake: U.wake });
    s.vertexShader = 'attribute vec3 aT; varying vec3 vT, vLp, vWn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT * aT; vLp = position / 4.; vWn = normal;');
    s.fragmentShader = 'uniform float night; uniform vec4 wake; varying vec3 vT, vLp, vWn; float fl;\n' + HASH + ROOFC + s.fragmentShader.replace('#include <color_fragment>', `vec2 c = vec2(dot(vLp.xz, vec2(vWn.z, -vWn.x)) / 3., vLp.y / 3.4), f = fract(c); float up = step(.5, vWn.y), win = (1. - up) * step(.22, f.x) * step(f.x, .74) * step(.25, f.y) * step(f.y, .78), aa = clamp(1.4 - fwidth(c.x) * 1.6, 0., 1.); win = mix(.27, win, aa) * (1. - up); diffuseColor.rgb = (up > .5 ? roofC(vT, normalize(vWn).y) : vT) * mix(1., .34, win) * mix(mix(.7, 1., clamp(vLp.y / 14., 0., 1.)), 1., up); fl = win * step(1. - night * wake.x * .7, h1(floor(c) + floor(vLp.xz / 40.))) * night;`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1., .72, .4) * fl * .8;');
  };
  m.customProgramCacheKey = () => 'city-far'; return (mats.far = m);
}
