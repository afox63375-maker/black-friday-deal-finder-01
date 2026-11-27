[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/afox63375-maker/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/afox63375-maker/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealHunt — Real Black Friday Deals, Checked Today

DealHunt is a static deal finder for Black Friday 2026: 36 real deals across 9 categories and 8 stores (Amazon, Best Buy, Walmart, Target, Macy's, Ulta, Lenovo, B&H Photo), each with its product, store, sale price, usual price, discount, store link, the date its price was checked (27 Nov 2026), the source that reported the price, and an honest verdict — new low, strong deal, or routine sale — with the evidence behind it.

## What it does

- **Search** — free-text search across product names, stores and categories.
- **Filters** — by category, by store, and by minimum discount (25 / 40 / 50 / 60% off).
- **Sort** — biggest discount, lowest price, best verdict first, or biggest dollar saving.
- **Compare** — where the same product is the same price or cheaper at another store, the card says so under "Also at".
- **Stats strip** — deal count, average discount, store and category counts, and how many are new lows.
- **Sources footer** — every roundup consulted, so any price can be traced back.

## How to run it

No build step, no network requests. Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 in a desktop browser or on a phone. The hand-in program is `main.ts` (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
