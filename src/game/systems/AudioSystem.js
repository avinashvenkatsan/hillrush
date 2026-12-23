export class AudioSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.ctx = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.initialized = false;
  }

  unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.initialized = true;
  }

  getSfxGain() {
    const s = this.saveSystem.data.settings;
    if (s.muted) return 0;
    return s.masterVolume * s.sfxVolume;
  }

  playTone(freq, duration = 0.12, type = 'sine', endFreq = null, vol = 0.2) {
    const g = this.getSfxGain() * vol;
    if (!this.ctx || g <= 0.001) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(g, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playCoin() {
    this.playTone(980, 0.08, 'triangle', 1320, 0.25);
    setTimeout(() => this.playTone(1320, 0.12, 'sine', 1760, 0.2), 55);
  }

  playFuel() {
    this.playTone(440, 0.12, 'sine', 880, 0.28);
    setTimeout(() => this.playTone(660, 0.16, 'triangle', 1100, 0.25), 90);
  }

  playCrash() {
    this.playTone(150, 0.35, 'sawtooth', 40, 0.4);
    this.playTone(95, 0.42, 'square', 28, 0.3);
  }

  playStunt() {
    this.playTone(523, 0.1, 'triangle', 784, 0.25);
    setTimeout(() => this.playTone(784, 0.16, 'triangle', 1046, 0.25), 80);
  }

  startEngine() {
    if (!this.ctx || this.engineOsc) return;
    this.engineOsc = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;
    this.engineGain.gain.value = 0;
    this.engineOsc.connect(this.engineGain).connect(this.ctx.destination);
    this.engineOsc.start();
  }

  updateEngine(speedRatio, accelerating) {
    if (!this.engineOsc || !this.engineGain) return;
    const vol = this.getSfxGain() * (accelerating ? 0.08 : 0.035);
    const freq = 48 + Math.min(1.5, speedRatio) * 110 + (accelerating ? 25 : 0);
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
  }

  stopEngine() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); } catch (_) {}
      this.engineOsc = null;
      this.engineGain = null;
    }
  }
}
