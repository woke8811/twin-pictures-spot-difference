# Twin Pictures — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/woke8811/twin-pictures-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/woke8811/twin-pictures-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game entered in the
[make.fun "best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Three hand-painted canvas scenes — **Harbor Dawn**, **Market Afternoon** and
**Garden Night** — each drawn twice with exactly seven differences hidden in
the twin: a ringed sun, a missing gull, a dark lantern, a sleeping owl…
Click either picture where they differ; found spots ring in pink on both
panels, the big counter ticks down, and the clock keeps you honest.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no assets, no build step — every scene is painted in code.

- **Mouse / touch** — click a difference on either panel
- **Arrow keys + Enter** — move the twin crosshairs and mark
- **H** hint (golden pulse, −40 pts) · **R** restart · **P** pause · **M** mute
- **1 / 2 / 3** — switch scenes
- Wrong clicks cost 8 seconds; combos and leftover time raise the score

## Layout

- `game/` — the playable static game (`index.html`, `src/scenes.js` paints the
  three scenes and their difference spots, `src/render.js` draws the HUD,
  panels and markers, `src/game.js` runs the rules, `src/audio.js` chimes)
- `screenshots/` — real renders of the game mid-play
- `main.ts` — hands `game/` and `screenshots/` in and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
