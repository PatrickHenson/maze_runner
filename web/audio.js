// Sound effects, all synthesised here. Nothing is spoken.
"use strict";

const Sound = (() => {
  let ctx = null, master, muted = false;

  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  }
  function tone(from, to, length, { type = "square", gain = 0.12, delay = 0 } = {}) {
    if (!ctx) return;
    const start = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(g).connect(master); osc.start(start); osc.stop(start + length);
  }
  const notes = (list, gap, opts) => list.forEach((f, i) => tone(f, f, gap * 1.8, { ...opts, delay: i * gap }));
  const effects = {
    collect: () => notes([988, 1319], 0.07),
    hint: () => notes([523, 659], 0.1, { type: "triangle", gain: 0.25 }),
    again: () => tone(300, 600, 0.2, { type: "triangle", gain: 0.25 }),
    start: () => notes([392, 523, 659], 0.09, { type: "triangle", gain: 0.25 }),
    portal: () => tone(300, 1200, 0.3, { type: "sine", gain: 0.25 }),
    door: () => tone(110, 260, 0.5, { type: "sawtooth", gain: 0.1 }),
    win: () => notes([523, 659, 784, 1047, 784, 1047], 0.16, { gain: 0.15 }),
  };
  function play(name) { init(); effects[name](); }
  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }
  return { init, play, toggleMute };
})();
