// Works out beat, chords and key from a recording. Input: mono samples at 11025 Hz.
const Analyze = (() => {
  const T = typeof Theory !== 'undefined' ? Theory : require('./theory.js');
  const SR = 11025;

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, st = n / len;
      for (let k = 0; k < h; k++) {
        const a = -2 * Math.PI * k * st / n, wr = Math.cos(a), wi = Math.sin(a);
        for (let i = k; i < n; i += len) {
          const q = i + h, xr = re[q] * wr - im[q] * wi, xi = re[q] * wi + im[q] * wr;
          re[q] = re[i] - xr; im[q] = im[i] - xi; re[i] += xr; im[i] += xi;
        }
      }
    }
  }
  async function frames(x, N, hop, each, progress) {
    const w = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    const count = Math.max(1, Math.floor(x.length / hop)), mag = new Float32Array(N / 2);
    let last = Date.now();
    for (let f = 0; f < count; f++) {
      const re = new Float64Array(N), im = new Float64Array(N), off = f * hop - N / 2;
      for (let i = 0; i < N; i++) re[i] = (x[off + i] || 0) * w[i];
      fft(re, im);
      for (let i = 0; i < N / 2; i++) mag[i] = Math.hypot(re[i], im[i]);
      each(mag, f);
      if (Date.now() - last > 40) { progress(f / count); await new Promise(r => setTimeout(r)); last = Date.now(); }
    }
    return count;
  }

  async function beats(x, progress) {
    const N = 1024, hop = 128, fps = SR / hop, flux = [];
    let prev = new Float32Array(N / 2);
    await frames(x, N, hop, m => {
      let s = 0; const cur = new Float32Array(N / 2);
      for (let i = 2; i < N / 2; i++) { cur[i] = Math.log1p(m[i] * 4); s += Math.max(0, cur[i] - prev[i]); }
      flux.push(s); prev = cur;
    }, progress);
    const R = Math.round(fps * 0.4), env = new Float32Array(flux.length);
    let run = 0, sq = 0;
    for (let i = 0; i < flux.length + R; i++) {          // subtract the local average
      if (i < flux.length) run += flux[i];
      if (i >= 2 * R + 1) run -= flux[i - 2 * R - 1];
      const c = i - R; if (c >= 0) env[c] = Math.max(0, flux[c] - run / Math.min(2 * R + 1, i + 1));
    }
    for (const v of env) sq += v * v; sq = Math.sqrt(sq / env.length) || 1;
    for (let i = 0; i < env.length; i++) env[i] /= sq;
    const ac = k => { let s = 0; for (let i = k; i < env.length; i++) s += env[i] * env[i - k]; return s / (env.length - k); };
    let best = 0, lag = Math.round(fps / 2);
    for (let k = Math.floor(fps * 60 / 190); k <= Math.ceil(fps * 60 / 55); k++) {
      const bpm = 60 * fps / k, w = Math.exp(-0.5 * (Math.log2(bpm / 108) / 0.75) ** 2);
      const v = (ac(k) + 0.5 * ac(2 * k) + 0.25 * ac(4 * k)) * w;
      if (v > best) { best = v; lag = k; }
    }
    // refine the period over several beats
    let fine = lag, fb = -1;
    for (let k = lag * 8 - 10; k <= lag * 8 + 10; k++) if (k < env.length / 2) { const v = ac(k); if (v > fb) { fb = v; fine = k / 8; } }
    const C = new Float32Array(env.length), from = new Int32Array(env.length).fill(-1);
    for (let i = 0; i < env.length; i++) {
      let b = 0, bi = -1;
      for (let j = Math.round(i - 1.8 * fine); j <= i - 0.55 * fine; j++) if (j >= 0) {
        const v = C[j] - 90 * Math.log((i - j) / fine) ** 2 ; if (v > b) { b = v; bi = j; }
      }
      C[i] = env[i] + b; from[i] = bi;
    }
    let e = env.length - 1; for (let i = Math.max(0, Math.floor(env.length - 2 * fine)); i < env.length; i++) if (C[i] > C[e]) e = i;
    const out = []; for (let i = e; i >= 0; i = from[i]) out.push(i / fps);
    out.reverse();
    while (out.length && out[0] > 1.2 * fine / fps) out.unshift(out[0] - fine / fps);
    const gaps = out.slice(1).map((t, i) => t - out[i]).sort((a, b) => a - b);
    return { times: out, bpm: gaps.length ? 60 / gaps[gaps.length >> 1] : 60 * fps / fine };
  }

  const STATES = [];
  for (let r = 0; r < 12; r++) for (const q of ['', 'm']) STATES.push({ r, q });
  const TPL = STATES.map(({ r, q }) => { const v = new Float32Array(12); v[r] = 1; v[(r + (q ? 3 : 4)) % 12] = 0.95; v[(r + 7) % 12] = 0.9; const n = Math.hypot(...v); return v.map(a => a / n); });

  async function chords(x, beatTimes, progress) {
    const N = 8192, hop = 1024, peaks = [], dev = [0, 0];
    await frames(x, N, hop, m => {
      const ps = [];
      for (let i = Math.floor(60 * N / SR); i < 1800 * N / SR; i++) {
        if (m[i] > m[i - 1] && m[i] >= m[i + 1] && m[i] > 1e-4) {
          const a = m[i - 1], b = m[i], c = m[i + 1], p = i + 0.5 * (a - c) / (a - 2 * b + c);
          const midi = 69 + 12 * Math.log2(p * SR / N / 440), amp = Math.sqrt(b);
          ps.push([midi, amp]);
          const th = 2 * Math.PI * midi; dev[0] += Math.cos(th) * amp; dev[1] += Math.sin(th) * amp;
        }
      }
      const top = Math.max(0, ...ps.map(p => p[1])); peaks.push(ps.filter(p => p[1] > top * 0.12));
    }, progress);
    const tune = Math.atan2(dev[1], dev[0]) / (2 * Math.PI);  // how far the record sits from concert pitch
    const fps = SR / hop, obs = [];
    for (let b = 0; b < beatTimes.length; b++) {
      const t0 = beatTimes[b], t1 = beatTimes[b + 1] ?? t0 + 0.5, v = new Float32Array(12), low = new Float32Array(12);
      const f0 = Math.round((t0 + 0.06) * fps), f1 = Math.max(f0, Math.round((t1 - 0.06) * fps));
      for (let f = f0; f <= f1; f++) for (const [mi, a] of peaks[f] || []) {
        const n = Math.round(mi - tune), off = Math.abs(mi - tune - n); if (off > 0.35) continue;
        v[T.mod(n)] += a * (n > 76 ? 0.5 : 1); if (n < 55) low[T.mod(n)] += a;
      }
      const nv = Math.hypot(...v) || 1, nl = Math.max(...low) || 1;
      obs.push({ e: nv, s: TPL.map((t, i) => { let s = 0; for (let k = 0; k < 12; k++) s += t[k] * v[k]; return s / nv + 0.12 * low[STATES[i].r] / nl; }) });
    }
    const loud = [...obs].map(o => o.e).sort((a, b) => a - b)[Math.floor(obs.length * 0.6)] || 1;
    // Viterbi: a chord tends to hold, so a change has to earn its place.
    let score = obs.length ? obs[0].s.slice() : []; const back = [];
    for (let b = 1; b < obs.length; b++) {
      let bi = 0; score.forEach((s, i) => { if (s > score[bi]) bi = i; });
      const bk = [], nx = score.map((s, i) => { const jump = score[bi] - 0.16; const stay = s >= jump; bk.push(stay ? i : bi); return (stay ? s : jump) + obs[b].s[i]; });
      back.push(bk); score = nx;
    }
    let cur = score.indexOf(Math.max(...score)); const path = [cur];
    for (let b = back.length - 1; b >= 0; b--) path.unshift(cur = back[b][cur]);
    return { tune, names: path.map((i, b) => obs[b] && obs[b].e < loud * 0.04 ? null : STATES[i]) };
  }

  function downbeat(names, per) {
    const votes = new Array(per).fill(0);
    for (let i = 1; i < names.length; i++) if (names[i] !== names[i - 1]) votes[i % per]++;
    return votes.indexOf(Math.max(...votes));
  }

  async function run(x, progress = () => { }) {
    const bt = await beats(x, p => progress(p * 0.5, 'Finding the beat'));
    const ch = await chords(x, bt.times, p => progress(0.5 + p * 0.5, 'Working out the chords'));
    const SH = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    const raw = ch.names.map(s => s && SH[s.r] + s.q);
    const key = T.detectKey(raw.filter((c, i) => c && c !== raw[i - 1]));
    let names = raw;
    if (key) {                                           // respell to suit the key
      const ks = T.keyChords(key.root, key.mode).map(k => T.parseChord(k.name));
      names = raw.map(n => { if (!n) return n; const c = T.parseChord(n), k = ks.find(k => k.pc === c.pc); return (k ? k.root : c.root) + c.q; });
    }
    return { bpm: bt.bpm, beats: bt.times, names, key, cents: Math.round(ch.tune * 100), phase: downbeat(names, 4) };
  }
  return { SR, run, downbeat };
})();
if (typeof module !== 'undefined') module.exports = Analyze;
