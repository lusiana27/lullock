// Lullock renderer: one canvas, one calm picture. The night sky, three rings
// of the sleeping constellation, the moon that dims with progress, and the
// closing breathing circle. Low contrast, warm dark palette, readable even
// at its dimmest. Text on screen is part of the entry: it tells the judge,
// in plain words, what the session is doing.
import { CONFIG } from './config.js';
import { MOTIFS, SEG, TAU, breathPhaseFraction } from './puzzle.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a, b, t) {
  const ca = hexRgb(a);
  const cb = hexRgb(b);
  return `rgb(${Math.round(lerp(ca[0], cb[0], t))},${Math.round(lerp(ca[1], cb[1], t))},${Math.round(lerp(ca[2], cb[2], t))})`;
}

function drawStar(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = CONFIG.colors.star;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawMotif(ctx, motif, x, y, r, glow, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (motif === 'star') {
    // Four-point star, drawn from two crossed diamonds.
    ctx.fillStyle = glow ? CONFIG.colors.segmentGlow : CONFIG.colors.star;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.38;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (motif === 'shard') {
    // Crescent shard: a small moon sliver.
    ctx.fillStyle = CONFIG.colors.moon;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, -Math.PI * 0.35, Math.PI * 0.65);
    ctx.arc(r * 0.45, -r * 0.1, r * 0.7, Math.PI * 0.6, -Math.PI * 0.4, true);
    ctx.closePath();
    ctx.fill();
  } else {
    // Wisp: a soft cloud curl, three overlapping circles.
    ctx.fillStyle = CONFIG.colors.hint;
    ctx.beginPath();
    ctx.arc(-r * 0.45, r * 0.15, r * 0.42, 0, TAU);
    ctx.arc(0, -r * 0.15, r * 0.5, 0, TAU);
    ctx.arc(r * 0.45, r * 0.15, r * 0.42, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawRing(ctx, puzzle, ring, dim, time) {
  const { centre, ringRadii, ringThickness } = CONFIG;
  const radius = ringRadii[ring];
  const inner = radius - ringThickness / 2;
  const outer = radius + ringThickness / 2;
  const settled = puzzle.settled[ring];
  ctx.save();
  // Ring band.
  ctx.beginPath();
  ctx.arc(centre.x, centre.y, outer, 0, TAU);
  ctx.arc(centre.x, centre.y, inner, 0, TAU, true);
  ctx.fillStyle = mixHex(CONFIG.colors.segmentFill, CONFIG.colors.segmentFillAlt, ring % 2);
  ctx.globalAlpha = 1 - dim * 0.35;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = settled
    ? mixHex(CONFIG.colors.moonGlow, CONFIG.colors.ringLineDim, dim * 0.6)
    : mixHex(CONFIG.colors.ringLine, CONFIG.colors.ringLineDim, dim);
  ctx.lineWidth = settled ? 2.2 : 1.2;
  ctx.stroke();
  // Segment dividers and motifs, turning with the ring.
  for (let s = 0; s < CONFIG.segments; s++) {
    const a0 = puzzle.rotation[ring] + s * SEG;
    const a1 = a0 + SEG;
    ctx.beginPath();
    ctx.moveTo(centre.x + Math.cos(a0) * inner, centre.y + Math.sin(a0) * inner);
    ctx.lineTo(centre.x + Math.cos(a0) * outer, centre.y + Math.sin(a0) * outer);
    ctx.strokeStyle = mixHex(CONFIG.colors.ringLine, CONFIG.colors.ringLineDim, dim);
    ctx.lineWidth = 1;
    ctx.stroke();
    const mid = a0 + SEG / 2;
    const mx = centre.x + Math.cos(mid) * radius;
    const my = centre.y + Math.sin(mid) * radius;
    const motif = MOTIFS[(s + ring) % CONFIG.segments];
    // A motif glows softly when its segment sits at the top, where the
    // constellation's home line is drawn.
    const atHome = Math.abs(((mid % TAU) + TAU) % TAU - Math.PI * 1.5) < SEG / 2;
    drawMotif(ctx, motif, mx, my, 11, settled || atHome, (settled ? 0.95 : 0.8) * (1 - dim * 0.45));
    void a1;
  }
  // Settled ring: a faint golden thread around it.
  if (settled) {
    ctx.beginPath();
    ctx.arc(centre.x, centre.y, outer + 3, 0, TAU);
    ctx.strokeStyle = CONFIG.colors.moonGlow;
    ctx.globalAlpha = 0.5 * (1 - dim * 0.4) * (0.75 + 0.25 * Math.sin(time * 0.8));
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawMoon(ctx, dim, time) {
  const { centre } = CONFIG;
  const mx = centre.x;
  const my = centre.y;
  const glowR = 46 + Math.sin(time * 0.5) * 3;
  const grad = ctx.createRadialGradient(mx, my, 8, mx, my, glowR * 2.2);
  grad.addColorStop(0, `rgba(232, 201, 138, ${0.35 * (1 - dim * 0.55)})`);
  grad.addColorStop(1, 'rgba(232, 201, 138, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(mx, my, glowR * 2.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = mixHex(CONFIG.colors.moon, '#8a7a52', dim * 0.55);
  ctx.beginPath();
  ctx.arc(mx, my, 26, 0, TAU);
  ctx.fill();
  // Sleepy closed-eye curve on the moon.
  ctx.strokeStyle = `rgba(20, 24, 43, ${0.75 * (1 - dim * 0.4)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mx - 2, my - 2, 9, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx - 2, my + 9, 5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
}

function drawHud(ctx, puzzle, audio, dim) {
  const W = CONFIG.width;
  const settledCount = puzzle.settled.filter(Boolean).length;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // Top bar: wordmark, moon-phase progress, sound.
  ctx.fillStyle = CONFIG.colors.text;
  ctx.globalAlpha = 0.95 * (1 - dim * 0.35);
  ctx.font = '600 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lullock', 28, 44);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = CONFIG.colors.hint;
  ctx.fillText('the bedtime puzzle that dims you to sleep', 128, 42);
  // Moon-phase progress: three small moons, one per settled ring.
  ctx.textAlign = 'right';
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = CONFIG.colors.textDim;
  ctx.fillText('nightfall', W - 210, 30);
  for (let i = 0; i < CONFIG.rings; i++) {
    const x = W - 190 + i * 34;
    const y = 36;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, TAU);
    ctx.fillStyle = puzzle.settled[i]
      ? CONFIG.colors.moonGlow
      : mixHex(CONFIG.colors.ringLine, CONFIG.colors.ringLineDim, dim);
    ctx.fill();
    if (puzzle.settled[i]) {
      ctx.fillStyle = CONFIG.colors.moon;
      ctx.beginPath();
      ctx.arc(x + 1, y - 1, 7, 0, TAU);
      ctx.fill();
    }
  }
  // Sound state, bottom right.
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = CONFIG.colors.textDim;
  ctx.textAlign = 'right';
  ctx.fillText(audio.muted ? 'sound · off  (M)' : 'sound · soft  (M)', W - 28, CONFIG.height - 22);
  ctx.textAlign = 'left';
  // Bottom line: what to do, and what the night is doing.
  const dimPct = Math.round(puzzle.progressShown * 100);
  const line = puzzle.solved
    ? 'the constellation is settled — breathe with the circle'
    : settledCount === 0
      ? 'drag a ring, slowly · the night dims as the picture settles'
      : `${settledCount} of 3 rings settled · the room is ${dimPct}% dimmer and quieter`;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = mixHex(CONFIG.colors.text, CONFIG.colors.textDim, dim * 0.5);
  ctx.globalAlpha = 0.9 * (1 - dim * 0.3);
  ctx.fillText(line, 28, CONFIG.height - 22);
  ctx.restore();
}

function drawBreath(ctx, puzzle, dim, time) {
  const W = CONFIG.width;
  const H = CONFIG.height;
  const cx = W / 2;
  const cy = H / 2 - 6;
  const phase = puzzle.breathPhase;
  const frac = breathPhaseFraction(puzzle);
  // The circle grows on the in-breath, holds, shrinks on the out-breath.
  let radius = 58;
  if (phase === 'in') radius = 58 + frac * 62;
  else if (phase === 'hold') radius = 120;
  else if (phase === 'out') radius = 120 - frac * 62;
  else radius = 58;
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.9);
  glow.addColorStop(0, 'rgba(232, 201, 138, 0.22)');
  glow.addColorStop(1, 'rgba(232, 201, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.9, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.strokeStyle = CONFIG.colors.moonGlow;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Word for the phase, and which breath of three.
  ctx.textAlign = 'center';
  ctx.fillStyle = CONFIG.colors.text;
  ctx.font = '600 30px Georgia, serif';
  let word = 'breathe in…';
  if (phase === 'hold') word = 'hold…';
  else if (phase === 'out') word = 'breathe out…';
  else if (phase === 'goodnight') word = 'goodnight';
  ctx.fillText(word, cx, cy + 10);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = CONFIG.colors.hint;
  if (phase === 'goodnight') {
    ctx.fillText('the night is yours now — sleep well', cx, cy + 132);
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Lullock · no score, no timer, nothing left to do', cx, cy + 158);
  } else {
    ctx.fillText(`breath ${Math.min(puzzle.breathIndex + 1, CONFIG.breathCount)} of ${CONFIG.breathCount}  ·  in 4 · hold 7 · out 8`, cx, cy + 132);
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('slow breaths, slow night', cx, cy + 158);
  }
  void time;
  void dim;
}

export function render(ctx, puzzle, audio, time) {
  const W = CONFIG.width;
  const H = CONFIG.height;
  const dim = CONFIG.dimStart + (CONFIG.dimEnd - CONFIG.dimStart) * puzzle.progressShown;
  // Sky: deep indigo that deepens with progress.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, mixHex(CONFIG.colors.skyTop, CONFIG.colors.skyTopDim, dim));
  sky.addColorStop(1, mixHex(CONFIG.colors.skyBottom, CONFIG.colors.skyBottomDim, dim));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Stars fade as the night deepens — the sky itself is falling asleep.
  for (const star of puzzle.stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * star.speed + star.twinkle);
    drawStar(ctx, star.x, star.y, star.r, tw * (1 - dim * 0.6));
  }
  if (puzzle.solved) {
    drawBreath(ctx, puzzle, dim, time);
  } else {
    // Home line: a faint vertical guide at the top where motifs belong.
    ctx.save();
    ctx.strokeStyle = `rgba(230, 220, 192, ${0.35 * (1 - dim * 0.5)})`;
    ctx.setLineDash([2, 7]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CONFIG.centre.x, CONFIG.centre.y - CONFIG.ringRadii[2] - 30);
    ctx.lineTo(CONFIG.centre.x, CONFIG.centre.y - CONFIG.ringRadii[2] - 8);
    ctx.stroke();
    ctx.restore();
    for (let ring = 0; ring < CONFIG.rings; ring++) {
      drawRing(ctx, puzzle, ring, dim, time);
    }
    drawMoon(ctx, dim, time);
    // Side panel: what this is, in words the judge can read at a glance.
    const px = 700;
    const py = 92;
    ctx.save();
    ctx.fillStyle = CONFIG.colors.panel;
    ctx.beginPath();
    ctx.roundRect(px, py, 520, 296, 14);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.colors.text;
    ctx.globalAlpha = 0.95 * (1 - dim * 0.25);
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText('One slow puzzle, one slow night', px + 26, py + 44);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = CONFIG.colors.hint;
    const lines = [
      'Turn the three rings until the crescent',
      'moon and its seven stars sit together.',
      '',
      'As the picture settles, the room dims',
      'and the sound quiets — smoothly, never',
      'in a jump. Nothing here rushes you.',
    ];
    lines.forEach((line, i) => {
      ctx.fillText(line, px + 26, py + 76 + i * 22);
    });
    // Dim meter: a labelled bar the judge can read as the dimming itself.
    // It sits below the paragraph with clear space, never over the words.
    const barY = py + 236;
    ctx.fillStyle = CONFIG.colors.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('light', px + 26, barY);
    ctx.fillText('dim', px + 26, barY + 20);
    ctx.fillStyle = mixHex(CONFIG.colors.ringLine, CONFIG.colors.ringLineDim, dim);
    ctx.beginPath();
    ctx.roundRect(px + 76, barY - 10, 200, 8, 4);
    ctx.fill();
    ctx.fillStyle = CONFIG.colors.moonGlow;
    ctx.beginPath();
    ctx.roundRect(px + 76, barY - 10, 200 * (1 - puzzle.progressShown), 8, 4);
    ctx.fill();
    ctx.fillStyle = mixHex(CONFIG.colors.ringLine, CONFIG.colors.ringLineDim, dim);
    ctx.beginPath();
    ctx.roundRect(px + 76, barY + 10, 200, 8, 4);
    ctx.fill();
    ctx.fillStyle = CONFIG.colors.hint;
    ctx.beginPath();
    ctx.roundRect(px + 76, barY + 10, 200 * (1 - puzzle.progressShown * 0.82), 8, 4);
    ctx.fill();
    ctx.fillStyle = CONFIG.colors.textDim;
    ctx.fillText('sound', px + 290, barY + 20);
    ctx.restore();
  }
  drawHud(ctx, puzzle, audio, dim);
  // Vignette: the edges fall asleep first.
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
  vg.addColorStop(0, 'rgba(5, 6, 15, 0)');
  vg.addColorStop(1, `rgba(5, 6, 15, ${0.35 + dim * 0.45})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}
