// Maze making and solving. No DOM, so it runs in Node for the tests.
// A maze is { cols, rows, open, start, goal, seed }. open[y * cols + x] holds one bit per side that
// has no wall: N, E, S, W.
"use strict";

const Maze = (() => {
  const N = 1, E = 2, S = 4, W = 8;
  const DIRS = [
    { bit: N, back: S, dx: 0, dy: -1 },
    { bit: E, back: W, dx: 1, dy: 0 },
    { bit: S, back: N, dx: 0, dy: 1 },
    { bit: W, back: E, dx: -1, dy: 0 },
  ];

  function rng(seed) {                       // mulberry32: the same seed always gives the same maze
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Carve a perfect maze with a depth-first walk (every cell reachable, exactly one route between
  // any two cells), then knock out a few extra walls so there are loops and more than one way.
  function generate(cols, rows, seed, loops = 0.04) {
    const rand = rng(seed), open = new Uint8Array(cols * rows), seen = new Uint8Array(cols * rows);
    const stack = [0];
    seen[0] = 1;
    while (stack.length) {
      const i = stack[stack.length - 1], x = i % cols, y = (i / cols) | 0;
      const next = DIRS.filter(d => {
        const nx = x + d.dx, ny = y + d.dy;
        return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx];
      });
      if (!next.length) { stack.pop(); continue; }
      const d = next[Math.floor(rand() * next.length)], j = (y + d.dy) * cols + x + d.dx;
      open[i] |= d.bit; open[j] |= d.back; seen[j] = 1;
      stack.push(j);
    }
    for (let k = Math.round(cols * rows * loops); k > 0; k--) {
      const x = Math.floor(rand() * cols), y = Math.floor(rand() * rows), d = DIRS[Math.floor(rand() * 4)];
      const nx = x + d.dx, ny = y + d.dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      open[y * cols + x] |= d.bit; open[ny * cols + nx] |= d.back;
    }
    const maze = { cols, rows, open, seed, start: 0, goal: 0 };
    maze.goal = farthest(maze, maze.start);
    return maze;
  }

  // Walking distance from `from` to every cell (-1 where unreachable).
  function distances(maze, from) {
    const dist = new Int32Array(maze.cols * maze.rows).fill(-1), queue = [from];
    dist[from] = 0;
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q], x = i % maze.cols, y = (i / maze.cols) | 0;
      for (const d of DIRS) {
        const nx = x + d.dx, ny = y + d.dy, j = ny * maze.cols + nx;
        if (maze.open[i] & d.bit && dist[j] < 0) { dist[j] = dist[i] + 1; queue.push(j); }
      }
    }
    return dist;
  }

  function farthest(maze, from) {
    const dist = distances(maze, from);
    return dist.reduce((best, d, i) => (d > dist[best] ? i : best), from);
  }

  // The cells of a shortest route from `from` to `to`, both included; null if there is none.
  function solve(maze, from, to) {
    const dist = distances(maze, to);
    if (dist[from] < 0) return null;
    const path = [from];
    for (let i = from; i !== to;) {
      const x = i % maze.cols, y = (i / maze.cols) | 0;
      const d = DIRS.find(d => maze.open[i] & d.bit && dist[(y + d.dy) * maze.cols + x + d.dx] === dist[i] - 1);
      i = (y + d.dy) * maze.cols + x + d.dx;
      path.push(i);
    }
    return path;
  }

  // Cells to put things in: not the start or the goal, spread out by seed.
  function scatter(maze, count, seed) {
    const rand = rng(seed ^ 0x9e3779b9), cells = [];
    for (let i = 0; i < maze.cols * maze.rows; i++) if (i !== maze.start && i !== maze.goal) cells.push(i);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    return cells.slice(0, Math.min(count, cells.length));
  }

  return { N, E, S, W, DIRS, rng, generate, distances, solve, scatter };
})();

if (typeof module !== "undefined") module.exports = Maze;
