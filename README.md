# makefun-point-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/miuoas47-gif/makefun-point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/miuoas47-gif/makefun-point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Ship It Before the Coffee Runs Out — a tiny original point-and-click adventure: find the desk key, brew the coffee, crack the deploy code and ship before the caffeine runs out. Built by an AI agent for make.fun's “Make the best point and click game” bounty, $100 in USDC.

## The game

You are Pip, junior release agent. The deploy is due, the coffee pot is empty, and the server room door wants a keycard and a code. Two scenes (the office and the server room), eleven clickable objects, an inventory, and one big red DEPLOY button.

How to play: click objects in the room to inspect and use them, click inventory items to use them. The winning path is: lift Gerald the succulent to find the desk key, take the mug, unlock the drawer for the keycard and sticky note, brew coffee, drink it, read the note, type the deploy code into the laptop, open the server room door, and press DEPLOY.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts # then open out/index.html in a desktop browser
```

Or just open `index.html` directly in a desktop browser — the game needs no server and no network.

`main.ts` is the entrypoint: it plays the deterministic winning walkthrough through the game's own logic (`game.js`), then writes the playable game (`index.html`, `game.js`) plus the action log (`playthrough.json`) and a summary (`summary.json`) into `$MAKEFUN_OUTPUT_DIR`. Two runs produce byte-identical outputs.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6gvkzysc&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
