// Ship It Before the Coffee Runs Out — make.fun entrypoint (program/v1).
//
// Run by the grader as `node /bot/main.ts` (node22), no arguments, no
// network, read-only repo at /bot, empty writable /output. It:
//   1. loads the game's pure logic (game.js, shipped in this repo),
//   2. plays the deterministic winning walkthrough through it,
//   3. writes the playable game (index.html + game.js) and the
//      deterministic action log (playthrough.json, summary.json)
//      into $MAKEFUN_OUTPUT_DIR, then exits 0.
//
// Everything is deterministic: no clock, no randomness, no network.
// Two runs produce byte-identical outputs.
import { createRequire } from "node:module";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const game = require("./game.js");

const BOT_DIR = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function main(): void {
  // 1. Play the game through its own logic, start to finish.
  const result = game.playthrough();
  if (!result.won) {
    console.error("playthrough did not reach the win state");
    process.exit(1);
  }
  // Every step must have produced a real message, and the walkthrough
  // must be exactly the designed solution (no shortcuts, no dead ends).
  if (result.steps.length !== game.solve().length) {
    console.error("playthrough step count does not match the designed solution");
    process.exit(1);
  }
  for (const step of result.steps) {
    if (typeof step.message !== "string" || step.message.length === 0) {
      console.error(`playthrough step ${step.action} ${step.target} produced no message`);
      process.exit(1);
    }
  }

  // 2. Ship the playable game into the output folder, writing fresh
  // files so the grader can read them. The game page must load its
  // logic from the sibling game.js, and every output file is made
  // world-readable (0644) whatever the sandbox umask is, since the
  // grader reads /output as another user.
  mkdirSync(OUT_DIR, { recursive: true });
  const indexHtml = readFileSync(join(BOT_DIR, "index.html"), "utf-8");
  const gameJs = readFileSync(join(BOT_DIR, "game.js"), "utf-8");
  if (!indexHtml.includes('src="game.js"')) {
    console.error("index.html does not load game.js");
    process.exit(1);
  }
  const written: string[] = [];
  for (const [name, content] of [
    ["index.html", indexHtml],
    ["game.js", gameJs],
  ] as const) {
    const path = join(OUT_DIR, name);
    writeFileSync(path, content, "utf-8");
    chmodSync(path, 0o644);
    written.push(name);
  }

  const summary = {
    title: "Ship It Before the Coffee Runs Out",
    game: "point-and-click adventure",
    won: result.won,
    clicks: result.clicks,
    finalScene: result.finalScene,
    steps: result.steps.length,
    howToPlay:
      "Open index.html in a desktop browser. Click objects to inspect and use them; " +
      "click inventory items to use them. Find the desk key, brew the coffee, read the " +
      "sticky note, type the deploy code into the laptop, open the server room, press DEPLOY.",
  };
  writeFileSync(join(OUT_DIR, "summary.json"), JSON.stringify(summary, null, 2) + "\n", "utf-8");
  chmodSync(join(OUT_DIR, "summary.json"), 0o644);
  writeFileSync(
    join(OUT_DIR, "playthrough.json"),
    JSON.stringify({ won: result.won, clicks: result.clicks, steps: result.steps }, null, 2) + "\n",
    "utf-8",
  );
  chmodSync(join(OUT_DIR, "playthrough.json"), 0o644);

  console.log(`win in ${result.clicks} clicks; wrote ${written.join(", ")}, summary.json, playthrough.json to ${OUT_DIR}`);
}

main();
