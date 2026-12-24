function euro(cents) {
  return `€${(cents / 100).toFixed(2)}`;
}

function eta(seconds) {
  if (!Number.isFinite(seconds)) return '--';
  if (seconds <= 0.9) return 'now';
  const whole = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(whole / 60);
  return `${mins}:${String(whole % 60).padStart(2, '0')}`;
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
    this.trainStatuses = new Map();
  }

  show() {
    this.hud.classList.remove('hidden');
    this.hud.setAttribute('aria-hidden', 'false');
  }

  onTrainStatus(train, text) {
    this.trainStatuses.set(train.id, text);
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
    this.interactButton.textContent = interaction.kind === 'pfand' ? 'PICK UP · +€0.25' : 'USE MACHINE';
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

  updatePlayer(player, trains, stations) {
    const activeTrain = player.activeTrain;
    this.routeProgress.classList.toggle('hidden', !activeTrain);

    if (activeTrain) {
      const isTerminal = activeTrain.timeline.isTerminal;
      const progress = isTerminal ? 1 : Math.max(0, Math.min(1, activeTrain.routeProgress || 0));
      const percent = progress * 100;
      this.routeProgressFill.style.width = `${percent}%`;
      this.routeProgressDot.style.left = `${percent}%`;
      this.routeStartLabel.textContent = activeTrain.originName;
      this.routeEndLabel.textContent = isTerminal ? 'Endstation' : activeTrain.destinationName;
      this.routeProgress.setAttribute('aria-label', `${activeTrain.originName} to ${isTerminal ? 'endstation' : activeTrain.destinationName}`);

      this.stationName.textContent = activeTrain.state === 'cruising' ? 'Unterwegs' : activeTrain.originName;
      this.trainStatus.textContent = this.trainStatuses.get(activeTrain.id) || `${activeTrain.line} towards ${activeTrain.terminusName}`;
      this.hint.textContent = isTerminal
        ? `${activeTrain.originName} · terminus. Get off to let the train continue.`
        : activeTrain.state === 'boarding'
          ? `Doors open · next stop ${activeTrain.destinationName}.`
          : `${activeTrain.line} towards ${activeTrain.terminusName} · next stop ${activeTrain.destinationName}.`;
      return;
    }

    const station = player.currentStation || stations?.[0];
    if (!station) return;
    this.stationName.textContent = station.name;

    const available = trains
      .filter((train) => station.index + train.direction >= 0 && station.index + train.direction < stations.length)
      .map((train) => ({ train, eta: train.etaToStation(station.index) }))
      .sort((a, b) => a.eta - b.eta);

    if (!available.length) {
      this.trainStatus.textContent = 'U2';
      this.hint.textContent = 'Look at Pfand or the machine to interact with it.';
      return;
    }

    this.trainStatus.textContent = available
      .map(({ train, eta: seconds }) => `${train.terminusName} ${eta(seconds)}`)
      .join(' · ');
    this.hint.textContent = 'Both U2 directions run along the whole line. Look at Pfand or the machine to interact.';
  }
}
