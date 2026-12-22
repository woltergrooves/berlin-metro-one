# Berlin Life (voorheen Berlin Metro)

First-person 3D-simulatie van Berlijn: reizen met alle U-Bahnlijnen en de S-Bahn, de trap op de open 3D-stad in
(heel Berlijn, 1 op 1), winkels binnenlopen, werken, geld verdienen en een eigen leven opbouwen.
Gebouwd met Three.js, bedoeld voor iPhone en iPad (touchbediening).

Live: **https://berlin-metro-one.vercel.app** · roadmap en werkplan: `docs/ROADMAP.md` (Roadmap 4.0) · lijnplannen: `docs/U*-PLAN.md`, `docs/S-STADTBAHN-PLAN.md`.

Deze repository is de **enige broncodebasis**. Alle code en assets staan hier met lokale imports;
er wordt niets meer geladen van oude `berlin-metro-*.vercel.app`-adressen.

## Stand (22 december 2026)

| Onderdeel | Status |
|-----------|--------|
| Fase 1 — technische opschoning | ✅ centrale state, één save-formaat (`berlin-state-v2`), één portemonnee, één klok, één `BootSequence.js`, één `Tick` |
| Mijlpaal 0 — graphics (G1–G4) | ✅ prestaties, rendering-basis, materialen, stationsprofielen (53 U2/U8-stations), 3D-omgeving buitenstations · audio nog open |
| U2, U8 | ✅ de oorspronkelijke lijnen (Blender-stations, treinen, Alexanderplatz-hal) |
| U1 + U3 + U4 | ✅ U1 13 stations (viaduct, Oberbaumbrücke) · U3 tot Krumme Lanke (gedeeld spoor met de U1) · U4 5 stations |
| U5 | ✅ Hauptbahnhof ⇄ Hönow, 26 stations (bovengronds oost met echte omgeving) |
| U6 | ✅ Alt-Mariendorf ⇄ Kurt-Schumacher-Platz, 24 stations (noordstuk volgt na de echte heropening, zomer 2027) |
| U7 | ✅ Rudow ⇄ Rathaus Spandau, 40 stations |
| U9 | ✅ Osloer Straße ⇄ Rathaus Steglitz, 18 stations |
| S-Bahn Stadtbahn (Fase 45) | 🟡 deel a: Westkreuz ⇄ Ostkreuz, 14 stations op het boogviaduct met stationshallen, uitgangen naar vaste straatpunten · treinen (b), overstappen (c), omgeving (d) volgen |
| Overstappen | ✅ tussen alle U-lijnen (trapgat, of keuzevenster bij meerdere lijnen); S-Bahn-overstappen nog dicht |
| Open stad | ✅ heel Berlijn 1 op 1 in 3D: `docs/OPEN-WORLD.md` · winkels, mensen, werk en je flat staan in de wereld zelf, zonder menu's |
| Telefoon | ✅ echte smartphone-look: beginscherm met widgets, apps, dock (`PhoneSkin.js`) |
| GOD-menu | ✅ teleport naar elk station van elke lijn (lijnchips U1–U9 + S5, zoeken) |

Volgende stappen: `docs/ROADMAP.md`.

## Snel starten

```bash
npm install
npm run dev        # lokale ontwikkelserver
npm run build      # productiebuild in dist/
npm run preview    # build lokaal bekijken
npm run check:no-legacy-urls   # faalt als er nog een oude deployment-URL in de code staat
```

Vereist: Node.js 20 of nieuwer.

### Deployen op Vercel

Vercel-project `berlin-metro-one` (team wolter1), werkbranch `fase-1`. Vite-project: build `npm run build`,
output `dist`, geen environment-variabelen.

Afgeronde stappen gaan **direct naar productie** (geen previews; terugdraaien via een rollback in Vercel):

1. pushen naar `fase-1` en de build afwachten;
2. die build naar productie zetten (`target: production`);
3. **de hoofdlink controleren:** `berlin-metro-one.vercel.app` is handmatig vastgezet en schuift niet vanzelf mee.
   Zo nodig de alias opnieuw toewijzen aan de nieuwe deployment;
4. met `curl` controleren dat de hoofdlink de nieuwe code serveert.

## Projectstructuur

