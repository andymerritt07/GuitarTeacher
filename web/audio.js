// Plucked-string synth, drums, a beat scheduler, and microphone pitch tracking.
const Sound = (() => {
  let ctx, master, guitarBus, noise;
  const live = new Set(), bufs = {};
  const mix = { guitar: 1, guide: 1, drums: 1, bass: 1, click: 1 };

  function init() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      master = ctx.createDynamicsCompressor();
      master.threshold.value = -14; master.ratio.value = 4;
      const vol = ctx.createGain(); vol.gain.value = 0.9;
      master.connect(vol).connect(ctx.destination);
      guitarBus = ctx.createGain();
      let node = guitarBus;                           // a rough wooden body
      for (const [f, g, q] of [[110, 3, 1.2], [220, 2.5, 1.4], [2600, 2, 0.8]]) {
        const p = ctx.createBiquadFilter(); p.type = 'peaking'; p.frequency.value = f; p.gain.value = g; p.Q.value = q;
        node.connect(p); node = p;
      }
      node.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }

  // Karplus-Strong. Loop delay is N + s samples exactly, so playback rate corrects the tuning to zero error.
  function stringBuf(midi) {
    if (bufs[midi]) return bufs[midi];
    const sr = ctx.sampleRate, hz = Theory.freq(midi), period = sr / hz;
    const s = Math.min(0.5, Math.max(0.12, 0.5 - (midi - 45) * 0.011));
    const N = Math.round(period - s), len = Math.floor(sr * 3.2);
    const buf = ctx.createBuffer(1, len, sr), y = buf.getChannelData(0);
    const ex = new Float32Array(N + 1); let lp = 0, mean = 0;
    for (let i = 0; i <= N; i++) { lp += 0.55 * ((Math.random() * 2 - 1) - lp); ex[i] = lp; }
    const pick = Math.max(1, Math.round(N * 0.17));
    for (let i = 0; i <= N; i++) { y[i] = ex[i] - 0.8 * ex[(i + pick) % (N + 1)]; mean += y[i]; }
    mean /= N + 1; for (let i = 0; i <= N; i++) y[i] -= mean;
    const loss = Math.pow(0.001, 1 / (hz * 4.5));
    for (let i = N + 1; i < len; i++) y[i] = loss * ((1 - s) * y[i - N] + s * y[i - N - 1]);
    let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(y[i]));
    for (let i = 0; i < len; i++) y[i] *= 0.8 / pk * Math.min(1, (len - i) / (sr * 0.2));
    return (bufs[midi] = { buf, rate: hz / (sr / (N + s)) });
  }
  const track = n => { live.add(n); n.onended = () => live.delete(n); };

  function pluck(midi, t, { vel = 0.6, dur = 2.5, tech = '', chan = 'guitar', from = null } = {}) {
    if (!mix[chan]) return;
    const { buf, rate } = stringBuf(midi), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; const r = src.playbackRate;
    r.setValueAtTime(rate, t);
    if (tech.includes('b')) { r.setValueAtTime(rate, t + 0.06); r.linearRampToValueAtTime(rate * 2 ** (2 / 12), t + Math.min(0.35, dur * 0.5)); }
    if (tech.includes('/') && from !== null) { r.setValueAtTime(rate * 2 ** ((from - midi) / 12), t); r.linearRampToValueAtTime(rate, t + 0.09); }
    if (tech.includes('~')) for (let i = 0, v = t + 0.22; v < t + dur; i++, v += 0.085) r.linearRampToValueAtTime(rate * (i % 2 ? 1 : 1.016), v);
    const soft = /[hp]/.test(tech) ? 0.65 : 1;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * soft * mix[chan], t + (soft < 1 ? 0.012 : 0.002));
    g.gain.setValueAtTime(vel * soft * mix[chan], t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.09);
    src.connect(g).connect(guitarBus); src.start(t); src.stop(t + dur + 0.12); track(src);
  }
  function strum(frets, t, { up = false, vel = 0.42, dur = 1.8, chan = 'guitar' } = {}) {
    let notes = frets.map((f, s) => f === null ? null : Theory.midiAt(s, f)).filter(n => n !== null);
    if (up) notes = notes.reverse().slice(0, 4);
    notes.forEach((m, i) => pluck(m, t + i * 0.011, { vel: vel * (up ? 0.75 : 1), dur, chan }));
  }
  function burst(t, type, f, q, vol, len, chan) {
    if (!mix[chan]) return;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(vol * mix[chan], t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(fl).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + len); track(s);
  }
  function tone(t, f0, f1, vol, len, chan) {
    if (!mix[chan]) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.5);
    g.gain.setValueAtTime(vol * mix[chan], t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len); track(o);
  }
  const kick = t => tone(t, 130, 45, 0.85, 0.28, 'drums');
  const snare = t => { burst(t, 'highpass', 1500, 0.7, 0.32, 0.16, 'drums'); tone(t, 210, 160, 0.25, 0.1, 'drums'); };
  const hat = (t, v = 0.1) => burst(t, 'highpass', 7500, 0.7, v, 0.05, 'drums');
  const click = (t, hi) => tone(t, hi ? 1700 : 1150, hi ? 1650 : 1100, hi ? 0.3 : 0.18, 0.05, 'click');

  // Beat scheduler. Events: { b: beat, play(time, secondsPerBeat), vis() }
  const Player = {
    on: false,
    start(o) {
      this.stop(); init();
      Object.assign(this, { on: true, o, bpm: o.bpm, i: 0, iter: 0, q: [] });
      const count = o.countIn || 0;
      this.ev = [...o.events].sort((a, b) => a.b - b.b);
      this.aBeat = -count; this.aTime = ctx.currentTime + 0.12;
      for (let c = 0; c < count; c++) {
        const t = this.timeOf(c - count); click(t, c === 0);
        this.q.push({ t, f: () => o.onCount && o.onCount(count - c) });
      }
      this.timer = setInterval(() => this.tick(), 20); this.tick();
    },
    timeOf(b) {
      const fr = b - Math.floor(b);
      if (this.o.swing && Math.abs(fr - 0.5) < 0.01) b += 1 / 6;
      return this.aTime + (b - this.aBeat) * 60 / this.bpm;
    },
    tempo(bpm) {
      if (this.on) { const now = ctx.currentTime + 0.15; this.aBeat += (now - this.aTime) * this.bpm / 60; this.aTime = now; }
      this.bpm = bpm;
    },
    tick() {
      const { o } = this, horizon = ctx.currentTime + 0.14;
      while (this.on) {
        if (this.i >= this.ev.length) {
          if (!o.loop || !this.ev.length) break;
          this.i = 0; this.iter++;
        }
        const e = this.ev[this.i], t = this.timeOf(e.b + this.iter * o.beats);
        if (t > horizon) break;
        const at = Math.max(t, ctx.currentTime);
        if (e.play) e.play(at, 60 / this.bpm);
        if (e.vis) this.q.push({ t: at, f: e.vis });
        this.i++;
      }
      while (this.on && this.q.length && this.q[0].t <= ctx.currentTime + 0.01) this.q.shift().f();
      if (this.on && !o.loop && this.i >= this.ev.length && ctx.currentTime > this.timeOf(o.beats)) { this.stop(); }
    },
    stop() {
      if (!this.on) return;
      this.on = false; clearInterval(this.timer);
      live.forEach(n => { try { n.stop(); } catch { } }); live.clear();
      const end = this.o.onStop; if (end) end();
    },
  };

  // --- Microphone ---
  let mic = null;
  async function micStart() {
    init();
    if (mic) return mic;
    if (!navigator.mediaDevices) throw new Error('no-mic-api');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
    an.fftSize = 4096; src.connect(an);
    return (mic = { stream, an, data: new Float32Array(4096) });
  }
  function micStop() { if (mic) { mic.stream.getTracks().forEach(t => t.stop()); mic = null; } }
  // YIN: returns { hz, midi (fractional), rms } or null when nothing clear is ringing.
  function yin(x, sr) {
    const W = 1600, maxLag = Math.min(x.length - W - 1, Math.floor(sr / 70)), minLag = Math.floor(sr / 1100);
    let rms = 0; for (let i = 0; i < x.length; i++) rms += x[i] * x[i];
    rms = Math.sqrt(rms / x.length);
    if (rms < 0.004) return null;
    const d = new Float32Array(maxLag + 2); let sum = 0, lag = -1; d[0] = 1;
    for (let k = 1; k <= maxLag + 1; k++) {
      let a = 0; for (let i = 0; i < W; i++) { const v = x[i] - x[i + k]; a += v * v; }
      sum += a; d[k] = sum ? a * k / sum : 1;
    }
    for (let k = minLag; k <= maxLag; k++) if (d[k] < 0.15) { while (k < maxLag && d[k + 1] < d[k]) k++; lag = k; break; }
    if (lag < 0) return null;
    const a = d[lag - 1], b = d[lag], c = d[lag + 1], den = a - 2 * b + c;
    const hz = sr / (lag + (den ? 0.5 * (a - c) / den : 0));
    return { hz, midi: 69 + 12 * Math.log2(hz / 440), rms };
  }
  function listen(cb) {                                // returns a stop function
    let timer, dead = false;
    const ready = micStart().then(m => {
      if (dead) return;
      timer = setInterval(() => { m.an.getFloatTimeDomainData(m.data); cb(yin(m.data, ctx.sampleRate)); }, 45);
    });
    return { ready, stop() { dead = true; clearInterval(timer); micStop(); } };
  }
  const now = () => init().currentTime + 0.03;
  return { init, now, pluck, strum, kick, snare, hat, click, mix, Player, listen, yin, stringBuf, get ctx() { return ctx; } };
})();
