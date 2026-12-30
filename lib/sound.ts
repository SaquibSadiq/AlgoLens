class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  public enabled: boolean = false;

  public init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setEnabled(value: boolean) {
    this.enabled = value;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('algolens-sound-enabled', String(value));
      } catch {
        // Safe fallback for restricted storage environments
      }
    }
  }

  public loadSettings() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('algolens-sound-enabled');
        if (saved !== null) {
          this.enabled = saved === 'true';
        }
      } catch {
        // Safe fallback
      }
    }
  }

  public click(pitch = 750, duration = 0.02) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Safe fallback
    }
  }

  public note(frequency: number, duration = 0.05) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Safe fallback
    }
  }

  public mechanicalSwitch(state: boolean) {
    if (!this.enabled) return;
    this.click(state ? 1100 : 620, 0.03);
  }
}

export const audioSynth = new AudioSynthesizer();
