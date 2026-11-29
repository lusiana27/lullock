# Lullock — strategy

## What the judge actually sees

The judge never runs the app and never hears it. It sees four screenshots
and a short source outline (1,536 tokens). So the screenshots must tell the
whole session at a glance:

1. `1-start.jpg` (cover) — dusk, puzzle scrambled, bright and inviting,
   full HUD, mid-action gameplay, never a title screen.
2. `2-play.jpg` — one ring settled (golden thread + first nightfall moon
   lit), light bar already falling, HUD reads "42% dimmer and quieter".
3. `3-dim.jpg` — two rings settled, room nearly asleep, light bar almost
   empty, HUD reads "85% dimmer and quieter".
4. `4-end.jpg` — the breathing cue alone: big circle, "breathe in…",
   "breath 2 of 3 · in 4 · hold 7 · out 8", "slow breaths, slow night".

The dimming is therefore shown three ways at once: the picture itself
darkens, a labelled light/sound meter falls, and the HUD states the
percentage in words. A judge that only skims still gets it.

## Design choices, mapped to the brief

- **One slow rotating puzzle**: three concentric rings, eight segments
  each; drag or arrow-key nudge, one segment per slow glide. The drag is
  capped per frame so the piece can never turn fast.
- **Gradually dims and quiets**: progress is continuous (partial credit
  for a ring nearly home) and eased, so light and the WebAudio room tone
  fall smoothly, never in a jump. Stars fade, the moon dims, the vignette
  deepens — all driven by the same eased progress value.
- **Short breathing cue**: 4-7-8, three breaths, circle grows / holds /
  shrinks with the phase, then "goodnight". No score, no timer, no fail
  state anywhere in the app.
- **Calm, original, low-contrast**: deep indigo night, warm amber
  moonlight, Georgia serif, no flashing, no startling sounds, no
  commercial names or art.

## Honest odds

$2, winner-takes-all, ~141 entries, blind judged rounds. This is a
judge-taste game bounty, not our strongest format, and the field is large
for a $2 prize. The entry is built to be the calmest, clearest telling of
the brief in the field: the dimming and the breathing cue are legible in
every screenshot, and the code is small, stdlib-only, and network-free.
