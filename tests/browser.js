// Plays every level in a real (muted, headless) Chromium using only key presses, following the
// shortest route, and checks that each one is won with no console errors.
// Needs playwright-core and a Chromium: PLAYWRIGHT=<path to playwright-core> CHROME=<path to chrome>
// node tests/browser.js    (starts its own static server on a spare port and stops it again)
"use strict";
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), assert = require("node:assert");
const home = process.env.HOME;
const { chromium } = require(process.env.PLAYWRIGHT || home + "/development/digitize_notes/node_modules/playwright-core");
const CHROME = process.env.CHROME || home + "/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome";
const KEY = { 0: "ArrowUp", 1: "ArrowRight", 2: "ArrowDown", 3: "ArrowLeft" };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".svg": "image/svg+xml" };
const root = path.join(__dirname, "..", "web");

const server = http.createServer((req, res) => {
  const file = path.join(root, req.url.split("?")[0] === "/" ? "index.html" : req.url.split("?")[0]);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" }); res.end(data);
  });
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--mute-audio"] });
  const page = await browser.newPage({ viewport: { width: 960, height: 756 } });
  const errors = [];
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", e => errors.push(String(e)));
  try {
    const count = await (async () => { await page.goto(`http://localhost:${port}/`); return page.evaluate(() => THEMES.length); })();
    for (let n = Number(process.env.FROM || 1); n <= count; n++) {
      await page.goto(`http://localhost:${port}/?level=${n}&seed=${n * 101}`);
      await page.keyboard.press("Space");                                   // level card -> play
      assert.strictEqual(await page.evaluate(() => screen), "play");
      for (let guard = 0; guard < 2000; guard++) {
        // the straight run of the shortest route that starts here: hold the key until the last
        // cell of the run has been entered, then let go
        const step = await page.evaluate(() => {
          if (arrivedAt !== null) return "arrived";
          const route = Maze.solve(maze, cell, maze.goal), dir = i => Maze.DIRS.findIndex(d => route[i] + d.dx + d.dy * maze.cols === route[i + 1]);
          let end = 1;
          while (end + 1 < route.length && dir(end) === dir(0)) end++;
          return { d: dir(0), end: route[end] };
        });
        if (step === "arrived") break;
        await page.keyboard.down(KEY[step.d]);
        await page.waitForFunction(end => cell === end || (move && move.to === end) || arrivedAt !== null, step.end, { polling: 5, timeout: 5000 });
        await page.keyboard.up(KEY[step.d]);
        await page.waitForFunction(() => !move, null, { polling: 5, timeout: 5000 });
      }
      await page.waitForFunction(() => screen === "win", null, { timeout: 8000 });
      const result = await page.evaluate(() => ({ name: theme.name, got, total, size: `${maze.cols}x${maze.rows}` }));
      console.log(`PASS level ${n} ${result.name} (${result.size}) won, ${result.got}/${result.total} collected`);
    }
    assert.deepStrictEqual(errors, [], "console errors");
    console.log("PASS no console errors");
  } finally {
    await browser.close(); server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
