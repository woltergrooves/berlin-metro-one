# src/life and src/phone: your own life (roadmap step 9)

`src/life/index.js` holds the parts and hands them the city. Each part has its own save section (`section()` in `save.js`, plus a line in `src/state/Owner.js`), its own texts in `src/data`, and may have `update`, `at`, `sleep`, `onMap`, `answered`, `wiped` and `poke`.

| part | file | what |
|---|---|---|
| me | Me.js, ui/Creator.js, state/Self.js | who you are: the character creator, name and figure, twelve pasts, the first lead, skills, values, what they know you for |
| first | First.js | arrival, Wiebke, Lea, Anmeldung, bank, first job, first rent. Only for a new game |
| cars | Cars.js, CarLots.js, CarPumps.js, CarShed.js, Workshop.js, CarMeet.js, state/Cars.js | your own cars, damage and the garage (below) |
| homes | Homes.js, homeroom.js, state/Homes.js, street/HomeView.js | flats and houses all over Berlin (below) |
| kutsche | Kutsche.js | the taxi app: you sit in the back, the car really drives there |
| chats | Chats.js | Schnack and Taube, messages with answers |
| call | Call.js | dialling, 110, 112, 115, friends |
| jail | Jail.js, prison.js, Gangs.js | arrest, court, Wing C, status, four gangs, riot, escape |
| deal | Deal.js | the quiet trade: always a choice, never needed, always to be stopped |
| coup | Coup.js, couproom.js, data/coup.js | the big job: a crew of people you know, three ways in, off by train (below) |
| casino | Casino.js, hall.js, odds.js | the Kugelhaus, the Friday round |
| nights | Nights.js, hotelrooms.js, state/Sleep.js, state/Hotels.js | sleep, sixty hotels, sleeping in your own car (below) |
| town | Town.js, Seat.js, kitchen.js, state/Town.js, data/evenings.js | where an evening takes you (below) |
| kiez | Kiez.js, state/Kiez.js, data/kiez.js | being known in a neighbourhood (below) |
| career | Career.js, jobroom.js, state/Career.js, data/careers.js | work with a roster, colleagues and a boss (below) |
| bets | Bets.js, betroom.js, phone/BetPage.js | football and horses: the app, three offices (Leopoldplatz, Hermannplatz, Alexanderplatz), a hatch at both stadiums and at the race track, your slip while you stand in the stadium |

## What comes in on your telephone (24 Dec 2026)
`ping(app, text, { from, name })` in `src/phone/ping.js` is the only way in; `src/phone/Notes.js` shows it as a card at the bottom right, just above the buttons (a picture of who writes, or the app). Tap opens that chat or app, push to the right puts it away. `mail.js` does it for every message by itself. Use it for what really comes over the telephone (messages, Kutsche, Wettbude, Depot, wages and the bill on Monday); what you see or hear in the street stays with `ui.notify`.

## Who you are (roadmap 13b)
`src/state/Self.js` is the only file that writes the section `self`; words, colours and numbers stand in `src/data/self.js`, the first leads in `src/data/leads.js`.

- **Beginning:** after Start a new save opens the character creator (`ui/Creator.js`, time stands still): Looks, Background, Youth (may be skipped), Start (the first weeks, or straight to your own flat). No talk and no scene: the player asked for a plain creator and menu (24 Dec 2026), the train with Hannelore is gone. A save that never chose finds “Make your character” in the app Me; everybody else “Change name and looks”. While it is open `Game.stage` draws the figure in place of the city.
- **A new past** = one entry in `PAST` and one in `LEADS`. `do` is what is true when somebody asks (`ask3` in story.js always offers it, and saying something else trains `talk`).
- **Figure:** `people/Wardrobe.js` has clothes, hats, the double (`Double`), shop mirrors (`Mirror`) and a mirror for any wall (`Glass`). Colours go through `Figure.wear()` in People.js. The board next to a mirror is `ui/LookSheet.js`. The same colours are on the hand and sleeve of the telephone.
- **Values** health, mood, smarts, looks: `self.feel('mood', 3)`, at most +10 and −16 a lived day, every day 12% back to what is usual for you. Nought is never dead, and values never change your name in a district.
- **Skills** drive, legs, talk: only by doing, 30 points a day, five steps. They give a little grip, longer breath, and people who believe you (`self.lie(place, name, odds)`).
- **Known for:** `self.did('courier')`, five times in one district. Work says so itself (event `berlin-did`, `ROLE`). Strangers and people with a name mention it.
- **Gestures:** `street/Moves.js`, eight of them, page two of the wheel or key G. The movements are `ACTS` in People.js; people use them too (`walker.act = 'wave'`).
- **Papers:** `street/Papers.js`. A new one = one entry in `ALL`.
- **Age** is only a number for now; birthdays come with 13g (`week0` remembers when you began).
- **Checks:** `node tools/life/me.mjs` (every way through the talks, limits, money). Pictures: `node tools/life/room.mjs <folder>`, `node tools/people/look.mjs <png> '<json>'`.

## Your own car (roadmap 13c)
`src/state/Cars.js` is the only file that writes the section `cars`: `{ n, list, seen, ad, shed, no }`, a car is `{ id, k, col, plate, x, z, a, dent, fuel, km, paid, … }`. Sixteen kinds; prices and use in `CARS` and `MOTOR` (economy.js), size, driving, paint, sayings, dealers and sheds in `src/data/cars.js`.

- **Names:** `src/data/carNames.js`, one switch: `REAL` is null, so the invented names count. Real makes only once site and repo are locked.
- **A new kind** = a line in CARS, SIZE, DRIVE, PAINTS, SAYS, carNames.js, `public/assets/cars/<kind>.glb`, and a slot at a dealer.
- **In the street:** the car is an entry in `t.parked` with `own` = its id (`'sale'` = for sale, cannot be taken) and the name `my_<kind>`. CityLife does not draw those, `city/OwnCar.js` does. `CityDrive.fleet` is life/Cars.js: `take(q)`, `left(q)`, `done(mine, drive)`.
- **Position** is saved every nine seconds of driving and when you get out. Taken by the police: `held`, clamped until the next day, never gone.
- **Fuel:** `MOTOR.fill` a go, three goes a tank. 226 real stations (`data/fuel.js`). Empty = walking pace, never stuck. New cars come with about 25 km in them.
- **Parking:** inside the Ring and more than 900 m from home: a ticket at the bonnet, or a chance of a fine, at most twice a week, paid with the bill on Monday.
- **Buying:** two dealers (five cars a week, the same for everybody), two private ads a week on Kleinkram, and once in a while a shed in a village. Selling gives 85% at most of what you paid.
- **Checks:** `node tools/life/cars.mjs` (talks, trade, fines, fuel, phone), `node tools/street/own.mjs` (all kinds with the real physics). Pictures: `own: [[kind, x, z, a, colour]]` in `tools/city/shots.mjs`, `tools/props/look_cars.mjs`.

