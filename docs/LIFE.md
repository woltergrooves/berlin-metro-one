# src/life and src/phone: your own life (roadmap step 9)

`src/life/index.js` holds the parts and hands them the city. Each part has its own save section (`section()` in `save.js`, plus a line in `src/state/Owner.js`), its own texts in `src/data`, and may have `update`, `at`, `sleep`, `onMap`, `answered`, `wiped` and `poke`.

| part | file | what |
|---|---|---|
| first | First.js | arrival, Wiebke, Lea, Anmeldung, bank, first job, first rent. Only for a new game |
| kutsche | Kutsche.js | the taxi app: you sit in the back, the car really drives there |
| chats | Chats.js | Schnack and Taube, messages with answers |
| call | Call.js | dialling, 110, 112, 115, friends |
| jail | Jail.js, prison.js, Gangs.js | arrest, court, Wing C, status, four gangs, riot, escape |
| deal | Deal.js | the quiet trade: always a choice, never needed, always to be stopped |
| casino | Casino.js, hall.js, odds.js | the Kugelhaus, the Friday round, Wettbude (phone/BetPage.js) |

## Rules
- Talks: `c.ask(text, answers, who)`; balloons up to 420 characters, answers up to 64.
- Rooms: extend `TalkRoom` (Talk.js) and open with `o.enter(make, name, door)`.
- Odds live only in `odds.js`. `prove()` plays 100,000 rounds each and must find a win for the house everywhere.
- Prison: status `J.st` 0 to 100, a gang keeps your place between two stays, two thirds of the status stay. Quarrels are looks, jokes and coffee, never blood.
- Trade: no word about how anything is made, measured, packed or hidden. Grown-ups only, never near a school.

`node tools/life/check.mjs 60` plays every talk, room and phone page of 60 lives with random answers.
