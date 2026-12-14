'use client';

const MUTE_KEY = 'brain-arcade-sfx-muted';

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    if (typeof window !== 'undefined') {
      this.muted = localStorage.getItem(MUTE_KEY) === 'true';
    }
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    if (typeof window !== 'undefined') {
      localStorage.setItem(MUTE_KEY, String(value));
    }
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    volume = 0.14,
    delaySec = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playJoin() {
    this.tone(523.25, 0.12, 'triangle', 0.12, 0);
    this.tone(659.25, 0.16, 'triangle', 0.12, 0.08);
  }

  public playCountdownTick() {
    this.tone(440, 0.09, 'sine', 0.12, 0);
  }

  public playCountdownGo() {
    this.tone(587.33, 0.1, 'triangle', 0.14, 0);
    this.tone(880, 0.24, 'triangle', 0.16, 0.09);
  }

  public playSubmit() {
    this.tone(620, 0.09, 'sine', 0.1, 0);
  }

  public playCorrect() {
    this.tone(523.25, 0.12, 'triangle', 0.14, 0);
    this.tone(659.25, 0.12, 'triangle', 0.14, 0.09);
    this.tone(783.99, 0.2, 'triangle', 0.15, 0.18);
    this.tone(1046.5, 0.28, 'triangle', 0.15, 0.27);
  }

  public playWrong() {
    this.tone(240, 0.18, 'sawtooth', 0.09, 0);
    this.tone(185, 0.28, 'sawtooth', 0.09, 0.14);
  }

  public playTimerUrgent() {
    this.tone(740, 0.07, 'square', 0.05, 0);
  }

  public playPodiumFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.64];
    notes.forEach((n, i) => {
      this.tone(n, i === notes.length - 1 ? 0.5 : 0.16, 'triangle', 0.14, delays[i]);
    });
  }
}

export const soundFx = new ArcadeSoundEngine();
