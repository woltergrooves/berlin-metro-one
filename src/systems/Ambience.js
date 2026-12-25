// Berlin Life — Ambience (22 Dec 2026): the sounds between the samples.
//   · your own footsteps: real recordings (public/assets/sound/steps.mp3, CC0), left/right, at a walking rhythm, with a short station echo
//   · the hum of a station, the wind and traffic of a street, the drone of a car that passes you
//   · stop announcements in German with the voice of the device ("Nächste Station: …") on the newer lines (U2: AtmospherePatch, U8: U8AudioV2)
// Off: localStorage 'berlin-ambience' = '0' (everything here), 'berlin-steps' = '0' (only the footsteps) or 'berlin-announce' = '0' (only the voice).
import { Tick } from '../state/Tick.js';

const off = k => { try { return localStorage.getItem(k) === '0'; } catch { return false; } };
let ctx = null, master = null, hum = null, wind = null, car = null, noiseBuf = null, game = null, lx = null, lz = 0, walked = 0, still = 0, speed = 0, spoken = '', voice = null;
const status = { on: false, steps: 0, announcements: 0, last: '' };

function start() {
  if (ctx || off('berlin-ambience')) return;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + 0.03 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 4; }
  const layer = (type, f, q) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start(0, Math.random() * 3); return { g: g.gain, f: fl.frequency }; };
  hum = layer('lowpass', 210, 0.6); wind = layer('bandpass', 520, 0.4); car = layer('lowpass', 420, 0.8);
  try { if (globalThis.speechSynthesis && !off('berlin-announce')) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch {}   // iOS: unlock the voice inside the tap
  status.on = true; loadSteps();
}
// Ten recorded steps of 0.5 s each in one file: 0-5 stone (left, right, …), 6-9 softer for outside.
let steps = null, room = null, foot = 0, since = 9, up = false;
async function loadSteps() {
  if (off('berlin-steps')) return;
  try { const r = await fetch(new URL('/assets/sound/steps.mp3', location.href)); if (!r.ok) return; const raw = await r.arrayBuffer(); steps = await new Promise((ok, no) => { const q = ctx.decodeAudioData(raw, ok, no); q?.catch?.(no); }); } catch { steps = null; }   // no recording: silence, never a fake
  const n = ctx.sampleRate * 0.55 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += 0.22 * ((Math.random() * 2 - 1) - y); d[i] = i < ctx.sampleRate * 0.012 ? 0 : y * Math.exp(-i / ctx.sampleRate * 9); } }
  const conv = ctx.createConvolver(); conv.buffer = ir; room = ctx.createGain(); room.gain.value = 0.55; room.connect(conv).connect(master);
}
function step(inside, speed) {
  if (!steps) return; const t = ctx.currentTime, left = foot++ % 2, set = inside ? 0 : 6, n = inside ? 3 : 2; let k = (Math.random() * n) | 0; if (k === step.last) k = (k + 1) % n; step.last = k;
  const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = steps; s.playbackRate.value = 0.9 + Math.random() * 0.12; f.type = 'lowpass'; f.frequency.value = 2100 + Math.random() * 900;
  g.gain.value = (inside ? 0.2 : 0.15) * (0.75 + Math.random() * 0.35) * Math.min(1, 0.6 + speed / 9); s.connect(f).connect(g);
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = left ? -0.13 : 0.13; g.connect(p).connect(master); } else g.connect(master);
  if (inside && room) g.connect(room); s.start(t, (set + k * 2 + left) * 0.5, 0.47); status.steps++;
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
  if (p.air) { up = true; walked = 0; return; } if (up) { up = false; const under = !p.__walk3d || !!p.__walkInside; step(under, 9); step(under, 7); }   // landing: both feet
  // A step for every stretch walked, but never faster than legs can go (the game walks quicker than you would).
  const now = performance.now(), dt = Math.min(0.1, (now - (frame.t || now)) / 1000); frame.t = now; since += dt; if (riding || d > 1.2) { walked = 0; return; }
  if (d < 0.002) { still += dt; if (still > 0.25) walked = 0.55; return; } still = 0; walked += d; speed += ((dt ? d / dt : 0) - speed) * 0.12;
  if (walked > 0.78 && since > Math.max(0.4, 0.6 - speed * 0.035)) { walked = since = 0; step(!p.__walk3d || !!p.__walkInside, speed); }
}
function slow() {
  const p = game?.player; if (!ctx || !p) return; const silent = document.hidden, riding = p.__lineTrain || p.activeTrain || p.__u8Active, outside = (p.__walk3d && !p.__walkInside) || p.__lineOpenAir || p.__openAirStation;
  const k = Ambience.real ? 0.25 : 1; set(hum, silent ? 0 : (outside ? 0.03 : riding ? 0.05 : 0.2) * k); set(wind, silent || !outside || riding ? 0 : (0.05 + 0.025 * Math.sin(performance.now() / 5200)) * k);   // real recordings (CitySound.js) take over
  let near = 99; const L = p.__walk3d && !p.__walkInside ? globalThis.BerlinWalk3D?.life?.() : null; for (const c of L?.cars || []) near = Math.min(near, Math.hypot(c.x - L.eye.x, c.z - L.eye.z) + (c.v < 1 ? 8 : 0)); set(car, silent ? 0 : Math.min(0.5, 2.2 / Math.max(3.5, near)) * (near < 45 ? 1 : 0), 0.25);
  const r = ride(p); if (r && r.key !== spoken) { spoken = r.key; say(`Nächste Station: ${r.name}.${r.change ? ` Übergang zur ${r.change.replace(/\bS\b/, 'S-Bahn')}.` : ''}${r.end ? ' Endstation. Bitte alle aussteigen.' : ''}`); }
}
for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, start, { passive: true });
document.querySelector('#startButton')?.addEventListener('click', start);
Tick.frame('Ambience', { after: frame }); Tick.every('ambience', 250, slow);
(globalThis.BerlinDev ??= {}).Ambience = { status: () => ({ ...status, state: ctx?.state || 'off', voice: voice?.name || null }), say };
/** For other sound makers (StreetMusic.js): one audio context and one volume for everything here. */
export const Ambience = { get ctx() { return ctx; }, get master() { return master; } };