## Damage and the garage (roadmap 13d)
A blow has a place. `CityPhysics.blowAt` works it out from how much speed and how much turning it gave you, `state/Damage.js` decides what breaks (rules, never luck), `city/Dents.js` shows it.

- **In the save:** a car has `dmg` = `{ h: [[u, w, s]], p: { bf, br, fl … eng } }`, `tune` = what was changed, `tp` = what was paid for it, `kit` = parts you still have to fit, `known` = the police have a description. Only `state/Cars.js` writes them.
- **Looks:** `bend()` cuts the triangles near a blow smaller and pushes them in; the attribute `wear` tells the paint where it is scratched. Windows crack (1) and go (2), lamps die, a bumper hangs (1) and falls off (2, `OwnCar.shed`). Which car has loose bumpers and real windows: `PARTS` in `data/cars.js`.
- **Cars of the street** that you hit get a body of their own (`city/Wrecks.js`, at most six) and CityLife leaves them out (`wreck`). The one you drive too. Everything else stays instanced.
- **Driving:** `cars.gear(c)` is the only place that says how your car drives: its numbers, what was changed, what is broken. Never stuck: at least 4.5 m/s.
- **Workshop:** `life/Workshop.js` in Biggi's hall (CityGarage.js). No menu: where you stand at the car is what you can have done; you see it before you pay. Words in `data/garage.js`, prices `REPAIR` and `TUNE` in `economy.js`. A whole bill is at most 35% of the price of the car; of a change you see a quarter again when you sell.
- **Your own hands:** parts cost about half; a light at every place, three steps each (`STEPS`).
- **Police:** if you get away in your own car they write it down; a patrol closer than 30 m knows it, until you have it painted.
- **Races:** time trials keep a best time per class (`cars.klass`, `CityPlay.bar`); in the night race the others are as fast as your car asks for.
- **Eleven multi-storey car parks (roadmap 44):** `life/Decks.js` (who and what), `city/ParkDeck.js` (floors, ramps, walls, picture), `data/decks.js` (where). Always open, no money, no messages. `Decks` is made in `walk/World.js`, not in
  `life/index.js`, because the rest of life/ rests while you stand on a floor (`you.perch`). In the save a car in there has `c.in` = 'p:' + id and `c.at` = [x, z, direction, height]. Driving inside: `CityDrive.floors`
  (`drive.deck`, `drive.deckY`), without Rapier. New place: open ground of 50 × 30 m, 10 m from every track, a free way to the road. Check: `node tools/street/decks.mjs`; picture: `tools/city/shots.mjs` with `deck`.
- **Inside the Ring** a shared scooter costs nothing to start, and the card on the map counts the search for a parking space when it says how long a car takes (`waysTo`).
- **Car park at the Funkturm:** `life/CarMeet.js`, Friday and Saturday from 19:00. Seven cars that follow from the week, a gap for yours, one verdict an evening. No money.
- **Checks:** `node tools/life/cars.mjs` (rules, bills, every talk), `node tools/street/own.mjs` (crashes with the real physics). Pictures: `node tools/props/look_cars.mjs <png> <kinds> 35 4 0 '[{"dmg":…,"tune":…}]'` (`FOV=17` = closer).

### Garages in the whole city and the tow truck (25 Dec 2026)
- **377 real workshops** from OpenStreetMap (`src/data/repair.js`, made by `tools/city/build_garages.py` and `.mjs`), 133 with their own real hours. Signs carry no business name; the game names them by street. Inside the Ring the nearest is 670 m away on average.
- **`src/life/CarFix.js`:** sign, tyres and a mechanic in front of the door, only near you. Repairs only; paint, tuning and parts stay with Biggi (Kfz Nowack). Shut = key box: leave the car, it is done when they are open again.
- **Tow truck:** €45 (`MOTOR.tow`), to the nearest garage, with or without the repair. Yellow button in front of a broken car, or app My cars. `cars.book` and `c.fix` keep the job, `cars.ready` hands it over.
- **Map:** the ten nearest. Check: `node tools/life/cars.mjs`.

### The Bürgerämter (25 Dec 2026)
- **All 43 real ones:** `src/data/offices.js`, made by `tools/life/offices.mjs` (addresses and hours: service.berlin.de and OpenStreetMap). A door on the façade nearest to the real entrance, or a sign in front of it. The one in Lichtenberg stays made by hand.
- **`src/state/Offices.js`** is the only source: `nearest`, `closest` (from where you are), `isOpen`, `number` (the display). Doors, signs and map: `src/life/Amt.js`.
- **You can register at any of them.** The waiting room and Herr Wuttke are the same everywhere: he has been lent to the house you walk into. A number counts only in the house where you pulled it.
- **Hours** of the lunch break are left out, the display says PAUSE. Estimated from the other houses of the district: Alt-Hohenschönhausen and Rathaus Köpenick.
- **Checks:** `node tools/life/when.mjs`, `node tools/life/check.mjs`.

## Your own home (roadmap 13e)
`src/state/Homes.js` is the only file that writes the section `homes`: `{ list, main, sub, view, yes, seen, no }`, a home is `{ id, how, day, rent, dep, price, loan, loan0, owe, miss, cond, let, since, said, box }`. Places and words: `src/data/homes.js`. Amounts: `LIVE`, `AREAS`, `LOAN`, `LET`, `PAPERS` in `src/data/economy.js`. Sommer's flat and the three in Prenzlauer Berg keep their own code.

- **A new address** = a line in `ADDR`: door `[x, z, yaw]`, window `[x, z, yaw]`, height of the floor. `tools/life/addresses.mjs` finds them in the survey, `node tools/life/addresses.mjs check` walks past all of them (can you get there, does a gate stand along the street). Needs the city tiles.
- **A new kind** = a line in `KIND`, `LIVE`, `DOING`, and a plan in `PLAN` (homeroom.js). Seven kinds, one set of rooms each. Which chair stands where is fixed until step 20.
- **Offers:** half of the addresses every week, the same for everybody. Site Wohnungszoo, or the board at the door. Viewing the same day between 10 and 19, to let with ten others: three questions, points, plus what they say about you in the district, plus coming back. A no is for one day.
- **The window is real** (`HomeView.js`): the city is drawn first from the place and height of your real window, then the room over it with holes for the windows. The near plane lies on the façade, so your own house never hangs in front of it. Above 18 m the ground is the aerial photo. A room asks for it with `room.sight = { x, z, yaw, y, back, open }`.
- **Garage:** loft 1, rooftop 2, by the water 1, villa 4. A car inside has `c.in = id`. Around every home of yours (900 m) parking is free.
- **Letting:** only what you own, five at most. Rent on Monday, a letter every three weeks (`answered('tenant')`).
- **Four weeks without paying** and it is gone. No debt is left, your things go to Rosa-Luxemburg-Platz.
- **Checks:** `node tools/life/homes.mjs`. Pictures: `tools/city/shots.mjs` with `home: 'al1'` (`at`, `look`, `empty`) or `door: 'al1'`. Console: `BerlinStory.homes.show('da1')`.

