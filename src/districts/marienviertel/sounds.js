// Berlin Life — marienviertel/sounds: organ pipes, a coin in the water, the great bell. Worked out from sines and noise, through the one audio context of the city (Ambience.js). Without it all stays silent.
// Tunes long out of copyright: "Vom Himmel hoch" (Leipzig, 1539), "Lobe den Herren" (Stralsund, 1665).
import { Ambience } from '../../systems/Ambience.js';

function pipe(hz, len, vol, at) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at; for (const [k, v] of [[1, 1], [2, 0.5], [3, 0.16], [4, 0.2]]) { const s = c.createOscillator(), g = c.createGain(); s.frequency.value = hz * k; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.06); g.gain.setValueAtTime(vol * v, t + Math.max(0.07, len - 0.1)); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.4); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.5); } }
function tone(hz, len, vol, at = 0, to = 0) { const c = Ambience.ctx; if (!c || vol < 0.0005) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
const step = (root, k) => root * 2 ** ([0, 2, 4, 5, 7, 9, 11][((k - 1) % 7 + 7) % 7] / 12 + Math.floor((k - 1) / 7));
/** [step of the scale, beats] */
const TUNES = {
  himmel: [0.5, [[8, 1], [7, 1], [6, 1], [7, 1], [5, 1], [6, 1], [7, 1], [8, 2], [8, 1], [5, 1], [5, 1], [3, 1], [5, 1], [4, 1], [3, 2], [3, 1], [6, 1], [6, 1], [5, 1], [6, 1], [4, 1], [3, 2], [8, 1], [7, 1], [6, 1], [5, 1], [4, 1], [3, 0.5], [2, 0.5], [1, 3]]],
  lobe: [0.44, [[1, 1], [1, 1], [5, 1], [3, 1.5], [2, 0.5], [1, 1], [0, 1], [-1, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 3], [1, 3]]],
};
export const Snd = {
  /** → seconds until it is over. */
  organ(id, v = 0.05) { let t = 0.1; const [beat, L] = TUNES[id]; for (const [k, b] of L) { const l = b * beat * 1.3; pipe(step(330, k), l, v, t); pipe(step(330, k - 2), l, v * 0.55, t); pipe(step(165, [1, 5, 1, 4, 5, 4, 5][((k - 1) % 7 + 7) % 7]), l, v * 0.7, t); t += l; } return t; },
  coin: () => { tone(2600, 0.09, 0.05); tone(700, 0.16, 0.12, 0.42, 1500); tone(480, 0.2, 0.07, 0.5, 900); },
  bell: (h, v) => { for (let i = 0; i < h; i++) for (const [f, a, l] of [[116, 1, 5], [232, 0.6, 4], [276, 0.4, 3], [348, 0.35, 2.4], [466, 0.2, 1.8]]) tone(f, l, v * a, i * 1.9); },
};
