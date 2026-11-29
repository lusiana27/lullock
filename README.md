# Lullock — the bedtime puzzle that dims you to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/lusiana27/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/lusiana27/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow rotating puzzle that gradually dims and quiets, then ends on a
short breathing cue. No score, no timer, no fail state — a calm wind down
for an adult who plays to switch off.

## How to play

Open `game/index.html` in desktop Chrome. No install, no network.

Drag any of the three rings to turn it, slowly — even a wild flick can only
turn the night at a gentle pace. Arrow keys nudge the ring nearest the
pointer by one segment; `M` toggles the soft room tone.

Turn the rings until the crescent moon and its seven stars sit together.
As the picture settles, the room dims and the sound quiets — smoothly,
never in a jump. When the constellation is complete, the night ends on
three slow breaths: in for 4, hold for 7, out for 8. Then goodnight.

## How it works

- `game/src/puzzle.js` — the three-ring constellation state, settling,
  progress, and the 4-7-8 breathing cue.
- `game/src/render.js` — one canvas: night sky, rings, sleeping moon,
  dimming, HUD, and the breathing circle.
- `game/src/input.js` — drag and key input, capped so the puzzle refuses
  to hurry.
- `game/src/audio.js` — a soft room tone made by the browser itself
  (two low sine voices), fading with the night. No audio files.
- `game/src/shots.js` — the four judge screenshots, from `?shot=`.
- `game/src/config.js` — every calm constant in one place.

## Run

```sh
node serve.ts            # http://localhost:8080
```

Build the judged artifact (copies `game/` and `screenshots/`, writes
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Verification (29 Nov 2026, local)

- `node --check` passes on all 7 source files; no network references
  anywhere in `game/` (relative ES-module imports only, no libraries).
- Puzzle logic tested in Node: rings settle one by one, progress
  0 → 0.33 → 0.67 → 1.00, solved triggers the breathing cue, breath
  phases advance in → hold → out and reach "goodnight" after 3 breaths.
- Screenshots taken in headless Chromium at 1280×480 from
  `?shot=start|play|dim|end`: 4 JPGs, 21–38 KiB each (cap 256 KiB).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0; `dossier.json`
  209,973 bytes (cap 1.5 MiB); `game/` 8 files, 30,949 bytes
  (caps 993 files / 48 MiB). Gate caps pass locally; the site's own
  `makefun check` needs the repository and transcripts, so it runs at
  submit time.

## Referral

Built for [make.fun](https://make.fun/r/j11vkafs) — Lullock entry for the
`u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95` bounty.
