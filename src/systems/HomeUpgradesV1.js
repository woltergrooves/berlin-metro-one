import { Tick } from '../state/Tick.js';
import { money } from '../state/Money.js';
import { bindHomeDay } from '../state/Clock.js'; // Game State 2.0 stap 4: home.day = speldag
const KEY='metro-economy-v2';
const UPGRADES=[
 {id:'plant',emoji:'🪴',name:'Houseplant',price:2000,desc:'Makes the Altbau less bare.',score:1},
 {id:'lamp',emoji:'💡',name:'Warm floor lamp',price:3500,desc:'Cosier light for the evening.',score:1},
 {id:'shelf',emoji:'🗄️',name:'Storage cabinet',price:6500,desc:'A real place for the things you collect.',score:2},
 {id:'turntable',emoji:'🎵',name:'Record player',price:12000,desc:'Unlocks playing music at home.',score:2},
 {id:'bed',emoji:'🛏️',name:'Good bed',price:18000,desc:'Gives the Well rested status after sleeping.',score:3},
 {id:'desk',emoji:'💻',name:'Desk + laptop',price:25000,desc:'Shows the next courier job at home.',score:3}
];
const euro=c=>`€${((c||0)/100).toFixed(2)}`;
function read(game){if(game.metroEconomy)return game.metroEconomy;try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
function ensure(s){if(!s)return null;s.home??={day:1,nextRentDay:8,rentDebt:0,storagePfand:0,storageItems:{}};bindHomeDay(s.home);s.home.upgrades??={};s.home.roomScore??=0;return s}
function save(game,s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{};game.ui?.updateEconomy?.({balanceCents:s.balanceCents||0,hasTicket:!!s.ticket,collectedPfand:s.pfand||0,ticketCents:400});document.dispatchEvent(new CustomEvent('metro-home-changed'));document.dispatchEvent(new CustomEvent('metro-economy-changed'))}
function buy(game,s,u){if(s.home.upgrades[u.id])return;if((s.balanceCents||0)<u.price)return game.ui?.notify?.(`Still need ${euro(u.price-(s.balanceCents||0))}.`);money.pay(u.price,{label:u.name,where:'Rosa-Luxemburg-Platz',src:'home'});s.home.upgrades[u.id]=true;s.home.roomScore=(s.home.roomScore||0)+u.score;if(u.id==='bed')s.home.betterBed=true;if(u.id==='desk')s.home.jobPreview=true;save(game,s);game.ui?.notify?.(`${u.emoji} ${u.name} bought`)}
function patchSleep(game){let lastDay=null;Tick.every('home.sleep-perks',500,()=>{const s=ensure(read(game));if(!s)return;const day=s.home.day||1;if(day!==lastDay){const first=lastDay===null;lastDay=day;if(!first&&s.home.betterBed){s.home.wellRestedDay=day;save(game,s);game.ui?.notify?.('✨ Well rested · better bed')}}})}
function install(game){if(game.__homeUpgradesV1)return;game.__homeUpgradesV1=true;patchSleep(game);
// Bought and used in the flat itself (Interior.js, kind 'flat').
game.homeUpgradesV1={defs:UPGRADES,has:id=>!!ensure(read(game))?.home.upgrades[id],buy:id=>{const s=ensure(read(game));if(s)buy(game,s,UPGRADES.find(u=>u.id===id))},nextJob(){const o=game.kurier?.active()||game.kurier?.offer();return o?`${o.to} · ${o.line} · ${euro(o.basePay||0)}`:'No job right now'}};game.homeUpgradesVersion='V1';}
(async()=>{for(let i=0;i<500;i++){const g=globalThis.__berlinMetroGame;if(g?.player&&g?.ui){install(g);return}await Tick.sleep(100,'boot.HomeUpgradesV1')}})().catch(e=>console.error('[Metro] Home upgrades V1 failed',e));
