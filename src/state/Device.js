// Berlin Life — Device (29 Dec 2026): how much this device can carry. An iPhone lets a web page have far less memory than an iPad; a page that takes too much is closed by Safari and starts again at the title.
//   device.phone   the short side of the screen is that of a telephone
//   device.lean    0 as drawn for the iPad · 1 a phone: smaller sheets for walls and stations, one worker · 2 after a crash: no sharp façades, a shorter view, 1.5 points · 3 after another one: as Low
//   device.play()  you are in the game now. If the page is gone the next time without having said goodbye, it crashed: one step leaner from then on (`crashed` = true once)
//   device.reset() somebody chose another picture in the settings: try again from the beginning
// Stored: 'berlin-lean' (steps added), 'berlin-running' (there while the game is on the screen).
const G = globalThis, LEAN = 'berlin-lean', RUN = 'berlin-running', get = k => { try { return G.localStorage?.getItem(k); } catch { return null; } }, put = (k, v) => { try { if (v === null) G.localStorage?.removeItem(k); else G.localStorage?.setItem(k, v); } catch { /* private mode */ } };
const touch = !!G.matchMedia?.('(pointer: coarse)').matches || /iPhone|iPod/i.test(G.navigator?.userAgent || ''), phone = touch && Math.min(G.screen?.width || 1e4, G.screen?.height || 1e4) < 600, base = phone ? 1 : 0;
let steps = Math.max(0, Math.min(3 - base, +get(LEAN) || 0)), on = false; const crashed = get(RUN) === '1'; if (crashed) { steps = Math.min(3 - base, steps + 1); put(LEAN, String(steps)); put(RUN, null); }
const lean = base + steps, mark = () => put(RUN, on && G.document.visibilityState === 'visible' ? '1' : null);
export const device = {
  phone, lean, crashed,
  play() { if (on || !G.document) return; on = true; mark(); G.document.addEventListener('visibilitychange', mark); G.addEventListener('pagehide', () => { on = false; put(RUN, null); }); G.addEventListener('pageshow', e => { if (e.persisted) { on = true; mark(); } }); },
  reset() { put(LEAN, null); },
  status: () => ({ phone, lean, steps, crashed, on }),
};
(G.BerlinDev ??= {}).Device = device;