## Rules

**When is it open?** `src/state/Hours.js` is the only place that knows (25 Dec 2026). A place has one list of windows, in the shape of `data/things.js`: `[first month, last month, days, from, to in half hours]`. `opens(WHEN).open` lets you in, `.text` stands on the map and on the door, `map.open` of a `Fronts` place turns its icon grey. Never write hours into a text. Real things keep real hours and seasons: boats April to October, the lost property office Monday, Tuesday, Thursday, Friday 9 to 17; `dark()` is the real sun. Check: `node tools/life/when.mjs`.
- Talks: `c.ask(text, answers, who)`; balloons up to 420 characters, answers up to 64.
- Rooms: extend `TalkRoom` (Talk.js) and open with `o.enter(make, name, door)`.
- Odds live only in `odds.js`. `prove()` plays 100,000 rounds each and must find a win for the house everywhere.
- Prison: status `J.st` 0 to 100, a gang keeps your place between two stays, two thirds of the status stay. Quarrels are looks, jokes and coffee, never blood.
- Trade: no word about how anything is made, measured, packed or hidden. Grown-ups only, never near a school.

## The league

`src/districts/outer/league.js` is the only owner of who plays when. Fourteen invented clubs, 26 rounds in seven weeks (Wednesday, Friday, Saturday, Sunday), a cup on Tuesdays with two amateur clubs, the final on the last Saturday in the Olympiastadion. Everything follows from the number of the day and `city.seed`, so loading again changes nothing. `matches(day, weekday)`, `table(…)`, `cup(…)`, `champions(…)`; `match.js` adds the way of the ball for the match that is played in Berlin. `odds.js` makes its prices from the same numbers as the results, minus the share of the house. `node tools/life/league.mjs` checks 40 seasons. Nothing in the game may show a result before `kick + LENGTH`, and no tie of the cup before `drawn(…)`.

A speech bubble (`src/street/Bubble.js`) grows with the number of answers. Keep it at five.

`node tools/life/check.mjs 60` plays every talk, room and phone page of 60 lives with random answers.

## Growing older, health, learning and pets (roadmap 13g, 24 Dec 2026)

Two owners: `src/state/Years.js` (section `years`) and `src/state/Pets.js` (section `pets`). Words in `src/data/years.js` and `src/data/pets.js`, amounts `PETS`, `HEALTH`, `LEARN` and four jobs in `economy.js`.

- **Age.** A birthday every `YEAR` = 4 settled weeks (Week.js). Sleeping alone never makes you older. An older save starts to count when it first gets this. `self.older()` is only called by Years.js.
- **The book.** `years.mark('key', n)` for everything that really happened. On Monday `write()` picks two or three of `LINES`: `if` says whether it fits, `w` how remarkable it was; what was used in the last three weeks goes to the back. New things in the game: mark them and give them a line.
- **Things that happen.** Scenes in `QUEUED_LIFE`, at least three lived days apart, one at a time, each only once. They go through the queue of Encounters.js, so the Regie decides about the moment.
- **Health.** `ILLS`: at most one at a time, small, gone by itself. `self.hurt` = { breath, pace } is all that it does to you. Nothing serious, nothing with eating or addiction.
- **Learning.** One course at a time, one lesson a lived day, five questions at the end. In `QUESTIONS` and `CASES` the first answer is right; Years.js mixes them. `needs` in WORK keeps a job shut until you have the diploma.
- **Places.** `life/Fronts.js` puts a door with a sign on a real house. Rooms: `yearrooms.js`, `shelter.js`, fetched when you come near.
- **Pets.** One dog and one cat. Days are lived days; in prison nothing counts. Nobody dies, nobody runs away: after two days a neighbour helps, and says so. `Den` (life/Pets.js) lays a net of points over the floor of any home and finds the way round the furniture. In the street the dog walks in front of you; in trains and cars it is not drawn.
- **Bodies.** `people/Animals.js` works them out from the numbers in `BREEDS`: no model files. `fine: 0.6` where many are together.
- **Parked by the player:** love, marriage, children, family. Not here, and not as an event either.

Checks: `node tools/life/years.mjs` before every push. Pictures: `tools/life/pets-look.mjs` (breeds), `tools/life/room.mjs` (rooms, phone, walk).

## Sleep, hotels and the car (roadmap 13h, 25 Dec 2026)

How rested you are: `src/state/Sleep.js` (section `sleep`), the only file that writes it. Hotels: `src/state/Hotels.js`, places `src/data/hotels.js`, amounts `HOTEL` in `economy.js`. What happens: `src/life/Nights.js`, rooms `hotelrooms.js`, words `src/data/nights.js`.

- **Sleep** runs on the clock: 4.5 an hour awake, so 100 at eight is 28 at midnight. Eight hours in a good bed bring it all back. `KIND` says how good a bed is and how far it brings you (car 72, estate 88). Coffee, cola and mate give 8, three times between two nights.
- **Resting** (`sleep.rest()`, `sleep.sofa`): until the next of `UNTIL`, as tired afterwards as before, no new day, no hotel or bed used up.
- **Too little of it.** Below 30 slower and sooner out of breath (`self.tired`), below 12 your eyes fall shut for a moment, also behind the wheel. At nought it costs a little health and mood every hour. Never dead, never put to bed.
- **Every bed goes through `sleep.night(kind, go)`**, never `clock.nextMorning` by itself. `game.home.sleep(8, true, 'pension')` does it for a bed that is not yours.
- **On the screen** (`src/ui/Vitals.js`): three rings, sleep, health and mood. What gets low says so with a word, a tap opens Me → Health. A new vital = one line in `LIST` and one in `LOOK`. The eyelids (`lids`) and the card in the morning are there too.
- **Sixty hotels** on real hotel addresses with invented names. One night at a time, the room is yours until 11:00. Grand hotels have breakfast. New one: a line in `tools/life/hotels.mjs`, needs the city tiles.
- **Your own car:** a button in the bar while it stands still, in the evening or when you are tired. Somebody may knock (place and date decide, not the device). The parking fine is the ordinary one.
- **Where you begin** (`start()` in SpawnPoint.js): where you slept last. Car: where it stands now. Bed gone: your front door. No bed yet, prison, Zufallstaxi: where the save stopped (`goesOn` in SaveFormat.js).

