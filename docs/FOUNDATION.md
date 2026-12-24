# Foundation: time and owners

Roadmap step 8g. Block 1 (24 December 2026): time, owners, luck. Still to come: standing and bonds (2a), the director who decides what happens when (2b), facts and police (3).

**Run `node tools/owner/check.mjs` before every push**, next to the code check and `tools/economy/check.mjs`. It reads all of `src/` and tries the rules below without a page.

## Which clock?
| Word | Where | For |
|---|---|---|
| City clock | `cityClock` (`src/state/City.js`): `day`, `minute`, `weekday`, `date` | light, shops, crowds, timetable, what lies in the street |
| Real date | `season.today`, `season.md` … (kept in `city.date`) | season, weather, feasts, strike, task of the day |
| Own day | `clock.dayNumber` | your day number, rent |
| Lived day | `clock.livedDay` | story deadlines, the house, wear of memory, everything "per day" |
| Brake per job | `limit` (`src/state/Limit.js`) | everything that pays |
| Played time | `clock.played`, minutes, one a second | deliveries, rest between events, income while you play |

- **An own day** begins when the clock goes over midnight while you are there. Sleeping goes to the next time it is 8:00: in bed at 1:00 is still the same day.
- **A lived day** is a new own day and eight played hours since the last one. A hundred nights in a row are one lived day at most. Older saves start with all their days lived.
- **The date changes at 4:00 on the clock of the game**, so New Year's Eve does not break off. After more than an hour away it changes at once. Never use `new Date()` for a month or a feast.
- **Not playing is standing still.** Deliveries run on `clock.played` (`game.kurier.left()` = seconds left). Trains wait too when the game is in the background (`Timetable.js`).
- **Moving the clock:** `ctx.time(20)`, `c.time(20)` or `clock.pass(20)`. Nothing else, except sleeping and the timetable. With friends (`clock.shared`, step 14) `pass` does nothing.
- **Saving:** while time just passes the whole save is written at most every ten seconds, at every new hour and when the game closes. `SaveSlotBootV1` only copies it when something has changed.

## Whose is it?
> Do I take it with me when I walk away? **me.** Does it stay where it is, and does somebody else see it too? **city.** Does it only exist while we do something together? **group.** In doubt: me.

- `src/state/Owner.js` has a line for every section of the save. **A new section starts there**; `Store.js` refuses a name it does not know. `both` = has to be split in step 13f.
- What follows from date, clock and place is worked out, never saved.
- **`city.seed`:** a number for every city. The course of the market follows from it (`COURSES` in `Market.js`). Cities from before keep the old course.

## Luck
- `chance(place, name)` (`src/state/Chance.js`): the same for everybody in the same city on the same day.
- `look()`: only for what may differ on two screens.
- Never `Math.random()` in new code.

## The numbers in the check
`tools/owner/baseline.json` counts per file what is still wrong: luck per device, the clock of the device, jumps of the clock, writing in somebody else's save, your day number as the seed of the city. **A number may only go down, and a new file starts at nothing.** After cleaning up: `node tools/owner/check.mjs --keep`. `--all` shows every place. The old places are converted in block 5, before step 9b.
