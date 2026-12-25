// Berlin Life — S-Bahn S1 south-west (roadmap 29, 25 Dec 2026): Anhalter Bahnhof ⇄ Schöneberg, 4 stations, trains BR 481.
// Transfers: Anhalter Bahnhof ⇄ Nord-Süd-Bahn, Großgörschenstraße ⇄ U7 and S2, Schöneberg ⇄ Ring. Data: src/data/s1.js.
import { S1_LINE, S1_STATIONS, S1_SIGN } from '../data/s1.js';
import { createLine } from './LineRuntime.js';
import { sbahnTemplate } from './SBahnTrains.js';

export const S1 = createLine({ line: S1_LINE, stations: S1_STATIONS, withTrains: true, trainsPerDir: 1, template: sbahnTemplate, dfiRows: 3, transfers: S1_SIGN, label: 'New: S1 to Schöneberg' });
globalThis.BerlinLines = { ...(globalThis.BerlinLines || {}), S1 };
S1.install();
