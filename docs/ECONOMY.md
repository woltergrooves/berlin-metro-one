# Economy

Roadmap step 8f, in three blocks: **A** the money leaks (done), **B** a cash book (`Money.js`, done, with the market on top of it), **C** all amounts in one file, wages and the weekly bill (done, 24 December 2026).

## Rules
- **Run `node tools/economy/check.mjs` before every push.** It needs no page: nights in a row, your own counter, resale on every day of the year, regulars who pay twice, files that change the balance themselves, 10,000 bookings, names for every payment, six old saves, what is loaded before the choice of a save, the market.
- **Anything that pays and can be repeated asks `limit`** (`src/state/Limit.js`): `if (limit.left('desk')) { limit.use('desk'); … }`, or `limit.left('snow', 3)` for three times a day. A comparison with `clock.dayNumber` alone is not enough: sleeping makes a new day in one tap. The limit also wants eight minutes that were really played. After 48 played minutes it opens again on the same day (a day takes 144), the limit per week stays.
- **`clock.played`** = seconds really played. Only `clock.tick()` counts. Sleeping, `clock.pass()` and `c.time()` do not. Everything that earns without you (the Späti, later rent and other businesses) runs on at most 1.5 × played time.
- **Whatever a customer pays for leaves the shelf:** `sell()` in `neukoelln/shop.js`.
- **Two things never share an item id** when they cost different money. What can be sold in the second-hand shop stands in `SELL` (`city_west/shops.js`), below the cheapest price anywhere.
- **Debt does not disappear:** rent you owe moves to Rosa-Luxemburg-Platz when you leave a flat (`game.home.owe`), Jette and Tadek want their €30 back (`wg.owe`), a fine for riding without a ticket is paid at once or in the BVG app.
- **A full storage is said on the screen** (`saveFailed` in `Store.js`).

## The cash book (block B)
- **Only `src/state/Money.js` changes the balance:** `money.earn(cents, { label, where, src, kind })`, `money.pay(…)` (false when there is not enough), `money.move(…)` for your own money going somewhere else (a deposit, a loan, Verdwaald): a line, but not income and not spending.
- **In the city you use the gates:** `ctx.pay(cents, 'the soup')` and `ctx.earn(cents, 'Lamps lit', { kind: 'pay' })` in a district (place and source are filled in), `c.pay` / `c.earn` in a scene, `BerlinStreet.charge` / `.earn` elsewhere. **Always give a name**; the check finds the ones without. "the soup" becomes "Soup".
- `kind`: small (default), pay (a job), biz (your own shop), rent, invest (the market), black, move, test (GOD menu). move and test stay out of "this week".
- **open + lines = balance, always.** The section `money` keeps the last 60 lines, `open` is the sum of the older ones, `weeks` the last eight weeks from Monday. Lines and balance are saved in one write.
- **Money without papers:** `kind: 'black'` (garage, race winnings). `money.black` = how much of the balance it is, it goes first when you pay, `money.clean` = the rest. The app Bank shows it; it cannot be sent or saved, and the depot only takes clean money. Still to come: from €2,000 and for a flat it does not count (nothing costs that much yet), and ways to give it a story (PLAN-economie, chapter 9).
- **What is coming** (rent, fines, debts): `money.expect(id, () => [{ label, where, cents, day }])`. What comes back every week is a bill in `Week.js`, not a line here.
- **Old saves** get the line "Carried over"; a copy of the whole save goes to `berlin-save-before-money@<slot>` first (not when the device is nearly full). Played in an older version in between: a line "Counted again".
- **On the screen:** app Bank (`src/phone/BankPage.js`, tab id still `money`; see The bank below), one line in the widget, a tap on the strip top left. The old Money screen, its cash and bank and its own list are gone; `BerlinPhase34.economy` is only a window on the balance.

## The market: app Depot
- `src/state/Market.js` (prices, orders) and `src/systems/MarketPage.js`. Eight invented companies and a fund, Monday to Friday 9:00 to 17:30; Bitcoin, Ether and two invented coins, always.
- **A price follows from the seed of your city, day and minute only**, so loading again changes nothing, and a friend on day 140 cannot tell you what comes on your day 40. Every new city gets one of the `COURSES` (chosen so that nothing explodes or dies in 400 days; the check looks at all of them), older saves keep course 129. The first seed picked the course of things; it was chosen out of 1,500 so that nothing explodes or dies in the first 400 days. Changing it changes the value of everybody's depot.
- **A fair game before costs:** on average waiting brings nothing, so sleeping a hundred nights does not pay. €1 an order, plus the gap between buying and selling (0.05% for the fund, 2% for Dönercoin).
- **New coins** (`coin(k)`, in the save `n0`, `n1` …): one every four days, listed for twelve. Each has its own risk a day (1 to 22%); 56% are pulled within twelve days: 97 to 99.5% gone in six minutes. One in three cannot be sold in the two hours before. The four facts from the website fit the risk most of the time, not always. The climb makes up for 60% of the risk, so on average the buyer loses (−11% in the check); half of them still win. What is worth less than the fee can be thrown away.
- News only says what has happened. A company opens its books every four weeks before the opening: the app says when, not what.
- New paper: a line at the end of its group in `PAPERS`, two lists in `WORDS`. The number of a paper decides its course, so never put one in between.
- Not yet: tax on profit (Finanzamt, 9d), the bank as a right after the Anmeldung (step 9).

