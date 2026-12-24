import { Tick } from '../state/Tick.js';
import * as THREE from 'three';
import { U8_STOPS,U8_ALEX_INDEX,stopX } from './U8FullLineVisual.js';

const GEO=new THREE.BoxGeometry(1,1,1);
const GREEN=new THREE.MeshLambertMaterial({color:0x267449});
const DARK=new THREE.MeshLambertMaterial({color:0x171919});
let SIGN=null;
function box(parent,size,pos,mat){const m=new THREE.Mesh(GEO,mat);m.scale.set(...size);m.position.set(...pos);parent.add(m);return m}
function signMat(){if(SIGN)return SIGN;const c=document.createElement('canvas');c.width=1200;c.height=240;const x=c.getContext('2d');x.fillStyle='#236f42';x.fillRect(0,0,1200,240);x.fillStyle='#fff';x.font='900 82px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('AUSGANG  ↑',600,120);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearFilter;SIGN=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});return SIGN}
function makeU2(){const g=new THREE.Group();g.name='GuaranteedExit:U2';box(g,[4.2,.18,.24],[4.7,4.05,32.4],GREEN);box(g,[.2,2.6,.24],[2.7,2.75,32.4],GREEN);box(g,[.2,2.6,.24],[6.7,2.75,32.4],GREEN);box(g,[4.25,.12,.12],[4.7,1.42,32.4],DARK);const q=new THREE.Mesh(new THREE.PlaneGeometry(3.95,.86),signMat());q.position.set(4.7,3.35,32.26);q.rotation.y=Math.PI;g.add(q);g.visible=false;return g}
function makeU8(){const g=new THREE.Group();g.name='GuaranteedExit:U8';box(g,[.24,.18,5.1],[22.7,-.05,0],GREEN);box(g,[.24,3.55,.2],[22.7,-1.8,-2.45],GREEN);box(g,[.24,3.55,.2],[22.7,-1.8,2.45],GREEN);const q=new THREE.Mesh(new THREE.PlaneGeometry(4.8,.85),signMat());q.position.set(22.56,-.78,0);q.rotation.y=-Math.PI/2;g.add(q);g.visible=false;return g}
function install(game){if(game.__universalExitsV5)return;game.__universalExitsV5=true;const u2=makeU2(),u8=makeU8();game.scene.add(u2,u8);game.__guaranteedExitU2=u2;game.__guaranteedExitU8=u8;Tick.frame('UniversalStationExitV5',{before(){const p=game.player;const st=p.currentStation;const showU2=!p.activeTrain&&!p.__u8Active&&!Number.isInteger(p.__u8FullStation)&&st&&st.id!=='alexanderplatz';if(showU2){u2.position.set(0,0,st.z);u2.visible=true}else u2.visible=false;const idx=Number.isInteger(p.__u8FullStation)?p.__u8FullStation:null;const showU8=!p.__u8Active&&!p.activeTrain&&idx!==null&&idx!==U8_ALEX_INDEX&&U8_STOPS[idx];if(showU8){const alex=game.stations.find(s=>s.id==='alexanderplatz');u8.position.set(stopX(idx),0,alex.z+49);u8.visible=true}else u8.visible=false;}});game.exitGuaranteeVersion='UniversalStationExitV5';console.info('[Metro] Universal station exits V5 active');}
async function boot(){for(let i=0;i<600;i++){const game=globalThis.__berlinMetroGame;if(game?.player&&game?.scene&&game?.stations&&game?.renderer){install(game);return}await Tick.sleep(100,'boot.UniversalStationExitV5')}console.warn('[Metro] Universal exits V5 timed out')}
boot().catch(e=>console.error('[Metro] Universal exits V5 failed',e));
