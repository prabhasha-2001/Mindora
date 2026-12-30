/**
 * Zero-dependency Web Audio synthesizer for playful, gentle Mindora sound effects.
 * Respects browser user-gesture restrictions and user volume preferences.
 */
let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  gainPeak: number,
  startOffset = 0,
  type: OscillatorType = 'sine'
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainPeak), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export type SfxName = 'tap' | 'correct' | 'encourage' | 'star' | 'levelComplete';

export function playSfx(name: SfxName, enabled: boolean, volumePercent: number): void {
  if (!enabled || volumePercent <= 0) return;
  const ctx = getContext();
  if (!ctx) return;
  const vol = Math.min(1, Math.max(0, volumePercent / 100)) * 0.18;

  switch (name) {
    case 'tap':
      playTone(ctx, 520, 0.08, vol * 0.6, 0, 'triangle');
      break;
    case 'correct':
      playTone(ctx, 523.25, 0.16, vol, 0, 'sine');
      playTone(ctx, 659.25, 0.18, vol, 0.09, 'sine');
      playTone(ctx, 783.99, 0.24, vol * 1.1, 0.18, 'triangle');
      break;
    case 'encourage':
      playTone(ctx, 360, 0.16, vol * 0.7, 0, 'sine');
      playTone(ctx, 320, 0.22, vol * 0.6, 0.1, 'sine');
      break;
    case 'star':
      playTone(ctx, 880, 0.18, vol * 0.8, 0, 'triangle');
      playTone(ctx, 1174.66, 0.22, vol * 0.7, 0.08, 'sine');
      break;
    case 'levelComplete':
      playTone(ctx, 523.25, 0.18, vol, 0, 'triangle');
      playTone(ctx, 659.25, 0.18, vol, 0.12, 'triangle');
      playTone(ctx, 783.99, 0.18, vol, 0.24, 'triangle');
      playTone(ctx, 1046.5, 0.36, vol * 1.2, 0.36, 'sine');
      break;
  }
}
