# Maze Runner

A keyboard-only maze game for kids aged 5 and up. Walk the little explorer from the START pad to the
door where a friendly character is waiting, and pick up treats on the way. Every maze is made fresh
and randomly, and every one can be solved.

Play it at <http://games.home.arpa/maze_runner/> on the home network, or run it locally:

```
python3 -m http.server 8771 --directory web   # then open http://localhost:8771/
```

## How to play
Arrow keys or W A S D to walk. **H** shows a glowing trail to the door for a few seconds, **R** makes a
new maze, **M** mutes, **Esc** goes back to the title. Progress is saved in the browser; Space on the
title continues, N starts over. Words on screen are short and easy to read; nothing is read aloud.

## The levels
| # | Place | Friend | Collect | Twist |
|---|-------|--------|---------|-------|
| 1 | Bunny Meadow | Bun Bun | eggs | |
| 2 | Pumpkin Patch | Jack | candy | |
| 3 | Boo's Haunted House | Boo the ghost | lollipops | swirl portals zip you to their twin |
| 4 | Count Batty's Castle | Count Batty | moons | it is dark; the door and moons glow |
| 5 | Silly Zombie Street | Zed | cupcakes | |
| 6 | Santa's Snowy Path | Santa | presents | slippery snow: you glide along corridors |
| 7 | Dino Jungle | Rexy | leaves | |
| 8 | Pirate Island | Captain Pip | coins | swirl portals |
| 9 | Moon Monster Maze | Fuzzo | stars | the biggest maze |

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
