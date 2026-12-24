// Berlin Life — Sound: the sounds of the trains below ground. Rolling, the warning before the doors close, "Zurückbleiben bitte", and on the U8 a voice that calls the stops.
// Hum of the station, footsteps, street and S-Bahn doors: systems/Ambience.js and systems/CitySound.js.
// An iPhone or iPad does not let a page set how loud a sound is: everything would be at full volume. There only the U8 is heard, while you ride it.
import { CONFIG } from '../config.js';
import { U8_STOPS } from '../data/u8.js';
import { WORLDS } from '../lines/LineTrains.js';

const WIKI = 'https://upload.wikimedia.org/wikipedia/commons/', FILES = { warning: WIKI + '9/99/BVG_Warnsignal_U-Bahn.mp3', back: WIKI + 'transcoded/5/5d/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg/U-Bahn_Berlin_Zurueckbleiben_bitte.ogg.mp3', ride: 'https://cdn.freesound.org/previews/658/658659_4640877-hq.mp3' };
const TRANSFER = { Wittenau: 'Übergang zur S-Bahn.', 'Osloer Straße': 'Übergang zur U9.', Gesundbrunnen: 'Übergang zur S-Bahn und Regionalbahn.', Alexanderplatz: 'Übergang zur U2, U5 und S-Bahn.', Jannowitzbrücke: 'Übergang zur S-Bahn.', 'Kottbusser Tor': 'Übergang zur U1 und U3.', Hermannplatz: 'Übergang zur U7.', Hermannstraße: 'Übergang zur S-Bahn und Ringbahn.' };
const BUSY = new Set(['Osloer Straße', 'Gesundbrunnen', 'Alexanderplatz', 'Kottbusser Tor', 'Hermannplatz']), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CREDITS = `<summary style="cursor:pointer;color:#f1d21a">Audio credits</summary><div style="padding-top:5px;line-height:1.35">BVG Warnsignal — Geoprofi Lars, CC BY-SA 4.0 · “Zurückbleiben bitte!” — Nicklas Meyer, CC BY-SA 2.0 DE · Berlin U-Bahn field recording — thiepardo, CC0.<br><a style="color:#f1d21a" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:BVG_Warnsignal_U-Bahn.mp3">Warnsignal source</a> · <a style="color:#f1d21a" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:U-Bahn_Berlin_Zurueckbleiben_bitte.ogg">Announcement source</a> · <a style="color:#f1d21a" target="_blank" rel="noopener" href="https://freesound.org/people/thiepardo/sounds/658659/">Ride source</a><br>Unofficial prototype; not affiliated with BVG.</div>`;

