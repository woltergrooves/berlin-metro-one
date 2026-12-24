// Berlin Life — DepartureBoard: the BVG display above a U2 platform, the same text on both sides.
import * as THREE from 'three';
import { Kit } from '../Kit.js';
import { sign } from '../Paint.js';

let body = null; const FACE = new THREE.PlaneGeometry(3.4, 0.85), HOUSING = new THREE.MeshStandardMaterial({ name: 'BoardHousing', color: 0x2b3036, roughness: 0.38, metalness: 0.55 });
function housing() {
  if (!body) { const k = new Kit(); k.box(HOUSING, 3.5, 0.92, 0.17, 0, 0, 0); for (const y of [0.48, -0.48]) k.box(HOUSING, 3.56, 0.05, 0.24, 0, y, 0); for (const x of [-1.3, 1.3]) k.box(HOUSING, 0.035, 1.3, 0.035, x, 1.12, 0); body = k.build('BoardHousing').children[0]; }
  return body.clone();
}
export class DepartureBoard {
  constructor(parent, { x, z, station, train }) {
    this.station = station; this.train = train; this.text = sign(1024, 256, null, { both: false }); this.text.map.anisotropy = 4; this.group = new THREE.Group(); this.group.position.set(x, 2.42, z); this.group.add(housing());
    for (const s of [1, -1]) { const m = new THREE.Mesh(FACE, this.text.material); m.name = 'BoardFace'; m.position.z = s * 0.09; if (s < 0) m.rotation.y = Math.PI; this.group.add(m); } parent.add(this.group); this.update();
  }
  update() {
    const eta = this.train.etaToStation(this.station.index), to = this.train.terminusName, now = eta <= 0.9, mins = !Number.isFinite(eta) ? '' : now ? '0 min' : eta < 60 ? `${Math.ceil(eta / 5) * 5} s` : `${Math.round(eta / 60)} min`, key = `${mins}|${to}`; if (key === this.key) return; this.key = key;
    this.text.draw((c, w, h) => {
      c.fillStyle = '#07090b'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; c.fillStyle = '#ffb52e'; c.textAlign = 'left'; c.font = '700 84px "Arial Narrow", Arial, sans-serif'; c.fillText('U2', 30, 82); c.fillText(to, 170, 82, 590); c.textAlign = 'right'; c.fillText(mins, 996, 82, 220);
      c.textAlign = 'left'; c.fillStyle = '#b87f1c'; c.font = '600 50px "Arial Narrow", Arial, sans-serif'; c.fillText(now ? 'Zug fährt ein · bitte Vorsicht an der Bahnsteigkante' : `${this.station.name} · Richtung ${to}`, 30, 188, 964);
      c.fillStyle = 'rgba(0,0,0,.34)'; for (let x = 0; x < w; x += 6) c.fillRect(x, 0, 1.6, h); for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1.6);   // dot matrix: thin dark lines over the letters
    });
  }
  dispose() { this.group.removeFromParent(); this.text.dispose(); }
}
