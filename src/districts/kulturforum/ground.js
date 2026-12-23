// Berlin Life — kulturforum/ground: the Tilla-Durieux-Park, one long lawn that is twisted like a towel (the west side rises at one end, the east side at the other), the long seesaws in the gap,
// the signposts of the Kulturforum, plates to read. Everything here belongs to live.js, which puts it up when you come and takes it away when you go.
import { Build, M, sign, put, THREE } from '../kit.js';
import { Shell, inside, mix, skin, smooth, PI, rnd } from './lib.js';
import { T4 } from './forum.js';

/** The two halves of the lawn: corners west and east at the north end, then at the south end. */
export const LAWN = [[[-2230.4, 1220.6], [-2194.2, 1207.6], [-2302.4, 1410.4], [-2275.6, 1420.6]], [[-2317.2, 1448], [-2289, 1458.4], [-2368.2, 1581.4], [-2349, 1617.4]]];
const TOP = 3.5, west = s => TOP * smooth(1 - s * 2.4), east = s => TOP * smooth((s - 0.583) * 2.4);
/** Place on a lawn: s along it (0 north … 1 south), t across (0 west … 1 east) → x, z and height of the grass. */
export function lawn(n, s, t) { const [a, b, c, d] = LAWN[n], x = mix(mix(a[0], c[0], s), mix(b[0], d[0], s), t), z = mix(mix(a[1], c[1], s), mix(b[1], d[1], s), t), e = 0.075, y = t < e ? west(s) * t / e : t > 1 - e ? east(s) * (1 - t) / e : mix(west(s), east(s), (t - e) / (1 - 2 * e)); return [x, 0.1 + Math.max(0, y), z]; }
/** Walls round the parts that are too high to walk into: only the flat middle stays open. */
export const EDGES = [0, 1].flatMap(n => { const P = (s, t) => { const p = lawn(n, s, t); return [p[0], p[2]]; }, L = [], S = (a, b) => L.push([...a, ...b]); for (const [s0, s1] of [[0, 0.4], [0.6, 1]]) { S(P(s0, 0), P(s0, 1)); S(P(s1, 0), P(s1, 1)); for (let i = 0; i < 8; i++) { const a = mix(s0, s1, i / 8), b = mix(s0, s1, (i + 1) / 8); S(P(a, 0), P(b, 0)); S(P(a, 1), P(b, 1)); } } return L; });
export const WIP = { x: -2299.8, z: 1443.8, yaw: -0.336, len: 13, n: 4 };
/** Foot of the seesaw number i and its yaw: two pairs behind the playground, your seat is always the outer end (+x). */
export const seesaw = i => { const c = Math.cos(WIP.yaw), s = Math.sin(WIP.yaw), u = i % 2 ? 7.2 : -7.2, v = i > 1 ? 6 : 3; return [WIP.x + u * c + v * s, WIP.z - u * s + v * c, WIP.yaw + (i % 2 ? 0 : PI)]; };
/** Things to read: [x, z, yaw (where the board looks), title, German line on the board, what you read, quiet = a memorial]. */
export const PLATES = [
  [-3084.6, 1229, PI / 2 - 0.27, 'Gedenkstätte Deutscher Widerstand', 'Bendlerblock · Eintritt frei', 'The Bendlerblock was built from 1911 to 1914 for the navy. In 1944 the General Army Office and the command of the Reserve Army had their rooms here. From here officers round Claus Schenk Graf von Stauffenberg tried to overthrow the regime on 20 July 1944. The memorial tells about them and about many others who resisted. The gate to the courtyard is open.', 1],
  [-3113.6, 1212.8, -0.29, 'Im Hof des Bendlerblocks', '20. Juli 1944', 'After the attempt to kill Hitler had failed, Claus Schenk Graf von Stauffenberg, Friedrich Olbricht, Albrecht Ritter Mertz von Quirnheim and Werner von Haeften were shot in this courtyard in the night of 20 July 1944. Ludwig Beck died in the building in the same night.', 1],
  [-3374, 1240, -1.93, 'Ehrenmal der Bundeswehr', 'Hildebrandstraße · seit 2009', 'This memorial is for the members of the Bundeswehr, soldiers and civilians, who lost their lives in the course of their service. It was opened on 8 September 2009. The architect was Andreas Meck.', 1],
  [-2311.5, 1172.2, -2.2, 'Weinhaus Huth', 'erbaut 1912', 'A wine merchant had his house built on a steel frame, because of the weight of the bottles. It stood when almost everything round it was gone, and for years it was the only house on an empty plain beside the Wall. The new quarter was built round it.', 0],
  [-2823.4, 1155.4, 1.42, 'Kulturforum', 'Gemäldegalerie · Kupferstichkabinett · Kunstgewerbemuseum · Kunstbibliothek', 'Behind the sloping square you find painting from the 13th to the 18th century, half a million prints, dresses and chairs, and a library where all of it is explained. Closed on Mondays, like so much that is beautiful.', 0],
  [-2204.6, 1084.4, 0.6, 'Verkehrsturm', '1924 · Nachbau 1997', 'In 1924 so many trams, cars, horses and people met here that somebody put a policeman into a tower with three lamps. He switched by hand, watch in hand. By 1937 the tower was gone. This is a copy, and the crossing manages without it.', 0],
];
/** Tiergartenstraße 4: read standing at the long desk. [place along the desk, text] */
export const T4_TEXT = [[-9, 'Tiergartenstraße 4', 'A villa stood here. From April 1940 it housed the office that organised the murder of people in hospitals and homes. After the address it was called “T4”.'], [-3, 'Whom they murdered', 'People with mental illnesses and disabilities. Assessors decided about them from forms, without having seen them. In 1940 and 1941 more than 70,000 were killed with gas in six institutions.'], [3, 'Afterwards', 'In August 1941 the killing with gas was stopped here, after protests as well. It went on in the institutions, with drugs and with hunger. In all about 300,000 people were murdered in Germany and in the occupied countries.'], [9, 'Remembering', 'From 1989 a plate in the pavement recalled what had been planned here. The blue wall of glass has stood since September 2014.']];

