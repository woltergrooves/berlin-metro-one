import { Game } from '../core/Game.js';
import { AudioSystem } from './AudioSystem.js';
const baseStart=Game.prototype.start,baseLoop=Game.prototype.loop;
Game.prototype.start=function(){if(!this.audioSystem)this.audioSystem=new AudioSystem(this);this.audioSystem.resume();return baseStart.call(this)};
let n=0;Game.prototype.loop=function(){if(!this.player.__walk3d||n++%5===0)this.audioSystem?.update();return baseLoop.call(this)};
