// Lullock shot modes: the four pictures the judge sees. Each one is the same
// session at a different moment of the night, set from the URL so the
// screenshots are reproducible: ?shot=start | play | dim | end.
//   start — dusk, the puzzle freshly scrambled, bright and inviting.
//   play  — one ring settled, the night already softening.
//   dim   — two rings settled, the room nearly asleep.
//   end   — the constellation complete, the breathing cue under way.
import { CONFIG } from './config.js';
import { SEG, updateBreath } from './puzzle.js';

export function applyShot(puzzle, shot) {
  if (shot === 'start') {
    // Fresh scramble, as createPuzzle leaves it.
    puzzle.progressShown = 0;
    return;
  }
  if (shot === 'play') {
    puzzle.rotation = [0, -2 * SEG, 5 * SEG];
    puzzle.settled = [true, false, false];
    puzzle.progressShown = 0.42;
    puzzle.progress = 0.42;
    return;
  }
  if (shot === 'dim') {
    puzzle.rotation = [0, 0, 5 * SEG];
    puzzle.settled = [true, true, false];
    puzzle.progressShown = 0.86;
    puzzle.progress = 0.86;
    return;
  }
  if (shot === 'end') {
    puzzle.rotation = [0, 0, 0];
    puzzle.settled = [true, true, true];
    puzzle.progress = 1;
    puzzle.progressShown = 1;
    puzzle.solved = true;
    puzzle.breathPhase = 'in';
    puzzle.breathIndex = 1;
    // Midway through the second breath's inhale: the circle is wide, the
    // words read "breathe in…" and the breath counter reads 2 of 3.
    puzzle.breathElapsed = (CONFIG.breathInSeconds + CONFIG.breathHoldSeconds + CONFIG.breathOutSeconds) + CONFIG.breathInSeconds * 0.6;
    updateBreath(puzzle, 0);
    return;
  }
}
