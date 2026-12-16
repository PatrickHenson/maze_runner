// Screens, keyboard input, walking through the maze and the instruction bar.
"use strict";

const VIEW_W = 960, VIEW_H = 672, BAR_H = 84, TOTAL_H = VIEW_H + BAR_H, SPEED = 7.5;
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const SAVE_KEY = "mazeRunner.level";
const DIR_OF = {
  ArrowUp: Maze.DIRS[0], KeyW: Maze.DIRS[0], ArrowRight: Maze.DIRS[1], KeyD: Maze.DIRS[1],
  ArrowDown: Maze.DIRS[2], KeyS: Maze.DIRS[2], ArrowLeft: Maze.DIRS[3], KeyA: Maze.DIRS[3],
};
const params = new URLSearchParams(location.search);

let mazeLayer = null;                // the floor and walls, drawn once per maze
let screen = "title";                 // title | card | play | win
let levelNo = 0, theme = THEMES[0], maze = null, geom = null, seed = 0;
let cell = 0, move = null, face = { x: 0, y: 1 };
let items = new Map(), portals = new Map(), tele = -1, lastDir = null, got = 0, total = 0, particles = [];
let clock = 0, trailUntil = 0, arrivedAt = null, held = [], latch = null;

function fit() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / TOTAL_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + "px";
  canvas.style.height = Math.floor(TOTAL_H * scale) + "px";
}
window.addEventListener("resize", fit);

function save(n) {
  try { localStorage.setItem(SAVE_KEY, String(n)); } catch (err) { console.warn("progress not saved:", err); }
}
function saved() {
  try { return Math.min(THEMES.length - 1, Math.max(0, Number(localStorage.getItem(SAVE_KEY)) || 0)); }
  catch (err) { console.warn("progress not loaded:", err); return 0; }
}

// A new random maze for this level (or the one named by ?seed= when testing).
function newMaze() {
  theme = THEMES[levelNo];
  seed = params.has("seed") ? Number(params.get("seed")) : Math.floor(Math.random() * 1e9);
  maze = Maze.generate(theme.cols, theme.rows, seed);
  geom = Art.geometry(maze, VIEW_W, VIEW_H);
  mazeLayer = document.createElement("canvas"); mazeLayer.width = VIEW_W; mazeLayer.height = VIEW_H;
  Art.drawMaze(mazeLayer.getContext("2d"), maze, theme, geom);
  cell = maze.start; move = null; face = { x: 0, y: 1 };
  const spots = Maze.scatter(maze, theme.items + 2 * (theme.portals || 0), seed);
  items = new Map(spots.slice(0, theme.items).map((c, k) => [c, k]));
  portals = new Map();           // each pair of swirls leads to each other
  for (let k = theme.items; k < spots.length; k += 2) { portals.set(spots[k], spots[k + 1]); portals.set(spots[k + 1], spots[k]); }
  tele = -1; lastDir = null;
  total = items.size; got = 0; particles = []; arrivedAt = null; held = []; latch = null; trailUntil = 0;
}
function goTo(next) { screen = next; if (next === "card") newMaze(); }

const openings = c => Maze.DIRS.filter(d => maze.open[c] & d.bit);
function want() {
  if (held.length) return held[held.length - 1];
  if (latch && clock - latch.at < 0.1) return latch.dir;
  // on slippery snow you keep gliding along a corridor until you reach a choice or a dead end
  if (theme.slide && lastDir && cell !== maze.goal) {
    const ways = openings(cell).filter(d => d.bit !== lastDir.back);
    if (ways.length === 1 && openings(cell).length === 2) return ways[0];
  }
  return null;
}

function burst(x, y, color) {
  for (let i = 0; i < 9; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 120;
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.8, color });
  }
}
function arrive() {
  if (cell !== tele) tele = -1;
  if (portals.has(cell) && tele < 0) {
    const from = Art.centre(geom, cell, maze);
    burst(from.x, from.y, "#c06bff"); cell = tele = portals.get(cell); Sound.play("portal");
    const to = Art.centre(geom, cell, maze);
    burst(to.x, to.y, "#3fd0ff");
  }
  const c = Art.centre(geom, cell, maze);
  if (items.has(cell)) { items.delete(cell); got++; Sound.play("collect"); burst(c.x, c.y, "#ffe14a"); }
  if (cell === maze.goal) { arrivedAt = clock; Sound.play("door"); }
}

