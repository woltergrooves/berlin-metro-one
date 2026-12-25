// Berlin Life — telefoon als echte smartphone (8 nov 2026). Enige eigenaar van het UITERLIJK van de telefoon.
// Phone.js blijft eigenaar van de inhoud (tabs Home/Jobs/Netz/Chats/Plekken), CityPhone.js van de tab "Stad".
// Since 24 Dec 2026 the telephone itself is a real thing in your hand: phone/Phone3D.js (models, light, movement); here only what is on the glass.
// Deze laag: scherm met Dynamic Island, statusbalk, beginscherm met widgets en app-iconen, app-kopregel met
// terugknop en een home-balk. De oude tabbalk (#phoneNavV2) blijft bestaan maar is verborgen: een app-icoon klikt de
// bijbehorende tabknop aan, zodat alle bestaande logica (ook CityPhone) ongewijzigd werkt.
import { install as notes } from '../phone/Notes.js';
import { Tick } from '../state/Tick.js';
import { page as chats } from '../phone/ChatPage.js';
import { page as web } from '../phone/WebPage.js';
import { page as dial } from '../phone/DialPage.js';
import { page as cars } from '../phone/CarsPage.js';
import { page as homes } from '../phone/HomesPage.js';
import { page as kutsche } from '../phone/KutschePage.js';
import { install as inHand } from '../phone/Phone3D.js';
import { page as bets } from '../phone/BetPage.js';
import { page as me } from '../phone/MePage.js';
import { page as discover } from '../phone/DiscoverPage.js';
import { clock } from '../state/Clock.js';
import { money } from '../state/Money.js';

const APPS = [
  { tab: 'me', name: 'Me', icon: '🪪', bg: 'linear-gradient(160deg,#f3cdd2,#b98a9c)', page: me },
  { tab: 'home', name: 'Home', icon: '🏠', bg: 'linear-gradient(160deg,#ffb347,#ff7a2f)' },
  { tab: 'jobs', name: 'Jobs', icon: '📦', bg: 'linear-gradient(160deg,#ffd75e,#e9a400)' },
  { tab: 'map', name: 'BVG', icon: '🚇', bg: 'linear-gradient(160deg,#f5d000,#e3b700)', text: '#1a1a1a' },
  { tab: 'schnack', name: 'Schnack', icon: '💬', bg: 'linear-gradient(160deg,#5ef08a,#21b85a)', badge: true, page: (el, x) => chats(el, 'schnack', x) },
  { tab: 'dial', name: 'Phone', icon: '📞', bg: 'linear-gradient(160deg,#4fd07a,#148a3f)', page: dial },
  { tab: 'web', name: 'Internet', icon: '🌐', bg: 'linear-gradient(160deg,#5ab0ff,#1c5fd0)', page: web },
  { tab: 'kutsche', name: 'Kutsche', icon: '🚖', bg: 'linear-gradient(160deg,#f2dfae,#c9a24b)', page: kutsche },
  { tab: 'homes', name: 'My homes', icon: '🔑', bg: 'linear-gradient(160deg,#e0b98a,#8a4f2a)', page: homes },
  { tab: 'cars', name: 'My cars', icon: '🚗', bg: 'linear-gradient(160deg,#8fb7c9,#2f5a70)', page: cars },
  { tab: 'bets', name: 'Wettbude', icon: '🎟️', bg: 'linear-gradient(160deg,#2f9a5f,#0f3324)', page: bets },
  { tab: 'taube', name: 'Taube', icon: '🕊️', bg: 'linear-gradient(160deg,#7cc4f4,#2b6cb0)', page: (el, x) => chats(el, 'taube', x) },
  { tab: 'places', name: 'Places', icon: '📍', bg: 'linear-gradient(160deg,#ff6b6b,#d63031)' },
  { tab: 'city', name: 'City', icon: '🌙', bg: 'linear-gradient(160deg,#6c7cff,#3a3fbf)', city: true },
  { tab: 'radio', name: 'Radio', icon: '📻', bg: 'linear-gradient(160deg,#ff8a5c,#d1335b)', page: el => globalThis.BerlinRadio?.page(el) },
  { tab: 'money', name: 'Money', icon: '💳', bg: 'linear-gradient(160deg,#3ecf8e,#0b8f5b)', page: el => money.page?.(el) },
  { tab: 'market', name: 'Depot', icon: '📈', bg: 'linear-gradient(160deg,#3c4454,#10141c)', page: el => globalThis.BerlinMarket?.page?.(el) },
  { tab: 'discover', name: 'Discover', icon: '🔎', bg: 'linear-gradient(160deg,#c58bff,#7a35d6)', page: discover },
  { tab: 'bag', name: 'Bag', icon: '🎒', bg: 'linear-gradient(160deg,#9aa4b2,#4c5563)', open: () => globalThis.BerlinStreet?.bag?.() },
];
const DOCK = ['dial', 'schnack', 'web'];   // dock onderin; de rest staat op het beginscherm

