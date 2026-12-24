// Berlin Life — Voices: what people in the street call out can be heard (24 Dec 2026, roadmap 9b). The voices are made with Qwen3-TTS (Apache 2.0) from a description, never after
// a real person: tools/people/voices.py makes them, pack_voices.py packs them in public/assets/voices. A line without a voice stays a line to read.
//   voiceOf(text)                → [file, 'm' | 'f'] or null          say(text, { d: metres, side: −1 left … 1 right })     you hear it from where it is said
let L = null, asked = false, ac = null; const cache = new Map();
const load = () => { if (asked) return; asked = true; fetch('/assets/voices/voices.json').then(r => (r.ok ? r.json() : {})).then(j => { L = j; }).catch(() => { L = {}; }); };
export const voiceOf = t => { load(); return L?.[t] || null; };
const loud = () => { try { return localStorage.getItem('berlin-voices') === '0' ? 0 : 1; } catch { return 1; } };
export async function say(text, { d = 2, side = 0 } = {}) {
  const v = voiceOf(text); if (!v || !loud()) return false; try {
    ac ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); if (ac.state !== 'running') await ac.resume(); let b = cache.get(v[0]); if (!b) { b = await ac.decodeAudioData(await (await fetch(`/assets/voices/${v[0]}.mp3`)).arrayBuffer()); cache.set(v[0], b); if (cache.size > 24) cache.delete(cache.keys().next().value); }
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner?.(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = Math.max(1800, 9000 - d * 700); g.gain.value = Math.min(1, 1.5 / Math.max(1.5, d)); s.connect(f).connect(g); if (p) { p.pan.value = Math.max(-0.8, Math.min(0.8, side)); g.connect(p).connect(ac.destination); } else g.connect(ac.destination); s.start(); return b.duration;
  } catch { return false; }
}
