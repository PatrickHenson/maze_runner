// Everything drawn on the canvas. Characters and collectibles are drawn in a 48x48 box centred on
// (0, 0) and scaled to the cell, so they look the same in a small maze and a big one.
"use strict";

const Art = (() => {
  const BLACK = "#17171d", RED = "#e0252f", TAU = Math.PI * 2;

  function path(ctx, fill, build, stroke, width = 2) {
    ctx.beginPath(); build();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke(); }
  }
  const circle = (ctx, x, y, r, fill, stroke, w) => path(ctx, fill, () => ctx.arc(x, y, r, 0, TAU), stroke, w);
  const oval = (ctx, x, y, rx, ry, fill, stroke, w, rot = 0) => path(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, TAU), stroke, w);
  const poly = (ctx, fill, pts, stroke, w) => path(ctx, fill, () => { pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }, stroke, w);
  const line = (ctx, pts, stroke, w) => path(ctx, null, () => pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))), stroke, w);
  function box(ctx, x, y, w, h, r, fill, stroke, lw) {
    path(ctx, fill, () => {
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }, stroke, lw);
  }
  function at(ctx, x, y, size, draw) {            // draw a 48-unit picture at (x, y), `size` pixels wide
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 48, size / 48); draw(); ctx.restore();
  }
  const hash = (a, b, c = 0) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519) ^ Math.imul(c + 7, 3266489917); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function star(ctx, x, y, r, fill, stroke) {
    poly(ctx, fill, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), stroke, 2);
  }

  // ---- the explorer: a little round helmet, red suit, black visor ----
  function explorer(ctx, x, y, size, face, t, moving) {
    const bob = moving ? Math.sin(t * 22) * 1.6 : Math.sin(t * 3) * 0.8;
    at(ctx, x, y + bob, size, () => {
      oval(ctx, 0, 21, 12, 3, "rgba(0,0,0,.25)");
      const step = moving ? Math.sin(t * 22) * 4 : 0;
      oval(ctx, -6, 17 + step * 0.3, 5, 4, BLACK); oval(ctx, 6, 17 - step * 0.3, 5, 4, BLACK);
      box(ctx, -11, -3, 22, 21, 8, RED, BLACK, 2.5);
      box(ctx, -5, 5, 10, 8, 3, "#ffd23d", BLACK, 1.5);
      circle(ctx, 0, -9, 14, "#f4f4f8", BLACK, 2.5);
      const dx = face.x * 4, dy = face.y * 3;
      box(ctx, -10 + dx, -16 + dy, 20, 14, 7, BLACK);
      oval(ctx, -4 + dx, -13 + dy, 3.4, 2, "rgba(255,255,255,.85)", null, 0, -0.4);
      circle(ctx, 0, -23, 2.4, RED, BLACK, 1.5); line(ctx, [[0, -21], [0, -23]], BLACK, 1.5);
    });
  }

  // ---- friends, waiting at the door ----
  const eyes = (ctx, y, gap, r, look = 0) => { for (const s of [-1, 1]) { circle(ctx, s * gap, y, r, "#fff", BLACK, 1.5); circle(ctx, s * gap + look, y + 0.5, r * 0.5, BLACK); } };
  const FRIENDS = {
    bunny(ctx) {
      for (const s of [-1, 1]) { oval(ctx, s * 7, -17, 4.5, 11, "#fff", "#9a9ab0", 2, s * 0.15); oval(ctx, s * 7, -17, 2, 8, "#ffb3d1", null, 0, s * 0.15); }
      oval(ctx, 0, 12, 13, 11, "#fff", "#9a9ab0", 2); oval(ctx, 0, 14, 7, 6, "#ffe6ef");
      circle(ctx, 0, -3, 12, "#fff", "#9a9ab0", 2); eyes(ctx, -5, 5, 2.6);
      oval(ctx, 0, 0, 2.5, 1.8, "#ff8fb8"); line(ctx, [[0, 2], [0, 4], [-3, 6]], "#9a9ab0", 1.5); line(ctx, [[0, 4], [3, 6]], "#9a9ab0", 1.5);
      for (const s of [-1, 1]) { line(ctx, [[s * 8, 1], [s * 16, 0]], "#9a9ab0", 1); line(ctx, [[s * 8, 3], [s * 16, 5]], "#9a9ab0", 1); }
      circle(ctx, 0, 23, 0.1, null);
    },
    pumpkin(ctx) {
      box(ctx, -2.5, -22, 5, 8, 2, "#4fb83a", "#2a6a1a", 1.5);
      oval(ctx, 0, 3, 22, 18, "#ff8c1a", "#a14d10", 2.5);
      for (const k of [-11, 0, 11]) path(ctx, null, () => ctx.ellipse(k, 3, Math.abs(k) / 3 + 3, 17, 0, -1.6, 1.6, k < 0), "#c96a00", 1.5);
      poly(ctx, "#ffe14a", [[-11, -4], [-5, -4], [-8, -10]], BLACK, 1.5); poly(ctx, "#ffe14a", [[11, -4], [5, -4], [8, -10]], BLACK, 1.5);
      poly(ctx, "#ffe14a", [[-3, 3], [3, 3], [0, -1]], BLACK, 1.5);
      path(ctx, "#ffe14a", () => { ctx.moveTo(-12, 8); ctx.quadraticCurveTo(0, 22, 12, 8); ctx.quadraticCurveTo(0, 14, -12, 8); }, BLACK, 1.5);
    },
    vampire(ctx) {
      poly(ctx, "#2b1245", [[-22, 20], [-14, -8], [14, -8], [22, 20]], BLACK, 2);
      poly(ctx, "#c4162a", [[-16, 20], [-11, -4], [11, -4], [16, 20]]);
      circle(ctx, 0, -6, 12, "#f1e6f5", "#6a5a78", 2);
      path(ctx, BLACK, () => { ctx.moveTo(-12, -8); ctx.lineTo(0, -1); ctx.lineTo(12, -8); ctx.arc(0, -6, 12, -0.15, Math.PI + 0.15, true); }, BLACK, 1);
      eyes(ctx, -4, 5, 2.8); circle(ctx, -5, -4, 1.3, "#c4162a"); circle(ctx, 5, -4, 1.3, "#c4162a");
      path(ctx, "#fff", () => { ctx.moveTo(-5, 3); ctx.quadraticCurveTo(0, 8, 5, 3); ctx.quadraticCurveTo(0, 5, -5, 3); }, BLACK, 1.5);
      poly(ctx, "#fff", [[-3.5, 4], [-2, 4.6], [-2.8, 7.5]], BLACK, 1); poly(ctx, "#fff", [[3.5, 4], [2, 4.6], [2.8, 7.5]], BLACK, 1);
      poly(ctx, "#2b1245", [[-12, 4], [0, 9], [-7, 15]], BLACK, 1.5); poly(ctx, "#2b1245", [[12, 4], [0, 9], [7, 15]], BLACK, 1.5);
    },
    zombie(ctx) {
      box(ctx, -12, 6, 24, 16, 5, "#4a7bd0", BLACK, 2);
      for (const s of [-1, 1]) { line(ctx, [[s * 11, 9], [s * 20, 2]], "#7fb14a", 6); circle(ctx, s * 21, 1, 3.5, "#8fc65a", "#4d6b3a", 1.5); }
      box(ctx, -12, -18, 24, 24, 9, "#8fc65a", "#4d6b3a", 2.5);
      line(ctx, [[-8, -18], [-5, -23], [-1, -19], [3, -24], [7, -19]], "#5a4a3a", 3);
      circle(ctx, -5, -8, 5, "#fff", BLACK, 1.5); circle(ctx, 6, -7, 3.4, "#fff", BLACK, 1.5); circle(ctx, -4, -7.5, 2, BLACK); circle(ctx, 7, -7, 1.5, BLACK);
      path(ctx, "#fff", () => { ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, 7, 7, 0); ctx.lineTo(7, 1); ctx.quadraticCurveTo(0, 4, -6, 1); }, BLACK, 1.5);
      line(ctx, [[-4, 0], [-4, 3]], BLACK, 1); line(ctx, [[0, 2], [0, 5]], BLACK, 1); line(ctx, [[4, 1], [4, 3]], BLACK, 1);
    },
    santa(ctx) {
      oval(ctx, 0, 14, 15, 11, "#e0252f", "#8a1119", 2);
      circle(ctx, 0, -4, 12, "#ffd9b5", "#b8845a", 2); eyes(ctx, -6, 5, 2.4); circle(ctx, -7, 0, 2.5, "#ff9a9a"); circle(ctx, 7, 0, 2.5, "#ff9a9a"); circle(ctx, 0, -2, 3, "#ff7a7a");
      path(ctx, "#fff", () => { ctx.moveTo(-12, -2); ctx.quadraticCurveTo(-14, 16, 0, 20); ctx.quadraticCurveTo(14, 16, 12, -2); ctx.quadraticCurveTo(0, 6, -12, -2); }, "#b8c4d6", 1.5);
      path(ctx, "#ffd9b5", () => { ctx.moveTo(-3, 5); ctx.quadraticCurveTo(0, 9, 3, 5); });
      poly(ctx, "#e0252f", [[-13, -8], [-2, -26], [14, -20], [12, -8]], "#8a1119", 2);
      box(ctx, -15, -12, 30, 7, 3.5, "#fff", "#b8c4d6", 1.5); circle(ctx, 14, -21, 4.5, "#fff", "#b8c4d6", 1.5);
    },
    pirate(ctx) {
      box(ctx, -12, 6, 24, 16, 5, "#fff", "#8a8aa0", 2); for (const k of [-6, 0, 6]) line(ctx, [[k, 6], [k, 22]], "#c4162a", 3);
      circle(ctx, 0, -6, 12, "#ffd9b5", "#b8845a", 2); eyes(ctx, -6, 5, 2.4); circle(ctx, -5, -6, 5.5, BLACK); line(ctx, [[-10, -9], [8, -14]], BLACK, 1.5);
      path(ctx, null, () => ctx.arc(0, 0, 5, 0.3, Math.PI - 0.3), BLACK, 1.8); circle(ctx, 8, 0, 2.2, "#ff9a9a");
      path(ctx, BLACK, () => { ctx.moveTo(-18, -12); ctx.quadraticCurveTo(0, -34, 18, -12); ctx.quadraticCurveTo(0, -17, -18, -12); }, "#000", 1);
      star(ctx, 0, -17, 4, "#ffd23d", null);
    },
    ghost(ctx) {
      path(ctx, "#fff", () => { ctx.moveTo(-15, 20); ctx.lineTo(-15, -4); ctx.arc(0, -4, 15, Math.PI, 0); ctx.lineTo(15, 20); ctx.quadraticCurveTo(10, 14, 7.5, 20); ctx.quadraticCurveTo(2.5, 14, 0, 20); ctx.quadraticCurveTo(-2.5, 14, -7.5, 20); ctx.quadraticCurveTo(-10, 14, -15, 20); }, "#8c9cc4", 2.5);
      eyes(ctx, -5, 6, 3.4); circle(ctx, -9, 2, 2.6, "#ffb3d1"); circle(ctx, 9, 2, 2.6, "#ffb3d1");
      path(ctx, "#ffb3d1", () => ctx.ellipse(0, 4, 3, 3.6, 0, 0, TAU), BLACK, 1.3);
      for (const s of [-1, 1]) line(ctx, [[s * 14, 4], [s * 21, -2]], "#fff", 5);
    },
    dino(ctx) {
      path(ctx, "#4fb83a", () => { ctx.moveTo(10, 14); ctx.quadraticCurveTo(26, 16, 24, 4); ctx.quadraticCurveTo(20, 10, 12, 6); }, "#2a6a1a", 2);
      oval(ctx, 0, 8, 14, 13, "#5fd048", "#2a6a1a", 2.5); oval(ctx, 0, 12, 8, 8, "#d8f5a0");
      for (const [x, y] of [[-8, -4], [-3, -9], [3, -9], [8, -4]]) poly(ctx, "#ffb020", [[x - 3.5, y + 3], [x, y - 5], [x + 3.5, y + 3]], "#a86a00", 1.2);
      box(ctx, -13, -16, 26, 17, 8, "#5fd048", "#2a6a1a", 2.5); eyes(ctx, -9, 5, 3.4);
      circle(ctx, -3, -3, 1, "#2a6a1a"); circle(ctx, 3, -3, 1, "#2a6a1a");
      path(ctx, "#fff", () => { ctx.moveTo(-7, -1); ctx.quadraticCurveTo(0, 5, 7, -1); ctx.quadraticCurveTo(0, 1.5, -7, -1); }, BLACK, 1.3);
    },
    space(ctx) {
      for (const s of [-1, 1]) { line(ctx, [[s * 6, -14], [s * 11, -24]], "#7a3ac0", 2.5); circle(ctx, s * 11, -25, 3.5, "#ffd93d", "#b8860b", 1.5); line(ctx, [[s * 14, 4], [s * 22, -3]], "#7a3ac0", 5); circle(ctx, s * 22, -4, 3.5, "#b18cff", "#5a32b8", 1.5); }
      for (let i = -3; i <= 3; i++) poly(ctx, "#7a3ac0", [[i * 5 - 3, -8], [i * 5, -17], [i * 5 + 3, -8]]);
      oval(ctx, 0, 4, 17, 19, "#b18cff", "#5a32b8", 2.5);
      for (const x of [-7, 0, 7]) { circle(ctx, x, -3 - (x ? 0 : 3), 4.6, "#fff", BLACK, 1.5); circle(ctx, x, -3 - (x ? 0 : 3), 2.2, BLACK); }
      path(ctx, "#fff", () => { ctx.moveTo(-6, 8); ctx.quadraticCurveTo(0, 16, 6, 8); ctx.closePath(); }, BLACK, 1.5);
    },
  };

  // ---- things to collect ----
  const EGG_COLORS = [["#ff8fc0", "#fff"], ["#7fd0ff", "#ffe14a"], ["#a8e060", "#fff"], ["#ffcf5a", "#ff6a8a"]];
  const COLLECT = {
    bunny(ctx, k) {
      const [a, b] = EGG_COLORS[k % 4];
      oval(ctx, 0, 1, 9, 12, a, "rgba(0,0,0,.45)", 1.5); line(ctx, [[-8, 2], [-4, -1], [0, 3], [4, -1], [8, 2]], b, 2.5);
    },
    pumpkin(ctx, k) {
      const c = ["#ff8c1a", "#b06bff", "#4fd6a0"][k % 3];
      poly(ctx, c, [[-12, -5], [-8, -5], [-8, 5], [-12, 5], [-8, 0]], "rgba(0,0,0,.4)", 1.5); poly(ctx, c, [[12, -5], [8, -5], [8, 5], [12, 5], [8, 0]], "rgba(0,0,0,.4)", 1.5);
      circle(ctx, 0, 0, 8, c, "rgba(0,0,0,.45)", 1.5); line(ctx, [[-4, -5], [4, 5]], "rgba(255,255,255,.7)", 2);
    },
    vampire(ctx) {
      path(ctx, "#ffe86a", () => { ctx.arc(0, 0, 11, 0.5, TAU - 0.5); ctx.arc(5, 0, 8.5, TAU - 0.9, 0.9, true); }, "#b8860b", 1.5);
      circle(ctx, 11, -8, 1.8, "#fff");
    },
    zombie(ctx, k) {
      poly(ctx, "#e8a860", [[-9, -1], [9, -1], [7, 10], [-7, 10]], "#8a5a20", 1.5);
      path(ctx, ["#ff8fc0", "#8fe0ff", "#fff08f"][k % 3], () => { ctx.moveTo(-10, -1); ctx.quadraticCurveTo(-10, -9, 0, -8); ctx.quadraticCurveTo(10, -9, 10, -1); ctx.quadraticCurveTo(0, 3, -10, -1); }, "rgba(0,0,0,.4)", 1.5);
      circle(ctx, 0, -11, 3, "#e0252f", "#8a1119", 1.2);
    },
    santa(ctx, k) {
      const c = ["#e0252f", "#2f9a5a", "#3d8bff"][k % 3];
      box(ctx, -10, -7, 20, 17, 2, c, "rgba(0,0,0,.4)", 1.5); box(ctx, -2.5, -7, 5, 17, 0, "#ffd23d"); box(ctx, -10, -2, 20, 5, 0, "#ffd23d");
      path(ctx, null, () => { ctx.moveTo(0, -7); ctx.quadraticCurveTo(-8, -17, -3, -11); ctx.moveTo(0, -7); ctx.quadraticCurveTo(8, -17, 3, -11); }, "#ffd23d", 2.5);
    },
    pirate(ctx) {
      circle(ctx, 0, 0, 10, "#ffcc33", "#8a6d00", 2); circle(ctx, 0, 0, 6.5, null, "#ffe48a", 1.5); star(ctx, 0, 0, 4, "#ffe48a", null);
    },
    space(ctx) { star(ctx, 0, 0, 12, "#ffe14a", "#b8860b"); },
    ghost(ctx, k) {
      const c = ["#ff6fa8", "#6fd0ff", "#ffd23d"][k % 3];
      line(ctx, [[0, 2], [2, 13]], "#fff", 2.5); circle(ctx, 0, -3, 9, c, "rgba(0,0,0,.4)", 1.5);
      path(ctx, null, () => ctx.arc(0, -3, 4.5, 0, Math.PI * 1.5), "#fff", 2);
    },
    dino(ctx, k) {
      path(ctx, ["#5fd048", "#8fe05a", "#3fb860"][k % 3], () => { ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-12, -10, 10, -10); ctx.quadraticCurveTo(12, 10, -10, 8); }, "#2a6a1a", 1.8);
      line(ctx, [[-9, 7], [6, -6]], "#2a6a1a", 1.8);
    },
  };

  // ---- the scenery behind and around the maze ----
  const AMBIENT = { bunny: "clouds", pirate: "clouds", dino: "clouds", pumpkin: "bats", vampire: "bats", zombie: "bubbles", ghost: "stars", santa: "snow", space: "stars" };
  function ambient(ctx, kind, w, h, t, theme) {
    for (let i = 0; i < 26; i++) {
      const sx = hash(i, 1), sy = hash(i, 2), sp = 0.2 + hash(i, 3) * 0.8;
      if (kind === "clouds") {
        if (i > 7) break;
        const x = ((sx * w + t * 14 * sp) % (w + 240)) - 120, y = 30 + sy * h * 0.8;
        for (const [dx, dy, r] of [[0, 0, 26], [28, 6, 20], [-26, 8, 18], [8, -10, 20]]) circle(ctx, x + dx, y + dy, r, "rgba(255,255,255,.55)");
      } else if (kind === "snow") {
        const x = (sx * w + Math.sin(t * sp + i) * 20 + w) % w, y = ((sy * h + t * 40 * sp) % (h + 20)) - 10;
        circle(ctx, x, y, 2 + sp * 2.5, "#fff");
      } else if (kind === "stars") {
        circle(ctx, sx * w, sy * h, 1 + sp * 1.8 + Math.sin(t * 3 + i) * 0.7, "#fff");
      } else if (kind === "bubbles") {
        const x = sx * w, y = h - ((sy * h + t * 22 * sp) % (h + 30)) + 15;
        circle(ctx, x + Math.sin(t + i) * 8, y, 4 + sp * 8, "rgba(190,255,140,.25)", "rgba(210,255,170,.5)", 1.5);
      } else if (kind === "bats") {
        if (i > 5) break;
        const x = ((sx * w + t * 60 * sp) % (w + 100)) - 50, y = 40 + sy * h * 0.7 + Math.sin(t * 2 + i) * 18, f = Math.sin(t * 14 + i) * 6;
        poly(ctx, "#0c0614", [[x, y], [x - 14, y - 8 + f], [x - 8, y + 3], [x - 3, y - 2], [x, y + 4], [x + 3, y - 2], [x + 8, y + 3], [x + 14, y - 8 + f]]);
      }
    }
  }
  function background(ctx, theme, t, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, theme.sky[0]); g.addColorStop(1, theme.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ambient(ctx, AMBIENT[theme.id], w, h, t, theme);
  }

  // ---- floor sprinkles that make each place feel different ----
  const SPRINKLE = {
    bunny(ctx, k) { for (let i = 0; i < 5; i++) circle(ctx, (i - 2) * 3.2, 0, 1.9, "#fff"); circle(ctx, 0, 0, 1.8, "#ffd23d"); },
    pumpkin(ctx) { poly(ctx, "#c96a00", [[-5, 3], [0, -5], [5, 3]]); },
    vampire(ctx) { circle(ctx, 0, 0, 2, "#6a4a90"); circle(ctx, 4, 3, 1.2, "#6a4a90"); },
    zombie(ctx) { line(ctx, [[-4, -2], [0, 2], [4, -2]], "#6b8a5a", 2); },
    santa(ctx) { line(ctx, [[-4, 0], [4, 0]], "#bcd8ee", 1.5); line(ctx, [[0, -4], [0, 4]], "#bcd8ee", 1.5); line(ctx, [[-3, -3], [3, 3]], "#bcd8ee", 1.5); line(ctx, [[3, -3], [-3, 3]], "#bcd8ee", 1.5); },
    pirate(ctx) { line(ctx, [[-5, -3], [5, 3]], "#c9a95c", 2); line(ctx, [[-5, 3], [5, -3]], "#c9a95c", 2); },
    space(ctx) { circle(ctx, 0, 0, 3, null, "#2a3470", 1.5); },
    ghost(ctx) { circle(ctx, 0, 0, 1.8, "#c8d4f4"); circle(ctx, 5, 3, 1.2, "#c8d4f4"); },
    dino(ctx) { line(ctx, [[-4, 3], [0, -3], [4, 3]], "#8ec45a", 2); },
  };

  // ---- the maze itself ----
  function geometry(maze, width, height) {
    const size = Math.floor(Math.min(88, (width - 24) / maze.cols, (height - 24) / maze.rows));
    return { size, x: Math.round((width - size * maze.cols) / 2), y: Math.round((height - size * maze.rows) / 2) };
  }
  const centre = (g, i, maze) => ({ x: g.x + (i % maze.cols + 0.5) * g.size, y: g.y + (Math.floor(i / maze.cols) + 0.5) * g.size });

  function drawMaze(ctx, maze, theme, g) {
    const { size: s } = g, { cols, rows, open } = maze;
    box(ctx, g.x - 6, g.y - 6, cols * s + 12, rows * s + 12, 10, theme.wallDark);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      ctx.fillStyle = (x + y) % 2 ? theme.floor : theme.floor2;
      ctx.fillRect(g.x + x * s, g.y + y * s, s + 0.5, s + 0.5);
      if (hash(x, y, 9) < 0.22 && (x + y * cols) !== maze.start && (x + y * cols) !== maze.goal) {
        at(ctx, g.x + (x + 0.25 + hash(x, y, 1) * 0.5) * s, g.y + (y + 0.25 + hash(x, y, 2) * 0.5) * s, s * 0.8, () => SPRINKLE[theme.id](ctx, x));
      }
    }
    const w = Math.max(5, s * 0.14);
    for (const [col, off] of [[theme.wallDark, w * 0.35], [theme.wall, 0]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round";
      ctx.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const o = open[y * cols + x], px = g.x + x * s, py = g.y + y * s + off;
        if (!(o & Maze.N)) { ctx.moveTo(px, py); ctx.lineTo(px + s, py); }
        if (!(o & Maze.W)) { ctx.moveTo(px, py); ctx.lineTo(px, py + s); }
        if (y === rows - 1) { ctx.moveTo(px, py + s); ctx.lineTo(px + s, py + s); }
        if (x === cols - 1) { ctx.moveTo(px + s, py); ctx.lineTo(px + s, py + s); }
      }
      ctx.stroke();
    }
  }

  function startPad(ctx, c, s, t) {
    circle(ctx, c.x, c.y + s * 0.18, s * 0.34, "#3ccf5a", "#1f7a33", 3);
    poly(ctx, "#fff", [[c.x - s * 0.14, c.y + s * 0.08], [c.x + s * 0.14, c.y + s * 0.08], [c.x, c.y + s * 0.26 + Math.sin(t * 5) * 2]], null);
    ctx.fillStyle = "#fff"; ctx.font = `bold ${Math.round(s * 0.2)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillText("START", c.x, c.y + s * 0.47);
  }

  // The door with the friend in front of it. `openness` 0..1 swings it open when you arrive.
  function goal(ctx, theme, c, s, t, openness) {
    const glow = 0.5 + Math.sin(t * 4) * 0.2;
    circle(ctx, c.x, c.y, s * 0.62, `rgba(255,240,150,${0.25 * glow})`);
    at(ctx, c.x, c.y, s, () => {
      box(ctx, -14, -22, 28, 44, 12, "#6a3d1d", "#2f1a0a", 2.5);
      box(ctx, -10 - openness * 6, -18, 20 - openness * 12, 40, 9, openness > 0.1 ? "#ffe9a0" : "#a8672e", "#2f1a0a", 1.5);
      if (openness < 0.1) circle(ctx, 6, 3, 1.8, "#ffd23d");
    });
    at(ctx, c.x + s * 0.22, c.y + s * 0.1 + Math.sin(t * 3) * 1.5, s * 0.8, () => FRIENDS[theme.id](ctx));
    line(ctx, [[c.x - s * 0.32, c.y + s * 0.4], [c.x - s * 0.32, c.y - s * 0.25]], "#fff", 2);
    poly(ctx, "#ff3d6e", [[c.x - s * 0.32, c.y - s * 0.25], [c.x - s * 0.12, c.y - s * 0.17 + Math.sin(t * 6) * 2], [c.x - s * 0.32, c.y - s * 0.09]], null);
  }

  function collectible(ctx, theme, c, s, t, k) {
    const bob = Math.sin(t * 3 + k) * 2;
    circle(ctx, c.x, c.y + s * 0.18, s * 0.2, "rgba(0,0,0,.15)");
    at(ctx, c.x, c.y + bob, s * 0.6, () => COLLECT[theme.id](ctx, k));
  }
  // Two swirls that are twins: step in one and you come out of the other.
  function portal(ctx, c, s, t, k) {
    const color = ["#c06bff", "#3fd0ff"][k % 2];
    circle(ctx, c.x, c.y, s * 0.36, "rgba(0,0,0,.25)");
    for (let i = 0; i < 3; i++) {
      const r = s * (0.32 - i * 0.09), a = t * 3 * (i % 2 ? -1 : 1);
      path(ctx, null, () => ctx.arc(c.x, c.y, r, a, a + Math.PI * 1.5), i === 1 ? "#fff" : color, Math.max(3, s * 0.06));
    }
  }
  // Darkness with a glow round the explorer; walls and floor beyond it are hidden.
  function darkness(ctx, x, y, radius, w, h) {
    const g = ctx.createRadialGradient(x, y, radius * 0.35, x, y, radius);
    g.addColorStop(0, "rgba(6,2,14,0)"); g.addColorStop(1, "rgba(6,2,14,.96)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  const friend = (ctx, id, x, y, size) => at(ctx, x, y, size, () => FRIENDS[id](ctx));
  const sparkle = (ctx, x, y, r, a, color) => { ctx.globalAlpha = a; star(ctx, x, y, r, color, null); ctx.globalAlpha = 1; };
  const drawCollect = (ctx, id, x, y, size, k = 0) => at(ctx, x, y, size, () => COLLECT[id](ctx, k));

  return { background, geometry, centre, drawMaze, startPad, goal, collectible, explorer, portal, darkness, friend, drawCollect, sparkle, box, circle, path, poly, hash };
})();
