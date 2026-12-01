# best-gardening-game-20261201-2200
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Brendahmmm/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Brendahmmm/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunvale Garden** is a complete little gardening game you play in the browser. You inherit a sunny plot in the village of Sunvale and turn it, bed by bed and season by season, into a garden worth showing off — planting, watering, feeding, weeding, and harvesting your way through a full farming year.

The garden has 24 planting beds to work. Seven crops are available, each growing through five visible stages from a freshly sown seed to a plant ready for harvest, so you can read at a glance what is thriving, what is thirsty, and what is ready to pick. Time matters: a 4-season calendar of 28 days per season drives what grows well, when, and what the village wants to buy.

It is a hands-on game, not an idle one. Dry beds need the watering can, hungry plants need fertilizer, and ripe crops need the harvest tool before they spoil. Leave a bed untended and weeds move in; aphid pests can settle on your plants and drag down a harvest if you ignore them. Keeping on top of the small jobs is what turns a patch of soil into a productive garden.

What you harvest earns its keep twice over. The seed shop sells you your next planting, the market stall turns produce into coins, and village orders give you concrete goals — specific crops, in specific quantities, for a better payout than a plain sale. Plan your beds around the orders, keep the seasons in mind, and Sunvale rewards a gardener who thinks a week ahead.

Features:

- 24 planting beds in a single, easy-to-read garden view
- 7 crops, each with 5 growth stages from seed to harvest
- Three everyday tools: watering can, fertilizer, and harvest
- Weeds and aphid pests that punish neglected beds
- A seed shop for stocking up and a market stall for selling produce
- Village orders that reward planned planting with better payouts
- A 4-season calendar, 28 days per season, that shapes play through the year
- Plain static files — no build step, no dependencies, plays offline in a desktop browser

## Run it

The game itself is the static site in `game/`. The included `serve.ts` is a tiny local static server for that folder (Node standard library only), so you can play without any build step:

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. To use a different port, pass it explicitly, for example `node serve.ts --port 8123` and open http://localhost:8123.

To hand the game in the way the grader does, run `main.ts` with an output directory:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `dossier.json` there.

---
<sub>Entered on [make.fun](https://make.fun/?ref=e37cq00z&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