## Amounts, work and the week (block C)
- **`src/data/economy.js` holds every amount that is a rule:** wages, rents, the Späti, tickets, fines, the week. Code names a key. The price of a soup stays with the scene that sells it; small work in a scene pays at most `SMALL` (€26.50), the check watches it.
- **Work (`src/state/Work.js`):** `work.left('food')`, `work.offer('food')`, `work.done('food', { q, tip, label, where, src })`. q = how well it went, 0 … 1: pay runs from 0.6 to 1.15 times the amount in the table. Steps open by doing it. Each job has its times a day and a week, a day is one of `Limit.js`. **Never `ctx.earn(…, { kind: 'pay' })` for a job that stands in the table.**
- **A job you did not do yesterday pays a tenth more**, three kinds of work in one week bring €10 once and a better name.
- **When:** most of it at once. Addresses at home on Friday, after 48 played hours. Deniz two days later. `work.owed()` = what is still to come, the app Bank shows it.
- A new job: a line in `WORK`, `made: 1` once the game pays it. The jobs for later steps stand there already, without `made`.
- **The week (`src/state/Week.js`):** settled on a Monday, when six own days and 48 played hours have gone by. A hundred nights in a row cost one week at most. `week.n` counts settled weeks: the envelope, a loan, a birthday and the criminal record go by that number.
- **One list of fixed costs:** `week.bill(id, { label, cents, on, take, pay })`. In it now: Günay (from the till), the rent of Sommer's flat, the flat in Prenzlauer Berg, the Abo. Nothing else takes rent by itself.
- **Sommer's flat:** who has less than the rent pays what is there; the debt never grows beyond €300, and nobody is put out. A subtenant pays Sommer himself.
- **BVG-Abo:** €63 every four weeks. Whoever had it before keeps it for nothing (`s.aboFree`). Not enough money on the Monday: it stops.
- **Your own Späti:** €1,200 to €2,400 by your name in Neukölln, or a first part and €75 a week from the till. It brings about €240 a week when you look in every other day, up to €480 for a clever owner. The door stays shut when the tab (€60) or the till (€600) is full. Shops from before keep everything, and what was still owed for them is gone.
- **Your own car (roadmap 13c):** `CARS` and `MOTOR`. €240 to €24,000, one line on Monday for tax, insurance, permit and fines; what you cannot pay stays open up to four weeks, nobody takes the car. Selling: 85% of the worth, never more than 85% of what you paid, and the part without papers comes back without papers. Kutsche multiplies the ride by `kutsche`; without a car of your own nobody gets more than the second step.
- **Homes (roadmap 13e):** `LIVE`, `AREAS`, `LOAN`, `LET`. Rent or loan and upkeep are one line per address on Monday. A landlord and the bank look at `money.steady()`: what you earned by working, on average over four finished weeks. Money without papers does not count from `PAPERS` (2,000 euros) on, and never for a flat you buy. Buying and selling again always loses, a tenant never pays a flat back within two years.
- **Still to come:** envelopes and loans (9d), letters and Herr Kuckuck for debts (9, 9d), the limit of €2,000 for money without papers (9d, 13e), selling a business (24d; `shop.paid` is kept for it).

## The bank (25 Dec 2026)
App Bank replaces the app Money. Owner `src/state/Bank.js` (section `bank`), words and numbers `src/data/bank.js`, screens `src/phone/BankPage.js`.
- **Account:** `money.clean`. Cash without papers is shown apart: it goes first when you pay, and it cannot be sent or saved.
- **Send:** to people you have met, and to your own savings. Friends sometimes ask for a share; paying is good for the bond, saying no is allowed.
- **Savings:** pots with a goal, 2% a year, a standing order on Mondays. They need the registration (Anmeldung); without it the button shows the way to the Bürgeramt.
- **Bills:** what comes and when, with a button to pay where that is possible. `week.before(fn)` runs just before the Monday bill: a bill that the account cannot pay is taken from savings.
- **Borrow:** from friends, not from the bank: one debt per friend, only when they like you. Pay it back with Send; after two weeks it begins to hurt the bond.
- **Check:** `node tools/life/bank.mjs` (random days: no cent appears or disappears). Run it before every push.

## Things with a past (roadmap 43, 30 Dec 2026)
Numbers in `src/data/collect.js` and at the top of `src/state/Trade.js`: stall €12, nobody pays more than 104% of what a thing is worth on that market, 18% on top and 20% off at the auction. Selling is booked with papers (`src: 'trade'`). Check: `node tools/life/trade.mjs`; it fails when a perfect trader earns more than €180 a market day, or anything steady at the auction or online.
