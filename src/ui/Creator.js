// Berlin Life — Creator: make your character (24 Dec 2026; before that you told it to people in a train). One screen, four tabs: Looks, Background, Youth, Start. Your figure stands next to it, live.
//   Creator.open({ mode, done })     mode: 'new' (a new save, with the choice how you begin) · 'late' (a save that never chose: no Start tab) · 'looks' (only name and looks)
//                                    done({ name, age, past, kid, way }) when you press the last button. way: 'weeks' = the first weeks · 'flat' = straight to your own flat
//   Creator.on                       time stands still and the city is not drawn while it is open (Game.stage)
// Looks go to state/Self.js at once, so that the figure shows them; the rest is only handed over at the end. Words, colours and numbers: data/self.js.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { look } from '../state/Chance.js';
import { BODIES, LOOKS, PAST, KID, THINGS, VALUES, SKILLS } from '../data/self.js';
import { Double } from '../people/Wardrobe.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), pick = L => L[Math.floor(look() * L.length) % L.length], step = (L, v, d) => L[(L.indexOf(v) + d + L.length) % L.length], euro = c => '€' + (c % 100 ? (c / 100).toFixed(2) : c / 100);
const TABS = { looks: 'Looks', past: 'Background', kid: 'Youth', start: 'Start' }, FLOW = { new: ['looks', 'past', 'kid', 'start'], late: ['looks', 'past', 'kid'], looks: ['looks'] };
const WAYS = [['weeks', 'The first weeks', 'You arrive at Berlin Hauptbahnhof with a suitcase and a little money. Find your key, get registered, find work, pay the rent. The best way to learn the game.'], ['flat', 'Straight to your own flat', 'Skips that story. You already live at Rosa-Luxemburg-Platz and the whole city is open.']];
/** “Smarts +8 · Legs +15” */
export const gains = o => Object.entries(o || {}).map(([k, n]) => `${VALUES[k]?.[0] || SKILLS[k].n} ${n > 0 ? '+' : '−'}${Math.abs(n)}`).join(' · ');

