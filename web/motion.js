// What moves on the neck: strings that swing and glow from the fret to the bridge, frets that light up,
// chord dots that glide to their next place, and rings that close in on the note that is coming.
const Motion = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), INK = { 1: '#ff6a50', 3: '#ffc84a', 5: '#5cb0ff', 0: '#fff1d2' }, SX = 1296, TAIL = 150;
  const str = Array.from({ length: 6 }, (_, s) => ({ s, on: false, t0: 0, amp: 0, f: 0, x0: 0, from: 0, slide: 0, k: 0, soft: false, bend: null, b: 0 }));
  const band = { a: 0, b: 0, va: 0, vb: 0, ta: 0, tb: 0, o: 0, to: 0 }, sweep = { t0: -1e9, ms: 1, y0: 0, y1: 0, miss: false }, near = { t0: 0, ms: 0, at: [] };
  let el = null, raf = 0, last = 0, prev = null, parts = [];
  const G = () => Board.geo, n1 = v => v.toFixed(1), fx = x => G().fx(x), stop = f => f > 0 ? G().wire(f) : G().wire(0);

  function mount() {                                     // called whenever the instrument is redrawn
    el = document.getElementById('fx'); if (!el) return; prev = null;
    el.innerHTML = `<rect class="band" rx="10"/><g class="trails"></g>${str.map(q => `<g data-s="${q.s}" style="display:none"><rect class="cell" rx="5"/><rect class="edge" rx="3"/><path class="blur"/><path class="halo2" fill="none"/><path class="core2" fill="none"/></g>`).join('')}<g class="near"></g><g class="sweep" style="display:none"><path class="tail"/><circle r="8"/></g>`;
    parts = str.map(q => { const g = el.querySelector(`[data-s="${q.s}"]`); return { g, ...Object.fromEntries(['cell', 'edge', 'blur', 'halo2', 'core2'].map(c => [c, g.querySelector('.' + c)])) }; });
    str.forEach(q => q.on = false); go();
  }
  const strEl = s => document.querySelector(`#board .string[data-s="${s}"]`);
  const set = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };

  function drawString(q, now) {
    const p = parts[q.s], t = now - q.t0, tau = 620 - q.s * 45, life = Math.exp(-t / tau);
    if (!q.on || life < .012 && !q.bend && Math.abs(q.b) < .3) { if (q.on) { q.on = false; p.g.style.display = 'none'; strEl(q.s).style.opacity = ''; if (q.lit) lift(0); q.lit = false; } return false; }
    const Y = G().y(q.s), W = G().W, w = 4.4 - q.s * .55, sl = q.slide ? Math.min(1, t / q.slide) : 1, x0 = q.from + (q.x0 - q.from) * (1 - (1 - sl) ** 3), L = W + TAIL - x0;
    if (q.bend) {                                        // the string is really pushed aside, and the dot goes with it
      const tb = now - q.bend.t0; if (tb > q.bend.ms) q.bend = null;
      else q.b = q.bend.kind === 'b' ? 27 * Math.min(1, Math.max(0, (tb - 60) / Math.min(300, q.bend.ms * .5))) : tb < 220 ? 0 : 5 * Math.sin((tb - 220) / 170 * Math.PI * 2) * Math.min(1, (tb - 220) / 200);
    } else q.b *= .8;
    const A = still.matches ? 0 : q.amp * life, c1 = Math.cos(t * .057) * A, c2 = Math.cos(t * .119 + 1) * A * .32, xm = q.f ? x0 - 12 : 0;
    const rest = x => !q.f || Math.abs(q.b) < .05 ? Y : x < xm ? Y + q.b * (x - 128) / (xm - 128) : Y + q.b * (1 - (x - xm) / (W + TAIL - xm));
    const line = [], up = [], down = []; for (let i = 0; i <= 44; i++) { const u = i / 44, x = x0 + u * L, y = rest(x), s1 = Math.sin(Math.PI * u), d = c1 * s1 + c2 * Math.sin(2 * Math.PI * u), X = n1(fx(x)); line.push(`${X} ${n1(y + d)}`); up.push(`${X} ${n1(y - A * s1)}`); down.push(`${X} ${n1(y + A * s1)}`); }
    const ring = `M${line.join('L')}`, head = `M${n1(fx(30))} ${Y}L${n1(fx(128))} ${Y}${q.f ? `L${n1(fx(xm))} ${n1(rest(xm))}L${n1(fx(x0))} ${n1(rest(x0))}` : ''}`, col = INK[q.k], glow = q.soft ? .25 : 1;
    set(p.core2, { d: head + ring.replace('M', 'L'), 'stroke-width': w + (q.soft ? 0 : life * 1.2), stroke: q.s < 3 ? '#ffdc94' : '#ffffff' });
    set(p.halo2, { d: ring, stroke: col, 'stroke-width': w + 9, opacity: (life * .55 * glow).toFixed(3) }); set(p.blur, { d: `M${up.join('L')}L${down.reverse().join('L')}Z`, fill: col, opacity: (.3 * glow * Math.min(1, life * 2)).toFixed(3) });
    const a = q.f > 0 ? G().wire(q.f - 1) : 34, b = q.f > 0 ? G().wire(q.f) : 120, l = Math.min(fx(a), fx(b)), lf = Math.exp(-t / 420) * (q.soft ? 0 : 1);
    set(p.cell, { x: n1(l + 3), y: Y - 16, width: n1(Math.abs(fx(b) - fx(a)) - 6), height: 32, fill: col, opacity: (lf * .6).toFixed(3) }); set(p.edge, { x: n1(fx(stop(q.f)) - 4), y: Y - 18, width: 8, height: 36, fill: '#fff3cf', opacity: lf.toFixed(3) });
    if (Math.abs(q.b) > .2) { lift(q.b); q.lit = true; } else if (q.lit) { lift(0); q.lit = false; }
    return true;
  }
  const lift = a => document.getElementById('lit')?.setAttribute('transform', `translate(0 ${n1(a)})`);

  function frame(now) {
    if (!el?.isConnected) { raf = 0; return; }
    const dt = Math.min(.4, (now - last) / 1000 || .016); last = now; let busy = false;
    for (const q of str) if (drawString(q, now)) busy = true;
    const n = Math.ceil(dt * 120), h = dt / n; for (let i = 0; i < n; i++) for (const [p, v, t] of [['a', 'va', 'ta'], ['b', 'vb', 'tb']]) { band[v] += ((band[t] - band[p]) * 190 - band[v] * 25) * h; band[p] += band[v] * h; }
    if (still.matches) { band.a = band.ta; band.b = band.tb; } band.o += (band.to - band.o) * (1 - Math.exp(-dt * 9));
    if (Math.abs(band.ta - band.a) + Math.abs(band.tb - band.b) > .4 || Math.abs(band.to - band.o) > .01) busy = true;
    set(el.querySelector('.band'), { x: n1(Math.min(fx(band.a), fx(band.b))), y: G().y(5) - 19, width: n1(Math.max(0, Math.abs(band.b - band.a))), height: G().y(0) - G().y(5) + 38, opacity: band.o.toFixed(3) });
    const sp = (now - sweep.t0) / sweep.ms, sw = el.querySelector('.sweep');
    if (sp < 1.9) { busy = true; sw.style.display = ''; const e = Math.min(1, sp), y = sweep.y0 + (sweep.y1 - sweep.y0) * e, t0 = sweep.y0 + (sweep.y1 - sweep.y0) * Math.max(0, e - .65), x = fx(SX); sw.style.opacity = (sweep.miss ? .35 : 1) * Math.min(1, (1.9 - sp) / .9); set(sw.querySelector('circle'), { cx: x, cy: n1(y) }); set(sw.querySelector('.tail'), { d: `M${x - 7} ${n1(y)}L${x} ${n1(t0)}L${x + 7} ${n1(y)}Z` }); } else sw.style.display = 'none';
    const ng = el.querySelector('.near'), np = near.ms ? (now - near.t0) / near.ms : 2;
    if (np < 1 && !still.matches) { busy = true; const r = 21 + 34 * (1 - np); if (ng.childElementCount !== near.at.length) ng.innerHTML = near.at.map(() => '<circle/>').join(''); near.at.forEach(([s, f], i) => set(ng.children[i], { cx: n1(G().cx(f)), cy: G().y(s), r: n1(r), opacity: Math.min(.95, np * 1.6).toFixed(2) })); } else if (ng.childElementCount) ng.innerHTML = '';
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  const roleAt = (s, f) => { const n = Board.spec.notes.find(n => n.s === s && n.f === f); return n ? n.k ?? degClass(n.deg || '') : 0; };
  function ring(s, f, { soft = false, vel = 1 } = {}) {
    const q = str[s]; if (!q || !el) return; Object.assign(q, { on: true, t0: performance.now(), amp: (11 - s * 1.1) * vel * (soft ? .4 : 1), f, x0: stop(f), from: stop(f), slide: 0, k: roleAt(s, f), soft, bend: null, b: 0 });
    if (q.lit) { lift(0); q.lit = false; } parts[s].g.style.display = ''; const e = strEl(s); if (e) e.style.opacity = 0; go();
  }
  function strum(frets, up, soft) {                      // each string starts as the light passes over it
    const on = frets.map((f, s) => f === null || up && s < 2 ? -1 : s).filter(s => s >= 0); if (!on.length) return; if (up) on.reverse();
    if (!soft) { const y = G().y, a = y(on[0]), b = y(on[on.length - 1]), d = Math.sign(b - a) || -1; Object.assign(sweep, { t0: performance.now(), ms: 30 * on.length + 40, y0: a - d * 22, y1: b + d * 22, miss: false }); }
    on.forEach((s, i) => setTimeout(() => ring(s, frets[s], { soft, vel: up ? .7 : 1 }), still.matches ? 0 : i * 24)); go();
  }
  function swing(up) { const y = G().y, a = y(up ? 5 : 0), b = y(up ? 0 : 5), d = Math.sign(b - a); Object.assign(sweep, { t0: performance.now(), ms: 230, y0: a - d * 22, y1: b + d * 22, miss: true }); go(); }

  // The lit stretch of neck you are working in. It slides when the position changes.
  function window_(lo, hi) { if (!lo) { band.to = 0; return go(); } const a = G().wire(lo - 1) + 3, b = G().wire(hi) - 3; if (band.o < .03) Object.assign(band, { a, b, va: 0, vb: 0 }); Object.assign(band, { ta: a, tb: b, to: 1 }); go(); }
  function follow(spec) {                                // every fretboard picture says what should move
    if (!el) return; const dots = [...document.querySelectorAll('#notes .nt')], fs = spec.notes.filter(n => n.f > 0 && !n.dim && !n.hollow).map(n => n.f), lo = Math.min(...fs), hi = Math.max(...fs);
    if (spec.v && fs.length) window_(lo, hi); else if (spec.play) { if (fs.length && hi - lo <= 4) window_(lo, hi); } else window_(0);
    const now = spec.v ? spec.notes.map((n, i) => ({ ...n, e: dots[i] })).filter(n => n.f > 0) : null, sig = now && now.map(n => n.s + '.' + n.f).join();
    if (now && prev && prev.sig !== sig && !still.matches) {  // chord to chord: each dot travels to where it is needed next
      const free = [...prev.dots], moves = [];
      const take = test => now.forEach(n => { if (n.was) return; const c = free.filter(p => test(p, n)).sort((a, b) => Math.hypot((a.f - n.f) * 2, a.s - n.s) - Math.hypot((b.f - n.f) * 2, b.s - n.s))[0]; if (c) { n.was = c; free.splice(free.indexOf(c), 1); } });
      take((p, n) => p.s === n.s && p.f === n.f); take((p, n) => p.finger === n.finger); take(() => true);
      for (const n of now) {
        const p = n.was || now.find(m => m.was)?.was; if (!p) continue; const dx = G().cx(p.f) - G().cx(n.f), dy = G().y(p.s) - G().y(n.s);
        if (!dx && !dy) { n.e.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)' }, { filter: 'brightness(1)' }], { duration: 420 }); continue; }
        n.e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: 380, easing: 'cubic-bezier(.3, 1.25, .45, 1)' }); moves.push([p, n]);
      }
      const tr = el.querySelector('.trails'); tr.innerHTML = moves.map(([p, n]) => `<line x1="${G().cx(p.f)}" y1="${G().y(p.s)}" x2="${G().cx(n.f)}" y2="${G().y(n.s)}" stroke="${INK[n.k ?? degClass(n.deg || '')]}"/>`).join('');
      for (const l of tr.children) l.animate([{ opacity: .75 }, { opacity: 0 }], { duration: 620, easing: 'ease-out', fill: 'forwards' });
    }
    prev = now ? { sig, dots: now.map(({ s, f, finger }) => ({ s, f, finger })) } : null;
  }

  // Which finger plays which note of a tab: one finger per fret, moving the hand only when it has to.
  function plan(seq) {
    let pos = 0, prev = null; const all = seq.map(n => n.n.filter(p => p[1] > 0));
    const settle = i => { let lo = 99, hi = 0; for (let j = i, c = 0; j < all.length && c < 16; j++) { if (!all[j].length) continue; c++; const fs = all[j].map(p => p[1]), a = Math.min(lo, ...fs), b = Math.max(hi, ...fs); if (b - a > 3 && lo < 99) break; lo = a; hi = b; } return hi <= 3 ? 1 : lo === 99 ? 1 : lo; };
    return seq.map((n, i) => {
      const ps = all[i]; if (!pos) pos = settle(i);
      if (ps.length) {
        const fs = ps.map(p => p[1]);
        if (n.t.includes('/') && prev) pos = Math.max(1, fs[0] - prev.k + 1);
        else if (Math.min(...fs) < pos - (pos > 1 ? 1 : 0) || Math.max(...fs) > pos + 4) pos = settle(i);
        if (n.t.includes('b') && fs[0] > 3 && fs[0] < pos + 2) pos = fs[0] - 2;                         // bends want the ring finger
      }
      const used = {}; ps.forEach(([s, f]) => { let k = Math.max(1, Math.min(4, f - pos + 1)); while (used[k] && k < 4) k++; used[k] = { s, f }; });
      if (ps.length === 1) prev = { k: +Object.keys(used)[0] };
      return { pos, used, t: n.t, d: n.d, at: n.n, strings: n.n.map(p => p[0]), gap: 0 };
    }).map((p, i, out) => { let g = p.d, j = i + 1; while (j < out.length && !out[j].at.length) g += out[j++].d; p.gap = g; return p; });
  }
  function ready(p) { near.ms = 0; if (p) window_(p.pos, p.pos + 3); }
  function coming(p, ms) { Object.assign(near, { t0: performance.now(), ms, at: p ? p.at : [] }); go(); }
  // One step of a plan, called right after Board.light has lit the note. ms is how long the note lasts.
  function note(p, ms, next, up, before) {
    if (!p) return; const beat = ms / p.d; window_(p.pos, p.pos + 3);
    for (const [s, f] of p.at) {
      const q = str[s]; if (f && /[b~]/.test(p.t)) q.bend = { kind: p.t.includes('b') ? 'b' : '~', t0: performance.now(), ms };
      if (p.t.includes('/') && before?.at[0]?.[0] === s) { const from = before.at[0][1]; Object.assign(q, { from: stop(from), slide: 170 }); const d = G().cx(from) - G().cx(f); if (!still.matches) document.querySelector('#lit .lit')?.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2, .7, .3, 1)' }); }
    }
    if (p.at.length && !/[hp\/]/.test(p.t)) { const y = G().y, a = y(p.at[0][0]), d = up ? 1 : -1; Object.assign(sweep, { t0: performance.now(), ms: 110, y0: a - d * 17, y1: y(p.at[p.at.length - 1][0]) + d * 17, miss: false }); }
    coming(next, p.gap * beat);
  }
  const calm = all => { near.ms = 0; if (all) str.forEach(q => { q.t0 = -1e9; q.bend = null; q.b = 0; }); go(); };
  return { mount, follow, ring, strum, swing, plan, ready, note, calm, get strings() { return str; } };
})();
if (typeof module !== 'undefined') module.exports = Motion;