Check: `node tools/life/nights.mjs`. Pictures: `tools/life/room.mjs <out> lobby1 lobby2 lobby3 bed1 bed2 bed3 vitals morning health2`.

## Defending yourself (roadmap 24b, 25 Dec 2026)

`src/life/Guard.js` (section `guard`), words and zones in `src/data/guard.js`, rooms in `guardrooms.js`, amounts `GUARD` in `economy.js`.

- **In your hand.** Fists, spray, bat, baton and blank gun are things in the wheel (`held.id === 'guard'`, `held.what`). The yellow button names what will happen to whoever stands in front of you.
- **Never a target:** children, animals, police, somebody sitting, anybody of a story or a scene. `Guard.fair()` decides, nobody else.
- **Who began?** `foe.first` = they did. Then nothing is reported, until they lie down or run (`foe.over`). The rest goes to `law.report('fight' | 'armed' | 'shot')`.
- **You lose** by sitting on a kerb: twenty minutes later, at most €20 poorer. No blood, nobody dies.
- **Checks.** Three real ban zones and all stations (rules of 2025). `search()` takes what is not allowed, `strip()` does the same when the police already had you.
- **Licence.** €92, three lived days, refused with a record and then half comes back.

Check: `node tools/life/guard.mjs`. Pictures: `tools/life/room.mjs <out> arms arms2 licence`.

## Your own firms (roadmap 24d, 25 Dec 2026)

A garage in Huttenstraße, a taxi firm in Ratiborstraße, a club in Köpenicker Straße. Bookkeeping `src/state/Firms.js` (section `firms`), amounts `FIRMS` in `economy.js`, words and problems `src/data/firms.js`, doors, talks and streets `src/life/Firms.js`, rooms `firmrooms.js`.

- **Money.** The week is settled on Monday with everything else and goes into the till of the firm; you fetch it there. A bad week: till, pocket, slate. All firms together at most €750.
- **Being there.** Three lived days after a visit it runs by itself, then a fifth less every day.
- **The small job.** Once a lived day, inside: listen to a car, send the right driver, put a night together.
- **Problems.** One a week at most. A new one = one entry in `PROBLEMS`: `msg`, `from`, `stops`; a talk gives back `'next'`, a number (over, and how well) or nothing (not yet).

Check: `node tools/life/firms.mjs`. Pictures: `tools/life/room.mjs <out> garage taxi club`.

## A painting that is not yours (roadmap 24e, 25 Dec 2026)

`src/life/Heist.js` (section `heist`), words `src/data/heist.js`, the night and the stamp shop `src/life/nightroom.js`, amounts `HEIST` in `economy.js`. The paintings are real, everything behind them is invented.

- **Beginning.** Herr Zwirner, Stuttgarter Platz: with a greeting from Dr. Brehm (jail) or after 20 works looked at closely.
- **Preparing.** Choose in the gallery, count steps on three days, Malwina the cleaner on three evenings, a copy (four days). `Gallery.focus` asks `heist.focus()`, `Gallery` hides what is in `heist.missing()`.
- **The night.** The light on the floor is exactly what they see (`ray()` against `WALLS`). One wrong press, or a full heart, and the bells go: kind `art`, level 4.
- **Afterwards.** Sell (one buyer can be a policeman; his talk gives him away), give back, or an easel at home with a small risk every Monday.
- **Order.** Built before 24c (below), so 24e has no crew.

Check: `node tools/life/heist.mjs`. Pictures: `tools/life/room.mjs <out> night night2 night3 stamps`.

## The big job (roadmap 24c, 30 Dec 2026)

`src/life/Coup.js` (section `coup`), words and people `src/data/coup.js`, the house `src/life/couproom.js`, amounts `COUP` in `economy.js`. The Zählhaus Groschke in Hussitenstraße, its rooms, its alarm and the way it is done are invented. Never needed for anything, nothing is listed: people tell you what is missing.

- **Beginning.** Rosi Pawelke cleans the toilets at a station near you, 17:00 to 22:30, from lived day 9 when you have a past (police, trade, a bad deed), else from day 14. Afterwards she is at Voltastraße.
- **Looking** (`know`): the office by day (`hall`: slower cameras, more time with the talk), the letter slot from 22:00 (`rounds`: the guards never wait or turn), the baker in the yard at six (`yard`: one screw less, longer green). One of them is enough to go in.
- **The crew.** At most three, only people whose bond with you is high enough (`CREW.need`). You ask them where they always stand (`Life.extra`); Lea and Deniz write. `eyes` warns, `hands` opens, `talk` is believed, `arms` carries more, `way` (Gerda) = a nearer meeting point and a head start. A new one = a line in `CREW`.
- **Three ways in.** `quiet` 1:00 to 4:00 through the yard, needs hands. `trick` 10:00 to 16:00 while they are open, needs talk: five questions of an office, then you have as long as Herr Groschke is on the telephone. `fire` 17:00 to 22:00, needs arms: 44 seconds. The light on the floor is exactly what they see (`HIDE`: walls and the four machines).
- **Carrying.** Sacks weigh: slower, and they hear you sooner. Hand them out at the door you came in by. What you have when you leave counts.
- **Off.** Police kind `coup`, level 4 (trick 3), only when the bells rang. The crew waits at a station; you must have been on a train, tram or bus since, whoever comes by car is sent on. Stopped by the police before that = everything gone (`strip`). On the train somebody hears you clink (`ride-clink`).
- **Sharing.** The number of people does not change your part, 11 points are the most. Equal, a quarter of yours for Rosi, or a small lie (`self.lie`). Kind `black`. Then 14 lived days of quiet (7 after a failure), and the next time a third guard.
- **With friends later (step 15):** what lies there, the questions and the meeting point follow from the number of the job, never from the device. The job itself then becomes `group` in Owner.js.

Check: `node tools/life/coup.mjs [runs]` (a bot does all three jobs in the real rooms; without having looked at the rounds it should mostly fail at night). Pictures: `tools/life/room.mjs <out> coup … coup7`, the doors: `tools/city/shots.mjs` with `sign: [['coup', 'FRONT']]`.

## Where you have been (app Discover, 25 Dec 2026)

The app Discover is the book of the city. `src/state/Been.js` (section `been`) knows the 97 neighbourhoods with their real borders (`src/data/ortsteile.js`, Geoportal Berlin, dl-de/zero-2-0, made by `tools/city/build_ortsteile.py`), `src/life/Been.js` writes down where you walk, `src/phone/DiscoverPage.js` draws it.

- **Neighbourhoods.** Eight seconds on foot = walked. Faster than 4.4 m/s = only passed. An older save gets what it can know: sights, finds, districts that know your name.
- **Collections.** One list, `books()`: `{ n, x, z, got, t, img, hide }`. `hide` keeps the name secret until you have it. A new collection is one line there.
- **Named places** come from `marks` and `sight` of the districts: a new mark with a line counts by itself.

