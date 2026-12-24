// Berlin Life — Hoff: the man with the piano scarf on the platform of Alexanderplatz. He walks his round between the benches, and stops when you talk to him.
import * as THREE from 'three';
import { People } from '../people/People.js';
import { dressHoff, twinkle } from '../people/HoffOutfit.js';

const PATH = [[1.3, -10], [3.5, -10], [3.5, 14], [1.3, 14]], PACE = 0.72, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const TALK = [['Why Berlin?','Germany has always had a special energy for me. Berlin especially — history, music, people in the streets. I came here as an entertainer, but the connection became bigger than one show.'],
  ['Looking for Freedom?','That song took on a life of its own in Germany. When I sang it by the Brandenburg Gate on New Year’s Eve 1989, the Wall had just opened. Nobody standing there needed a lecture about what freedom meant.'],
  ['So you brought down the Wall?','Ha! Great headline, not great history. I sang on a crane in a jacket covered in lights. The people of East and West Germany did the real work. I just had a very dramatic outfit.'],
  ['Why do Germans love you?','Maybe because I never treated Germany like a side stop. I kept coming back, learned what the audience loved, and they gave that loyalty back. Also: Germans appreciate commitment. And apparently leather jackets.'],
  ['Knight Rider or Baywatch?','If I’m driving through Berlin: Knight Rider. If somebody falls in the Spree: suddenly everybody expects Baywatch.'],
  ['What should I see here?','You are on Alexanderplatz — start with the Fernsehturm. Then walk. Berlin makes more sense when you stop trying to see it all at once.'],
  ['Later, Hoff!','Enjoy Berlin. And if you see a flashing piano-key jacket somewhere… no you didn’t.']];

export class Hoff {
  constructor(game, parent, alex) {
    this.game = game; this.z = alex.z; this.x = 1.3; this.r = -10; this.yaw = Math.PI / 2; this.next = 1; this.wait = 0; this.fig = null; this.sheet = null; this.here = false; const g = (this.root = new THREE.Group()); g.name = 'DavidHasselhoff'; g.visible = false; parent.add(g);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.85, 0.6)); hit.position.y = 0.925; hit.visible = false; g.add(hit); g.userData.hit = hit; g.userData.interaction = { kind: 'npc', label: 'Talk to David Hasselhoff', button: 'TALK TO DAVID', action: () => this.talk() };
  }
  plate() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#111b'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#f1d26a'; x.font = '800 42px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('David Hasselhoff', 256, 48);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true })); s.scale.set(2.25, 0.42, 1); s.position.y = 2.48; this.root.add(s);
  }
  show(on) { if (on === this.here) return; this.here = this.root.visible = on; if (on) this.game.interaction.add(this.root); else { this.game.interaction.remove(this.root); this.sheet?.remove(); this.sheet = null; } }
  hide() { this.show(false); }
  /** Only when you are on that platform (or in the hall above it). */
  update(dt) {
    const p = this.game.player; this.show(p.currentStation.id === 'alexanderplatz' && !p.activeTrain && !p.__u8Area); if (!this.here) return; if (this.sheet && !this.sheet.isConnected) this.sheet = null; let walks = false;
    if (!this.sheet) { if (this.wait > 0) this.wait -= dt; else { const [x, z] = PATH[this.next], dx = x - this.x, dz = z - this.r, d = Math.hypot(dx, dz); if (d < 0.03) { this.next = (this.next + 1) % PATH.length; this.wait = 1.8; } else { const q = Math.min(d, PACE * dt); this.x += dx / d * q; this.r += dz / d * q; this.way = Math.atan2(dx, dz); walks = true; } } }
    this.root.position.set(this.x, 0, this.z + this.r); if (!this.fig && (this.fig = People.spawn({ kind: 'hoff', seed: 1989 }))) { dressHoff(this.fig); this.root.add(this.fig.root); this.plate(); }
    const dx = p.position.x - this.x, dz = p.position.z - this.root.position.z, d = Math.hypot(dx, dz), you = Math.atan2(dx, dz), want = this.sheet || !walks && d < 3.2 ? you : this.way ?? this.yaw; this.yaw += turnTo(this.yaw, want) * (1 - Math.exp(-dt * 5)); this.root.rotation.y = this.yaw;
    this.fig?.update(dt, { speed: walks ? PACE : 0, talk: !!this.sheet, lod: d, look: !walks && d < 4 ? turnTo(this.yaw, you) : null }); twinkle(this.fig, performance.now());
  }
  talk() {
    if (this.sheet) return; const s = (this.sheet = document.createElement('div')); s.style.cssText = 'position:fixed;inset:0;z-index:23500;display:flex;align-items:flex-end;justify-content:center;background:#0009;color:#fff;font-family:Arial;pointer-events:auto'; const card = document.createElement('div'); card.style.cssText = 'width:min(520px,100vw);max-height:84vh;overflow:auto;padding:20px 20px max(22px,env(safe-area-inset-bottom));border-radius:22px 22px 0 0;background:#151b24;border-top:2px solid #f0c928;box-shadow:0 -20px 60px #000a';
    card.innerHTML = '<div style="font-size:11px;color:#f0c928;font-weight:900">ALEXANDERPLATZ · CAMEO</div><h2 style="margin:5px 0 8px">David Hasselhoff</h2><p style="line-height:1.55;margin:0 0 12px">Hey! Berlin always gets me. You can feel the history here — and the city still knows how to have a good time.</p><div></div><div style="font-size:10px;color:#7f8893;margin-top:10px">Fictional game dialogue, inspired by his public persona and well-known Berlin connection.</div>';
    const text = card.querySelector('p'), list = text.nextElementSibling; TALK.forEach(([label, answer], i) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'display:block;width:100%;padding:12px 13px;margin:7px 0;border:1px solid #ffffff20;border-radius:10px;background:#28313d;color:#fff;font-weight:800;text-align:left;touch-action:manipulation'; b.onclick = () => { text.textContent = answer; if (i === TALK.length - 1) setTimeout(() => s.remove(), 900); }; list.append(b); });
    s.onclick = e => { if (e.target === s) s.remove(); }; s.append(card); document.body.append(s);
  }
}
