import { CONFIG } from '../config.js';

/** What the screen shows of your money. The balance is the wallet (state/Wallet.js gives this class its `balanceCents`), money moves through state/Money.js, tickets and bottles through metro/Tickets.js. */
export class EconomySystem {
  constructor() { this.balanceCents = CONFIG.economy.startingCents; this.hasTicket = false; this.collectedPfand = 0; }
  snapshot() { return { balanceCents: this.balanceCents, hasTicket: this.hasTicket, collectedPfand: this.collectedPfand }; }
}
