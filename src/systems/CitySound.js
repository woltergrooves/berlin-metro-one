// Berlin Life — CitySound (22 Dec 2026, step 6): real recordings of Berlin under what you see.
// Field recordings from the Radio Aporee sound map (Internet Archive; makers and licences: docs/CREDITS-3D.md), cut and evened out, public/assets/sound.
//   loops   traffic by the streets around you and the hour · the square (Alexanderplatz and other busy stations) · park · yard · night · a café terrace ·
//           platform of the U-Bahn and of the S-Bahn · inside an S-Bahn · the ticking of a traffic light
//   once    a tram that comes past, a train over the viaduct, bells at noon and at six, the three tones before the doors of an S-Bahn close
// A file is loaded the first time it is needed. Off: localStorage 'berlin-ambience' = '0'. Console: BerlinCitySound.status().
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { Ambience } from './Ambience.js';

const LOOP = { square: 1, traffic: 1, park: 0.8, yard: 0.8, night: 0.9, cafe: 0.75, lights: 0.8, 'u-platform': 0.8, 's-platform': 0.9, 's-ride': 0.85 }, SQUARES = [[300, -250, 170], [-394, -372, 90], [81, -320, 80], [-2080, 330, 120], [2480, 1690, 110], [1350, 2650, 110], [-5000, 1650, 160]];
const buf = new Map(), on = new Map(), status = { playing: {}, shots: 0, error: null }; let game = null, park = 0, road = 0, at = null;
function load(n) {
  if (buf.has(n)) return buf.get(n).ready || null; const o = { ready: null }; buf.set(n, o); fetch(new URL(`/assets/sound/${n}.mp3`, location.href)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const q = Ambience.ctx.decodeAudioData(b, ok, no); q?.catch?.(no); })).then(b => { o.ready = b; }).catch(e => { status.error = String(e); }); return null;
}
function level(n, v) {
  const c = Ambience.ctx; let o = on.get(n); if (v < 0.004) { if (o) { o.g.gain.setTargetAtTime(0, c.currentTime, 0.7); if ((o.quiet = (o.quiet || 0) + 1) > 16) { try { o.s.stop(); } catch {} o.g.disconnect(); on.delete(n); delete status.playing[n]; } } return; }
  const b = load(n); if (!b) return; if (!o) { o = { s: c.createBufferSource(), g: c.createGain() }; o.s.buffer = b; o.s.loop = true; o.s.loopStart = 0.12; o.s.loopEnd = 0.12 + Math.floor(b.duration - 0.25);   // whole seconds; the file runs on a little so that the join is not heard
    o.g.gain.value = 0; o.s.connect(o.g).connect(Ambience.master); o.s.start(0, 0.12 + Math.random() * (o.s.loopEnd - 0.4)); on.set(n, o); }
  o.quiet = 0; o.g.gain.setTargetAtTime(v * LOOP[n], c.currentTime, 0.8); status.playing[n] = Math.round(v * 100) / 100;
}
/** Play once; from = seconds into the recording. → handle with gain and pan. */
function shot(n, v, from = 0) { const c = Ambience.ctx, b = load(n); if (!b || from >= b.duration - 0.5) return null; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(); s.buffer = b; g.gain.value = v; s.connect(g); if (p) g.connect(p).connect(Ambience.master); else g.connect(Ambience.master); s.start(0, Math.max(0, from)); status.shots++; const o = { g, p, end: c.currentTime + b.duration - from }; s.onended = () => { g.disconnect(); }; return o; }
/** What the ground around you is, four times a second one ring of points. */
function look(S, x, z) { let r = 0, g = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = [9, 18, 30, 46][i % 4], n = S.nav(x + Math.sin(a) * d, z + Math.cos(a) * d); if (n === 1) r += [1.5, 1.1, 0.8, 0.5][i % 4]; else if (n === 5 || n === 6) g++; } road += (Math.min(1, r / 9) - road) * 0.35; park += (Math.min(1, g / 15) - park) * 0.35; }
const passed = new Map(); let live = [];
function vehicles(W, x, z, yaw) {   // trams and trains that come past: the recording is started so that its loudest moment falls when they are next to you
  const V = W.city()?.rail?.vehicles || [], now = performance.now(); for (const [k, t] of passed) if (now - t > 45000) passed.delete(k);
  for (const o of V) { if (!o.pose || o.v < 2 || passed.has(o.id)) continue; const tram = o.l.k === 't', high = (o.l.k === 'l' || o.l.k === 'u' || o.l.k === 'r') && (o.pose[1] > 3 || o.pose[1] < -2); if (!tram && !high) continue; const dx = x - o.pose[0], dz = z - o.pose[2], f = dx * o.pose[4] + dz * o.pose[5], l = Math.abs(-dx * o.pose[5] + dz * o.pose[4]); if (f < 4 || f > 95 || l > (tram ? 26 : 42)) continue;
    const s = shot(tram ? 'tram' : 'rumble', 0, Math.max(0, (tram ? 10 : 9) - f / o.v)); if (!s) return; passed.set(o.id, now); live.push({ s, id: o.id, tram, k: Math.min(1, 9 / Math.max(6, l)) }); break; }
  live = live.filter(q => q.s.end > Ambience.ctx.currentTime); for (const q of live) { const o = V.find(v => v.id === q.id), d = o?.pose ? Math.hypot(o.pose[0] - x, o.pose[2] - z) : 60, a = o?.pose ? Math.atan2(o.pose[0] - x, -(o.pose[2] - z)) + yaw : 0; q.s.g.gain.setTargetAtTime(document.hidden ? 0 : (q.tram ? 0.75 : 0.7) * q.k * Math.min(1, 26 / Math.max(14, d)), Ambience.ctx.currentTime, 0.4); q.s.p?.pan.setTargetAtTime(Math.sin(a) * 0.6, Ambience.ctx.currentTime, 0.3); }
}
let hourAt = null;
function tick() {
  game ||= globalThis.__berlinMetroGame; const p = game?.player, c = Ambience.ctx; if (!p || !c || c.state !== 'running') return; const L = Object.fromEntries(Object.keys(LOOP).map(k => [k, 0])), h = clock.minute / 60, day = Math.max(0, Math.min(1, Math.min(h - 5.5, 22.5 - h))), W = globalThis.BerlinWalk3D;
  if (!document.hidden) {
    if (p.__walk3d && !p.__walkInside && W) {
      const s = W.status(), q = s.at, S = W.city()?.stream; if (q && S) {
        const [x, z] = q; look(S, x, z); const up = Math.max(0, 1 - (p.__flyH || 0) / 160), busy = 0.35 + 0.65 * day, sq = Math.max(0, ...SQUARES.map(([a, b, r]) => 1 - Math.hypot(a - x, b - z) / r)); L.square = Math.min(0.55, sq * 1.1) * busy * up; L.traffic = (0.1 + 0.5 * road) * busy * (1 - sq * 0.35) * (s.riding ? 0.45 : 1) * (0.35 + 0.65 * up); L.park = park * (1 - road * 0.7) * 0.55 * (h > 5 && h < 21 ? 1 : 0.1) * up; L.yard = Math.max(0, 0.4 - road - park * 0.6) * up; L.night = (1 - day) * 0.4 * (1 - road * 0.5);
        const life = W.life?.(); if (life?.street2?.guests.size > 1) { let d = 40; for (const w of life.street2.guests.values()) d = Math.min(d, w.dist ?? 40); L.cafe = Math.max(0, 0.5 * (1 - d / 26)); } const sd = life?.signals?.closest(x, z) ?? 99; L.lights = sd < 13 && !s.riding ? 0.55 * (1 - sd / 13) : 0; vehicles(W, x, z, p.yaw);
        const H = Math.floor(h); if (hourAt !== null && H !== hourAt && (H === 12 || H === 18)) shot('bells', 0.3); hourAt = H; at = q;
      }
    } else if (p.__walkInside) { L.traffic = 0.05; const k = W?.shop?.()?.p?.kind; if (/cafe|restaurant|bar|bakery|imbiss/.test(k || '')) L.cafe = 0.34; }
    else {
      const s = /^S/.test(p.__line || ''), riding = p.__lineTrain || p.activeTrain || p.__u8Active, open = p.__lineOpenAir || p.__openAirStation; if (p.__lineTrain && s) { L['s-ride'] = p.__lineTrain.timeline?.state === 'cruising' ? 0.62 : 0.16; } else if (!riding) { if (open) { L['s-platform'] = 0.5; L.traffic = 0.1 * (0.4 + 0.6 * day); } else L['u-platform'] = 0.34; }
      if (s) load('door-s');
    }
  }
  for (const k in L) level(k, L[k]); Ambience.real = on.size > 0;
}
Tick.every('city-sound', 250, tick);
/** The S-Bahn signal (LineRuntime plays it instead of the one of the U-Bahn). */
globalThis.BerlinCitySound = { status: () => ({ ...status, road: Math.round(road * 100) / 100, park: Math.round(park * 100) / 100, at }), door: () => (Ambience.ctx?.state === 'running' ? shot('door-s', 0.55) : null), preload: n => Ambience.ctx && load(n) };
