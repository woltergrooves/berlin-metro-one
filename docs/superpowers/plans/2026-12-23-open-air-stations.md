# Open-air stations, round 1 (U1 + U2 on the viaduct) — implementation plan

> For agentic workers: executed natively (superpowers:executing-plans), task by task.

**Goal:** the 14 elevated platforms of U1/U3 and U2 stand in the open city; you walk up to them, wait, board and get off there.
**Architecture:** a build tool turns platform outlines + tracks into `platforms.json`; `CityPlatforms.js` draws them and knows where you can stand (a "perch" of Walk3D, like the roofs); `CityTrains.js` draws the good train model near you from the positions `CityRail.js` already works out; every way onto one of these platforms is led to the city.
**Tech:** Three.js r186, no new packages. **Spec:** `docs/superpowers/specs/2026-12-23-open-air-stations-design.md`

## Global constraints
Game text English, BVG lettering German, BVG look; names never cut off; everything from clock and place; old saves keep working; 600,000 triangles / 200 draw calls as the aim; no playing tests — code check, `node` checks, build, loose pictures.

## Review focus
1. The city does not load → you must not hang between worlds: old platform as fallback.
2. Pressing Get on while the doors close → you stay on the platform, never fall on the track.
3. Last train gone → board says when the first one goes, no "wait" button for hours.
4. Riding from a tunnel to an open-air stop and on into a tunnel (U1 Wittenbergplatz, U2 Senefelderplatz).
5. Save made on such a platform opens on that platform.

## Tasks
- [ ] **1 Data** `tools/city/build_platforms.mjs` → `public/assets/city/platforms.json`: per station `{ line, i, n, p: [{ s: [[x, z, y, nx, nz, a, b], …] every 3 m (track point, floor height, normal to the platform, inner and outer edge from the track), t: [[line index, stop index, side]], st: [{ u, d, v0, v1, len, open }] }] }`. Check in node: 14 stations, every platform has a track, edges ≥ 1.42 m from both tracks, every open staircase ends on yard/pavement/green/path.
- [ ] **2 Trains** `CityRail.js`: U-Bahn 8 × 12.45 m, standing with its middle at the stop; `units(o)`; `Timetable.door(l, P, t)` 0…1. `CityTrains.js`: instanced HK model for at most 5 units near the eye, doors on the platform side, destination film.
- [ ] **3 Platform** `CityPlatforms.js`: drawing (floor, edge line, stairs, posts, roof, hall, name boards, live departure board, furniture, waiting people), standing (`stand`, `resolve`, height on stairs), feet of stairs from the street.
- [ ] **4 Walk3D** perch, boarding by walking through an open door or the button, walking about in the train, getting off onto the platform, "Wait for the train" (`Timetable.skip`), clock follows the timetable on a platform (`RealService`).
- [ ] **5 Ways in** `platform()`, `goUnder`, `toPlatform`, `LineRuntime.enter`, a watch for everything else (GOD, transfers, a train of the metro world that stops there); `SpawnPoint.here()`.
- [ ] **6 Look and finish** pictures of all 14 from platform and street, repair; docs, STATUS, push, deploy.
