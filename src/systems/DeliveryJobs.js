import { Tick } from '../state/Tick.js';
import { work, paid } from '../state/Work.js';
import { clock } from '../state/Clock.js';
import { dice } from '../state/Chance.js';
const KEY='metro-economy-v2';
const U2=['Pankow','Vinetastraße','Schönhauser Allee','Eberswalder Straße','Senefelderplatz','Rosa-Luxemburg-Platz','Alexanderplatz','Klosterstraße','Märkisches Museum','Spittelmarkt','Hausvogteiplatz','Stadtmitte','Anton-Wilhelm-Amo-Straße','Potsdamer Platz','Mendelssohn-Bartholdy-Park','Gleisdreieck','Bülowstraße','Nollendorfplatz','Wittenbergplatz','Zoologischer Garten','Ernst-Reuter-Platz','Deutsche Oper','Bismarckstraße','Sophie-Charlotte-Platz','Kaiserdamm','Theodor-Heuss-Platz','Neu-Westend','Olympia-Stadion','Ruhleben'];
const U8=['Wittenau','Rathaus Reinickendorf','Karl-Bonhoeffer-Nervenklinik','Lindauer Allee','Paracelsus-Bad','Residenzstraße','Franz-Neumann-Platz','Osloer Straße','Pankstraße','Gesundbrunnen','Voltastraße','Bernauer Straße','Rosenthaler Platz','Weinmeisterstraße','Alexanderplatz','Jannowitzbrücke','Heinrich-Heine-Straße','Moritzplatz','Kottbusser Tor','Schönleinstraße','Hermannplatz','Boddinstraße','Leinestraße','Hermannstraße'];
const DESTS=[
 {name:'Eberswalder Straße',line:'U2',note:'home address near Schönhauser Allee',weight:3},
 {name:'Senefelderplatz',line:'U2',note:'studio next to the square',weight:4},
 {name:'Rosa-Luxemburg-Platz',line:'U2',note:'Altbau front door',weight:5},
 {name:'Stadtmitte',line:'U2',note:'office entrance',weight:3},
 {name:'Potsdamer Platz',line:'U2',note:'hotel reception',weight:2},
 {name:'Zoologischer Garten',line:'U2',note:'Bahnhofskiosk',weight:2},
 {name:'Rosenthaler Platz',line:'U8',note:'café entrance',weight:4},
 {name:'Jannowitzbrücke',line:'U8',note:'apartment by the bridge',weight:3},
 {name:'Kottbusser Tor',line:'U8',note:'Kotti Imbiss',weight:3},
 {name:'Hermannplatz',line:'U8',note:'shop entrance',weight:2},
 {name:'Gesundbrunnen',line:'U8',note:'station shop',weight:2}
];
const CARGO=['snack box','drinks pack','small order','magazine bundle','shopping bag'];
const euro=c=>`€${((c||0)/100).toFixed(2)}`;
function state(game){if(game.metroEconomy)return game.metroEconomy;try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
function ensure(s){if(!s)return null;s.surfaceItems??={};s.jobs??={};s.jobHistory??=[];s.jobStats??={done:0,failed:0,reputation:0};return s}
function save(game,s){if(!s)return;try{localStorage.setItem(KEY,JSON.stringify(s))}catch{};if(game.economy){game.economy.collectedPfand=s.pfand||0;game.economy.hasTicket=!!s.ticket}game.ui?.updateEconomy?.({balanceCents:s.balanceCents||0,hasTicket:!!s.ticket,collectedPfand:s.pfand||0,ticketCents:400});document.dispatchEvent(new CustomEvent('metro-economy-changed'))}
function hopsTo(d){const ai2=U2.indexOf('Alexanderplatz'),ai8=U8.indexOf('Alexanderplatz');return d.line==='U8'?Math.abs(U8.indexOf(d.name)-ai8):Math.abs(U2.indexOf(d.name)-ai2)}
/** Miro gives the long ways to those he knows. */
const reach=step=>step?[...DESTS].sort((a,b)=>hopsTo(b)-hopsTo(a)).slice(0,step>1?4:7):DESTS;
function weightedPick(step,R){const bag=[];for(const d of reach(step))for(let i=0;i<d.weight;i++)bag.push(d);return R.of(bag)}
/** The n-th parcel of today: opening the game again does not give another one. */
function makeOffer(s){const w=(work.times('parcel',s.jobStats?.done),work.offer('parcel'));const st=s.jobStats||{},n=(st.done||0)+(st.failed||0),R=dice(`parcel ${n}`,'offer'),rand=(a,b)=>Math.floor(R.from(a,b+1));let d=weightedPick(w.step,R);const last=s.jobs?.lastDestination;for(let i=0;i<8&&d.name===last;i++)d=weightedPick(w.step,R);const hops=hopsTo(d);const seconds=Math.max(180,Math.min(480,150+hops*20+rand(0,35)));const mid=reach(w.step).reduce((n,q)=>n+hopsTo(q),0)/reach(w.step).length,part=Math.max(.85,Math.min(1.2,.7+.3*hops/mid)),basePay=Math.round(w.pay*part/10)*10,maxTip=Math.round(w.tip*2*part/10)*10;return {v:2,id:`offer-${clock.dayNumber}-${n}`,from:'Alexanderplatz',to:d.name,line:d.line,note:d.note,cargo:CARGO[rand(0,CARGO.length-1)],hops,seconds,basePay,maxTip}}
/** More than this on one day Miro does not have. */
const more=()=>work.left('parcel')>0;
function currentOffer(s){if(!s.jobs.offer||s.jobs.offer.v!==2)s.jobs.offer=makeOffer(s);return s.jobs.offer}
/** Seconds left. A delivery runs on clock.played (a second is a minute there): with the game closed, or while it loads, it stands still. `until` = when it is late. */
function left(j){return Math.max(0,Math.min(j.seconds,j.until-clock.played))}
/** From before 24 Dec 2026, on the clock of the device: once the whole time again. */
function adopt(game,s){const j=s.activeDelivery;if(j?.status!=='active'||Number.isFinite(j.until))return;j.seconds=Number.isFinite(j.seconds)?j.seconds:480;j.until=clock.played+j.seconds;delete j.expiresAt;save(game,s)}
function expireIfNeeded(game,s){const j=s.activeDelivery;if(!j||j.status!=='active')return false;adopt(game,s);if(left(j)>0)return false;j.status='failed';j.failedAt=Date.now();s.surfaceItems.delivery_package=Math.max(0,(s.surfaceItems.delivery_package||0)-1);s.jobStats.failed++;s.jobStats.reputation=Math.max(0,(s.jobStats.reputation||0)-1);s.jobs.lastDestination=j.to;s.jobs.offer=makeOffer(s);save(game,s);game.ui?.notify?.(`⏱ Too late · delivery to ${j.to} failed`);return true}
function accept(game,more){const s=ensure(state(game));if(!s)return;if(s.activeDelivery?.status==='active')return game.ui?.notify?.('You already have an active delivery.');const o={...currentOffer(s),...more};s.activeDelivery={...o,status:'active',startedAt:Date.now(),until:clock.played+o.seconds};s.surfaceItems.delivery_package=(s.surfaceItems.delivery_package||0)+1;s.jobs.offer=null;save(game,s);game.ui?.notify?.(`📦 ${o.to} · ${Math.ceil(o.seconds/60)} min · ${euro(o.basePay)} + tip`);document.dispatchEvent(new CustomEvent('metro-job-changed'))}
function finish(game){const s=ensure(state(game));const j=s?.activeDelivery;if(!j||j.status!=='active')return;if(expireIfNeeded(game,s))return;const ratio=left(j)/j.seconds;const tip=Math.round(j.maxTip*ratio);const night=j.kind==='night',done=work.done(night?'nightbox':'parcel',{pay:j.basePay,tip,label:night?`Night box to ${j.to}`:`Parcel to ${j.to}`,where:night?'Deniz':'Courier',src:night?'work:nightbox':'courier'}),pay=done.cents+done.tip;s.surfaceItems.delivery_package=Math.max(0,(s.surfaceItems.delivery_package||0)-1);j.status='done';j.finishedAt=Date.now();j.tip=tip;j.totalPay=pay;s.jobStats.done++;s.jobStats.reputation=(s.jobStats.reputation||0)+1;s.jobs.lastDestination=j.to;s.jobHistory.unshift({to:j.to,pay,at:Date.now()});s.jobHistory=s.jobHistory.slice(0,12);s.jobs.offer=makeOffer(s);save(game,s);game.ui?.notify?.(`✅ Delivered · ${paid(done)}${done.up?' · next time a better one':''}`);document.dispatchEvent(new CustomEvent('metro-job-changed'))}
/** Taken and handed over in the city itself: the parcel stands next to Miro, somebody waits at the address (src/city/CityPoints.js). */
function install(game){if(game.kurier)return;
 game.kurier={
  offer(){const s=ensure(state(game));return s&&more()?currentOffer(s):null},
  active(){const j=state(game)?.activeDelivery;return j?.status==='active'?j:null},
  /** Seconds left for the active delivery. */
  left(){const j=this.active();return j?Number.isFinite(j.until)?left(j):j.seconds||0:0},
  accept(){const s=ensure(state(game));if(!s||!more()||s.activeDelivery?.status==='active')return false;currentOffer(s);document.dispatchEvent(new CustomEvent('metro-job-offer'));accept(game);return s.activeDelivery?.status==='active'},
  /** From a courier on your train: you are already on your way, `at` = the next stop. */
  takeOver(at){const s=ensure(state(game));if(!s||!more()||s.activeDelivery?.status==='active')return false;const o=currentOffer(s),r=globalThis.BerlinPhoneNetz?.plan?.(at,o.to),stops=r?r.legs.reduce((n,g)=>n+g.stops,0):12;accept(game,{from:'On the way',seconds:Math.max(180,150+stops*35+(r?.legs.length||2)*45)});return s.activeDelivery?.status==='active'},
  finish(){const j=this.active();if(!j)return false;finish(game);return j.status==='done'}
 };
 let tick=0;Tick.frame('DeliveryJobs',{after(){if((tick++%60)===0){const s=ensure(state(game));if(s)expireIfNeeded(game,s)}}});
 game.phase161Version='V3-in-the-city';game.randomDelivery={makeOffer:()=>{const s=ensure(state(game));s.jobs.offer=makeOffer(s);save(game,s);return s.jobs.offer}}}
(async()=>{for(let i=0;i<700;i++){const g=globalThis.__berlinMetroGame;if(g?.renderer&&g?.player&&g?.ui){install(g);return}await Tick.sleep(100,'boot.DeliveryJobs')}})().catch(e=>console.error('[Metro] Jobs V2 failed',e));
