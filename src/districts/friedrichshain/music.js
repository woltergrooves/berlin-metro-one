// Berlin Life — Friedrichshain: the sound of the club "Dritte Schicht". No recordings: every track is worked out note by note while it plays (Web Audio).
//   Booth   two decks → a filter each → fader → the room (walls between you and the floor = a low-pass, see place()) → Ambience.master
//   Deck    plays one of TRACKS or a file of the player (from the IndexedDB of CarRadio.js, 'berlin-radio'; the files never leave the device)
//   auto    when nobody plays, the house plays: which track and which bar follows the real clock, so everybody hears the same at the same moment
import { Ambience } from '../../systems/Ambience.js';

const f = n => 440 * 2 ** ((n - 69) / 12), rnd = (a, b) => { const s = Math.sin(a * 91.7 + b * 247.3) * 43758.5453; return s - Math.floor(s); };
// n name · bpm · root (MIDI) · notes of the bass (steps from the root) · line = melody · what is loud. 96 bars: see part()
export const TRACKS = [
  { n: 'Turbine 4', bpm: 128, root: 33, bass: [0, 0, 0, 3, 0, 0, 5, 0], line: [0, 3, 7, 10, 12, 10, 7, 3], rumble: 1, acid: 0, stab: 0.5, pad: 0.4, ride: 0.5, c: '#ff7a3c' },
  { n: 'Kurzschluss', bpm: 134, root: 31, bass: [0, 0, 1, 0, 0, 0, 0, 6], line: [0, 1, 6, 0, 13, 6, 1, 12], rumble: 0.8, acid: 1, stab: 0.3, pad: 0.15, ride: 0.8, c: '#ff3d6e' },
  { n: 'Morgens am Ostkreuz', bpm: 124, root: 36, bass: [0, 7, 0, 10, 0, 7, 5, 3], line: [12, 15, 19, 22, 19, 15, 14, 10], rumble: 0.3, acid: 0, stab: 1, pad: 1, ride: 0.3, c: '#ffc24a' },
  { n: 'Halbleiter', bpm: 130, root: 34, bass: [0, 0, 0, 0, 3, 0, 0, 10], line: [0, 7, 3, 10, 7, 14, 10, 3], rumble: 0.7, acid: 0.5, stab: 0.7, pad: 0.3, ride: 0.6, c: '#4fd0ff' },
  { n: 'Schaltwarte', bpm: 126, root: 29, bass: [0, 0, 5, 0, 0, 3, 0, 0], line: [12, 7, 3, 0, 12, 8, 3, 5], rumble: 0.9, acid: 0, stab: 0.6, pad: 0.7, ride: 0.2, c: '#8b6bff' },
  { n: 'Feierabend, Sonne', bpm: 122, root: 38, bass: [0, 0, 7, 0, 5, 0, 3, 0], line: [7, 10, 14, 17, 14, 10, 9, 5], rumble: 0.1, acid: 0.2, stab: 1, pad: 0.9, ride: 0.5, c: '#5affa0' },
];
/** What plays in bar b of a track: intro of drums, build, drop, break, drop, outro. */
const part = b => (b < 16 ? { k: 1, h: b >= 8, b: 0, m: 0, p: 0 } : b < 32 ? { k: 1, h: 1, b: 1, m: 0, p: b >= 24 } : b < 48 ? { k: 1, h: 1, b: 1, m: 1, p: 1 } : b < 56 ? { k: 0, h: b >= 52, b: 0, m: 1, p: 2, rise: b >= 52 ? (b - 52) / 4 : 0 } : b < 80 ? { k: 1, h: 2, b: 1, m: 1, p: 1 } : { k: 1, h: b < 90, b: b < 84, m: 0, p: 0 });
export const BARS = 96;
let noise = null, hall = null;
function kitOf(c) { if (noise) return; noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = c.sampleRate * 2.2 | 0; hall = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const h = hall.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { y += 0.4 * ((Math.random() * 2 - 1) - y); h[i] = y * Math.exp(-i / c.sampleRate * 3.1); } } }

