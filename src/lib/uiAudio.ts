/**
 * Lightweight procedural Web Audio synthesizer for optional UI SFX.
 * Off by default — persisted cleanly in localStorage.
 */
class UiAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.playToggle(true);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, endFreq: number, duration: number, volume: number, type: OscillatorType = 'triangle') {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playNav() {
    this.tone(540, 420, 0.055, 0.045, 'triangle');
  }

  public playOpen() {
    this.tone(420, 680, 0.075, 0.045, 'sine');
  }

  public playToggle(on: boolean) {
    this.tone(on ? 520 : 420, on ? 720 : 280, 0.065, 0.045, 'triangle');
  }

  public playBookmark(saved: boolean) {
    if (!this.enabled) return;
    this.tone(saved ? 660 : 380, saved ? 880 : 260, 0.08, 0.05, 'sine');
  }

  public playSecret() {
    if (!this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      window.setTimeout(() => this.tone(f, f, 0.16, 0.06, 'triangle'), i * 75);
    });
  }
}

export const uiAudio = new UiAudioEngine();
