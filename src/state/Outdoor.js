// Berlin Life — Outdoor (22 Dec 2026): shared look of everything above ground.
//
//   photo(name)         cached photo/drawn texture from public/assets/tex (tools/gfx/build_textures.py, CC0 sources)
//   groundMaterial()    street surface: asphalt / paving slabs / grass with relief, projected from world position; the
//                       vertex colour stays the palette and also decides which surface it is
//   facadeMaterial()    Berlin façades: relief, reflecting glass, paint only on the plaster, darker near the pavement
//   buildTrees()        trunks with branches and crowns of leaf clusters (instanced)
//   SkyDome             gradient sky with drifting clouds, sun glow, dusk and stars; follows the camera
import * as THREE from 'three';

const cache = new Map(), loader = new THREE.TextureLoader();
export function photo(name, srgb = true) {
  if (cache.has(name)) return cache.get(name);
  const t = loader.load(new URL(`/assets/tex/${name}.webp`, location.href).href, undefined, undefined, () => console.warn('[Berlin Life] texture missing', name));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.userData = { shared: true };
  cache.set(name, t); return t;
}

// ── Street surfaces ──────────────────────────────────────────────────────────────────────────────────────
const VERT = s => { s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;'); };
export function groundMaterial(name, extra = {}, grass = false) {
  const m = new THREE.MeshStandardMaterial({ name, vertexColors: true, roughness: 0.93, metalness: 0, ...extra });
  const U = grass ? { gA: { value: photo('grass_c') }, nA: { value: photo('grass_n', false) } }
    : { gA: { value: photo('asphalt_c') }, nA: { value: photo('asphalt_n', false) }, gB: { value: photo('slabs_c') }, nB: { value: photo('slabs_n', false) }, gC: { value: photo('mosaic_c') }, nC: { value: photo('mosaic_n', false) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); VERT(s);
    s.fragmentShader = `varying vec3 vWp; uniform sampler2D ${grass ? 'gA,nA' : 'gA,nA,gB,nB,gC,nC'}; vec3 gN;\n` + s.fragmentShader
      .replace('#include <color_fragment>', grass ? `
        vec2 q = vWp.xz; vec3 a = texture2D(gA, q * .38).rgb, b = texture2D(gA, q.yx * .057).rgb; gN = texture2D(nA, q * .38).xyz * 2. - 1.;
        diffuseColor.rgb = mix(vColor.rgb, vec3(.075,.115,.028), .35) * (a / vec3(.075,.115,.028)) * (.55 + .45 * dot(b, vec3(8.)) / .6);`
      : `
        vec2 q = vWp.xz; float l = dot(vColor.rgb, vec3(.3,.59,.11)); vec3 c; float big = texture2D(gA, q * .031).g / .105;
        if (l > .2) { vec3 t = texture2D(gB, q * .42).rgb / .30; gN = texture2D(nB, q * .42).xyz * 2. - 1.;
          if (l < .285) { t = texture2D(gC, q * .45).rgb / .185; gN = texture2D(nC, q * .45).xyz * 2. - 1.; }
          c = t; } else { c = texture2D(gA, q * .3).rgb / .108; gN = (texture2D(nA, q * .3).xyz * 2. - 1.) * vec3(.7,.7,1.); }
        diffuseColor.rgb *= vColor.rgb * clamp(c, 0., 2.6) * mix(1., big, .4);`)
      .replace('#include <normal_fragment_maps>', `float fd = clamp(1. - length(vViewPosition) / 60., 0., 1.); normal = normalize((viewMatrix * vec4(normalize(vec3(gN.x * fd, 1., -gN.y * fd)), 0.)).xyz);`);
  };
  m.customProgramCacheKey = () => 'berlin-ground' + grass; m.userData.outdoor = true; return m;
}

// ── Façades ──────────────────────────────────────────────────────────────────────────────────────────────
export function facadeMaterial(name, kind) {
  const m = new THREE.MeshStandardMaterial({ name, vertexColors: true, map: photo(kind + '_c'), normalMap: photo(kind + '_n', false), roughnessMap: photo(kind + '_m', false), emissiveMap: photo(kind + '_e'), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, roughness: 1, metalness: 0, envMapIntensity: 1.25 });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `float pm = texture2D(roughnessMap, vRoughnessMapUv).r;
      diffuseColor.rgb *= mix(vec3(1.), vColor.rgb * 1.12, pm) * mix(.62, 1., smoothstep(-.01, .085, vMapUv.y));`);
  };
  m.customProgramCacheKey = () => 'berlin-facade'; m.userData.outdoor = true; return m;
}

