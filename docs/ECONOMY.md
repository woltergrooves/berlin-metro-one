# Economy

Roadmap step 8f, in three blocks: **A** the money leaks (done), **B** a cash book (`Money.js`), **C** all amounts in one file and the weekly bill.

## Rules
- **Run `node tools/economy/check.mjs` before every push.** It needs no page: nights in a row, your own counter, resale on every day of the year, regulars who pay twice, files that change the balance themselves.
- **Anything that pays and can be repeated asks `limit`** (`src/state/Limit.js`): `if (limit.left('desk')) { limit.use('desk'); … }`, or `limit.left('snow', 3)` for three times a day. A comparison with `clock.dayNumber` alone is not enough: sleeping makes a new day in one tap. The limit also wants eight hours that were really played.
- **`clock.played`** = minutes really played, a minute a second. Only `clock.tick()` counts. Sleeping, `clock.advance()` and `c.time()` do not. Everything that earns without you (the Späti, later rent and other businesses) runs on at most 1.5 × played time.
- **Whatever a customer pays for leaves the shelf:** `sell()` in `neukoelln/shop.js`.
- **Two things never share an item id** when they cost different money. What can be sold in the second-hand shop stands in `SELL` (`city_west/shops.js`), below the cheapest price anywhere.
- **Debt does not disappear:** rent you owe moves to Rosa-Luxemburg-Platz when you leave a flat (`game.home.owe`), Jette and Tadek want their €30 back (`wg.owe`), a fine for riding without a ticket is paid at once or in the BVG app.
- **A full storage is said on the screen** (`saveFailed` in `Store.js`).

## Still open (blocks B and C)
Wages of shifts, price and profit of the Späti, the rest you owe Günay, wages when the tab is full, sources in the Money app.