const CSS = `.blMake{position:fixed;inset:0;z-index:16600;font:500 15px/1.35 var(--hudfont,"Helvetica Neue",Arial,sans-serif);color:#17191c;touch-action:none}.blMake *{box-sizing:border-box}
.blMake .side{position:absolute;right:0;top:0;bottom:0;width:var(--side);display:flex;flex-direction:column;background:#fbfaf5;touch-action:pan-y}.blMake nav{flex:none;display:flex;gap:2px;padding:max(6px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 0 8px;background:#f0c419}
.blMake button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.blMake nav button{flex:1;min-width:0;min-height:46px;padding:0 4px;background:none;border-radius:9px 9px 0 0;font-weight:700;font-size:15px}.blMake nav button[aria-selected=true]{background:#fbfaf5}
.blMake .in{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px max(16px,env(safe-area-inset-right)) 18px 16px}.blMake h3{margin:0 0 4px;font-size:20px;line-height:1.2}.blMake p{margin:0 0 12px;color:#454a51}.blMake h4{margin:16px 0 6px;font-size:15px;font-weight:700}
.blMake footer{flex:none;display:flex;gap:8px;padding:8px max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) 12px;border-top:1px solid #dcd7c8}.blMake footer button{min-height:48px;padding:0 16px;border-radius:10px;background:#e6e2d5;font-weight:700}.blMake footer .go{flex:1;background:#17191c;color:#fff}
.blMake .two{display:flex;gap:16px;align-items:flex-start}.blMake .two label{flex:1;min-width:0}.blMake label span{display:block;margin-bottom:5px;font-weight:700}.blMake input[type=text]{width:100%;height:46px;border:2px solid #17191c;border-radius:9px;background:#fff;color:#17191c;padding:0 12px;font:600 17px var(--hudfont,"Helvetica Neue",Arial,sans-serif)}.blMake input[type=range]{width:100%;height:46px;margin:0;accent-color:#17191c}
.blMake .row{display:flex;align-items:center;gap:8px}.blMake .row b{flex:1;text-align:center;font-weight:600}.blMake .ar{flex:none;width:56px;height:46px;border-radius:9px;background:#e6e2d5;font-size:22px;font-weight:700}
.blMake .sw{display:flex;flex-wrap:wrap;gap:2px}.blMake .sw button{width:46px;height:46px;padding:7px;border-radius:50%;background:none}.blMake .sw i{display:block;width:32px;height:32px;border-radius:50%;box-shadow:inset 0 0 0 1px #0003}.blMake .sw .on i{box-shadow:0 0 0 2px #fbfaf5,0 0 0 5px #17191c}.blMake .sw .as i{background:linear-gradient(135deg,#d8d2c2 47%,#17191c 47% 53%,#d8d2c2 53%)!important}
.blMake .cs{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.blMake .cs.one{grid-template-columns:1fr}.blMake .c{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:10px;background:#efebdf;text-align:left;box-shadow:inset 0 0 0 1px #00000014}.blMake .c b{font-size:16px}.blMake .c small{font-size:14px;color:#454a51}.blMake .c em{font-style:normal;font-size:13px;font-weight:600;color:#1b4b9a}
.blMake .c[aria-pressed=true]{background:#fff3c2;box-shadow:inset 0 0 0 3px #17191c}.blMake button:focus-visible,.blMake input:focus-visible{outline:3px solid #1b4b9a;outline-offset:2px}@media (max-width:480px){.blMake nav button{font-size:14px;padding:0 1px}}.blMake .turn{position:absolute;left:0;top:0;cursor:grab}.blMake .turn:active{cursor:grabbing}
html.bl-make body{visibility:hidden}html.bl-make #boot,html.bl-make .blMake,html.bl-make canvas.blStage{visibility:visible}html.bl-make #hud *,html.bl-make #walk3dGo,html.bl-make #phoneBtnV2,html.bl-make #cityMini,html.bl-make .blRound{visibility:hidden!important}`;
let el = null, st = null, styled = false;
const G = () => globalThis.__berlinMetroGame;
/** How much of the screen is the board: on the right, or below when the screen stands upright. */
const box = () => { const W = innerWidth, H = innerHeight, up = H > W, side = up ? Math.round(H * 0.6) : Math.round(Math.min(W * 0.6, Math.max(440, W * 0.52))); return { W, H, up, side, w: up ? W : W - side, h: up ? H - side : H }; };

// ── Your figure ──
/** Early morning over Berlin, painted once. */
function morning() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 640); for (const [a, q] of [[0, '#5d6ea6'], [0.34, '#a58bb8'], [0.56, '#e6a5a4'], [0.72, '#f6c79a'], [1, '#f3d9b4']]) g.addColorStop(a, q); x.fillStyle = g; x.fillRect(0, 0, 1024, 640);
  const roofs = (col, y, n, lo, hi, s) => { x.fillStyle = col; let a = -20; for (let i = 0; a < 1044; i++) { const w = 38 + ((i * 53 + s) % n), h = lo + ((i * 97 + s * 7) % (hi - lo)); x.fillRect(a, y - h, w + 1, 640); if (i % 3 === 0) x.fillRect(a + w * 0.3, y - h - 12, 8, 14); a += w; } };
  roofs('#a47f97', 470, 40, 14, 54, 3); x.fillStyle = '#8d6c88'; { const m = 636; x.beginPath(); x.moveTo(m - 3, 232); x.lineTo(m + 3, 232); x.lineTo(m + 9, 520); x.lineTo(m - 9, 520); x.fill(); x.beginPath(); x.arc(m, 224, 17, 0, 7); x.fill(); x.fillRect(m - 3, 160, 6, 50); x.fillRect(m - 1.5, 104, 3, 60); } roofs('#75607f', 512, 52, 20, 76, 11); roofs('#4d4964', 566, 66, 26, 92, 29); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
