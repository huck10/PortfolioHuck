/**
 * Procedural Web Audio synthesizer for the Barlin Street 3D diorama.
 * Zero external assets — generates soft Naga street breeze, rain hiss,
 * night crickets, distant cathedral chimes, jeepney double-horn, and SFX.
 */
export type TimePreset = 'day' | 'sunset' | 'night';
export type WeatherPreset = 'clear' | 'rain' | 'haze';

export class BarlinAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private enabled = false;
  private timeMode: TimePreset = 'day';
  private weather: WeatherPreset = 'clear';
  private cricketTimer: number | null = null;
  private bellTimer: number | null = null;
  private disposed = false;

  private ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
      this.setupAmbientBeds(this.ctx, this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private setupAmbientBeds(ctx: AudioContext, dest: AudioNode) {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.024 * white) / 1.024;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    // Soft breeze / street murmur
    const windNoise = ctx.createBufferSource();
    windNoise.buffer = buffer;
    windNoise.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.55;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.14;
    windNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(dest);
    windNoise.start();
    this.windFilter = windFilter;
    this.windGain = windGain;

    // White-noise loop for tropical rain pattering
    const rainBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const rainData = rainBuf.getChannelData(0);
    for (let i = 0; i < rainData.length; i += 1) {
      rainData[i] = (Math.random() * 2 - 1) * 0.65;
    }
    const rainNoise = ctx.createBufferSource();
    rainNoise.buffer = rainBuf;
    rainNoise.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 2100;
    rainFilter.Q.value = 0.45;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.0001;
    rainNoise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(dest);
    rainNoise.start();
    this.rainFilter = rainFilter;
    this.rainGain = rainGain;
  }

  public setEnabled(next: boolean, timeMode: TimePreset, weather: WeatherPreset = 'clear') {
    this.enabled = next;
    this.timeMode = timeMode;
    this.weather = weather;
    if (!next) {
      this.stopSchedulers();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.32, now, 0.18);
    this.applyAmbience();
    this.startSchedulers();
    this.playCathedralChime(0.42);
  }

  public setTimeMode(timeMode: TimePreset) {
    this.timeMode = timeMode;
    if (!this.enabled || !this.ctx) return;
    this.applyAmbience();
  }

  public setWeather(weather: WeatherPreset) {
    this.weather = weather;
    if (!this.enabled || !this.ctx) return;
    this.applyAmbience();
  }

  private applyAmbience() {
    if (!this.ctx || !this.windFilter || !this.windGain || !this.rainGain || !this.rainFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    if (this.timeMode === 'day') {
      this.windFilter.frequency.setTargetAtTime(380, now, 0.4);
      this.windGain.gain.setTargetAtTime(0.18, now, 0.4);
    } else if (this.timeMode === 'sunset') {
      this.windFilter.frequency.setTargetAtTime(300, now, 0.4);
      this.windGain.gain.setTargetAtTime(0.15, now, 0.4);
    } else {
      this.windFilter.frequency.setTargetAtTime(220, now, 0.4);
      this.windGain.gain.setTargetAtTime(0.11, now, 0.4);
    }

    if (this.weather === 'rain') {
      this.rainFilter.frequency.setTargetAtTime(1950, now, 0.35);
      this.rainGain.gain.setTargetAtTime(0.24, now, 0.35);
    } else if (this.weather === 'haze') {
      this.rainGain.gain.setTargetAtTime(0.0001, now, 0.35);
      this.windFilter.frequency.setTargetAtTime(260, now, 0.4);
    } else {
      this.rainGain.gain.setTargetAtTime(0.0001, now, 0.35);
    }
  }

  private startSchedulers() {
    this.stopSchedulers();
    this.cricketTimer = window.setInterval(() => {
      if (!this.enabled || this.disposed || this.weather === 'rain') return;
      if (this.timeMode === 'night' || this.timeMode === 'sunset') {
        this.playCricketChirp(this.timeMode === 'night' ? 0.032 : 0.015);
      }
    }, 2400);

    this.bellTimer = window.setInterval(() => {
      if (!this.enabled || this.disposed) return;
      this.playCathedralChime(0.28);
    }, 18000);
  }

  private stopSchedulers() {
    if (this.cricketTimer !== null) {
      window.clearInterval(this.cricketTimer);
      this.cricketTimer = null;
    }
    if (this.bellTimer !== null) {
      window.clearInterval(this.bellTimer);
      this.bellTimer = null;
    }
  }

  private playCricketChirp(peak: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(4150 + Math.random() * 280, now);

    gain.gain.setValueAtTime(0.0001, now);
    for (let i = 0; i < 3; i += 1) {
      const start = now + i * 0.075;
      gain.gain.linearRampToValueAtTime(peak, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.058);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playCathedralChime(volume = 0.5) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const partials: [number, number, number][] = [
      [293.66, 0.24, 3.4],
      [587.33, 0.14, 2.3],
      [880.0, 0.06, 1.5],
      [1174.66, 0.035, 0.9],
    ];
    for (const [freq, amp, decay] of partials) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp * volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    }
  }

  public playJeepneyHorn() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    for (const offset of [0, 0.16]) {
      const t = now + offset;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(415, t);
      osc2.frequency.setValueAtTime(523, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
      gain.gain.setValueAtTime(0.16, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + 0.145);
      osc2.stop(t + 0.145);
    }
  }

  public playFoundChime() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  public playVictory() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.09;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playSignalToggle(isStop: boolean) {
    this.playClick(isStop ? 360 : 720);
  }

  public playClick(pitch = 620) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.05);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public dispose() {
    this.disposed = true;
    this.stopSchedulers();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.windFilter = null;
    this.windGain = null;
    this.rainFilter = null;
    this.rainGain = null;
  }
}