export class Deck {
  constructor(booth, side) {
    const c = booth.c; Object.assign(this, { booth, c, side, track: null, file: null, on: false, rate: 1, filter: 0, step: 0, next: 0, nudge: 0 }); this.in = c.createGain(); this.lo = c.createBiquadFilter(); this.lo.type = 'lowpass'; this.lo.frequency.value = 18000; this.hi = c.createBiquadFilter(); this.hi.type = 'highpass'; this.hi.frequency.value = 20; this.lo.Q.value = this.hi.Q.value = 1.1; this.out = c.createGain(); this.out.gain.value = 0;
    this.in.connect(this.lo).connect(this.hi).connect(this.out).connect(booth.bus); this.echo = c.createDelay(1); this.echo.delayTime.value = 0.35; this.fb = c.createGain(); this.fb.gain.value = 0.42; this.send = c.createGain(); this.send.gain.value = 0.5; this.send.connect(this.echo).connect(this.fb).connect(this.echo); this.echo.connect(this.lo); this.buses();
  }
  /** The room behind some of the sounds (goes through filter and fader as well). */
  buses() { const c = this.c; this.conv = c.createConvolver(); this.conv.buffer = hall; const g = c.createGain(); g.gain.value = 0.5; this.conv.connect(g).connect(this.lo); }
  get bpm() { return this.track ? this.track.bpm * this.rate : this.booth.tap || 126; }
  get name() { return this.track ? this.track.n : this.file ? this.file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 26) : ''; }
  /** Beats since the beginning (generated tracks). */
  get beat() { if (!this.track || !this.on) return 0; const s = 15 / this.bpm; return Math.max(0, (this.step - (this.next - this.c.currentTime) / s) / 4); }
  get left() { return this.track ? Math.max(0, BARS * 4 - this.beat) : this.el && this.el.duration ? (this.el.duration - this.el.currentTime) * 2 : 99; }
  load(t) { this.stop(); this.track = this.file = null; if (t.blob) { this.file = t; if (!this.el) { this.el = new Audio(); this.el.preservesPitch = false; this.node = this.c.createMediaElementSource(this.el); const g = this.c.createGain(); g.gain.value = 0.8; this.node.connect(g).connect(this.in); } if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(t.blob); this.el.src = this.url; } else this.track = t; this.step = 0; this.rate = 1; return this; }
  start(at = 0, step = 0) { this.on = true; if (this.el && this.file) { this.el.playbackRate = this.rate; this.el.play()?.catch?.(() => {}); return; } this.step = step; this.next = at || this.c.currentTime + 0.06; this.feed(); }
  stop() { this.on = false; if (this.el) this.el.pause(); if (this.voices) { const g = this.voices; this.voices = null; g.gain.setTargetAtTime(0, this.c.currentTime, 0.03); setTimeout(() => g.disconnect(), 700); } }
  pitch(r) { this.rate = r; if (this.el) this.el.playbackRate = r; }
  /** -1 only the deep … 0 everything … 1 only the high. */
  turn(v) { this.filter = v; const t = this.c.currentTime; this.lo.frequency.setTargetAtTime(v < 0 ? 18000 * (0.012 ** -v) : 18000, t, 0.06); this.hi.frequency.setTargetAtTime(v > 0 ? 20 * (110 ** v) : 20, t, 0.06); }
  // ── Sounds ──
  bus() { if (!this.voices) { this.voices = this.c.createGain(); this.voices.connect(this.in); this.voicesAir = this.c.createGain(); this.voicesAir.gain.value = 1; this.voicesAir.connect(this.voices); this.voicesAir.connect(this.conv); this.voicesAir.connect(this.send); } return this.voices; }
  env(t, v, len, to) { const g = this.c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + len); g.connect(to); return g; }
  kick(t, v) { const c = this.c, o = c.createOscillator(), b = this.bus(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.09); o.connect(this.env(t, v, 0.36, b)); o.start(t); o.stop(t + 0.38); this.hit(t, 0.012, v * 0.35, 'highpass', 3200); }
  hit(t, len, v, type, fr, air = false, q = 0.8) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(); this.bus(); s.buffer = noise; b.type = type; b.frequency.value = fr; b.Q.value = q; s.connect(b).connect(this.env(t, v, len, air ? this.voicesAir : this.voices)); s.start(t, rnd(t * 7, len) * 0.7); s.stop(t + len + 0.02); }
  tone(type, n, t, len, v, cut, q = 1, air = false, slide = 0, det = 0) { const c = this.c, o = c.createOscillator(), b = c.createBiquadFilter(), g = c.createGain(); this.bus(); o.type = type; o.frequency.setValueAtTime(f(n), t); if (slide) o.frequency.exponentialRampToValueAtTime(f(n + slide), t + len * 0.8); o.detune.value = det; b.type = 'lowpass'; b.Q.value = q; b.frequency.setValueAtTime(Math.min(16000, cut), t); b.frequency.exponentialRampToValueAtTime(Math.max(90, cut * 0.28), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.setTargetAtTime(0, t + len * 0.6, len * 0.2); o.connect(b).connect(g).connect(air ? this.voicesAir : this.voices); o.start(t); o.stop(t + len * 1.9 + 0.03); }
  play(T, i, t, L) {   // i = sixteenth since the beginning
    const bar = Math.floor(i / 16), s = i % 16, P = part(bar % BARS), r = (a, b = 0) => rnd(a + T.root * 13, b), last = bar % 8 === 7, open = 0.35 + 0.65 * Math.sin((bar % 32) / 32 * Math.PI);
    if (P.k && s % 4 === 0 && !(last && s === 12 && bar % 16 === 15)) this.kick(t, 0.95); if (P.k && T.rumble && s % 4) this.tone('sine', T.root - (T.root > 34 ? 12 : 0), t, L * 0.95, 0.3 * T.rumble * (s % 4 === 2 ? 1 : 0.7), 140, 0.6);
    if (P.h) { if (s % 4 === 2) this.hit(t, 0.11, 0.17, 'highpass', 7600); else this.hit(t, 0.03, 0.05 + 0.05 * r(s, 1), 'highpass', 9500); if (s === 4 || s === 12) this.hit(t, 0.17, 0.3, 'bandpass', 1750, true, 0.7); if (P.h === 2 && s % 2 === 0) this.hit(t, 0.22, 0.05 * T.ride, 'highpass', 5400); if (r(i % 32, 5) > 0.82) this.hit(t, 0.05, 0.12, 'bandpass', 420 + 900 * r(i % 16, 9), true, 6); }
    if (P.b && s % 4 !== 0) { const n = T.bass[(s >> 1) + (bar % 4 === 3 ? 1 : 0) & 7]; this.tone('sawtooth', T.root + n, t, L * (r(s, 3) > 0.7 ? 1.6 : 0.8), 0.26, 220 + 520 * open, 7); }
    if (P.b && T.acid) { const n = T.line[(i * 5 + (bar >> 2)) & 7]; if (r(i % 32, 21) < 0.62) this.tone('sawtooth', T.root + 12 + n, t, L * 0.9, 0.13 * T.acid, 380 + 3400 * open * open, 14, false, r(i % 32, 8) > 0.75 ? 5 : 0); }
    if (P.m) { const k = [0, 3, 6, 10, 12][Math.floor(r(bar >> 3, 2) * 3)]; if (s === k || s === (k + 6) % 16 || s === 14 && last) for (const [j, n] of [0, 3, 7, 10].entries()) this.tone('sawtooth', T.root + 24 + n + (bar % 8 > 3 && j === 1 ? 2 : 0), t, L * 1.5, 0.07 * T.stab, 700 + 2600 * open, 3, true, 0, j * 5 - 8); if (s % 2 === 0 && r(bar >> 4, 4) > 0.35) this.tone('triangle', T.root + 24 + T.line[(i >> 1) & 7] + (bar % 16 > 11 ? 12 : 0), t, L * 1.7, 0.1 * (0.5 + T.pad * 0.6), 2400, 1, true); }
    if (P.p && s === 0 && bar % 2 === 0) for (const [j, n] of (bar % 8 < 4 ? [0, 7, 10, 15] : [-2, 5, 10, 14]).entries()) this.tone('sawtooth', T.root + 24 + n, t, L * 30, 0.032 * T.pad * (P.p === 2 ? 3.2 : 1), 500 + 1500 * open, 0.7, true, 0, j % 2 ? 9 : -9);
    if (P.rise && s % (P.rise > 0.7 ? 1 : 2) === 0) { this.hit(t, L * 1.2, 0.05 + 0.14 * P.rise, 'bandpass', 700 + 6000 * P.rise, true, 1.2); this.tone('square', T.root + 24, t, L * 0.7, 0.04 * P.rise, 900 + 4000 * P.rise, 2, true); } if (bar % BARS === 56 && s === 0) this.hit(t, 2.4, 0.3, 'highpass', 2600, true);
  }
  feed() { const c = this.c; if (!this.on || !this.track || c.state !== 'running') return; const L = 15 / this.bpm; if (this.next < c.currentTime - 0.25) { const n = Math.ceil((c.currentTime - this.next) / L); this.step += n; this.next += n * L; } this.echo.delayTime.setTargetAtTime(L * 3, c.currentTime, 0.05); while (this.next < c.currentTime + 0.32) { if (this.step >= BARS * 16) { this.on = false; return; } this.play(this.track, this.step, Math.max(this.next, c.currentTime + 0.002), L); this.step++; this.next += L; } }
}

