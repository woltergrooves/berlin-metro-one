// Berlin Life — HudSkin (22 Dec 2026): the look of everything that floats over the 3D view.
//
// The screen borrows from the station itself: top left the enamel station sign (line, name, clock, wallet), top right the
// amber departure board, below them the yellow discovery tag. Nothing is shown twice: the old wallet pill, the second
// station chip and the audio credits are gone (credits: start screen). Hints are plain text and fade once you have read them.
// Contents and behaviour stay with their owners (CleanHudV1, LineRuntime, Phase34CoreV1, Walk3D); this file only dresses them.
import { Tick } from '../state/Tick.js';

const CSS = `
:root{--sign:#f6f4ec;--ink:#17191c;--bvg:#f0c419;--amber:#ffb02e;--hudfont:"Helvetica Neue",Helvetica,Arial,system-ui,sans-serif}
.topbar-left,#audioCreditsMini,#p34-eco,.p34-eco,#p34-dis,.p34-dis{display:none!important}
#cleanHudV1{width:min(352px,calc(100vw - 24px))!important;font-family:var(--hudfont)!important;color:var(--ink)!important}
#hudShellV1{background:linear-gradient(180deg,#fbfaf5,#ece9de)!important;border:0!important;border-radius:5px!important;padding:0!important;overflow:hidden;backdrop-filter:none!important;box-shadow:0 0 0 1px #0003,0 3px 14px #0007,inset 0 0 0 2px #fff9,inset 0 -1px 0 3px #0000000d!important}
#hudShellV1>div:first-child{padding:8px 10px 7px;gap:9px!important}
#hudModeV1{font-size:17px!important;line-height:1;padding:6px 7px!important;border-radius:3px!important;letter-spacing:-.02em}
#hudStationV1{font-size:19px!important;letter-spacing:-.015em;font-weight:700!important}
#hudClockV1{font:700 15px/1 var(--hudfont)!important;font-variant-numeric:tabular-nums;color:#3b3f45;flex:none;text-align:right}
#hudClockV1::before{content:attr(data-day);display:block;font-size:11px;line-height:1.15;color:#6a6e74}
#hudShellV1>div:nth-child(2){margin:0!important;padding:5px 10px 6px;background:#1c2026;color:#e9e7df!important;font-size:12.5px!important;font-weight:600;gap:13px!important;font-variant-numeric:tabular-nums;cursor:pointer}
#hudMoneyV1{color:var(--bvg);font-weight:800}
#hudContextV1{margin-left:auto;color:#aeb4bb;font-weight:500}
#cleanHudV1 #hudBagV1{background:none!important;padding:2px 0 2px 4px!important;font-size:17px;min-width:30px;min-height:30px;cursor:pointer}
#hudJobV1{margin:0!important;border:0!important;padding:6px 10px!important;background:var(--bvg);color:var(--ink);font-size:12.5px!important;font-weight:700}
#hudJobV1 b{color:var(--ink)!important}
#trainStatus{opacity:0!important;pointer-events:none!important}
#dfiV1{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:11840;background:#0b0c0c;border-radius:4px;padding:7px 11px 7px;min-width:206px;max-width:min(330px,42vw);box-shadow:0 0 0 1px #2c2f31,0 0 0 3px #16181a,0 4px 14px #0008;font:700 13px/1.42 ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:var(--amber);text-shadow:0 0 6px #ff9d1c66;pointer-events:none}
#dfiV1:empty{display:none}#dfiV1 div{display:flex;gap:14px;justify-content:space-between;white-space:nowrap}#dfiV1 span{white-space:normal;overflow-wrap:break-word;min-width:0}#dfiV1 span+span{flex:none;white-space:nowrap}
#p34-dis,.p34-dis{top:calc(max(10px,env(safe-area-inset-top)) + 106px)!important;right:max(12px,env(safe-area-inset-right))!important;border-radius:3px!important;background:var(--bvg)!important;color:var(--ink)!important;border:0!important;font:800 12px var(--hudfont)!important;letter-spacing:0!important;box-shadow:0 2px 9px #0006!important;min-height:34px!important;padding:0 11px!important}
#hint{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;font:600 15px/1.35 var(--hudfont)!important;color:#fff!important;text-shadow:0 1px 2px #000,0 0 14px #000c,0 0 3px #000;transition:opacity .9s;text-wrap:balance}
#hint.read{opacity:0!important}
.look-label{animation:hudgone 1s 9s forwards}@keyframes hudgone{to{opacity:0;visibility:hidden}}
#god3{opacity:.62;border-radius:3px!important;padding:6px 9px!important;font-size:11px!important}
#walk3dBar{width:max-content;max-width:calc(100vw - 16px);background:none!important;padding:0!important;gap:7px!important}#walk3dBar .t{display:none}
#routeProgress{top:calc(max(10px,env(safe-area-inset-top)) + 80px)!important;border-radius:4px!important}
#walk3dBar button{white-space:nowrap;background:var(--sign)!important;color:var(--ink)!important;border-radius:4px!important;min-height:42px;padding:0 13px!important;font:700 14px var(--hudfont)!important;box-shadow:0 0 0 1px #0003,0 3px 10px #0006}
#walk3dBar button.u::first-letter{color:#1b4b9a}#walk3dBar button.u{max-width:min(290px,66vw);white-space:normal;line-height:1.15;text-wrap:balance}#walk3dBar button.u{box-shadow:inset 0 -4px 0 #1b4b9a,0 3px 10px #0006}
#walk3dGo{width:max-content;max-width:min(88vw,460px);text-wrap:balance;border-radius:4px!important;font-family:var(--hudfont)!important}
#walk3dChoice .box{border-radius:6px!important;background:linear-gradient(180deg,#fbfaf5,#ece9de)!important;color:var(--ink)!important}#walk3dChoice p{color:#555b62!important}#walk3dChoice button{border-radius:4px!important;font-family:var(--hudfont)!important}#walk3dChoice .a{background:#1b4b9a!important}#walk3dChoice .b{background:#22262b!important}#walk3dChoice .c{background:none!important;color:#555b62!important}
#blCredits{position:relative;z-index:3;margin:14px auto 0;max-width:520px;font:500 12px/1.5 var(--hudfont);color:#c9ced4;text-align:left}#blCredits summary{cursor:pointer;text-align:center;min-height:36px;line-height:36px;font-weight:700;color:#e9e7df}#blCredits div{max-height:32vh;overflow:auto;background:#0008;padding:10px 13px;border-radius:5px}#blCredits a{color:var(--bvg)}
@media (max-width:760px){#p34-dis{top:calc(max(8px,env(safe-area-inset-top)) + 84px)!important;right:8px!important}#cleanHudV1{width:auto!important;right:auto!important;max-width:calc(100vw - 16px);min-width:min(300px,calc(100vw - 16px))}#hudStationV1{font-size:17px!important}#dfiV1{top:calc(max(8px,env(safe-area-inset-top)) + 84px);left:8px;right:auto;max-width:calc(100vw - 150px);min-width:190px;font-size:12px}#hint{font-size:14px!important}}
@media (orientation:portrait) and (max-width:760px){#routeProgress{top:calc(max(8px,env(safe-area-inset-top)) + 186px)!important}#walk3dBar{bottom:calc(env(safe-area-inset-bottom,0px) + 184px)!important}#walk3dGo{bottom:calc(env(safe-area-inset-bottom,0px) + 240px)!important}}
@media (max-height:460px){#p34-dis{top:calc(max(8px,env(safe-area-inset-top)) + 88px)!important}#dfiV1{font-size:12px;padding:5px 9px}#hudStationV1{font-size:16px!important}}`;