/** The Piazzetta: bands of slabs in a zigzag, grey and pale red in turn, and flat steps down to the street (as the aerial view of 2025 shows them). The slope itself is in the height of the city, about a metre of it. */
const PIAZZA = [[-2866, 1063], [-2844, 1034], [-2824, 1041], [-2806, 1048], [-2789, 1062], [-2787, 1082], [-2788, 1106], [-2798, 1118], [-2806, 1132], [-2826, 1132], [-2870, 1118], [-2884, 1121], [-2876, 1100], [-2872, 1083]];
function square() {
  const s = new Shell(), a = 0.37, c = Math.cos(a), n = Math.sin(a), at = (u, v) => [-2833 + u * c - v * n, 1084 + u * n + v * c], ok = p => inside(PIAZZA, ...p) && !(Math.abs((p[0] + 2805) * c + (p[1] - 1087) * n) < 5 && Math.abs(p[1] - 1087) < 12); let row = 0;
  for (let u = -46; u <= 46; u += 3.1, row++) for (let i = -12; i < 12; i++) { const e = [0, 1].map(d => at(u + ((i + d) % 2 ? 3.2 : 0), (i + d) * 4)), f = [0, 1].map(d => at(u + 1.25 + ((i + d) % 2 ? 3.2 : 0), (i + d) * 4)); if (![...e, ...f].every(ok)) continue; const k = rnd(row, i) * 0.1 + 0.95, col = '#' + new THREE.Color(row % 4 === 1 ? '#b98f84' : row % 2 ? '#8c8e90' : '#d8d5cd').multiplyScalar(k).getHexString(), P = p => [p[0], 0.112, p[1]]; s.quad(P(e[1]), P(f[1]), P(f[0]), P(e[0]), col); }
  for (let i = 0; i < 7; i++) s.box(i % 2 ? '#bdb9b0' : '#a5a29a', 0.42, 0.035, 26, -2787.6 + i * 0.85, 0.1, 1093, 0.02); return s;
}

