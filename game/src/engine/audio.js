// audio.js — fully synthesized WebAudio SFX and a lookahead-scheduled minor-key music loop.
export const audio = {
  ctx: null,
  master: null,
  musicGain: null,
  _noiseBuf: null,
  _musicTimer: null,
  _nextNote: 0,
  _step: 0,
  musicOn: false,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.34;
      this.musicGain.connect(this.master);
      const len = this.ctx.sampleRate;
      this._noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this._noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (err) {
      this.ctx = null;
    }
    return this.ctx;
  },

  tone(freq, dur = 0.15, type = 'square', vol = 0.2, slideTo = null, dest = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  },

  noise(dur = 0.2, vol = 0.25, freq = 1200, delay = 0) {
    if (!this.ctx || !this._noiseBuf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  },

  shoot() { this.tone(880 + Math.random() * 120, 0.07, 'square', 0.06, 320); },
  hit() { this.noise(0.05, 0.08, 2600); },
  boom(big = false) {
    this.noise(big ? 0.6 : 0.28, big ? 0.5 : 0.28, big ? 700 : 1000);
    this.tone(big ? 120 : 160, big ? 0.5 : 0.25, 'sine', big ? 0.5 : 0.3, 40);
  },
  pickup() { this.tone(660, 0.09, 'sine', 0.18); this.tone(990, 0.12, 'sine', 0.18, null, null, 0.07); },
  hurt() { this.tone(220, 0.2, 'sawtooth', 0.25, 70); this.noise(0.15, 0.2, 900); },
  waveStart() { this.tone(392, 0.12, 'triangle', 0.2); this.tone(523, 0.12, 'triangle', 0.2, null, null, 0.1); this.tone(784, 0.2, 'triangle', 0.22, null, null, 0.2); },
  bossAlarm() {
    for (let i = 0; i < 3; i++) {
      this.tone(196, 0.16, 'sawtooth', 0.22, null, null, i * 0.22);
      this.tone(147, 0.16, 'sawtooth', 0.22, null, null, i * 0.22 + 0.11);
    }
  },
  uiMove() { this.tone(520, 0.05, 'sine', 0.1); },
  gameOver() {
    const seq = [392, 311, 233, 155];
    seq.forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.24, null, null, i * 0.26));
    this.noise(1.1, 0.12, 500, 0.1);
  },

  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true;
    this._step = 0;
    this._nextNote = this.ctx.currentTime + 0.06;
    const tick = () => {
      if (!this.musicOn || !this.ctx) return;
      const SPB = 0.24; // step length (16ths at ~62bpm feel)
      // A-minor arpeggio + pulsing bass, two bars looping.
      const arp = [220, 261.63, 329.63, 440, 329.63, 261.63, 196, 246.94, 293.66, 392, 293.66, 246.94, 174.61, 220, 261.63, 329.63];
      const bassLine = [55, 0, 55, 0, 65.41, 0, 65.41, 0, 49, 0, 49, 0, 58.27, 0, 73.42, 0];
      while (this._nextNote < this.ctx.currentTime + 0.18) {
        const delay = Math.max(0, this._nextNote - this.ctx.currentTime);
        const i = this._step % 16;
        this.tone(arp[i], 0.2, 'triangle', 0.10, null, this.musicGain, delay);
        if (bassLine[i]) this.tone(bassLine[i], 0.3, 'sine', 0.22, null, this.musicGain, delay);
        if (this._step % 32 === 16) this.tone(arp[i] * 2, 0.3, 'sine', 0.05, null, this.musicGain, delay);
        this._nextNote += SPB;
        this._step++;
      }
    };
    tick();
    this._musicTimer = setInterval(tick, 80);
  },

  stopMusic() {
    this.musicOn = false;
    if (this._musicTimer) { clearInterval(this._musicTimer); this._musicTimer = null; }
  },
};
