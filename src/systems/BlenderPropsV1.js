// Berlin Life — the things on a U2 platform you can use: ticket machine, bottles and cans (22 Dec 2026: real models from Props.js).
// The original simple groups stay as interaction objects (GameplayObjects.js); only what you see is replaced.
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { WorldStreamer } from '../world/WorldStreamer.js';

const status = { version: 2, loaded: false, replaced: 0, errors: [] }, worlds = new Set(), done = new WeakSet();
let can = null;
function canModel(i) {
  if (!can) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    [['#c5281c', '#ffe9c4', 'KOLA'], ['#1f5fa8', '#ffffff', 'SPREE'], ['#2f7d44', '#f6e27a', 'MATE'], ['#d99a1c', '#20140a', 'PILS']].forEach(([a, b, t], k) => { x.fillStyle = a; x.fillRect(k * 128, 0, 128, 128); x.fillStyle = b; x.fillRect(k * 128, 20, 128, 5); x.fillRect(k * 128, 104, 128, 5); x.font = '900 34px Arial'; x.textAlign = 'center'; x.save(); x.translate(k * 128 + 64, 74); x.rotate(-0.12); x.fillText(t, 0, 0, 116); x.restore(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const V = a => a.map(p => new THREE.Vector2(...p));
    const body = [0, 1, 2, 3].map(k => { const g = new THREE.CylinderGeometry(0.033, 0.033, 0.098, 18, 1, true).translate(0, 0.0595, 0), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setX(j, (k + u.getX(j)) / 4); return g; });
    const own = m => { m.userData.outdoor = true; return m; };
    can = { body, ends: [new THREE.LatheGeometry(V([[0, 0.004], [0.024, 0.001], [0.027, 0], [0.033, 0.0105]]), 18), new THREE.LatheGeometry(V([[0.033, 0.1085], [0.027, 0.118], [0.0265, 0.121], [0.025, 0.119], [0.0245, 0.115], [0, 0.115]]), 18)], label: own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.32, metalness: 0.35 })), metal: own(new THREE.MeshStandardMaterial({ color: '#c8ccd0', roughness: 0.25, metalness: 0.9, side: THREE.DoubleSide })) };
  }
  const g = new THREE.Group(); g.add(new THREE.Mesh(can.body[i % 4], can.label), ...can.ends.map(e => new THREE.Mesh(e, can.metal))); return g;
}
function swap(group, make) {
  if (!group || done.has(group)) return; done.add(group);
  group.traverse(o => { if (o.isMesh) o.visible = false; }); make(group); status.replaced++;
}
function install(chunk) {
  const G = chunk?.gameplay, ticket = G?.ticketMachine, parent = ticket?.parent; if (!parent || !status.loaded) return;
  for (const b of parent.children.filter(n => n.isGroup && !n.userData?.interaction && !n.name).slice(0, 2)) swap(b, () => {});   // benches: StationKit
  swap(ticket, g => { Props.scatter(g, 'ticket', [[0, 0, 0, -Math.PI / 2, 1.04]]); });
  G.items.forEach((it, i) => swap(it, g => pfandModel(g, it.children.length > 1, i, chunk.station.index || 0, -0.08)));
}
/** Bottle or can with a soft ring of light on the floor, so you can still find it. Also used for the U8 (Phase1315V1). */
export function pfandModel(g, bottle, i, k = 0, y = 0) {
  if (bottle) Props.scatter(g, i % 4 ? 'bottles' : 'bottles2', [[0, y, 0, i, 1.25]]); else { const m = canModel(i + k); m.name = 'Prop_Can'; m.scale.setScalar(1.6); m.position.y = y; m.rotation.y = i * 1.7; g.add(m); }
  const r = new THREE.Mesh(RING, GLOW); r.rotation.x = -Math.PI / 2; r.position.y = y + 0.014; r.name = 'Prop_PfandGlow'; g.add(r);
}
const RING = new THREE.CircleGeometry(0.26, 24), GLOW = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.MeshBasicMaterial({ name: 'PfandGlow', map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }); })();
Props.load('station').then(r => { if (!r) { status.errors.push('station props'); return; } status.loaded = true; for (const w of worlds) for (const c of w.chunks.values()) install(c); });
const orig = WorldStreamer.prototype.load;
WorldStreamer.prototype.load = function (index, ...args) { const existed = this.chunks.has(index), result = orig.call(this, index, ...args); worlds.add(this); if (!existed) install(this.chunks.get(index)); return result; };
window.BerlinBlenderProps = { get status() { return { ...status }; }, check: () => ({ ...status }) };
