// Berlin Life — CarRadio (22 Dec 2026): the radio in every car and taxi you drive. Four stations of our own and your own music.
// The stations are worked out note by note while they play (no recordings, no rights): what is on the air follows the real clock, so everybody who
// tunes in at the same moment hears the same bar. "My music" plays files from your own device; they stay on it (IndexedDB) and are never sent anywhere.
// Tap the radio = next station. Off with the last stop of the round. Console: BerlinRadio.status(), .tune(i).
import { Tick } from '../state/Tick.js';
import { Ambience } from './Ambience.js';

const f = n => 440 * 2 ** ((n - 69) / 12), rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// chords: [root, third, fifth, seventh]; one per bar
const STATIONS = [
  { name: 'Ring FM', freq: '94.1', bpm: 122, swing: 0.08, chords: [[45, 60, 64, 67], [41, 57, 60, 64], [48, 60, 64, 71], [43, 59, 62, 65]], kick: 4, clap: 1, hat: 'off', bass: 'off', stab: [0, 3, 6, 10, 13], pad: 0.5, lead: 0.35 },
  { name: 'Späti Radio', freq: '89.9', bpm: 84, swing: 0.2, chords: [[38, 60, 65, 69], [43, 59, 65, 69], [36, 59, 64, 67], [45, 60, 64, 67]], kick: 'hop', clap: 1, hat: 'eighth', bass: 'slow', stab: [0, 7], pad: 0.9, lead: 0.5, soft: true },
  { name: 'Nachtlinie', freq: '101.7', bpm: 134, swing: 0, chords: [[40, 59, 64, 67], [40, 59, 64, 67], [40, 60, 64, 67], [38, 57, 62, 66]], kick: 4, clap: 0.6, hat: 'off', bass: 'roll', stab: [2, 7, 10], pad: 0.25, lead: 0.2, dark: true },
  { name: 'Welle 87', freq: '87.6', bpm: 112, swing: 0, chords: [[45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67], [40, 59, 64, 68]], kick: 'rock', clap: 1, hat: 'eighth', bass: 'octave', stab: [0, 4, 8, 12], pad: 0.8, lead: 0.6 },
];
let g = null, lp = null, noise = null, on = -1, next = 0, timer = null, ui = null, driving = false, mine = [], el = null, track = 0, node = null, db = null;
const STORE = 'berlin-radio', mineAt = STATIONS.length, saved = () => { try { return Number(localStorage.getItem('berlin-radio') ?? 0); } catch { return 0; } }, keep = v => { try { localStorage.setItem('berlin-radio', String(v)); } catch {} };
const count = () => STATIONS.length + (mine.length ? 1 : 0), nameOf = i => (i < 0 ? 'Radio off' : i < mineAt ? `${STATIONS[i].name} ${STATIONS[i].freq}` : `My music · ${(mine[track]?.name || '').replace(/\.[a-z0-9]+$/i, '').slice(0, 22)}`);