```
index.html              ← HTML-schil (boot-scherm, HUD, touchzones)
src/
  main.js               ← ingang van de game
  boot/BootSequence.js  ← de enige opstartvolgorde (vervangt de oude keten van 49 modules)
  state/                ← centrale state en de "eigenaars": Store, Tick, RenderBase, MaterialBase,
                          StationProfiles, Surroundings, SceneCache
  core/                 ← Game, PlayerController, InputController, motion
  world/                ← stations, treinen, WorldStreamer, Alexanderplatz (AlexanderHub)
  lines/                ← nieuwe lijnen: LineWorld (stations, tunnel, viaduct, Stadtbahn-bogen en -hallen),
                          LineRuntime (createLine), LineTrains (treinen + vertrekborden), LineTransfers,
                          LineSurroundings, GodTeleport, U1Line … U9Line, S5Line
  data/                 ← lijngegevens uit OpenStreetMap (u1.js … u9.js, s5.js)
  street/                ← Walk3D (buiten lopen), Exits, Places (winkels, portemonnee), Interior + SpaetiRoom + RoomKit (binnen)
  city/                  ← de open stad: tegels, verkeer, stations, kaart, mensen en dingen op straat (CityPoints)
  systems/              ← gameplay-systemen (U8, economie, gesprekken, telefoon, saves, …)
  ui/                   ← HUD
  vendor/               ← meegeleverde Three.js-hulpmodules (GLTFLoader, BufferGeometryUtils e.a.)
  styles/styles.css
public/assets/
  stations/             ← 53 Blender-stationsmodellen (.glb.gz) + stations.json
  trains/               ← BVG-treinen (HK voor U2/U1, H voor U8)
  actors/, props/       ← NPC's en stationsmeubilair
  surroundings/         ← OSM-pakketten voor de omgeving van bovengrondse stations
  places/               ← buurtpakketten per halte (196) voor `Places.js`
docs/                   ← ROADMAP (+ werkplan), FASE-1-PLAN, U1…U9-PLAN, S-STADTBAHN-PLAN, TESTRAPPORT, provenance.json
reference/              ← bevroren referentie: de originele JS uit de oude deployments
tools/consolidation/    ← testscripts (Playwright) en de lokale devserver
tools/g4/osm2pack.py    ← maakt omgevingspakketten uit OpenStreetMap
tools/places/osm2places.py ← maakt buurtpakketten (plekken rond elke halte) uit OpenStreetMap
```

## Wie is eigenaar van wat

Nieuwe code hoort bij één eigenaar; oude patches worden niet uitgebreid.

| Onderwerp | Bestand |
|-----------|---------|
| lichten, tone mapping, mist, hemel, kwaliteit laag/midden/hoog | `src/state/RenderBase.js` |
| materialen, stationstexturen | `src/state/MaterialBase.js` |
| uiterlijk per U2/U8-station | `src/state/StationProfiles.js` |
| 3D-omgeving buitenstations U2 | `src/state/Surroundings.js` |
| Alexanderplatz: trap, Verteilerebene, gang en trap naar de U8, uitgang | `src/world/AlexanderHub.js` |
| nieuwe lijnen | `src/lines/` + `src/data/<lijn>.js` (recept: data + `<Lijn>Line.js` met `createLine`, eigen gebied op de z-as, regel in `BootSequence`, `osm2places.py`-lijst, `GodTeleport.js` ORDER/COLORS, `<lijn>-test.mjs`) |
| Stadtbahnviaduct, -bogen en -hallen | `src/lines/LineWorld.js` (`archShell`, `stadtbahnHall`) |
| treinen en vertrekborden nieuwe lijnen | `src/lines/LineTrains.js` |
| GOD-teleportmenu | `src/lines/GodTeleport.js` (rest van het GOD-menu: `InspectorGodV3.js` + `GodMenuMobileFixV4.js`) |
| telefoon: inhoud / tab Stad / uiterlijk | `src/systems/Phone.js` / `CityPhone.js` / `PhoneSkin.js` |
| overstappen tussen lijnen | `src/lines/LineTransfers.js` |
| spelerslocatie in de save | Store-sectie `location` |
| wat je op een plek kunt doen, prijzen, Pfand, stempels, portemonnee, tas | `src/street/Places.js` (stand: Store-sectie `street`; plekken: `public/assets/places/`, gemaakt met `tools/places/osm2places.py`) |
| binnenkant van winkels en de flat | `src/street/Interior.js`, `SpaetiRoom.js`, spullen in `RoomKit.js` |
| mensen, pakketjes, posters, voordeur op straat | `src/city/CityPoints.js` |
| uitgangen van U2, U8 en Alexanderplatz | `src/street/Exits.js` (nieuwe lijnen: `LineRuntime.toStreet`) |
| timers en frame-hooks | `src/state/Tick.js` (geen eigen `setInterval`/`requestAnimationFrame`) |

