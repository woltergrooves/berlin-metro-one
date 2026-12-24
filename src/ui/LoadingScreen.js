// Berlin Life — LoadingScreen (23 Dec 2026; in the title screen since 24 Dec): after your choice the line of the main menu becomes the line you ride along. The train is how far it is, the end of the line is
// the place where you start, and only when you really stand there (src/systems/SpawnPoint.js) does the button Start come. Nobody sees another station first. Looks: styles.css (.tl-ride).
// The city only asks it whether somebody plays yet (busy), so it may not need the page when it is imported: TitleScreen.js tells it the goal and how to leave.
const KEY = 'berlin-loaded-once', STOPS = [12, 24, 34, 44, 56, 78, 100], $ = q => document.querySelector('#boot .tl-ride ' + q);
const first = (() => { try { return !localStorage.getItem(KEY); } catch { return true; } })();
let on = false, p = 0, slow = null;
function begin() {
  if (on) return; on = true; $('.to').textContent = Loading.goal; $('.tl-track i').insertAdjacentHTML('afterend', STOPS.map(n => `<s style="left:${n}%"></s>`).join(''));
  note(first ? 'The first start on this device can take a few minutes. After that it is much faster.' : ''); slow = setTimeout(() => note('Still loading. Keep the game open.'), first ? 90000 : 30000);
}
const note = t => { begin(); $('.note').textContent = t; };
export const Loading = {
  first, busy: true,   // busy: nobody plays yet (Game.draw)
  goal: '', leave() {},   // both from TitleScreen.js
  /** Progress in per cent (never backwards) and what is being loaded. */
  set(n, text) { begin(); p = Math.max(p, Math.min(100, n)); document.getElementById('boot').style.setProperty('--p', p); $('u').textContent = Math.round(p) + '%'; if (text) $('.what').textContent = text; document.querySelectorAll('#boot .tl-track s').forEach((s, i) => s.classList.toggle('on', p >= STOPS[i])); },
  note,
  /** Everything is there: resolves when the player presses Start. */
  ready(where, text = '') {
    this.set(100, 'You are there'); this.busy = false; $('.to').textContent = where; note(text); clearTimeout(slow); try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ } const go = $('#startButton'); go.disabled = false; go.dataset.coreReady = 'true'; if (matchMedia('(hover: hover)').matches) go.focus();
    return new Promise(ok => go.addEventListener('click', () => { Loading.leave(); ok(); }, { once: true }));
  },
};
