// Lullock puzzle state: three rings of night sky that turn, slowly, until the
// constellation settles. No score, no timer, no fail state — only progress,
// which is how far the night has dimmed and how quiet the room has become.
import { CONFIG } from './config.js';

const TAU = Math.PI * 2;
const SEG = TAU / CONFIG.segments;

// A fixed star field, so the sky feels the same every night.
function makeStars(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: next() * CONFIG.width,
      y: next() * CONFIG.height,
      r: 0.5 + next() * 1.5,
      twinkle: next() * TAU,
      speed: 0.25 + next() * 0.6,
    });
  }
  return stars;
}

// Each segment carries one piece of the sleeping constellation: a small star,
// a crescent shard, or a wisp of cloud. The solved picture is a crescent moon
// cradled by seven stars, one per outer segment, with the inner ring holding
// the moon's glow.
const MOTIFS = ['star', 'shard', 'wisp', 'star', 'shard', 'star', 'wisp', 'star'];

export function createPuzzle(seed = 7) {
  // Scrambled offsets: each ring starts turned by whole segments, so the
  // picture is broken but every ring is only a few slow turns from home.
  const scramble = [3, -2, 5];
  return {
    seed,
    stars: makeStars(seed),
    // rotation[ring] in radians; 0 is solved for every ring.
    rotation: scramble.map((k) => (k * SEG) % TAU),
    target: [0, 0, 0],
    gliding: [false, false, false],
    // glideFrom / glideTo animate a key nudge or a settle snap.
    glide: [null, null, null],
    settled: [false, false, false],
    solved: false,
    solveTime: 0,
    // 0..1, eased toward the settled share so the dimming never jumps.
    progress: 0,
    progressShown: 0,
    // True once the player has begun; the drone only ever starts from a gesture.
    begun: false,
    // Breathing phase, once solved: 'in' | 'hold' | 'out' | 'goodnight'.
    breathPhase: 'in',
    breathIndex: 0,
    breathElapsed: 0,
  };
}

// How far a ring is from home, in segments (0 = settled).
export function ringDistance(puzzle, ring) {
  const r = ((puzzle.rotation[ring] % TAU) + TAU) % TAU;
  const d = Math.min(r, TAU - r) / SEG;
  return d;
}

export function ringSettled(puzzle, ring) {
  return ringDistance(puzzle, ring) < CONFIG.settleTolerance / SEG;
}

// Refresh settled flags and the eased progress after any rotation change.
export function updatePuzzle(puzzle, dt) {
  for (let ring = 0; ring < CONFIG.rings; ring++) {
    const g = puzzle.glide[ring];
    if (g) {
      g.elapsed += dt;
      const t = Math.min(1, g.elapsed / g.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      puzzle.rotation[ring] = g.from + (g.to - g.from) * eased;
      if (t >= 1) {
        puzzle.rotation[ring] = g.to;
        puzzle.glide[ring] = null;
        puzzle.gliding[ring] = false;
      }
    }
    puzzle.settled[ring] = ringSettled(puzzle, ring);
  }
  const settledCount = puzzle.settled.filter(Boolean).length;
  // Partial credit: a ring nearly home already softens the night a little,
  // so the dimming feels continuous instead of stepping ring by ring.
  let partial = 0;
  for (let ring = 0; ring < CONFIG.rings; ring++) {
    partial += Math.max(0, 1 - ringDistance(puzzle, ring));
  }
  const target = partial / CONFIG.rings;
  puzzle.progress = target;
  // Ease the shown progress toward the real one: light falls slowly.
  const rate = 0.55;
  puzzle.progressShown += (puzzle.progress - puzzle.progressShown) * Math.min(1, dt * rate);
  if (Math.abs(puzzle.progress - puzzle.progressShown) < 0.0005) {
    puzzle.progressShown = puzzle.progress;
  }
  if (puzzle.settled.every(Boolean) && !puzzle.solved) {
    puzzle.solved = true;
    puzzle.solveTime = 0;
    puzzle.breathPhase = 'in';
    puzzle.breathIndex = 0;
    puzzle.breathElapsed = 0;
  }
  if (puzzle.solved) puzzle.solveTime += dt;
}

// Turn one ring by whole segments over a slow glide (arrow keys / on-screen nudge).
export function nudgeRing(puzzle, ring, direction) {
  if (puzzle.solved || puzzle.gliding[ring]) return;
  const from = puzzle.rotation[ring];
  const to = from + direction * SEG;
  puzzle.glide[ring] = { from, to, elapsed: 0, duration: CONFIG.keyGlideSeconds };
  puzzle.gliding[ring] = true;
}

// When the pointer lets go near home, the ring drifts the last whisper itself.
export function settleRing(puzzle, ring) {
  if (puzzle.solved || puzzle.gliding[ring]) return;
  const r = puzzle.rotation[ring];
  const nearest = Math.round(r / SEG) * SEG;
  if (Math.abs(nearest - r) < SEG * 0.35 && Math.abs(nearest - r) > 0.0001) {
    puzzle.glide[ring] = {
      from: r,
      to: nearest,
      elapsed: 0,
      duration: CONFIG.settleSnapSeconds,
    };
    puzzle.gliding[ring] = true;
  }
}

// Advance the closing breathing cue. Returns the phase name for the renderer.
export function updateBreath(puzzle, dt) {
  if (!puzzle.solved) return 'none';
  puzzle.breathElapsed += dt;
  const { breathInSeconds: inS, breathHoldSeconds: holdS, breathOutSeconds: outS } = CONFIG;
  const cycle = inS + holdS + outS;
  const total = cycle * CONFIG.breathCount;
  if (puzzle.breathElapsed >= total) {
    puzzle.breathPhase = 'goodnight';
    return 'goodnight';
  }
  const inCycle = puzzle.breathElapsed % cycle;
  puzzle.breathIndex = Math.floor(puzzle.breathElapsed / cycle);
  if (inCycle < inS) puzzle.breathPhase = 'in';
  else if (inCycle < inS + holdS) puzzle.breathPhase = 'hold';
  else puzzle.breathPhase = 'out';
  return puzzle.breathPhase;
}

// Fraction 0..1 through the current breath phase, for the breathing circle.
export function breathPhaseFraction(puzzle) {
  const { breathInSeconds: inS, breathHoldSeconds: holdS, breathOutSeconds: outS } = CONFIG;
  const cycle = inS + holdS + outS;
  const inCycle = puzzle.breathElapsed % cycle;
  if (puzzle.breathPhase === 'in') return inCycle / inS;
  if (puzzle.breathPhase === 'hold') return (inCycle - inS) / holdS;
  if (puzzle.breathPhase === 'out') return (inCycle - inS - holdS) / outS;
  return 1;
}

export { MOTIFS, SEG, TAU };
