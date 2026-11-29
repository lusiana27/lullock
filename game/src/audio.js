// Lullock sound: a soft room tone made by the browser itself, no audio files,
// no network. Two low sine voices and a slow swell, all fading with the night.
// It only ever starts after the player touches the game (autoplay rules), and
// the mute button silences it at once. Nothing here startles: no clicks, no
// chimes, no sudden change in volume.
export function createAudio() {
  return {
    ctx: null,
    master: null,
    voices: [],
    muted: false,
    started: false,
    // 1 at dusk, ~0.18 when the puzzle is solved: the room quiets as you do.
    level: 1,
    levelShown: 1,
  };
}

export function startAudio(audio) {
  if (audio.started) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // Two low voices, a fifth apart, barely there; a slow LFO breathes the
    // gain so the tone swells and ebbs like a sleeper's breath.
    const freqs = [110, 164.81];
    const voices = freqs.map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = i === 0 ? 0.5 : 0.28;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      return { osc, gain };
    });
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
    audio.ctx = ctx;
    audio.master = master;
    audio.voices = voices;
    audio.started = true;
    // Fade in over four slow seconds — never a sudden sound.
    master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 4);
  } catch {
    // Silence is a fine fallback for a bedtime puzzle.
    audio.started = false;
  }
}

// progress 0..1: the room tone falls to a whisper as the puzzle settles.
export function updateAudio(audio, progress, dt) {
  if (!audio.started || !audio.master) return;
  const target = audio.muted ? 0 : 1 - progress * 0.82;
  audio.level += (target - audio.level) * Math.min(1, dt * 0.4);
  const value = Math.max(0, audio.level * 0.05);
  try {
    audio.master.gain.setTargetAtTime(value, audio.ctx.currentTime, 0.8);
  } catch {
    // If the context is gone, the night is quiet anyway.
  }
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
