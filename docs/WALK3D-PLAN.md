# Walk3D — walkable 3D neighbourhood (trial: Kottbusser Tor)

Started 2 Dec 2026. A trial of the alternative to Street View that was weighed in roadmap work plan E:
an own 3D city from OpenStreetMap that you walk through at street level. Street View stays; at Kottbusser Tor
the Ausgang now offers a choice.

## What is in the trial

- **Exit choice** at Kottbusser Tor (U1 and U8): *3D neighbourhood (beta)* · *Street View* · *Stay in the station*.
  Other stations are unchanged. Off switch: `localStorage 'berlin-walk3d' = '0'`.
- **Data:** `public/assets/walk/kottbusser-tor.json` (≈240 KB) from `tools/walk/osm2walk.py` —
  © OpenStreetMap contributors (ODbL). Real street plan (not straightened), radius 330 m around the U1 stop node.
  Axes: x = east, z = south, origin = U1 Kottbusser Tor (`src/data/u1.js`).
- **Built by** `src/street/Walk3D.js` (only owner) with `Surroundings.buildPack` for buildings, green, trees and the
  Fernsehturm, plus:
  - carriageways / pavements / traffic islands from `area:highway`, kerbs, fences (rails + posts), walls, hedges;
  - the NKZ and other bridging buildings with an underside (you walk underneath);
  - the U1 Hochbahn along the real line: deck, main and rail girders, cross girders, column pairs; the station hall
    comes from OSM (layer 3); a yellow U1 runs in and out every 150 s;
  - 10 U-Bahn entrances (A–K): U8 stair openings with railings and step edges, blue U signs;
  - lamps (glow at night), benches, bins, bike stands, traffic lights, hydrants, bus stop poles from OSM;
  - names of shops, cafés, bars, Spätis nearby (10 pooled labels within 34 m).
- **Walking:** own movement while `player.__walk3d`; collisions against ground-floor buildings, fences/walls,
  viaduct columns and U8 railings (grid of 8 m, 7 189 segments; sub-steps of 0.15 m, never through a wall).
- **Back underground:** U8 stairs (B C D E F K) → U8 platform; U1 stairs (A G H J) → U1 platform at the exit.
  Bottom bar: *Street View* (Google at the spot where you stand; "← U-Bahn" there returns to the station you came
  from) and *↓ U-Bahn*.
- HUD: STREET · Kottbusser Tor · "Kreuzberg · 3D neighbourhood" (CleanHudV1), sky/fog/light = open air (RenderBase).
- Leaves walk mode by itself after a teleport (GOD, phone). Pack disposed 60 s after leaving.
- Cost (headless): ≈24 draw calls, 140k–170k triangles, build ≈150 ms.

## Test

`tools/consolidation/kotti3d-test.mjs <url> <outDir>` → 20/20 (choice, arrival, HUD, labels, walking, wall
collision, night, entrance E → U8, U8 exit → 3D, entrance A → U1, Street View from 3D and back, stay, Street View
choice, Görlitzer Bahnhof without choice, GOD teleport ends walking, no errors). probe3 = baseline.

Console: `BerlinWalk3D.status()`, `.enter('U8' | 'U1')`, `.leave()`, `.teleport(x, z)`, `.streetView()`, `.entrances()`.

## Known / not yet

- Façades are the generic Berlin textures (Altbau/modern); NKZ recognisable by shape, not by its real façade.
- No stairs to climb, no interiors; shops are labels only (no buy/enter yet).
- No pedestrians or cars on the street yet; one train on the viaduct.
- Entrance direction = along the nearest road (from OSM), not checked against the real stair direction.

## If the trial works (player decides)

1. Gameplay in 3D: shops/Späti/café from StreetScreen as places you walk into (Fase 5/6 "dichtbij = actie").
2. Life: pedestrians and cars, sounds.
3. More neighbourhoods with the same tool (`osm2walk.py` + an entry in `SPOTS`): e.g. Warschauer Straße, Alexanderplatz.
