# Economy

Roadmap step 8f, in three blocks: **A** the money leaks (done), **B** a cash book (`Money.js`, done, with the market on top of it), **C** all amounts in one file and the weekly bill.

## Rules
- **Run `node tools/economy/check.mjs` before every push.** It needs no page: nights in a row, your own counter, resale on every day of the year, regulars who pay twice, files that change the balance themselves, 10,000 bookings, names for every payment, six old saves, what is loaded before the choice of a save, the market.
- **Anything that pays and can be repeated asks `limit`** (`src/state/Limit.js`): `if (limit.left('desk')) { limit.use('desk'); … }`, or `limit.left('snow', 3)` for three times a day. A comparison with `clock.dayNumber` alone is not enough: sleeping makes a new day in one tap. The limit also wants eight hours that were really played.
- **`clock.played`** = minutes really played, a minute a second. Only `clock.tick()` counts. Sleeping, `clock.pass()` and `c.time()` do not. Everything that earns without you (the Späti, later rent and other businesses) runs on at most 1.5 × played time.
- **Whatever a customer pays for leaves the shelf:** `sell()` in `neukoelln/shop.js`.
- **Two things never share an item id** when they cost different money. What can be sold in the second-hand shop stands in `SELL` (`city_west/shops.js`), below the cheapest price anywhere.
- **Debt does not disappear:** rent you owe moves to Rosa-Luxemburg-Platz when you leave a flat (`game.home.owe`), Jette and Tadek want their €30 back (`wg.owe`), a fine for riding without a ticket is paid at once or in the BVG app.
- **A full storage is said on the screen** (`saveFailed` in `Store.js`).

## The cash book (block B)
- **Only `src/state/Money.js` changes the balance:** `money.earn(cents, { label, where, src, kind })`, `money.pay(…)` (false when there is not enough), `money.move(…)` for your own money going somewhere else (a deposit, a loan, Verdwaald): a line, but not income and not spending.
- **In the city you use the gates:** `ctx.pay(cents, 'the soup')` and `ctx.earn(cents, 'Lamps lit', { kind: 'pay' })` in a district (place and source are filled in), `c.pay` / `c.earn` in a scene, `BerlinStreet.charge` / `.earn` elsewhere. **Always give a name**; the check finds the ones without. "the soup" becomes "Soup".
- `kind`: small (default), pay (a job), biz (your own shop), rent, invest (the market), black, move, test (GOD menu). move and test stay out of "this week".
- **open + lines = balance, always.** The section `money` keeps the last 60 lines, `open` is the sum of the older ones, `weeks` the last eight weeks from Monday. Lines and balance are saved in one write.
- **Money without papers:** `kind: 'black'` (garage, race winnings). `money.black` = how much of the balance it is, it goes first when you pay, `money.clean` = the rest. The app Money shows it; the depot only takes clean money. Still to come: from €2,000 and for a flat it does not count (nothing costs that much yet), and ways to give it a story (PLAN-economie, chapter 9).
- **What is coming** (rent, fines, debts): `money.expect(id, () => [{ label, where, cents, day }])`. Block C turns these into real bills.
- **Old saves** get the line "Carried over"; a copy of the whole save goes to `berlin-save-before-money@<slot>` first (not when the device is nearly full). Played in an older version in between: a line "Counted again".
- **On the screen:** app Money (`src/systems/MoneyPage.js`), one line in the widget, a tap on the strip top left. The old Money screen, its cash and bank and its own list are gone; `BerlinPhase34.economy` is only a window on the balance.

## The market: app Depot
- `src/state/Market.js` (prices, orders) and `src/systems/MarketPage.js`. Eight invented companies and a fund, Monday to Friday 9:00 to 17:30; Bitcoin, Ether and two invented coins, always.
- **A price follows from the seed of your city, day and minute only**, so loading again changes nothing, and a friend on day 140 cannot tell you what comes on your day 40. Every new city gets one of the `COURSES` (chosen so that nothing explodes or dies in 400 days; the check looks at all of them), older saves keep course 129. The first seed picked the course of things; it was chosen out of 1,500 so that nothing explodes or dies in the first 400 days. Changing it changes the value of everybody's depot.
- **A fair game before costs:** on average waiting brings nothing, so sleeping a hundred nights does not pay. €1 an order, plus the gap between buying and selling (0.05% for the fund, 2% for Dönercoin).
- **New coins** (`coin(k)`, in the save `n0`, `n1` …): one every four days, listed for twelve. Each has its own risk a day (1 to 22%); 56% are pulled within twelve days: 97 to 99.5% gone in six minutes. One in three cannot be sold in the two hours before. The four facts from the website fit the risk most of the time, not always. The climb makes up for 60% of the risk, so on average the buyer loses (−11% in the check); half of them still win. What is worth less than the fee can be thrown away.
- News only says what has happened. A company opens its books every four weeks before the opening: the app says when, not what.
- New paper: a line at the end of its group in `PAPERS`, two lists in `WORDS`. The number of a paper decides its course, so never put one in between.
- Not yet: tax on profit (Finanzamt, 9d), the bank as a right after the Anmeldung (step 9).

## Still open (block C)
Wages of shifts, price and profit of the Späti, the rest you owe Günay, wages when the tab is full, all amounts in one file, the bill on Monday.
