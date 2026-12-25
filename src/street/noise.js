// Berlin Life — street/noise: short noises, made on the spot: a hiss, a click, a bite, a bang (HandHeld.js, life/Guard.js).
//   noise(seconds, frequency of the band, loudness, how narrow the band is)
import { Ambience } from '../systems/Ambience.js';
import { look } from '../state/Chance.js';

export function noise(len, freq, gain, q = 0.8) {
  const c = Ambience.ctx; if (!c || c.state !== 'running') return; const b = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = look() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.setValueAtTime(gain, t + len * 0.7); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t);
}
