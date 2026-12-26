/* Sound: a plucked-string synthesiser, drums, clicks and a beat-accurate player. No audio files needed. */
window.FS = window.FS || {};
(function () {
  let ctx = null, master = null; const cache = {}; let live = [];
  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain();
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ctx.destination); setVolume(FS.store ? FS.store.state.settings.volume : 0.8);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function setVolume(v) { if (master) master.gain.value = v * 0.9; }
  const now = () => (init() ? ctx.currentTime : 0);

  /* Karplus-Strong: a burst of noise fed round a short delay line sounds like a plucked string */
  function stringBuffer(midi) {
    if (cache[midi]) return cache[midi];
    const sr = ctx.sampleRate, f = 440 * Math.pow(2, (midi - 69) / 12), len = Math.floor(sr * 2.6);
    const buf = ctx.createBuffer(1, len, sr), out = buf.getChannelData(0);
    const period = sr / f - 0.5, N = Math.floor(period), frac = period - N, line = new Float32Array(N);
    let seed = 1234 + midi, last = 0;
    for (let i = 0; i < N; i++) { seed = (seed * 16807) % 2147483647; const n = seed / 1073741823.5 - 1; last = last * 0.45 + n * 0.55; line[i] = last; }
    const pickAt = Math.max(1, Math.floor(N * 0.18)), shaped = line.slice();
    for (let i = 0; i < N; i++) line[i] = shaped[i] - 0.8 * shaped[(i + N - pickAt) % N];
    const damp = Math.pow(0.001, 1 / (f * (midi < 50 ? 5.2 : midi < 62 ? 4 : 2.9)));
    let ptr = 0, prev = 0, ap = 0, apIn = 0; const a = (1 - frac) / (1 + frac); // all-pass filter fine-tunes the pitch
    for (let i = 0; i < len; i++) {
      const cur = line[ptr], avg = damp * 0.5 * (cur + prev); prev = cur;
      ap = a * (avg - ap) + apIn; apIn = avg; line[ptr] = ap; out[i] = cur; ptr = (ptr + 1) % N;
    }
    let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(out[i]));
    const fade = Math.floor(sr * 0.25);
    for (let i = 0; i < len; i++) out[i] = out[i] / peak * (i > len - fade ? (len - i) / fade : 1);
    return (cache[midi] = buf);
  }
  function track(node) { live.push(node); node.onended = () => { live = live.filter(n => n !== node); }; }
  function pluck(midi, when, vel = 0.6, dur) {
    if (!init()) return; const t = when || ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    s.buffer = stringBuffer(midi); lp.type = 'lowpass'; lp.frequency.value = 1800 + 5200 * vel;
    g.gain.setValueAtTime(vel * 0.62, t);
    s.connect(lp); lp.connect(g); g.connect(master); s.start(t); track(s);
    if (dur) { g.gain.setValueAtTime(vel * 0.62, t + dur); g.gain.exponentialRampToValueAtTime(0.001, t + dur + 0.09); s.stop(t + dur + 0.12); }
  }
  const OPEN = [40, 45, 50, 55, 59, 64]; // strings 6 to 1
  /* frets: six numbers or null, thick string first */
  function strum(frets, when, { up = false, vel = 0.5, spread = 0.018, dur } = {}) {
    if (!init()) return; const t = when || ctx.currentTime;
    let notes = frets.map((f, i) => f == null ? null : OPEN[i] + f).filter(n => n != null);
    if (up) notes = notes.slice(-4).reverse();
    notes.forEach((n, i) => pluck(n, t + i * spread, vel * (0.85 + 0.15 * (i / notes.length)), dur));
  }
  function tone(freq, when, dur, type = 'sine', vel = 0.3) {
    if (!init()) return; const t = when || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05); track(o); return o;
  }
  function click(when, accent) { tone(accent ? 1650 : 1100, when, 0.06, 'square', accent ? 0.16 : 0.09); }
  let noiseBuf;
  function noise(when, dur, hp, vel) {
    if (!init()) return; const t = when || ctx.currentTime;
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02); track(s);
  }
  function kick(when) { if (!init()) return; const t = when || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.25); track(o); }
  const snare = w => { noise(w, 0.14, 1400, 0.28); tone(190, w, 0.09, 'triangle', 0.2); };
  const hat = (w, open) => noise(w, open ? 0.16 : 0.045, 7000, 0.13);
  const mute = w => noise(w, 0.05, 900, 0.16);
  function good() { const t = now(); [76, 81].forEach((m, i) => pluck(m, t + i * 0.09, 0.45)); }
  function oops() { const t = now(); pluck(45, t, 0.35, 0.2); }
  function fanfare() { const t = now(); [55, 59, 62, 67, 71, 74, 79].forEach((m, i) => pluck(m, t + i * 0.075, 0.55)); }
  function stopAll() { live.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } }); live = []; }

  /* Beat-accurate player. events: [{b: beat, play(time, secondsPerBeat)}] */
  class Player {
    constructor({ events, beats, bpm, loop = false, countIn = 0, onBeat, onEnd, meter = 4, from = 0, to }) {
      Object.assign(this, { bpm, loop, countIn, onBeat, onEnd, meter, from, to: to || beats });
      this.events = events.slice().sort((a, b) => a.b - b.b); this.running = false;
    }
    start() {
      if (!init()) return; this.running = true; this.pos0 = this.from - this.countIn; this.t0 = ctx.currentTime + 0.12; this.cycle = 0; this.next = 0;
      this.countDone = 0; this.queue = this.events.filter(e => e.b >= this.from - 1e-6 && e.b < this.to - 1e-6);
      this.timer = setInterval(() => this.pump(), 25); this.pump(); this.frame = () => { if (!this.running) return; this.tick(); requestAnimationFrame(this.frame); }; requestAnimationFrame(this.frame);
    }
    get spb() { return 60 / this.bpm; }
    beatNow() { return this.pos0 + (ctx.currentTime - this.t0) / this.spb; }
    setBpm(b) { if (this.running) { const p = this.beatNow(); this.pos0 = p; this.t0 = ctx.currentTime; } this.bpm = b; }
    pump() {
      const horizon = this.beatNow() + 0.16 / this.spb, len = this.to - this.from, at = b => this.t0 + (b - this.pos0) * this.spb;
      while (this.countDone < this.countIn && this.from - this.countIn + this.countDone <= horizon) { click(at(this.from - this.countIn + this.countDone), this.countDone % this.meter === 0); this.countDone++; }
      while (this.next < this.queue.length) {
        const e = this.queue[this.next], b = e.b + this.cycle * len; if (b > horizon) break;
        const t = at(b); if (t > ctx.currentTime - 0.05) e.play(Math.max(t, ctx.currentTime), this.spb);
        this.next++; if (this.next >= this.queue.length && this.loop) { this.next = 0; this.cycle++; }
      }
    }
    tick() {
      const b = this.beatNow(), len = this.to - this.from;
      if (!this.loop && b >= this.to) { this.stop(); if (this.onEnd) this.onEnd(); return; }
      if (this.onBeat) this.onBeat(b < this.from ? b - this.from : this.from + ((b - this.from) % len), b < this.from);
    }
    stop() { this.running = false; clearInterval(this.timer); }
  }
  FS.audio = { init, now, pluck, strum, tone, click, kick, snare, hat, mute, good, oops, fanfare, stopAll, setVolume, Player, OPEN, get ctx() { return ctx; } };
})();
