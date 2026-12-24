// Berlin Life — LoadingScreen (23 Dec 2026): the start card while the game loads. You choose a save, the card says what is being loaded and how far it is,
// and only when you really stand somewhere (src/systems/SpawnPoint.js) does the button work. Nobody sees another station first.
const $ = id => document.getElementById(id), KEY = 'berlin-loaded-once';
const first = (() => { try { return !localStorage.getItem(KEY); } catch { return true; } })();
const CSS = `#boot{z-index:99990!important}#boot .ld{margin:2px 0 14px;text-align:left}#boot .ld i{display:block;height:8px;border-radius:4px;background:#0002;overflow:hidden}#boot .ld i::before{content:'';display:block;height:100%;width:var(--p,2%);background:#f0c419;box-shadow:inset 0 0 0 1px #0002;border-radius:4px;transition:width .5s ease-out}
#boot .ld b{display:flex;justify-content:space-between;gap:12px;margin-top:7px;font-size:14px;font-weight:700;color:#17191c;font-variant-numeric:tabular-nums}#boot .ld span{display:block;margin-top:4px;font-size:13px;line-height:1.35;color:#4a4f56}#boot .ld span:empty{display:none}#boot.wait #startButton{display:none}@media (prefers-reduced-motion:reduce){#boot .ld i::before{transition:none}}`;
let box = null, p = 2, slow = null;
function make() {
  if (box) return box; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); box = document.createElement('div'); box.className = 'ld'; box.setAttribute('role', 'status'); box.innerHTML = '<i></i><b><em style="font-style:normal"></em><u style="text-decoration:none"></u></b><span></span>'; $('startButton').before(box); $('boot').classList.add('wait');
  note(first ? 'First start on this device: everything is loaded once. On a slow connection that takes a few minutes. Keep the game open; next time it is much faster.' : ''); slow = setTimeout(() => note('Still loading. Keep the game open, it starts as soon as everything is there.'), first ? 90000 : 30000); return box;
}
const note = t => { make().querySelector('span').textContent = t; };
export const Loading = {
  first, busy: true,   // busy: nobody plays yet (Game.draw)
  /** Progress in per cent (never backwards) and what is being loaded. */
  set(n, text) { const b = make(); p = Math.max(p, Math.min(100, n)); b.style.setProperty('--p', p + '%'); b.querySelector('u').textContent = Math.round(p) + '%'; if (text) b.querySelector('em').textContent = text; },
  note,
  /** Everything is there: resolves when the player presses Start. */
  ready(where, text = '') {
    this.set(100, where); this.busy = false; note(text); clearTimeout(slow); try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ } const go = $('startButton'); $('boot').classList.remove('wait'); go.disabled = false; go.textContent = 'Start'; go.dataset.coreReady = 'true';
    return new Promise(ok => go.addEventListener('click', () => { $('boot').classList.add('hidden'); ok(); }, { once: true }));
  },
};