class Stage {
  constructor() {
    const g = G(); this.g = g; this.root = new THREE.Group(); this.geos = []; this.mats = []; const S = (this.scene = new THREE.Scene()); S.background = new THREE.Color('#4d4964'); this.cam = new THREE.PerspectiveCamera(26, 1, 0.1, 40); this.turn = -0.35; this.zoom = this.to = 0;
    const kit = (this.kit = { mats: this.mats, mesh: (geo, m, x = 0, y = 0, z = 0, p = this.root) => { this.geos.push(geo); const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; }, c: (col, rough = 0.7, metal = 0) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal }); m.userData.outdoor = true; this.mats.push(m); return m; }, box: (m, a, b, c, x, y, z, p) => kit.mesh(new THREE.BoxGeometry(a, b, c), m, x, y, z, p) });
    this.sky = morning(); const back = new THREE.MeshBasicMaterial({ map: this.sky, toneMapped: false }); this.mats.push(back); kit.mesh(new THREE.PlaneGeometry(16, 10), back, 0, 2.55, -7, S); kit.mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.12, 56), kit.c('#8b8782', 0.95), 0, -0.065, 0, S); const f = kit.mesh(new THREE.PlaneGeometry(30, 9), kit.c('#5d5a62', 1), 0, -0.13, -2.5, S); f.rotation.x = -Math.PI / 2;
    const sun = new THREE.DirectionalLight('#fff8f0', 2.0), rim = new THREE.DirectionalLight('#ffc4c0', 1.1); sun.position.set(2.2, 2.6, 4); rim.position.set(-3, 2, -3); S.add(this.root, new THREE.HemisphereLight('#ffffff', '#b8b0aa', 2.6), sun, rim); this.double = new Double(kit); this.t = performance.now(); g.renderer.domElement.classList.add('blStage');
  }
  /** In place of the city (Game.draw). false = the loading card still lies over it: then the city itself is drawn, so that it is ready when you are. */
  draw(r, draw) {
    clock.hold = true; const boot = document.querySelector('#boot'); if (boot && !boot.classList.contains('hidden')) return false; const n = performance.now(), dt = Math.min(0.1, (n - this.t) / 1000), b = box(); this.t = n; this.zoom += (this.to - this.zoom) * Math.min(1, dt * 5);
    if (this.double.put(this.root) && this.double.f) { this.double.f.root.rotation.y = this.turn; this.double.update(dt, { speed: 0, lod: 1, look: 0, act: 'stand' }); }
    const a = b.w / b.h, T = Math.tan(13 * Math.PI / 180), full = Math.max(1.02 / T, 0.62 / T / a), near = Math.max(0.42 / T, 0.34 / T / a), z = full + (near - full) * this.zoom, y = 0.9 + 0.62 * this.zoom; this.cam.aspect = a; this.cam.updateProjectionMatrix(); this.cam.position.set(0, y + 0.12, z); this.cam.lookAt(0, y, 0); this.cam.updateMatrixWorld();
    const shadow = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setScissorTest(true); r.setScissor(0, b.up ? b.side : 0, b.w, b.h); r.setViewport(0, b.up ? b.side : 0, b.w, b.h);
    try { draw(this.scene, this.cam); } finally { r.setScissorTest(false); r.setScissor(0, 0, b.W, b.H); r.setViewport(0, 0, b.W, b.H); r.shadowMap.autoUpdate = shadow; } return true;
  }
  drop() { this.double.drop(); for (const q of [...this.geos, ...this.mats, this.sky]) q.dispose(); this.g.renderer.domElement.classList.remove('blStage'); }
}

