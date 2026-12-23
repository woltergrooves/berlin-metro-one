// Berlin Life — CarRadio (22 Dec 2026, new on 23 Dec): the radio in every car and taxi you drive, on the bike or scooter, and on your phone (app Radio):
// then it plays in your headphones everywhere, also in the metro, until you press ⏻.
// Live stations of Berlin: the public streams of the broadcasters themselves, straight from them to your device; nothing is stored or passed on.
// Delay FM is our own (satire, tools/radio): a breakfast show with songs, in parts that follow the real clock, so everybody who tunes in at the same
// moment hears the same. The one exception is the listener's request: there your own music plays, if you have any (never longer than the song it replaces).
// "My music" plays files from your own device; they stay on it (IndexedDB) and are never sent anywhere.
// Tap the name (or press R) = the wheel: slide to a station and let go. ‹ › = station before and next. Middle of the wheel = off and on.
// Console: BerlinRadio.status(), .tune(i or name), .open().
import { Tick } from '../state/Tick.js';
import { Ambience } from './Ambience.js';
import { DELAY_FM } from '../data/delayFm.js';

// Per group: [name, what you see next to it, stream, two lines in the wheel]. All https, all heard on 23 Dec 2026.
const RBB = id => `https://dispatcher.rndfnk.com/rbb/${id}/live/mp3/mid`, FLUX = id => `https://streams.fluxfm.de/${id}/mp3-128/audio/`;
const GROUPS = [
  ['Berlin', [
    ['radioeins', '95.8', RBB('radioeins')], ['Fritz', '102.6', RBB('fritz')], ['FluxFM', '100.6', 'https://streams.fluxfm.de/live/mp3-320/audio/'], ['STAR FM', '87.9 · rock', 'https://stream.starfm.de/berlin/mp3-192/iradio'],
    ['KISS FM', '98.8 · hip-hop', 'https://stream.kissfm.de/kissfm/mp3-128/internetradio/'], ['JAM FM', '93.6 · hip-hop', 'https://stream.jam.fm/jamfm-live/mp3-128/'], ['bigFM', 'hip-hop, pop', 'https://stream.bigfm.de/berlin/mp3-128/'],
    ['COSMO', '96.3 · world', 'https://dispatcher.rndfnk.com/wdr/cosmo/live/mp3/128/stream.mp3'], ['Metropol FM', '94.8 · Turkish', 'https://metropolfm.streamabc.net/77_8dsw7gc1qgz6_lc0t-mp3-256-6796112'],
  ]],
  ['Hits', [
    ['94,3 rs2', 'pop', 'https://stream.rs2.de/rs2/mp3-128/internetradio/'], ['104.6 RTL', 'pop', 'https://stream.104.6rtl.com/rtl-live/mp3-192/', '104.6|RTL'], ['Energy', '103.4 · pop', 'https://frontend.streamonkey.net/energy-berlin/stream/mp3'], ['105’5 Spreeradio', 'pop', 'https://stream.spreeradio.de/spree-live/mp3-192/', 'Spree-|radio'],
    ['BB Radio', 'pop', 'https://streambbr.ir-media-tec.com/live/mp3-128/web/play.mp3'], ['Berliner Rundfunk', '91.4 · oldies', 'https://stream.berliner-rundfunk.de/brf/mp3-128/internetradio/', 'Berliner|Rundfunk'], ['rbb 88.8', 'oldies', RBB('rbb888')],
    ['Antenne Brandenburg', 'oldies', RBB('antennebrandenburg'), 'Antenne|Brandenb.'], ['Radio Paradiso', '98.2 · calm', 'https://streams.paradiso.de/Berlin/mp3-192/radiode/', 'Radio|Paradiso'], ['Radio TEDDY', 'for children', 'https://streamtdy.ir-media-tec.com/live/mp3-128/web/play.mp3', 'Radio|TEDDY'],
  ]],
  ['Club', [
    ['ElektroFlux', 'electronic', FLUX('elektro'), 'Elektro|Flux'], ['Clubsandwich', 'house, disco', FLUX('clubsandwich'), 'Club|sandwich'], ['Chillhop', 'slow beats', FLUX('Chillhop')], ['Berlin Now', 'new music', FLUX('Now'), 'Berlin|Now'],
    ['Cashmere Radio', 'Wedding', 'https://cashmereradio.out.airtime.pro/cashmereradio_b', 'Cashmere|Radio'], ['Refuge Worldwide', 'Neukölln', 'https://streaming.radio.co/s3699c5e49/listen', 'Refuge|Worldwide'], ['THF Radio', 'Tempelhof', 'https://stream.thfradio.space/live.mp3', 'THF|Radio'],
    ['88vier', '88.4 · open to all', 'https://ice.rosebud-media.de/88vier'], ['JazzRadio', 'jazz', 'https://stream.jazzradio.net/s/0b114127-f311-4cd5-a820-72ab7a2543ae/radio.mp3', 'Jazz|Radio'],
  ]],
  ['Talk', [
    ['rbb24 Inforadio', '93.1 · news', RBB('inforadio'), 'rbb24|Inforadio'], ['Deutschlandfunk', '97.7 · news', 'https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3', 'Deutsch-|landfunk'], ['Deutschlandfunk Kultur', '89.6 · culture', 'https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3', 'DLF|Kultur'],
    ['Deutschlandfunk Nova', 'talk, music', 'https://st03.sslstream.dlf.de/dlf/03/128/mp3/stream.mp3', 'DLF|Nova'], ['BBC World Service', 'news in English', 'https://stream.live.vc.bbcmedia.co.uk/bbc_world_service', 'BBC World|Service'], ['radio3', '92.4 · classical', RBB('rbbkultur')],
    ['Klassik Radio', 'classical', 'https://live.streams.klassikradio.de/klassikradio-deutschland/stream/mp3', 'Klassik|Radio'], ['Delay FM', 'traffic news, sort of', '/assets/radio/delay/', 'Delay|FM'],
  ]],
];
const LIST = GROUPS.flatMap(([, s], g) => s.map(q => ({ name: q[0], info: q[1], url: q[2], label: q[3] || q[0].replace(' ', '|'), group: g, own: q[2][0] === '/' })));
const MINE = LIST.length, MY = GROUPS.length, STORE = 'berlin-radio', KEY = 'berlin-radio-station';
const ROUND = DELAY_FM.reduce((n, q) => n + q.len, 0);
let part = -1, from = 0, request = false, on = -1, was = 0, driving = false, phones = false, mine = [], track = 0, db = null, air = null, state = '', url = '', ui = null, wheel = null, tab = 0, away = 0, hiss = null;

