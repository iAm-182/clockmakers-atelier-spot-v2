# The Clockmaker's Atelier — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/iAm-182/clockmakers-atelier-spot-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/iAm-182/clockmakers-atelier-spot-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entered in the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

A spot-the-difference game in four rooms of a clockmaker's world: the
Atelier (Gentle, 8 differences), the Night Market (Tricky, 10), the
Glasshouse (Sneaky, 12) and the Lighthouse Keeper's Room (Fiendish, 14).

Each room shows two near-identical pictures side by side. Click either
picture where they differ — or move the reticle with the arrow keys and
press Enter. Found differences get a numbered marker with a check badge;
the counter tracks how many remain. Consecutive finds build a combo that
pays more per find and bursts with sparks; a miss costs 10 seconds and
breaks the combo. Hints ring an unfound difference in gold (3 per room,
−50 points). Hovering a picture raises a magnifier lens. The clock bar
turns red under 30 seconds.

Differences are planted in subtlety tiers — obvious changes, colour
shades, missing small details, and pattern/count changes — and hidden
among rows of similar decoy objects (six jars, nine books, five lanterns,
eight flowers) so the hunt stays fair but never trivial.

## Layout

- `game/` — static files, no build step, no network requests. Open
  `game/index.html` through any static server.
  - `src/scene-data.js` — rooms, tiers, planted differences and hit zones.
  - `src/scene-painter.js` — procedural canvas painting of every room.
  - `src/game-state.js` — clock, score, combo, hints, win/lose.
  - `src/hud.js` — counter, clock bar, pips, found markers, toasts.
  - `src/effects.js` — combo burst, floating score, hint ripple, lens view.
  - `src/input.js` — panel clicks, magnifier lens, keyboard reticle.
  - `src/sound.js` — synthesised WebAudio effects.
  - `src/shots.js` — screenshot staging via query parameters.
  - `src/main.js` — boot and game flow.
- `screenshots/` — four real browser renders of the game mid-play.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `buildDossier`.

## Run the hand-in locally

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All art is drawn in code; no external assets.
