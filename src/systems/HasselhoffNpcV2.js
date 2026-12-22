import * as THREE from 'three';
import {Game} from '../core/Game.js';
import {createHoffPatrol,stepHoffPatrol} from './HoffPatrol.js';
import { Tick } from '../state/Tick.js';
import { People } from '../people/People.js';
import { dressHoff, twinkle } from '../people/HoffOutfit.js';

export function buildHasselhoff(){
  const root=new THREE.Group();root.name='DavidHasselhoff';
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const context=canvas.getContext('2d');context.fillStyle='#111b';context.fillRect(0,0,512,96);context.fillStyle='#f1d26a';context.font='800 42px Arial';context.textAlign='center';context.textBaseline='middle';context.fillText('David Hasselhoff',256,48);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:true}));label.scale.set(2.25,.42,1);label.position.y=2.48;root.add(label);return{root};
}
function install(game){
  if(game.__hoffNpc)return;game.__hoffNpc=true;const alex=game.stations.find(st=>st.id==='alexanderplatz');if(!alex)return;
  const npc=buildHasselhoff(),patrol=createHoffPatrol();npc.root.visible=false;npc.root.position.set(patrol.x,0,alex.z+patrol.z);npc.root.userData.pausePatrol=false;npc.root.userData.__patrol=patrol;game.scene.add(npc.root);
  let sheet=null,visible=false,fig=null,yaw=patrol.yaw;
  function close(){sheet?.remove();sheet=null;npc.root.userData.pausePatrol=false;}
  function talk(){if(!visible||sheet)return;npc.root.userData.pausePatrol=true;sheet=document.createElement('div');sheet.id='hoffConversation';sheet.style.cssText='position:fixed;inset:0;z-index:22000;display:flex;align-items:flex-end;justify-content:center;background:#0007;color:#fff;font-family:Arial';const card=document.createElement('div');card.style.cssText='width:min(480px,100vw);padding:20px 20px max(20px,env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:#171c25;border-top:2px solid #e9bd22';card.innerHTML='<h2>David Hasselhoff</h2><p>Berlin has always been special to me.</p>';const button=document.createElement('button');button.textContent='Close';button.style.cssText='display:block;width:100%;padding:13px;border:0;border-radius:10px;background:#303a49;color:#fff;font-weight:800';button.onclick=close;card.appendChild(button);sheet.onclick=e=>{if(e.target===sheet)close()};sheet.appendChild(card);document.body.appendChild(sheet);}
  npc.root.userData.interaction={kind:'npc',id:'david-hasselhoff',label:'Talk to David Hasselhoff',action:talk};
  const focus=game.ui.onInteractionFocus;game.ui.onInteractionFocus=function(interaction){if(interaction?.id==='david-hasselhoff'){const b=this.interactButton;b.textContent='TALK TO DAVID';b.classList.remove('hidden');return;}return focus.call(this,interaction);};
  let last=performance.now();Tick.frame('HasselhoffNpcV2',{before(){const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;const p=game.player,next=p.currentStation?.id==='alexanderplatz'&&!p.activeTrain&&!p.__u8Active&&!p.__u8Area&&!Number.isInteger(p.__u8FullStation)&&!p.__streetMode;if(next!==visible){visible=next;npc.root.visible=visible;if(visible)game.interaction.add(npc.root);else{game.interaction.remove(npc.root);close();}}
    if(visible){patrol.paused=!!npc.root.userData.pausePatrol;stepHoffPatrol(patrol,dt);npc.root.position.set(patrol.x,0,alex.z+patrol.z);
      // Figure: src/people/ (invented face; dark jacket with lights and a piano scarf).
      if(!fig){fig=People.spawn({kind:'hoff',seed:1989});if(fig){dressHoff(fig);npc.root.add(fig.root)}}
      const e=p.position,dx=e.x-npc.root.position.x,dz=e.z-npc.root.position.z,d=Math.hypot(dx,dz),walk=patrol.moving&&!patrol.paused;
      const want=patrol.paused||(!walk&&d<3.2)?Math.atan2(dx,dz):patrol.yaw;yaw+=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*(1-Math.exp(-dt*5));npc.root.rotation.y=yaw;
      fig?.update(dt,{speed:walk?.72:0,talk:patrol.paused,lod:d,look:!walk&&d<4?Math.atan2(Math.sin(Math.atan2(dx,dz)-yaw),Math.cos(Math.atan2(dx,dz)-yaw)):null});twinkle(fig,now);}
    }});game.hasselhoffNpcVersion='V2-pauseable';
}
const start=Game.prototype.start;Game.prototype.start=function(){const r=start.call(this);install(this);return r;};