// ── Your own files ──
const open = () => (db ||= new Promise((ok, no) => { const r = indexedDB.open(STORE, 1); r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'name' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
async function loadMine() { try { const d = await open(); mine = await new Promise((ok, no) => { const q = d.transaction('files').objectStore('files').getAll(); q.onsuccess = () => ok(q.result || []); q.onerror = () => no(q.error); }); } catch { mine = []; } draw(); }
async function add(files) { let n = 0; try { const d = await open(); for (const file of files) { if (!/^audio\//.test(file.type) && !/\.(mp3|m4a|aac|wav|flac|ogg|aif+)$/i.test(file.name)) continue; const rec = { name: file.name, blob: file }; await new Promise((ok, no) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(rec); t.oncomplete = ok; t.onerror = () => no(t.error); }); n++; } } catch (e) { console.warn('[Radio]', e); globalThis.__berlinMetroGame?.ui?.notify?.('This device has no room for the files'); } await loadMine(); if (n) { track = 0; tune(mineAt); } }
function playMine() { const r = mine[track % mine.length]; if (!r) return; el ||= Object.assign(new Audio(), { onended: () => { track = (track + 1) % mine.length; playMine(); draw(); } }); if (el.src) URL.revokeObjectURL(el.src); el.src = URL.createObjectURL(r.blob); el.volume = 0.6; el.play()?.catch?.(() => {}); }

// ── The stations ──
function wire() { const c = Ambience.ctx; if (!c) return false; if (g) return true; g = c.createGain(); g.gain.value = 0; lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 11000; const k = c.createDynamicsCompressor(); k.threshold.value = -18; k.ratio.value = 4; g.connect(lp).connect(k).connect(Ambience.master); noise = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true; }
function voice(type, n, t, len, v, cut, q = 1, det = 0) { const c = Ambience.ctx, o = c.createOscillator(), a = c.createGain(), b = c.createBiquadFilter(); o.type = type; o.frequency.value = f(n); o.detune.value = det; b.type = 'lowpass'; b.Q.value = q; b.frequency.setValueAtTime(cut, t); b.frequency.setTargetAtTime(cut * 0.35, t, len * 0.4); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + 0.006); a.gain.setTargetAtTime(0, t + len * 0.55, len * 0.22); o.connect(b).connect(a).connect(node); o.start(t); o.stop(t + len * 2 + 0.05); }
function hit(t, len, v, type, fr) { const c = Ambience.ctx, s = c.createBufferSource(), a = c.createGain(), b = c.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = fr; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(b).connect(a).connect(node); s.start(t); s.stop(t + len + 0.02); }
function kick(t, v) { const c = Ambience.ctx, o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(a).connect(node); o.start(t); o.stop(t + 0.32); }
function step16(S, n, t) {   // n = sixteenth since 1970: which bar, which block of eight bars, what plays in it
  const s = ((n % 16) + 16) % 16, bar = Math.floor(n / 16), block = Math.floor(bar / 8), part = ((block % 6) + 6) % 6, ch = S.chords[((bar % 4) + 4) % 4], L = 60 / S.bpm / 4, drums = part !== 3, full = part > 0, r = rnd(block, S.bpm), soft = S.soft ? 0.7 : 1;
  if (drums) { if (S.kick === 4 ? s % 4 === 0 : S.kick === 'hop' ? s === 0 || s === 7 || s === 10 : s === 0 || s === 8 || s === 10) kick(t, 0.85 * soft); if (S.clap && (s === 4 || s === 12)) hit(t, S.soft ? 0.16 : 0.13, 0.34 * S.clap * soft, 'bandpass', S.soft ? 1500 : 1900); if (S.hat === 'off' ? s % 4 === 2 : s % 2 === 0) hit(t, S.hat === 'off' ? 0.07 : 0.035, 0.15 * soft, 'highpass', 7800); if (full && s % 2 === 1 && rnd(n % 32, block) > 0.6) hit(t, 0.025, 0.07, 'highpass', 9000); }
  const b = ch[0]; if (full || part === 0 && bar % 8 > 3) { if (S.bass === 'off' ? s % 4 === 2 || s === 15 && r > 0.5 : S.bass === 'slow' ? s === 0 || s === 6 || s === 11 : S.bass === 'roll' ? s % 4 !== 0 : s % 2 === 0) voice(S.bass === 'slow' ? 'triangle' : 'sawtooth', b - (S.bass === 'octave' && s % 4 === 2 ? 0 : 12), t, L * (S.bass === 'slow' ? 3 : 1.1), S.bass === 'slow' ? 0.5 : 0.3, S.dark ? 260 + 500 * r : 520, 4); }
  if (S.stab.includes(s) && part !== 1) for (const m of ch.slice(1)) voice(S.soft ? 'triangle' : 'sawtooth', m, t, L * (S.soft ? 5 : 1.6), 0.085, S.dark ? 900 : 1500 + 1800 * r, 2, (m % 3) * 5 - 5);
  if (s === 0 && (part === 3 || part > 1)) for (const m of ch.slice(1)) voice('sawtooth', m, t, L * 13, 0.045 * S.pad, 800, 0.7, m % 2 ? 7 : -7);
  if (part >= 4 && rnd(n % 64, block * 7 + 3) < S.lead * 0.45) { const scale = [0, 3, 5, 7, 10], k = scale[Math.floor(rnd(n % 32, block) * 5)]; voice(S.soft ? 'sine' : 'square', 69 + (S.chords[0][0] % 12) - 9 + k, t, L * 1.7, 0.07, 2600, 1); }
}
function feed() {
  const c = Ambience.ctx, S = STATIONS[on]; if (!c || !S || c.state !== 'running') return; const L = 60 / S.bpm / 4, wall = Date.now() / 1000, off = c.currentTime - wall; if (!next || next * L + off < c.currentTime - 0.4) next = Math.ceil(wall / L) + 1;
  while (next * L + off < c.currentTime + 0.45) { step16(S, next, next * L + off + (next % 2 ? S.swing * L : 0)); next++; }
}
function silence() { clearInterval(timer); timer = null; if (g) g.gain.setTargetAtTime(0, Ambience.ctx.currentTime, 0.12); if (node) { const n = node; node = null; n.gain.setTargetAtTime(0, Ambience.ctx.currentTime, 0.08); setTimeout(() => n.disconnect(), 900); } el?.pause(); }
function tune(i) { silence(); on = i >= count() ? -1 : i; keep(on); draw(); if (on < 0 || !driving || !wire()) return; if (on === mineAt) return playMine(); node = Ambience.ctx.createGain(); hit(Ambience.ctx.currentTime + 0.01, 0.22, 0.12, 'bandpass', 2400); node.connect(g); g.gain.setTargetAtTime(0.42, Ambience.ctx.currentTime + 0.12, 0.12); next = 0; timer = setInterval(feed, 110); feed(); }

function draw() {
  if (!ui) { const st = document.createElement('style'); st.textContent = '#carRadio{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom,0px) + 168px);z-index:31;display:none;gap:6px;align-items:stretch}#carRadio button{border:0;border-radius:4px;min-height:44px;padding:0 12px;background:#16191dee;color:#ffb347;font:700 13px/1.2 "Helvetica Neue",Arial,sans-serif;box-shadow:0 2px 10px #0007;cursor:pointer;max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#carRadio .a{color:#fff;min-width:44px;font-size:20px;padding:0}'; document.head.append(st); const d = document.createElement('div'); d.id = 'carRadio'; d.innerHTML = '<button class="n"></button><button class="a" aria-label="Add your own music">＋</button><input type="file" accept="audio/*,.mp3,.m4a,.wav,.flac" multiple hidden>'; const inp = d.querySelector('input'); d.querySelector('.n').onclick = () => tune(on + 1); d.querySelector('.a').onclick = () => inp.click(); inp.onchange = () => { add([...inp.files]); inp.value = ''; }; for (const ev of ['pointerdown', 'touchstart']) d.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.append(d); ui = d; }
  ui.style.display = driving ? 'flex' : 'none'; ui.querySelector('.n').textContent = `📻 ${nameOf(on)}`;
}
Tick.every('car-radio', 300, () => {
  const W = globalThis.BerlinWalk3D, p = globalThis.__berlinMetroGame?.player, now = !!p?.__walk3d && W?.drive?.()?.kind === 'car'; if (now === driving) return; driving = now; if (now) { const i = saved(); tune(i > count() - 1 ? 0 : i); } else { silence(); draw(); }
});
document.addEventListener('visibilitychange', () => { if (!driving || on < 0) return; if (document.hidden) { el?.pause(); if (g) g.gain.value = 0; } else if (on === mineAt) el?.play()?.catch?.(() => {}); else tune(on); });
loadMine();
globalThis.BerlinRadio = { status: () => ({ on, name: nameOf(on), driving, mine: mine.length }), tune };
