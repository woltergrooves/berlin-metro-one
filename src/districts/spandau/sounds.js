// Berlin Life — spandau/sounds: steps on wood and stone, drops, wings, a very small squeak, wind on the tower, a pebble in the well, an echo in the gateway.
// All worked out here. Uses the one audio context of the city (Ambience.js); without it everything stays silent and everything else works.
import { Ambience } from '../../systems/Ambience.js';

let noise = null; const R = (a, b) => a + Math.random() * (b - a);
const hiss = c => { if (noise?.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noise = b); };
/** Noise through a filter. */
function n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.003, to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t, R(0, 1.5)); s.stop(t + len + 0.05); }
/** A tone that dies away. */
function o(hz, len, vol, at = 0, type = 'sine', to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
export const Snd = {
  wood: i => { const p = i % 2 ? 1.1 : 1; n(420 * p, 1.2, 0.09, 0.32); o(120 * p, 0.09, 0.2, 0, 'sine', 70); if (i % 7 === 3) n(1500, 9, 0.16, 0.05, 0.04, 'bandpass', 0.05, 900); },
  stone: i => { const p = i % 2 ? 1.07 : 1; n(2300 * p, 1.2, 0.04, 0.2); n(800 * p, 1, 0.08, 0.16); },
  drop: () => { o(1450, 0.12, 0.07, 0, 'sine', 900); o(1450, 0.1, 0.025, 0.16, 'sine', 900); o(1450, 0.1, 0.012, 0.33, 'sine', 900); },
  wings: () => { for (let i = 0; i < 9; i++) n(700, 0.8, 0.05, 0.12 * (1 - i / 12), i * 0.075); }, squeak: () => { for (let i = 0; i < 4; i++) o(6200 - i * 300, 0.035, 0.035, i * 0.06, 'triangle', 5200); },
  gust: v => n(420, 0.6, 2.6, 0.1 * v, 0, 'bandpass', 1.1, 620), pebble: d => { n(1900, 2, 0.04, 0.12); o(520, 0.35, 0.3, d, 'sine', 210); n(900, 0.8, 0.5, 0.2, d, 'lowpass', 0.01); n(900, 0.8, 0.5, 0.07, d + 0.24, 'lowpass', 0.01); },
  call: () => { for (let k = 0; k < 5; k++) { o(330, 0.24, 0.2 / (1 + k * 1.6), k * 0.34, 'sawtooth', 300); n(900, 4, 0.22, 0.16 / (1 + k * 1.5), k * 0.34); } }, clunk: () => { n(300, 1.5, 0.16, 0.5); o(90, 0.25, 0.4, 0, 'triangle', 60); n(2600, 3, 0.05, 0.12, 0.05); }, bell: () => { for (const [f, v, l] of [[196, 0.24, 4], [392, 0.14, 3], [470, 0.11, 2.4], [588, 0.09, 2], [784, 0.05, 1.4]]) o(f, l, v); },
};