const CSS = `
#phoneModalV2{background:none!important;padding:0!important}#phoneModalV2>.bl-beside{position:absolute;inset:0;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#phoneModalV2>.bl-beside:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at center,#0000 35%,#0005 100%);transition:opacity .35s}html.bl-stroll #phoneModalV2>.bl-beside:before{opacity:0}
#phoneModalV2>.bl-device{position:absolute;left:0;top:0;transform-origin:0 0;box-sizing:border-box;padding:0;background:none!important;border:0!important;border-radius:var(--round)!important;box-shadow:none!important;overflow:visible!important;display:block!important;opacity:0;font-family:-apple-system,"SF Pro Text",system-ui,Arial,sans-serif}
#phoneModalV2>.bl-device.lit{opacity:1;transition:opacity .16s}
#phoneModalV2 .short .bl-screen,#phoneModalV2 .short .bl-shine{border-bottom-left-radius:0;border-bottom-right-radius:0}
#phoneModalV2 .short .bl-app{padding-top:36px}#phoneModalV2 .short .bl-head{padding:0 10px}#phoneModalV2 .short .bl-title{font-size:21px!important;padding-bottom:5px!important}
#phoneModalV2 .short .bl-home{padding-top:44px;overflow:auto}#phoneModalV2 .short .bl-widgets{gap:8px;margin-bottom:10px}#phoneModalV2 .short .bl-w{min-height:0;padding:7px 10px;border-radius:14px}#phoneModalV2 .short .bl-w .big{font-size:24px}#phoneModalV2 .short .bl-w .mid{font-size:16px;margin:0}
#phoneModalV2 .short .bl-grid{grid-template-columns:repeat(5,1fr);gap:9px 2px}#phoneModalV2 .short .bl-ic{font-size:10px;gap:3px}#phoneModalV2 .short .bl-ic span.i{width:40px;font-size:21px}#phoneModalV2 .short .bl-dock,#phoneModalV2 .short .bl-dots{display:none}
#phoneModalV2 .bl-shine{position:absolute;inset:0;border-radius:var(--round);z-index:50;pointer-events:none;background:linear-gradient(112deg,#fff0 calc(var(--shine) - 26%),#ffffff12 calc(var(--shine) - 6%),#ffffff0a calc(var(--shine) + 6%),#fff0 calc(var(--shine) + 7%));box-shadow:inset 0 0 0 .5px #ffffff1c}
html.bl-phone #cityMini,html.bl-phone #dfiV1,html.bl-phone #phoneBtnV2,html.bl-phone #walk3dBar,html.bl-phone #walk3dGo,html.bl-phone .blRound,html.bl-phone #blWheel,html.bl-phone #interactionButton,html.bl-phone:not(.bl-stick) #stickBase,html.bl-phone #hint,html.bl-phone #placeTitle,html.bl-phone #carRadio,html.bl-phone #god3,html.bl-phone .look-label{visibility:hidden!important}
#phoneModalV2 .bl-screen{position:relative;width:100%;height:100%;border-radius:var(--round);overflow:hidden;background:#000;display:flex;flex-direction:column;color:#fff}
#phoneModalV2 .bl-island{position:absolute;top:clamp(7px,1.2dvh,11px);left:50%;transform:translateX(-50%);width:31%;height:clamp(22px,3.6dvh,31px);background:#000;border-radius:20px;z-index:30;box-shadow:0 0 0 1px #0002}
#phoneModalV2 .bl-island:after{content:'';position:absolute;right:16%;top:50%;width:9px;height:9px;margin-top:-4.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#2b3a55,#0a0d14 60%)}
#phoneModalV2 .bl-status{position:absolute;top:0;left:0;right:0;height:clamp(40px,6.2dvh,52px);display:flex;align-items:center;justify-content:space-between;padding:0 7% 0 9%;z-index:25;font:600 clamp(13px,1.9dvh,16px) -apple-system,system-ui,Arial;letter-spacing:-.01em;pointer-events:none}
#phoneModalV2 .bl-status .r{display:flex;align-items:center;gap:5px}
#phoneModalV2 .bl-status svg{height:.78em;fill:currentColor}
#phoneModalV2 .bl-batt{display:inline-flex;align-items:center;gap:1px}
#phoneModalV2 .bl-batt i{display:block;width:1.55em;height:.78em;border:1.5px solid #fffa;border-radius:3.5px;padding:1px;box-sizing:border-box}
#phoneModalV2 .bl-batt i b{display:block;height:100%;border-radius:1.5px;background:#fff}
#phoneModalV2 .bl-batt:after{content:'';width:1.5px;height:.32em;border-radius:0 1px 1px 0;background:#fff8}
#phoneModalV2 .bl-app{position:absolute;inset:0;display:flex;flex-direction:column;background:#000;color:#fff;padding-top:clamp(40px,6.2dvh,52px)}
#phoneModalV2 .bl-app .bl-status{color:#fff}
#phoneModalV2 .bl-head{display:flex;align-items:center;gap:6px;padding:4px 10px 8px;flex:none}
#phoneModalV2 .bl-head button{border:0;background:none;color:#0a84ff;font:500 16px -apple-system,system-ui,Arial;padding:6px 4px;min-height:36px}
#phoneModalV2 .bl-head b{font:700 22px -apple-system,system-ui,Arial;letter-spacing:-.02em;margin-left:4px}
#phoneModalV2 #phoneBodyV2,#phoneModalV2 #phoneCityV3{flex:1;overflow:auto;padding:4px 12px 26px!important;-webkit-overflow-scrolling:touch;color:#fff}
#phoneModalV2 #phoneBodyV2 section,#phoneModalV2 #phoneCityV3 section{background:#1c1c1e!important;border:0!important;border-radius:16px!important;color:#fff}
#phoneModalV2 #phoneBodyV2 section>b,#phoneModalV2 #phoneCityV3 section>b{font:650 15px -apple-system,system-ui,Arial}
#phoneModalV2 #phoneBodyV2 button,#phoneModalV2 #phoneCityV3 button{border-radius:12px!important}
#phoneModalV2 .bl-oldhead,#phoneModalV2 #phoneNavV2{display:none!important}
#phoneModalV2 .bl-homebar{position:absolute;bottom:clamp(6px,1dvh,9px);left:50%;transform:translateX(-50%);width:36%;height:5px;border-radius:3px;background:#fff;z-index:40;opacity:.9}
#phoneModalV2 .bl-homehit{position:absolute;bottom:0;left:25%;right:25%;height:26px;z-index:41;border:0;background:transparent;cursor:pointer}
#phoneModalV2 .bl-home{position:absolute;inset:0;display:flex;flex-direction:column;padding:clamp(48px,7.4dvh,62px) 6% 0;
  background:linear-gradient(185deg,#1b2a4a 0%,#3a3f78 38%,#b0607a 72%,#f3a66a 100%)}
#phoneModalV2 .bl-home:before{content:'';position:absolute;left:0;right:0;bottom:0;height:46%;pointer-events:none;opacity:.55;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='none'%3E%3Cg fill='%23161a33'%3E%3Crect x='186' y='40' width='6' height='130'/%3E%3Ccircle cx='189' cy='118' r='15'/%3E%3Crect x='182' y='132' width='14' height='60'/%3E%3Cpath d='M0 300V215h22v-18h26v30h18v-44h30v40h16v-22h34v30h26v-60h20v40h18v-26h36v38h20v-50h26v30h20v-16h30v32h18v-24h40V300z'/%3E%3C/g%3E%3C/svg%3E") bottom/100% 100% no-repeat}
#phoneModalV2 .bl-widgets{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;position:relative;z-index:1}
#phoneModalV2 .bl-w{border-radius:20px;padding:11px 12px;background:#ffffff26;box-shadow:inset 0 0 0 .5px #ffffff30;min-height:clamp(78px,12dvh,104px);box-sizing:border-box}
#phoneModalV2 .bl-w small{display:block;font:600 11px -apple-system,system-ui;opacity:.8;text-transform:uppercase;letter-spacing:.04em}
#phoneModalV2 .bl-w .big{font:300 clamp(30px,5.4dvh,44px) -apple-system,system-ui;letter-spacing:-.03em;line-height:1.05}
#phoneModalV2 .bl-w .mid{font:650 clamp(17px,2.6dvh,21px) -apple-system,system-ui;margin-top:4px}
#phoneModalV2 .bl-w .sub{font:500 11px -apple-system,system-ui;opacity:.85;margin-top:3px;line-height:1.3}
#phoneModalV2 .bl-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,2.2dvh,20px) 6px;position:relative;z-index:1}
#phoneModalV2 .bl-ic{border:0;background:none;color:#fff;padding:0;display:flex;flex-direction:column;align-items:center;gap:5px;font:500 11px -apple-system,system-ui;text-shadow:0 1px 3px #0008;cursor:pointer;position:relative}
#phoneModalV2 .bl-ic span.i{width:clamp(48px,7.6dvh,62px);aspect-ratio:1;border-radius:24%;display:flex;align-items:center;justify-content:center;font-size:clamp(24px,3.9dvh,32px);box-shadow:0 3px 10px #0004,inset 0 0 0 .5px #ffffff40;text-shadow:none}
#phoneModalV2 .bl-ic:active span.i{transform:scale(.92);filter:brightness(.85)}
#phoneModalV2 .bl-ic em{position:absolute;top:-5px;right:calc(50% - clamp(30px,4.6dvh,37px));min-width:20px;height:20px;border-radius:10px;background:#ff3b30;color:#fff;font:600 12px -apple-system,system-ui;font-style:normal;display:flex;align-items:center;justify-content:center;padding:0 5px;box-sizing:border-box;text-shadow:none}
#phoneModalV2 .bl-dock{position:absolute;left:4%;right:4%;bottom:clamp(14px,2.4dvh,22px);padding:clamp(10px,1.6dvh,14px) 4%;border-radius:clamp(26px,4.2dvh,34px);background:#ffffff3a;display:grid;grid-template-columns:repeat(3,1fr);z-index:2}
#phoneModalV2 .bl-dock .bl-ic small{display:none}
#phoneModalV2 .bl-dots{display:flex;justify-content:center;gap:6px;margin-top:auto;margin-bottom:clamp(100px,15dvh,124px);position:relative;z-index:1}
#phoneModalV2 .bl-dots i{width:7px;height:7px;border-radius:50%;background:#fff5}#phoneModalV2 .bl-dots i:first-child{background:#fff}
#phoneBtnV2{border-radius:12px!important;width:40px!important;height:62px!important;background:linear-gradient(160deg,#2a2e35,#0d0f12)!important;border:2px solid #4a4f57!important;font-size:0!important;box-shadow:0 8px 24px #000a!important;padding:0!important}
#phoneBtnV2:before{content:'';position:absolute;left:3px;right:3px;top:3px;bottom:3px;border-radius:8px;background:linear-gradient(185deg,#3a3f78,#b0607a 70%,#f3a66a)}
#phoneBtnV2:after{content:'';position:absolute;top:6px;left:50%;width:12px;height:4px;margin-left:-6px;border-radius:2px;background:#000}
#phoneBtnV2 #phoneBadgeV2{z-index:2}
`;

