# Drunk, high, hooked (25 Dec 2026)

Wish of the player, 25 Dec 2026: using and selling the ten most used drugs of Berlin, a system for being drunk, one for being high, and an addiction that weighs how addictive each of them is. This replaces the older rule "your character does not use anything" (PLAN-gokken-dealen-bellen, PLAN-levensloop).

## Limits that stay
- Rules of a game, never instructions: no amounts, no ways of taking, making, cutting, packing or hiding. `tools/life/high.mjs` looks for amounts in the words.
- Adults only, never near a school or a playground. Nobody dies: you wake up in hospital. Nobody is made fun of for being ill.
- Never needed for the story, a job or the map. Stopping is always possible, help is free and close.

## Who does what
| File | What |
|---|---|
| `src/data/drugs.js` | the ten and alcohol: words, how long, how addictive, what it does; where the numbers come from |
| `src/state/High.js` | the only one that writes the section `high`: blood, what works now, habit, craving, help, falling over |
| `src/street/HighView.js` | swaying, a walk that is not straight, one CSS filter over the picture (nothing when sober) |
| `src/life/Habits.js`, `highrooms.js`, `src/data/lotse.js` | Lotsenstelle with drug checking, growers' club, police with the tube, pockets, hospital |
| `src/life/Deal.js` | rounds per product (`TRADE`), buying for yourself, Kutte at Leopoldplatz |
| `HIGH` in `src/data/economy.js` | prices |

Others only read: `self.body` (pace, breath, talk, lean, wheel, tongue) and `high.unfit('car' | 'bike' | 'work')`. A new drink = one line in `DRINK.pm`, in `USE` (HandHeld.js) and in a shop.

## Numbers
- **Alcohol:** 0.3 per mille for a beer, 0.15 an hour less, asleep or awake. The hours are those of `clock.body`: two real minutes each, plus what you sleep or skip, so a longer day does not make a beer last longer. From 0.5 no car, from 1.6 no bike. With a habit you feel less, the tube does not.
- **Addictive:** Nutt et al., Lancet 2007, psychological and physical dependence, without the score for pleasure; how fast after Lopez-Quintero 2011. Lived days in a row until "addicted": heroin 6, coke 9, 3-MMC and G 10, speed 13, ketamine 15, alcohol 18, weed 27, ecstasy 33, LSD and mushrooms never. Once a week never gets there. 3-MMC and mushrooms are not in the study and were put in by hand.
- **Getting out:** the habit only falls on lived days without it, so sleeping a hundred nights cures nothing. The Lotsenstelle makes it twice as fast and half as hard, as long as you come every four days.
- **Danger:** `load()` adds up what the heart and the breathing have to carry; 3 = hospital. Stopping alcohol or G alone from 70 on can end in a seizure; with help never.
- **What is in it:** `high.lot(k)`: every week, for everybody in the city, 52% is what it says (Berlin's drug checking 2026: nearly every second sample got a warning).

**Check before every push:** `node tools/life/high.mjs`. Pictures: `node tools/life/room.mjs <dir> lotse lotse2 daumen daumen2 apps5 strip3`.
