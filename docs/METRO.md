# The metro in code

Rebuilt on 24 December 2026 (roadmap 13f). Before that the U2, the U8 and Alexanderplatz were about sixty files that corrected each other (`Phase…`, `…FixV2`). Now every subject has one owner. A new wish goes into the file that owns it; never add a file that corrects another one.

## Who does what (`src/metro/`)

| Subject | File |
|---|---|
| puts everything together, in a fixed order | `Metro.js` (the game calls `walk`, `update` and `sound`, `core/Game.js`) |
| where you are below ground | `Place.js` |
| where your feet can go, which train you are in | `Walking.js` |
| Alexanderplatz: stairs, hall, passage, exit | `Hub.js`; the man with the scarf: `Hoff.js` |
| the other stairs, and what happens at the top | `ExitStairs.js`, `Exits.js` |
| stations from Blender | `StationModels.js` (looks per station: `state/StationProfiles.js`) |
| ticket machine, bottles, bottle machine | `PlatformObjects.js`; the rules and the save: `Tickets.js` |
| a train: when | `TrainTimeline.js`; the train you see: `Train.js`, `u2/Train.js`, `u8/Train.js`; the model: `TrainModels.js` (also for the city and the other lines) |
| what you see along a line | `u2/World.js`, `u8/World.js`; sign: `u2/DepartureBoard.js` |
| people | `u2/Passengers.js`, `u8/Passengers.js` (figures: `src/people/`) |
| texts on the screen | `Display.js` |
| sounds | `Sound.js` |
| building blocks | `Kit.js` (many pieces, one mesh), `Paint.js` (colours, signs), `Rest.js` |

U1, U3 to U7, U9 and the S-Bahn: `src/lines/`, each its own area. The menu for testing: `src/ui/GodMenu.js`.

`src/lines/Kreuze.js` (26 Dec 2026): Ostkreuz, Südkreuz and Gesundbrunnen look like themselves, on the Ring and on the lines that cross it. `KREUZ` = one entry per line and station; it replaces the standard roofs and, in a cutting, the slope on the wide side. Pictures: `tools/life/room.mjs <out> ok1 ok2 ok3 sk1 sk2 sk3 gb1 gb2 gb3 gb4`.

## With the open city

- `Exits.js` hands you over at the top of the stairs (`game.goOutside`), `Walk3D.platform()` brings you down.
- `Tick.away` is true while you are in the city: then nothing of the metro is calculated or drawn.
- Trains above ground in the city use the same `TrainModels.js`.

## Why it is quick, and how to keep it so

- `Rest.js`: `sleeper(group)` costs nothing while it is hidden; `still(group)` is for what never moves.
- Two stations each way exist, and only the ones within sight are drawn.
- No own `setInterval` or `requestAnimationFrame`; everything runs through `Metro.update` or `Tick.js`. No MutationObserver on the whole document.
- MaterialBase recognises materials by the names of meshes and materials: keep a name when you move something, or check the picture.

## Discovery (`src/city/Discovery.js`)

Also rebuilt on 24 December 2026. It was a menu per station from the days of Street View. Now you find things by walking there: questions at places (`src/data/discoveries.js`), posters with work (`Stories.js`), and the app Discover (`src/phone/DiscoverPage.js`) that lists what is near and shows the way. Save section `discovery`; an older save brings along what was solved.
