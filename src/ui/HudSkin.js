// Berlin Life — HudSkin (22 Dec 2026): the look of everything that floats over the 3D view.
//
// The screen borrows from the station itself: top left the enamel station sign (line, name, clock, wallet), top right the
// amber departure board, below them the yellow discovery tag. Nothing is shown twice: the old wallet pill, the second
// station chip and the audio credits are gone (credits: start screen). Hints are plain text and fade once you have read them.
// Contents and behaviour stay with their owners (HudSign, metro/Display, Discover, Walk3D); this file only dresses them.
import { Tick } from '../state/Tick.js';

const CSS = `
body::after{content:'';position:fixed;inset:0;z-index:9000;pointer-events:none;background:radial-gradient(circle at 50% 45%,transparent 52%,rgba(0,0,0,.14))}
:root{--sign:#f6f4ec;--ink:#17191c;--bvg:#f0c419;--amber:#ffb02e;--hudfont:"Helvetica Neue",Helvetica,Arial,system-ui,sans-serif}
.topbar-left,#audioCreditsMini{display:none!important}
#cleanHudV1{position:fixed;left:max(12px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));z-index:11850;display:flex;flex-direction:column;align-items:flex-start;gap:5px;font-family:var(--hudfont);color:var(--ink);--name:min(300px,30vw)}#cleanHudV1 [hidden]{display:none!important}
#cleanHudV1 .sign{display:flex;align-items:center;gap:9px;min-height:38px;box-sizing:border-box;padding:4px 13px 4px 5px;border-radius:5px;background:linear-gradient(180deg,#fcfbf7,#ebe8dc);box-shadow:0 0 0 1px #0003,0 3px 14px #0007,inset 0 0 0 1.5px #fffc}
#cleanHudV1.street .sign{padding:4px 14px;box-shadow:0 0 0 1px #0003,0 3px 14px #0007,inset 0 0 0 2px #fcfbf7,inset 0 0 0 3.5px var(--ink)}
#hudModeV1{flex:none;font-size:17px;font-weight:800;line-height:1;padding:7px 7px 6px;border-radius:3px;letter-spacing:-.02em}
#hudStationV1{max-width:var(--name);font-size:19px;letter-spacing:-.015em;font-weight:700}
#cleanHudV1 .strip{display:flex;align-items:center;height:30px;padding:0 3px 0 10px;gap:12px;border-radius:5px;background:#14171be6;color:#f6f4ec;box-shadow:0 2px 9px #0006;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}#cleanHudV1 .strip span{display:flex;align-items:center;gap:4px}#cleanHudV1 .strip i{font-style:normal}#cleanHudV1 svg{width:17px;height:17px;display:block}#hudTicketV1 svg,#hudPfandV1 svg{opacity:.75}
#hudMoneyV1{color:var(--bvg);font-weight:800}
#hudBagV1{position:relative;display:grid;place-items:center;width:30px;height:30px;margin-left:-5px;padding:0;border:0;background:none;color:inherit;cursor:pointer}#hudBagV1::after{content:'';position:absolute;inset:-7px -8px -8px -4px}#hudBagV1:active{color:var(--bvg)}#hudBagV1:focus-visible{outline:2px solid var(--bvg);outline-offset:-3px;border-radius:4px}
#hudJobV1{display:flex;gap:12px;max-width:min(340px,calc(100vw - 24px));box-sizing:border-box;padding:6px 10px;border-radius:5px;background:var(--bvg);color:var(--ink);font-size:13px;font-weight:700;box-shadow:0 2px 9px #0006}#hudJobRouteV1{flex:1;min-width:0}#hudJobTimeV1{font-variant-numeric:tabular-nums}#hudJobV1.late #hudJobTimeV1{color:#a8201a}
html.bl-talk #dfiV1,html.bl-talk #routeProgress,html.bl-talk #routeHudV1:not(.warn){display:none!important}
#trainStatus{opacity:0!important;pointer-events:none!important}
#dfiV1{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:11840;background:#0b0c0c;border-radius:4px;padding:7px 11px 7px;min-width:206px;max-width:min(330px,42vw);box-shadow:0 0 0 1px #2c2f31,0 0 0 3px #16181a,0 4px 14px #0008;font:700 13px/1.42 ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:var(--amber);text-shadow:0 0 6px #ff9d1c66;pointer-events:none}
#dfiV1:empty{display:none}#dfiV1 div{display:flex;gap:14px;justify-content:space-between;white-space:nowrap}#dfiV1 span{white-space:normal;overflow-wrap:break-word;min-width:0}#dfiV1 span+span{flex:none;white-space:nowrap}
#hint{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;font:600 15px/1.35 var(--hudfont)!important;color:#fff!important;text-shadow:0 1px 2px #000,0 0 14px #000c,0 0 3px #000;transition:opacity .9s;text-wrap:balance}
#hint.read{opacity:0!important}
.look-label{animation:hudgone 1s 9s forwards}@keyframes hudgone{to{opacity:0;visibility:hidden}}
#god3{opacity:.4;border-radius:3px!important;padding:6px 9px!important;font-size:11px!important}
#walk3dBar{width:max-content;max-width:calc(100vw - 16px);background:none!important;padding:0!important;gap:7px!important}#walk3dBar .t{display:none}
#routeProgress{top:calc(max(10px,env(safe-area-inset-top)) + 80px)!important;border-radius:4px!important}
#walk3dBar button{white-space:nowrap;background:var(--sign)!important;color:var(--ink)!important;border-radius:4px!important;min-height:42px;padding:0 13px!important;font:700 14px var(--hudfont)!important;box-shadow:0 0 0 1px #0003,0 3px 10px #0006}
#walk3dBar button.u::first-letter{color:#1b4b9a}#walk3dBar button.u{max-width:min(290px,66vw);white-space:normal;line-height:1.15;text-wrap:balance}#walk3dBar button.u{box-shadow:inset 0 -4px 0 #1b4b9a,0 3px 10px #0006}
#walk3dGo{width:max-content;max-width:min(88vw,460px);text-wrap:balance;border-radius:4px!important;font-family:var(--hudfont)!important}
#walk3dChoice .box{border-radius:6px!important;background:linear-gradient(180deg,#fbfaf5,#ece9de)!important;color:var(--ink)!important}#walk3dChoice p{color:#555b62!important}#walk3dChoice button{border-radius:4px!important;font-family:var(--hudfont)!important}#walk3dChoice .a{background:#1b4b9a!important}#walk3dChoice .b{background:#22262b!important}#walk3dChoice .c{background:none!important;color:#555b62!important}
#cityMini{box-shadow:0 0 0 2.5px #14171b,0 0 0 4px #f6f4ec,0 5px 16px #0008!important}#cityMini b{bottom:-10px!important;background:#14171bf0!important;border-radius:4px!important;font-family:var(--hudfont)!important;padding:4px 8px!important}
#walk3dGo{box-shadow:0 0 0 1px #0003,0 4px 14px #0007,inset 0 -3px 0 #0000001f!important;min-height:44px!important;padding:9px 18px 11px!important;letter-spacing:-.005em}#interactionButton{border-radius:4px;background:var(--bvg);color:var(--ink);font:800 15px var(--hudfont);letter-spacing:0;box-shadow:0 0 0 1px #0003,0 4px 14px #0007,inset 0 -3px 0 #0000001f}
.blRound{background:#14171bcc!important;box-shadow:inset 0 0 0 1.5px #f6f4ec59,0 3px 12px #0007!important;color:#f6f4ec!important}.blRound:active,.blRound.on{background:var(--bvg)!important;color:var(--ink)!important}#blWheelBtn.full{box-shadow:inset 0 0 0 2.5px var(--bvg),0 3px 12px #0007!important}
#toast{border-radius:5px;border:0;background:#14171bee;color:#f6f4ec;font:700 14px var(--hudfont);backdrop-filter:none;box-shadow:inset 0 2px 0 var(--bvg),0 4px 16px #0007;width:max-content;max-width:min(420px,84vw);text-align:center;text-wrap:balance}
#routeHudV1{border:0!important;border-radius:5px!important;background:#14171bee!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:0 3px 14px #0007;font-family:var(--hudfont)!important}#routeHudV1.warn{box-shadow:inset 0 2px 0 #ff9f0a,0 3px 14px #0007}#routeHudV1.done{box-shadow:inset 0 2px 0 #38b26a,0 3px 14px #0007}#cityPlay,#lostPill{border-radius:5px!important;background:#14171bee!important;font-family:var(--hudfont)!important}
.stick-base{border:0;background:#14171b40;box-shadow:inset 0 0 0 1.5px #f6f4ec40;backdrop-filter:none}.stick-knob{border:0;background:#f6f4ec59;box-shadow:0 2px 8px #0005}
.rotate-hint{top:calc(max(8px,env(safe-area-inset-top)) + 214px)!important;border-radius:5px!important;background:#14171bd9!important;font:600 12px var(--hudfont)!important;width:max-content;max-width:86vw}
@media (max-width:760px){#cleanHudV1{left:8px;top:max(8px,env(safe-area-inset-top));--name:calc(100vw - 110px)}#dfiV1{top:calc(max(8px,env(safe-area-inset-top)) + 84px);left:8px;right:auto;max-width:calc(100vw - 150px);min-width:190px;font-size:12px}#hint{font-size:14px!important}}
@media (orientation:portrait) and (max-width:760px){#routeProgress{top:calc(max(8px,env(safe-area-inset-top)) + 186px)!important}#walk3dBar{bottom:calc(env(safe-area-inset-bottom,0px) + 184px)!important}#walk3dGo{bottom:calc(env(safe-area-inset-bottom,0px) + 240px)!important}}
@media (max-height:460px){#dfiV1{font-size:12px;padding:5px 9px}}`;

const st = document.createElement('style'); st.id = 'hudSkin'; st.textContent = CSS; document.head.appendChild(st);
