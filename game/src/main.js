// Lullock entry point: wire the puzzle, the renderer, the input and the soft
// room tone together, then run the animation loop. No network, no libraries,
// no score, no timer, no fail state — one slow puzzle that dims you to sleep.
import { CONFIG } from './config.js';
import { createPuzzle, updatePuzzle, updateBreath } from './puzzle.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { createAudio, updateAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle(7);
const audio = createAudio();
attachInput(canvas, puzzle, audio);

// Screenshot mode for the judge's pictures: ?shot=start|play|dim|end&seed=1.
// In shot mode the session is frozen: no time passes, so the picture is
// exactly the same however long the browser waits before capturing it.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const frozen = Boolean(shot);
if (shot) {
  applyShot(puzzle, shot);
}

let last = performance.now();
let time = 0;

function frame(now) {
  const dt = frozen ? 0 : Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  updatePuzzle(puzzle, dt);
  if (puzzle.solved) updateBreath(puzzle, dt);
  updateAudio(audio, puzzle.progressShown, dt);
  // Keep the canvas at its design size; CSS stretches it to the window.
  if (canvas.width !== CONFIG.width) canvas.width = CONFIG.width;
  if (canvas.height !== CONFIG.height) canvas.height = CONFIG.height;
  render(ctx, puzzle, audio, time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
