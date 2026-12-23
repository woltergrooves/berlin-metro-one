// Berlin Life — nikolaiviertel/sounds: bells, a small organ, a watchman's horn, doors, brushes, water, steps. All worked out here from sines and noise. Melodies long out of copyright:
// "Nun danket alle Gott" (Johann Crüger, 1647, cantor of the Nikolaikirche), "Lobe den Herren" (1665), the tune of the Ninth (Beethoven, 1824).
// Uses the one audio context of the city (Ambience.js); without it everything stays silent and everything else works.
import { Ambience } from '../../systems/Ambience.js';

let noise = null; const R = (a, b) => a + Math.random() * (b - a);
const hiss = c => { if (noise?.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noise = b); };
/** Noise through a filter. */
function n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.003, to = 0) { const c = Ambience.ctx; if (!c || vol < 0.0005) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t, R(0, 1.5)); s.stop(t + len + 0.05); }
/** A tone that dies away. */
function o(hz, len, vol, at = 0, type = 'sine', to = 0, rise = 0.004) { const c = Ambience.ctx; if (!c || vol < 0.0005) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
/** Held tone of a pipe. */
function pipe(hz, len, vol, at) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at; for (const [k, v] of [[1, 1], [2, 0.5], [3, 0.16], [4, 0.2]]) { const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = hz * k; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.06); g.gain.setValueAtTime(vol * v, t + Math.max(0.07, len - 0.1)); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.35); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.4); } }
const hz = (root, k) => root * 2 ** ([0, 2, 4, 5, 7, 9, 11][((k - 1) % 7 + 7) % 7] / 12 + Math.floor((k - 1) / 7));
/** [step of the scale, beats]. 1 = the keynote, 8 = an octave higher, 0 and less = below it. */
export const TUNES = {
  freude: { name: 'The tune of the Ninth', by: 'Ludwig van Beethoven, 1824', beat: 0.42, L: [[3, 1], [3, 1], [4, 1], [5, 1], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [1, 1], [2, 1], [3, 1], [3, 1.5], [2, 0.5], [2, 2]] },
  danket: { name: 'Nun danket alle Gott', by: 'Johann Crüger, 1647, cantor at the Nikolaikirche', beat: 0.52, L: [[5, 1], [5, 1], [5, 1], [6, 1], [6, 1], [5, 2], [3, 1], [4, 1], [3, 1], [2, 1], [3, 1], [2, 1], [1, 2]] },
  lobe: { name: 'Lobe den Herren', by: 'printed in Stralsund, 1665', beat: 0.44, L: [[1, 1], [1, 1], [5, 1], [3, 1.5], [2, 0.5], [1, 1], [0, 1], [-1, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 3], [1, 3]] },
};
export const length = k => TUNES[k].L.reduce((s, q) => s + q[1], 0) * TUNES[k].beat;
export const Snd = {
  /** One bell of the carillon. */
  bell: (f, v = 0.2, at = 0) => { for (const [k, a, l] of [[0.5, 0.35, 3.2], [1, 1, 2.6], [1.19, 0.5, 1.8], [1.5, 0.3, 1.4], [2, 0.6, 1.6], [2.67, 0.22, 0.8], [4.1, 0.12, 0.4]]) o(f * k, l, v * a, at); },
  note: (k, v = 0.2, at = 0, root = 392) => Snd.bell(hz(root, k), v, at),
  tune: (id, v, at = 0) => { let t = at; for (const [k, b] of TUNES[id].L) { Snd.note(k, v, t); t += b * TUNES[id].beat; } return t; },
  /** The clock strikes: h heavy blows. */
  strike: (h, v = 0.22, at = 0) => { for (let i = 0; i < h; i++) for (const [f, a, l] of [[131, 1, 5], [262, 0.6, 4], [314, 0.45, 3], [393, 0.35, 2.4], [524, 0.25, 1.8]]) o(f, l, v * a, at + i * 1.7); },
  /** The chorale on the organ: tune, a third or sixth under it, the keynote in the bass. */
  organ: (id, v = 0.05) => { let t = 0.1; const T = TUNES[id]; for (const [k, b] of T.L) { const l = b * T.beat * 1.35; pipe(hz(349, k), l, v, t); pipe(hz(349, k - 2), l, v * 0.6, t); pipe(hz(174.5, [1, 5, 1, 4, 5, 4, 5][((k - 1) % 7 + 7) % 7]), l, v * 0.7, t); t += l; } return t; },
  horn: () => { for (const [f, at, l] of [[196, 0, 0.9], [196, 1.05, 0.25], [294, 1.35, 1.6]]) for (const [k, a] of [[1, 0.2], [2, 0.12], [3, 0.08], [4, 0.04]]) o(f * k, l, a, at, k > 2 ? 'sine' : 'triangle', 0, 0.09); },
  rattle: () => { for (let i = 0; i < 3; i++) { n(380, 1.6, 0.09, 0.5, i * 0.17); o(110, 0.1, 0.22, i * 0.17, 'triangle', 80); } n(2900, 6, 0.08, 0.12, 0.6); }, door: () => { n(620, 7, 0.7, 0.1, 0, 'bandpass', 0.2, 420); n(260, 1.2, 0.2, 0.7, 0.75); o(82, 0.3, 0.4, 0.75, 'triangle', 55); }, key: () => { n(3600, 9, 0.06, 0.16); n(2700, 9, 0.07, 0.16, 0.13); n(420, 2, 0.1, 0.3, 0.3); },
  brush: () => { for (let i = 0; i < 4; i++) n(3400, 0.8, 0.16, 0.13, i * 0.2, 'bandpass', 0.05); }, trowel: () => { n(2500, 3, 0.2, 0.2, 0, 'bandpass', 0.02, 1500); n(900, 1, 0.1, 0.2, 0.22); }, find: () => { o(1240, 0.3, 0.08); o(1860, 0.4, 0.06, 0.09); }, box: () => { n(700, 1.4, 0.07, 0.3); n(1500, 3, 0.05, 0.1, 0.06); },
  stone: i => { const p = i % 2 ? 1.07 : 1; n(2300 * p, 1.2, 0.04, 0.16); n(800 * p, 1, 0.08, 0.13); }, splash: () => { n(900, 0.7, 1.4, 0.22, 0, 'lowpass', 0.1); n(2600, 0.8, 0.8, 0.07, 0.15, 'bandpass', 0.2); }, rope: () => { n(1100, 2, 0.35, 0.16, 0, 'bandpass', 0.1, 700); n(300, 2, 0.12, 0.3, 0.36); }, engine: () => { for (let i = 0; i < 16; i++) o(58, 0.13, 0.13, i * 0.14, 'triangle', 44); }, tap: () => { n(2100, 1.5, 0.9, 0.1, 0, 'bandpass', 0.1, 900); o(420, 0.2, 0.05, 0.95, 'sine', 300); }, batons: () => { n(520, 2.2, 0.06, 0.28); o(150, 0.06, 0.16, 0, 'triangle', 100); },
};