const svg = {
  signal: '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>',
  wifi: '<svg viewBox="0 0 16 12"><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .4C5.2.4 2.5 1.5.5 3.4l1.2 1.3A9 9 0 0 1 8 2.2zm0 3.4c1.5 0 2.9.6 3.9 1.5l1.2-1.3A7.4 7.4 0 0 0 8 3.8 7.4 7.4 0 0 0 2.9 5.8l1.2 1.3C5.1 6.2 6.5 5.6 8 5.6zM8 9a2 2 0 0 0-1.5.6L8 11.4l1.5-1.8A2 2 0 0 0 8 9z"/></svg>',
};
const euro = c => `€${((c || 0) / 100).toFixed(2)}`;
const clockNow = g => {
  const c = globalThis.BerlinState?.clock;
  if (c?.hhmm) return { hhmm: c.hhmm, day: c.weekdayName || '' };
  const x = ((Math.floor(clock.minute) % 1440) + 1440) % 1440;
  return { hhmm: `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`, day: '' };
};

function install(game) {
  const m = document.querySelector('#phoneModalV2'), shell = m?.firstElementChild, body = m?.querySelector('#phoneBodyV2'), nav = m?.querySelector('#phoneNavV2');
  if (!m || !shell || !body || !nav || m.__blSkin) return false;
  m.__blSkin = true;
  const st = document.createElement('style'); st.id = 'blPhoneSkin'; st.textContent = CSS; document.head.appendChild(st);
  shell.classList.add('bl-device');
  const oldHead = shell.firstElementChild; oldHead.classList.add('bl-oldhead');
  // Scherm opbouwen: de bestaande body/nav verhuizen naar het app-venster.
  const screen = document.createElement('div'); screen.className = 'bl-screen';
  screen.innerHTML = `<div class="bl-island"></div>
    <div class="bl-home"><div class="bl-status"><span class="t">--:--</span><span class="r">${svg.signal}<span style="font-size:.8em;font-weight:700">5G</span><span class="bl-batt"><i><b></b></i></span></span></div>
      <div class="bl-widgets"><div class="bl-w"><small class="wd">Berlin</small><div class="big t">--:--</div><div class="sub w2"></div></div>
        <div class="bl-w"><small>Wallet</small><div class="mid money">€0.00</div><div class="sub tk"></div><div class="sub du"></div></div></div>
      <div class="bl-grid"></div><div class="bl-dots"><i></i><i></i></div><div class="bl-dock"></div></div>
    <div class="bl-app" style="display:none"><div class="bl-status"><span class="t">--:--</span><span class="r">${svg.signal}<span style="font-size:.8em;font-weight:700">5G</span><span class="bl-batt"><i><b></b></i></span></span></div>
      <div class="bl-head"><button class="bl-back">‹ Apps</button></div><div class="bl-title" style="padding:0 16px 8px;font:700 30px -apple-system,system-ui,Arial;letter-spacing:-.02em;color:#fff"></div></div>
    <div class="bl-homebar"></div><button class="bl-homehit" aria-label="Home screen"></button>`;
  shell.appendChild(screen);
  const shine = document.createElement('i'); shine.className = 'bl-shine'; shell.appendChild(shine);
  const app = screen.querySelector('.bl-app'), home = screen.querySelector('.bl-home'), title = screen.querySelector('.bl-title');
  app.appendChild(body); if (document.querySelector('#phoneCityV3')) app.appendChild(document.querySelector('#phoneCityV3')); app.appendChild(nav);
  const city = () => document.querySelector('#phoneCityV3');
  const icon = a => `<button class="bl-ic" data-app="${a.tab}"><span class="i" style="background:${a.bg};color:${a.text || '#fff'}">${a.icon}</span>${a.badge ? '<em style="display:none"></em>' : ''}<small>${a.name}</small></button>`;
  const visible = () => APPS.filter(a => !a.city || document.querySelector('#phoneCityTabV3'));
  function drawIcons() {
    const short = shell.classList.contains('short'), key = short + visible().map(a => a.tab).join();
    if (home.__key === key) return; home.__key = key;
    home.querySelector('.bl-grid').innerHTML = visible().filter(a => short || !DOCK.includes(a.tab)).map(icon).join('');
    home.querySelector('.bl-dock').innerHTML = DOCK.map(t => APPS.find(a => a.tab === t)).map(icon).join('');
    home.querySelectorAll('.bl-ic').forEach(b => { b.onclick = () => openApp(b.dataset.app); });
  }
  /** x: which chat, for the two apps with chats. */
  function openApp(tab, x) {
    const a = APPS.find(x => x.tab === tab); if (!a) return; if (a.open) { m.querySelector('#phoneCloseV2')?.click(); return a.open(); }
    leavePage(); if (a.page) { const el = document.createElement('div'); el.className = 'bl-page'; el.style.cssText = 'flex:1;overflow:auto;padding:4px 12px 34px;-webkit-overflow-scrolling:touch;color:#fff'; body.style.display = 'none'; if (city()) city().style.display = 'none'; app.insertBefore(el, nav); a.page(el, x); title.textContent = a.name; home.style.display = 'none'; app.style.display = 'flex'; screen.classList.add('in-app'); return; }
    const btn = a.city ? document.querySelector('#phoneCityTabV3') : nav.querySelector(`button[data-tab="${tab}"]`);
    if (a.city && city() && city().parentElement !== app) app.insertBefore(city(), nav);
    btn?.click();   // bestaande tablogica (Phone.js / CityPhone.js)
    title.textContent = a.name;
    home.style.display = 'none'; app.style.display = 'flex'; screen.classList.add('in-app');
    app.scrollTop = 0; body.scrollTop = 0;
  }
  function leavePage() { const el = app.querySelector('.bl-page'); if (!el) return; el.remove(); body.style.display = ''; }
  function goHome() {
    leavePage();
    // Stadsscherm verbergen zoals CityPhone dat doet bij een andere tab: via de home-tabknop.
    if (city()?.style.display === 'block') nav.querySelector('button[data-tab="home"]')?.click();
    app.style.display = 'none'; home.style.display = 'flex'; screen.classList.remove('in-app');
    update(true);
  }
  screen.querySelector('.bl-back').onclick = goHome;
  screen.querySelector('.bl-homehit').onclick = () => { if (app.style.display === 'flex') goHome(); else m.querySelector('#phoneCloseV2')?.click(); };
  function update(force) {
    if (!force && m.style.display !== 'flex') return;
    drawIcons();
    const t = clockNow(game), s = game.metroEconomy || {};
    screen.querySelectorAll('.t').forEach(el => { el.textContent = t.hhmm; });
    screen.querySelector('.wd').textContent = t.day || 'Berlin';
    const job = s.activeDelivery?.status === 'active' ? s.activeDelivery : null;
    screen.querySelector('.w2').textContent = job ? `📦 to ${job.to}` : (s.home?.day ? `Day ${s.home.day}` : '');
    screen.querySelector('.money').textContent = euro(s.balanceCents);
    screen.querySelector('.tk').textContent = s.abo ? '🎫 BVG-Abo' : !s.ticket ? '🎫 no ticket' : s.ticket.type === 'AB' ? `🎫 AB · ${Math.max(0, Math.ceil(s.ticket.remainingMinutes || 0))} min` : `🎫 Kurzstrecke · ${Math.max(0, s.ticket.remainingStops || 0)}`;
    screen.querySelector('.du').textContent = money.next?.() || '';
    const batt = Math.max(12, 100 - Math.floor(((Date.now() - (game.__blPhoneSince ||= Date.now())) / 60000) % 88));   // loopt langzaam leeg
    screen.querySelectorAll('.bl-batt b').forEach(el => { el.style.width = batt + '%'; el.style.background = batt < 20 ? '#ff3b30' : '#fff'; });
    const unread = document.querySelector('#phoneBadgeV2'), n = unread?.style.display !== 'none' ? unread?.textContent : '';
    screen.querySelectorAll('.bl-ic[data-app="contacts"] em').forEach(e => { e.textContent = n || ''; e.style.display = n ? 'flex' : 'none'; });
  }
  // Openen = altijd op het beginscherm, met animatie.
  const btn = document.querySelector('#phoneBtnV2');
  btn?.addEventListener('click', () => setTimeout(goHome, 0));
  Tick.every('phone.skin', 1000, () => update(false));
  goHome(); inHand(game, m, shell); notes(APPS, (tab, x) => { btn?.click(); setTimeout(() => { if (m.style.display === 'flex') openApp(tab, x); }, 60); });
  globalThis.BerlinPhoneSkin = { version: 1, openApp, goHome, status: () => ({ open: m.style.display === 'flex', inApp: app.style.display === 'flex', apps: visible().map(a => a.tab) }) };
  return true;
}

(async () => {
  for (let i = 0; i < 600; i++) {
    const g = globalThis.__berlinMetroGame;
    if (g?.__phoneV2 && document.querySelector('#phoneModalV2') && install(g)) return;
    await Tick.sleep(100, 'boot.PhoneSkin');
  }
})().catch(e => console.error('[Berlin Life] PhoneSkin failed', e));