Check: `node tools/life/been.mjs`. Pictures: `tools/life/room.mjs <out> disc disc2 disc3`.

## Working for the BVG (roadmap 25, 25 Dec 2026)

One door in Rudolfstraße (the real address and hours of the lost property office). `src/life/Bvg.js` (section `bvg`), words and runs `src/data/bvg.js`, rooms `src/life/bvgrooms.js`. Pay: jobs `fundbuero` and `bvg` in `WORK`.

- **Lost property.** People say what it means to them, the label says what it is. `LOST` = [model, colour, label, what the owner says]. From the second shift on, every other time something goes back to somebody in the city (`HOMEWARD`).
- **Driving.** Three shifts on the platform, seven with Jolanda Ruppert beside you, then alone, after thirty the night line as well. The stick is the lever. Marks: stop board (45 %), ride (30 %), timetable (25 %).
- **The cab** uses the same eighteen tunnel pieces and two platforms again and again. A new run = one line in `RUNS`, with real distances.

Check: `node tools/life/bvg.mjs` (a bot drives every run). Pictures: `tools/life/room.mjs <out> fund cab cab2 cab3`.

## Behind the bar, and in front of the night (roadmap 25, 26 Dec 2026)

One door in Manteuffelstraße, open every evening from 18 to 2 (Friday and Saturday until 4). `src/life/Bar.js` (section `bar`), words, drinks, acts and halls `src/data/bar.js`, rooms `src/life/barrooms.js`. Pay: jobs `bar` and `promoter` in `WORK`.

- **The bar.** A guest says once what it shall be (`GUESTS`, `words()`). You pour the beer yourself: open the tap, close it when the foam sits on the line. You may carry several orders. Asking again, waiting and short glasses cost. Seven guests at first, twelve at the end; from 3, 10 and 25 evenings on more drinks and more people at once. One thing a night that is not in a glass (`TROUBLE`).
- **The promoter.** Zora offers three acts, the same two days long. What she says about them holds the number and the good days (`draw`, `on`). You choose day, hall and price, hang five posters on columns by the stations, and are there on the evening from 21 to 2. `drawn()` = how many want in, `worth()` = how good that is for this hall. Three things happen on the evening (`EVENING`). If you stay away it takes place without you, for very little.
- **A new act, drink or guest** is one line in the data.

Check: `node tools/life/bar.mjs` (a bot works four evenings, good and slow, and tries every choice). Pictures: `tools/life/room.mjs <out> bar bar2 bar3 hall hall3`.

## Three photographs and the Wall (roadmap 26, 25 Dec 2026)

`src/life/Then.js` (section `then`), words `src/data/then.js`, the line of the Wall `src/data/wall.js` (Geoportal Berlin, dl-de/zero-2-0, made by `tools/city/build_wall.py`), what stands there `src/life/thenworld.js`.

- **Herr Lindemann** (invented) sits in Bernauer Straße from 9 to 19 and gives you the photos one by one: Bernauer Straße 1984, Zimmerstraße 1978, Bösebrücke on 9 November 1989 (only in the dark). After the third: his file, a nod to Akte.
- **Then.** `city.life.empty = true` takes away today's people, cars and shop signs; the colours of the print are a CSS filter on the canvas; `world.solid` are lines you cannot cross. More than 105 m away, in a car or with the police behind you it is today again.
- **Tone.** History is true and short, nobody real is named, no guards, no violence. What we do not know for certain is not there.
- **A new place:** a middle in `C` of the tool, an entry in `SHOTS`, and a drawing in `print()`.

Pictures: `tools/city/shots.mjs` with `then: 'bernauer' | 'zimmer' | 'boese'`.

## On the water (roadmap 27, 25 Dec 2026)

`src/life/Water.js` (section `water`), words and jetties `src/data/water.js`, amounts `WATER` in `economy.js`.

- **Four jetties** on real shores: Spree (Treptow), Müggelsee, Havel, Tegeler See. Swan €15, rowing boat €12, raft €45. After three trips a swan of your own for €850 and €12 a week, usable at all four.
- **Season.** April to October, 10 to 20, in October to 18; not in a storm. In the winter the boats are in the shed, the sign says so and your own swan costs nothing.
- **Water** is `wet()`: `nav === 4`, or inside the outlines of `data/ortsteile.js` (that is how you get under bridges).
- **The stick** is throttle and rudder, looking round stays free. The boat is an `act` of CityPlaces (`ride()` from districts/gruenau/lib.js).
- **Out there:** ten things to fish out (also in Discover), two a day that you do not have yet; drifting, bell, swimming from 20 °C, stepping ashore anywhere.

Pictures: `tools/city/shots.mjs` with `boat: ['swan', 0, 30, 0.5]`.

## Brudi brings, and tuning everywhere (29 Dec 2026)
- **`life/CarBring.js`:** My cars on the phone, €12 (`MOTOR.bring`). The car is there at once, at most ten metres from you and outside your view, along a kerb if there is one; the message says on which side. Where none fits so close it may stand up to 45 m away. Also takes a car out of a garage. Check: `node tools/street/bring.mjs`.
- **Tuning:** `Workshop.elsewhere()` at all 377 workshops while they are open, same prices. Biggi keeps the walk round the car, second-hand parts and the cars to order.
- **League:** the two Berlin clubs are Hertha BSC and 1. FC Union Berlin (names and colours, no crests, no real players, the chants are our own). The other twelve are invented.


## Where an evening takes you (roadmap 38, 30 Dec 2026)

No mission, no arrow, no list to finish. `src/life/Town.js` connects what is there; words and places in `src/data/evenings.js`; `src/state/Town.js` (section `town`) knows what is on, what you heard and how you got from one thing to the next.

- **What is on:** `town.on()` follows from day, hour, weather and place: 28 gatherings (`GATHER`) plus what exists already (Dritte Schicht, Nachttarif, cars under the Funkturm, home matches, fairs, Clärchens, cinema, Philharmonie). An evening belongs to the day on which it begins: at two in the morning it is hour 26.
- **Hearing of it:** a friend, a regular (`extra`), the waiter, the next table, a message. It stands in the app Today under "Word on the street", is gone in the morning, and nobody reminds you. `town.pick()` chooses near, soon and not known yet.
- **Sitting down** (`Seat.js`): `you.sit` lowers the camera, holds the button, and walking gets you up at any time. In front of every open café, bakery, bar, restaurant (not in the rain) and at the free table inside. Beats about every half minute; a person only when `regie.may('scene', { filler: true })`.
- **Company:** once an evening somebody with a bond of 2 or more runs into you or sits down with you. `Mate` walks the way you walked, waits outside, comes along in a train or car, and stays where you were going. `Encounters.out` keeps a regular from standing in two places.
- **Messages for tonight:** one a lived day at most, through `regie.ask({ channel: 'mail', group: 'town' })`. Not turning up costs nothing.
- **The eight** (`CIRCLE`): people of the night, now here, now there. After the second talk you have their number.
- **At home:** `kitchen` makes a dinner out of what is in the bag (`COOK`), and with enough for two you can ring somebody.
- **The first U-Bahn:** on weekday nights people stand at the stairs from 3:25 when you have been out.

