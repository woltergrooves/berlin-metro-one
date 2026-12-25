# Museums with real paintings (roadmap 19b, 25 Dec 2026)

Two houses to walk through: the Gemäldegalerie (`gg`, 30 works, door in district `kulturforum`) and the Alte Nationalgalerie (`ang`, 28 works, door in district `mitte`). Every painting has its true size.

## Where the pictures come from
- Only the online collection of the Staatliche Museen zu Berlin (search.smb.museum), only pictures marked **Public Domain Mark 1.0**, only makers who died at least 70 years ago. Never copy the texts of the museum. The credits name the source.
- `tools/museum/smb.py find | show | build` does it: `build gg` turns `tools/museum/gg.json` into `public/assets/art/<id>.webp` (up to 1600 px), `<id>_s.webp` (320 px) and `src/museum/gg.works.js`. It refuses what is not free. Never edit `*.works.js` by hand.
- Left out on purpose: works with naked children (Caravaggio's Amor, Raphael, putti), war losses, Böcklin's Isle of the Dead (its photo is CC BY-SA), living artists.

## Files in `src/museum`
| File | What |
|---|---|
| `index.js` | `ticket(ctx, 'gg' or 'ang', door)` for a district; fetches the rest only at the door |
| `tickets.js` | days, hours, special days, price, one ticket a day |
| `gg.plan.js`, `ang.plan.js` | rooms, doors, benches, guards' places, hours, price |
| `voices.js` | guards, visitors, desk, house facts |
| `Gallery.js` | the engine: walking, what is drawn, hanging, too close, closing time |
| `Shell.js`, `Frames.js`, `Pictures.js`, `Look.js`, `Folk.js` | walls and ceilings · frames · loading pictures · looking closer · people and sound |
| `gg.js`, `ang.js` | what only one house has; `about` ties visitors' lines to works |

## Good to know
- Add a work: a line in the json with `room` and `wall`, then `build`. The engine spreads the works of a wall and warns when it is too full.
- Only the rooms you can see are drawn; at most four sharp pictures are in memory.
- Saved in the save of the district: `art = { gg: [ids looked at], ang: [ids], day: { gg: dayNumber } }`.
- For the art theft (24e): `cm` is the true size of the picture, a small panel fits under a coat.
- One level each; the real houses have more rooms and the Nationalgalerie has three floors (the boards say so). Room sizes, wall colours and doors are a free choice.
- Pictures without the city: `node tools/museum/look.mjs <repo> <three> <out> '[{"m":"gg","at":[x,z],"yaw":0}]'`.
- Not built: the cloakroom takes nothing from you, guards do not mind food in your hand, no audio guide.
