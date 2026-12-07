export type SoundEffectType =
  | 'click'
  | 'correct'
  | 'wrong'
  | 'celebrate'
  | 'page-turn'
  | 'star';

export type BackgroundTrackId =
  | 'sunny-meadow'
  | 'starry-lullaby'
  | 'happy-forest'
  | 'rainbow-bells';

export interface BackgroundTrackInfo {
  id: BackgroundTrackId;
  title: string;
  mood: string;
  tempoMs: number;
  notes: number[];
}

// Musical frequencies (Hz)
export const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  R: 0, // Rest
};

export const BACKGROUND_TRACKS: BackgroundTrackInfo[] = [
  {
    id: 'sunny-meadow',
    title: 'Sunny Meadow',
    mood: 'Cheerful & Bright',
    tempoMs: 420,
    notes: [
      NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.C5,
      NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.E4, NOTE_FREQ.R,
      NOTE_FREQ.D4, NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.G4,
      NOTE_FREQ.E4, NOTE_FREQ.D4, NOTE_FREQ.C4, NOTE_FREQ.R,
    ],
  },
  {
    id: 'starry-lullaby',
    title: 'Starry Lullaby',
    mood: 'Calm & Cozy',
    tempoMs: 560,
    notes: [
      NOTE_FREQ.F4, NOTE_FREQ.A4, NOTE_FREQ.C5, NOTE_FREQ.A4,
      NOTE_FREQ.G4, NOTE_FREQ.E4, NOTE_FREQ.C4, NOTE_FREQ.R,
      NOTE_FREQ.F4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.C5,
      NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.F4, NOTE_FREQ.R,
    ],
  },
  {
    id: 'happy-forest',
    title: 'Tigo’s Forest Stroll',
    mood: 'Playful Marimba',
    tempoMs: 360,
    notes: [
      NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.B4, NOTE_FREQ.D5,
      NOTE_FREQ.B4, NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.E4,
      NOTE_FREQ.G4, NOTE_FREQ.B4, NOTE_FREQ.D5, NOTE_FREQ.E5,
      NOTE_FREQ.D5, NOTE_FREQ.B4, NOTE_FREQ.G4, NOTE_FREQ.R,
    ],
  },
  {
    id: 'rainbow-bells',
    title: 'Rainbow Discovery Bells',
    mood: 'Sparkling Chimes',
    tempoMs: 480,
    notes: [
      NOTE_FREQ.D4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.D5,
      NOTE_FREQ.E5, NOTE_FREQ.D5, NOTE_FREQ.A4, NOTE_FREQ.R,
      NOTE_FREQ.B4, NOTE_FREQ.A4, NOTE_FREQ.G4, NOTE_FREQ.E4,
      NOTE_FREQ.D4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.R,
    ],
  },
];

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Browser autoplay policy until user gesture
    });
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  gainPeak: number,
  wave: OscillatorType = 'sine'
) {
  if (freq <= 0) return;
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playMusicalNote(
  freq: number,
  volumePercent = 70,
  durationSec = 0.42,
  wave: OscillatorType = 'triangle'
): void {
  const ctx = getAudioContext();
  if (!ctx || freq <= 0) return;
  const gain = Math.max(0.02, Math.min(0.24, (volumePercent / 100) * 0.22));
  scheduleTone(ctx, freq, 0, durationSec, gain, wave);
}

export function playSoundEffect(
  type: SoundEffectType,
  enabled = true,
  volumePercent = 75
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const base = Math.max(0.03, Math.min(0.22, (volumePercent / 100) * 0.18));

  switch (type) {
    case 'click':
      scheduleTone(ctx, 560, 0, 0.08, base * 0.55, 'sine');
      break;
    case 'page-turn':
      scheduleTone(ctx, 440, 0, 0.1, base * 0.45, 'triangle');
      scheduleTone(ctx, 587.33, 0.06, 0.12, base * 0.45, 'triangle');
      break;
    case 'star':
      scheduleTone(ctx, 783.99, 0, 0.16, base * 0.8, 'sine');
      scheduleTone(ctx, 1046.5, 0.09, 0.24, base * 0.85, 'sine');
      break;
    case 'correct':
      scheduleTone(ctx, NOTE_FREQ.C5, 0, 0.16, base * 0.85, 'triangle');
      scheduleTone(ctx, NOTE_FREQ.E5, 0.09, 0.18, base * 0.85, 'triangle');
      scheduleTone(ctx, NOTE_FREQ.G5, 0.18, 0.28, base * 0.9, 'sine');
      break;
    case 'wrong':
      scheduleTone(ctx, 310, 0, 0.16, base * 0.6, 'sine');
      scheduleTone(ctx, 250, 0.12, 0.2, base * 0.55, 'sine');
      break;
    case 'celebrate':
      [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C5 * 2].forEach((f, idx) => {
        scheduleTone(ctx, f, idx * 0.09, 0.34, base * 0.9, 'triangle');
      });
      break;
    default:
      break;
  }
}

class BackgroundMusicController {
  private timerId: number | null = null;
  private step = 0;
  private isPlaying = false;
  private trackId: BackgroundTrackId = 'sunny-meadow';
  private volumePercent = 50;

  sync(enabled: boolean, trackId: BackgroundTrackId, volumePercent: number) {
    const trackChanged = this.trackId !== trackId;
    this.trackId = trackId;
    this.volumePercent = volumePercent;

    if (!enabled) {
      this.stop();
      return;
    }

    if (!this.isPlaying || trackChanged) {
      this.stop();
      this.start();
    }
  }

  private start() {
    if (typeof window === 'undefined') return;
    const track =
      BACKGROUND_TRACKS.find((t) => t.id === this.trackId) ?? BACKGROUND_TRACKS[0];
    this.isPlaying = true;
    this.step = 0;

    const tick = () => {
      if (!this.isPlaying) return;
      const ctx = getAudioContext();
      if (ctx && ctx.state === 'running') {
        const freq = track.notes[this.step % track.notes.length];
        if (freq > 0) {
          const gentleGain = Math.max(0.012, (this.volumePercent / 100) * 0.075);
          scheduleTone(ctx, freq, 0, (track.tempoMs / 1000) * 0.95, gentleGain, 'sine');
        }
      }
      this.step += 1;
    };

    tick();
    this.timerId = window.setInterval(tick, track.tempoMs);
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}

export const backgroundMusicController = new BackgroundMusicController();