Check: `node tools/life/town38.mjs [evenings]`.

## Being known in a neighbourhood (roadmap 39, 30 Dec 2026)

`src/life/Kiez.js` lays itself over the shops that are there. Words in `src/data/kiez.js`, memory in `src/state/Kiez.js` (section `kiez`).

- **Keepers.** Every café, bar, bakery, restaurant, shop and Späti has somebody with a name and one of six characters, both from the name of the shop (`kiez.keeper`). In a Späti the figure differs too.
- **Steps** (`kiez.step`): 2 visits they know your face, 4 your usual stands ready when you sit down, 6 the slate (at most €30, never chased), 9 a key: outside opening hours you let yourself in, and nobody is there. A visit counts again after 15 minutes of playing or on another day.
- **What they tell each other:** another shop of the same neighbourhood passes on your name and your usual. Now and then a favour. Passers-by say hello from level 2 (`Passing.line` → `kiez.neighbour`).
- **Ten doors** (`LOTS`) on real houses where invented shops open and shut: two days "Neueröffnung", about a week open, two days empty, then the next. Five visits and they stay for good. Real shops never shut. New door: `tools/life/facade.mjs`.
- **Discover** shows more of a neighbourhood the better you know it (`round()` in `DiscoverPage.js`): useful places, tonight, people and doors. Minutes on foot plus the shops that know you; no number, no per cent.

Check: `node tools/life/kiez.mjs`.

## Work with a life of its own (roadmap 40, 30 Dec 2026)

One engine, eight careers of five steps (`music` since step 41): Club, Kitchen, Service, Hotel and tours, Backstage, Trade, Crafts. Everything that is said and done stands in `src/data/careers.js`; the engine does not know what sort of house it is.

- **`state/Career.js`** (section `careers`): roster from day and place (two of three colleagues, about two thirds of the open days are yours), swaps, the last six results, warning, step. `career.finish(id, q, trial)` is the only way a shift counts.
- **`life/Career.js`**: the door, the room, the boss, the shift. Six beats out of the step you are on and the one before: `read` somebody and decide, `carry`, do things in the `order` you were told, press at the right `time`. In the middle something between colleagues. Pay through `work.done` (a literal per career in `PAY`, so that the economy check sees it).
- **The step is given by the boss**, not by counting: enough shifts (3, 8, 15, 25), the last three good, then a trial shift. `work.caps[id]` keeps the pay on that step. From 35 shifts a choice of two ends.
- **Bad work:** three in a row a warning, three more out for five lived days, then back one step lower. **Staying away never counts.** Walking out in the middle is paid for what is done.
- **Colleagues** have ordinary bonds (`job:` + id), so they join you after work, write to you and run into you in the city (`life/Town.js`).
- **Work clothes:** `w_…` in `Wardrobe.js`, on for the shift, your own things are kept in `careers.coat`.
- **The jobs that were there already** have a boss, two colleagues and a message in small (`SMALL`).
- **Phone:** app Work shows the next shift and with whom; two rosters may lie on top of each other, you choose.
- **New career:** an entry in `careers.js`, one in `WORK`, one line in `PAY`. A door: `tools/life/facade.mjs`. Step 41 can put its nights into `club` or add its own.

Check: `node tools/life/career.mjs`.

## Nightlife and music (roadmap 41, 30 Dec 2026)

Records, parties without an address, a dj career and a collective of your own. Nothing sends you there and nothing is counted for you. Code `src/life/Night.js`, words `src/data/nightlife.js` and `src/data/records.js`.

- **Dj career:** `music` in `data/careers.js` (Tonkeller, Wrangelstraße, Wednesday to Sunday from 20). The engine of step 40 did not change. `own: ['record', …]` on a career: something of yours that you brought along helps a little. Three sets in the Dritte Schicht count as a beginning.
- **Things of which no two are the same:** `src/state/Goods.js` (section `goods`): type, state 0 to 4, what somebody left on it, where you got it. 38 invented records. Crates follow from place and day (`goods.crate`), what you take is gone. Any record bought in a bookshop or at a flea market is a copy of its own now. Nothing is ever offered for less than 60 % of its worth. They stand in the bag.
- **Rille & Sohn** (Neukölln, Tuesday to Saturday 12 to 20), on Saturday one for one. `Night.swap` is used wherever somebody swaps: once a lived day per person, never against money.
- **Parties:** eight houses with a grey door (`PARTIES`), at most two a night, 23:00 to 6:30. They are in `town.on()` with `secret: 1`, so `town.pick()` never tells the place. `town.clue(who)` gives one of three pieces, a different one from every person; they stand in the app Today. At the door: a name, or the honest answer that you followed the bass.
- **The collective:** six people (`CREW`) who are at the parties. When two of them have a bond of 3, one says it aloud: name, poster (`life/poster.js`), and you meet between 17:30 and 22:00 under the viaduct at Schlesisches Tor. `src/state/Crew.js` (section `crew`). Nights use the machinery of Zora's evenings (`Bar.book({ act: 'own', … })`): cellar, coach house, laundry, and the boiler house only for you. Posters on the columns help and are not needed. If you do not come they play without you and it still counts.
- **Money:** a night pays as `promoter` at 0.8 (your share), with the same limits a week.

Check: `node tools/life/music.mjs`. New checks can import `tools/life/stub.mjs` (a game without a page). Pictures: `tools/life/room.mjs <out> rille rille2 raum raum2 plakat`.

## Football and community (roadmap 42, 30 Dec 2026)

Football as something people do together. There is always a Sunday, a table in a pub and a train; they manage without you as well, and nothing is lost when you do not come. Code `src/life/Football.js`, words `src/data/football.js`, memory `src/state/Club.js` (section `club`).

