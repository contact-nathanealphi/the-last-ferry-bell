# The Last Ferry Bell

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/contact-nathanealphi/the-last-ferry-bell/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/contact-nathanealphi/the-last-ferry-bell/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entry for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
("Make the best point and click game", $100 across the top 50).

**The Last Ferry Bell** is an original point-and-click harbor mystery that
runs offline in a desktop browser from static files — no network, no build
step. Wren, the young harbor keeper, missed the dusk tide. Before the dawn
ferry sails at 06:12 she must oil and light the harbor lantern, find the
brass key the light reveals in the tide pool, open the bell tower, build a
hoist from a crank and rope, and raise the bell-lamp. Bram the ferryman
remembers what she did — a returned glove and an honest answer earn the
dawn ending; anything less, and Wren hauls the bell rope alone to a noon
ending.

## Play

Open `game/index.html` in a desktop browser, or serve the repo locally:

```sh
node serve.ts   # then open http://localhost:8080
```

- **Mouse:** click a hotspot to walk there and use it; the cursor names the
  verb that answers back. Click an inventory object, then a hotspot to use
  it, or another object to combine them.
- **Keyboard:** Tab / Shift-Tab cycles hotspots with a visible focus ring,
  Enter or Space activates, arrow keys walk, 1–6 select inventory objects,
  Esc closes dialogue and panels. The whole game can be finished by
  keyboard alone.
- Progress saves to localStorage (and the game still finishes if storage
  is unavailable).

## Structure

- `game/src/hotspot-verbs.js` — the seven hotspots, cursor verbs, Look text
- `game/src/dialogue-tree.js` — Bram's dialogue tree and the climax choice
- `game/src/npc-memory.js` — what Bram remembers, and the trust it earns
- `game/src/puzzle-chain.js` — lantern → key → tower → hoist → bell
- `game/src/inventory-combine.js` — six objects, one true combination
- `game/src/scene-painter.js` — the painted harbor, dusk and dawn
- `game/src/character-actors.js` — Wren and Bram, drawn by silhouette
- `game/src/save-slots.js` — localStorage saves that never block the story
- `game/src/boot-harbor.js` — game loop, input, panels, screenshot states

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/makefun-game.ts` (unchanged from the kit).
