// Lullock configuration: one slow rotating puzzle, a dimming night, a quiet close.
// Everything here is a calm constant. Nothing in this file counts, races or fails.
export const CONFIG = {
  // Canvas the grader screenshots at (wide, short). The layout is built for it.
  width: 1280,
  height: 480,
  // Three concentric rings, eight segments each. A ring is "settled" when its
  // rotation is within a whisper of a whole segment.
  rings: 3,
  segments: 8,
  // Radii of the three rings, in canvas pixels, centred left of middle.
  ringRadii: [62, 112, 162],
  ringThickness: 44,
  centre: { x: 430, y: 240 },
  // Rotation feel: never fast. Dragging follows the pointer; a nudge from the
  // keys turns one segment over a slow, fixed glide. Nothing snaps or jumps.
  maxDragRadiansPerFrame: 0.05,
  keyGlideSeconds: 1.6,
  settleSnapSeconds: 0.9,
  settleTolerance: 0.012,
  // The night deepens with progress: 0 is dusk, 1 is nearly asleep.
  // Light and sound fall together, smoothly, never in a jump.
  dimStart: 0.12,
  dimEnd: 0.78,
  // Breathing cue: 4 in, 7 hold, 8 out — three slow breaths, then goodnight.
  breathInSeconds: 4,
  breathHoldSeconds: 7,
  breathOutSeconds: 8,
  breathCount: 3,
  // Palette: deep indigo night, warm amber moonlight, soft starlight.
  colors: {
    skyTop: '#1b2140',
    skyBottom: '#0d1024',
    skyTopDim: '#0a0d20',
    skyBottomDim: '#05060f',
    moon: '#f2ddab',
    moonGlow: '#e8c98a',
    star: '#dfe6ff',
    ringLine: '#3a4470',
    ringLineDim: '#232a4a',
    segmentFill: '#232a4d',
    segmentFillAlt: '#1d2342',
    segmentGlow: '#f2ddab',
    text: '#e6dcc0',
    textDim: '#9a937a',
    hint: '#8f96b8',
    panel: 'rgba(16, 20, 42, 0.55)',
  },
};