- **BSV Kanal 08:** a real pitch in Kreuzberg (`CLUB.pitch`, next to Skalitzer Straße). Training Tuesday and Thursday 18:30 to 20:30, a match on Sunday from 10:00 to 12:30: it begins when you say so. Training makes your five better (`club.skill`, 0.85 to 1.05), never worse again. The canteen shows the table: eight clubs, seven weeks, `club.table(week)`; weeks without you follow from the number of the week.
- **The match** is `src/life/kick.js`: six against six on half of the pitch, twice 90 seconds, no picture in it, so the check can play hundreds. You run as always, the yellow button passes, shoots or calls for the ball, by where you look. Too fast with the ball for more than a second and it runs away from you. `Pitch.js` draws it. Walking away: they finish with five.
- **Two pubs** on real houses, one near Charlottenburg (Hertha), one near Ostkreuz (Union). From the second evening they ask whose you are (`club.join`). In the 175 minutes before a home match everybody gets up: `Town.follow` with a group (`Mate.more`), by foot and train to the ground. During the match and on away days their table is empty.
- **The banner:** eight texts, four pictures, three colours each (`banner.js`). In the pub, and in front of your place in the ground (`matchday.js`).
- **Away:** only as far as the station (Hauptbahnhof, Ostbahnhof). They leave about four hours before kick-off and come back four and a half to seven hours after it, with the real result of the league.
- **The rival:** Samira in your own team is for the other club. Derby = coffee. Two boys who look for trouble in the pub are sent home; there is no fight in this step, and nobody is admired for wanting one.
- **Messages:** at most one a lived day, through the director (`foot:`).

Check: `node tools/life/football.mjs`. Pictures: `tools/life/room.mjs <out> heim kneipe kneipe2 kanal kanal2`.

## Things with a past (roadmap 43, 30 Dec 2026)

Things of which no two are the same: each has a state, sometimes a trace of whoever had it before, and a worth that differs per market. Nothing here is a task; who never opens a box misses no message. Code `src/life/Trade.js`, words and numbers `src/data/collect.js`, memory `src/state/Goods.js` (what you have) and `src/state/Trade.js` (section `trade`).

- **Boxes:** the stalls with lamps, books and odds and ends on every flea market (`CityFairs.js` → `trade.flea`). Three or four things a stall a day, the same ones when you come back; what you took is gone.
- **Prices per district:** `TASTE` per market. Toys do well at Mauerpark, porcelain on Straße des 17. Juni, radios at Boxhagener Platz, cameras in Neukölln. Frau Budde tells you, nobody else does.
- **Your own stall:** Frau Budde stands beside the empty place on every flea market (`PLOTS`). €12, once a day, up to ten things. People stop, ask, name a price; you agree, ask for more once, tell the story or keep it. Walking away packs the table. Now and then somebody recognises what lies there (`KNOWN`).
- **The auction:** Auktionshaus Zenk in Schöneberg, Thursday 18:30 to 21:00 (`auctionroom.js`). Five things of the house and at most two of yours. While something is sold the yellow button is your hand. 18% on top for the buyer, 20% off for the seller.
- **Kleinkram:** the page has three things with a past a day, and one of yours can stand on it. The buyer writes and comes to the station; no answer means that it stays yours.
- **At home:** `Shelf.js` finds its own place in every flat you live in (two overrides in `AT`, where a door was drawn). Up to twelve things, which you can take into your hand. What stands there never goes to the market by itself.
- **No tap:** the check plays two years with somebody who knows every price: about €160 a market day after looking through sixty boxes, nothing at the auction, nothing online. Buying anything and selling it at once loses money.

Check: `node tools/life/trade.mjs`. Pictures: `tools/life/room.mjs <out> hall43 hall43b dinge sh_wg sh_platte sh_altbau sh_loft sh_dak sh_water sh_villa sh_flat sh_bare`.

## Berlin Stories: the paper (roadmap 45, 30 Dec 2026)

Der Seitenflügel is a small paper for whoever lives at the back. There is no mission list: somebody you know says something in passing (`extra`, at most one new story a lived day, never more than two at once), and you either go and ask, or you do not. Nothing runs out. Code `src/life/Paper.js`, room `paperroom.js`, words `src/data/paper.js`, section `paper`. The history and its sources: `docs/BERLIN-STORIES.md`.

- **A story:** two people who were there, at their own hours; a picture, if you like; then the office in the yard near Ackerstraße. You choose the title, whose voice comes first, and what happens to the one thing somebody would rather not see printed (leave it out, print it, ask first).
- **Out the next lived day:** in twelve boxes in the street, on the phone (site Seitenflügel), in the mouths of people who walk past (`heard` in `Passing.js`), and with those it is about. What they think of you follows from what you printed.
- **From the night:** Henrike also takes how your last evening went (`town.tale()`), without a name.
- **Pay:** `WORK.paper`, on Friday, two a week at most. There are eight stories, so it can never become a tap.
- **New story:** one entry in `STORIES` plus a record in `docs/BERLIN-STORIES.md`. Real victims and memorials are never a task.

## People whose story goes on (roadmap 24, first half, 30 Dec 2026)

Talks are lists of words (`src/life/script.js`: balloons, answers, effects, flags), so a new part needs no code. Everybody stands where they are anyway; at most one part a lived day; walking off keeps your place.

- **Nine Sommers** (`src/data/sommers.js`, `src/life/Tales.js`, section `tales`): people who once lived behind the bell R. SOMMER, all over the city. They come on the map once somebody has mentioned them. Tarek has a Friday job (`WORK.tarek`).
- **Post for R. Sommer** in the box beside your door, one letter every four to six lived days; four of them can be answered.
- **Miro, Lea and Deniz** (`src/data/core.js`), six talks each, from the second week. While one of them has something to tell, their usual stand makes room (`tales.holds`). Miro can go to the sea for fourteen lived days; his cousin stands in.
- **Following somebody** (`src/life/Shade.js`): Herr Brandt, the woman in the good coat, Paule. Too close and they say something; too far and they are gone. No punishment, and another evening.
- **Odd people** (`src/data/strange.js`): a man with a door, a pigeon census, a man who sells silence. Three parts each, in `Encounters.js`.
Check for both: `node tools/life/stories.mjs`. Pictures: `tools/life/room.mjs <out> redaktion redaktion2 kasten seite`.

## The house, the real Sommer, your own life (roadmap 24, second half, 30 Dec 2026)

One scene engine for all of it: `src/life/House.js` (section `house`), words in `src/data/house.js`, `reinhold.js`, `living.js`. A scene is one entry: where (`hall` `flat` `cellar` `ilse` `street`), from which day, after what, at what hours, who, and a list of words. At most one of each kind (`house`, `rein`, `life`) a lived day. `need: ['~night']` asks how you live.

