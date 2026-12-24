import {miroNode} from './DialoguesMiroV1.js';
import {leaNode} from './DialoguesLeaV1.js';
import {denizNode} from './DialoguesDenizV2.js';
import {acceptBaselineJob,finishBaselineJob} from './BaselineJobs.js';
import {acceptNightDelivery,recordDailyBond,nightWorkAvailability} from './ContactWork.js';
import {ensureDailyWorld,applyDailyOffer} from './DailyWorldModel.js';
import {clock} from '../state/Clock.js';
import {work} from '../state/Work.js';
import {memory} from '../state/Memory.js';
export {nightWorkAvailability};
const KEY='metro-economy-v2';
export const PEOPLE={Alexanderplatz:{id:'miro',name:'Miro',emoji:'🧔',role:'Kiez Späti',accent:'#f0c51a',node:miroNode},'Rosa-Luxemburg-Platz':{id:'lea',name:'Lea',emoji:'👩',role:'Neighbour',accent:'#79e3a3',node:leaNode},'Kottbusser Tor':{id:'deniz',name:'Deniz',emoji:'🧢',role:'Kotti contact',accent:'#7fb8ff',node:denizNode}};
export const euro=c=>`€${((c||0)/100).toFixed(2)}`;
export function read(game){if(game.metroEconomy)return game.metroEconomy;try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
export function ensure(s){if(!s)return null;s.contacts??={};s.messages??=[];s.flags??={};for(const p of Object.values(PEOPLE)){s.contacts[p.id]??={met:false,relationship:0,lastTalkDay:0,unlocked:false};if(!s.contacts[p.id].met)s.contacts[p.id].unlocked=false;memory.wire(s.contacts[p.id],'relationship',p.id);}return s}
export function save(s,game){game?.ui?.updateEconomy?.({balanceCents:s.balanceCents||0,hasTicket:!!s.ticket,collectedPfand:s.pfand||0,ticketCents:400});try{localStorage.setItem(KEY,JSON.stringify(s))}catch{};document.dispatchEvent(new CustomEvent('metro-contacts-changed'));document.dispatchEvent(new CustomEvent('metro-economy-changed'))}
export function addSummary(s,id,text,day,isRead=true){const key=`talk:${id}:${day}:${text}`;if(s.messages.some(m=>m.id===key))return;s.messages.unshift({id:key,from:id,text,day,read:isRead,kind:'conversation-summary',at:Date.now()});s.messages=s.messages.slice(0,40)}
export function minutes(game){return ((Math.floor(game.phase12State?.minutes??495)%1440)+1440)%1440}
export function dayPart(game){const h=Math.floor(minutes(game)/60);if(h>=6&&h<11)return 'ochtend';if(h>=11&&h<17)return 'middag';if(h>=17&&h<22)return 'avond';return 'nacht'}
export function currentStation(){return globalThis.BerlinWalk3D?.near?.()||null}
export function offer(s){if(!work.left('parcel'))return 'Nothing left for today. You have carried half of Berlin already. Tomorrow.';const o=s.jobs?.offer;if(!o)return 'I\'ll see what\'s there.';return `${o.to}. ${o.line}, about ${o.hops||'?'} stops. ${euro(o.basePay||0)} plus tip.`}
export function applyEffect(s,p,e,{game,station}={}){
 if(e==='bond')recordDailyBond(s,p.id);
 if(e==='kottiLead')s.flags.kottiLead=true;
 if(e==='nightLead'&&s.contacts[p.id].relationship>=2)s.flags.nightCourierLead=true;
 if(e==='acceptNight'){
  ensureDailyWorld(s);
  const result=acceptNightDelivery(s,{station,minutes:minutes(game),played:clock.played});
  if(!result.ok)return result;
  const j=result.job;
  addSummary(s,'deniz',`Night job: ${j.from} → ${j.to}. ${j.line}, ±${j.hops} stops. ${euro(j.basePay)}. Deliver outside.`,s.home?.day||1,false);
  game.ui?.notify?.(`🌙 Night job accepted · ${j.to} · ${euro(j.basePay)}`);
  return {ok:true,jobChanged:true};
 }
 if(e==='acceptSpati'){
  ensureDailyWorld(s);
  if(s.jobs?.offer)s.jobs.offer=applyDailyOffer(s,s.jobs.offer);
  if(!acceptBaselineJob(game,station))return {ok:false,reason:!work.left('parcel')?'That was all for today. Tomorrow there are new parcels.':'There\'s no free delivery job right now. Check your current job in your phone.'};
  const j=s.activeDelivery;if(j)addSummary(s,'miro',`Delivery: ${j.to} · ${j.line} · ${euro(j.basePay)} + tip. Deliver outside.`,s.home?.day||1,false);
  return {ok:true,jobChanged:true};
 }
 if(e==='deliver'){
  if(s.activeDelivery?.to!==station||!finishBaselineJob(game,station))return {ok:false,reason:'This order can\'t be delivered here. Check your phone for the delivery address.'};
  return {ok:true,jobChanged:true};
 }
 return {ok:true};
}
