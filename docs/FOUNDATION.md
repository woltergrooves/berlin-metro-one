# Foundation: time and owners

Roadmap step 8g, done on 24 December 2026: time, owners and luck (block 1), names and bonds (2a), the director (2b), facts and police (3). The rest comes with later steps: who tells whom and the story (4, step 9), equal luck (5, done on 25 December 2026), phone (6, 9d), prison (7, 9e), birthdays (8, 13g), a city of its own (9, 13f), together (10 and 11, 14 and 15).

**Run `node tools/owner/check.mjs`, `node tools/owner/friends.mjs`, `node tools/memory/check.mjs` and `node tools/regie/check.mjs` before every push**, next to the code check and `tools/economy/check.mjs`. It reads all of `src/` and tries the rules below without a page.

## Which clock?
| Word | Where | For |
|---|---|---|
| City clock | `cityClock` (`src/state/City.js`): `day`, `minute`, `weekday`, `date` | light, shops, crowds, timetable, what lies in the street |
| Real date | `season.today`, `season.md` … (kept in `city.date`) | season, weather, feasts, strike, task of the day |
| Day of the city | `clock.cityDay` (= `cityClock.day`, `ctx.clock.cityDay`, `c.cityDay`) | **what lies, stands, plays or is said in the city.** Alone it is your own day number, on a visit that of the host (`clock.host`) |
| Own day | `clock.dayNumber` | only what is yours: your day number, rent, “once a day”, what you did on which day |
| Lived day | `clock.livedDay` | story deadlines, the house, wear of memory, everything "per day" |
| Brake per job | `limit` (`src/state/Limit.js`) | everything that pays |
| Played time | `clock.played`, seconds | deliveries, rest between events, income while you play |

- **An own day** begins when the clock goes over midnight while you are there. Sleeping goes to the next time it is 8:00: in bed at 1:00 is still the same day.
- **A lived day** is a new own day and eight really played minutes (480 on `clock.played`) since the last one. A hundred nights in a row are one lived day at most. Older saves start with all their days lived.
- **The date changes at 4:00 on the clock of the game**, so New Year's Eve does not break off. After more than an hour away it changes at once. Never use `new Date()` for a month or a feast.
- **A day takes 144 real minutes**, 2 hours and 24, as long as in GTA 6 (`MINUTES_PER_SECOND` in `Clock.js`, since 28 Dec 2026; before that 48 and 24). Never write down that a second is a minute: use the constant. What moves on the minutes of the clock itself (football, trotting) calls `clock.live()` every frame while you are near, and then a minute lasts a second. Wages and deliveries run on `clock.played` and did not change.
- **What does not get slower with the day:** (1) `clock.body` is the clock of your blood: half a minute a second plus every jump. Drink, drugs, hangover and craving use it (High.js). (2) `STRETCH`, 48 played minutes: then work (`limit`), scenes and messages (RegieRules.js) begin again, also on the same day. Weekly limits stay per week. (3) `moment(120)` in Chance.js: a stretch of real seconds, for who walks or drives by and what somebody says. Use it instead of `span` when something should change after so much play, `span` when it belongs to the hour.
- **Nobody has to wait for the evening:** a sofa or your own bed takes you to 8:00, 12:00, 16:00, 20:00 or 23:00 (`sleep.rest()`), without a new day. Also in a hotel room and in prison.
- **Not playing is standing still.** Deliveries run on `clock.played` (`game.kurier.left()` = seconds left). Trains wait too when the game is in the background (`Timetable.js`).
- **Moving the clock:** `ctx.time(20)`, `c.time(20)` or `clock.pass(20)`. Nothing else, except sleeping and the timetable. With friends (`clock.shared`, step 14) `pass` does nothing.
- **Saving:** while time just passes the whole save is written at most every ten seconds, at every new hour and when the game closes. `SaveSlotBootV1` only copies it when something has changed.

## What people think and know: `src/state/Memory.js`
The only file that writes a name, a bond, a fact or the record.

