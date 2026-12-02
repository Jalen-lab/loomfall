// Boot and the frame loop: find the canvas, build the game, and step it
// with a clamped delta so a stalled tab never teleports the shards.

import { Game } from './scenes.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw();
  game.input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
