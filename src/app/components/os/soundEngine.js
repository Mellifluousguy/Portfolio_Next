"use client";

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _getCtx() {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, duration, type = "sine", gainVal = 0.04, delay = 0) {
    const ctx = this._getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this._tone(620, 0.045, "triangle", 0.03);
  }

  playOpen() {
    this._tone(420, 0.09, "sine", 0.035, 0);
    this._tone(640, 0.11, "sine", 0.03, 0.04);
  }

  playClose() {
    this._tone(520, 0.07, "sine", 0.03, 0);
    this._tone(340, 0.09, "sine", 0.025, 0.035);
  }

  playUnlock() {
    // Warm, lush OS startup chime (Cmaj9 swell)
    this._tone(523.25, 0.32, "sine", 0.08, 0);     // C5
    this._tone(659.25, 0.34, "sine", 0.075, 0.09); // E5
    this._tone(783.99, 0.38, "sine", 0.075, 0.18); // G5
    this._tone(987.77, 0.45, "triangle", 0.055, 0.27); // B5
    this._tone(1046.5, 0.55, "sine", 0.07, 0.34);  // C6
  }

  playNotify() {
    this._tone(740, 0.1, "sine", 0.03, 0);
    this._tone(987.77, 0.14, "sine", 0.025, 0.06);
  }
}

export const sound = new SoundEngine();
