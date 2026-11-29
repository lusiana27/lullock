// Lullock input: drag a ring to turn it, slowly. Arrow keys nudge the ring
// nearest the pointer, or the outer ring by default. M toggles the sound.
// A drag is capped per frame so even a wild flick can only turn the night
// at a gentle pace — the puzzle refuses to hurry.
import { CONFIG } from './config.js';
import { nudgeRing, settleRing } from './puzzle.js';
import { startAudio, toggleMute } from './audio.js';

function ringAt(puzzle, x, y) {
  const dx = x - CONFIG.centre.x;
  const dy = y - CONFIG.centre.y;
  const dist = Math.hypot(dx, dy);
  let best = -1;
  let bestGap = Infinity;
  for (let ring = 0; ring < CONFIG.rings; ring++) {
    const gap = Math.abs(dist - CONFIG.ringRadii[ring]);
    if (gap < bestGap && gap <= CONFIG.ringThickness / 2 + 14) {
      bestGap = gap;
      best = ring;
    }
  }
  return best;
}

function pointerAngle(x, y) {
  return Math.atan2(y - CONFIG.centre.y, x - CONFIG.centre.x);
}

export function attachInput(canvas, puzzle, audio) {
  const drag = { ring: -1, lastAngle: 0, active: false };
  let hoverRing = 2;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CONFIG.width / rect.width;
    const scaleY = CONFIG.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function beginDrag(event) {
    if (puzzle.solved) return;
    const { x, y } = toCanvas(event);
    const ring = ringAt(puzzle, x, y);
    if (ring === -1) return;
    startAudio(audio);
    puzzle.begun = true;
    drag.ring = ring;
    drag.lastAngle = pointerAngle(x, y);
    drag.active = true;
    canvas.classList.add('dragging');
    canvas.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event) {
    const { x, y } = toCanvas(event);
    if (!drag.active) {
      hoverRing = Math.max(0, ringAt(puzzle, x, y));
      return;
    }
    const angle = pointerAngle(x, y);
    let delta = angle - drag.lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // Cap the turn per frame: the night turns slowly whatever the hand does.
    const capped = Math.max(-CONFIG.maxDragRadiansPerFrame, Math.min(CONFIG.maxDragRadiansPerFrame, delta));
    puzzle.rotation[drag.ring] += capped;
    drag.lastAngle = angle;
  }

  function endDrag() {
    if (!drag.active) return;
    drag.active = false;
    canvas.classList.remove('dragging');
    settleRing(puzzle, drag.ring);
    drag.ring = -1;
  }

  canvas.addEventListener('pointerdown', beginDrag);
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      if (puzzle.solved) return;
      startAudio(audio);
      puzzle.begun = true;
      const dir = event.key === 'ArrowRight' ? 1 : -1;
      nudgeRing(puzzle, hoverRing, dir);
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute(audio);
    }
  });
}
