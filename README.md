# ABYSS 2048

A mobile-first 2048 roguelike prototype with cosmic-horror styling.

## Core rule

- 4×4 board using classic 2048 merge semantics.
- When equal numbers merge, the newly created number is dealt to the enemy as damage.
- Example: `4 + 4 → 8` deals 8 damage.
- Multiple merges in one swipe deal the sum of every generated number.
- Invalid swipes consume no MOVE.
- If MOVES reach 0 while the enemy lives, or the board has no legal move, the run ends.

## Run structure

- Normal enemies reward INSIGHT, a potion chance, and a random 3-choice number upgrade with SKIP.
- Number upgrades increase the damage of that exact merge result by +25% per level for the current run.
- Elites have one special combat rule and reward a 3-choice relic selection with SKIP.
- Event Gates change the next enemy family and reward profile.
- The final boss is a single high-HP battle with two visible special rules.

## Local play

Open `index.html` in a browser. The game is fully static and has no build step.

Controls:
- Touch: swipe on the board.
- Keyboard: arrow keys.

## Verification

```sh
npm run check
npm test
```

Current automated coverage checks classic merge behavior, multiple merges, invalid moves, board-lock detection, sealed cells, number-upgrade scaling, Zone upgrade pools, and INSIGHT calculation.

## Files

- `index.html` — page structure
- `styles.css` — mobile UI and cosmic-horror presentation
- `engine.js` — pure 2048 movement/merge engine
- `rules.js` — pure progression/reward math
- `game.js` — run state, combat, relics, potions, routes, boss
- `engine.test.js` / `rules.test.js` — automated tests
- `SPEC.md` — product and balance specification

## Deployment

The project is suitable for GitHub Pages because it is static HTML/CSS/JS.

A custom domain can later be connected with a `CNAME` file plus the required DNS record. A previously used domain candidate found on this PC is `agmsg.cc`; do not overwrite its existing site without confirming the intended subdomain and DNS target.
