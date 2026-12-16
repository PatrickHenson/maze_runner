// One theme per level. Words are for beginner readers and are shown on screen, never spoken.
// `id` picks the drawing in art.js; the colours are used by the maze itself.
"use strict";

const THEMES = [
  { id: "bunny", name: "Bunny Meadow", cols: 8, rows: 6, items: 6, collect: "eggs", friend: "Bun Bun", goal: "carrot",
    bar: "Help Bun Bun get to the carrot. Get the eggs!", win: "Hop hop hooray! Bun Bun says thank you!",
    sky: ["#bfe9ff", "#e8ffd6"], floor: "#d8f5b8", floor2: "#c9ee9f", wall: "#7bbf5a", wallDark: "#4f8f3a", ink: "#2c5a1f" },
  { id: "pumpkin", name: "Pumpkin Patch", cols: 10, rows: 7, items: 8, collect: "candy", friend: "Jack", goal: "candy bucket",
    bar: "Help Jack get to the candy bucket. Get the candy!", win: "Happy Halloween! Jack loves the candy!",
    sky: ["#2a1250", "#5b2a8c"], floor: "#3b2260", floor2: "#33194f", wall: "#ff9a2a", wallDark: "#b85a00", ink: "#fff3d0" },
  { id: "ghost", name: "Boo's Haunted House", cols: 11, rows: 7, items: 8, dark: "flicker", collect: "lollipops", friend: "Boo", goal: "haunted house",
    bar: "It is dark! Help Boo float to the haunted house. Get the lollipops!", win: "Boo-hoo-hooray! Boo is home!",
    sky: ["#1b2a4a", "#4a5f8f"], floor: "#8c9cc4", floor2: "#8191ba", wall: "#e6ecff", wallDark: "#7a88b0", ink: "#fff" },
  { id: "vampire", name: "Count Batty's Castle", cols: 12, rows: 8, items: 10, dark: "night", collect: "moons", friend: "Count Batty", goal: "bat",
    bar: "It is dark! Help Count Batty find the glowing bat. Get the moons!", win: "Bleh-hah-hah! Count Batty found the bat!",
    sky: ["#14081f", "#3a1450"], floor: "#2a1840", floor2: "#231236", wall: "#8a4fc0", wallDark: "#4e2a7a", ink: "#f2e4ff" },
  { id: "zombie", name: "Silly Zombie Street", cols: 14, rows: 9, items: 12, collect: "cupcakes", friend: "Zed", goal: "pizza",
    bar: "Help Zed get to the pizza. Get the cupcakes!", win: "Zed is silly and happy. Yum, cupcakes!",
    sky: ["#16301f", "#3f6b3a"], floor: "#4d6b45", floor2: "#445f3d", wall: "#a8d36a", wallDark: "#5f8a2e", ink: "#10230f" },
  { id: "santa", name: "Santa's Snowy Path", cols: 16, rows: 10, items: 14, slide: true, collect: "presents", friend: "Santa", goal: "tree",
    bar: "The snow is slippery! Help Santa slide to the tree. Get the presents!", win: "Ho ho ho! Merry Christmas!",
    sky: ["#9fd4f5", "#e9f6ff"], floor: "#f4fbff", floor2: "#e3f1fb", wall: "#2f9a5a", wallDark: "#1c6b3a", ink: "#0f3a22" },
  { id: "dino", name: "Dino Jungle", cols: 17, rows: 10, items: 14, collect: "leaves", friend: "Rexy", goal: "egg",
    bar: "Help Rexy get to the big egg. Get the leaves!", win: "Rawr! That means thank you! Rexy is happy!",
    sky: ["#7fd8a0", "#d8f5b0"], floor: "#b8e08a", floor2: "#a9d47c", wall: "#7a5a3a", wallDark: "#4a3320", ink: "#25401a" },
  { id: "mummy", name: "Mummy Desert", cols: 17, rows: 11, items: 14, collect: "scarab beetles", friend: "Mo the Mummy", goal: "pyramid",
    bar: "Help Mo the Mummy get to the pyramid. Get the beetles!", win: "Mo the Mummy is home in the pyramid!",
    sky: ["#ff9a5a", "#ffd98a"], floor: "#f6c97a", floor2: "#eab863", wall: "#c0602a", wallDark: "#7d3a14", ink: "#4a2e0c" },
  { id: "pirate", name: "Pirate Island", cols: 18, rows: 11, items: 16, dark: "fog", collect: "coins", friend: "Captain Pip", goal: "treasure chest",
    bar: "It is foggy! Help Captain Pip find the chest. Get the coins!", win: "Yo ho ho! Captain Pip is rich!",
    sky: ["#6fd0ff", "#c8f0ff"], floor: "#f3dc9a", floor2: "#e8cd84", wall: "#8a5a2b", wallDark: "#5a3a18", ink: "#3a2410" },
  { id: "robot", name: "Robo Factory", cols: 19, rows: 11, items: 16, collect: "gears", friend: "Robo", goal: "battery",
    bar: "Help Robo get to the battery. Get the gears!", win: "Beep boop! Robo is fully charged!",
    sky: ["#2b3a4f", "#4d647f"], floor: "#cfd8e3", floor2: "#bfcad8", wall: "#2f7fb8", wallDark: "#1a4f7a", ink: "#fff" },
  { id: "space", name: "Moon Monster Maze", cols: 20, rows: 12, items: 18, collect: "stars", friend: "Fuzzo", goal: "rocket",
    bar: "Help Fuzzo get to the rocket. Get the stars!", win: "Fuzzo is happy! You finished every maze!",
    sky: ["#070b2a", "#1a2a6a"], floor: "#1b2250", floor2: "#161c44", wall: "#4fc3ff", wallDark: "#1f6fa8", ink: "#e8f6ff" },
];

if (typeof module !== "undefined") module.exports = THEMES;
