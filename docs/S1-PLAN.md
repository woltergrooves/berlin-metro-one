# S1 to Schöneberg (roadmap 29, 25 Dec 2026)

Anhalter Bahnhof ⇄ Yorckstraße (Großgörschenstraße) ⇄ Julius-Leber-Brücke ⇄ Schöneberg. Data `src/data/s1.js` (OpenStreetMap relation 1929070), line `src/lines/S1Line.js`, own area z = −8600 (next free: −9200, but the open city begins at −9000: ask first).

- **Transfers:** Anhalter Bahnhof ⇄ Nord-Süd-Bahn, Großgörschenstraße ⇄ U7 and S2 (choice), Schöneberg ⇄ Ring (was closed). U7 Yorckstraße now asks: S2 or S1.
- **Open city:** `tools/city/add_s1.py` puts the four stations into `stations.json` (two places are new). Getting off an S1 near them brings you to this line, elsewhere to the Nord-Süd-Bahn as before.
- **New in LineWorld:** profile `{ city: 'altbau' }` for an open cutting between old houses.
- **Not looked at in the running game:** the ride itself, the signs at the changed transfers, the entrances in the street.
- **U6 to Alt-Tegel stays closed.** The BVG had said summer 2027; in December 2026 the press reported doubts about that date. When it opens: add the stations at the end of `src/data/u6.js` (index 24 and on).

Pictures: `tools/life/room.mjs <out> s1a s1b s1c s1d`.