export class Booth {
  constructor() { this.ready = false; this.fader = 0; this.auto = false; this.vol = 0; this.pulse = 0; this.beatAt = 0; this.tap = 126; this.decks = []; }
  wire() {
    const c = Ambience.ctx; if (this.ready || !c) return this.ready; this.c = c; kitOf(c); this.bus = c.createGain(); this.wall = c.createBiquadFilter(); this.wall.type = 'lowpass'; this.wall.frequency.value = 200; this.room = c.createGain(); this.room.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.16; this.ear = c.createAnalyser(); this.ear.fftSize = 512; this.ear.smoothingTimeConstant = 0.2; this.bus.connect(k); k.connect(this.ear); k.connect(this.wall).connect(this.room).connect(Ambience.master); this.bins = new Uint8Array(256); this.decks = [new Deck(this, -1), new Deck(this, 1)]; this.set(0); this.timer = setInterval(() => { for (const d of this.decks) d.feed(); }, 90); return (this.ready = true);
  }
  /** Fader: 0 = left deck, 1 = right deck. */
  set(v) { this.fader = v; if (!this.ready) return; const t = this.c.currentTime; this.decks[0].out.gain.setTargetAtTime(Math.cos(v * Math.PI / 2), t, 0.05); this.decks[1].out.gain.setTargetAtTime(Math.sin(v * Math.PI / 2), t, 0.05); }
  level(i) { const d = this.decks[i]; return d?.on ? (i ? Math.sin(this.fader * Math.PI / 2) : Math.cos(this.fader * Math.PI / 2)) : 0; }
  /** v = how loud, open = how much of the high tones comes through (0 behind a steel door … 1 on the floor). */
  place(v, open) { if (!this.wire()) return; const t = this.c.currentTime; if (document.hidden) v = 0; this.vol = v; this.room.gain.setTargetAtTime(v, t, 0.18); this.wall.frequency.setTargetAtTime(110 * 160 ** open, t, 0.15); }
  /** The house plays by the clock. */
  house(on) { if (on === this.auto && (!on || this.decks[0]?.on)) return; this.auto = on; if (!this.wire()) { this.auto = false; return; } if (!on) { for (const d of this.decks) d.stop(); return; } this.set(0); const T = 128, w = Date.now() / 1000, bar = w * T / 240, n = Math.floor(bar / BARS), t = TRACKS[((n % TRACKS.length) + TRACKS.length) % TRACKS.length], s = Math.ceil((bar % BARS) * 16) + 2, at = this.c.currentTime + (n * BARS * 16 + s) * 15 / T - w; const d = this.decks[0]; d.load(t); d.turn(0); d.pitch(T / t.bpm); d.start(at, s); }
  get lead() { return this.level(1) > this.level(0) ? this.decks[1] : this.decks[0]; }
  /** Once a frame: this.beat = beats so far for the dancers, this.pulse = 1 on the beat, falling. */
  update(dt) {
    if (!this.ready) return; if (this.auto && !this.decks[0].on) { this.auto = false; this.house(true); } const d = this.lead; this.live = !!d?.on; if (!this.live) { this.pulse = Math.max(0, this.pulse - dt * 3); return; }
    if (d.track) { const b = d.beat; this.beat = b; const p = b % 1; this.pulse = part(Math.floor(b / 4) % BARS).k ? Math.exp(-p * 4.2) : 0.25 + 0.2 * Math.sin(b * 0.8); this.phase = p; return; }
    // a file of the player: the beat is heard, not known
    this.ear.getByteFrequencyData(this.bins); let e = 0; for (let i = 1; i < 5; i++) e += this.bins[i]; e /= 1020; this.avg = (this.avg ?? e) + (e - (this.avg ?? e)) * Math.min(1, dt * 1.6); const now = this.c.currentTime; if (e > this.avg * 1.18 + 0.02 && now - this.beatAt > 0.3) { const g = now - this.beatAt; if (g < 0.72) this.tap += (60 / g - this.tap) * 0.18; this.beatAt = now; this.pulse = 1; this.count = Math.round(this.beat || 0) + 1; this.beat = this.count; } else this.beat = (this.beat || 0) + dt * this.tap / 60; this.pulse = Math.max(0, this.pulse - dt * 3.2); this.phase = (now - this.beatAt) * this.tap / 60 % 1;
  }
  /** How well the two decks run together: 0 (mess) … 1 (nobody hears where one ends). */
  match() { const [a, b] = this.decks; if (!a?.on || !b?.on) return 1; if (!a.track || !b.track) return 0.8; const t = 1 - Math.min(1, Math.abs(a.bpm - b.bpm) / 5), p = Math.abs(((a.beat - b.beat) % 1 + 1.5) % 1 - 0.5) * 2; return Math.max(0, t * 0.6 + (1 - p) * 0.4 - (t < 0.4 ? 0.3 : 0)); }
  stop() { this.auto = false; for (const d of this.decks) d.stop(); if (this.ready) this.room.gain.setTargetAtTime(0, this.c.currentTime, 0.1); }
  drop() { this.stop(); clearInterval(this.timer); if (this.ready) { const r = this.room; setTimeout(() => r.disconnect(), 500); for (const d of this.decks) if (d.url) URL.revokeObjectURL(d.url); } this.ready = false; }
  tick(p = 1) { const c = Ambience.ctx; if (!c || c.state !== 'running') return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(900 * p, t); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06); o.connect(g).connect(Ambience.master); o.start(t); o.stop(t + 0.08); }
}
/** The player's own files, as the car radio keeps them. → [{ name, blob }] */
export function ownFiles() { return new Promise(ok => { try { const r = indexedDB.open('berlin-radio', 1); r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'name' }); r.onerror = () => ok([]); r.onsuccess = () => { const d = r.result; try { const q = d.transaction('files').objectStore('files').getAll(); q.onsuccess = () => { ok(q.result || []); d.close(); }; q.onerror = () => { ok([]); d.close(); }; } catch { ok([]); d.close(); } }; } catch { ok([]); } }); }
/** Keep new files where the car radio looks for them too. */
export async function keepFiles(files) { const L = [...files].filter(q => /^audio\//.test(q.type) || /\.(mp3|m4a|aac|wav|flac|ogg|aif+)$/i.test(q.name)); await ownFiles(); await new Promise(ok => { const r = indexedDB.open('berlin-radio', 1); r.onerror = () => ok(); r.onsuccess = () => { const d = r.result, t = d.transaction('files', 'readwrite'); for (const q of L) t.objectStore('files').put({ name: q.name, blob: q }); t.oncomplete = t.onerror = () => { d.close(); ok(); }; }; }); return L.length; }
