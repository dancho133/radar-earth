/**
 * radar. - Procedural Web Audio API Micro-Synthesizer.
 * Generates tactile, whisper-quiet aerospace click feedback and ambient chimes
 * without any external audio files or network requests.
 */

class RadarAudioController {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playChime(640, 0.08, 'sine');
    }
    return this.enabled;
  }

  playTick(freq = 1200, duration = 0.012) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {}
  }

  playChime(freq = 520, duration = 0.25, type = 'triangle') {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {}
  }

  playPulse() {
    this.playTick(880, 0.015);
  }

  playConfirm() {
    if (!this.enabled) return;
    this.playChime(523.25, 0.12, 'sine'); // C5
    setTimeout(() => this.playChime(659.25, 0.18, 'sine'), 60); // E5
  }

  playRadarPing() {
    if (!this.enabled) return;
    this.playChime(880, 0.28, 'sine');
    setTimeout(() => this.playChime(1318.5, 0.40, 'triangle'), 60);
  }
}

export const sound = new RadarAudioController();

if (typeof window !== 'undefined') {
  const unlockRadarAudio = () => {
    sound.ensureContext();
    window.removeEventListener('pointerdown', unlockRadarAudio);
    window.removeEventListener('keydown', unlockRadarAudio);
  };
  window.addEventListener('pointerdown', unlockRadarAudio, { passive: true });
  window.addEventListener('keydown', unlockRadarAudio, { passive: true });
}
