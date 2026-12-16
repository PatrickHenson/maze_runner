// Every maze must be solvable, and the same seed must give the same maze. Run: node tests/maze.js
"use strict";
const assert = require("node:assert");
const Maze = require("../web/maze.js");
const Themes = require("../web/themes.js");

let made = 0;
for (let cols = 2; cols <= 24; cols += 2) {
  for (let rows = 2; rows <= 16; rows += 2) {
    for (let seed = 1; seed <= 25; seed++) {
      for (const loops of [0, 0.04, 0.2]) {
        const m = Maze.generate(cols, rows, seed * 7919 + cols * rows, loops);
        const dist = Maze.distances(m, m.start);
        assert.ok(dist.every(d => d >= 0), `${cols}x${rows} seed ${seed}: a cell cannot be reached`);
        const path = Maze.solve(m, m.start, m.goal);
        assert.ok(path && path[0] === m.start && path.at(-1) === m.goal, `${cols}x${rows} seed ${seed}: no route`);
        assert.strictEqual(path.length - 1, dist[m.goal], "the route is a shortest one");
        for (let k = 1; k < path.length; k++) {                    // every step goes through an opening
          const a = path[k - 1], b = path[k], d = Maze.DIRS.find(d => (a % cols + d.dx) + ((a / cols | 0) + d.dy) * cols === b);
          assert.ok(d && m.open[a] & d.bit && m.open[b] & d.back, "route steps through a wall");
        }
        for (let i = 0; i < m.open.length; i++) {                  // openings are two-sided and stay inside
          const x = i % cols, y = (i / cols) | 0;
          for (const d of Maze.DIRS) if (m.open[i] & d.bit) {
            assert.ok(x + d.dx >= 0 && y + d.dy >= 0 && x + d.dx < cols && y + d.dy < rows, "opening leads outside");
            assert.ok(m.open[(y + d.dy) * cols + x + d.dx] & d.back, "one-sided opening");
          }
        }
        made++;
      }
    }
  }
}
console.log(`PASS ${made} mazes: every cell reachable, start to goal solvable`);

const a = Maze.generate(15, 10, 1234), b = Maze.generate(15, 10, 1234), c = Maze.generate(15, 10, 1235);
assert.deepStrictEqual([...a.open], [...b.open]);
assert.notDeepStrictEqual([...a.open], [...c.open]);
assert.deepStrictEqual(Maze.scatter(a, 12, 5), Maze.scatter(b, 12, 5));
console.log("PASS the same seed gives the same maze, a different seed a different one");

for (const t of Themes) {
  const m = Maze.generate(t.cols, t.rows, 42);
  const items = Maze.scatter(m, t.items + 2 * (t.portals || 0), 42);
  assert.strictEqual(items.length, t.items + 2 * (t.portals || 0), `${t.name}: not enough room for its collectibles`);
  assert.ok(!items.includes(m.start) && !items.includes(m.goal), `${t.name}: collectible on start or goal`);
  assert.ok(Maze.solve(m, m.start, m.goal), `${t.name}: unsolvable`);
  assert.ok(t.bar && t.win && t.collect && t.friend, `${t.name}: missing words`);
}
console.log(`PASS ${Themes.length} themes have a solvable maze and words to read`);