function update(dt) {
  clock += dt;
  particles = particles.filter(p => (p.life -= dt) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
  if (screen !== "play") return;
  if (arrivedAt !== null) {
    if (clock - arrivedAt > 0.5 && !particles.length) for (let i = 0; i < 14; i++) burst(Art.centre(geom, maze.goal, maze).x, Art.centre(geom, maze.goal, maze).y, ["#ff5fa8", "#ffe14a", "#5fe8ff", "#7dff6a"][i % 4]);
    if (clock - arrivedAt > 1.6) { Sound.play("win"); save((levelNo + 1) % THEMES.length); screen = "win"; }
    return;
  }
  let left = dt;
  while (left > 0 && arrivedAt === null) {
    if (!move) {
      const d = want();
      if (!d || !(maze.open[cell] & d.bit)) { if (d) face = { x: d.dx, y: d.dy }; break; }
      move = { to: (Math.floor(cell / maze.cols) + d.dy) * maze.cols + (cell % maze.cols) + d.dx, t: 0 };
      face = { x: d.dx, y: d.dy }; lastDir = d;
    }
    const need = (1 - move.t) / SPEED;
    if (left < need) { move.t += left * SPEED; break; }
    left -= need; cell = move.to; move = null; arrive();
  }
}

// ---- drawing ----
function textFit(text, x, y, maxWidth, size, color, align = "left", weight = "bold") {
  let s = size;
  ctx.font = `${weight} ${s}px system-ui, sans-serif`;
  while (ctx.measureText(text).width > maxWidth && s > 12) ctx.font = `${weight} ${--s}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.lineJoin = "round";
  if (y < VIEW_H) { ctx.lineWidth = Math.max(3, s / 7); ctx.strokeStyle = "rgba(20,10,50,.85)"; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

let bar = null;                       // what the instruction bar says this frame
const setBar = (main, sub, right) => { bar = { main, sub, right }; };
function drawBar({ main, sub, right }) {
  ctx.fillStyle = "#14102a"; ctx.fillRect(0, VIEW_H, VIEW_W, BAR_H);
  ctx.fillStyle = "#3b2f6b"; ctx.fillRect(0, VIEW_H, VIEW_W, 3);
  textFit(main, 24, VIEW_H + 38, right ? 640 : 912, 30, "#fff");
  textFit(sub, 24, VIEW_H + 68, right ? 640 : 912, 20, "#b8b0e0", "left", "normal");
  if (right) {
    Art.drawCollect(ctx, theme.id, 748, VIEW_H + 42, 46);
    textFit(`${got} / ${total}`, 780, VIEW_H + 54, 160, 38, "#ffe14a");
  }
}

function drawTrail(s) {
  const route = Maze.solve(maze, cell, maze.goal).map(i => Art.centre(geom, i, maze));
  ctx.save(); ctx.setLineDash([2, s * 0.22]); ctx.lineCap = "round"; ctx.lineWidth = Math.max(5, s * 0.14);
  ctx.strokeStyle = `rgba(255,230,90,${Math.min(1, trailUntil - clock)})`; ctx.beginPath();
  route.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y))); ctx.stroke(); ctx.restore();
}

function drawPlay() {
  Art.background(ctx, theme, clock, VIEW_W, VIEW_H);
  ctx.drawImage(mazeLayer, 0, 0);
  const s = geom.size;
  Art.startPad(ctx, Art.centre(geom, maze.start, maze), s, clock);
  if (!theme.dark && clock < trailUntil) drawTrail(s);
  let n = 0;
  portals.forEach((_, i) => Art.portal(ctx, Art.centre(geom, i, maze), s, clock, n++ >> 1));
  const a = Art.centre(geom, cell, maze), b = move ? Art.centre(geom, move.to, maze) : a, t = move ? move.t : 0;
  const px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t;
  if (theme.dark) Art.darkness(ctx, px, py, s * 3.2, VIEW_W, VIEW_H);
  if (theme.dark && clock < trailUntil) drawTrail(s);
  items.forEach((k, i) => Art.collectible(ctx, theme, Art.centre(geom, i, maze), s, clock, k));
  Art.goal(ctx, theme, Art.centre(geom, maze.goal, maze), s, clock, arrivedAt === null ? 0 : Math.min(1, (clock - arrivedAt) * 3));
  if (arrivedAt === null || clock - arrivedAt < 0.5) Art.explorer(ctx, px, py, s * 0.8, face, clock, !!move);
  for (const p of particles) Art.sparkle(ctx, p.x, p.y, 6, Math.max(0, p.life), p.color);
  setBar(theme.bar, "Walk with the arrow keys. H = hint. R = new maze.", true);
}

function panel(w, h) {
  Art.box(ctx, (VIEW_W - w) / 2, (VIEW_H - h) / 2, w, h, 26, "rgba(20,16,42,.92)", "#fff", 4);
}

function drawTitle() {
  Art.background(ctx, THEMES[Math.floor(clock / 3) % THEMES.length], clock, VIEW_W, VIEW_H);
  textFit("Maze Runner", VIEW_W / 2, 150, 800, 110, "#fff", "center");
  THEMES.forEach((t, i) => Art.friend(ctx, t.id, 110 + i * 123, 300 + Math.sin(clock * 3 + i) * 6, 96));
  const n = saved();
  textFit("Press SPACE to play", VIEW_W / 2, 480, 800, 48, "#ffe14a", "center");
  if (n > 0) textFit(`Keep going at level ${n + 1}.  Press N to start at the beginning.`, VIEW_W / 2, 540, 880, 28, "#fff", "center");
  setBar(n > 0 ? "Press SPACE to keep going." : "Press SPACE to play.", "Find the door in every maze. Walk with the arrow keys.", false);
}

function drawCard() {
  Art.background(ctx, theme, clock, VIEW_W, VIEW_H);
  panel(720, 500);
  textFit(`Level ${levelNo + 1} of ${THEMES.length}`, VIEW_W / 2, 200, 600, 30, "#b8b0e0", "center");
  textFit(theme.name, VIEW_W / 2, 270, 660, 64, "#fff", "center");
  Art.friend(ctx, theme.id, VIEW_W / 2, 390, 150);
  textFit(`${theme.friend} is waiting at the door.`, VIEW_W / 2, 500, 660, 32, "#ffe14a", "center");
  textFit("Press SPACE to go.", VIEW_W / 2, 560, 660, 28, "#fff", "center");
  setBar(theme.bar, "Walk with the arrow keys. H = hint. R = new maze.", false);
}

function drawWin() {
  drawPlay();
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(760, 480);
  textFit("You did it!", VIEW_W / 2, 210, 700, 76, "#ffe14a", "center");
  Art.friend(ctx, theme.id, VIEW_W / 2 - 230, 370, 150);
  textFit(theme.win, VIEW_W / 2 + 90, 330, 400, 30, "#fff", "center");
  textFit(`You got ${got} of ${total} ${theme.collect}.`, VIEW_W / 2 + 90, 390, 400, 30, "#b8f0ff", "center");
  const last = levelNo === THEMES.length - 1;
  textFit(last ? "Press SPACE to go back to the start." : "Press SPACE for the next maze.", VIEW_W / 2, 500, 700, 32, "#fff", "center");
  textFit("Press R to play this place again.", VIEW_W / 2, 546, 700, 24, "#b8b0e0", "center", "normal");
  const t = clock % 1.2;
  if (t < 0.05) for (let i = 0; i < 5; i++) burst(120 + Math.random() * 720, 90 + Math.random() * 120, ["#ff5fa8", "#ffe14a", "#5fe8ff", "#7dff6a"][i % 4]);
  for (const p of particles) Art.sparkle(ctx, p.x, p.y, 7, Math.max(0, p.life), p.color);
  setBar("Great job! You found the door.", "Press SPACE for the next maze.", true);
}

function draw() {
  ctx.clearRect(0, 0, VIEW_W, TOTAL_H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VIEW_W, VIEW_H); ctx.clip();
  if (screen === "title") drawTitle();
  else if (screen === "card") drawCard();
  else if (screen === "win") drawWin();
  else drawPlay();
  ctx.restore();
  drawBar(bar);
}

// ---- input ----
window.addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  Sound.init();
  const dir = DIR_OF[e.code];
  if (dir || e.code === "Space") e.preventDefault();
  if (e.repeat) return;
  if (e.code === "KeyM") { Sound.toggleMute(); return; }
  if (dir) {
    held = held.filter(d => d !== dir).concat(dir); latch = { dir, at: clock };
    return;
  }
  const go = e.code === "Space" || e.code === "Enter";
  if (screen === "title") {
    if (go) { levelNo = saved(); Sound.play("start"); goTo("card"); }
    else if (e.code === "KeyN") { save(0); levelNo = 0; Sound.play("start"); goTo("card"); }
  } else if (screen === "card") {
    if (go) { Sound.play("start"); screen = "play"; }
    else if (e.code === "Escape") screen = "title";
  } else if (screen === "play") {
    if (e.code === "KeyH") { trailUntil = clock + 4; Sound.play("hint"); }
    else if (e.code === "KeyR" && arrivedAt === null) { Sound.play("again"); newMaze(); }
    else if (e.code === "Escape") screen = "title";
  } else if (screen === "win") {
    if (go) { levelNo = saved(); Sound.play("start"); goTo(levelNo === 0 ? "title" : "card"); }
    else if (e.code === "KeyR") { Sound.play("again"); goTo("card"); }
  }
});
window.addEventListener("keyup", e => { const d = DIR_OF[e.code]; if (d) held = held.filter(x => x !== d); });
window.addEventListener("blur", () => { held = []; });

let last = performance.now();
function frame(now) {
  update(Math.max(0, Math.min(0.05, (now - last) / 1000))); last = now;
  draw();
  requestAnimationFrame(frame);
}
fit();
if (params.has("level")) { levelNo = Math.min(THEMES.length - 1, Math.max(0, Number(params.get("level")) - 1)); goTo("card"); }
requestAnimationFrame(frame);