// ── Trees ────────────────────────────────────────────────────────────────────────────────────────────────
let trunkGeo = null, crownGeo = null;
function merge(geos) {
  const P = [], N = [], U = []; for (const g0 of geos) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); g0.dispose(); g.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return o;
}
export function treeGeometry() {
  if (trunkGeo) return [trunkGeo, crownGeo];
  const t = [new THREE.CylinderGeometry(0.13, 0.22, 3.6, 7, 1, true).translate(0, 1.8, 0)], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  for (let i = 0; i < 5; i++) { const a = i * 2.4, d = new THREE.Vector3(Math.cos(a) * 0.75, 1, Math.sin(a) * 0.75).normalize(), L = 2.3 - i * 0.12; t.push(new THREE.CylinderGeometry(0.035, 0.09, L, 5, 1, true).translate(0, L / 2, 0).applyQuaternion(q.setFromUnitVectors(up, d)).translate(0, 2.7 + i * 0.16, 0)); }
  trunkGeo = merge(t);
  // Crown: leaf clusters on a lumpy ball (unit radius); the normals point outwards so the whole crown is lit as one volume.
  const c = [], n = 20; let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y), rad = 0.5 + 0.2 * r(), p = new THREE.Vector3(Math.cos(a) * k * rad, y * rad * 0.95, Math.sin(a) * k * rad), w = 0.95 + 0.35 * r();
    const g = new THREE.PlaneGeometry(w, w); g.applyQuaternion(q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.1)).normalize())); g.translate(p.x, p.y, p.z);
    const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(); for (let j = 0; j < P.count; j++) { v.set(P.getX(j), P.getY(j) + 0.12, P.getZ(j)).normalize(); N.setXYZ(j, v.x, v.y, v.z); } c.push(g);
  }
  crownGeo = merge(c); for (const g of [trunkGeo, crownGeo]) g.userData.shared = true; return [trunkGeo, crownGeo];
}
export function crownMaterial() {
  const m = new THREE.MeshLambertMaterial({ name: 'G4_TreeCrown', map: photo('leaves'), alphaTest: 0.5, side: THREE.DoubleSide }); m.userData.outdoor = true;
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;');
    s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3,.6,.1))), diffuseColor.rgb, .72) * mix(.5, 1.35, smoothstep(-.9, .8, vH));');
  };
  m.customProgramCacheKey = () => 'berlin-crown'; return m;
}

