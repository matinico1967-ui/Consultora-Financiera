/**
 * Synthesizes clean, executive ambient corporate/financial music using the Web Audio API.
 * Runs 100% locally in the browser with zero external audio dependencies.
 */
export class FinancialMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private isMuted = false;
  private isPlaying = false;
  private chapterIdx = 0;

  // Progressions (frequencies in Hz) tailored per financial briefing chapter
  private readonly progressions: number[][][] = [
    // Chapter 0: Bright corporate growth (Cmaj9 -> Am9 -> Fmaj9 -> G6)
    [
      [130.81, 261.63, 329.63, 392.0, 493.88, 587.33],
      [110.0, 220.0, 261.63, 329.63, 392.0, 493.88],
      [87.31, 174.61, 261.63, 329.63, 392.0, 440.0],
      [98.0, 196.0, 246.94, 329.63, 392.0, 440.0],
    ],
    // Chapter 1: Steady treasury pulse (Dmaj9 -> Bm7 -> Gmaj7 -> A6)
    [
      [146.83, 293.66, 369.99, 440.0, 554.37, 659.25],
      [123.47, 246.94, 293.66, 369.99, 440.0, 554.37],
      [98.0, 196.0, 293.66, 369.99, 440.0, 493.88],
      [110.0, 220.0, 277.18, 369.99, 440.0, 493.88],
    ],
    // Chapter 2: Calm authoritative compliance (Em9 -> Cmaj7 -> Am9 -> Bsus4)
    [
      [82.41, 164.81, 246.94, 293.66, 369.99, 493.88],
      [130.81, 261.63, 329.63, 392.0, 493.88, 587.33],
      [110.0, 220.0, 261.63, 329.63, 392.0, 493.88],
      [123.47, 246.94, 329.63, 369.99, 493.88, 554.37],
    ],
  ];

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.24;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public start(chapterIdx: number) {
    this.chapterIdx = chapterIdx % this.progressions.length;
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : 0.24,
        this.ctx.currentTime,
        0.15
      );
    }

    this.playTick();
    // 16th/8th feel at ~96 BPM (312ms per step)
    this.timerId = window.setInterval(() => {
      this.playTick();
    }, 312);
  }

  public setChapter(chapterIdx: number) {
    this.chapterIdx = chapterIdx % this.progressions.length;
    this.step = 0;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.24,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    }
  }

  public destroy() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private playTick() {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;

    const now = this.ctx.currentTime;
    const prog = this.progressions[this.chapterIdx];
    const barIdx = Math.floor(this.step / 8) % prog.length;
    const stepInBar = this.step % 8;
    const chord = prog[barIdx];

    // On downbeat of each bar: warm sustained electric-piano pad + bass root
    if (stepInBar === 0) {
      this.triggerNote(chord[0], now, 2.2, 0.22, 'sine', 420);
      this.triggerNote(chord[1], now, 2.1, 0.12, 'triangle', 700);
      this.triggerNote(chord[2], now, 2.1, 0.1, 'sine', 900);
    }

    // Subtle corporate arpeggio pluck on every 2nd step
    const arpPattern = [2, 3, 4, 5, 3, 4, 5, 2];
    const noteFreq = chord[arpPattern[stepInBar]];
    const velocity = stepInBar % 2 === 0 ? 0.11 : 0.065;
    this.triggerNote(noteFreq, now, 0.45, velocity, 'triangle', 1400);

    // Subtle soft percussive pulse on beats 0 and 4
    if (stepInBar === 0 || stepInBar === 4) {
      this.triggerSoftPulse(now);
    }

    this.step += 1;
  }

  private triggerNote(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    type: OscillatorType,
    cutoffHz: number
  ) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private triggerSoftPulse(startTime: number) {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.12);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.14, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + 0.16);
  }
}
