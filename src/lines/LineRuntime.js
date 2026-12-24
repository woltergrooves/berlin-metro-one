// Berlin Life — LineRuntime: één nieuwe metrolijn spelen (Mijlpaal 1 + 2). Gemaakt voor de U1 (U1a–U1e),
// sinds U3a gedeeld: createLine({ line, stations, … }) geeft per lijn een eigen runtime.
//
// Spelerstoestand: player.__line = lijn-id, player.__lineStation = index. Zolang die staan, negeert de
// oude U2-beweging de speler en bepaalt deze runtime waar je kunt lopen. Meerijden: player.__lineTrain =
// de trein, __lineRide = {ox, oz} (plek in de trein). Instappen = door een open deur de trein in lopen;
// uitstappen = bij een open deur het perron op. Overstappen (U1c): LineTransfers.js. Omgeving (U1d):
// LineSurroundings.js. Uitgangen (U1e): trap → de open stad (Walk3D). Ligging per station: 'tunnel',
// 'viaduct' of 'cutting' (U3: open ingraving, trap omhoog). Zie docs/U1-PLAN.md en docs/U3-PLAN.md.
import * as THREE from 'three';
import { Tick } from '../state/Tick.js';
import { CONFIG } from '../config.js';
import { LineWorld, HALF, EXIT_X, TRANSFER_X, crossSection } from './LineWorld.js';
import { installTransfers, fromLine } from './LineTransfers.js';
import { LineSurroundings } from './LineSurroundings.js';
import { LineCrowd } from '../people/LineCrowd.js';
import { clock } from '../state/Clock.js';
import { TrainModels } from '../metro/TrainModels.js';
import { leaveU8 } from '../metro/Place.js';
import { eta, ride as rideText } from '../metro/Display.js';
import { LineTrain, DepartureBoards, trackZ, platformSide, DOOR_OFFSETS, HALF_LEN, INSIDE_W, ALL_TRAINS, WORLDS, blocked, trackClear } from './LineTrains.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LIVE = [];   // LIVE: het beeld-werk van elke lijn

/**
 * Runtime voor één lijn. stations = de stations van de lijnwereld (LineWorld); godStations = welke het GOD-menu
 * toont (U3: alleen de eigen tak); withTrains/transfers/surroundings schakelen U1b/U1c/U1d-onderdelen in.
 */
