import * as THREE from 'three';

function box(parent, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function formatEta(seconds) {
  if (!Number.isFinite(seconds)) return '--';
  if (seconds <= 0.9) return 'JETZT';
  const whole = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(whole / 60);
  const secs = String(whole % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export class DepartureBoard {
  constructor(parent, { x, y = 3.0, z, facing = 1, station, train }) {
    this.train = train;
    this.station = station;
    this.lastKey = '';

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    // 22 Dec 2026: a slim housing with a display on both sides, like the BVG boards.
    this.frameMaterial = new THREE.MeshStandardMaterial({ name: 'BoardHousing', color: 0x2b3036, roughness: 0.38, metalness: 0.55 });
    this.displayMaterial = new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false });
    this.group = new THREE.Group();
    this.group.position.set(x, y, z);
    parent.add(this.group);
    box(this.group, [3.5, 0.92, 0.17], [0, 0, 0], this.frameMaterial);
    box(this.group, [3.56, 0.05, 0.24], [0, 0.48, 0], this.frameMaterial);
    box(this.group, [3.56, 0.05, 0.24], [0, -0.48, 0], this.frameMaterial);
    const face = new THREE.PlaneGeometry(3.4, 0.85);
    this.display = new THREE.Mesh(face, this.displayMaterial);
    this.display.position.z = 0.09 * facing;
    if (facing < 0) this.display.rotation.y = Math.PI;
    const back = new THREE.Mesh(face, this.displayMaterial);
    back.position.z = -0.09 * facing;
    if (facing > 0) back.rotation.y = Math.PI;
    this.group.add(this.display, back);
    for (const s of [-1.3, 1.3]) box(this.group, [0.035, 1.3, 0.035], [s, 1.12, 0], this.frameMaterial);

    this.update(true);
  }

  update(force = false) {
    const eta = this.train.etaToStation(this.station.index), firstEta = formatEta(eta);
    const mins = !Number.isFinite(eta) ? '' : eta <= 0.9 ? 'now' : eta < 60 ? `${Math.ceil(eta / 5) * 5} s` : `${Math.round(eta / 60)} min`;
    const key = `${mins}|${this.train.terminusName}|${firstEta === 'JETZT'}`;
    if (!force && key === this.lastKey) return;
    this.lastKey = key;
    const ctx = this.ctx, w = 1024, h = 256, now = mins === 'now';
    ctx.fillStyle = '#07090b'; ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffb52e'; ctx.textAlign = 'left';
    ctx.font = '700 84px "Arial Narrow", Arial, sans-serif'; ctx.fillText('U2', 30, 82); ctx.fillText(this.train.terminusName, 170, 82, 590);
    ctx.textAlign = 'right'; ctx.fillText(now ? '0 min' : mins, 996, 82, 220);
    ctx.textAlign = 'left'; ctx.fillStyle = '#b87f1c'; ctx.font = '600 50px "Arial Narrow", Arial, sans-serif';
    ctx.fillText(now ? 'Zug fährt ein · bitte Vorsicht an der Bahnsteigkante' : `${this.station.name} · Richtung ${this.train.terminusName}`, 30, 188, 964);
    // Dot matrix: thin dark lines over the letters.
    ctx.fillStyle = 'rgba(0,0,0,.34)'; for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 1.6, h); for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1.6);
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.group.parent?.remove(this.group);
    this.texture.dispose();
    this.displayMaterial.dispose();
    this.frameMaterial.dispose();
    this.display.geometry.dispose();
    this.group.traverse((child) => {
      if (child.isMesh && child !== this.display) child.geometry?.dispose?.();
    });
  }
}
