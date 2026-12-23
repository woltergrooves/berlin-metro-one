// Berlin Life — dahlem/sounds: the air of the Tropenhaus (water, drops, a hum of pipes, rain on the glass), the whistle of the little frogs, the hiss of the fog, a pig, pages.
// All worked out here with the one audio context of the city (Ambience.js). Without it everything stays silent and everything else works.
import { Ambience } from '../../systems/Ambience.js';

const R = (a, b) => a + Math.random() * (b - a); let noise = null;
const hiss = c => { if (noise && noise.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noise = b); };
/** Short sounds. */
const tone = (f0, f1, len, vol, at = 0, type = 'sine', rise = 0.01) => { const c = Ambience.ctx, o = Ambience.master; if (!c || !o || vol < 0.0008) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(o); s.start(t); s.stop(t + len + 0.02); };
const puff = (hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.005) => { const c = Ambience.ctx, o = Ambience.master; if (!c || !o) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; b.type = type; b.frequency.value = hz; b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(o); s.start(t, R(0, 2)); s.stop(t + len + 0.02); };
export const Snd = {
  /** Two notes, the second one higher: about three centimetres of frog. near 0 … 1 */
  frog: near => { const v = 0.012 + near * near * 0.075; tone(2050, 2120, 0.09, v * 0.7); tone(2500, 3500, 0.17, v, 0.1); },
  drop: v => tone(R(900, 1500), R(1800, 2600), 0.06, 0.02 * v), fog: () => { puff(5200, 0.5, 9, 0.09, 0, 'highpass', 0.8); puff(240, 2, 0.5, 0.2); }, clank: () => { tone(420, 390, 0.4, 0.05, 0, 'triangle'); tone(1130, 1100, 0.25, 0.03, 0.02); puff(2400, 1, 0.05, 0.12); },
  grunt: () => { for (let i = 0; i < 3; i++) { tone(95 + i * 6, 70, 0.12, 0.12, i * 0.17, 'sawtooth'); puff(420, 2, 0.12, 0.12, i * 0.17); } }, baa: () => { for (let i = 0; i < 9; i++) tone(330 - i * 5, 318 - i * 5, 0.075, 0.035, i * 0.07, 'sawtooth'); }, cluck: () => { for (let i = 0; i < 4; i++) tone(620, 470, 0.05, 0.05, i * 0.13 + (i === 3 ? 0.1 : 0), 'square'); },
  page: () => { puff(3400, 0.7, 0.16, 0.05, 0, 'bandpass', 0.05); }, thud: () => { puff(260, 1, 0.09, 0.22); tone(120, 80, 0.08, 0.1); }, psst: () => { puff(6200, 1.5, 0.4, 0.06, 0, 'bandpass', 0.06); }, bell: () => { tone(880, 876, 1.1, 0.05); tone(2210, 2200, 0.6, 0.02); }, projector: () => { for (let i = 0; i < 26; i++) puff(1800, 2, 0.03, 0.04, i * 0.07); },
};
/** Continuous layers: set(name, volume). */
export class Air {
  constructor() { this.L = new Map(); }
  set(k, v) { const c = Ambience.ctx; if (!c || !Ambience.master) return; let l = this.L.get(k); if (!l) { if (v <= 0) return; const [type, f, q] = { water: ['bandpass', 1150, 0.5], pipes: ['lowpass', 130, 1.2], rain: ['highpass', 3200, 0.3], quiet: ['lowpass', 260, 0.4] }[k], s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(Ambience.master); s.start(0, R(0, 2)); this.L.set(k, (l = { s, g })); } l.g.gain.setTargetAtTime(v, c.currentTime, 0.25); }
  stop() { for (const { s, g } of this.L.values()) try { g.gain.setTargetAtTime(0, Ambience.ctx.currentTime, 0.12); s.stop(Ambience.ctx.currentTime + 0.5); } catch { /* it has stopped by itself */ } this.L.clear(); }
}