export function createLine({ line, stations, godStations = stations.filter(s => !s.shared), withTrains = true, transfers = false, surroundings = false, label = `New: ${line.id}`,
  route = stations, zones = null, dfiRows = 2, trainsPerDir = 1, guests = [], template = null, decor = null, dirs = [1, -1] }) {
// S-Bahn (Fase 45b): guests = [{ line, perDir }] = andere lijnen met eigen treinen op dit spoor (S3/S7/S9 op de
// Stadtbahn); template = eigen treinmodel (functie → Object3D, bv. BR 481) in plaats van het Blender-HK-model;
// decor = (world, stations) → { update(player, active), status() } (Fernbahnverkeer).
// U3b: route = de haltes van de eigen treinen (U3: 24, ook over het U1-spoor); zones = de lijnwerelden waar ze
// doorheen rijden. Treinen van andere lijnen die door déze wereld rijden ("gasten") stoppen hier ook.
const ID = line.id;
/** Alle treinen die door deze lijnwereld rijden: eigen treinen + gasten (U3-treinen op de U1). */
const relevant = () => ALL_TRAINS.filter(t => t.zones.some(z => z.id === ID));
const isGuest = t => t.line.id !== ID && !line.ring;   // Ring: de S42 is een volwaardige tegenrichting
/** Het station van deze wereld waar de trein nu staat (of null). */
const localStation = t => { const r = t.stations[t.currentIndex]; return stations.find(s => s.id === r?.id && !s.shared) || null; };
let game = null, world = null, trains = [], boards = null, surround = null, deco = null, crowd = null, crowdAt = 0, rest = 0;
const status = { installed: false, enters: 0, leaves: 0, model: withTrains ? 'laden' : 'geen treinen', boardings: 0, alightings: 0 };

const onLine = p => p?.__line === line.id;
const openAir = st => st.kind !== 'tunnel';

/** Zet de speler op het perron van station `index` (GOD-menu; later ook overstappen). */
function enter(index, { side = 1, dx = -10, at = null, below = false } = {}) {
  const st = stations[clamp(index | 0, 0, stations.length - 1)], p = game.player;
  if (!below && !st.shared && globalThis.BerlinWalk3D?.open?.(ID, st.index)) return;   // this station stands in the open city (CityPlatforms.js)
  leaveU8(p);
  const cs = crossSection(st.layout), band = cs.walk.length === 1 ? cs.walk[0] : cs.walk[side > 0 ? 1 : 0];
  p.__line = line.id; p.__lineStation = st.index; p.__lineOpenAir = openAir(st);
  // Na een overstap: naast het overstaptrapgat (het perron op kijkend).
  const ez = at === 'exit' ? transferZ(cs) : null;
  const tz = at === 'transfer' ? transferZ(cs) : at === 'exit' ? ez : (band[0] + band[1]) / 2;
  if (at === 'transfer') dx = TRANSFER_X + 6.5;   // tussen de kapstaanders (−15, −7) en zuilen (−13,5)
  if (at === 'exit') dx = st.kind === 'cutting' ? EXIT_X - 5.2 : EXIT_X + 5.8;   // voorbij de open kant van de trap (tunnel/viaduct: net achter de zuil op 22,5)
  p.position.set(st.x + dx, line.origin.y + CONFIG.player.eyeHeight, line.origin.z + tz);
  p.yaw = at === 'exit' && st.kind === 'cutting' ? Math.PI / 2 : -Math.PI / 2; p.pitch = 0;   // langs het perron, richting het laatste station (rug naar de trap)
  world.prime(st.index);
  stopRide(p);
  // Treinen naar dit station halen, zodat je niet lang hoeft te wachten (eindpunt: alleen de vertrekkende).
  const now = performance.now() / 1000;
  for (const t of relevant()) {
    const ri = t.routeIndex(st.id); if (ri < 0) continue;
    if (!trackClear(t, st.x - t.direction * CONFIG.train.approachDistance, relevant())) continue;
    if (t.timeline.recenterNear(ri, (t.direction > 0 ? 3 : 9) + (isGuest(t) ? 26 : 0))) { t.door = 0; t.lastRecenter = now; t.place(); }
  }
  status.enters++;
  if (!at) game.ui?.notify?.(`${ID} · ${st.name}`);
}
// Midden van het tweede perron (zijperrons) of het middenperron: daar liggen uitgang- en overstaptrap.
const transferZ = cs => (cs.walk.length === 1 ? 0 : (cs.plat[1][0] + cs.plat[1][1]) / 2);

/** Verlaat de U1 en zet de speler terug op de U2 (standaard Wittenbergplatz, de overstap). */
function leave(u2Id = 'wittenbergplatz') {
  const p = game.player;
  clearLine(p);
  const s = game.stations.find(x => x.id === u2Id) || game.stations[0];
  p.position.set(2.75, CONFIG.player.eyeHeight, s.z); p.yaw = p.pitch = 0;
  game.world?.update?.(s.z);
  game.ui?.notify?.(`U2 · ${s.name}`);
}
function clearLine(p) { stopRide(p); p.__line = null; p.__lineStation = null; p.__lineOpenAir = false; status.leaves++; }
function stopRide(p) { if (p.__lineTrain) p.__lineTrain.rider = false; p.__lineTrain = null; p.__lineRide = null; }

// Bewegingsvector uit de joystick (zelfde formule als de rest van het spel).
function inputMove(p, delta) {
  const f = p.input.moveY, s = p.input.moveX;
  if (Math.hypot(f, s) < 0.02) return null;
  const k = CONFIG.player.speed * delta / Math.max(1, Math.hypot(f, s));
  return [(s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * k, (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * k];
}
const nearDoor = (ox, w = 0.75) => DOOR_OFFSETS.some(d => Math.abs(ox - d) < w);

// Instappen: vanaf de perronrand richting spoor lopen, terwijl daar een trein met open deuren staat.
function tryBoard(p, st, lz, nz) {
  if (p.air) return false;   // not with a jump (Jump.js)
  const cs = crossSection(st.layout);
  for (const t of relevant()) {
    if (!t.boardableAtStation(st)) continue;
    const tz = cs.tracks[t.direction > 0 ? 1 : 0], side = platformSide(st, t.direction);
    // Duw je over de rand richting dit spoor?
    if (!(side > 0 ? nz < lz && tz < lz : nz > lz && tz > lz)) continue;
    const ox = p.position.x - t.x;
    if (Math.abs(ox) > HALF_LEN || !nearDoor(ox)) continue;
    p.__lineTrain = t; t.rider = true; p.__lineRide = { ox, oz: side * (INSIDE_W - 0.05) };
    status.boardings++;
    game.ui?.notify?.(`${t.line.id} towards ${t.timeline.terminusName}`);
    return true;
  }
  return false;
}

let closedHinted = false;
// Lopen: binnen het perron van het huidige station; sporen niet oversteken; trapgat ontwijken.
function move(p, delta) {
  const mv = inputMove(p, delta); if (!mv) return;
  const [mx, mz] = mv;
  const st = stations[p.__lineStation], cs = crossSection(st.layout);
  const lz = p.position.z - line.origin.z;
  const band = cs.walk.reduce((b, w) => (Math.abs(lz - (w[0] + w[1]) / 2) < Math.abs(lz - (b[0] + b[1]) / 2) ? w : b));
  if ((lz + mz < band[0] || lz + mz > band[1]) && tryBoard(p, st, lz, lz + mz)) return ride(p, 0);
  const nx = clamp(p.position.x - st.x + mx, -HALF + 0.8, HALF - 0.8), nz = clamp(lz + mz, band[0], band[1]);
  const ez = transferZ(cs);
  if (st.transfer && Math.abs(nx - TRANSFER_X) < 3.1 && Math.abs(nz - ez) < 1.0) {   // overstaptrap (U1c)
    if (!st.transfer.closed) { fromLine(st); return; }
    if (!closedHinted) { closedHinted = true; game.ui?.notify?.(`Übergang ${st.transfer.label || st.transfer.line} · ${st.transfer.note || 'that line comes later in the game'}`); }
    return;   // U3c: afgesloten (U7/U9/Ring nog niet gebouwd) → hek houdt je tegen
  }
  if (Math.abs(nx - TRANSFER_X) > 5) closedHinted = false;
  if (Math.abs(nx - EXIT_X) < 3.4 && Math.abs(nz - ez) < 1.3) {         // uitgangstrap (U1e)
    // Alleen via de open kant de trap op/af; de leuningen houden je verder tegen.
    // Tunnel/viaduct: trap omlaag, open kant +x. Ingraving (U3): trap omhoog, open kant −x.
    const lx = p.position.x - st.x;
    if (st.kind === 'cutting' ? (lx < EXIT_X - 2.4 && Math.abs(nz - ez) < 0.95 && nx > lx) : (lx > EXIT_X + 2.4 && Math.abs(nz - ez) < 0.95 && nx < lx)) toStreet(st);
    return;
  }
  p.position.x = st.x + nx; p.position.z = line.origin.z + nz; p.position.y = line.origin.y + CONFIG.player.eyeHeight;
}

// Uitgang (U1e): de trap → de open stad (Walk3D), bij de ingang van dit station. Terug sta je boven aan de trap op het perron.
function toStreet(st) {
  if (!game.goOutside) return; status.exits = (status.exits || 0) + 1;
  const ex = st.exit;   // eigen straatpunt (S-Bahn: halte ligt op het viaduct)
  game.goOutside({ line: line.id, name: st.name, returnKind: 'line', lineId: line.id, stationIndex: st.index, lat: ex?.lat ?? st.lat, lng: ex?.lon ?? st.lon });
}

// Meerijden: je loopt in de trein (lokale plek ox/oz), de trein neemt je mee. Uitstappen bij een open deur.
function ride(p, delta) {
  const t = p.__lineTrain, r = p.__lineRide, mv = delta > 0 ? inputMove(p, delta) : null;
  if (mv) {
    const nz = r.oz + mv[1];
    const st = localStation(t);
    if (st && !p.air && Math.abs(nz) > INSIDE_W && t.boardableAtStation(st) && Math.sign(nz) === platformSide(st, t.direction) && nearDoor(r.ox, 0.8)) {
      // Uitstappen: op de perronrand naast deze deur.
      const cs = crossSection(st.layout), tz = cs.tracks[t.direction > 0 ? 1 : 0], side = Math.sign(nz);
      const band = cs.walk.reduce((b, w) => (Math.abs(tz - (side > 0 ? w[0] : w[1])) < Math.abs(tz - (side > 0 ? b[0] : b[1])) ? w : b));
      stopRide(p); status.alightings++;
      p.position.z = line.origin.z + (side > 0 ? band[0] + 0.15 : band[1] - 0.15);
      p.position.x = clamp(p.position.x, st.x - HALF + 0.8, st.x + HALF - 0.8);
      p.__lineStation = st.index;
      game.ui?.notify?.(`${ID} · ${st.name}`);
      return;
    }
    r.ox = clamp(r.ox + mv[0], -HALF_LEN + 0.7, HALF_LEN - 0.7);
    r.oz = clamp(nz, -INSIDE_W, INSIDE_W);
  }
  // Rijdt de trein een andere lijnwereld in (U3 → U1-spoor bij x = 262 en terug)? Dan neemt die lijn de speler over.
  const zone = t.trackZone(t.x), x = t.x + r.ox, origin = zone.origin || line.origin;
  if (zone.id !== ID && WORLDS[zone.id]?.api) WORLDS[zone.id].api.adopt(p, x);
  if (line.ring && Math.abs(x - p.position.x) > 1000) { world.primeAll(world.indexOf(x)); status.seam = (status.seam || 0) + 1; }   // Ring: rond de naad
  p.position.x = x; p.position.z = origin.z + t.zoneZ(zone, x) + r.oz;
  p.position.y = origin.y + CONFIG.player.eyeHeight;
}

/** Een meerijder komt vanuit een andere lijnwereld deze wereld binnen (U3b). */
function join(t) {
  const p = game.player; leaveU8(p); const i = world.indexOf(t.x); p.__line = ID; p.__lineStation = i; p.__lineOpenAir = openAir(stations[i]); world.prime(i); p.__lineTrain = t; t.rider = true; p.__lineRide = { ox: -2.7, oz: 0 }; p.yaw = t.direction > 0 ? -Math.PI / 2 : Math.PI / 2; ride(p, 0);
}
function adopt(p, x) {
  const i = world.indexOf(x);
  p.__line = ID; p.__lineStation = i; p.__lineOpenAir = openAir(stations[i]);
  world.prime(i);
  status.adopted = (status.adopted || 0) + 1;
}

// Treinen bewegen in dezelfde stap als de speler (eerst de trein, dan de meerijder → geen schokken).
// Alleen de actieve lijn beweegt treinen (één speler, één lijn tegelijk) → elke trein precies één keer per frame.
function updateTrains(p, delta) {
  const list = relevant();
  for (const t of list) {
    if (p.__lineTrain !== t && blocked(t, list)) { t.place(); continue; }   // wacht op de trein ervoor
    t.update(delta, { rider: p.__lineTrain === t });
  }
  if (!p.__lineTrain) {
    const now = performance.now() / 1000, st = stations[p.__lineStation];
    for (const t of list) t.maintain(t.routeIndex(st?.id), now, isGuest(t) ? { waiting: true, lead: 22, maxEta: 70, others: list } : { waiting: true, others: list });
  }
}

/** Eén stap van de speler op deze lijn (metro/Walking.js): eerst de treinen, dan de meerijder. */
function walk(p, delta) { updateTrains(p, delta); return p.__lineTrain ? ride(p, delta) : move(p, delta); }

// Treinmodel: het HK-model van de U2, of een eigen model (S-Bahn). Lukt het niet, dan gewone gele wagens.
async function loadTrains() { const t = template ? template() : await TrainModels.load('U2'); for (const tr of trains) tr.build(t); status.model = t ? (template ? t.name || 'eigen' : 'HK') : 'reserve'; }

/** Welke treinen je hoort (metro/Sound.js). */
const heard = p => relevant().filter(t => t.visibleIn(ID) || p.__lineTrain === t).map(t => ({ t, d: Math.abs((t.drawX ?? t.x) - p.position.x), yours: t === p.__lineTrain, at: t.x }));

/** Wat het scherm zegt (metro/Display.js): waar je bent, welke treinen komen, een korte uitleg. */
function display(p) {
  const t = p.__lineTrain, st = stations[p.__lineStation];
  if (t) { const tl = t.timeline; return rideText(tl, t.line.id, 'Get off at an open door.', tl.state === 'boarding' ? `Doors open · you can get off now · next stop ${tl.destinationName}.` : `Nächster Halt: ${tl.destinationName}.`); }
  const here = relevant().map(tr => [tr, tr.routeIndex(st.id)]).filter(([tr, i]) => i >= 0 && (tr.line.ring || (i + tr.direction >= 0 && i + tr.direction < tr.stations.length))), multi = new Set(here.map(([tr]) => tr.line.id)).size > 1;
  const deps = here.map(([tr, i]) => [tr, tr.etaToStation(i)]).sort((a, b) => (line.sbahn ? 0 : b[0].direction - a[0].direction) || a[1] - b[1]).slice(0, 4).map(([tr, s]) => `${multi ? tr.line.id + ' ' : ''}${tr.timeline.terminusName} ${eta(s)}`);
  return { name: st.name, status: deps.join(' · ') || ID, way: null, hint: here.some(([tr]) => tr.boardableAtStation(st)) ? 'Doors open · walk to a door and get on.' : hintFor(st) };
}
function hintFor(st) {
  const T = st.transfer, up = st.kind === 'cutting';
  if (T?.closed) return `Übergang ${T.label || T.line} (${T.note || 'not in the game yet'}) · wait for the ${ID} or take the stairs outside.`;
  if (T) return `Transfer ${T.label || T.line}: stairwell on the side of ${st.index > 0 ? stations[st.index - 1].name : line.ring ? stations.at(-1).name : 'the tunnel end'}.`;
  if (!withTrains) return `${ID} trains coming soon · take the stairs outside (Ausgang).`;
  if (st.embank) return `Above-ground station · wait for the ${ID} or take the stairs outside (Ausgang).`;
  if (line.ring) return `Ringbahn · wait for the S41 ↻ or S42 ↺ or take the stairs ${up ? 'up' : 'down'} (Ausgang).`;
  if (line.sbahn) return st.kind === 'tunnel' ? 'Nord-Süd tunnel · wait for the S-Bahn or take the stairs up (Ausgang).' : up ? 'S-Bahn in an open cutting · wait for the S-Bahn or take the stairs up to the street (Ausgang).' : 'S-Bahn on the Stadtbahn viaduct · wait for the S-Bahn or take the stairs down (Ausgang).';
  return st.kind === 'viaduct' ? `Hochbahn above the street · wait for the ${ID} or take the stairs outside (Ausgang).` : up ? `Open cutting · wait for the ${ID} or take the stairs up to the street (Ausgang).` : `Underground station · wait for the ${ID} or take the stairs outside (Ausgang).`;
}

function frame() {
  const p = game.player;
  if (onLine(p)) {
    // Door iets anders weggeteleporteerd (GOD → U2/U8/andere lijn, stad)? Dan zijn we niet meer op deze lijn.
    if (Math.abs(p.position.z - line.origin.z) > 40 || Number.isInteger(p.__u8FullStation) || p.__u8Area || p.activeTrain) clearLine(p);
    else {
      const i = world.indexOf(p.position.x);
      p.__lineStation = i; p.__lineOpenAir = openAir(stations[i]);
    }
  }
  const active = onLine(p), now = performance.now(); if (!active && now < rest) return; rest = active ? 0 : now + 2000;   // een lijn waar je niet bent: af en toe kijken of ze opgeruimd kan worden
  world.update(p.position.x, active);
  surround?.update(p, active, p.position.x);
  if (active) {
    const list = relevant();
    for (const t of list) t.group.visible = !t.timeline.hold && t.visibleIn(ID) && Math.abs((t.drawX ?? t.x) - p.position.x) < 260;
    // Meerijden richting een andere lijnwereld: die alvast opbouwen, zodat de overgang naadloos is.
    const rt = p.__lineTrain;
    if (rt) for (const z of rt.zones) {
      if (z.id === ID) continue;
      const edge = Number.isFinite(z.from) ? z.from : z.to;
      if (Math.abs(rt.x - edge) < 170) WORLDS[z.id]?.world?.warm(edge);
    }
    boards?.update(p.__lineTrain ? null : stations[p.__lineStation], list, true);
  } else boards?.update(null, [], false);
  deco?.update(p, active);
  const dt = Math.min(0.1, (now - crowdAt) / 1000); crowdAt = now;
  crowd?.update(p, active, active ? relevant() : [], clock.minute, dt);
}

async function install() {
  for (let i = 0; i < 900; i++) {
    const g = globalThis.__berlinMetroGame;
    if (g?.player && g.scene && g.renderer && Array.isArray(g.u8Trains)) {
      const flag = '__line' + ID; if (g[flag]) return; g[flag] = true; game = g;
      world = new LineWorld(g.scene, line, stations);
      WORLDS[ID] = { world, line, api: { adopt, join, walk, heard, display } };
      crowd = new LineCrowd(world, line, stations);
      if (surroundings) surround = new LineSurroundings(world, line, stations);
      if (withTrains) {
        // U5 oost: lange lijn → meer treinen per richting, gelijk verdeeld over de route (blokbeveiliging houdt afstand).
        trains = [];
        for (let k = 0; k < trainsPerDir; k++) {
          const off = Math.round(k * (route.length - 1) / trainsPerDir);
          // Ringbahn: dirs = [1] (S41 rijdt alleen met de klok mee; de S42 is een gast in de tegenrichting).
          if (dirs.includes(1)) trains.push(new LineTrain({ line, stations: route, zones, direction: 1, startIndex: off, delay: 4 + k * 3 }));
          if (dirs.includes(-1)) trains.push(new LineTrain({ line, stations: route, zones, direction: -1, startIndex: route.length - 1 - off, delay: 10 + k * 3 }));
        }
        // Gasten (S3/S7/S9): rijden door deze lijnwereld, verspreid tussen de eigen treinen.
        const own = zones || [{ id: ID, stations, origin: line.origin }];
        guests.forEach((gs, j) => { for (let k = 0; k < (gs.perDir || 1); k++) {
          const off = Number.isInteger(gs.start) ? gs.start : Math.round(((j + 1) / (guests.length + 1) + k / (gs.perDir || 1)) * (route.length - 1)) % (route.length - 1);
          const gd = gs.dirs || [1, -1];
          if (gd.includes(1)) trains.push(new LineTrain({ line: gs.line, stations: route, zones: own, direction: 1, startIndex: off, delay: 6 + j * 5 }));
          if (gd.includes(-1)) trains.push(new LineTrain({ line: gs.line, stations: route, zones: own, direction: -1, startIndex: route.length - 1 - off, delay: 12 + j * 5 }));
        } });
        for (const t of trains) { world.root.add(t.group); ALL_TRAINS.push(t); }
      }
      if (withTrains || dfiRows > 2) boards = new DepartureBoards(line, world.root, dfiRows);
      if (decor) deco = decor(world, stations);
      if (withTrains) void loadTrains();
      for (const t of trains) t.place();
      LIVE.push(frame); if (LIVE.length === 1) Tick.frame('Lines', { before() { if (Tick.away && Tick.stats.frames % 120) return; for (const f of LIVE) f(); } });
      if (transfers) installTransfers(g, { id: ID, stations, enter, sign: typeof transfers === 'object' ? transfers : null, detach: () => { if (onLine(g.player)) clearLine(g.player); } });   // U5: transfers = bord voor U2/U8
      status.installed = true;
      console.info(`[Metro] ${ID} ready`);
      return;
    }
    await Tick.sleep(150, 'boot.' + ID + 'Line');
  }
}

/** Test/GOD: direct in de trein van richting `dir` (+1 = naar het laatste station) bij station `index` stappen. */
function board(index, dir = 1) {
  enter(index);
  const t = trains.find(x => x.direction === dir), st = stations[game.player.__lineStation];
  if (!t) return false;
  const ri = t.routeIndex(st.id); if (ri < 0) return false;
  t.timeline.resetToApproachAt(ri, 0);
  t.timeline.z = st.x; t.timeline.state = 'boarding'; t.timeline.stateTime = 0; t.timeline.doorsOpen = true; t.door = 1;
  t.openSide = platformSide(st, dir); t.place();
  const p = game.player; p.__lineTrain = t; t.rider = true; p.__lineRide = { ox: -2.7, oz: 0 }; ride(p, 0);
  return true;
}

/** Test/console: `sec` spelseconden treinen vooruitspoelen (headless loopt het spel op ±1 beeld per seconde). */
function simulate(sec = 10) {
  const p = game.player; if (!onLine(p)) return false;
  for (let t = 0; t < sec; t += 0.1) { updateTrains(p, 0.1); if (p.__lineTrain) ride(p, 0); deco?.update(p, true, 0.1); }
  frame(); return true;
}

return {
  line, stations, godStations, enter, leave, board, simulate, exit: i => toStreet(stations[i ?? game.player.__lineStation]), surroundings: () => surround?.status() ?? null,
  get trains() { return trains; }, get world() { return world; }, relevant, adopt,
  status: () => ({
    ...status, crowd: crowd?.status() ?? null, onLine: onLine(game?.player), station: game?.player?.__lineStation ?? null, world: world?.status() ?? null,
    riding: game?.player?.__lineTrain?.id ?? null, dfi: boards?.key || null, decor: deco?.status?.() ?? null, line: game?.player?.__line ?? null, surroundings: surround?.status() ?? null,
    trains: relevant().map(t => ({ id: t.id, line: t.line.id, view: t.viewZoneId, track: t.trackZone(t.x).id, dir: t.direction, x: Math.round(t.x), state: t.state, at: t.currentIndex, door: +t.door.toFixed(2), visible: t.group.visible, units: t.units.length })),
  }),
  install: () => install().catch(e => console.error(`[Metro] ${ID} failed`, e)),
};
}
