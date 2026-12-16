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

  // ---- the hero: the level's own monster, walking through the maze ----
  function hero(ctx, id, x, y, size, face, t, moving) {
    const hop = moving ? Math.abs(Math.sin(t * 14)) * 4 : Math.sin(t * 3) * 1;
    const lean = moving ? Math.sin(t * 14) * 0.08 : 0;
    ctx.save(); ctx.translate(x, y - hop); ctx.rotate(lean); if (face.x < 0) ctx.scale(-1, 1); ctx.translate(-x, -(y - hop));
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + size * 0.4 + hop, size * 0.3, size * 0.08, 0, 0, TAU); ctx.fill();
    at(ctx, x, y - hop, size, () => FRIENDS[id](ctx));
    ctx.restore();
  }

  // ---- the monsters (the player in each level, and the faces on the title and cards) ----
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
    mummy(ctx) {
      for (const s of [-1, 1]) { line(ctx, [[s * 11, 4], [s * 20, 0]], "#a89060", 5); line(ctx, [[s * 11, 4], [s * 20, 0]], "#efe4c8", 3); circle(ctx, s * 21, 0, 3.4, "#efe4c8", "#a89060", 1.8); }
      box(ctx, -12, 0, 24, 22, 7, "#efe4c8", "#a89060", 2.5);
      for (const y of [4, 10, 16]) line(ctx, [[-11, y + 2], [11, y - 2]], "#a89060", 1.6);
      path(ctx, "#efe4c8", () => { ctx.moveTo(8, 21); ctx.lineTo(16, 25); ctx.lineTo(10, 19); ctx.closePath(); }, "#a89060", 1.3);
      circle(ctx, 0, -9, 13, "#efe4c8", "#a89060", 2.5);
      line(ctx, [[-11, -16], [10, -6]], "#a89060", 1.6); line(ctx, [[-12, -3], [11, -13]], "#a89060", 1.6);
      box(ctx, -10, -13, 20, 7, 3, "#2a2018");
      for (const s of [-1, 1]) { circle(ctx, s * 4.6, -9.5, 2.8, "#fff"); circle(ctx, s * 4.6, -9.5, 1.3, BLACK); }
      path(ctx, null, () => ctx.arc(0, -2, 3, 0.2, Math.PI - 0.2), "#a89060", 1.6);
    },
    robot(ctx) {
      line(ctx, [[0, -17], [0, -24]], "#4c5a70", 2.5); circle(ctx, 0, -25, 3.2, "#ff4550", BLACK, 1.5);
      for (const s of [-1, 1]) { line(ctx, [[s * 12, 6], [s * 20, 11]], "#4c5a70", 4); circle(ctx, s * 21, 12, 3.6, "#b8c4d6", "#4c5a70", 1.8); }
      box(ctx, -12, 3, 24, 16, 3, "#8fa0b8", "#4c5a70", 2.5); box(ctx, -6, 7, 12, 7, 2, "#2a3a55");
      circle(ctx, -3, 10.5, 1.6, "#5fe8ff"); circle(ctx, 3, 10.5, 1.6, "#ffe14a");
      box(ctx, -12, 19, 9, 4, 1.5, BLACK); box(ctx, 3, 19, 9, 4, 1.5, BLACK);
      box(ctx, -14, -17, 28, 20, 5, "#b8c4d6", "#4c5a70", 2.5);
      for (const s of [-1, 1]) { circle(ctx, s * 6, -9, 4.6, "#2a3a55", "#4c5a70", 1.5); circle(ctx, s * 6, -9, 2.4, "#5fe8ff"); }
      line(ctx, [[-6, -1], [-3, 1], [0, -1], [3, 1], [6, -1]], "#2a3a55", 1.8);
    },
    space(ctx) {
      for (const s of [-1, 1]) { line(ctx, [[s * 6, -14], [s * 11, -24]], "#7a3ac0", 2.5); circle(ctx, s * 11, -25, 3.5, "#ffd93d", "#b8860b", 1.5); line(ctx, [[s * 14, 4], [s * 22, -3]], "#7a3ac0", 5); circle(ctx, s * 22, -4, 3.5, "#b18cff", "#5a32b8", 1.5); }
      for (let i = -3; i <= 3; i++) poly(ctx, "#7a3ac0", [[i * 5 - 3, -8], [i * 5, -17], [i * 5 + 3, -8]]);
      oval(ctx, 0, 4, 17, 19, "#b18cff", "#5a32b8", 2.5);
      for (const x of [-7, 0, 7]) { circle(ctx, x, -3 - (x ? 0 : 3), 4.6, "#fff", BLACK, 1.5); circle(ctx, x, -3 - (x ? 0 : 3), 2.2, BLACK); }
      path(ctx, "#fff", () => { ctx.moveTo(-6, 8); ctx.quadraticCurveTo(0, 16, 6, 8); ctx.closePath(); }, BLACK, 1.5);
    },
  };

  // ---- the thing each monster wants to reach at the end of its maze ----
  const GOALS = {
    bunny(ctx) {
      path(ctx, "#ff8c1a", () => { ctx.moveTo(-9, -8); ctx.quadraticCurveTo(0, -14, 9, -8); ctx.lineTo(1.5, 22); ctx.quadraticCurveTo(0, 24, -1.5, 22); ctx.closePath(); }, "#b85a00", 2.5);
      line(ctx, [[-5, -3], [-1, -2]], "#c96a00", 2); line(ctx, [[3, 3], [6, 2]], "#c96a00", 2); line(ctx, [[-3, 9], [0, 10]], "#c96a00", 2);
      for (const k of [-1, 0, 1]) path(ctx, "#4fd04a", () => ctx.ellipse(k * 6, -17, 3.5, 9, k * 0.4, 0, TAU), "#2a8a2a", 1.5);
    },
    pumpkin(ctx) {
      path(ctx, null, () => ctx.arc(0, -2, 15, Math.PI * 1.05, Math.PI * 1.95), "#5a3a1a", 2.5);
      for (const [x, y, c] of [[-6, -6, "#ff6fa8"], [3, -9, "#6fd0ff"], [7, -5, "#ffd23d"]]) circle(ctx, x, y, 4.5, c, "rgba(0,0,0,.4)", 1.5);
      poly(ctx, "#ff8c1a", [[-17, -4], [17, -4], [13, 20], [-13, 20]], "#a14d10", 2.5);
      poly(ctx, "#ffe14a", [[-9, 3], [-3, 3], [-6, 9]], BLACK, 1.3); poly(ctx, "#ffe14a", [[9, 3], [3, 3], [6, 9]], BLACK, 1.3);
      path(ctx, "#ffe14a", () => { ctx.moveTo(-8, 12); ctx.lineTo(8, 12); ctx.lineTo(5, 17); ctx.lineTo(-5, 17); ctx.closePath(); }, BLACK, 1.3);
    },
    ghost(ctx) {
      box(ctx, -17, -2, 34, 24, 2, "#6a5a8c", "#2c2347", 2.5);
      poly(ctx, "#3a2d5c", [[-21, -2], [0, -22], [21, -2]], "#2c2347", 2.5);
      box(ctx, 8, -20, 6, 12, 1, "#3a2d5c", "#2c2347", 2);
      box(ctx, -11, 3, 8, 9, 2, "#ffe14a", "#2c2347", 1.5); box(ctx, 3, 3, 8, 9, 2, "#ffe14a", "#2c2347", 1.5);
      box(ctx, -4, 12, 8, 10, 4, "#2c2347");
    },
    vampire(ctx) {
      for (const s of [-1, 1]) {
        path(ctx, "#4a2a7a", () => { ctx.moveTo(s * 5, -2); ctx.quadraticCurveTo(s * 20, -20, s * 25, -2); ctx.quadraticCurveTo(s * 20, 2, s * 17, 7); ctx.quadraticCurveTo(s * 13, 2, s * 9, 8); ctx.quadraticCurveTo(s * 6, 4, s * 5, 6); ctx.closePath(); }, "#1c0f33", 2);
        poly(ctx, "#2a1648", [[s * 4, -9], [s * 8, -21], [s * 11, -9]], "#1c0f33", 2);
      }
      oval(ctx, 0, 3, 10, 12, "#3a1f66", "#1c0f33", 2.5);
      for (const s of [-1, 1]) { circle(ctx, s * 4.5, -1, 3.2, "#fff", BLACK, 1.2); circle(ctx, s * 4.5, -1, 1.5, "#e0252f"); }
      poly(ctx, "#fff", [[-3.5, 6], [-1.5, 6], [-2.5, 10]], BLACK, 1); poly(ctx, "#fff", [[3.5, 6], [1.5, 6], [2.5, 10]], BLACK, 1);
    },
    zombie(ctx) {
      path(ctx, "#ffcf5a", () => { ctx.moveTo(-17, -14); ctx.lineTo(17, -14); ctx.lineTo(0, 22); ctx.closePath(); }, "#a8691a", 2.5);
      path(ctx, "#e8a050", () => { ctx.moveTo(-19, -16); ctx.quadraticCurveTo(0, -24, 19, -16); ctx.lineTo(17, -11); ctx.quadraticCurveTo(0, -18, -17, -11); ctx.closePath(); }, "#a8691a", 2);
      for (const [x, y] of [[-6, -6], [5, -4], [0, 7]]) circle(ctx, x, y, 3.6, "#e0252f", "#8a1119", 1.3);
      circle(ctx, -1, -2, 1.4, "#4fb83a"); circle(ctx, 8, -9, 1.4, "#4fb83a");
    },
    santa(ctx) {
      box(ctx, -3.5, 14, 7, 8, 1, "#7a4a22", "#3f2410", 1.5);
      for (const [w, y, h] of [[17, 6, 12], [14, -4, 12], [10, -14, 11]]) poly(ctx, "#2f9a5a", [[-w, y + h], [w, y + h], [0, y - 6]], "#1c6b3a", 2);
      star(ctx, 0, -22, 6, "#ffe14a", "#b8860b");
      for (const [x, y, c] of [[-6, 10, "#e0252f"], [7, 4, "#3d8bff"], [-3, -1, "#ffe14a"], [3, -9, "#e0252f"]]) circle(ctx, x, y, 2.6, c, null);
    },
    dino(ctx) {
      path(ctx, "#fff3d0", () => ctx.ellipse(0, 3, 15, 19, 0, 0, TAU), "#a89060", 2.5);
      for (const [x, y, r, c] of [[-6, -4, 4, "#8fd070"], [6, 5, 5, "#8fd070"], [-5, 12, 3, "#ffb020"], [5, -9, 2.6, "#ffb020"]]) circle(ctx, x, y, r, c);
      line(ctx, [[-4, -15], [0, -10], [-2, -6], [3, -2]], "#a89060", 2);
    },
    pirate(ctx) {
      box(ctx, -18, -4, 36, 22, 3, "#8a5a2b", "#3a2410", 2.5);
      path(ctx, "#a8703a", () => { ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-18, -18, 0, -18); ctx.quadraticCurveTo(18, -18, 18, -4); ctx.closePath(); }, "#3a2410", 2.5);
      box(ctx, -3, -4, 6, 22, 0, "#ffcc33"); box(ctx, -18, 4, 36, 4, 0, "#ffcc33");
      box(ctx, -4, 3, 8, 8, 2, "#ffe48a", "#8a6d00", 1.5);
      for (const [x, y] of [[-10, -17], [2, -20], [10, -17]]) circle(ctx, x, y, 3.4, "#ffcc33", "#8a6d00", 1.2);
    },
    mummy(ctx) {
      poly(ctx, "#e8c060", [[-23, 21], [23, 21], [0, -21]], "#8a6d20", 2.5);
      poly(ctx, "#f4d888", [[0, -21], [23, 21], [6, 21]]);
      for (const [x0, x1, y] of [[-17, 17, 8], [-10, 10, -4]]) line(ctx, [[x0 + 2, y], [x1 - 2, y]], "#b8902a", 1.8);
      for (const x of [-9, 0, 9]) line(ctx, [[x, 8], [x, 21]], "#b8902a", 1.5);
      box(ctx, -4.5, 11, 9, 10, 2, "#3a2a10");
      star(ctx, 0, -25, 4.5, "#ffe14a", "#b8860b");
    },
    robot(ctx) {
      box(ctx, -5, -22, 10, 6, 2, "#8a96a8", "#4c5a70", 2);
      box(ctx, -13, -17, 26, 40, 5, "#4fd04a", "#1f7a33", 2.5);
      for (const y of [-12, -3, 6]) box(ctx, -9, y, 18, 6, 2, "#c8f5b0");
      poly(ctx, "#ffe14a", [[2, -14], [-6, 2], [-1, 2], [-3, 14], [6, -2], [1, -2]], "#a88a00", 1.3);
    },
    space(ctx) {
      for (const s of [-1, 1]) poly(ctx, "#e0252f", [[s * 6, 8], [s * 16, 20], [s * 6, 17]], "#7a1119", 2);
      path(ctx, "#f4f4f8", () => { ctx.moveTo(0, -24); ctx.quadraticCurveTo(14, -10, 8, 18); ctx.lineTo(-8, 18); ctx.quadraticCurveTo(-14, -10, 0, -24); }, "#5a6a88", 2.5);
      circle(ctx, 0, -6, 5.5, "#7fd8ff", "#2a5a88", 2); poly(ctx, "#ff8c1a", [[-5, 18], [5, 18], [0, 26]], "#b85a00", 1.5);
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
    mummy(ctx, k) {
      const c = ["#2fb8a8", "#4f8fe0", "#c06bff"][k % 3];
      for (const s of [-1, 1]) for (const y of [-5, 1, 7]) line(ctx, [[s * 6, y], [s * 12, y + (y > 0 ? 3 : -2)]], "#3a2a10", 2);
      path(ctx, c, () => ctx.ellipse(0, 2, 8, 10, 0, 0, TAU), "#1a4a44", 2); circle(ctx, 0, -9, 4.2, c, "#1a4a44", 1.5);
      line(ctx, [[0, -6], [0, 12]], "#ffe14a", 2); path(ctx, null, () => ctx.ellipse(0, 3, 5, 5, 0, 0, TAU), "#ffe14a", 1.5);
    },
    robot(ctx, k) {
      const c = ["#c0c8d8", "#ffcf5a", "#7fd8ff"][k % 3];
      for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; line(ctx, [[Math.cos(t) * 5, Math.sin(t) * 5], [Math.cos(t) * 11, Math.sin(t) * 11]], "rgba(0,0,0,.45)", 6); line(ctx, [[Math.cos(t) * 5, Math.sin(t) * 5], [Math.cos(t) * 11, Math.sin(t) * 11]], c, 3.5); }
      circle(ctx, 0, 0, 8, c, "rgba(0,0,0,.45)", 1.5); circle(ctx, 0, 0, 3, "#3a4558");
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
  const AMBIENT = { bunny: "clouds", pirate: "clouds", dino: "clouds", pumpkin: "bats", vampire: "bats", zombie: "bubbles", ghost: "stars", santa: "snow", space: "stars", robot: "gears", mummy: "sand" };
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
      } else if (kind === "sand") {
        if (i > 14) break;
        const x = ((sx * w + t * 90 * sp) % (w + 40)) - 20, y = sy * h + Math.sin(t * 2 + i) * 10;
        circle(ctx, x, y, 1.5 + sp * 1.5, "rgba(255,240,200,.6)");
      } else if (kind === "gears") {
        if (i > 9) break;
        const x = sx * w, y = sy * h, r = 16 + sp * 26, rot = t * 0.4 * (i % 2 ? -1 : 1);
        circle(ctx, x, y, r, null, "rgba(255,255,255,.13)", 5);
        for (let k = 0; k < 8; k++) { const q = rot + k * Math.PI / 4; line(ctx, [[x + Math.cos(q) * r, y + Math.sin(q) * r], [x + Math.cos(q) * (r + 7), y + Math.sin(q) * (r + 7)]], "rgba(255,255,255,.13)", 5); }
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
    mummy(ctx) { circle(ctx, 0, 0, 1.8, "#c9964a"); circle(ctx, 5, 3, 1.2, "#c9964a"); },
    robot(ctx) { circle(ctx, 0, 0, 2.2, "#9aa8bc"); circle(ctx, 0, 0, 0.8, "#6a788c"); },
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

  // The goal item, glowing, with a flag. `openness` 0..1 makes it jump for joy when you arrive.
  function goal(ctx, theme, c, s, t, openness) {
    const glow = 0.5 + Math.sin(t * 4) * 0.2;
    circle(ctx, c.x, c.y, s * 0.62, `rgba(255,240,150,${0.3 * glow})`);
    const hop = openness > 0 ? Math.abs(Math.sin(t * 12)) * s * 0.15 : Math.sin(t * 3) * 1.5;
    at(ctx, c.x + s * 0.06, c.y - hop, s * 0.85 * (1 + openness * 0.2), () => GOALS[theme.id](ctx));
    line(ctx, [[c.x - s * 0.36, c.y + s * 0.4], [c.x - s * 0.36, c.y - s * 0.25]], "#fff", 2);
    poly(ctx, "#ff3d6e", [[c.x - s * 0.36, c.y - s * 0.25], [c.x - s * 0.16, c.y - s * 0.17 + Math.sin(t * 6) * 2], [c.x - s * 0.36, c.y - s * 0.09]], null);
  }

  function collectible(ctx, theme, c, s, t, k) {
    const bob = Math.sin(t * 3 + k) * 2;
    circle(ctx, c.x, c.y + s * 0.18, s * 0.2, "rgba(0,0,0,.15)");
    at(ctx, c.x, c.y + bob, s * 0.6, () => COLLECT[theme.id](ctx, k));
  }
  // Darkness round the hero; what lies beyond is hidden. night = black, flicker = a wobbly spooky
  // lamp, fog = pale mist with a warm lantern glow.
  function darkness(ctx, x, y, radius, w, h, kind, t) {
    if (kind === "flicker") radius *= 1 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 31 + 1) - (Math.sin(t * 2.3) > 0.96 ? 0.3 : 0);
    const fog = kind === "fog", g = ctx.createRadialGradient(x, y, radius * 0.35, x, y, radius);
    const rgb = fog ? "206,220,230" : kind === "flicker" ? "8,12,40" : "6,2,14";
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${fog ? 0.96 : 0.97})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (fog) {
      const l = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.8);
      l.addColorStop(0, "rgba(255,200,90,.35)"); l.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = l; ctx.fillRect(0, 0, w, h);
    }
  }
  const goalItem = (ctx, id, x, y, size) => at(ctx, x, y, size, () => GOALS[id](ctx));
  const friend = (ctx, id, x, y, size) => at(ctx, x, y, size, () => FRIENDS[id](ctx));
  const sparkle = (ctx, x, y, r, a, color) => { ctx.globalAlpha = a; star(ctx, x, y, r, color, null); ctx.globalAlpha = 1; };
  const drawCollect = (ctx, id, x, y, size, k = 0) => at(ctx, x, y, size, () => COLLECT[id](ctx, k));

  return { background, geometry, centre, drawMaze, startPad, goal, collectible, hero, darkness, friend, goalItem, drawCollect, sparkle, box, circle, path, poly, hash };
})();