### Alexanderplatz (`AlexanderHub.js`)

Vervangt het uiterlijk van vijf oude lagen (AlexanderConcourse, AlexanderplatzUpgrade, U8Alexanderplatz,
AlexanderTransitionFix, AlexanderTransferOverlay). Die blijven geladen omdat lopen, de U8-hal en de
U8-trein eraan hangen, maar alles wat ze in de trap, de hal, de gang en de trap naar de U8 neerzetten
wordt verborgen en opnieuw gebouwd:

- U2-kant crème tegels met rood, U8-gang groene tegels (zelfde kleuren als de stationsprofielen);
  terrazzovloer, plafondpanelen, TL-lijnen, glazen balustrade rond het trapgat, winkels en kaartautomaten;
- één BVG-bordenset uit één textuur-atlas, hoog onder het plafond (niet meer midden in de doorgang);
- een echte uitgangstrap naar het plein met daglicht, U-Bahn-paal en de Fernsehturm (dag/nacht);
  bovenaan sta je in de open stad;
- trappen hebben echte treden; de loophoogte in `PlayerConcoursePatch` is lineair en loopt gelijk met de treden;
- alles per materiaal samengevoegd: weinig draw calls voor het hele gebied.

Console: `BerlinAlexHub.status()`, `BerlinAlexHub.showOld(true)` (oud tonen om te vergelijken).
Test: `tools/consolidation/alex-shots.mjs <url> <map> [kwaliteit] [uur] [blikken]`.

## Testen

De testscripts in `tools/consolidation/` draaien de game headless (Playwright, iPad-formaat):

| Script | Wat |
|--------|-----|
| `probe3.mjs` | regressierun over de hele game (draai met `QUALITY=laag`) |
| `alex-shots.mjs` | Alexanderplatz: blikken langs trap, hal, gang, U8 en uitgang + loopproef |
| `u1-shots.mjs`, `u1-trains.mjs`, `u1-transfer.mjs` | U1: stations, treinen, overstappen |
| `u3c-test.mjs`, `u4-test.mjs`, `u5o-test.mjs`, `u6-test.mjs`, `u7b-test.mjs`, `u9-test.mjs` | per lijn: stations, treinen, overstappen, uitgangen (env `SKIP=1` / `NORIDE=1`); oudere scripts verwachten soms nog hekken die inmiddels open zijn |
| `s5-test.mjs` | S-Bahn Stadtbahn: stations, hallen, dichte overstappen, uitgang |
| `god-tp-test.mjs` | GOD-teleportmenu |
| `phone-test.mjs <url> <map> [toestel]` | telefoon: beginscherm, alle apps, terug, sluiten |
| `u8-sight.mjs` | U8: alleen het eigen station zichtbaar |
| `g2-shots.mjs`, `g3b-shots.mjs`, `g4-shots.mjs` | graphics-stappen |

Lokale server zonder npm: `node tools/consolidation/devserve.mjs <repo> <three.js-map> 4180`.
Praktijktests op iPhone/iPad horen bij iedere release.

## Externe diensten

| Dienst | Waarvoor |
|--------|----------|
| `three` (npm, 0.186.1) | 3D-engine |
| v6.bvg.transport.rest | BVG-dienstregelinggegevens |
| nominatim.openstreetmap.org, OpenStreetMap | locaties, lijn- en omgevingsdata |
| Wikimedia Commons, freesound.org | enkele geluiden/afbeeldingen |

Er zijn geen betaalde diensten.

## Bekende punten

- Overstappen tussen lijnen is een sprong met fade, nog geen doorlopende gang.
- Treinen op U5–U9 gebruiken nog het HK-model (echt: Großprofil); de S-Bahn heeft nog geen treinen.
- Modules die ook in de oude live game nooit laadden (404 of syntaxfout, o.a. `Phase845V1.js`) zijn
  bewaard in `docs/inactive-in-live-game/`.