// ── The board ──
const swatches = (l, k, [n, L]) => `<h4>${n}</h4><div class="sw" role="group" aria-label="${n}">${L.map((c, i) => `<button data-c="${k}" data-i="${i}" class="${l[k] === i ? 'on ' : ''}${c ? '' : 'as'}" aria-pressed="${l[k] === i}" aria-label="${c ? `${n} ${i}` : 'Standard'}"><i style="background:${c || 'none'}"></i></button>`).join('')}</div>`;
const card = (k, v, on, name, text, more) => `<button class="c" data-${k}="${v}" aria-pressed="${on}"><b>${esc(name)}</b>${text ? `<small>${esc(text)}</small>` : ''}${more ? `<em>${esc(more)}</em>` : ''}</button>`;
const PAGE = {
  looks: d => { const l = self.look(); return `<h3>${d.mode === 'looks' ? 'Name and looks' : 'Who are you?'}</h3><p>You can change this later at any mirror.</p><div class="two"><label><span>Name</span><input type="text" data-n maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Your name" value="${esc(d.name)}"></label>${d.mode === 'looks' ? '' : `<label><span>Age: <u style="text-decoration:none" data-age>${d.age}</u></span><input type="range" data-a min="18" max="80" value="${d.age}"></label>`}</div>
    <h4>Figure</h4><div class="row"><button class="ar" data-who="-1" aria-label="Previous figure">‹</button><b>${BODIES.indexOf(l.who) + 1} of ${BODIES.length}</b><button class="ar" data-who="1" aria-label="Next figure">›</button></div>${Object.entries(LOOKS).map(([k, q]) => swatches(l, k, q)).join('')}`; },
  past: d => `<h3>What did you do before Berlin?</h3><p>It decides your money and things at the start, a few points, and who writes to you first.</p><div class="cs">${Object.entries(PAST).map(([id, p]) => card('past', id, d.past === id, p.n, p.about, `${euro(p.cents)} · ${p.bag.map(b => THINGS[b]?.[0]).filter(Boolean).join(', ')} · ${gains(p.gives)}`)).join('')}</div>`,
  kid: d => `<h3>Your youth</h3><p>You may skip this. Every answer gives a few points, and people in Berlin sometimes ask about it.</p>${KID.map(k => `<h4>${esc(k.q)}</h4><div class="cs">${Object.entries(k.a).map(([a, [t, g]]) => card('kid', `${k.id}:${a}`, d.kid[k.id] === a, t, '', gains(g))).join('')}</div>`).join('')}`,
  start: d => { const p = PAST[d.past]; return `<h3>How do you want to begin?</h3><p>${esc(d.name || 'No name yet')}, ${d.age}. ${esc(p.n)}.</p><div class="cs one">${WAYS.map(([id, n, t]) => card('way', id, d.way === id, n, t, id === 'weeks' ? `You start with ${p.had}` : '')).join('')}</div>`; },
};
export const Creator = {
  get on() { return !!el; },
  open({ mode = 'new', done = null } = {}) {
    if (el || !G()?.renderer) return; if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
    const L = FLOW[mode], d = (this.d = { mode, name: self.name, age: self.age, past: PAST[self.past] ? self.past : Object.keys(PAST)[0], kid: { ...self.kid }, way: 'weeks' }); let tab = L[0];
    el = document.createElement('div'); el.className = 'blMake'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Make your character'); document.body.append(el); document.documentElement.classList.add('bl-make'); document.activeElement?.blur?.(); if (document.pointerLockElement) document.exitPointerLock?.(); st = new Stage(); G().stage = (r, f) => !!st?.draw(r, f);
    for (const e of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'click', 'wheel']) el.addEventListener(e, q => q.stopPropagation(), { passive: true });
    const finish = () => { d.name = d.name.trim().slice(0, 24); const f = done; this.close(); f?.({ name: d.name, age: d.age, past: d.past, kid: d.kid, way: d.way }); };
    const show = (keep = false) => {
      const i = L.indexOf(tab), last = i === L.length - 1, top = keep ? el.querySelector('.in')?.scrollTop || 0 : 0, was = keep && document.activeElement?.closest?.('.blMake') ? [...document.activeElement.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${a.value}"]`).join('') : ''; this.fit();
      const html = `<div class="turn" aria-hidden="true"></div><section class="side">${L.length > 1 ? `<nav role="tablist">${L.map(t => `<button role="tab" data-tab="${t}" aria-selected="${t === tab}">${TABS[t]}</button>`).join('')}</nav>` : ''}<div class="in">${PAGE[tab](d)}</div><footer>${i ? '<button data-go="-1">Back</button>' : ''}${tab === 'start' ? '' : '<button data-any>Random</button>'}<button class="go" data-go="1">${!last ? 'Next' : mode === 'new' ? 'Start in Berlin' : 'Done'}</button></footer></section>`;
      el.innerHTML = html; this.fit(); el.querySelector('.in').scrollTop = top; if (was) el.querySelector(was)?.focus({ preventScroll: true }); const on = (q, f) => el.querySelectorAll(q).forEach(b => { b.onclick = () => f(b.dataset, b); });
      on('[data-tab]', q => { tab = q.tab; show(); }); on('[data-go]', q => { if (+q.go > 0 && last) return finish(); tab = L[i + +q.go]; show(); }); st.to = 0;
      on('[data-who]', q => { self.set({ who: step(BODIES, self.look().who, +q.who) }); show(true); }); on('[data-c]', q => { self.set({ [q.c]: +q.i }); show(true); st.to = q.c === 'skin' || q.c === 'hair' ? 1 : 0; });
      on('[data-past]', q => { d.past = q.past; show(true); }); on('[data-way]', q => { d.way = q.way; show(true); }); on('[data-kid]', q => { const [k, a] = q.kid.split(':'); if (d.kid[k] === a) delete d.kid[k]; else d.kid[k] = a; show(true); });
      on('[data-any]', () => { if (tab === 'looks') self.set({ who: pick(BODIES), ...Object.fromEntries(Object.entries(LOOKS).map(([k, [, C]]) => [k, pick(C.map((_, n) => n))])) }); if (tab === 'past') d.past = pick(Object.keys(PAST).filter(p => p !== d.past)); if (tab === 'kid') d.kid = Object.fromEntries(KID.map(k => [k.id, pick(Object.keys(k.a))])); show(true); if (tab === 'past') el.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' }); });
      const n = el.querySelector('[data-n]'), a = el.querySelector('[data-a]'), t = el.querySelector('.turn'); if (n) { n.oninput = () => { d.name = n.value; }; n.onkeydown = e => { if (e.key === 'Enter') n.blur(); }; } if (a) a.oninput = () => { d.age = +a.value; el.querySelector('[data-age]').textContent = a.value; };
      t.onpointerdown = e => { this.x = e.clientX; t.setPointerCapture?.(e.pointerId); }; t.onpointermove = e => { if (this.x === undefined || !e.buttons) return; st.turn += (e.clientX - this.x) * 0.012; this.x = e.clientX; }; t.onpointerup = t.onpointercancel = () => { this.x = undefined; };
    }; show(); addEventListener('resize', this.fit); addEventListener('keydown', keys, true); addEventListener('keyup', keys, true);
  },
  /** The board follows the screen. */
  fit() { if (!el) return; const b = box(), s = el.querySelector('.side'), t = el.querySelector('.turn'); el.style.setProperty('--side', b.up ? '100%' : b.side + 'px'); if (s) s.style.top = b.up ? b.h + 'px' : '0'; if (t) { t.style.width = b.w + 'px'; t.style.height = b.h + 'px'; } },
  close() { if (!el) return; el.remove(); el = null; delete G().stage; st.drop(); st = null; clock.hold = false; document.documentElement.classList.remove('bl-make'); removeEventListener('resize', this.fit); removeEventListener('keydown', keys, true); removeEventListener('keyup', keys, true); },
};
/** Keys are for this screen only: nobody walks, jumps or opens the telephone behind it. */
function keys(e) { if (!el?.contains(e.target)) e.stopImmediatePropagation(); else if (e.target.tagName !== 'INPUT') e.stopPropagation(); }
(globalThis.BerlinDev ??= {}).Creator = Creator;
