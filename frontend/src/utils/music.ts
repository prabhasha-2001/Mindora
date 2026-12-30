/**
 * Gentle, optional ambient chime loop using Web Audio API.
 * Never autoplays — only starts after explicit user action in Settings.
 */
let ctx: AudioContext | null = null;
let intervalId: ReturnType<typeof setInterval> | null = null;
let step = 0;

// Warm pentatonic melody notes (Hz)
const NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];

export function syncAmbientMusic(enabled: boolean, volumePercent: number): void {
  if (!enabled || volumePercent <= 0 || typeof window === 'undefined') {
    stopAmbientMusic();
    return;
  }

  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;

  if (!ctx) ctx = new Ctx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  if (intervalId !== null) return;
  intervalId = setInterval(() => {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freq = NOTES[step % NOTES.length];
    step += 1;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    const peak = Math.min(0.06, (volumePercent / 100) * 0.05);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.45);
  }, 1600);
}

export function stopAmbientMusic(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
