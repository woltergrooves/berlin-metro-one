// Berlin Life — treptow/sounds: what a noise maker for radio plays needs. Steps on stone, wood, carpet, gravel, sand and planks, two doors, a bell, keys, a suitcase, a cup,
// a clock, a telephone, rain, wind and a thunder sheet, and a voice that is only the melody of the words. All worked out here, nothing is downloaded.
// Uses the one audio context of the city (Ambience.js). Without it everything stays silent and everything else works.
import { Ambience } from '../../systems/Ambience.js';

const R = (a, b) => a + Math.random() * (b - a); let noise = null, room = null;
const hiss = c => { if (noise && noise.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (noise = b); };
/** The vaulted chamber under the stairs: 1.4 seconds of stone. */
const hall = c => { if (room && room.sampleRate === c.sampleRate) return room; const n = c.sampleRate * 1.4 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += 0.45 * ((Math.random() * 2 - 1) - y); d[i] = y * Math.exp(-i / n * 5.2) * (i < 200 ? i / 200 : 1); } } return (room = b); };

export class Foley {
  constructor() { this.echo = false; this.live = []; }
  get on() { return !!Ambience.ctx; }
  bus() { const c = Ambience.ctx; if (!c) return null; if (this.out && this.c === c) return this.out; this.c = c; const o = (this.out = c.createGain()); o.gain.value = 0.8; o.connect(Ambience.master); const v = c.createConvolver(), g = (this.wet = c.createGain()); v.buffer = hall(c); g.gain.value = 0; o.connect(v).connect(g).connect(Ambience.master); this.setEcho(this.echo); return o; }
  setEcho(on) { this.echo = on; if (this.wet) this.wet.gain.setTargetAtTime(on ? 1.5 : 0.12, this.c.currentTime, 0.05); }
  /** Noise through a filter: hz, sharpness, length, volume, when, type, rise time. */
  n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.002, to = 0) { const o = this.bus(); if (!o) return; const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; b.type = type; b.frequency.setValueAtTime(hz, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b).connect(g).connect(o); s.start(t, R(0, 2)); s.stop(t + len + 0.05); this.keep(s, t + len); }
  /** A tone that dies away. */
  o(hz, len, vol, at = 0, type = 'sine', to = 0) { const q = this.bus(); if (!q) return; const c = this.c, t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(q); s.start(t); s.stop(t + len + 0.03); this.keep(s, t + len); }
  keep(s, end) { const t = this.c.currentTime; this.live = this.live.filter(q => q[1] > t); this.live.push([s, end]); }
  /** Old hinges: stick, slip, stick, slip. */
  creak(len, vol, at = 0, lo = 48, hi = 130) { const q = this.bus(); if (!q) return; const c = this.c, t = c.currentTime + at, s = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; b.type = b2.type = 'bandpass'; b.Q.value = 7; b2.Q.value = 9; const n = 9; for (let i = 0; i <= n; i++) { const u = t + len * i / n; s.frequency.linearRampToValueAtTime(R(lo, hi), u); b.frequency.linearRampToValueAtTime(R(700, 1500), u); b2.frequency.linearRampToValueAtTime(R(1700, 2600), u); g.gain.linearRampToValueAtTime(i === n ? 0.0001 : vol * R(0.35, 1), u); } s.connect(b).connect(g); s.connect(b2).connect(g); g.connect(q); s.start(t); s.stop(t + len + 0.02); this.keep(s, t + len); }
  play(k, v = 1, i = 0) { const f = SOUND[k]; if (!f || !this.bus()) return; f(this, v, i); }
  /** Speaks a line without words: every vowel has its own shape of the mouth. Quiet, as from a small wireless in the next room. */
  voice(text, len, vol = 0.05, base = 172) { const q = this.bus(); if (!q) return; const c = this.c, V = { a: [760, 1250], e: [480, 1950], i: [300, 2300], o: [480, 850], u: [320, 760] }, L = [...text.toLowerCase()].filter(x => V[x] || x === '.' || x === ','), d = len / Math.max(8, L.length), t0 = c.currentTime + 0.1; const s = c.createOscillator(), a = c.createBiquadFilter(), b = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; a.type = b.type = 'bandpass'; a.Q.value = 5; b.Q.value = 7; g.gain.setValueAtTime(0.0001, t0); L.forEach((x, i) => { const t = t0 + i * d, p = V[x]; if (!p) { g.gain.linearRampToValueAtTime(0.0001, t); return; } s.frequency.linearRampToValueAtTime(base * (1 + 0.09 * Math.sin(i * 1.7) + 0.06 * Math.sin(i * 0.43) - 0.1 * i / L.length), t); a.frequency.linearRampToValueAtTime(p[0], t); b.frequency.linearRampToValueAtTime(p[1], t); g.gain.linearRampToValueAtTime(vol, t + d * 0.35); g.gain.linearRampToValueAtTime(vol * 0.25, t + d * 0.92); }); const e = t0 + L.length * d + 0.1; g.gain.linearRampToValueAtTime(0.0001, e); s.connect(a).connect(g); s.connect(b).connect(g); g.connect(q); s.start(t0); s.stop(e + 0.05); this.keep(s, e); }
  hush() { for (const [s] of this.live) try { s.stop(); } catch { /* it has stopped by itself */ } this.live = []; }
  stop() { this.hush(); const o = this.out, w = this.wet; this.out = this.wet = null; if (o) setTimeout(() => { o.disconnect(); w?.disconnect(); }, 200); }
}
const SOUND = {
  stone: (f, v, i) => { const p = i % 2 ? 1.08 : 1; f.n(2700 * p, 1.2, 0.035, 0.5 * v); f.n(900 * p, 1, 0.07, 0.4 * v); f.o(150 * p, 0.06, 0.3 * v, 0, 'sine', 90); f.n(3600, 1.5, 0.02, 0.16 * v, 0.085); },
  wood: (f, v, i) => { f.o(190 + (i % 3) * 14, 0.12, 0.5 * v, 0, 'triangle', 118); f.n(430, 2, 0.09, 0.6 * v); f.n(1500, 2, 0.03, 0.2 * v); if (i % 4 === 2) f.creak(0.34, 0.12 * v, 0.05, 90, 210); },
  carpet: (f, v) => { f.n(190, 0.8, 0.13, 1.1 * v, 0, 'lowpass', 0.01); f.o(72, 0.09, 0.3 * v, 0, 'sine', 55); f.n(1200, 0.5, 0.06, 0.04 * v, 0.03); },
  gravel: (f, v) => { f.n(520, 0.7, 0.14, 0.3 * v, 0, 'bandpass', 0.01); for (let j = 0; j < 16; j++) f.n(R(1700, 5400), 4, R(0.01, 0.03), R(0.15, 0.6) * v, R(0, 0.19)); },
  sand: (f, v) => { f.n(3300, 0.6, 0.22, 0.16 * v, 0, 'bandpass', 0.06); f.n(700, 0.5, 0.17, 0.2 * v, 0, 'bandpass', 0.03); },
  plank: (f, v, i) => { f.o(i % 2 ? 104 : 118, 0.2, 0.6 * v, 0, 'triangle', 84); f.n(270, 3, 0.16, 0.9 * v); f.o(168, 0.09, 0.22 * v, 0.075, 'triangle', 150); f.n(900, 2, 0.04, 0.2 * v, 0.08); },
  iron: (f, v) => { f.n(2600, 3, 0.03, 0.5 * v); f.creak(0.75, 0.2 * v, 0.12, 150, 380); [[182, 0.36], [297, 0.26], [431, 0.18], [688, 0.12], [1012, 0.08]].forEach(([h, a], j) => f.o(h, 1.7 - j * 0.24, a * v, 0.95, j ? 'sine' : 'triangle')); f.n(130, 0.7, 0.5, 1.2 * v, 0.95, 'lowpass'); f.n(2900, 3, 0.05, 0.4 * v, 1.12); },
  door: (f, v) => { f.n(1900, 3, 0.03, 0.4 * v); f.creak(1.25, 0.34 * v, 0.1); f.n(210, 0.8, 0.22, 1.2 * v, 1.42, 'lowpass'); f.o(96, 0.16, 0.5 * v, 1.42, 'sine', 62); f.n(2200, 3, 0.03, 0.3 * v, 1.47); },
  bell: (f, v) => { for (let j = 0; j < 15; j++) for (const [h, a] of [[1330, 0.13], [3120, 0.07], [5480, 0.03]]) f.o(h, 0.3, a * v, j * 0.068); },
  keys: (f, v) => { for (let j = 0; j < 12; j++) f.o(R(3100, 7900), R(0.05, 0.13), R(0.04, 0.13) * v, R(0, 0.75)); f.n(2400, 4, 0.03, 0.35 * v, 0.9); f.n(1500, 4, 0.04, 0.4 * v, 1.06); },
  case: (f, v) => { f.o(98, 0.22, 0.8 * v, 0, 'sine', 58); f.n(310, 1, 0.13, 0.8 * v); f.n(5200, 1, 0.1, 0.07 * v, 0.02); f.n(3300, 5, 0.02, 0.6 * v, 0.48); f.n(3700, 5, 0.02, 0.6 * v, 0.6); },
  cup: (f, v) => { for (const [h, a, t] of [[2350, 0.2, 0], [3920, 0.12, 0], [6100, 0.05, 0], [2510, 0.09, 0.14], [4150, 0.05, 0.14]]) f.o(h, 0.34, a * v, t); f.n(3000, 3, 0.02, 0.2 * v); },
  clock: (f, v) => { for (let j = 0; j < 8; j++) { f.n(j % 2 ? 2400 : 1850, 7, 0.028, 0.9 * v, j * 0.5); f.o(j % 2 ? 620 : 540, 0.03, 0.08 * v, j * 0.5); } },
  phone: (f, v) => { for (const s of [0, 1.7]) for (let j = 0; j < 22; j++) f.o(j % 2 ? 920 : 1165, 0.1, 0.13 * v, s + j * 0.048); },
  rain: (f, v) => { f.n(4200, 0.4, 5.6, 0.16 * v, 0, 'bandpass', 0.5); f.n(900, 0.5, 5.4, 0.07 * v, 0, 'bandpass', 0.6); for (let j = 0; j < 38; j++) f.n(R(1500, 4200), 8, 0.03, R(0.08, 0.45) * v, R(0.2, 4.6)); },
  wind: (f, v) => { for (let j = 0; j < 4; j++) f.n(R(320, 520), 3.2, 1.9, 0.5 * v, j * 1.15, 'bandpass', 0.8, R(480, 900)); },
  thunder: (f, v) => { f.n(620, 0.8, 0.5, 0.8 * v, 0, 'bandpass', 0.004, 240); f.n(120, 0.6, 3.6, 2.1 * v, 0.05, 'lowpass', 0.05, 60); for (let j = 0; j < 9; j++) f.n(R(140, 420), 2.4, R(0.2, 0.6), R(0.3, 0.9) * v, R(0.1, 2.3)); },
};
export const KINDS = Object.keys(SOUND);