// ── Your own files ──
const store = () => (db ||= new Promise((ok, no) => { const r = indexedDB.open(STORE, 1); r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'name' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
async function loadMine() { try { const d = await store(); mine = await new Promise((ok, no) => { const q = d.transaction('files').objectStore('files').getAll(); q.onsuccess = () => ok(q.result || []); q.onerror = () => no(q.error); }); } catch { mine = []; } draw(); }
async function add(files) {
  let first = ''; try { const d = await store(); for (const file of files) { if (!/^audio\//.test(file.type) && !/\.(mp3|m4a|aac|wav|flac|ogg|aif+)$/i.test(file.name)) continue; await new Promise((ok, no) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put({ name: file.name, blob: file }); t.oncomplete = ok; t.onerror = () => no(t.error); }); first ||= file.name; } } catch (e) { console.warn('[Radio]', e); globalThis.__berlinMetroGame?.ui?.notify?.('This device has no room for the files'); }
  await loadMine(); if (first) { track = Math.max(0, mine.findIndex(q => q.name === first)); tune(MINE); }
}
const title = i => (mine[i]?.name || '').replace(/\.[a-z0-9]+$/i, '');

// ── Playing: one ordinary audio element for everything (the browser may not mix a stream of somebody else into its own sound) ──
function player() {
  if (air) return air; air = new Audio(); air.preload = 'none';
  const say = s => () => { if (on >= 0 && air.getAttribute('src')) { state = s; draw(); } };
  air.onplaying = () => { hush(); say('')(); }; air.onwaiting = air.onstalled = say('Tuning'); air.onerror = say('No reception'); air.onended = () => { if (on === MINE) { track = (track + 1) % mine.length; start(); draw(); } else if (LIST[on]?.own) nextPart(); };
  air.onloadedmetadata = () => { if (LIST[on]?.own && from > 0.5 && from < air.duration - 1) try { air.currentTime = from; } catch { /* starts at the beginning */ } };
  return air;
}
function stop() { hush(); if (!air) return; air.pause(); air.removeAttribute('src'); air.load(); if (url) { URL.revokeObjectURL(url); url = ''; } }
/** Delay FM: which part is on the air now, and how far it is. */
function onAir() { let t = (Date.now() / 1000) % ROUND; for (part = 0; part < DELAY_FM.length - 1 && t >= DELAY_FM[part].len; part++) t -= DELAY_FM[part].len; from = t; }
function nextPart() { part = (part + 1) % DELAY_FM.length; from = 0; start(false); draw(); }
const songNow = () => { const q = LIST[on]?.own && DELAY_FM[part]; return !q || q.song === undefined || !air || air.currentTime < q.song ? '' : request ? 'a listener’s request' : `${q.by} – ${q.title}`; };
/** Delay FM for somebody who only looks at the list: what the clock says. */
function ownNow(i) { if (i === on && part >= 0) return { song: songNow(), show: 'The breakfast show' }; let t = (Date.now() / 1000) % ROUND, k = 0; while (k < DELAY_FM.length - 1 && t >= DELAY_FM[k].len) t -= DELAY_FM[k++].len; const q = DELAY_FM[k]; return { song: q.song !== undefined && t >= q.song ? `${q.by} – ${q.title}` : '', show: 'The breakfast show' }; }
function start(tuning = true) {
  const a = player(), S = LIST[on]; if (S?.own && tuning) onAir(); request = !!(S?.own && DELAY_FM[part].request && mine.length); if (url) { URL.revokeObjectURL(url); url = ''; } if (on === MINE) { if (!mine.length) return; url = URL.createObjectURL(mine[track % mine.length].blob); }
  if (request) url = URL.createObjectURL(mine[Math.floor(Date.now() / 1000 / ROUND) % mine.length].blob);
  state = on === MINE || !tuning ? '' : 'Tuning'; a.src = request || !S ? url : S.own ? `${S.url}${DELAY_FM[part].file}.mp3` : S.url; a.volume = 0.7; if (S && tuning) crackle();
  const mineNow = a.getAttribute('src'); a.play()?.catch?.(e => { if (e?.name === 'NotAllowedError') addEventListener('pointerdown', () => { if (live() && on >= 0 && a.getAttribute('src') === mineNow) a.play()?.catch?.(() => {}); }, { once: true, capture: true }); });
}
/** The hiss between two stations, until the new one is there. */
function crackle() {
  hush(); const c = Ambience.ctx; if (!c || c.state !== 'running') return; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; g.gain.setValueAtTime(0.045, c.currentTime); g.gain.setTargetAtTime(0.012, c.currentTime + 0.5, 0.6); s.connect(f).connect(g).connect(Ambience.master); s.start(); hiss = { s, g };
}
function hush() { if (!hiss) return; const { s, g } = hiss, t = Ambience.ctx.currentTime; hiss = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.06); s.stop(t + 0.4); }

// ── What is on now: song and programme of every station, as the broadcasters say it themselves (api/now.js, at most once per half minute, and only while somebody looks or listens) ──
let NOW = {}, asked = 0, list = null;
const onNow = i => (i === MINE ? { song: title(track), show: '' } : LIST[i]?.own ? ownNow(i) : NOW[LIST[i]?.name]) || {}, looking = () => !document.hidden && ((live() && on >= 0) || isOpen() || !!list?.offsetParent);
async function ask() { if (Date.now() - asked < 28000 || !looking()) return; asked = Date.now(); try { const r = await fetch('/api/now', { signal: AbortSignal.timeout(15000) }); if (!r.ok) return; const d = await r.json(); if (d?.s) { NOW = d.s; draw(); } } catch { /* no network: the stations keep their own line */ } }
const count = () => MINE + (mine.length ? 1 : 0), keyOf = i => (i < 0 ? 'off' : LIST[i]?.name || 'mine');
const saved = () => { let k = null; try { k = localStorage.getItem(KEY); } catch { /* private mode */ } if (k === 'off') return -1; if (k === 'mine') return mine.length ? MINE : 0; return Math.max(0, LIST.findIndex(s => s.name === k)); };
const nameOf = i => (i < 0 ? 'Radio off' : i === MINE ? title(track) : `${LIST[i].name}`);
function tune(i) {
  if (typeof i === 'string') i = LIST.findIndex(s => s.name.toLowerCase() === i.toLowerCase()); stop(); on = i >= count() ? 0 : i < -1 ? count() - 1 : i; if (on >= 0) was = on; state = '';
  try { localStorage.setItem(KEY, keyOf(on)); } catch { /* private mode */ } if (on >= 0 && live()) start(); draw();
}
const live = () => driving || phones;
/** The headphones of your phone: on = this station (or the last one), off = silence, also in the car. */
function listen(i) { phones = true; tune(i ?? (on >= 0 ? on : was || Math.max(0, saved()))); }
function off() { phones = false; if (driving) tune(-1); else { stop(); if (on >= 0) was = on; on = -1; state = ''; draw(); } }
const step = d => tune(on < 0 ? was : (on + d + count()) % count());

// ── The bar and the wheel ──
const CSS = `#carRadio{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:calc(env(safe-area-inset-bottom,0px) + 168px);z-index:31;display:none;gap:5px}
#carRadio button,#radioWheel button{border:0;border-radius:4px;min-height:44px;font:700 14px/1.2 var(--hudfont,"Helvetica Neue",Arial,sans-serif);cursor:pointer;touch-action:manipulation}
#carRadio button{min-width:44px;padding:0 12px;background:#16191dee;color:#fff;box-shadow:0 2px 10px #0007}#carRadio .n{color:#f0d722;max-width:210px;text-align:left}#carRadio .n i,#carRadio .n b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#carRadio .n i{font:500 11px/1.25 var(--hudfont,"Helvetica Neue",Arial,sans-serif);color:#d5d9de}#carRadio .s{font-size:20px;padding:0}#carRadio .o{color:#8b919a}#carRadio .o.on{color:#ff6b61}#carRadio.walk{bottom:calc(env(safe-area-inset-bottom,0px) + 170px)}#carRadio.walk .n{max-width:158px}#carRadio.walk .s:not(.o){display:none}html.bl-map #carRadio{display:none!important}
#radioWheel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;display:none;flex-direction:column;align-items:center;gap:10px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--w:min(92vw,60vh,400px)}
#radioWheel svg{width:var(--w);height:var(--w);touch-action:none;cursor:pointer;filter:drop-shadow(0 6px 22px #000a);display:block}#radioWheel path{fill:#16191de6;stroke:#ffffff2b;stroke-width:1.5}#radioWheel g.on path{fill:#f0d722}#radioWheel g.hot path{fill:#3a4048}#radioWheel g.on.hot path{fill:#ffe94a}
#radioWheel text{fill:#fff;font:700 15.5px var(--hudfont,"Helvetica Neue",Arial,sans-serif);text-anchor:middle;pointer-events:none}#radioWheel g.on text{fill:#16191d}#radioWheel circle{fill:#0d0f12f2;stroke:#ffffff2b;stroke-width:1.5}#radioWheel .c1{font-size:17px}#radioWheel .c2{font-size:13px;font-weight:500;fill:#c9ced4}
#radioWheel .t{font-size:10.5px;font-weight:500;fill:#dfe3e8}#radioWheel g.on .t{fill:#3a3510}#radioWheel .air{box-sizing:border-box;width:var(--w);min-height:58px;padding:8px 14px;border-radius:6px;background:#16191dee;color:#fff;font:500 13px/1.35 var(--hudfont,"Helvetica Neue",Arial,sans-serif);text-align:center;display:flex;flex-direction:column;justify-content:center}#radioWheel .air b{font-weight:700;font-size:14.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#radioWheel .air span{color:#c9ced4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#radioWheel .tabs{display:flex;gap:5px}#radioWheel .tabs button{padding:0 12px;background:#16191dee;color:#fff}#radioWheel .tabs button.on{background:#f0d722;color:#16191d}
@media (orientation:landscape) and (max-height:600px){#radioWheel{flex-direction:row;--w:min(50vw,86vh)}#radioWheel .air{width:min(24vw,210px)}#radioWheel .tabs{flex-direction:column}}`;
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/** What is in the wheel now: { label, go, on } per slice. */
function slices() {
  if (tab < MY) return LIST.map((s, i) => ({ s, i })).filter(q => q.s.group === tab).map(({ s, i }) => ({ name: s.name, info: s.info, now: onNow(i), label: s.label, on: on === i, go: () => tune(i) }));
  const from = Math.max(0, Math.min(track - 4, mine.length - 9)), part = mine.slice(from, from + 9);
  return [...part.map((q, k) => ({ name: title(from + k), info: 'My music', label: cut(title(from + k), 11), on: on === MINE && track === from + k, go: () => { track = from + k; tune(MINE); } })), { name: 'Add music', info: 'from your own device', label: '＋ Add|music', go: () => ui.querySelector('input').click() }];
}
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  ui = document.createElement('div'); ui.id = 'carRadio'; ui.innerHTML = '<button class="s" aria-label="Station before">‹</button><button class="n" aria-label="Choose a station"></button><button class="s" aria-label="Next station">›</button><button class="s o" aria-label="Radio off">⏻</button><input type="file" accept="audio/*,.mp3,.m4a,.wav,.flac" multiple hidden>';
  const [a, n, b, o] = ui.querySelectorAll('button'), inp = ui.querySelector('input'); a.onclick = () => step(-1); b.onclick = () => step(1); o.onclick = () => (on < 0 ? listen() : off()); n.onclick = () => open(!isOpen()); inp.onchange = () => { add([...inp.files]); inp.value = ''; };
  wheel = document.createElement('div'); wheel.id = 'radioWheel'; wheel.innerHTML = `<svg viewBox="-200 -200 400 400" role="listbox" aria-label="Radio stations"></svg><div class="air"><b></b><span></span></div><div class="tabs">${[...GROUPS.map(g => g[0]), 'Mine'].map(t => `<button>${t}</button>`).join('')}<button class="x" aria-label="Close">✕</button></div>`;
  wheel.querySelector('.x').onclick = () => open(false); wheel.querySelectorAll('.tabs button:not(.x)').forEach((t, i) => { t.onclick = () => { tab = i; later(0); paint(-1); }; });
  const svg = wheel.querySelector('svg'); let held = false, hot = -1;
  const at = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400 - 200, y = (e.clientY - r.top) / r.height * 400 - 200, d = Math.hypot(x, y), N = slices().length; return d < 70 ? -2 : d > 235 ? -1 : Math.floor(((Math.atan2(x, -y) / (2 * Math.PI) + 1 + 0.5 / N) % 1) * N); };
  svg.addEventListener('pointerdown', e => { e.preventDefault(); held = true; try { svg.setPointerCapture(e.pointerId); } catch { /* a pointer that is already gone */ } later(0); paint(hot = at(e)); });
  svg.addEventListener('pointermove', e => { const h = at(e); if (h !== hot && (held || e.pointerType === 'mouse')) paint(hot = h); });
  svg.addEventListener('pointerup', e => { if (!held) return; held = false; const h = at(e); hot = -1; if (h === -2) { on < 0 ? (driving ? tune(was) : listen()) : off(); later(1400); } else if (h >= 0) { slices()[h]?.go(); later(1400); } paint(-1); });
  svg.addEventListener('pointercancel', () => { held = false; paint(hot = -1); });
  for (const d of [ui, wheel]) for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click']) d.addEventListener(ev, e => e.stopPropagation(), { passive: ev !== 'pointerdown' });
  document.addEventListener('pointerdown', e => { if (isOpen() && e.clientX > innerWidth / 2 && !wheel.contains(e.target) && !ui.contains(e.target) && !e.target.closest?.('button')) open(false); }, { passive: true });
  document.body.append(ui, wheel);
}
const isOpen = () => wheel?.style.display === 'flex';
function later(ms) { clearTimeout(away); if (ms) away = setTimeout(() => open(false), ms); }
function open(yes = true) { if (!ui) draw(); later(0); if (yes && !live()) return; if (yes) { tab = on === MINE ? MY : LIST[on < 0 ? was : on]?.group ?? 0; if (document.pointerLockElement) document.exitPointerLock?.(); } wheel.style.display = yes ? 'flex' : 'none'; ui.style.visibility = yes ? 'hidden' : ''; if (yes) { paint(-1); ask(); } }
function paint(hot) {
  if (!isOpen()) return; const S = slices(), N = S.length, R = 197, r = 72, p = (a, d) => `${(Math.sin(a) * d).toFixed(1)} ${(-Math.cos(a) * d).toFixed(1)}`, h = S[hot];
  const say = h ? [h.name, h.info] : hot === -2 ? [on < 0 ? 'Turn on' : 'Turn off', ''] : on < 0 ? ['Radio off', 'tap to turn on'] : [nameOf(on), state || (on === MINE ? 'My music' : LIST[on].info)];
  const O = h ? h.now || {} : on < 0 ? {} : onNow(on), A = wheel.querySelector('.air'); A.querySelector('b').textContent = O.song ? `♪ ${O.song}` : O.show || say[0]; A.querySelector('span').textContent = O.song && O.show ? O.show : O.song || O.show ? (h || LIST[on])?.name || 'My music' : say[1];
  wheel.querySelector('svg').innerHTML = S.map((q, i) => {
    const a = (i - 0.5) / N * 2 * Math.PI, b = (i + 0.5) / N * 2 * Math.PI, m = i / N * 2 * Math.PI, big = N === 1 ? 1 : 0, L = q.label.split('|'), x = Math.sin(m) * 139, y = -Math.cos(m) * 139;
    const d = big ? `M0 ${-R}A${R} ${R} 0 1 1 -0.1 ${-R}Z` : `M${p(a, r)}L${p(a, R)}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b, R)}L${p(b, r)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 0 ${p(a, r)}Z`;
    const T = [q.now?.show, q.now?.song?.split(' – ').at(-1)].filter(Boolean).map(t => cut(t, 17)), y0 = y + 5 - ((L.length - 1) * 17 - T.length * 12) / 2;
    return `<g class="${q.on ? 'on ' : ''}${i === hot ? 'hot' : ''}" role="option" aria-label="${esc(q.name)}"><path d="${d}"/>${T.map((t, k) => `<text class="t" x="${x.toFixed(1)}" y="${(y0 - 16 - (T.length - 1 - k) * 12).toFixed(1)}">${esc(t)}</text>`).join('')}${L.map((t, k) => `<text x="${x.toFixed(1)}" y="${(y0 + k * 17).toFixed(1)}">${esc(t)}</text>`).join('')}</g>`;
  }).join('') + `<circle r="66"/><text class="c1" y="0" ${say[0].length > 12 ? 'textLength="116" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(cut(say[0], 18))}</text><text class="c2" y="20">${esc(cut(say[1], 18))}</text>`;
  wheel.querySelectorAll('.tabs button').forEach((t, i) => t.classList.toggle('on', i === tab));
}
/** Walking: the bar hangs under the small map, out of the way of the yellow button and the signpost. */
function hang() { if (!ui || driving) { if (ui) ui.style.top = ui.style.bottom = ''; return; } const r = document.getElementById('cityMini')?.getBoundingClientRect(), ok = r?.height > 0 && r.bottom < innerHeight * 0.62; ui.style.top = ok ? `${Math.round(r.bottom + 30)}px` : ''; ui.style.bottom = ok ? 'auto' : ''; }
function draw() { if (!ui) build(); hang(); ui.style.display = live() ? 'flex' : 'none'; ui.classList.toggle('walk', !driving); ui.querySelector('.o').classList.toggle('on', on >= 0); if (!live() && isOpen()) open(false); for (const f of watch) f(); const o = on < 0 ? {} : onNow(on), l = on === MINE ? 'My music' : [o.song && `♪ ${o.song}`, o.show].filter(Boolean).join(' · '); ui.querySelector('.n').innerHTML = `${l ? `<i>${esc(l)}</i>` : ''}<b>📻 ${state && on >= 0 ? `${state} · ` : ''}${esc(nameOf(on))}</b>`; if (Date.now() - asked > 28000) ask(); paint(-1); }
Tick.every('radio-now', 5000, () => { if (looking()) ask(); if (phones) hang(); });

addEventListener('keydown', e => { if (!live() || e.repeat || e.metaKey || e.ctrlKey || /^(input|textarea)$/i.test(e.target?.tagName)) return; if (e.code === 'KeyR') open(!isOpen()); else if (e.key === 'Escape' && isOpen()) open(false); });
let shown = '';
Tick.every('car-radio', 300, () => { if (live() && LIST[on]?.own) { if (request && air.currentTime > DELAY_FM[part].len) nextPart(); if (songNow() !== shown) { shown = songNow(); draw(); } } const W = globalThis.BerlinWalk3D, p = globalThis.__berlinMetroGame?.player, now = !!p?.__walk3d && !!W?.drive?.()?.kind; if (now === driving) return; driving = now; if (phones) { draw(); return; } if (now) tune(saved()); else { stop(); draw(); } });
document.addEventListener('visibilitychange', () => { if (!live() || on < 0) return; if (document.hidden) { hush(); if (on === MINE) air?.pause(); else stop(); } else if (on === MINE) air?.play()?.catch?.(() => {}); else tune(on); });
const watch = new Set();
/** The app on the phone: every station in a list, and one big button for on and off. */
function page(el) {
  const show = () => { if (!el.isConnected) return watch.delete(show); el.querySelector('.now b').textContent = on < 0 ? 'Radio off' : nameOf(on); el.querySelector('.now small').textContent = on < 0 ? 'Choose a station' : state || (on === MINE ? 'My music' : LIST[on].info); const p = el.querySelector('.pw'); p.textContent = on < 0 ? '▶ Turn on' : '⏻ Turn off'; p.classList.toggle('on', on >= 0); const o = on < 0 ? {} : onNow(on); el.querySelector('.now em').textContent = [o.song && `♪ ${o.song}`, o.show].filter(Boolean).join(' · '); el.querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i, q = i === MINE ? {} : onNow(i); b.classList.toggle('on', i === on); const e = b.querySelector('em'); if (e) e.innerHTML = [q.song && `♪ ${esc(q.song)}`, q.show && esc(q.show)].filter(Boolean).join('<br>'); }); };
  el.innerHTML = `<style>.rad .now{position:sticky;top:0;display:flex;align-items:center;gap:10px;background:#1c1c1e;border-radius:16px;padding:12px 14px;margin-bottom:14px;box-shadow:0 8px 18px #000}.rad .now span{flex:1;min-width:0}.rad .now b{display:block;font:700 18px -apple-system,system-ui,Arial;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rad small{color:#98989f;font:500 13px -apple-system,system-ui,Arial}.rad em{display:block;font:500 12px/1.3 -apple-system,system-ui,Arial;color:#c7c7cc;overflow:hidden;text-overflow:ellipsis}.rad li span{min-width:0}.rad li small{flex:none}.rad li button.on em{color:#4a4413}.rad .now em{color:#f0d722;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.rad .pw{border:0;border-radius:22px;min-height:44px;padding:0 16px;background:#30d158;color:#04210c;font:700 15px -apple-system,system-ui,Arial}.rad .pw.on{background:#ff453a;color:#fff}.rad h4{margin:14px 4px 6px;font:600 13px -apple-system,system-ui,Arial;color:#98989f}.rad ul{list-style:none;margin:0;padding:0;background:#1c1c1e;border-radius:14px;overflow:hidden}.rad li button{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:46px;padding:6px 14px;border:0;border-bottom:.5px solid #38383a;background:none;color:#fff;font:600 15px -apple-system,system-ui,Arial;text-align:left}.rad li button.on{background:#f0d722;color:#16191d}.rad li button.on small{color:#4a4413}</style><div class="now"><span><em></em><b></b><small></small></span><button class="pw"></button></div>${GROUPS.map(([g], k) => `<h4>${g}</h4><ul>${LIST.map((s, i) => (s.group === k ? `<li><button data-i="${i}"><span><em></em>${esc(s.name)}</span><small>${esc(s.info)}</small></button></li>` : '')).join('')}</ul>`).join('')}<h4>My music</h4><ul>${mine.length ? `<li><button data-i="${MINE}">Play my music<small>${mine.length} files</small></button></li>` : ''}<li><button class="ad">＋ Add music<small>from this device</small></button></li></ul>`;
  el.classList.add('rad'); list = el; el.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => listen(+b.dataset.i); }); el.querySelector('.pw').onclick = () => (on < 0 ? listen() : off()); el.querySelector('.ad').onclick = () => { if (!ui) draw(); phones = true; ui.querySelector('input').click(); }; watch.add(show); show(); ask();
}
loadMine();
globalThis.BerlinRadio = { stations: LIST.map(s => s.name), status: () => ({ on, name: nameOf(on), state, driving, mine: mine.length, phones, part, song: songNow() }), tune, open, listen, off, page, now: () => NOW };
