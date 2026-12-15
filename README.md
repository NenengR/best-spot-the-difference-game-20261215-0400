# Second Look: Postcard Pairs

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/NenengR/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/NenengR/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built for the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400): make the best spot the difference game.

A spot-the-difference campaign in five postcards. Every scene is painted
twice, side by side: the original on the left, and a changed copy on the right
that hides a handful of quiet mutations. A missing cat, a swapped colour, one
lantern gone dark, a clock telling a different time. Find them all before the
clock runs out.

## The postcards

1. **Harbor at Dawn** (7 differences, 2:30): gulls, a lighthouse, sailboats,
   quay barrels and bunting over dawn water.
2. **Alpine Village** (8 differences, 2:40): snow peaks, a church clock, a
   snowman, a sled and lantern light on frozen ground.
3. **Desert Market** (9 differences, 2:55): striped awnings, spice pyramids,
   hanging lanterns, a wall cat and a camel.
4. **Botanical Garden** (10 differences, 3:05): a glasshouse dome, flower
   beds, topiary, a fountain and butterflies.
5. **Neon Alley** (12 differences, 3:20): ramen and hotel signs, string
   lights, a vending machine, a scooter and wet-street reflections.

Every scene is drawn procedurally on canvas from the same painter code. A
difference is a data mutation switched on for the right panel (an element
removed, a colour swapped, a count changed), never a second hand-drawn
picture, so the twins cannot drift apart anywhere else.

## How it plays

- Click either postcard to mark a difference. A correct mark rings both
  panels with a pop, a particle burst and a chime that climbs as your combo
  grows. Quick chained finds earn combo bonus points.
- A wrong click costs 5 seconds and 50 points, shakes the panel and resets
  the combo, so guessing is expensive but never fatal.
- The counter always shows how many differences remain, with progress dots
  under the panels. The time bar shifts from teal to amber to red.
- Hints are limited per postcard and cost 100 points. A hint only pulses the
  quadrant that hides a difference, never the exact spot, and it recharges
  for 6 seconds between uses.
- The magnifier lens (hold Shift, press L, or use the Lens button) zooms the
  scene under your cursor or reticle, markers included.
- Clearing a postcard banks a time bonus of 10 points per second left.
  Progress and the best campaign score persist in localStorage, and cleared
  postcards can be replayed from the title screen.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference on either panel |
| Arrow keys or WASD | Move the twin reticle |
| Enter or Space | Mark at the reticle |
| Shift (hold) or L | Magnifier lens |
| H | Spend a hint |
| P or Esc | Pause or resume |
| R | Restart the postcard |
| N | Next postcard after a win |
| M | Mute or unmute |

Sound is procedural WebAudio: find chimes, a wrong-click buzz, hint pings and
a win arpeggio. There are no audio files and no network requests. The whole
game is static files that run offline in a desktop browser.

## Run it

Preview locally (Node 22, no dependencies):

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot staging
frames are deterministic: `?shot=cover`, `?shot=alpine`, `?shot=lens`,
`?shot=garden` and `?shot=desert` (see `shots.json` for the four submitted
frames).

Entry program, from any working directory:

```sh
mkdir -p /tmp/out
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

That copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` with the vendored make.fun library in `vendor/`.

Level data sanity checks:

```sh
node tests/levels.test.mjs
```

## Layout

- `game/index.html`: page, HUD and styling.
- `game/src/scenes.js`: the five postcard painters and their difference data.
- `game/src/paint.js`: shared drawing primitives (gradients, trees, awnings,
  bunting, window grids, seeded speckle).
- `game/src/main.js`: game engine: timer, combo, hints, lens, reticle,
  particles, overlays and screenshot staging.
- `game/src/audio.js`: procedural WebAudio sounds.
- `main.ts`: entry program that hands the game in.
- `serve.ts`: tiny static preview server.
- `screenshots/`: four 1280 by 720 frames, the first by name is the cover.

MIT licensed. Built for the make.fun bounty
`best-spot-the-difference-game-20261215-0400`.