// ── Sky ──────────────────────────────────────────────────────────────────────────────────────────────────
export class SkyDome {
  constructor() {
    this.u = { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, day: { value: 1 }, t: { value: 0 }, clouds: { value: photo('clouds', false) }, city: { value: 0 }, dayT: { value: null }, dayG: { value: null }, duskT: { value: null }, duskG: { value: null }, nightT: { value: null }, grey: { value: 0 }, hdr: { value: 0.3 }, low: { value: 0 }, gone: { value: 0 } };   // low: the sun is near the horizon 0 … 1 · gone: it has set, on the way to night 0 … 1
    const m = new THREE.ShaderMaterial({ name: 'SkyDome', uniforms: this.u, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 zen, hor, sun, sunCol; uniform float day, t, city, grey, hdr, low, gone; uniform sampler2D clouds, dayT, dayG, duskT, duskG, nightT;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
        void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
          vec3 c = mix(hor, zen, pow(smoothstep(0., .75, y), .62)); float s = max(dot(v, sun), 0.);
          c += sunCol * (pow(s, 6.) * .16 + pow(s, 90.) * .35) * (1. - .5 * y); c += sunCol * smoothstep(.9993, .9997, s) * 2.5;
          vec2 q = v.xz / (y + .16);
          vec4 a = texture2D(clouds, q * .052 + vec2(t * .0011, 0.)), b = texture2D(clouds, q * .11 + vec2(t * .0019, .37));
          float cov = clamp(b.g * 1.15 - .12, 0., 1.) * smoothstep(.015, .2, y), thin = a.r * .45 * smoothstep(.03, .3, y);
          vec3 lit = mix(hor * 1.02 + sunCol * .1, vec3(1.) * (.12 + .88 * day), .62), dark = mix(zen, hor, .55) * .86;
          c = mix(c, lit, thin); c = mix(c, mix(dark, lit, clamp(b.b * 1.25 + .1 - cov * .35, 0., 1.)), cov * .82);
          if (city > .5) {   // open city: an HDRI, turned so that its sun stands where the lamp stands; dayG and duskG say how much brighter it really was
            float az = (atan(v.z, v.x) - atan(sun.z, sun.x)) / 6.2832 + .5, e = 1. - asin(clamp(y, 0., 1.)) / 1.5708; vec2 at = vec2(az, 1. - e), dx = vec2(1. / 2048., 0.), dy = vec2(0., 1. / 512.);
            vec3 A = textureGrad(dayT, at, dx, dy).rgb, B = textureGrad(duskT, at, dx, dy).rgb, N = textureGrad(nightT, at + vec2(.23, 0.), dx, dy).rgb; A = mix(mix(vec3(dot(A, vec3(.25, .6, .15))), A, 1.18) * vec3(.9, 1.08, 1.12), A * vec3(.96, 1., 1.05), grey);
            float dk = smoothstep(.62, .22, day) * (1. - .8 * grey), li = smoothstep(.0, .3, day); A *= exp2(texture2D(dayG, at).r * 6. * hdr) * mix(1., .42 + .58 * smoothstep(.0, .62, day), grey); B *= exp2(texture2D(duskG, at).r * 6. * hdr);
            A *= mix(vec3(1.), vec3(.50, .74, 1.06), smoothstep(-.05, .55, y) * (1. - grey) * (1. - .55 * pow(max(dot(v, sun), 0.), 5.)));   /* a clear sky is deep blue away from the sun */
            vec3 P = mix(A, B * vec3(1.05, .95, .95), max(dk, low * .85 * (1. - .8 * grey)));
            float lw = low * (1. - .85 * grey); if (lw > .01) {   // sunrise and sunset. Towards the sun gold and orange; the clouds catch pink from below; across from it a pink band over the blue shadow of the earth; above it all violet, and blue when the sun has gone
              float to = clamp(dot(normalize(v.xz + 1e-4), normalize(sun.xz)) * .5 + .5, 0., 1.), near = pow(to, 2.5), l = dot(P, vec3(.3, .55, .15)), cl = smoothstep(.25, .9, l);
              vec3 fire = mix(vec3(1., .60, .22), vec3(.98, .30, .16), smoothstep(.02, .2, y) * .6 + gone * .5), rose = mix(vec3(1., .50, .50), vec3(.80, .36, .56), gone), vio = mix(vec3(.46, .43, .74), vec3(.17, .21, .48), gone), sha = vec3(.36, .42, .62);
              vec3 sky = mix(mix(rose, vio, smoothstep(.12, .62, y)), fire, near * exp(-y * 4.2)); sky = mix(sky, mix(sha, rose, smoothstep(.02, .13, y)), (1. - to) * smoothstep(.34, .0, y) * .75);
              vec3 lit2 = mix(rose, fire, near * .7) * 1.25; vec3 T = mix(sky, lit2, cl * smoothstep(.02, .16, y) * (1. - .55 * gone)); P = mix(P, T * (.16 + 1.1 * l) * mix(1., .55, gone), lw * .82);
              P += fire * (pow(max(dot(v, sun), 0.), 10.) * .30 + exp(-y * 9.) * near * .34) * lw * (1. - .75 * gone); }
            if (hdr < .5) { P = mix(P, 1.07 * (1. - exp(-P * mix(1.05, 1.2, lw))), 1. - .7 * grey); P = max(vec3(0.), mix(vec3(dot(P, vec3(.3, .55, .15))), P, 1. + (.16 + .14 * lw) * (1. - grey))); }   /* no burnt-out white: the colour stays right up to the sun */ vec3 dome = vec3(.078, .058, .044) * (exp(-y * 5.5) * .55 + grey * (.30 + .30 * exp(-y * 3.)));   // the lamps of the city against the clouds
            vec3 Q = N * vec3(.24, .33, .56) * (1. - .85 * grey) + dome; c = mix(Q, P, li); { float to2 = pow(max(dot(normalize(v.xz + 1e-4), normalize(sun.xz)), 0.), 6.); c = mix(hor + sunCol * to2 * .22 * (1. - grey) * step(.02, day), c, mix(1., smoothstep(-.005, .11, y), .85)); } cov = 1.; }
          if (day < .35 && y > .02) { vec2 g = floor(vec2(atan(v.z, v.x) * 420., v.y * 420.)); float r = h2(g); c += vec3(.8,.85,1.) * step(.9988, r) * (1. - cov) * (1. - day / .35) * smoothstep(.02, .3, y) * (.25 + .6 * h2(g + 3.)); }
          gl_FragColor = vec4(clamp(c, 0., 200.), 1.);
          #include <colorspace_fragment>
        }` });
    // The pictures (tools/city/build_sky.py): one for the day, by the weather, one for dusk and one for the night. A new one replaces the old when it is there.
    const load = (n, srgb, done) => { const q = new THREE.TextureLoader().load(new URL(`/assets/city/tex/${n}.webp`, location.href).href, () => done(q)); if (srgb) q.colorSpace = THREE.SRGBColorSpace; q.wrapS = THREE.RepeatWrapping; q.anisotropy = 2; return q; }, blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; for (const k of ['dayT', 'dayG', 'duskT', 'duskG', 'nightT']) this.u[k].value = blank;
    const put = (slot, n) => { let k = 0; const got = []; const ok = i => q => { got[i] = q; if (++k < (slot === 'night' ? 1 : 2) || slot === 'day' && this.sky !== n) return; for (const [j, e] of [[0, 'T'], [1, 'G']]) if (got[j]) { const u = this.u[slot + e], old = u.value; u.value = got[j]; if (old !== blank) old.dispose(); } this.fresh = true; }; load(n, true, ok(0)); if (slot !== 'night') load(n + '_g', false, ok(1)); };
    this.photos = (grey = 0.4) => { if (!this.sky) { put('dusk', 'sky_dusk'); put('night', 'sky_night'); } const n = grey > 0.78 ? 'sky_grey' : grey > 0.25 ? 'sky_day' : 'sky_clear'; if (n !== this.sky) { this.sky = n; put('day', n); } };
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 18), m); this.mesh.name = 'SkyDome'; this.mesh.renderOrder = -100; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.userData.outdoor = true;
  }
}
