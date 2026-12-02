// A tiny WebAudio synth: every sound is an oscillator blip shaped by a
// gain envelope, so the game needs no audio files. Slice chimes climb in
// pitch with the combo multiplier, which is the whole sound design.

export class SoundSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  tone(freqFrom, freqTo, seconds, type, volume) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  slice(multiplier) {
    const base = 420 + multiplier * 70;
    this.tone(base, base * 1.8, 0.14, 'triangle', 0.5);
    this.tone(base * 2, base * 2.6, 0.09, 'sine', 0.25);
  }

  crack() {
    this.tone(300, 140, 0.1, 'square', 0.3);
  }

  plant() {
    this.tone(190, 320, 0.07, 'sine', 0.35);
  }

  anchorBreak() {
    this.tone(220, 55, 0.22, 'sawtooth', 0.35);
  }

  land() {
    this.tone(120, 38, 0.3, 'sawtooth', 0.5);
    this.tone(70, 30, 0.36, 'square', 0.3);
  }

  waveStart() {
    this.tone(330, 660, 0.22, 'triangle', 0.35);
  }

  gameOver() {
    this.tone(392, 392, 0.16, 'triangle', 0.4);
    setTimeout(() => this.tone(311, 311, 0.16, 'triangle', 0.4), 150);
    setTimeout(() => this.tone(233, 180, 0.34, 'triangle', 0.4), 300);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
