// Berlin Life — PlatformObjects: the things on U2 and U8 platforms you can use: ticket machine, machine for empties, bottles and cans.
// What they do: Tickets.js. You look at a thing and the button appears (systems/InteractionSystem.js); `hit` is the invisible box you look at, so that a can is not hard to aim at.
import * as THREE from 'three';
import { Props } from '../state/Props.js';
import { Kit } from './Kit.js';
import { palette } from './Paint.js';

const P = palette(), BOX = new THREE.BoxGeometry(1, 1, 1), RING = new THREE.CircleGeometry(0.26, 24).rotateX(-Math.PI / 2);
const own = m => { m.userData.outdoor = true; return m; };   // MaterialBase leaves these alone
let can = null, glow = null;
function cans() {
  if (can) return can; const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  [['#c5281c', '#ffe9c4', 'KOLA'], ['#1f5fa8', '#ffffff', 'SPREE'], ['#2f7d44', '#f6e27a', 'MATE'], ['#d99a1c', '#20140a', 'PILS']].forEach(([a, b, t], k) => { x.fillStyle = a; x.fillRect(k * 128, 0, 128, 128); x.fillStyle = b; x.fillRect(k * 128, 20, 128, 5); x.fillRect(k * 128, 104, 128, 5); x.font = '900 34px Arial'; x.textAlign = 'center'; x.save(); x.translate(k * 128 + 64, 74); x.rotate(-0.12); x.fillText(t, 0, 0, 116); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const V = a => a.map(p => new THREE.Vector2(...p)), label = own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.32, metalness: 0.35 })), metal = own(new THREE.MeshStandardMaterial({ color: '#c8ccd0', roughness: 0.25, metalness: 0.9, side: THREE.DoubleSide }));
  return (can = [0, 1, 2, 3].map(k => { const body = new THREE.CylinderGeometry(0.033, 0.033, 0.098, 18, 1, true).translate(0, 0.0595, 0), u = body.attributes.uv; for (let j = 0; j < u.count; j++) u.setX(j, (k + u.getX(j)) / 4); const kit = new Kit(); kit.add(label, body); kit.add(metal, new THREE.LatheGeometry(V([[0, 0.004], [0.024, 0.001], [0.027, 0], [0.033, 0.0105]]), 18)); kit.add(metal, new THREE.LatheGeometry(V([[0.033, 0.1085], [0.027, 0.118], [0.0265, 0.121], [0.025, 0.119], [0.0245, 0.115], [0, 0.115]]), 18)); return kit.build('Prop_Can'); }));
}
/** A soft ring of light on the floor, so that you can still find it. */
function ring() {
  if (!glow) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glow = new THREE.MeshBasicMaterial({ name: 'PfandGlow', map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }); }
  const r = new THREE.Mesh(RING, glow); r.name = 'Prop_PfandGlow'; r.position.y = 0.014; return r;
}
function thing(parent, at, hit, interaction) {
  const g = new THREE.Group(), h = new THREE.Mesh(BOX); g.position.set(...at); h.visible = false; h.scale.set(hit[0], hit[1], hit[2]); h.position.set(hit[3] || 0, hit[1] / 2, 0); h.name = 'Hit'; g.add(h); g.userData.hit = h; g.userData.interaction = interaction; parent.add(g); return g;
}
/** The green machine that takes your bottles, and the yellow ticket machine of the U8: one shape for all stations. */
const shapes = {};
const returnShape = () => (shapes.back ||= (() => { const k = new Kit(); k.box(P.lam(0x2f7652), 0.9, 2.05, 1.1, 0, 1.02, 0); k.box(P.lam(0x25292c), 0.08, 0.65, 0.67, -0.47, 1.32, 0); k.box(P.lam(0x697176), 0.12, 0.38, 0.45, -0.49, 0.55, 0); return k.build('PfandReturn'); })());
const ticketShape = () => (shapes.ticket ||= (() => { const k = new Kit(), dark = P.lam(0x17202b); k.box(P.lam(0xe5bd26), 0.85, 1.85, 0.55, 0, 0.925, 0); k.box(dark, 0.54, 0.5, 0.06, 0, 1.3, 0.31); k.box(dark, 0.4, 0.12, 0.07, 0, 0.6, 0.32); return k.build('U8TicketMachine'); })());

const U2 = [[3.45, -22, 1], [5.15, -3, 0], [5.75, 10, 1], [3.25, 23, 0], [4.95, 17, 1]], U8 = [[-10, 3.1, 0], [2, -3.2, 1], [13, 2.7, 0]];   // x, z, is it a bottle
export class PlatformObjects {
  /** interaction = where they are looked for; tickets = { menu(), giveBack(), take(id), taken(id) } */
  constructor(interaction, tickets) { this.interaction = interaction; this.tickets = tickets; }
  machine(parent, at, hit) { const T = this.tickets; return thing(parent, at, hit, { kind: 'ticket-machine', label: 'Buy BVG ticket', button: 'BUY TICKET', action: () => T.menu() }); }
  back(parent, at) { const T = this.tickets, g = thing(parent, at, [1, 2.05, 1.1], { kind: 'pfand-return', label: 'Return Pfand', button: 'RETURN PFAND', action: () => T.giveBack() }); g.add(returnShape().clone()); return g; }
  empty(parent, at, id, bottle, turn, look) {
    const T = this.tickets; if (T.taken(id)) return null;
    const g = thing(parent, at, [0.24, 0.54, 0.24], { kind: 'pfand', label: 'Take Pfand', button: 'TAKE PFAND', id, action: () => { if (!g.parent) return; this.interaction.remove(g); g.removeFromParent(); T.take(id); } });
    if (bottle) Props.scatter(g, turn % 4 ? 'bottles' : 'bottles2', [[0, 0, 0, turn, 1.25]]); else { const m = cans()[look % 4].clone(); m.scale.setScalar(1.6); m.rotation.y = turn * 1.7; g.add(m); } g.add(ring()); return g;
  }
  use(list) { const L = list.filter(Boolean); for (const g of L) this.interaction.add(g); return L; }
  /** On a U2 platform; the group has its zero in the middle of it. */
  u2(parent, station) {
    const tm = this.machine(parent, [5.95, 0, -10], [0.78, 2.14, 1.18]); Props.scatter(tm, 'ticket', [[0, 0, 0, -Math.PI / 2, 1.04]]);
    return this.use([tm, this.back(parent, [0.65, 0, 20]), ...U2.map(([x, z, b], i) => this.empty(parent, [x, 0, z], `${station.id}-pfand-${i + 1}`, b, i, i + station.index))]);
  }
  u8(parent, index) {
    const tm = this.machine(parent, [18, 0, 3.7], [0.85, 1.85, 0.65]); tm.add(ticketShape().clone());
    return this.use([tm, this.back(parent, [18, 0, -3.9]), ...U8.map(([x, z, b], i) => this.empty(parent, [x, 0.21, z], `u8:${index}:${i + 1}`, b, index * 3 + i, index * 3 + i))]);
  }
  drop(list) { for (const g of list || []) this.interaction.remove(g); }
}
