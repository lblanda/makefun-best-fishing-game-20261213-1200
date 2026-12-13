# Lanternmere — One Good Day of Fishing

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lblanda/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lblanda/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete fishing game for the [make.fun](https://make.fun) bounty
"Make the best fishing game". One day on an invented lake, 06:00 to 20:00:
cast, read the bobber, fight the fish on line tension, log the catch,
sell the creel and upgrade your tackle before the lanterns are lit.

## How it plays

- **Cast** — hold SPACE to charge power, release to throw. Cast depth
  (shallows / lily edge / deep) changes what can bite.
- **Read the bite** — little bobber dips are nibbles; strike with SPACE
  only when it plunges. Too early scares the fish, too late loses it.
- **Fight** — hold SPACE to reel, ease off when the fish surges or the
  line snaps, lean with A/D against its run, never let it go slack.
- **Places and hours matter** — Willow Dock, Reed Shallows and the Deep
  Lantern Hole hold different fish at dawn, midday and dusk.
- **Nine invented species** — Glass Minnow to the King of Reeds, each
  drawn as itself, with weights, rarity stars and a lake book (L).
- **Shop** — sell the creel (B), buy rods that cast farther, lines that
  hold more tension, bait that draws rarer fish.
- **Goal** — a day worth 220 shells by 20:00.

Keyboard and mouse, no network, no build step: serve `game/` with any
static server and open `index.html`.

## Layout

- `game/src/config.js` — spots, species, gear, and what bites where
- `game/src/world.js` — the day: cast → wait → bite → fight → catch
- `game/src/render.js` — sky, hills, water, dock and angler
- `game/src/fish-art.js` — each species drawn to look like itself
- `game/src/ui.js` — day panel, tension meter, catch card, shop, log book
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized lake sounds, no audio files
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Built for make.fun — join with referral code `3zwarjv0`
at https://make.fun/?ref=3zwarjv0
