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
    this.u = { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, day: { value: 1 }, t: { value: 0 }, clouds: { value: photo('clouds', false) }, city: { value: 0 }, dayT: { value: null }, duskT: { value: null } };
    const m = new THREE.ShaderMaterial({ name: 'SkyDome', uniforms: this.u, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 zen, hor, sun, sunCol; uniform float day, t, city; uniform sampler2D clouds, dayT, duskT;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
        void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
          vec3 c = mix(hor, zen, pow(smoothstep(0., .75, y), .62)); float s = max(dot(v, sun), 0.);
          c += sunCol * (pow(s, 6.) * .16 + pow(s, 90.) * .35) * (1. - .5 * y); c += sunCol * smoothstep(.9993, .9997, s) * 2.5;
          vec2 q = v.xz / (y + .16);
          vec4 a = texture2D(clouds, q * .052 + vec2(t * .0011, 0.)), b = texture2D(clouds, q * .11 + vec2(t * .0019, .37));
          float cov = clamp(b.g * 1.15 - .12, 0., 1.) * smoothstep(.015, .2, y), thin = a.r * .45 * smoothstep(.03, .3, y);
          vec3 lit = mix(hor * 1.02 + sunCol * .1, vec3(1.) * (.12 + .88 * day), .62), dark = mix(zen, hor, .55) * .86;
          c = mix(c, lit, thin); c = mix(c, mix(dark, lit, clamp(b.b * 1.25 + .1 - cov * .35, 0., 1.)), cov * .82);
          if (city > .5) {   // open city: photographed sky, turned so that its sun stands where the lamp stands
            float az = (atan(v.z, v.x) - atan(sun.z, sun.x)) / 6.2832, e = 1. - asin(clamp(y, 0., 1.)) / 1.5708, dz = smoothstep(0., .02, y); vec2 dx = vec2(1. / 2048., 0.), dy = vec2(0., 1. / 512.);
            vec3 A = textureGrad(dayT, vec2(az + .595, 1. - e), dx, dy).rgb, B = textureGrad(duskT, vec2(az + .608, 1. - e), dx, dy).rgb; A = mix(vec3(dot(A, vec3(.25, .6, .15))), A, 1.18) * vec3(.88, 1.1, 1.14) * 1.12; float dk = smoothstep(.62, .22, day), li = smoothstep(.0, .3, day); vec3 P = mix(A, B * vec3(1.05, .95, .95), dk) * li; c = mix(c, P, li * .96); c = mix(hor, c, mix(1., smoothstep(-.005, .11, y), .85)); cov = max(cov * (1. - li), 0.); }
          if (day < .35 && y > .02) { vec2 g = floor(vec2(atan(v.z, v.x) * 420., v.y * 420.)); float r = h2(g); c += vec3(.8,.85,1.) * step(.9988, r) * (1. - cov) * (1. - day / .35) * smoothstep(.02, .3, y) * (.25 + .6 * h2(g + 3.)); }
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }` });
    this.photos = () => { if (this.u.dayT.value) return; for (const n of ['day', 'dusk']) { const q = new THREE.TextureLoader().load(new URL(`/assets/city/tex/sky_${n}.webp`, location.href).href, () => { this.fresh = true; }); q.colorSpace = THREE.SRGBColorSpace; q.wrapS = THREE.RepeatWrapping; q.anisotropy = 2; this.u[n + 'T'].value = q; } };
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 18), m); this.mesh.name = 'SkyDome'; this.mesh.renderOrder = -100; this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.userData.outdoor = true;
  }
}
