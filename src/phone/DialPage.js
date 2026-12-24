// Berlin Life — phone/DialPage: the telephone inside the telephone (roadmap 9d). Dial a number that you know or have seen somewhere, or ring a friend.
// What a call sets in motion outside (a van, an ambulance, the Ordnungsamt): src/life/Call.js.
import { screens, esc, btn, pocket } from './ui.js';
import { NAMES } from './../data/chats.js';
import { NUMBERS } from '../life/Call.js';
const C = () => globalThis.BerlinStory?.call; let n = '';
const CSS = `.ph .pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:290px;margin:0 auto}.ph .pad button{height:62px;border-radius:31px;background:#2c2c2e;text-align:center;font-size:27px}.ph .pad .cl{background:#1f8f45;grid-column:2}.ph .no{min-height:52px;font:600 32px -apple-system,system-ui;text-align:center;letter-spacing:.02em}`;
export function page(el) {
  let call = null; const a = screens(el, {
    home: () => `<div class="no">${esc(n) || '<small>Number</small>'}</div><div class="pad">${[...'123456789*0#'].map(k => `<button data-do="k" data-x="${k}">${k}</button>`).join('')}<button class="cl" data-do="dial" aria-label="Call">📞</button><button data-do="k" data-x="" aria-label="Delete" style="background:none">⌫</button></div><h4>Numbers</h4><div>${NUMBERS.map(q => `<button class="rw" data-do="ring" data-x="${q[0]}"><span class="av">${q[2]}</span><span><b>${esc(q[1])}</b><small>${q[0]}</small></span></button>`).join('')}</div>${C()?.friends().length ? `<h4>Friends</h4><div>${C().friends().map(id => `<button class="rw" data-do="ring" data-x="${id}"><span class="av" style="background:${NAMES[id][1]}">${NAMES[id][0][0]}</span><span><b>${NAMES[id][0]}</b></span></button>`).join('')}</div>` : ''}`,
    call: () => `<div style="text-align:center;padding:18px 0 8px"><h3>${esc(call.who)}</h3><small>${call.end ? 'Call ended' : 'Connected'}</small></div><div class="cd" style="font-size:17px">${esc(call.text)}</div>${call.end ? btn('over', '', 'Close', 'q') : call.answers.map((t, i) => btn('say', i, t, 'q')).join('') + btn('over', '', 'Hang up', 'r')}`,
  }); a.css = CSS;
  const run = async who => { const c = C(); if (!c) return; let ok = null; const t = { who: '', text: '…', answers: [], end: false }; call = t; const api = { name: w => { t.who = w; }, ask: (text, answers) => new Promise(r => { if (call !== t || !a.alive) return; t.text = text; t.answers = answers; ok = r; t.pick = i => { const f = ok; ok = null; f?.(i); }; a.stack.at(-1)[0] === 'call' ? a.draw() : a.go('call'); }), end: text => { if (call !== t || !a.alive) return; t.text = text; t.end = true; a.stack.at(-1)[0] === 'call' ? a.draw() : a.go('call'); }, pocket }; await c.ring(who, api); };
  a.on = { k: (_, k) => { n = k ? (n + k).slice(0, 14) : n.slice(0, -1); a.again(); }, dial: () => { if (n) void run(n); }, ring: (_, x) => void run(x), say: (_, i) => call.pick?.(+i), over: () => { call = null; n = ''; a.stack = [['home']]; a.draw(); } }; a.draw();
}
