// Berlin Life — staaken/sounds: steps in a vault, drops, a clap that comes back, a heart, a blackbird a long way off, wind on the hill, a bell, a projector handle, a knife on a board.
// All worked out here. Uses the one audio context of the city (Ambience.js); without it everything stays silent and everything else works.
import { Ambience } from '../../systems/Ambience.js';

let noise = null; const hiss = c => { if (noise?.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 48271) % 2147483647; d[i] = s / 1073741823.5 - 1; } return (noise = b); };
/** Noise through a filter. */
function n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.003, to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t, (hz * 7.3 + at) % 1.5); s.stop(t + len + 0.05); }
/** A tone that dies away. */
function o(hz, len, vol, at = 0, type = 'sine', to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
export const Snd = {
  step: i => { const p = i % 2 ? 1.08 : 1; for (let k = 0; k < 4; k++) n(1500 * p - k * 220, 1.1, 0.05 + k * 0.05, 0.14 / (1 + k * 2.4), k * 0.11); },
  grass: i => n(3100 + (i % 3) * 300, 0.7, 0.13, 0.05, 0, 'bandpass', 0.03), drop: () => { for (const [a, v] of [[0, 0.07], [0.17, 0.03], [0.36, 0.014], [0.58, 0.007]]) o(1380, 0.12, v, a, 'sine', 880); },
  /** k 0 … 1: how much of the room answers. */
  clap: k => { n(1700, 0.8, 0.05, 0.5); const m = 2 + Math.round(k * 9); for (let i = 1; i <= m; i++) { const v = 0.32 * (0.35 + 0.65 * k) * 0.72 ** i; n(1700 - i * 70, 1 + k, 0.05 + 0.03 * i, v, i * (0.045 + 0.055 * k)); if (k > 0.8) n(520, 3, 0.4, v * 0.5, i * 0.1); } },
  heart: () => { o(58, 0.16, 0.22, 0, 'sine', 40); o(50, 0.14, 0.15, 0.26, 'sine', 36); }, bird: () => { let t = 0; for (const f of [2100, 2480, 2300, 1900, 2650, 3100]) { o(f, 0.17, 0.014, t, 'sine', f * (f > 2400 ? 0.86 : 1.12)); t += 0.15 + (f % 7) * 0.02; } },
  door: () => { n(240, 1.4, 0.5, 0.4); o(74, 0.5, 0.3, 0, 'triangle', 52); for (let k = 1; k < 5; k++) n(300, 1.2, 0.5, 0.2 / k, k * 0.17); n(2200, 6, 0.3, 0.05, 0.05, 'bandpass', 0.1, 1500); },
  gust: v => n(420, 0.6, 2.6, 0.1 * v, 0, 'bandpass', 1.1, 620), whoosh: () => n(900, 0.8, 0.5, 0.2, 0, 'bandpass', 0.12, 2200), land: () => { n(700, 0.9, 0.18, 0.25); n(2600, 0.7, 0.3, 0.06, 0.04); },
  crank: i => { n(2400, 5, 0.03, 0.09); n(900 + (i % 4) * 60, 3, 0.03, 0.05, 0.035); }, motor: () => { o(82, 1.7, 0.05, 0, 'sawtooth', 90); n(300, 2, 1.7, 0.07, 0, 'bandpass', 0.2); },
  chop: () => { n(1100, 1.6, 0.04, 0.3); o(190, 0.06, 0.18, 0, 'triangle', 120); }, sizzle: () => n(5200, 0.7, 1.6, 0.05, 0, 'highpass', 0.1), bell: () => { for (const [f, v, l] of [[262, 0.2, 3.6], [524, 0.11, 2.6], [626, 0.08, 2.2], [786, 0.06, 1.6]]) o(f, l, v); }, coin: () => { o(2300, 0.2, 0.06); o(3100, 0.25, 0.04, 0.06); },
};
