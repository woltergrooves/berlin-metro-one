# src/life and src/phone: your own life (roadmap step 9)

`src/life/index.js` holds the parts and hands them the city. Each part has its own save section (`section()` in `save.js`, plus a line in `src/state/Owner.js`), its own texts in `src/data`, and may have `update`, `at`, `sleep`, `onMap`, `answered`, `wiped` and `poke`.

| part | file | what |
|---|---|---|
| me | Me.js, Train.js, state/Self.js | who you are: the train, name and figure, twelve pasts, the first lead, skills, values, what they know you for |
| first | First.js | arrival, Wiebke, Lea, Anmeldung, bank, first job, first rent. Only for a new game |
| kutsche | Kutsche.js | the taxi app: you sit in the back, the car really drives there |
| chats | Chats.js | Schnack and Taube, messages with answers |
| call | Call.js | dialling, 110, 112, 115, friends |
| jail | Jail.js, prison.js, Gangs.js | arrest, court, Wing C, status, four gangs, riot, escape |
| deal | Deal.js | the quiet trade: always a choice, never needed, always to be stopped |
| casino | Casino.js, hall.js, odds.js | the Kugelhaus, the Friday round |
| bets | Bets.js, betroom.js, phone/BetPage.js | football and horses: the app, three offices (Leopoldplatz, Hermannplatz, Alexanderplatz), a hatch at both stadiums and at the race track, your slip while you stand in the stadium |

## Who you are (roadmap 13b)
`src/state/Self.js` is the only file that writes the section `self`; words, colours and numbers stand in `src/data/self.js`, the first leads in `src/data/leads.js`.

- **Beginning:** a new save starts in the train (`Train.js`, time stands still). The conductor asks a name, Hannelore six words of childhood (may be skipped), what you were, and how old. You may get off at any time. Older saves find her at Rosa-Luxemburg-Platz with the same crossword.
- **A new past** = one entry in `PAST` and one in `LEADS`. `do` is what is true when somebody asks (`ask3` in story.js always offers it, and saying something else trains `talk`).
- **Figure:** `people/Wardrobe.js` has clothes, hats, the double (`Double`), shop mirrors (`Mirror`) and a mirror for any wall (`Glass`). Colours go through `Figure.wear()` in People.js. The board next to a mirror is `ui/LookSheet.js`. The same colours are on the hand and sleeve of the telephone.
- **Values** health, mood, smarts, looks: `self.feel('mood', 3)`, at most +10 and −16 a lived day, every day 12% back to what is usual for you. Nought is never dead, and values never change your name in a district.
- **Skills** drive, legs, talk: only by doing, 30 points a day, five steps. They give a little grip, longer breath, and people who believe you (`self.lie(place, name, odds)`).
- **Known for:** `self.did('courier')`, five times in one district. Work says so itself (event `berlin-did`, `ROLE`). Strangers and people with a name mention it.
- **Gestures:** `street/Moves.js`, eight of them, page two of the wheel or key G. The movements are `ACTS` in People.js; people use them too (`walker.act = 'wave'`).
- **Papers:** `street/Papers.js`. A new one = one entry in `ALL`.
- **Age** is only a number for now; birthdays come with 13g (`week0` remembers when you began).
- **Checks:** `node tools/life/me.mjs` (every way through the talks, limits, money). Pictures: `node tools/life/room.mjs <folder>`, `node tools/people/look.mjs <png> '<json>'`.

## Rules
- Talks: `c.ask(text, answers, who)`; balloons up to 420 characters, answers up to 64.
- Rooms: extend `TalkRoom` (Talk.js) and open with `o.enter(make, name, door)`.
- Odds live only in `odds.js`. `prove()` plays 100,000 rounds each and must find a win for the house everywhere.
- Prison: status `J.st` 0 to 100, a gang keeps your place between two stays, two thirds of the status stay. Quarrels are looks, jokes and coffee, never blood.
- Trade: no word about how anything is made, measured, packed or hidden. Grown-ups only, never near a school.

## The league

`src/districts/outer/league.js` is the only owner of who plays when. Fourteen invented clubs, 26 rounds in seven weeks (Wednesday, Friday, Saturday, Sunday), a cup on Tuesdays with two amateur clubs, the final on the last Saturday in the Olympiastadion. Everything follows from the number of the day and `city.seed`, so loading again changes nothing. `matches(day, weekday)`, `table(…)`, `cup(…)`, `champions(…)`; `match.js` adds the way of the ball for the match that is played in Berlin. `odds.js` makes its prices from the same numbers as the results, minus the share of the house. `node tools/life/league.mjs` checks 40 seasons. Nothing in the game may show a result before `kick + LENGTH`, and no tie of the cup before `drawn(…)`.

A speech bubble (`src/street/Bubble.js`) grows with the number of answers. Keep it at five.

`node tools/life/check.mjs 60` plays every talk, room and phone page of 60 lives with random answers.
