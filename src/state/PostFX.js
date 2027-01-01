// Berlin Life — PostFX: the "Ultra" picture of the open city (GOD menu → Graphics quality → Ultra). The city is first drawn into a buffer with smooth
// edges, then finished in a few passes over the whole screen:
//   shade in corners    rays from every pixel through the depth picture (ambient occlusion, half size)
//   glow                lamps, lit windows and bright sky bleed a little (quarter size)
//   edges               a computer smooths them while drawing (4 samples a pixel). That was the dearest part of Ultra on an iPad (speed test 23 Dec 2026:
//                       34 pictures a second with, 40 without), so phones and tablets smooth them in the finish, along the edge. Only where one thing ends and
//                       another begins (a jump in depth): on a wall, a sign or a road it would wipe out the joints and the letters
//   finish              tone mapping, contrast adaptive sharpening (the picture may be drawn smaller and still look crisp), a hint of vignette
// Nothing here runs on the other settings. A browser has no access to ray tracing cores or DLSS; this is what does work on an iPad.
import * as THREE from 'three';
import { H } from '../city/CityHeights.js';

const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', quad = new THREE.PlaneGeometry(2, 2), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene(), mesh = new THREE.Mesh(quad); mesh.frustumCulled = false; scene.add(mesh);
const mat = (name, uniforms, fragmentShader) => new THREE.ShaderMaterial({ name, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])), vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
const SAMPLES = globalThis.matchMedia?.('(pointer: coarse)').matches || /iPad|iPhone|iPod/i.test(navigator.userAgent) ? 0 : 4;
let S = null; const _n = new THREE.Vector3(), size = new THREE.Vector2(), status = { on: false, frames: 0, w: 0, h: 0, error: null };
function make(r) {
  const half = r.extensions.has('EXT_color_buffer_half_float') || r.extensions.has('EXT_color_buffer_float'), type = half ? THREE.HalfFloatType : THREE.UnsignedByteType, o = { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const main = new THREE.WebGLRenderTarget(4, 4, { type, samples: SAMPLES, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const ao = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...o, type: THREE.UnsignedByteType })), gl = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
  const DEPTH = 'uniform sampler2D dT; uniform vec2 nf; float lin(vec2 p){ float z = texture2D(dT, p).r * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }\n';
  const aoM = mat('PostAO', { dT: main.depthTexture, nf: new THREE.Vector2(), px: new THREE.Vector2(), pr: new THREE.Vector2(), gp: new THREE.Vector4(0, 1, 0, 1.7) }, DEPTH + `uniform vec2 px, pr; uniform vec4 gp; varying vec2 u; vec3 P(vec2 p){ float d = lin(p); { float q = dot(vec3((p * 2. - 1.) * pr, -1.), gp.xyz); if (q < -.0005) d = min(d, -gp.w / q); }   // the ground is painted without depth: it is the plane under your feet
      return vec3((p * 2. - 1.) * pr * d, -d); }
    void main(){ vec3 c = P(u); float d = -c.z; if (d > 90.) { gl_FragColor = vec4(1., d / 90., 0., 1.); return; } vec3 a = P(u + vec2(px.x, 0.)) - c, a2 = c - P(u - vec2(px.x, 0.)), b = P(u + vec2(0., px.y)) - c, b2 = c - P(u - vec2(0., px.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(a, b));
      float r0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), R = 1.15, sum = 0., s = R / (d * pr.y) * .5; s = min(s, .16); vec2 as = vec2(px.y / px.x, 1.); as.x = pr.y / pr.x;
      for (int i = 0; i < 12; i++) { float f = (float(i) + r0) / 12., an = f * 6.2832 * 3. + r0 * 6.2832, rr = s * sqrt((float(i) + .5) / 12.); vec3 v = P(u + vec2(cos(an), sin(an)) * rr * as) - c; float l2 = dot(v, v), k = max(0., dot(v, n) - .02 - d * .0012) / (l2 + .06); sum += k * smoothstep(R * R * 2.4, 0., l2); }
      gl_FragColor = vec4(clamp(1. - sum * .19, 0., 1.), d / 90., 0., 1.); }`);
  const blurM = mat('PostAOBlur', { t: null, px: new THREE.Vector2() }, 'uniform sampler2D t; uniform vec2 px; varying vec2 u; void main(){ vec2 c = texture2D(t, u).rg; float s = c.r, w = 1.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec2 q = texture2D(t, u + vec2(i, j) * px).rg; float k = step(abs(q.g - c.g), .006 + c.g * .03); s += q.r * k; w += k; } gl_FragColor = vec4(s / w, c.g, 0., 1.); }');
  const downM = mat('PostGlowIn', { t: main.texture, px: new THREE.Vector2(), th: 1 }, 'uniform sampler2D t; uniform vec2 px; uniform float th; varying vec2 u; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = min(texture2D(t, u + (vec2(i % 2, i / 2) * 2. - 1.) * px).rgb, vec3(6.)); float l = max(q.r, max(q.g, q.b)); c += q * smoothstep(th, th * 2.2, l) / (1. + l * .25); } gl_FragColor = vec4(c * .25, 1.); }');
  const gaussM = mat('PostGlow', { t: null, dir: new THREE.Vector2() }, 'uniform sampler2D t; uniform vec2 dir; varying vec2 u; void main(){ vec3 c = texture2D(t, u).rgb * .227; c += (texture2D(t, u + dir * 1.385).rgb + texture2D(t, u - dir * 1.385).rgb) * .316; c += (texture2D(t, u + dir * 3.231).rgb + texture2D(t, u - dir * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }');
  const endM = mat('PostFinish', { t: main.texture, aoT: ao[1].texture, g1: gl[1].texture, g2: gl[3].texture, px: new THREE.Vector2(), glow: 0.1, sharp: 0.7, edge: 0, dT: main.depthTexture }, `uniform sampler2D t, aoT, g1, g2, dT; uniform vec2 px; uniform float glow, sharp, edge; varying vec2 u;
    vec3 tone(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = 1. - .76, np = 1. - d * d / (p + d - .76); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
    vec3 at(vec2 p){ return pow(clamp(tone(texture2D(t, p).rgb), 0., 1.), vec3(1. / 2.2)); }
    void main(){ vec3 c0 = texture2D(t, u).rgb; float a = texture2D(aoT, u).r; vec3 g = texture2D(g1, u).rgb * .55 + texture2D(g2, u).rgb * .8; vec3 c = tone(c0 * mix(1., a, .85) + g * glow); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
      vec3 n = at(u + vec2(0., px.y)), s = at(u - vec2(0., px.y)), e = at(u + vec2(px.x, 0.)), w = at(u - vec2(px.x, 0.)), m = pow(clamp(tone(c0), 0., 1.), vec3(1. / 2.2)), lo = min(m, min(min(n, s), min(e, w))), hi = max(m, max(max(n, s), max(e, w))); vec3 k = sqrt(clamp(min(lo, 1. - hi) / max(hi, vec3(.001)), 0., 1.)) * -(.125 + .075 * sharp); vec3 sh = clamp((m + (n + s + e + w) * k) / (1. + 4. * k), 0., 1.); { const vec3 L = vec3(.3, .59, .11); float ln = dot(n, L), ls = dot(s, L), le = dot(e, L), lw = dot(w, L), lm = dot(m, L), top = max(lm, max(max(ln, ls), max(le, lw))), span = top - min(lm, min(min(ln, ls), min(le, lw)));
        float k2 = edge * smoothstep(.05, .14, span / (top * .5 + .35)); if (k2 > 0.) { float z = 1. - texture2D(dT, u).r, zn = 1. - texture2D(dT, u + vec2(0., px.y)).r, zs = 1. - texture2D(dT, u - vec2(0., px.y)).r, ze = 1. - texture2D(dT, u + vec2(px.x, 0.)).r, zw = 1. - texture2D(dT, u - vec2(px.x, 0.)).r;   // depth runs in a straight line over a flat thing, so a bend in it is an edge
          k2 *= mix(.2, 1., smoothstep(.004, .016, max(abs(zn + zs - 2. * z), abs(ze + zw - 2. * z)) / max(max(z, 1e-6), max(max(zn, zs), max(ze, zw))))); vec2 t2 = vec2(ls - ln, le - lw); t2 /= max(max(abs(t2.x), abs(t2.y)), .0001); vec3 q1 = at(u + t2 * px * .5) + at(u - t2 * px * .5), q2 = at(u + t2 * px * 1.5) + at(u - t2 * px * 1.5); vec3 sm = q1 * .3 + q2 * .2; sh = mix(sh, sm, k2 * .85); } }
      c = clamp(c + (sh - m), 0., 1.);
      vec2 q = u - .5; c *= 1. - dot(q, q) * .22; c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`);
  return { main, ao, gl, aoM, blurM, downM, gaussM, endM, DEPTH };
}
/** A lens: only for a picture that you take yourself (photo). Sharp where the middle of the picture looks, softer nearer and further away, more so the closer the thing is. 40 samples in a disc; what is sharp does not bleed into what lies behind it. */
function lens() {
  return mat('PostLens', { t: S.main.texture, dT: S.main.depthTexture, nf: new THREE.Vector2(), px: new THREE.Vector2(), pr: new THREE.Vector2(), gp: new THREE.Vector4(0, 1, 0, 1.7), open: 30, far: 26 }, S.DEPTH + `uniform sampler2D t; uniform vec2 px, pr; uniform vec4 gp; uniform float open, far; varying vec2 u;
    float D(vec2 p) { float d = lin(p), q = dot(vec3((p * 2. - 1.) * pr, -1.), gp.xyz); return q < -.0005 ? min(d, -gp.w / q) : d; }   // the ground has no depth of its own
    float coc(float d, float f) { return min(abs(1. / f - 1. / d) * open, far); }
    void main() { float f = 1e4; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) f = min(f, D(vec2(.5) + vec2(i, j) * .012)); f = max(f, .6);
      float d0 = D(u), c0 = coc(d0, f), R = max(c0, d0 > f ? 0. : c0); { float m = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; vec2 q = u + vec2(cos(a), sin(a)) * px * far * .5; float d = D(q); if (d < d0) m = max(m, coc(d, f)); } R = max(R, m); }
      vec3 s = texture2D(t, u).rgb; float w = 1.; if (R > .7) { float r0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 40; i++) { float r = sqrt((float(i) + .5) / 40.) * R, a = (float(i) + r0) * 2.39996; vec2 q = u + vec2(cos(a), sin(a)) * r * px; float d = D(q), c = coc(d, f); if (d > d0) c = min(c, c0 + .5); float k = smoothstep(r - 1.5, r + .5, c); s += min(texture2D(t, q).rgb, vec3(8.)) * k; w += k; } }
      gl_FragColor = vec4(s / w, 1.); }`);
}
function fit(w, h) { if (status.w === w && status.h === h) return; status.w = w; status.h = h; S.main.setSize(w, h); const a = [w >> 1, h >> 1], b = [w >> 2, h >> 2], c = [w >> 4, h >> 4]; for (const t of S.ao) t.setSize(...a); S.gl[0].setSize(...b); S.gl[1].setSize(...b); S.gl[2].setSize(...c); S.gl[3].setSize(...c); }
export const PostFX = {
  /** The speed test leaves out a pass to see what it costs ('ao', 'glow'; the last picture of that pass stays in use) or the smooth edges of the finish ('edges'). */
  skip: null,
  get on() { return status.on; }, status: () => ({ ...status }),
  set(on) { status.on = !!on && !status.error; if (!on && S) { for (const t of [S.main, ...S.ao, ...S.gl]) t.dispose(); S.main.depthTexture?.dispose(); S = null; status.w = 0; } },
  /** One picture as from a real camera, on every setting: corners, glow and the lens. draw() draws the game as always; when the city is not what is drawn (a room, a station) the picture stays as it was. */
  photo(draw) { const was = status.on; if (status.error) return draw(); status.on = this.shot = true; try { return draw(); } finally { this.shot = false; status.on = was && !status.error; if (!was) { const on = status.on; this.set(false); status.on = on; } } },
  shot: false,
  /** draw(scene, camera) draws the city as usual. */
  render(r, draw, world, camera) {
    try {
      S ||= make(r); r.getDrawingBufferSize(size); fit(size.x, size.y); const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; r.setRenderTarget(S.main); draw(world, camera); const calls = { ...r.info.render }, night = 1 - Math.min(1, (globalThis.BerlinRender?.daylight ?? 1) * 2.4), pass = (m, to) => { mesh.material = m; r.setRenderTarget(to); r.shadowMap.autoUpdate = false; draw(scene, cam); };
      const t = Math.tan(camera.fov * Math.PI / 360), A = S.aoM.uniforms; A.nf.value.set(camera.near, camera.far); A.px.value.set(1 / size.x, 1 / size.y); A.pr.value.set(t * camera.aspect, t); { const c = camera.matrixWorld.elements, [sx, sz] = H.tilt(c[12], c[14]), l = Math.hypot(sx, 1, sz), n = _n.set(-sx / l, 1 / l, -sz / l).transformDirection(camera.matrixWorldInverse); A.gp.value.set(n.x, n.y, n.z, Math.max(0.3, (c[13] - H.world(c[12], c[14]) - H.floor - 0.06) / l)); } if (this.skip !== 'ao') { pass(S.aoM, S.ao[0]); S.blurM.uniforms.t.value = S.ao[0].texture; S.blurM.uniforms.px.value.set(2 / size.x, 2 / size.y); pass(S.blurM, S.ao[1]); }
      S.downM.uniforms.t.value = S.main.texture; S.downM.uniforms.px.value.set(1 / size.x, 1 / size.y); S.downM.uniforms.th.value = 0.75 + (1 - night) * 0.75; const G = S.gaussM.uniforms, blur = (a, b, w, h) => { G.t.value = a.texture; G.dir.value.set(1 / w, 0); pass(S.gaussM, b); };
      const B = S.gl[0], C = S.gl[2]; if (this.skip !== 'glow') { pass(S.downM, B); blur(B, S.gl[1], B.width, 1e9); G.t.value = S.gl[1].texture; G.dir.value.set(0, 1 / B.height); pass(S.gaussM, B); S.gaussM.uniforms.t.value = B.texture; blur(B, C, C.width, 1e9); G.t.value = C.texture; G.dir.value.set(0, 1 / C.height); pass(S.gaussM, S.gl[3]); }
      const F = S.endM.uniforms; F.t.value = S.main.texture; let L = null, back = null; if (this.shot) { L = lens(); const q = L.uniforms; for (const k of ['nf', 'pr', 'gp']) q[k].value.copy(A[k].value); q.px.value.copy(A.px.value); q.open.value = size.y * 0.03; q.far.value = size.y * 0.016; back = new THREE.WebGLRenderTarget(size.x, size.y, { type: S.main.texture.type, depthBuffer: false }); pass(L, back); F.t.value = back.texture; } F.px.value.set(1 / size.x, 1 / size.y); F.g1.value = B.texture; F.g2.value = S.gl[3].texture; F.glow.value = 0.1 + night * 0.42; F.edge.value = SAMPLES || this.skip === 'edges' ? 0 : 1; pass(S.endM, old); if (L) { back.dispose(); L.dispose(); F.t.value = S.main.texture; } r.shadowMap.autoUpdate = auto; Object.assign(r.info.render, calls); status.frames++; return true;
    } catch (e) { status.error = String(e); status.on = false; r.setRenderTarget(null); console.error('[PostFX]', e); return draw(world, camera); }
  },
};
globalThis.BerlinPostFX = PostFX;
