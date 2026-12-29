// Berlin Life — Game: the picture, the player and the order of one frame. Below ground is metro/Metro.js and lines/, above ground street/Walk3D.js; everything else hangs in with Tick.frame (state/Tick.js).
import * as THREE from 'three';
import { Loading } from '../ui/LoadingScreen.js';
import { CONFIG } from '../config.js';
import { createU2Stations, U2_START_INDEX } from '../data/u2.js';
import { InputController } from './InputController.js';
import { PlayerController } from './PlayerController.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { Metro } from '../metro/Metro.js';
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { RenderBase } from '../state/RenderBase.js';
import { MaterialBase } from '../state/MaterialBase.js';

export class Game {
  constructor(root, ui) {
    globalThis.__berlinMetroGame = this; this.root = root; this.ui = ui; this.timer = new THREE.Clock(); this.stations = createU2Stations(CONFIG.train.stationSpacing);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x09090a); this.scene.fog = new THREE.Fog(0x080809, CONFIG.render.fogNear, CONFIG.render.fogFar);
    const mobile = matchMedia('(pointer: coarse)').matches || /iPad|iPhone|iPod/i.test(navigator.userAgent); this.camera = new THREE.PerspectiveCamera(68, 1, 0.05, 390); this.renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
    // Asking the graphics card for shader messages makes it wait at every new material. Only when looking for a fault.
    this.renderer.debug.checkShaderErrors = (() => { try { return localStorage.getItem('berlin-shader-log') === '1'; } catch { return false; } })();
    this.drawDirect = this.renderer.render.bind(this.renderer);   // without the open city, which hangs itself in front of render() later on
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.root.appendChild(this.renderer.domElement);
    RenderBase.install(this); MaterialBase.install(this, () => RenderBase.quality);   // light, fog, sharpness and quality; what everything is made of

    this.input = new InputController(ui); this.economy = new EconomySystem(); this.interaction = new InteractionSystem(this.camera, { maxDistance: 2.8, onFocus: thing => this.ui.onInteractionFocus(thing) }); ui.interactButton?.addEventListener('pointerdown', () => this.interaction.interact());
    this.player = new PlayerController(this.camera, this.input, this.stations, (p, delta) => this.metro.walk(p, delta)); this.player.position.z = this.stations[U2_START_INDEX].z + 8;
    ui.updateEconomy(this.economy.snapshot()); this.metro = new Metro(this); this.world.update(this.player.position.z);

    this.frame = this.frame.bind(this); const resize = () => this.onResize(); addEventListener('resize', resize, { passive: true }); addEventListener('orientationchange', () => setTimeout(resize, 120), { passive: true }); this.onResize();
  }
  /** The trains of the U2 and U8, and the U2 as it stands around you (chunks: station by station). */
  get trains() { return this.metro?.u2 || []; }
  get u8Trains() { return this.metro?.u8 || []; }
  get world() { return this.metro?.line2; }

  start() { this.timer.start(); this.renderer.setAnimationLoop(() => Tick.runFrame(this.frame)); }
  onResize() {
    const w = innerWidth, h = innerHeight; this.camera.aspect = w / Math.max(1, h); this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h, false);   // the size on the screen is CSS (100 %), so that it follows when you turn the device
  }
  frame() {
    const real = this.timer.getDelta(), delta = Math.min(real, 0.05), p = this.player, m = this.metro; p.update(delta);
    if (p.__walk3d) { if (this.interaction.focused) this.interaction.setFocused(null); m.tickets.update(delta); } else { m.update(delta); this.interaction.update(); }   // out in the city the metro stands still until you come back down
    m.sound(delta); this.ui.updatePlayer(p); this.draw(); clock.tick(Math.min(0.5, real));   // a slow picture still counts whole for the clock, coming back to the game after a while does not
  }
  /** Behind the loading card one picture now and then is enough: the time goes to loading instead. */
  /** stage: something that is shown instead of the city for a while (ui/Creator.js); false = draw the city after all. */
  /** calm: while you read a book (ui/Reader.js) one picture in so many milliseconds is enough. Only the picture: the world itself goes on at full speed. */
  draw() { if (this.stage?.(this.renderer, this.drawDirect)) return; const rest = Loading.busy ? 700 : this.calm || 0; if (rest) { const t = performance.now(); if (t - (this.drawn || 0) < rest) return; this.drawn = t; } this.renderer.render(this.scene, this.camera); }
}
