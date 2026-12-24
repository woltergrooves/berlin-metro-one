// Berlin Life — Hud: the plain texts on the screen (index.html #hud). What they say below ground: metro/Display.js; in the city: street/Walk3D.js. Look: HudSkin.js.
import { display } from '../metro/Display.js';

function euro(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

/** 1.6 to 5 seconds: fifteen characters a second. With others waiting at most two thirds of it. */
export const readingTime = (text, waiting = 0) => Math.round(Math.max(1600, Math.min(5000, 600 + text.length / 15 * 1000) * (waiting > 1 ? 0.66 : 1)));

export class Hud {
  constructor() {
    this.hud = document.querySelector('#hud');
    this.stationName = document.querySelector('#stationName');
    this.trainStatus = document.querySelector('#trainStatus');
    this.hint = document.querySelector('#hint');
    this.routeProgress = document.querySelector('#routeProgress');
    this.routeProgressFill = document.querySelector('#routeProgressFill');
    this.routeProgressDot = document.querySelector('#routeProgressDot');
    this.routeStartLabel = document.querySelector('#routeStartLabel');
    this.routeEndLabel = document.querySelector('#routeEndLabel');
    this.balance = document.querySelector('#balance');
    this.ticketState = document.querySelector('#ticketState');
    this.interactButton = document.querySelector('#interactionButton');
    this.toast = document.querySelector('#toast');
    this.toastTimer = null;
    this.line = '';
    this.lines = [];
    this.shown = new Map();   // what stands on the screen now: writing the same text again would make the browser lay out the page for nothing
  }

  show() {
    this.hud.classList.remove('hidden');
    this.hud.setAttribute('aria-hidden', 'false');
  }

  updateEconomy(state) {
    this.balance.textContent = euro(state.balanceCents);
    this.ticketState.textContent = state.hasTicket ? 'Ticket ✓' : 'No ticket';
  }

  onInteractionFocus(interaction) {
    if (!interaction) {
      this.interactButton.classList.add('hidden');
      return;
    }
    this.interactButton.textContent = interaction.button || interaction.label || 'USE';
    this.interactButton.classList.remove('hidden');
  }

  notify(text) {
    // In a row: no line wipes out another one. Each stays as long as it takes to read it; when more are waiting it goes a little faster.
    if (!text || text === this.line || this.lines.includes(text)) return;
    this.lines.push(text);
    if (!this.toastTimer) this.nextLine();
  }

  nextLine() {
    this.line = this.lines.shift() || '';
    this.toast.classList.toggle('hidden', !this.line);
    this.toastTimer = null;
    if (!this.line) return;
    this.toast.textContent = this.line;
    this.toastTimer = setTimeout(() => this.nextLine(), readingTime(this.line, this.lines.length));
  }

  put(key, value, write) { if (this.shown.get(key) !== value) { this.shown.set(key, value); write(value); } }
  text(el, value) { this.put(el, value, v => { el.textContent = v; }); }
  updatePlayer(player) {
    if (player.__walk3d) { this.shown.clear(); return; }   // the city writes here itself
    const d = display(globalThis.__berlinMetroGame); if (!d) return; this.text(this.stationName, d.name); this.text(this.trainStatus, d.status); this.text(this.hint, d.hint); this.put('way', !!d.way, on => this.routeProgress.classList.toggle('hidden', !on)); if (!d.way) return;
    this.text(this.routeStartLabel, d.way.from); this.text(this.routeEndLabel, d.way.to); this.put('f', `${(d.way.f * 100).toFixed(1)}%`, f => { this.routeProgressFill.style.width = this.routeProgressDot.style.left = f; });
  }
}