- **Name**, −40 … 140, one for each of the 21 districts. `c.rep(n)` changes the name where you are; `c.save.rep` reads it there. Work all over Berlin looks at `memory.best()`. At most +6 a day in a district, less the higher you stand. Good wears off by 0.15 a day, bad gets better by 1 after two quiet days. The limits 8, 25 and 55 stay.
- **Bond**, −6 … 12, one for each person. `m.bond++` goes on working: the number is wired to Memory (`memory.wire(object, key, id)`), also for Miro, Lea, Deniz (`relationship`) and the flatmates. Ten days away: −1, down to half of the best. A new kind of friend needs `wire`, never a number of its own.
- **Small or big.** Below weight 4 it only changes the name. From 4 on it is a fact: `c.deed('wallet', -5, { seen: c.seen() })`. Nobody saw it: nothing happens. Seen: the district knows on the second day (name × 2). `c.mend('wallet')` puts it right, once; before the second day nobody ever hears of it. Facts go after 14 days, big ones (7 and more) after 28.
- **Police:** they know a look, never a name. Whoever gets away leaves a report on the coat and hat (`memory.wanted()`); a patrol within 34 metres knows it for 48 **played** minutes (not days: how long a day takes has changed three times) and stops you for it **once**: after that second chase, lost or caught, it is closed (`memory.settle`). The district remembers the fact itself as long as before. Another coat or a cap from the wheel helps, when nobody is watching. Letters only come once you were stopped. Being stopped goes on the record (`memory.priors()` counts four settled weeks).
- Days are lived days.

## Who may come to you: `src/systems/Regie.js`, rules in `src/state/RegieRules.js`
- **Never more than one thing at a time.** Whatever comes to you by itself asks: `if (regie.may('scene', { … })) { regie.took('scene', { … }); … regie.over('scene'); }`. Sizes: danger, big, scene, small. Whoever may not just stands there; walking up to somebody is always allowed and never counts. People with a name may always say hello, except during a chase.
- **Budget:** four notices in ten played minutes, five scenes and three messages a lived day (again after 48 played minutes), three days and 35 minutes between two big moments. Rest: 90 seconds after danger or a scene, 180 after a fine, 30 after something small. After opening the game 45 seconds, after more than an hour away five minutes (story that lay ready: one).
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
Since 25 December 2026 (block 5) nothing in the city is decided by the device any more. `src/state/Chance.js`:

- `chance(place, name, day)`: a number for a place, the same for everybody in the same city on the same day. `span(60)` as the day: the same for an hour on the clock.
- `dice(place, name, day)`: a whole row of luck from one throw: `R()`, `R.from(2, 5)`, `R.of(list)`. **A person or a car has dice of their own from their number (`seed`)**, so that everything they do follows from it. In step 14 a friend only has to hear the number and the spot.
- `pick(list)`: one of the lines somebody can say, the same for two minutes of play.
- `look()`: only for what may differ on two screens: a sound, a splash, how a child runs about, when the next stranger speaks.
- Never `Math.random()` in new code.

**Choose from what is there, not from the player.** Two friends never stand in exactly the same spot. So do not throw dice round the player, but let every square, street or scene throw a number of its own and take the best one in reach: `Encounters.choice` and `.spot`, `CityLife.somebody` and `.spawnCar`. Sort a list first when it comes from the tiles, because every device loads them in another order.

**What luck cannot do:** a car or a passer-by has the same number, face and way for both, but after a minute not the same place to the metre: that depends on the device and on who stood in front of it. Step 14 has to send the places.

`tools/owner/friends.mjs` plays two friends, one on day 12 and one on day 40, with other scenes seen, tiles in another order and four metres apart, and compares what they get.

## Names on globalThis
- **An import first.** A name on `globalThis` is only for parts that load at different moments or need each other. `tools/owner/names.mjs` has every one with the reason; the check refuses any other, and also a name that is read but never set.
- **For the console and the tools:** `(globalThis.BerlinDev ??= {}).Thing = thing;`. So `BerlinDev.Clock`, `BerlinDev.Season.set({ weather: 'snow' })`, `BerlinDev.Money`. The game never reads from it.

## The numbers in the check
`tools/owner/baseline.json` counts per file what is still wrong: the clock of the device (mostly animals and boats that already run alike), jumps of the clock, writing in somebody else's save. Luck per device and your own day as the seed of the city are at nought. **A number may only go down, and a new file starts at nothing.** After cleaning up: `node tools/owner/check.mjs --keep`. `--all` shows every place.