export class Ground {
  constructor(root) {
    const g = this.g = new THREE.Group(); g.name = 'Kulturforum_Ground'; root.add(g); const s = new Shell(); this.mat = skin('lawn');
    for (const n of [0, 1]) { const NS = 36, T = [0, 0.075, 0.28, 0.5, 0.72, 0.925, 1]; for (let i = 0; i < NS; i++) for (let j = 0; j < T.length - 1; j++) { const a = lawn(n, i / NS, T[j]), b = lawn(n, (i + 1) / NS, T[j]), c = lawn(n, (i + 1) / NS, T[j + 1]), d = lawn(n, i / NS, T[j + 1]), steep = j === 0 || j === T.length - 2, k = 0.86 + rnd(i, j, n) * 0.18, col = '#' + new THREE.Color(steep ? '#51602f' : '#5f7238').multiplyScalar(k).getHexString(); s.quad(a, b, c, d, col); }
      for (const e of [0, 1]) { const pts = T.map(t => lawn(n, e, t)); for (let j = 0; j < pts.length - 1; j++) { const p = pts[j], q = pts[j + 1], P = [p[0], 0, p[2]], Q = [q[0], 0, q[2]]; if (e) s.quad(P, Q, q, p, '#51602f'); else s.quad(Q, P, p, q, '#51602f'); } } }
    this.lawn = s.mesh(this.mat); g.add(this.lawn);
    // seesaws: steel feet, beams as long as a bus
    const k = new Build(); this.beams = []; for (let i = 0; i < WIP.n; i++) { const [x, z, y] = seesaw(i); k.at(x, 0, z, y).box('#7d8385', 0.7, 0.62, 0.5, 0, 0, 0).box('#c9c5ba', 3, 0.05, 1.6, 0, 0.1, 0).at(); const b = new Build(); b.box('#b9833e', WIP.len, 0.16, 0.34, 0, -0.08, 0).box('#6d7375', 1, 0.2, 0.4, 0, -0.1, 0); for (const e of [-1, 1]) { b.box('#8a5a2c', 0.75, 0.05, 0.42, e * (WIP.len / 2 - 0.5), 0.08, 0).box('#6d7375', 0.05, 0.46, 0.05, e * (WIP.len / 2 - 1.05), 0.08, 0).box('#6d7375', 0.05, 0.05, 0.6, e * (WIP.len / 2 - 1.05), 0.5, 0); } const m = b.mesh(M.plain()); m.rotation.order = 'YXZ'; m.position.set(x, 0.72, z); m.rotation.y = y; m.rotation.z = (i > 1 ? 1 : -1) * 0.085; g.add(m); this.beams.push(m); }
    // boards to read, two signposts, cobbles in a double line where the Wall ran
    for (const [x, z, y, t, l, , q] of PLATES) { k.at(x, 0, z, y).box(q ? '#4b4e4f' : '#3a4145', 0.08, 1.05, 0.08, -0.5, 0, 0).box(q ? '#4b4e4f' : '#3a4145', 0.08, 1.05, 0.08, 0.5, 0, 0).box(q ? '#4b4e4f' : '#3a4145', 1.35, 0.72, 0.05, 0, 0.95, 0).at(); const m = sign(`${t}\n${l.length > 34 ? l.replace(' · Kunstgewerbemuseum', '\nKunstgewerbemuseum') : l}`, 1.27, 0.64, { color: '#efece2', bg: q ? '#3b3e40' : '#2c4a56', font: '600 {s}px "Helvetica Neue", Arial', day: 0.05, night: 0.3 }); g.add(put(m, x + Math.sin(y) * 0.032, 1.31, z + Math.cos(y) * 0.032, y)); }
    for (let i = 0; i < 90; i++) { const f = i / 90, x = mix(-2186, -2149.5, f), z = mix(1128, 1174, f); k.at(x, 0, z, 0.67).box(i % 3 ? '#8f8b82' : '#a39e93', 0.13, 0.115, 0.2, -0.09, 0, 0).box(i % 4 ? '#96928a' : '#7d7a72', 0.13, 0.115, 0.2, 0.09, 0, 0).at(); } g.add(k.mesh(M.stone()), square().mesh(M.stone()));
  }
  /** Grass by the calendar. */
  season(S) { const w = S.snow > 0.2 ? Math.min(1, S.snow) : 0, dry = S.month <= 3 || S.month >= 11 ? 1 : 0; this.mat.color.setRGB(mix(dry ? 1.1 : 1, 4.4, w), mix(dry ? 0.86 : 1, 3.8, w), mix(1, 8, w)); }
  drop() { this.g.removeFromParent(); this.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (!o.material.userData.shared) o.material.dispose(); } }); }
}
/** Where you stand to read text number i at Tiergartenstraße 4. */
export const t4At = i => { const c = Math.cos(T4.yaw), s = Math.sin(T4.yaw), [u] = T4_TEXT[i], v = 6.3; return [T4.x + u * c + v * s, T4.z - u * s + v * c]; };
