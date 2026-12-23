# Open-air stations in the open city — design (approved by the player, 23 Dec 2026)

**Why.** Trains already run above ground to the real timetable (`CityRail.js`), but as plain boxes, and getting off throws you into a separate station world with imitation surroundings. The player wants the stations really to stand in the world and the trains above ground to run in real time.

**Goal.** An open-air station has no world of its own any more. From the street you climb the stairs to a platform at its real place, with all of Berlin around it. Boards with real departures, benches, waiting people. The train you see coming is the train you board. Close by, trains have the good model with doors that open.

**Not a goal.** Tunnel stations stay as they are. No new lines, no new menus.

**Would make it a failure.** A black jump between street and platform; two versions of one station side by side for the player; iPad no longer smooth; old saves that no longer start.

**Approaches.**
1. *Platforms in the city (chosen).* One world, one train, real curves. Work: walking at height, stairs, furniture, boarding.
2. *Old station world with the city drawn behind it.* Rejected: its track is straight, the real track bends, so trains would leave the rails.
3. *Better imitation surroundings in the old world.* Rejected: does not put the station in the world.

**Facts.** 74 open-air platforms in the game (U1 8, U2 7, U3 6, U5 9, S5 14, S41 27, S2 3). For 53 the outline from OpenStreetMap is in the tiles (`meta.pl`); for 21 it follows from the track.

**Rounds, one chat each.** 1 engine + U1 and U2 on the viaduct · 2 Stadtbahn · 3 Ring · 4 U3, U5, the rest. A station that is not done yet keeps its old world; a list in one place says which are done.

**Left to the builder.** Furniture layout, stair shape, how many people, distance at which the good train model appears (keep the frame budget: 600,000 triangles, 200 draw calls).

**Rules that hold.** Game text English, BVG lettering German, BVG look stays, names never cut off, everything follows from clock and place (later multiplayer). No test rounds by playing; code check, build and loose pictures; say what was not looked at.
