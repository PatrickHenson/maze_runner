# AGENTS.md

## Project Overview
Maze Runner is a static browser game of randomly made 2D mazes for children aged 5+, hosted at
`games.home.arpa/maze_runner/` on the home lab. Each level is a themed place (bunny, pumpkin, ghost,
vampire, zombie, Santa, dinosaur, pirate, space) where the player is the level's monster and the goal is its matching item (bunny→carrot, vampire→bat, Santa→tree).

## Design rules
- Keyboard only (arrows or WASD; Space/Enter, H hint, R new maze, M mute, Esc title). Pure fun: no lives, no
  timers, no game over, nothing chases or hurts the player, all art kid appropriate and cute.
- Every maze must be solvable. Mazes are made from a seeded depth-first walk, so every cell is reachable;
  never add a feature (walls, items) that can break that.
- Instructions are short beginner-reader words shown in the fixed bar under the play field, never spoken.
- Every character and goal item are original. Don't copy characters or art from other games.
- Level twists live in `themes.js` flags (`dark`: night/flicker/fog, `slide`), not in special cases elsewhere.

## Environment
- Plain HTML5 canvas and JavaScript, no dependencies or build step. Sounds are synthesised in the browser.

## Commands
- Run: `python3 -m http.server 8771 --directory web`
- Test: `node tests/maze.js` (maze logic, fast) and `node tests/browser.js` (plays every level in a muted
  headless Chromium with key presses; needs playwright-core, see the header of the file)
- Deploy: `bash ../home_lab/games/deploy.sh` (copies `web/` to docker-host)

## Layout
- `web/maze.js` — seeded maze generator, solver, item scatter (no DOM, runs in Node)
- `web/themes.js` — one entry per level: size, words, colours, twists
- `web/art.js` — all drawing; `web/audio.js` — sound; `web/main.js` — screens, input, walking, bar

## Code Quality
- Reuse before duplicating; keep refactors and features in separate commits; no dead code;
  surface errors rather than swallowing them; no speculative abstractions; verify before done.

## Testing
- Browser tests the user can't see must be muted and must stop every process they start.

## Licensing
Apache-2.0. Prefer permissive dependencies; there are none today.
