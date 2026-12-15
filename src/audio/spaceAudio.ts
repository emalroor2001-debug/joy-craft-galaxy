class SpaceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientTimer: number | null = null;
  private ambientStarted = false;
  private muted = false;
  private lastHoverTime = 0;
  private chordIndex = 0;

  // Dreamy cosmic Lydian/Maj9 chord progression (Hz)
  private readonly chords: number[][] = [
    [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj9
    [196.0, 293.66, 369.99, 440.0, 493.88], // Gmaj9/6
    [164.81, 246.94, 329.63, 392.0, 493.88], // Em9
    [146.83, 220.0, 293.66, 349.23, 440.0], // Dm9
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.22;
      this.ambientGain.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
    }
    return buffer;
  }

  public unlockAndStartAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientStarted) return;
    this.ambientStarted = true;

    const triggerPadSwell = () => {
      if (!this.ctx || !this.ambientGain || this.muted) return;
      const now = this.ctx.currentTime;
      const chord = this.chords[this.chordIndex % this.chords.length];
      this.chordIndex++;

      for (let i = 0; i < chord.length; i++) {
        const freq = chord[i];
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const voiceGain = this.ctx.createGain();

        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 4.5, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, now);
        filter.frequency.linearRampToValueAtTime(1150, now + 2.4);
        filter.frequency.linearRampToValueAtTime(520, now + 5.2);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(0.048, now + 1.6);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.4);

        osc.connect(filter);
        filter.connect(voiceGain);
        voiceGain.connect(this.ambientGain);

        osc.start(now);
        osc.stop(now + 5.5);
      }

      // Soft high stardust bell accent
      const bellFreq = chord[chord.length - 1] * 2;
      const bellOsc = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(bellFreq, now + 0.8);
      bellGain.gain.setValueAtTime(0.0001, now + 0.8);
      bellGain.gain.linearRampToValueAtTime(0.022, now + 0.88);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      bellOsc.connect(bellGain);
      bellGain.connect(this.ambientGain);
      bellOsc.start(now + 0.8);
      bellOsc.stop(now + 3.3);
    };

    triggerPadSwell();
    this.ambientTimer = window.setInterval(triggerPadSwell, 4400);
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.85, now, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playHoverChime(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverTime < 95) return;
    this.lastHoverTime = nowMs;
    this.playCrystalChime(0.065, 1174.66);
  }

  public playClickChime(): void {
    this.playCrystalChime(0.11, 1318.51);
  }

  private playCrystalChime(volume: number, baseFreq: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.36);
    osc2.stop(now + 0.36);
  }

  public playWhoosh(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. Filtered cosmic air sweep
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1380, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.62);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.14);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.64);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.66);

    // 2. Soft sci-fi harmonic warp glide
    const glideOsc = ctx.createOscillator();
    const glideGain = ctx.createGain();
    glideOsc.type = 'sine';
    glideOsc.frequency.setValueAtTime(220, now);
    glideOsc.frequency.exponentialRampToValueAtTime(520, now + 0.35);
    glideOsc.frequency.exponentialRampToValueAtTime(340, now + 0.58);

    glideGain.gain.setValueAtTime(0.0001, now);
    glideGain.gain.linearRampToValueAtTime(0.08, now + 0.1);
    glideGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    glideOsc.connect(glideGain);
    glideGain.connect(this.masterGain);
    glideOsc.start(now);
    glideOsc.stop(now + 0.62);
  }

  public playStarUnlock(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const notes = [783.99, 987.77, 1174.66, 1567.98]; // G5 -> B5 -> D6 -> G6
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  public playRewardFanfare(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Cheerful celebratory arpeggio + warm Maj9 chord swell
    const fanfareNotes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    fanfareNotes.forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);

      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(this.masterGain!);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 1.0);
      overtone.stop(t + 1.0);
    });
  }

  public dispose(): void {
    if (this.ambientTimer !== null) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.ambientStarted = false;
  }
}

export const spaceAudio = new SpaceAudioEngine();
