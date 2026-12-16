# Maze Runner

A keyboard-only maze game for kids aged 5 and up. Play as the level's own monster (a bunny, a vampire, Santa...) and walk from the START pad to the thing
it wants (a carrot, a bat, a tree...). Pick up treats on the way. Every maze is made fresh
and randomly, and every one can be solved.

Play it at <http://games.home.arpa/maze_runner/> on the home network, or run it locally:

```
python3 -m http.server 8771 --directory web   # then open http://localhost:8771/
```

## How to play
Arrow keys or W A S D to walk. **H** shows a glowing trail to the goal for a few seconds, **R** makes a
new maze, **M** mutes, **Esc** goes back to the title. Progress is saved in the browser; Space on the
title continues, N starts over. Words on screen are short and easy to read; nothing is read aloud.

## The levels
| # | Place | You play | Goal | Collect | Twist |
|---|-------|----------|------|---------|-------|
| 1 | Bunny Meadow | Bun Bun | carrot | eggs | |
| 2 | Pumpkin Patch | Jack | candy bucket | candy | |
| 3 | Boo's Haunted House | Boo the ghost | haunted house | lollipops | dark and spooky: a flickering lamp |
| 4 | Count Batty's Castle | Count Batty | bat | moons | it is dark; a lamp lights your way |
| 5 | Silly Zombie Street | Zed | pizza | cupcakes | |
| 6 | Santa's Snowy Path | Santa | tree | presents | slippery snow: you glide along corridors |
| 7 | Dino Jungle | Rexy | egg | leaves | |
| 8 | Mummy Desert | Mo the Mummy | pyramid | scarab beetles | |
| 9 | Pirate Island | Captain Pip | treasure chest | coins | foggy: you see by lantern light |
| 10 | Robo Factory | Robo | battery | gears | |
| 11 | Moon Monster Maze | Fuzzo | rocket | stars | the biggest maze |

![Bunny Meadow](docs/level1.png) ![Boo's Haunted House](docs/level3.png)
![Count Batty's Castle](docs/level4.png) ![Santa's Snowy Path](docs/level6.png)

More screenshots are in [docs/](docs/).

## How the mazes work
`web/maze.js` carves a perfect maze with a seeded depth-first walk (every cell reachable, one route
between any two cells), then opens a few extra walls so there are loops. The goal is the cell farthest
from the start. `node tests/maze.js` generates thousands of mazes and proves each is solvable.
`node tests/browser.js` plays all the levels in a real browser, following the shortest route with key
presses only.

## Layout
`web/maze.js` maze logic · `web/themes.js` the levels · `web/art.js` drawing · `web/audio.js` sounds ·
`web/main.js` screens and input · `tests/` Node tests.

## License
Apache-2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). All characters, art and sounds are original.