const CREDITS = `Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL).<br>
People: MakeHuman community assets — base, skins, hair and clothes CC0 (Data Collection AB, J. Palmius, J. Hauquier, MargaretToigo, culturalibre, littleright, RehmanPolanski); clothes by Elvaerwyn, Mindfront, punkduck and janexx, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, resized and recoloured.<br>
Street and façade materials, sky and some objects: Poly Haven (CC0). Footsteps: OpenGameArt (CC0).<br>
City sounds: field recordings by Peter Cusack, Peter Stets and Thijs Geritz, Radio Aporee / Internet Archive (public domain); U8 platform by Peter Cusack, CC BY 3.0.<br>
Radio: live streams come straight from the stations themselves; Delay FM is satire of our own, with computer-made voices (Qwen3-TTS, Apache 2.0). Its songs, shortened: “Already There”, “Better Days” and “Same Boat” by <a href="https://www.joshwoodward.com/" target="_blank" rel="noopener">Josh Woodward</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>; “Get A Move On” by Jason Shaw, <a href="https://audionautix.com/" target="_blank" rel="noopener">audionautix.com</a>, <a href="https://creativecommons.org/licenses/by/3.0/us/" target="_blank" rel="noopener">CC BY 3.0 US</a>; the others by Loyalty Freak Music (CC0).<br>
Physics: Rapier by Dimforge, <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">Apache 2.0</a>.<br>
Timetable: VBB Verkehrsverbund Berlin-Brandenburg, open data (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), changed for the game. Lines, tracks and the network of ways: © OpenStreetMap contributors, ODbL.<br>
Terrain: DGM1, Geoportal Berlin, dl-de/zero-2-0.<br>
Old photos of Berlin (c. 1890–1900): Photochrom prints, Library of Congress, Prints and Photographs Division, no known restrictions.<br>
The city: Geoportal Berlin — 3D building model LoD2, road survey 2014, street lighting, street and park trees, building ages, ALKIS, aerial photo TrueDOP 2026 (<a href="https://www.govdata.de/dl-de/zero-2-0" target="_blank" rel="noopener">dl-de/zero-2-0</a>), simplified for the game.<br>
3D objects and vehicles, changed for the game (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, via Sketchfab): Daniel Zhabotinsky, Anserkon, DANZ | D3S DESIGN®, own.guest, Elasta Kristya, ditovirnantio, iStanley, metrosp, Raphael Escamilla, RED2000, Xlay3D, Ricardo Sanchez, Loïc, matejbiskup97, Mentalist, kreems, TheDrone, Art_bor, illustrationlogic, Uricaro97, Loïc Norgeot, The Latest Shit, Daniel Brück, ASA21, bez_glaza, stromboli-studio, Ngo.Phuoc.Truong, 3DDomino, LB_Models, Bob, ellieharrodine, Kidney_02.<br>
Sound: BVG Warnsignal — Geoprofi Lars, CC BY-SA 4.0 (<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:BVG_Warnsignal_U-Bahn.mp3">source</a>) · “Zurückbleiben bitte!” — Nicklas Meyer, CC BY-SA 2.0 DE (<a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:U-Bahn_Berlin_Zurueckbleiben_bitte.ogg">source</a>) · Berlin U-Bahn field recording — thiepardo, CC0 (<a target="_blank" rel="noopener" href="https://freesound.org/people/thiepardo/sounds/658659/">source</a>).<br>
Unofficial fan project; not affiliated with BVG or S-Bahn Berlin. The David figure is a tribute by outfit only; his face is invented.`;

