/* Synthesized lo-fi soundtrack + little sound effects (WebAudio, no files). */
export class StudioSound {
  constructor() { this.on = false; this.ctx = null; this.ci = 0; }
  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
    this.music = ctx.createGain(); this.music.gain.value = 0.55;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300;
    this.music.connect(lp); lp.connect(this.master);
    const sr = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, sr * 2, sr);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    // vinyl crackle loop
    const cb = ctx.createBuffer(1, sr * 4, sr), c = cb.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * 0.006;
    for (let k = 0; k < 140; k++) { const p = Math.floor(Math.random() * (c.length - 200)), a = (Math.random() * 0.5 + 0.1) * (Math.random() < 0.5 ? -1 : 1); for (let j = 0; j < 60; j++) c[p + j] += a * Math.exp(-j / 8); }
    const crackle = ctx.createBufferSource(); crackle.buffer = cb; crackle.loop = true;
    const cg = ctx.createGain(); cg.gain.value = 0.35;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    crackle.connect(hp); hp.connect(cg); cg.connect(this.master); crackle.start();
  }
  chord() {
    const ctx = this.ctx, t = ctx.currentTime + 0.05;
    const CH = [[174.61, 220, 261.63, 329.63], [164.81, 196, 246.94, 293.66], [146.83, 174.61, 220, 261.63], [130.81, 164.81, 196, 246.94]];
    const ch = CH[this.ci++ % CH.length];
    const voice = (f, type, peak, len, at = 0) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 12;
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(peak, t + at + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + len);
      o.connect(g); g.connect(this.music); o.start(t + at); o.stop(t + at + len + 0.1);
    };
    ch.forEach((f) => voice(f, 'triangle', 0.035, 3.6));
    voice(ch[0] / 2, 'sine', 0.09, 3.2);
    const pent = [523.25, 587.33, 659.25, 783.99, 880];
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6) voice(pent[Math.floor(Math.random() * pent.length)], 'sine', 0.025, 1.2, 0.4 + i * 0.8 + Math.random() * 0.2);
  }
  async toggle() {
    if (!this.ctx) this.init();
    this.on = !this.on;
    const g = this.master.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    if (this.on) {
      await this.ctx.resume();
      if (!this.on) return this.on;
      clearInterval(this.timer);
      g.linearRampToValueAtTime(0.9, t + 0.8);
      this.chord(); this.timer = setInterval(() => this.chord(), 3200);
    } else {
      g.linearRampToValueAtTime(0, t + 0.4);
      clearInterval(this.timer);
    }
    return this.on;
  }
  sfx(kind) {
    if (!this.on) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const out = ctx.createGain(); out.connect(this.master);
    if (kind === 'pop' || kind === 'drop') {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(kind === 'pop' ? 520 : 380, t); o.frequency.exponentialRampToValueAtTime(kind === 'pop' ? 900 : 180, t + 0.09);
      out.gain.setValueAtTime(0.12, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(out); o.start(t); o.stop(t + 0.15);
    } else {
      const s = ctx.createBufferSource(); s.buffer = this.noise;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = kind === 'hiss' ? 0.8 : 3;
      if (kind === 'hiss') { f.frequency.value = 3200; out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.12, t + 0.2); out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); }
      else { f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.25); out.gain.setValueAtTime(0.2, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); }
      s.connect(f); f.connect(out); s.start(t); s.stop(t + 1.7);
    }
  }
}
