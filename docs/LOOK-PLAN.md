# Look & life (22 Dec 2026)

> 22 Dec 2026: `StreetLife.js` and the Kottbusser Tor pack are replaced by the open city, see `OPEN-WORLD.md`.

One pass over how the game looks, moves and sounds. Owners:

| What | Owner |
|---|---|
| Human figures: models, gait, poses, tints, contact shadow | `src/people/People.js` |
| Who has a figure right now; self-walking people (`Walker`) | `src/people/Crowd.js` |
| Passengers on U1, U3–U7, U9, S-Bahn (platform, boarding, riding) | `src/people/LineCrowd.js` |
| U2 / U8 passenger behaviour (positions only, no geometry) | `NpcSystem.js`, `U8PassengerFlowV2.js` |
| Sky, street surfaces, façades, trees | `src/state/Outdoor.js` |
| Sun by the clock, still sun shadow (medium), fog, quality | `src/state/RenderBase.js` |
| Kotti: passers-by, traffic, shop signs, doors | `src/street/StreetLife.js`, cars `Vehicles.js` |
| Inside a Späti | `src/street/SpaetiRoom.js` |
| Screen: station sign, departure board, hints, credits | `src/ui/HudSkin.js` |
| Footsteps, hum, street, stop announcements | `src/systems/Ambience.js` |

Rules
- Materials with `userData.outdoor` or `userData.people` keep their own values (MaterialBase skips them).
- `BlenderStationsV1.hide()` hides old meshes near U2/U8 stations; groups named `Person_…` / `Passenger` are kept.
- The walk pack stores heights in **decimetres**; `Walk3D.build` converts before `buildPack` (until 22 Dec houses were 10× too tall).
- Façade sheet: row 0 = shops and doors (street level only), rows 1–7 repeat above.
- Quality: Low = no shadows, no environment light. Medium = still sun shadow, renewed after 7 m. High = live shadows.
- New neighbourhood: `osm2walk.py` → `osm2routes.py` → entry in `SPOTS` (Walk3D.js).

Console: `BerlinDev.Crowd.status()`, `BerlinDev.People.status()`, `BerlinWalk3D.status()`, `BerlinDev.Ambience.status()`.
