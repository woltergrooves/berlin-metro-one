// Berlin Life — Display: what the screen says while you are below ground: where you are, which trains are coming, a hint, and in a train how far it is.
// The newer lines tell it themselves (LineRuntime → api.display). ui/Hud.js puts it on the screen, only when something changed.
import { U8_STOPS } from '../data/u8.js';
import { WORLDS } from '../lines/LineTrains.js';
import { u8Stop } from './Place.js';

export const eta = s => (!Number.isFinite(s) ? '—' : s <= 0.9 ? 'now' : `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`);
/** In a train: the way to the next stop. */
export function ride(tl, line, end, hint) {
  const last = tl.isTerminal; return { name: tl.state === 'cruising' ? 'Unterwegs' : tl.originName, status: `${line} towards ${tl.terminusName}`, hint: last ? `${tl.originName} · terminus. ${end}` : hint, way: { from: tl.originName, to: last ? 'Endstation' : tl.destinationName, f: last ? 1 : Math.max(0, Math.min(1, tl.routeProgress || 0)) } };
}
const board = (trains, i, n) => trains.filter(t => i + t.direction >= 0 && i + t.direction < n).map(t => [t.terminusName, t.etaToStation(i)]);

/** → { name, status, hint, way: null or { from, to, f } } */
export function display(game) {
  const p = game.player, { u2, u8 } = game.metro; if (p.__line) return WORLDS[p.__line]?.api.display(p) || null;
  if (p.activeTrain) { const t = p.activeTrain, tl = t.timeline; return ride(tl, 'U2', 'Get off to let the train continue.', tl.state === 'boarding' ? `Doors open · next stop ${tl.destinationName}.` : `U2 towards ${tl.terminusName} · next stop ${tl.destinationName}.`); }
  if (p.__u8Active) { const tl = u8.find(t => t.id === p.__u8ActiveTrainId)?.timeline; return tl ? ride(tl, 'U8', 'Get off to let the train continue.', tl.state === 'boarding' ? `Doors open · next stop ${tl.destinationName}.` : `Next stop ${tl.destinationName}.`) : null; }
  const i = u8Stop(p); if (i !== null) return { name: U8_STOPS[i].name, status: board(u8, i, U8_STOPS.length).map(([to, s]) => `${to} ${eta(s)}`).join(' · '), hint: 'Choose towards Wittenau or Hermannstraße. Get on at an open door.', way: null };
  const st = p.currentStation; return { name: st.name, status: board(u2, st.index, game.stations.length).sort((a, b) => a[1] - b[1]).map(([to, s]) => `${to} ${eta(s)}`).join(' · '), hint: 'Both U2 directions run along the whole line. Look at Pfand or the machine to interact.', way: null };
}
