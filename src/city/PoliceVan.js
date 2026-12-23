// Berlin Life — PoliceVan (23 Dec 2026, roadmap 8c): the patrol van of the Polizei Berlin, as it has driven around the city since 2020.
//
// The van is `car_van` of the library (Props.js). Its paint is laid over it by position on the body, not by the picture of the model: sides, bonnet and tail each have
// their own drawing (`foil`), so letters are sharp and never the wrong way round. Layout after the national guideline for patrol cars and photographs of vans in Berlin:
// white body, blue band between dashed white lines, neon yellow above and below, POLIZEI on the sliding door and the bonnet, 110 at the back, blue light bar.
// Left out on purpose: the maker's badge, and the arms of the city in the star (a plain star of our own stands there).
//   new PoliceVan(root)  →  .put({ x, y, z, a, rot }, dt, { blue, stop })  .hide()  .ready
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { U } from './CityMaterials.js';

const W = 1536, SY = 560, PX = W / 5.2, BLUE = '#1450a8', NEON = '#dcf000', WHITE = '#eef0f1', GREY = '#d9dee2', GLASS = '#05070a', F = 'Arial, "Helvetica Neue", Helvetica, sans-serif';
let foilTex = null, paint = null;
/** One picture with four drawings: right side, left side, bonnet, tail. Metres → pixels with PX. */
function foil() {
  if (foilTex) return foilTex; const c = document.createElement('canvas'); c.width = W; c.height = SY * 3; const g = c.getContext('2d');
  const star = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#c9a24a'; g.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16, q = i % 2 ? r * 0.72 : r; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } g.fill(); g.fillStyle = '#7d5f22'; g.beginPath(); g.arc(0, 0, r * 0.5, 0, 7); g.fill(); g.fillStyle = '#e8cf86'; g.beginPath(); g.arc(0, 0, r * 0.4, 0, 7); g.fill(); g.restore(); };
  const text = (s, x, y, h, weight = 700) => { g.fillStyle = GREY; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${weight} ${h / 0.716}px ${F}`; g.fillText(s, x, y + h * 0.03); };
  // ── Sides ── dir = 1: front of the van on the right of the drawing
  for (const [row, dir] of [[0, 1], [1, -1]]) {
    g.save(); g.beginPath(); g.rect(0, row * SY, W, SY); g.clip(); g.translate(0, row * SY); g.fillStyle = WHITE; g.fillRect(0, 0, W, SY); const X = x => W / 2 + dir * x * PX, Y = y => SY - y * PX, drop = x => (x < 1.28 ? 0 : (x - 1.28) * 0.2);
    const band = (y0, y1, col, x0 = -2.6, x1 = 2.6) => { g.fillStyle = col; g.beginPath(); const N = 40; for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; g[i ? 'lineTo' : 'moveTo'](X(x), Y(y1 - drop(x))); } for (let i = N; i >= 0; i--) { const x = x0 + (x1 - x0) * i / N; g.lineTo(X(x), Y(y0 - (y0 > 0.95 ? drop(x) : 0))); } g.fill(); };
    band(0.795, 1.145, BLUE); band(1.085, 1.145, NEON); band(0.7, 0.8, NEON, -2.6, 1.62); band(0.62, 0.8, BLUE, 1.62, 2.6);
    for (const [y, x1] of [[1.052, 2.2], [0.812, 1.62]]) for (let x = -2.5; x < x1; x += 0.105) { g.fillStyle = GREY; g.beginPath(); const e = y > 1 ? 1 : 0; for (const [a, b] of [[x, 0], [x + 0.09, 0], [x + 0.09, 0.027], [x, 0.027]]) g.lineTo(X(a), Y(y + b - e * drop(a))); g.fill(); }
    text('POLIZEI', X(-0.44), Y(0.945), 0.155 * PX); star(X(0.62), Y(0.945), 0.09 * PX); text('110', X(-1.78 + dir * 0.06), Y(0.945), 0.115 * PX); g.strokeStyle = GREY; g.lineWidth = 0.012 * PX; const px = X(-1.78 - dir * 0.13), py = Y(0.945); g.beginPath(); g.arc(px, py, 0.05 * PX, 0, 7); g.stroke(); g.lineWidth = 0.014 * PX; g.beginPath(); g.arc(px + 0.03 * PX, py - 0.03 * PX, 0.047 * PX, 1.75, 2.95); g.stroke(); for (const [u, v] of [[-0.018, -0.018], [0.02, 0.02]]) { g.beginPath(); g.arc(px + u * PX, py + v * PX, 0.011 * PX, 0, 7); g.fillStyle = GREY; g.fill(); }
    // the windows of the sliding door and the back, which the model has not got
    for (const P of [[[-0.9, 1.21], [-0.94, 1.7], [0.05, 1.72], [0.05, 1.21]], [[-1.95, 1.21], [-2.12, 1.24], [-2.0, 1.6], [-1.86, 1.68], [-1.08, 1.7], [-1.06, 1.21]]]) { g.beginPath(); g.lineJoin = 'round'; P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.closePath(); g.fillStyle = GLASS; g.strokeStyle = GLASS; g.lineWidth = 0.03 * PX; g.fill(); g.stroke(); }
    g.strokeStyle = '#15181c'; g.lineWidth = 0.008 * PX; g.strokeRect(Math.min(X(-0.82), X(-0.42)), Y(1.6), 0.4 * PX, 0.3 * PX); g.restore();
  }
  // ── Bonnet ── seen from above, windscreen at the top: x = 1.4 … 2.7 downwards, z across; you read it standing in front of the van
  { const oy = SY * 2, X = z => 270 - z * PX * 0.98, Y = x => oy + 20 + (x - 1.45) * PX * 1.3; g.save(); g.beginPath(); g.rect(0, oy, 540, SY); g.clip(); g.fillStyle = WHITE; g.fillRect(0, oy, 540, SY); const shape = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](X(z), Y(x))); g.fill(); };
    shape([[1.45, -0.9], [2.7, -0.9], [2.7, 0.9], [1.45, 0.9]], NEON); const e = [[1.45, 0.74], [1.7, 0.72], [1.95, 0.62], [2.13, 0.45], [2.21, 0.24], [2.235, 0]]; shape([...e, ...e.slice(0, 5).reverse().map(([x, z]) => [x, -z])], WHITE); shape([...e, ...e.slice(0, 5).reverse().map(([x, z]) => [x, -z])].map(([x, z]) => [x - 0.018, z * 0.975]), BLUE); text('POLIZEI', X(0), Y(2.01), 0.115 * PX); g.restore(); }
  // ── Tail ── seen from behind: z from −0.95 (left) to 0.95 (right)
  { const oy = SY * 2, X = z => 1030 + z * PX, Y = y => oy + SY - y * PX; g.save(); g.beginPath(); g.rect(560, oy, W - 560, SY); g.clip(); g.fillStyle = WHITE; g.fillRect(560, oy, W - 560, SY); const box = (z0, z1, y0, y1, col) => { g.fillStyle = col; g.fillRect(X(z0), Y(y1), (z1 - z0) * PX, (y1 - y0) * PX); };
    box(-1, 1, 0.7, 1.16, BLUE); box(-1, 1, 1.1, 1.16, NEON); box(-1, 1, 0.52, 0.62, NEON); box(-1, 1, 0.62, 0.7, BLUE); for (let z = -0.95; z < 0.95; z += 0.105) { box(z, z + 0.09, 1.06, 1.087, GREY); box(z, z + 0.09, 0.64, 0.667, GREY); } text('POLIZEI', X(-0.36), Y(0.88), 0.12 * PX);
    for (const s of [-1, 1]) { g.fillStyle = g.strokeStyle = GLASS; g.lineJoin = 'round'; g.lineWidth = 0.03 * PX; g.beginPath(); [[0.09, 1.25], [0.66, 1.25], [0.62, 1.68], [0.09, 1.7]].forEach(([z, y], i) => g[i ? 'lineTo' : 'moveTo'](X(z * s), Y(y))); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  foilTex = new THREE.CanvasTexture(c); foilTex.name = 'City_PoliceFoil'; foilTex.colorSpace = THREE.SRGBColorSpace; foilTex.anisotropy = 8; return foilTex;
}
/** The paint of the van with the foil over it. Only where the paint is light: lamps, tyres, bumpers, gaps and handles stay as they are. */
function foiled(src) {
  if (paint) return paint; const m = (paint = src.clone()); m.name = 'City_PoliceVan'; m.userData = { ...src.userData, outdoor: true }; m.color.set('#ffffff'); m.roughness = 0.42; m.metalness = 0; m.envMapIntensity = 0.9;
  m.onBeforeCompile = s => {
    s.uniforms.foilT = { value: foil() }; s.vertexShader = 'varying vec3 vB, vBN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position * 2.575 + vec3( 0.0, 0.9466, 0.0 ); vBN = normal;');
    s.fragmentShader = 'uniform sampler2D foilT; varying vec3 vB, vBN; float vanGlass = 0.0;\n' + s.fragmentShader.replace('#include <color_fragment>', `{
      vec3 c0 = diffuseColor.rgb, n = normalize( vBN ), a = abs( n ); float lum = max( c0.r, max( c0.g, c0.b ) ), lo = min( c0.r, min( c0.g, c0.b ) ), k = smoothstep( 0.2, 0.5, lum ) * ( 1.0 - smoothstep( 0.12, 0.3, ( lum - lo ) / max( lum, 0.02 ) ) );
      vec2 p; float on = 1.0; const float PX = ${PX.toFixed(3)};
      if ( vB.x > 1.5 && a.y > 0.42 && a.y > a.z * 0.8 ) p = vec2( 270.0 - vB.z * PX * 0.98, ${(SY * 2 + 20).toFixed(1)} + ( vB.x - 1.45 ) * PX * 1.3 );
      else if ( n.x < -0.62 ) p = vec2( 1030.0 + vB.z * PX, ${(SY * 3).toFixed(1)} - vB.y * PX );
      else if ( a.z > 0.35 && a.y < 0.8 && abs( vB.z ) > 0.55 ) p = vec2( ${(W / 2).toFixed(1)} + sign( vB.z ) * vB.x * PX, ( vB.z > 0.0 ? ${SY.toFixed(1)} : ${(SY * 2).toFixed(1)} ) - vB.y * PX );
      else { p = vec2( 4.0, 200.0 ); on = 0.0; }
      vec2 uvF = vec2( p.x / ${W.toFixed(1)}, 1.0 - p.y / ${(SY * 3).toFixed(1)} ); vec3 f = on > 0.5 ? texture2D( foilT, uvF ).rgb : vec3( 0.84 ); vanGlass = on * k * ( 1.0 - smoothstep( 0.004, 0.02, max( f.r, max( f.g, f.b ) ) ) );
      diffuseColor.rgb = mix( c0, f * mix( clamp( lum / 0.8, 0.35, 1.08 ), 1.0, vanGlass ), k ); }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.06, vanGlass );');
  };
  m.customProgramCacheKey = () => 'berlin-police-van'; return m;
}
const std = o => { const m = new THREE.MeshStandardMaterial({ roughness: 0.4, ...o }); m.userData.outdoor = true; return m; }, flat = o => { const m = new THREE.MeshBasicMaterial({ toneMapped: false, ...o }); m.userData.outdoor = true; return m; };
function picture(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
let shared = null;
function parts() {
  if (shared) return shared; const plate = picture(256, 56, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b3f94'; g.fillRect(0, 0, 24, h); g.fillStyle = '#fff'; g.font = `700 17px ${F}`; g.textAlign = 'center'; g.fillText('D', 12, 48); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3); g.fillStyle = '#111'; g.font = `700 44px ${F}`; g.textBaseline = 'middle'; g.fillText('B · 7 3 0 2'.replace(/(\d) (?=\d)/g, '$1'), 142, h / 2 + 3); });
  const sign = picture(512, 64, (g, w, h) => { g.fillStyle = '#070707'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff2a12'; g.font = `800 52px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP POLIZEI', w / 2, h / 2 + 3); g.fillStyle = '#070707'; for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1.4, h); for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1.4); });
  const glow = picture(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(190,220,255,1)'); r.addColorStop(0.16, 'rgba(70,130,255,.75)'); r.addColorStop(0.5, 'rgba(20,70,255,.2)'); r.addColorStop(1, 'rgba(0,30,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  return (shared = { plate: std({ map: plate, roughness: 0.5 }), sign: flat({ map: sign }), glow, bar: new THREE.CapsuleGeometry(0.062, 0.5, 4, 14).rotateX(Math.PI / 2).scale(1.55, 0.95, 1), foot: new THREE.BoxGeometry(0.22, 0.035, 1.2), mid: new THREE.BoxGeometry(0.2, 0.1, 0.1), dark: std({ color: '#14171a', roughness: 0.6 }), quad: new THREE.PlaneGeometry(1, 1) });
}
export class PoliceVan {
  constructor(root) { this.root = root; this.g = null; this.t = Math.random(); void Props.load('cars'); }
  get ready() { return !!Props.get('car_van'); }
  make() {
    const it = Props.get('car_van'); if (!it) return null; const g = (this.g = new THREE.Group()), P = parts(), add = (geo, m, x = 0, y = 0, z = 0, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }; g.name = 'City_PoliceVan';
    for (const p of it.parts) { const o = new THREE.Mesh(p.geo, p.mat.name === 'Paint' ? foiled(p.mat) : p.mat); o.applyMatrix4(p.at); o.castShadow = o.receiveShadow = true; g.add(o); }
    add(P.foot, P.dark, 0.42, 1.885, 0); add(P.mid, P.dark, 0.42, 1.94, 0); this.lamp = [-1, 1].map(s => { const m = std({ color: '#0b3fd0', roughness: 0.12, emissive: '#1a5cff', emissiveIntensity: 0.25 }), o = add(P.bar, m, 0.42, 1.95, s * 0.335); return { s, m, o }; });
    for (const [x, y, z, ry] of [[2.565, 0.47, 0, Math.PI / 2], [-2.5, 0.885, 0.36, -Math.PI / 2]]) add(P.quad, P.plate, x, y, z, ry).scale.set(0.52, 0.11, 1);
    this.sign = add(P.quad, P.sign, 0.545, 1.945, 0, Math.PI / 2); this.sign.scale.set(0.62, 0.078, 1); this.sign.visible = false;
    this.halo = [-1, 1].map(s => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); o.material.userData.outdoor = true; o.position.set(0.42, 2, s * 0.42); o.renderOrder = 4; g.add(o); return o; });
    this.pool = [-1, 1].map(s => { const o = new THREE.Mesh(P.quad, flat({ map: P.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); o.rotation.x = -Math.PI / 2; o.position.set(0, 0.14, s * 2.2); o.scale.set(8, 8, 1); o.renderOrder = 2; g.add(o); return o; });
    this.root.add(g); return g;
  }
  /** q: { x, y, z, a, rot } as a car of CityLife. blue = lights on, stop = the sign over the windscreen is on. */
  put(q, dt, { blue = false, stop = false } = {}) {
    const g = this.g || this.make(); if (!g) return; g.visible = true; g.position.set(q.x, q.y || 0, q.z); if (q.rot) g.quaternion.copy(q.rot); else g.rotation.set(0, -q.a, 0); this.t += dt; const night = U.night.value, t = this.t % 0.9;
    // left and right take turns, each a quick double flash
    this.lamp.forEach((l, i) => { const p = (t + (i ? 0.45 : 0)) % 0.9, on = blue && (p < 0.09 || p > 0.15 && p < 0.26) ? 1 : 0; l.m.emissiveIntensity = blue ? 0.3 + on * 9 : 0.18; this.halo[i].material.opacity = on * (0.6 + night * 0.4); this.halo[i].visible = on > 0; this.halo[i].scale.setScalar(1.3 + night * 2.4); this.pool[i].material.opacity = on * (0.05 + night * 0.4); this.pool[i].visible = on > 0; }); this.sign.visible = blue && stop && t < 0.7;
  }
  hide() { if (this.g) this.g.visible = false; }
}
