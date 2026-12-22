// Berlin Life — Ambience (22 Dec 2026): the sounds between the samples. Nothing is downloaded.
//   · your own footsteps, by the distance you walk (stone below ground, softer outside)
//   · the hum of a station, the wind and traffic of a street, the drone of a car that passes you
//   · stop announcements in German with the voice of the device ("Nächste Station: …") on the newer lines (U2: AtmospherePatch, U8: U8AudioV2)
// Off: localStorage 'berlin-ambience' = '0' (everything here) or 'berlin-announce' = '0' (only the voice).
import { Tick } from '../state/Tick.js';

const off = k => { try { return localStorage.getItem(k) === '0'; } catch { return false; } };
let ctx = null, master = null, hum = null, wind = null, car = null, noiseBuf = null, game = null, lx = null, lz = 0, walked = 0, spoken = '', voice = null;
const status = { on: false, steps: 0, announcements: 0, last: '' };

function start() {
  if (ctx || off('berlin-ambience')) return;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + 0.03 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 4; }
  const layer = (type, f, q) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start(0, Math.random() * 3); return { g: g.gain, f: fl.frequency }; };
  hum = layer('lowpass', 210, 0.6); wind = layer('bandpass', 520, 0.4); car = layer('lowpass', 420, 0.8);
  try { if (globalThis.speechSynthesis && !off('berlin-announce')) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch {}   // iOS: unlock the voice inside the tap
  status.on = true;
}
function step(hard) {
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = (hard ? 1150 : 620) * (0.85 + Math.random() * 0.35); f.Q.value = 0.9;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((hard ? 0.34 : 0.26) * (0.8 + Math.random() * 0.4), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + (hard ? 0.085 : 0.11)); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3.5, 0.16); status.steps++;
}
function say(text) {
  if (off('berlin-ambience') || off('berlin-announce') || !globalThis.speechSynthesis) return;
  voice ||= speechSynthesis.getVoices().find(v => /^de/i.test(v.lang) && /anna|petra|helena|katja|female/i.test(v.name)) || speechSynthesis.getVoices().find(v => /^de/i.test(v.lang)) || null; if (!voice) return;   // no German voice: rather silent than an English accent
  const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.voice = voice; u.rate = 0.94; u.pitch = 1.04; u.volume = 0.72; try { speechSynthesis.cancel(); speechSynthesis.speak(u); status.announcements++; status.last = text; } catch {}
}
/** Next stop of whatever you are riding: { key, name, end, change } or null. */
function ride(p) {
  if (p.__lineTrain) { const tl = p.__lineTrain.timeline; if (tl.state !== 'cruising') return null; const L = globalThis.BerlinLines?.[p.__line], st = L?.stations?.find(s => s.name === tl.destinationName), t = st?.transfer && !st.transfer.closed ? st.transfer.label || st.transfer.line : ''; return { key: p.__lineTrain.id + tl.destinationName, name: tl.destinationName, end: tl.destinationName === tl.terminusName, change: t }; }
  return null;
}
const set = (l, v, k = 0.4) => l.g.setTargetAtTime(v, ctx.currentTime, k);
function frame() {
  game ||= globalThis.__berlinMetroGame; const p = game?.player; if (!ctx || !p) return; if (ctx.state === 'suspended') { ctx.resume?.(); return; }
  const riding = p.__lineTrain || p.activeTrain || p.__u8Active, x = p.position.x, z = p.position.z, d = lx === null ? 0 : Math.hypot(x - lx, z - lz); lx = x; lz = z;
  if (!riding && !p.__streetMode && d < 1.2) { walked += d; if (walked > 0.74) { walked = 0; step(!p.__walk3d || !!p.__walkInside); } }
}
function slow() {
  const p = game?.player; if (!ctx || !p) return; const silent = p.__streetMode || document.hidden, riding = p.__lineTrain || p.activeTrain || p.__u8Active, outside = (p.__walk3d && !p.__walkInside) || p.__lineOpenAir || p.__openAirStation;
  set(hum, silent ? 0 : outside ? 0.03 : riding ? 0.05 : 0.2); set(wind, silent || !outside || riding ? 0 : 0.05 + 0.025 * Math.sin(performance.now() / 5200));
  let near = 99; const L = p.__walk3d && !p.__walkInside ? globalThis.BerlinWalk3D?.life?.() : null; for (const c of L?.cars || []) near = Math.min(near, Math.hypot(c.x - L.eye.x, c.z - L.eye.z) + (c.v < 1 ? 8 : 0)); set(car, silent ? 0 : Math.min(0.5, 2.2 / Math.max(3.5, near)) * (near < 45 ? 1 : 0), 0.25);
  const r = ride(p); if (r && r.key !== spoken) { spoken = r.key; say(`Nächste Station: ${r.name}.${r.change ? ` Übergang zur ${r.change.replace(/\bS\b/, 'S-Bahn')}.` : ''}${r.end ? ' Endstation. Bitte alle aussteigen.' : ''}`); }
}
for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, start, { passive: true });
document.querySelector('#startButton')?.addEventListener('click', start);
Tick.frame('Ambience', { after: frame }); Tick.every('ambience', 250, slow);
globalThis.BerlinAmbience = { status: () => ({ ...status, state: ctx?.state || 'off', voice: voice?.name || null }), say };
