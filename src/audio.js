// Procedural sound: everything is synthesised with WebAudio, nothing is downloaded.
export class Audio {
  constructor() {
    this.ctx = null;
    this.vol = 0.8; this.mus = 0.5;
    this.last = {};
  }

  // must be called from a user gesture
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain(); this.master.gain.value = this.vol;
      this.comp = ctx.createDynamicsCompressor();
      this.master.connect(this.comp); this.comp.connect(ctx.destination);
      this.sfx = ctx.createGain(); this.sfx.connect(this.master);
      this.amb = ctx.createGain(); this.amb.gain.value = 0.5; this.amb.connect(this.master);
      this.music = ctx.createGain(); this.music.gain.value = this.mus * 0.35; this.music.connect(this.master);
      // a short noise buffer reused by everything
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // echo for music
      this.delay = ctx.createDelay(1); this.delay.delayTime.value = 0.42;
      const fb = ctx.createGain(); fb.gain.value = 0.32;
      const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 1800;
      this.delay.connect(dl); dl.connect(fb); fb.connect(this.delay); dl.connect(this.music);
      this.startAmbience();
      this.nextNote = ctx.currentTime + 1;
      this.step = 0;
      this.chord = 0;
    } catch { this.ctx = null; }
  }

  setVolume(v, m) {
    this.vol = v; this.mus = m;
    if (this.ctx) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
      this.music.gain.setTargetAtTime(m * 0.35, this.ctx.currentTime, 0.2);
    }
  }

  noiseSrc(loop = false) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise; s.loop = loop;
    s.loopStart = 0; s.loopEnd = 2;
    return s;
  }

  startAmbience() {
    const ctx = this.ctx;
    // wind
    const w = this.noiseSrc(true);
    const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 420;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.05;
    w.connect(wf); wf.connect(this.windGain); this.windGain.connect(this.amb);
    w.start();
    this.windF = wf;
    // lapping water
    const l = this.noiseSrc(true);
    const lf = ctx.createBiquadFilter(); lf.type = 'bandpass'; lf.frequency.value = 700; lf.Q.value = 0.7;
    this.lapGain = ctx.createGain(); this.lapGain.gain.value = 0;
    l.connect(lf); lf.connect(this.lapGain); this.lapGain.connect(this.amb);
    l.start(ctx.currentTime + 0.37);
    // pump drone
    this.pumpGain = ctx.createGain(); this.pumpGain.gain.value = 0;
    const pf = ctx.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 260;
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 52;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 78.5;
    const og = ctx.createGain(); og.gain.value = 0.25;
    o1.connect(pf); o2.connect(og); og.connect(pf);
    const pn = this.noiseSrc(true); const pnf = ctx.createBiquadFilter(); pnf.type = 'bandpass'; pnf.frequency.value = 900; pnf.Q.value = 1.5;
    const png = ctx.createGain(); png.gain.value = 0.5;
    pn.connect(pnf); pnf.connect(png); png.connect(this.pumpGain);
    pf.connect(this.pumpGain); this.pumpGain.connect(this.amb);
    o1.start(); o2.start(); pn.start();
    this.pumpOsc = o1;
  }

  // called every frame with the environment around the player
  update(dt, env) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.windGain.gain.setTargetAtTime(0.03 + env.height * 0.0012 + 0.02 * Math.sin(t * 0.13) ** 2, t, 0.5);
    this.windF.frequency.setTargetAtTime(300 + 250 * Math.sin(t * 0.21) ** 2, t, 0.5);
    this.lapGain.gain.setTargetAtTime(env.shore * (0.05 + 0.04 * Math.sin(t * 1.7) ** 2), t, 0.15);
    this.pumpGain.gain.setTargetAtTime(Math.min(0.16, env.pump * 0.16), t, 0.3);
    this.pumpOsc.frequency.setTargetAtTime(48 + env.pumpTier * 6, t, 0.5);
    // birds by day, crickets by night
    this.birdT = (this.birdT || 0) - dt;
    if (this.birdT <= 0) {
      this.birdT = 1.5 + Math.random() * 5;
      if (env.night < 0.4) this.bird(); else this.cricket();
    }
    // music
    if (this.mus > 0.001) this.tickMusic(env);
  }

  env(g, a, d, r, peak = 1) {
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(peak * 0.6, t + a, d);
    g.gain.setTargetAtTime(0.0001, t + a + d, r);
  }

  tone(freq, dur, type = 'sine', vol = 0.2, dest = this.sfx, glide = 0, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.05);
  }

  hiss(dur, f0, f1, vol = 0.2, type = 'bandpass', q = 1, delay = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const s = this.noiseSrc();
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }

  limit(name, gap) {
    const now = performance.now();
    if (this.last[name] && now - this.last[name] < gap) return false;
    this.last[name] = now;
    return true;
  }

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'scoop':
        this.hiss(0.35, 500, 1600, 0.25, 'bandpass', 2);
        for (let k = 0; k < 4; k++) this.tone(300 + Math.random() * 500, 0.06, 'sine', 0.05, this.sfx, 1.8, k * 0.05);
        break;
      case 'pour':
        this.hiss(0.6, 1400, 500, 0.22, 'bandpass', 1.2);
        for (let k = 0; k < 5; k++) this.tone(500 + Math.random() * 400, 0.05, 'sine', 0.04, this.sfx, 1.5, 0.05 + k * 0.08);
        break;
      case 'coin':
        if (!this.limit('coin', 60)) return;
        this.tone(1318, 0.09, 'square', 0.05); this.tone(1760, 0.22, 'square', 0.05, this.sfx, 0, 0.07);
        break;
      case 'buy':
        this.tone(660, 0.1, 'triangle', 0.18); this.tone(880, 0.1, 'triangle', 0.18, this.sfx, 0, 0.08); this.tone(1320, 0.3, 'triangle', 0.16, this.sfx, 0, 0.16);
        break;
      case 'error':
        this.tone(160, 0.18, 'square', 0.08); this.tone(120, 0.22, 'square', 0.08, this.sfx, 0, 0.1);
        break;
      case 'place':
        this.tone(110, 0.3, 'sine', 0.35, this.sfx, 0.5); this.hiss(0.4, 900, 300, 0.2);
        break;
      case 'pickup':
        this.tone(220, 0.15, 'triangle', 0.2, this.sfx, 1.6);
        break;
      case 'step':
        if (!this.limit('step', 120)) return;
        this.hiss(0.08, 700 + Math.random() * 300, 300, 0.06, 'lowpass', 1);
        break;
      case 'wstep':
        if (!this.limit('step', 120)) return;
        this.hiss(0.22, 1600 + Math.random() * 600, 500, 0.12, 'bandpass', 1.4);
        break;
      case 'splash':
        this.hiss(0.7, 2400, 300, 0.3, 'bandpass', 0.8);
        break;
      case 'discover':
        [523, 659, 784, 1046, 1318].forEach((f, k) => this.tone(f, 0.5, 'triangle', 0.12, this.sfx, 0, k * 0.09));
        break;
      case 'goal':
        [784, 988, 1175].forEach((f, k) => this.tone(f, 0.35, 'sine', 0.14, this.sfx, 0, k * 0.1));
        break;
      case 'msg':
        this.tone(880, 0.12, 'sine', 0.08); this.tone(1175, 0.2, 'sine', 0.08, this.sfx, 0, 0.1);
        break;
      case 'spring':
        this.hiss(1.6, 200, 900, 0.3, 'lowpass', 1);
        for (let k = 0; k < 10; k++) this.tone(200 + Math.random() * 300, 0.1, 'sine', 0.06, this.sfx, 2, k * 0.12);
        break;
      case 'cap':
        this.tone(90, 0.5, 'sine', 0.4, this.sfx, 0.6); this.tone(400, 0.1, 'square', 0.06, this.sfx, 0, 0.05);
        break;
      case 'hum':
        this.tone(55, 4, 'sine', 0.25, this.sfx, 0.9); this.tone(82, 3.5, 'sine', 0.12, this.sfx, 1.1, 0.5);
        break;
      case 'sneeze':
        this.hiss(0.6, 300, 3000, 0.25, 'bandpass', 0.8);
        this.hiss(1.2, 3000, 200, 0.6, 'lowpass', 0.5, 0.6);
        this.tone(140, 0.8, 'sawtooth', 0.15, this.sfx, 0.5, 0.6);
        break;
      case 'pop':
        this.hiss(0.5, 1200, 100, 0.25, 'lowpass', 0.7);
        break;
      case 'click':
        this.tone(1200, 0.04, 'square', 0.04);
        break;
      case 'jump':
        this.hiss(0.1, 500, 300, 0.05, 'lowpass');
        break;
    }
  }

  bird() {
    const base = 2200 + Math.random() * 1600;
    const n = 2 + Math.floor(Math.random() * 4);
    for (let k = 0; k < n; k++) this.tone(base * (0.9 + Math.random() * 0.25), 0.09, 'sine', 0.025, this.amb, 1.25, k * 0.13);
  }
  cricket() {
    const f = 4200 + Math.random() * 500;
    for (let k = 0; k < 6; k++) this.tone(f, 0.03, 'triangle', 0.012, this.amb, 1, k * 0.06);
  }

  // slow pentatonic plucks over a soft pad
  tickMusic(env) {
    const ctx = this.ctx;
    const CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]];
    const SC = [0, 2, 4, 7, 9, 12, 14, 16];
    while (this.nextNote < ctx.currentTime + 0.2) {
      const t = this.nextNote;
      const delay = Math.max(0, t - ctx.currentTime);
      if (this.step % 16 === 0) {
        this.chord = (this.chord + 1 + (Math.random() < 0.3 ? 1 : 0)) % CH.length;
        for (const n of CH[this.chord]) this.pad(196 * Math.pow(2, n / 12), 7.5, delay);
      }
      if (Math.random() < (env.night > 0.5 ? 0.28 : 0.42)) {
        const n = SC[Math.floor(Math.random() * SC.length)] + CH[this.chord][0];
        this.pluck(392 * Math.pow(2, n / 12), delay);
      }
      this.step++;
      this.nextNote += 0.5;
    }
  }
  pad(f, dur, delay) {
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 1.003;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 2.5);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.music);
    o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
  }
  pluck(f, delay) {
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g); g.connect(this.music); g.connect(this.delay);
    o.start(t); o.stop(t + 1.5);
  }
}
