// Berlin Life — phone/MePage: who you are, on one page (roadmap 13b): picture, name, four values, three skills, what they know you for, papers, where you come from. Nothing is decided here; you change by what you do.
import { screens, esc, back, btn } from './ui.js';
import { self } from '../state/Self.js';
import { memory, standing } from '../state/Memory.js';
import { PAST, KID, SKILLS, VALUES, STEPS, KNOWN, word } from '../data/self.js';
import { papers } from '../street/Papers.js';
import { portrait, chic, wearing } from '../people/Wardrobe.js';

const CSS = `.ph .me{display:flex;gap:14px;align-items:center}.ph .me canvas,.ph .me i{flex:none;display:block;width:84px;height:105px;border-radius:12px;background:#c3ccd1}.ph .me b{display:block;font:700 22px/1.15 -apple-system,system-ui,Arial;overflow-wrap:anywhere}.ph .me span{color:#c9c9d0}
.ph .vl{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline;padding:9px 0;border-top:.5px solid #38383a}.ph .vl:first-child{border-top:0;padding-top:2px}.ph .vl:last-child{padding-bottom:2px}.ph .vl b{font-weight:600}.ph .vl em{font-style:normal;color:#c9c9d0;font-size:14px;text-align:right}.ph .br{grid-column:1/-1;height:7px;border-radius:4px;background:#3a3a3c;overflow:hidden}.ph .br u{display:block;height:100%;border-radius:4px;background:var(--c,#f0c419)}
.ph .st{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.ph .st s{display:block;height:7px;border-radius:4px;background:#3a3a3c;overflow:hidden}.ph .st s u{display:block;height:100%;background:#5ab0ff}.ph .cd canvas.pp{display:block;width:100%;border-radius:8px;margin-bottom:6px}.ph .cd .li{padding:7px 0;border-top:.5px solid #38383a}.ph .cd .li:first-child{border-top:0;padding-top:0}.ph .cd .li:last-child{padding-bottom:0}`;
const COL = { health: '#ff6b5e', mood: '#f0c419', smarts: '#5ab0ff', looks: '#d58be0' };
const val = k => { const v = k === 'looks' ? chic() : self.val(k); return `<div class="vl"><b>${VALUES[k][1]} ${VALUES[k][0]}</b><em>${esc(word(k, v))}</em><div class="br" role="img" aria-label="${v} of 100"><u style="width:${Math.max(3, v)}%;--c:${COL[k]}"></u></div></div>`; };
const skill = k => { const l = self.skill(k), p = self.part(k); return `<div class="vl"><b>${SKILLS[k].icon} ${SKILLS[k].n}</b><em>${l ? `step ${l} of 5` : 'beginner'}</em><div class="st" role="img" aria-label="step ${l} of 5">${STEPS.slice(1).map((_, i) => `<s><u style="width:${i < l ? 100 : i === l ? Math.round(p * 100) : 0}%"></u></s>`).join('')}</div><small style="grid-column:1/-1">${esc(l ? SKILLS[k].up[l - 1] : SKILLS[k].how)}</small></div>`; };
export function page(el) {
  const a = screens(el, {
    home: () => {
      const p = PAST[self.past], L = self.all(), P = papers(), here = memory.place; return `<div class="cd me"><i></i><span><b>${esc(self.name || 'You')}</b>${self.made ? `${self.age} · ${esc(p?.n || 'No background')}` : 'Not chosen yet'}<br><small>${esc(wearing().look.n)}</small></span></div>
        ${self.made ? '' : '<div class="cd">You have not chosen yet who you are: your background, your youth and your age.</div>'}${btn('make', '', self.made ? 'Change name and looks' : 'Make your character', self.made ? 'q' : '')}
        <h4>How you are</h4><div class="cd">${Object.keys(VALUES).map(val).join('')}</div><h4>What you can do</h4><div class="cd">${Object.keys(SKILLS).map(skill).join('')}</div>
        <h4>What they know you for</h4><div class="cd">${L.length ? L.slice(0, 8).map(q => `<div class="li"><b>${esc(q.d)}</b><br><small>${esc(KNOWN[q.role].n)} · ${esc(standing(memory.name(q.d)).toLowerCase())}</small></div>`).join('') : `Nothing yet. Do the same thing five times in one district.<br><small>${esc(here)}: ${esc(standing(memory.name(here)).toLowerCase())}</small>`}</div>
        ${P.length ? `<h4>Papers</h4><div>${P.map(q => `<button class="rw" data-do="go" data-to="paper" data-x="${q.id}"><span class="av">🪪</span><span><b>${esc(q.name)}</b><small>${esc(q.sub())}</small></span></button>`).join('')}</div>` : ''}
        ${self.made && Object.keys(self.kid).length ? btn('go2', 'past', 'Before Berlin', 'q') : ''}${btn('moves', '', 'Gestures', 'q')}`; },
    paper: (_, id) => { const p = papers().find(q => q.id === id); return `${back('Me')}<h3>${esc(p?.name || '')}</h3><div class="cd"><canvas class="pp" width="460" height="290"></canvas><small>${esc(p?.sub() || '')}</small></div><p><small>In the wheel under Papers you can hold it in your hand.</small></p>`; },
    past: () => `${back('Me')}<h3>Before Berlin</h3><div class="cd">${KID.map(k => { const q = k.a[self.kid[k.id]]; return q ? `<div class="li"><small>${esc(k.q)}</small><br>${esc(q[0])}</div>` : ''; }).join('')}</div><p><small>That is how it was. What you tell people is another matter.</small></p>`,
  });
  a.css = CSS; a.after = (n, x) => { if (n === 'paper') { const c = el.querySelector('canvas'), p = papers().find(q => q.id === x); if (c && p) p.draw(c.getContext('2d'), 460, 290); } if (n === 'home') { const i = el.querySelector('.me i'), put = k => { const c = portrait(); if (!i.isConnected) return; if (c) { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); i.replaceWith(q); } else if (k < 12) setTimeout(() => put(k + 1), 400); }; setTimeout(() => put(0), 60); } };
  a.on = { go2: (q, x) => a.go(x), make: () => { document.querySelector('#phoneCloseV2')?.click(); setTimeout(() => globalThis.BerlinStory?.me?.edit(), 350); }, moves: () => { const m = document.querySelector('#phoneCloseV2'); m?.click(); setTimeout(() => globalThis.BerlinWheel?.moves(), 350); } }; a.draw();
}
