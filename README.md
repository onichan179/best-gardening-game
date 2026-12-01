[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/onichan179/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/onichan179/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Kebun Musim — Gardening Game

A complete, original gardening game that runs offline in a desktop browser
from static files. Built for the make.fun bounty
[Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200).

## How to play

Serve the game (no build step) and open it in a desktop browser:

```
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly — every file it loads sits under `game/`.

- **Plant:** click a seed packet (or press 1–5), then click an empty plot.
- **Water:** pick the watering can (Q), click a crop. Crops only grow overnight
  when their soil is wet — water every day.
- **Harvest:** click a ripe crop (marked PANEN!) to put it in the basket.
- **Sell:** JUAL PANEN (J). The current season's crop pays **double** — watch
  the season calendar at the top.
- **Refill:** click the well, or press R, when the can runs dry.
- **End day:** Space, or the AKHIRI HARI button. A day lasts 75 seconds.
- **Goal:** earn 400 coins before the end of winter (day 40).

## The garden

- 4 beds × 6 plots, 5 crops on different schedules: Selada (2 days),
  Wortel (3), Stroberi (3, regrows once), Tomat (4), Labu (5).
- 4 seasons × 10 days. Each season rewards one crop with double sell price:
  Selada in spring, Stroberi in summer, Labu in autumn, Wortel in winter.
  Tomat pays well in every season.
- Water and soil carry between days: a crop that goes unwatered simply does
  not grow that night, so the choice of what to plant — and what to water
  first — matters every day.

## Files

- `game/index.html` — the playable game (canvas + HUD).
- `game/src/config.js` — crops, seasons, tuning.
- `game/src/state.js` — garden data and rules (plant / water / harvest / days).
- `game/src/render.js` — all drawing: beds, plants, calendar, shop, well.
- `game/src/input.js` — mouse and keyboard.
- `game/src/sound.js` — WebAudio bleeps, no audio files.
- `game/src/shots.js` — deterministic states for the screenshots.
- `game/src/main.js` — game loop and wiring.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the game's own code.
- `vendor/makefun-game.ts` — copied unchanged from the official kit.

## Screenshots

1. `1-start.jpg` — spring day 1: beds with crops at every growth stage.
2. `2-water.jpg` — the watering can in hand over a thirsty bed.
3. `3-harvest.jpg` — ripe crops and a full harvest basket.
4. `4-season.jpg` — summer: the calendar turned, strawberries pay double.

## License

MIT — see [LICENSE](LICENSE).