const st = document.createElement('style'); st.id = 'hudSkin'; st.textContent = CSS; document.head.appendChild(st);
const boot = document.querySelector('#boot');
if (boot && !document.querySelector('#blCredits')) { const d = document.createElement('details'); d.id = 'blCredits'; d.innerHTML = `<summary>Credits</summary><div>${CREDITS}</div>`; (boot.querySelector('#startButton')?.parentElement || boot).appendChild(d); }

// A name always stands there completely: first a smaller letter on one line, then two lines (hyphens and spaces are where it may break).
function fit(el) {
  const top = matchMedia('(max-width:760px)').matches ? 17 : matchMedia('(max-height:460px)').matches ? 16 : 19, set = (k, v) => el.style.setProperty(k, v, 'important');
  set('line-height', '1.1'); set('overflow-wrap', 'normal'); set('white-space', 'nowrap'); for (const px of [top, 15.5]) { set('font-size', px + 'px'); if (el.scrollWidth <= el.clientWidth) return; }
  set('white-space', 'normal'); for (const px of [15, 13.5, 12.5, 11.5, 10.5]) { set('font-size', px + 'px'); if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= px * 2.2 + 3) return; } set('overflow-wrap', 'anywhere');
}
let fitted = '';
Tick.until('hud.fit', 300, () => {
  const el = document.querySelector('#hudStationV1'); if (!el) return false; const go = () => { const k = `${el.textContent}|${el.clientWidth}|${innerWidth}`; if (k === fitted) return; fit(el); fitted = `${el.textContent}|${el.clientWidth}|${innerWidth}`; };
  let text = null; new MutationObserver(() => { if (el.textContent !== text) { text = el.textContent; go(); } }).observe(el, { childList: true, characterData: true, subtree: true }); new ResizeObserver(go).observe(el); go(); return true;
}, 120000);

let dfi = null, last = '', hintText = '', hintAt = 0;
Tick.every('hud.skin', 400, () => {
  const src = document.querySelector('#trainStatus'), hud = document.querySelector('#cleanHudV1'); if (!hud) return;
  if (!dfi) {
    dfi = document.createElement('div'); dfi.id = 'dfiV1'; document.body.appendChild(dfi);
    hud.querySelector('#hudShellV1>div:nth-child(2)')?.addEventListener('click', () => document.querySelector('#p34-eco,.p34-eco')?.click());   // wallet strip → budget
  }
  const p = globalThis.__berlinMetroGame?.player, shut = globalThis.BerlinRealService?.closed(), text = shut ? `No more trains tonight · First ${shut.line} ${shut.time} · M trams/buses run all night` : (src?.textContent || '').trim();
  if (text !== last) {
    last = text; dfi.textContent = '';
    for (const part of text.split(' · ').filter(Boolean).slice(0, 4)) { const m = part.match(/^(.*?)\s+(now|—|\d+:\d\d)$/), row = document.createElement('div'), a = document.createElement('span'); a.textContent = m ? m[1] : part; row.appendChild(a); if (m) { const b = document.createElement('span'); b.textContent = m[2] === 'now' ? 'sofort' : m[2]; row.appendChild(b); } dfi.appendChild(row); }
  }
  const h = document.querySelector('#hint'); if (!h) return; const t = h.textContent;
  if (t !== hintText) { hintText = t; hintAt = performance.now(); h.classList.remove('read'); } else if (performance.now() - hintAt > 9000) h.classList.add('read');
});
