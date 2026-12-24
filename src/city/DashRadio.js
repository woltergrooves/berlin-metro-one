// Berlin Life — DashRadio (24 Dec 2026): the radio in the dashboard. A set with a display and two knobs; what it shows comes from CarRadio.js (`BerlinRadio.face()`), and a tap on
// it goes there (`tap`). From left to right: knob = off and on · ‹ · display = the wheel with all stations · › · knob = the wheel. Long songs and episodes run through the display.
// CarCabin.js builds it into every car. Is it out of the picture or behind a button of the game, then the bar of the radio comes back (`seen`).
import * as THREE from 'three';
import { Build } from '../districts/kit.js';

const W = 0.25, H = 0.08, PX = 640, PY = 204, L = 168, R = PX - 168, FONT = '"Helvetica Neue",Helvetica,Arial,sans-serif', SMALL = 210, ray = new THREE.Raycaster(), P = new THREE.Vector2(), A = new THREE.Vector3();
const cam = () => globalThis.__berlinMetroGame?.camera, fits = (g, t, w) => { if (g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(`${t}…`).width > w) t = t.slice(0, -1); return `${t.trimEnd()}…`; };
export class DashRadio {
  constructor() {
    const c = this.cv = document.createElement('canvas'); c.width = PX; c.height = PY; this.g = c.getContext('2d'); this.at = 0; let down = null;
    // a tap, not a look around: short and on the spot, and not on a button of the game
    addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; }, true);
    addEventListener('pointerup', e => { const d = down; down = null; if (!d || !this.live() || document.pointerLockElement || e.target?.closest?.('button,#radioWheel') || performance.now() - d[2] > 350 || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12) return; const u = this.hit(e.clientX, e.clientY); if (u !== null) globalThis.BerlinRadio?.tap(u, this.wide() < SMALL); }, true);
  }
  build(to, trim, chrome, dark, old) {
    this.geos = []; this.mats = []; this.old = old; this.key = ''; const g = this.group = new THREE.Group(); g.name = 'Cabin_Radio'; g.rotation.set(-0.16, -0.3, 0, 'YXZ'); to.add(g);
    this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4; this.tx.generateMipmaps = false; this.tx.minFilter = THREE.LinearFilter; const m = this.m = new THREE.MeshBasicMaterial({ name: 'Cabin_Radio', map: this.tx, toneMapped: false }); m.userData.outdoor = true; this.mats.push(m);
    const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); this.geos.push(geo); return o; }, q = new Build(); q.box('#17191b', W + 0.016, H + 0.014, 0.05, 0, -(H + 0.014) / 2, -0.0265); add(q.mesh(trim, false).geometry, trim, 0, 0, 0); this.plate = add(new THREE.PlaneGeometry(W, H), m, 0, 0, 0);
    this.knobs = [-1, 1].map(s => { const k = new THREE.Group(); k.position.set(s * W * 0.43, -0.004, 0); g.add(k); for (const [r, d, mat, z] of [[0.0165, 0.012, dark, 0.006], [0.0135, 0.004, chrome, 0.013]]) { const geo = new THREE.CylinderGeometry(r, r * 1.06, d, 26).rotateX(Math.PI / 2), o = new THREE.Mesh(geo, mat); o.position.z = z; k.add(o); this.geos.push(geo); } const geo = new THREE.BoxGeometry(0.0022, 0.009, 0.002), o = new THREE.Mesh(geo, dark); o.position.set(0, 0.008, 0.0152); k.add(o); this.geos.push(geo); return k; });
  }
  live() { let o = this.group; if (!o) return false; for (; o; o = o.parent) { if (!o.visible) return false; if (o.isScene) return true; } return false; }
  /** Where on the set a point of the screen is: 0 (left) … 1 (right), or null. */
  hit(x, y) { const c = cam(); if (!c) return null; this.plate.updateWorldMatrix(true, false); ray.setFromCamera(P.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), c); return ray.intersectObject(this.plate, false)[0]?.uv.x ?? null; }
  spot(u) { A.set((u - 0.5) * W, 0, 0); this.plate.localToWorld(A).project(cam()); return [(A.x + 1) / 2 * innerWidth, (1 - A.y) / 2 * innerHeight, A.z]; }
  /** How wide it is on the screen (pixels). */
  wide() { const a = this.spot(0), b = this.spot(1); return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  /** In the picture and not behind a button, the hands or the wheel of the car. */
  seen() { if (!this.live() || !cam() || innerWidth < innerHeight * 1.1) return false; this.plate.updateWorldMatrix(true, false); return [0.3, 0.5, 0.7].every(u => { const [x, y, z] = this.spot(u); return z < 1 && x > 8 && x < innerWidth - 8 && y > 8 && y < innerHeight - 12 && !document.elementFromPoint(x, y)?.closest('button,a,input'); }); }
  draw(night, t = performance.now()) {
    if (t - this.at < 60) return; this.at = t; const F = globalThis.BerlinRadio?.face?.(); if (!F) return; const g = this.g, line = F.state || F.now || F.info, wide = R - L - 28; g.font = `600 27px ${FONT}`; const n = g.measureText(line).width, run = n > wide ? Math.round((t / 1000 * 46) % (n + 70)) : 0, key = [F.on, F.name, line, run, F.group].join('|');
    this.m.color.setScalar(0.8 - 0.22 * night); this.knobs[1].rotation.z = -F.i * 0.42; this.knobs[0].rotation.z = F.on ? -0.9 : 0.9; if (key === this.key) return; this.key = key;
    const ink = this.old ? '#ffb347' : '#f0d722', soft = this.old ? '#d98a2b' : '#dfe5ea'; g.fillStyle = '#101214'; g.fillRect(0, 0, PX, PY); g.fillStyle = F.on ? (this.old ? '#2a1503' : '#0a1a26') : '#07090a'; g.beginPath(); g.roundRect(L, 20, R - L, PY - 40, 8); g.fill(); g.strokeStyle = '#30363b'; g.lineWidth = 3; g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#cfd5da'; g.font = `700 62px ${FONT}`; g.fillText('‹', 128, 92); g.fillText('›', PX - 128, 92); g.font = `700 17px ${FONT}`; g.fillStyle = F.on ? ink : '#7c858c'; g.fillText(F.on ? 'ON' : 'OFF', 44, 176); g.fillStyle = '#9aa3a8'; g.fillText('TUNE', PX - 44, 176);
    g.save(); g.beginPath(); g.rect(L + 12, 20, R - L - 24, PY - 40); g.clip(); g.textAlign = 'left'; if (F.on) { g.fillStyle = soft; g.font = `600 19px ${FONT}`; g.fillText(F.group.toUpperCase(), L + 14, 45); g.fillStyle = ink; let z = 42; do g.font = `800 ${z -= 2}px ${FONT}`; while (z > 18 && g.measureText(F.name).width > wide); g.fillText(fits(g, F.name, wide), L + 14, 90); g.fillStyle = soft; g.font = `600 27px ${FONT}`; g.fillText(line, L + 14 - run, 144); if (run) g.fillText(line, L + 14 - run + n + 70, 144); } else { g.fillStyle = '#6c767d'; g.font = `700 32px ${FONT}`; g.fillText('Radio off', L + 14, 100); } g.restore(); this.tx.needsUpdate = true;
  }
}