- **The house.** It is for sale from the second week (Havelkrone, €142,500). Notes on the board, a vote in the cellar with clothes pegs, a box with €25,000 on your table, a signature you learn at Ilse's table (`src/ui/SignSheet.js`: you write it with your finger), Paule's hut, the roof on New Year's Eve. Around day 60 it ends in one of eight ways (`ENDS`), each with a morning after.
- **Rolf's strip.** Forty centimetres by nineteen metres: €8,000 without papers, from day 21. The house needs more of your own money after that.
- **The real R. Sommer.** Reinhold, 67, from Rudow: he can move in, or write. If wood wins the vote there are five papers, a public notice and a funeral in Kapelle Vier near U Leinestraße (`src/life/Funeral.js`): one afternoon, 12:00 to 18:00. He reads on whether you listen or not, and whoever does not come was absent.
- **Your own life** (`src/life/Living.js`, section `living`): twelve ways to live, each on three of the last five lived days. A nickname under your bell after five in a row. Messages from home and from Edda, who has the wrong number. One hour that comes twice, under Alexanderplatz: one real minute.
- **The key.** Whoever has another bed can give the start flat away. Without another bed it comes back.
- **Older saves** begin on the eighth day of the house; scenes in the flat then happen at your door.
- **Money** (`HOUSE` in `src/data/economy.js`): every sum comes once in a life. After breaking the strip on the box you pay a market rent, after eight settled weeks.
- **Not built:** love with Lea, the break with Deniz, being caught.

Check: `node tools/life/house.mjs`. Pictures: `tools/life/room.mjs <out> keller kueche laube dach kapelle kapelle2 gleis flur3 klingel kasse zettel`.

## The end of a life, and the next one (roadmap 24f, 30 Dec 2026)

`src/life/Lives.js` (people and talks), `src/state/Lives.js` (section `lives`, the only writer), words `src/data/lives.js`, the sheet at the end `src/ui/LifeCard.js`. Nobody asks you to leave and nothing reminds you of it; it stands on one page of the app Me.

- **Leaving.** Frau Zielke at the Hauptbahnhof, 6:00 to 22:00, from the third lived day, not from prison, not with the police behind you. Where to, who gets the key (a stranger, or somebody sent by a friend with a bond of 5), one thing, one sentence. Only the button on the last sheet ends the life.
- **What goes along.** A quarter of pocket, savings and shares, less rent and money you owe (`lives.estate()`); a quarter of the money without papers stays without papers. One car, animal or thing. An inherited car has `gift` and nobody buys it, otherwise a car would carry the other three quarters. A debt that is bigger than everything waits in the glove box, at most three weeks of rent.
- **Turning the page.** `lives.end()` only writes `lives.next`. The game starts again, and `SaveSlots.js` calls `nextLife()` (SaveFormat.js) before anything else is loaded, so nothing can write into the old life. If the save does not reach the storage, you stay who you are. One copy of the old save stays under `berlin-save-before-life@<slot>`, when there is room.
- **What stays in the city.** Who lived here before (twelve at most), your tags, the shops that are open for good because of you. Everything else begins again as in a new game: Monday 8:15, a city with another seed (otherwise you would know the results and the shares), the house story from its first day. A new section that belongs to the city needs a line in `nextLife()`.
- **The one before you** stands on the platform on your first two lived days with an envelope; whoever walks past gets it from Miro. Afterwards: the title on a strip under your bell, pencil lines in the flat, a reference in room 14, one remark each from six people (kind, cool or neither, by how it was between them), two messages, the number of your fuse.
- **Titles** (`TITLES`): the strongest one that fits and that nobody in the house has had yet. A new one is one line, with a fact from `lives.facts()`.
- **Not built:** handing the key to a child, because love and family are parked. A friend sends somebody instead of becoming the player, because that friend goes on standing in the street.

Check: `node tools/life/lives.mjs [lives]`. Pictures: `tools/life/room.mjs <out> ende rahmen leave klingel`.

## The city comes to you (30 Dec 2026)

The map is as large as the real Berlin, so what is not tied to a place picks one near you.

- **Near** (`src/state/Near.js`, section `near`) is the only owner of "close to the player" and "close to home". Something new that can happen anywhere: ask `near`, never type a fixed place.
- **What moves:** two evenings, the night races (20 streets in `src/data/underworld.js`), 17 time trials, sellers and buyers on Kleinkram. A choice stays where it is once it is made, it does not run after you. What stays: the house story, the people around Rosa-Luxemburg-Platz, Deniz and his night parcels, everything with a real door.
- **Your own kiez** (`src/life/Base.js`, section `base`): if you live more than 1200 m from Rosa-Luxemburg-Platz, a friend stands round the corner of your door, and a staff bus takes you to work and back to your door. It moves when you move. Shops and garages were already everywhere.
- **On the way** (`src/life/Road.js`, section `road`, words in `src/data/road.js`): every 1.2 to 2.4 km driven at most one thing: a friend calls, somebody puts a thumb up, or the car beside you at the lights wants to race (your EUR 10, at most three times a day). Answers go through the yellow button, the words are in `src/ui/Caption.js`. Nothing is lost by driving on.
- **Not built, the player did not want it:** choosing where you wake up.

Check: `node tools/street/near.mjs` (needs the city tiles). Remote Gatow is allowed a longer way to the second evening.

## Things to do inside the Ring (30 Dec 2026)
`src/life/Acts.js` plays, `src/data/acts.js` holds everything else: 28 acts of claude/PLAN-activiteiten.md, from the doner shift when the clubs empty to a night locked in on Tempelhofer Feld. The other two of the thirty were there already: your own stall on Boxhagener Platz (`Trade.js`) and the cloakroom (first step of the career Club).
- An act is a list of beats: `say`, `read`, `carry`, `order`, `time`, `go`. Outside it uses `Stand`, inside a door of its own (`Fronts`, `JobRoom`). You may walk away at any moment and lose nothing. Once a lived day each.
- Nobody sends you: you come past, the map shows them, or somebody mentions one in the evening (`Town.js`). Save section `acts`.
- Pay goes through `WORK.gig` in `economy.js`, about 30 euros an evening.

Public bookcases and the case at home: `src/life/Library.js`, see `docs/BOOKS.md`. **Before every push:** `node tools/life/acts.mjs`.

## Papers for work (roadmap 40, built 1 Jan 2027)
The red card (`food`: Gesundheitsamt Mitte, Turmstraße 21, €30, about an hour) and the examination § 34a (`door`: IHK Berlin, Fasanenstraße 85, €200, €100 for every part again). Places, texts and questions: `src/data/permits.js` · what they do: `src/life/Permits.js` (section `permits`) · prices: `PERMITS` in `economy.js` · which step asks for one: `paper` in `data/careers.js`. Kitchen and service ask for the red card at the first step, the club for § 34a at the second; the boss says so, and the Work page tells you where to go. Whoever already has such a job in an old save keeps it: only the next step asks. Papers are never taken away. Checks: `tools/life/career.mjs`, `when.mjs`. Pictures of the rooms: `tools/life/room.mjs <folder> permit1 permit2`.