export class Sound {
  constructor(game) {
    this.game = game; for (const [k, url] of Object.entries(FILES)) { const a = (this[k] = new Audio(url)); a.preload = 'auto'; a.loop = k === 'ride'; a.volume = 0.5; } this.fixed = Math.abs(this.ride.volume - 0.5) > 0.01; this.ride.volume = 0;
    this.awake = false; this.memory = new Map(); this.voiceAt = -1e9; this.tried = 0; this.ctx = null; this.timer = 0;
    const wake = () => { if (this.awake) return; this.awake = true; for (const k in FILES) { const a = this[k]; a.volume = 0.001; a.play()?.then(() => { a.pause(); a.currentTime = 0; }).catch(() => {}); } }; for (const ev of ['pointerdown', 'touchstart', 'keydown']) addEventListener(ev, wake, { capture: true, passive: true, once: true });
    const d = document.createElement('details'); d.id = 'audioCreditsMini'; d.style.cssText = 'position:fixed;right:8px;bottom:7px;z-index:40;font:10px system-ui;color:#ddd;background:#111c;padding:4px 7px;border-radius:7px;max-width:250px'; d.innerHTML = CREDITS; document.body.appendChild(d);
  }
  stop(a) { if (!a.paused) { a.pause(); a.currentTime = 0; } }
  once(a, volume) { if (!this.awake) return; try { a.pause(); a.currentTime = 0; a.volume = volume; a.play()?.catch(() => {}); } catch {} }
  /** The rolling of the train: volume 0 … 1, and how fast it turns. */
  roll(to, rate, dt) {
    const a = this.ride, v = a.volume + (to - a.volume) * Math.min(1, dt * 5); if (to < 0.001 && v < 0.002 || !this.awake) { this.stop(a); return; }
    a.volume = clamp(v, 0, 1); a.playbackRate = rate; if (a.paused && performance.now() - this.tried > 1000) { this.tried = performance.now(); a.play()?.catch(() => {}); }
  }
  /** Trains you hear from the platform or ride in. L = [{ t: train, d: metres away, yours, at }]. */
  platform(L, dt, sbahn) {
    let near = 0, speed = 0, open = false; const now = performance.now();
    for (const { t, d, yours, at } of L) {
      const m = this.memory.get(t) || this.memory.set(t, { at, said: false, warned: false, key: '' }).get(t), v = Math.min(40, Math.abs(at - m.at) / dt), n = yours ? 1 : Math.max(0, 1 - d / 90); m.at = at; if (n > near) { near = n; speed = v; }
      const tl = t.timeline, boarding = tl.state === 'boarding', key = `${tl.currentStationIndex}${boarding}`; if (key !== m.key) { if (m.key && !boarding && d < 60) { this.stop(this.back); this.stop(this.warning); } m.key = key; m.said = m.warned = false; } if (!boarding || d > 48) continue; open = true;
      const left = (tl.isTerminal ? CONFIG.train.terminalDwellSeconds : CONFIG.train.doorOpenSeconds) - tl.stateTime;
      if (t.line === 'U2' && !yours && d < 32 && !m.said && left <= 1.7 && now - this.voiceAt > 42000) { m.said = true; this.voiceAt = now; this.once(this.back, 0.66); }
      if (!m.warned && left <= (sbahn ? 3.1 : 0.72) && !(sbahn && tl.isTerminal)) { m.warned = true; this.stop(this.back); if (!(sbahn && globalThis.BerlinCitySound?.door())) this.once(this.warning, 0.72); }
    }
    const go = Math.min(1, speed / 18); this.roll(open ? 0.003 : near * (0.004 + 0.12 * go), 0.94 + 0.12 * go, dt);
  }
  /** In a train of the U8: the motor sings, and a voice says where you are. */
  inU8(t, dt) {
    const tl = t.timeline, go = tl.state === 'cruising'; this.roll(go ? 0.11 : 0.012, 1, dt); this.motor(go, tl.routeProgress); const key = `${tl.state}:${tl.currentStationIndex}`; if (key === this.phase) return; const first = !this.phase; this.phase = key; clearTimeout(this.timer); if (first) return;
    const here = tl.originName, last = tl.currentStationIndex === 0 || tl.currentStationIndex === U8_STOPS.length - 1, next = tl.destinationName, later = (ms, fn) => { this.timer = setTimeout(() => this.game.player.__u8Active && fn(), ms); };
    if (/opening/.test(tl.state)) later(900, () => this.say(last ? `${here}. Endstation. Bitte alle aussteigen.` : `${here}. ${TRANSFER[here] || ''}`)); else if (tl.state === 'depart-delay') { this.once(this.warning, 0.7); if (BUSY.has(here)) later(280, () => this.once(this.back, 0.48)); } else if (go) later(1250, () => this.say(`Nächster Halt: ${next}. ${TRANSFER[next] || ''}`));
  }
  motor(on, f) {
    if (!this.ctx && on && this.awake) { try { const c = (this.ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)()); this.osc = c.createOscillator(); this.gain = c.createGain(); this.osc.type = 'triangle'; this.gain.gain.value = 0.0001; this.osc.connect(this.gain).connect(c.destination); this.osc.start(); } catch { return; } }
    if (!this.ctx) return; if (on && this.ctx.state === 'suspended') void this.ctx.resume(); const t = this.ctx.currentTime; this.gain.gain.setTargetAtTime(on ? 0.009 : 0.0001, t, 0.1); if (on) this.osc.frequency.setTargetAtTime(115 + 190 * Math.sin(Math.PI * clamp(f || 0, 0, 1)), t, 0.1);
  }
  say(text) {
    if (!this.awake || !('speechSynthesis' in globalThis)) return; try { const v = speechSynthesis.getVoices(), u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 0.95; u.pitch = 0.96; u.voice = v.find(q => /^de(-|_)/i.test(q.lang)) || v.find(q => /German|Deutsch/i.test(q.name)) || null; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
  }
  quiet() { if (this.phase) { this.phase = ''; clearTimeout(this.timer); this.motor(false); void this.ctx?.suspend(); } this.stop(this.ride); }
  update(dt) {
    const p = this.game.player, { u2, u8 } = this.game.metro; if (p.__walk3d) { this.quiet(); return; } dt = Math.max(0.005, dt);
    const mine = p.__u8Active && u8.find(t => t.id === p.__u8ActiveTrainId); if (mine) { this.inU8(mine, dt); return; } if (this.phase) this.quiet(); if (this.fixed) return;
    if (p.__line) this.platform(WORLDS[p.__line]?.api.heard(p) || [], dt, /^S/.test(p.__line)); else if (Number.isInteger(p.__u8FullStation)) this.roll(0, 1, dt); else this.platform(u2.map(t => ({ t, d: Math.abs(t.group.position.z - p.position.z), yours: t === p.activeTrain, at: t.group.position.z })), dt, false);
  }
}
