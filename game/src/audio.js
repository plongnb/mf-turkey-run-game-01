// Zero-asset procedural WebAudio sound effects & autumn banjo-fiddle rhythm.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopBgm();
    return this.muted;
  }

  playTone(freq, duration, type = 'triangle', gainVal = 0.14, slideTo = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playGobble() {
    this.playTone(520, 0.09, 'sawtooth', 0.11, 310);
    setTimeout(() => this.playTone(460, 0.1, 'sawtooth', 0.1, 640), 75);
  }

  playJump() {
    this.playTone(260, 0.15, 'triangle', 0.14, 580);
  }

  playDash() {
    this.playTone(320, 0.18, 'sawtooth', 0.1, 780);
  }

  playPickup() {
    this.playTone(660, 0.08, 'sine', 0.13, 990);
    setTimeout(() => this.playTone(990, 0.1, 'sine', 0.12, 1320), 55);
  }

  playKnifeWhoosh() {
    this.playTone(880, 0.12, 'sawtooth', 0.07, 240);
  }

  playHit() {
    this.playTone(190, 0.24, 'square', 0.18, 65);
  }

  playFlourPoof() {
    this.playTone(160, 0.22, 'triangle', 0.16, 420);
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.16), i * 110);
    });
  }

  startBgm() {
    if (this.muted || this.bgmTimer !== null) return;
    const melody = [293.66, 369.99, 440, 587.33, 440, 369.99, 329.63, 440];
    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const note = melody[this.bgmStep % melody.length];
      this.playTone(note, 0.11, 'triangle', 0.045, note * 0.98);
      if (this.bgmStep % 2 === 0) {
        this.playTone(note / 2, 0.08, 'sine', 0.05);
      }
      this.bgmStep++;
    }, 180);
  }

  stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
