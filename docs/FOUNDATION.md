# Foundation: time and owners

Roadmap step 8g, done on 24 December 2026: time, owners and luck (block 1), names and bonds (2a), the director (2b), facts and police (3). The rest comes with later steps: who tells whom and the story (4, step 9), equal luck (5, before 9b), phone (6, 9d), prison (7, 9e), birthdays (8, 13g), a city of its own (9, 13f), together (10 and 11, 14 and 15).

**Run `node tools/owner/check.mjs`, `node tools/memory/check.mjs` and `node tools/regie/check.mjs` before every push**, next to the code check and `tools/economy/check.mjs`. It reads all of `src/` and tries the rules below without a page.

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

## What people think and know: `src/state/Memory.js`
The only file that writes a name, a bond, a fact or the record.

- **Name**, −40 … 140, one for each of the 21 districts. `c.rep(n)` changes the name where you are; `c.save.rep` reads it there. Work all over Berlin looks at `memory.best()`. At most +6 a day in a district, less the higher you stand. Good wears off by 0.15 a day, bad gets better by 1 after two quiet days. The limits 8, 25 and 55 stay.
- **Bond**, −6 … 12, one for each person. `m.bond++` goes on working: the number is wired to Memory (`memory.wire(object, key, id)`), also for Miro, Lea, Deniz (`relationship`) and the flatmates. Ten days away: −1, down to half of the best. A new kind of friend needs `wire`, never a number of its own.
- **Small or big.** Below weight 4 it only changes the name. From 4 on it is a fact: `c.deed('wallet', -5, { seen: c.seen() })`. Nobody saw it: nothing happens. Seen: the district knows on the second day (name × 2). `c.mend('wallet')` puts it right, once; before the second day nobody ever hears of it. Facts go after 14 days, big ones (7 and more) after 28.
- **Police:** they know a look, never a name. Whoever gets away leaves a report on the coat and hat (`memory.wanted()`); a patrol within 34 metres knows it for 14 days. Another coat or a cap from the wheel helps, when nobody is watching. Letters only come once you were stopped. Being stopped goes on the record (`memory.priors()` counts four settled weeks).
- Days are lived days.

## Who may come to you: `src/systems/Regie.js`, rules in `src/state/RegieRules.js`
- **Never more than one thing at a time.** Whatever comes to you by itself asks: `if (regie.may('scene', { … })) { regie.took('scene', { … }); … regie.over('scene'); }`. Sizes: danger, big, scene, small. Whoever may not just stands there; walking up to somebody is always allowed and never counts. People with a name may always say hello, except during a chase.
- **Budget:** four notices in ten played minutes, three scenes a lived day, two messages a day, three days and 35 minutes between two big moments. Rest: 90 seconds after danger or a scene, 180 after a fine, 30 after something small. After opening the game 45 seconds, after more than an hour away five minutes (story that lay ready: one).
- **Strangers do not use up the places of the story.** Pass `filler: true, ready: n` for anybody in the street. Without this rule the check loses half of the story.
- **Silent** while you talk, are chased, drive, work or play a match (`regie.watch`). People in your train may speak to you.
- **Messages and calls:** `regie.ask({ id, channel: 'mail', who, days, data })`; they wait their turn, also when the game is closed.
- **A talk is no way out:** you cannot begin one during a chase. One that was going on they let you finish, 90 seconds at most, and nothing runs on. If they break in, it comes again the next day.
- **Scenes that come back** (`c.later`, `E.later`) count in lived days, in the section `encounters`.
- **The story of the first weeks** (`src/life/`, roadmap 9): whoever stands there for it (`Stand` in `life/Talk.js`) has `own: true` and counts as story, not as a stranger. Every talk outside the street (a `Talker`) counts as `talk` in `regie.watch`. The rent for Rosa-Luxemburg-Platz goes into the glove box there (`life/First.js`, amount and limit from `HOMES.rosa`), and then `Week.js` does not ask for it. New contacts get their bond with `memory.wire`.
- **Lines on the screen** wait for each other (`Hud.notify`), 1.6 to 5 seconds each.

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
