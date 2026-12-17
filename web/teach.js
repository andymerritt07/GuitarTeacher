// The animated teacher: speaks a moment, shows it on the neck, plays it, moves on. Scripts are in demos.js.
const Teach = (() => {
  const T = Theory, S = Sound, $ = (q, r) => r.querySelector(q), $$ = (q, r) => [...r.querySelectorAll(q)], STOP = { stop: true };
  const ROLE = d => ({ 1: 'root', 3: 'major third', b3: 'minor third', 5: 'fifth', b5: 'flat fifth', '#5': 'sharp fifth', b7: 'flat seventh', 7: 'major seventh', bb7: 'seventh' })[d] || { 2: 'second', 4: 'fourth', 6: 'sixth', 9: 'ninth' }[d] || d, list = a => a.join(', ').replace(/, ([^,]*)$/, ' and $1');
  const STR = ['low E', 'A', 'D', 'G', 'B', 'high E'], cap = s => s[0].toUpperCase() + s.slice(1), num = p => { const [s, f] = p.split('.').map(Number); return [6 - s, f]; };
  let dep = {}, voice = null; const pace = { x: 1 };     // pace.x is lowered by the tests

  // ---------- the voice ----------
  const synth = window.speechSynthesis;
  function pickVoice() {
    const vs = (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang)), rank = v => (/premium/i.test(v.name + v.voiceURI) ? 40 : /enhanced/i.test(v.name + v.voiceURI) ? 30 : 0) + (/^(Ava|Zoe|Evan|Nathan|Samantha|Allison|Tom|Daniel)/.test(v.name) ? 8 : 0) + (/en[-_]US/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) - (/compact|eloquence/i.test(v.voiceURI) && !/Samantha/.test(v.name) ? 6 : 0);
    voice = vs.sort((a, b) => rank(b) - rank(a))[0] || null;
  }
  if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
  const native = window.webkit?.messageHandlers?.speak; let spoken = 0, heard = null;   // the Mac app speaks for us when it can
  window.__spoke = id => { if (id === spoken && heard) heard(); };
  const aloud = t => t.replace(/\b([A-G])(#|♯|b|♭)?(maj7|m7|m|7)(?![a-z0-9])/g, (_, n, a, q) => `${n}${a ? (/[#♯]/.test(a) ? ' sharp' : ' flat') : ''}${{ maj7: ' major seven', m7: ' minor seven', m: ' minor', 7: ' seven' }[q]}`).replace(/\b([A-G])♯/g, '$1 sharp').replace(/\b([A-G])♭/g, '$1 flat');

  // ---------- pictures beside the words ----------
  const PIC = {
    chord: { make: a => { const c = T.parseChord(a.ch), on = d => a.v.frets.map((f, s) => f !== null && c.tones.find(t => t.deg === d).pc === T.mod(T.midiAt(s, f)) ? STR[s] : '').filter(Boolean); return `<div class="pchord"><div class="cd"><b>${P(a.ch)}</b>${Board.diagram(a.ch, a.v, 168)}</div><ul class="tones">${c.tones.map(t => `<li class="${!a.part || a.part === t.deg ? 'on' : ''}"><b class="c${degClass(t.deg)}">${P(t.name)}</b>${a.part && a.part === t.deg || !a.part ? `<span>${P(ROLE(t.deg))}</span><small>${on(t.deg).length ? list(on(t.deg)) : 'left out of this shape'}</small>` : `<span>${P(ROLE(t.deg))}</span>`}</li>`).join('')}</ul></div>`; } },
    pair: { make: a => `<div class="nownext big">${a.names.map((n, i) => `<div class="cd" data-i="${i}"><b>${P(n)}</b>${Board.diagram(n, a.vs[i], a.names.length > 3 ? 104 : 132)}</div>`).join('')}</div>`, on: (el, i) => $$('.cd', el).forEach((e, k) => e.classList.toggle('now', k === i)) },
    tab: { make: a => `<div class="tabs">${a.rows.slice(0, 3).map(r => `<div class="tabrow">${r.svg}</div>`).join('')}</div>`, on: (el, i) => $$('.tn', el).forEach(e => e.classList.toggle('on', +e.dataset.i === i)) },
    // The strumming arm as a pendulum over eight slots.
    lane: { make: a => { const n = a.pat.length, w = 720 / n; return `<div class="lanewrap">${a.chs?.length > 1 ? `<div class="chain">${a.chs.map(c => `<span>${P(c)}</span>`).join('')}</div>` : ''}<svg viewBox="0 0 760 176" class="lane"><path d="M${Array.from({ length: 121 }, (_, i) => `${20 + i * 6} ${(83 + 56 * Math.sin(Math.PI * (i * 6 - w / 2) / w)).toFixed(1)}`).join('L')}" fill="none" stroke="#ffffff30" stroke-width="3" stroke-dasharray="3 7"/>
        ${[...a.pat].map((h, i) => { const x = 20 + i * w + w / 2, up = i % 2; return `<g class="sl ${h === '-' ? 'miss' : ''}" data-i="${i}"><circle cx="${x}" cy="83" r="31"/><path d="M${x} ${up ? 100 : 66}V${up ? 66 : 100}M${x - 10} ${up ? 77 : 89}L${x} ${up ? 66 : 100}L${x + 10} ${up ? 77 : 89}"/><text x="${x}" y="166">${up ? 'and' : i / 2 + 1}</text></g>`; }).join('')}</svg></div>`; },
      beat: (el, i) => $$('.sl', el).forEach(e => e.classList.toggle('on', +e.dataset.i === i)), on: (el, i) => $$('.chain span', el).forEach((e, k) => e.classList.toggle('on', k === i)) },
    needle: { make: () => `<svg viewBox="0 0 560 206" class="needle">${Array.from({ length: 11 }, (_, i) => { const r = ((i - 5) * 12 - 90) * Math.PI / 180, l = i === 5 ? 190 : 178; return `<line x1="${280 + 162 * Math.cos(r)}" y1="${200 + 162 * Math.sin(r)}" x2="${280 + l * Math.cos(r)}" y2="${200 + l * Math.sin(r)}"/>`; }).join('')}<text x="64" y="120">low</text><text x="496" y="120">high</text><g class="hand2"><rect x="276" y="50" width="8" height="150" rx="4"/></g><circle cx="280" cy="200" r="13"/></svg>`, set: (el, c) => { const g = $('.hand2', el); g.style.transform = `rotate(${Math.max(-60, Math.min(60, c * 66))}deg)`; $('.needle', el).classList.toggle('ok', Math.abs(c) < .05); } },
    // The scale as a ruler: distance on screen is distance on the neck.
    // a.type shows any scale on it: notes slide to their place, and the ones left out drop away.
    ruler: { make: a => `<div class="ruler" data-root="${a.root}"><div class="rname"></div><div class="rail">${Array.from({ length: 13 }, (_, i) => `<i style="left:${i / 12 * 100}%"></i>`).join('')}${Array(7).fill('<em></em>').join('')}${Array.from({ length: 8 }, (_, i) => `<span class="rn" data-n="${i + 1}" style="left:${[0, 2, 4, 5, 7, 9, 11, 12][i] / 12 * 100}%"><b>${i + 1}</b><small>${P(T.scaleTones(a.root, 'major')[i % 7].name)}</small></span>`).join('')}</div></div>`,
      set: (el, a) => {
        const has = a.type && T.SCALES[a.type].degs, tn = T.scaleTones(a.root, { majPent: 'major', minPent: 'minor' }[a.type] || a.type || 'major'), keep = [];
        $('.rname', el).textContent = a.name ? T.parseChord(a.name).full : a.type ? T.pretty(`${a.root} ${T.SCALES[a.type].name.toLowerCase()}`) : '';
        $$('.rn', el).forEach(e => {
          const n = +e.dataset.n, t = tn[(n - 1) % 7], fl = a.flat?.includes(n), on = a.on?.includes(n), deg = fl ? 'b' + n : t.deg, at = n === 8 ? 12 : T.semis(deg), gone = has && !has.includes(t.deg), k = { 1: 1, 8: 1, 3: 3, 5: 5 }[n] || 0;
          e.style.left = at / 12 * 100 + '%'; e.dataset.at = at; e.className = `rn ${on ? 'up' : ''} ${gone ? 'gone' : ''} ${on || has && k ? 'k' + k : ''}`; if (!gone) keep.push(at);
          $('b', e).textContent = n === 8 ? 8 : T.pretty(deg); $('small', e).textContent = T.pretty(fl ? T.parseChord(a.name).tones.find(x => x.pc === T.mod(t.pc - 1))?.name || t.name : t.name);
        });
        $$('em', el).forEach((e, i) => { const x = keep[i], y = keep[i + 1]; e.hidden = y === undefined; if (!e.hidden) { e.style.left = (x + y) / 24 * 100 + '%'; e.textContent = y - x; } });
      },
      note: (el, [s, f]) => { const r = $('.ruler', el), d = T.mod(T.midiAt(s, f) - T.pcOf(r.dataset.root)), was = +r.dataset.last || 0, at = d || (was > 6 ? 12 : 0); r.dataset.last = at; $$('.rn', el).forEach(e => e.classList.toggle('hit', +e.dataset.at === at && !e.classList.contains('gone'))); } },
    circle: { make: a => `<div class="circpic">${Circle.svg(a)}</div>`, name: (el, c) => Circle.hit(el, c), note: (el, [s, f]) => Circle.hit(el, ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][T.mod(T.midiAt(s, f))]) },
    fam: { make: a => `<div class="fam still">${T.keyChords(a.root, a.mode).map((k, i) => `<div class="${a.on.includes(i) ? 'in' : ''}" data-c="${esc(k.name)}"><i>${i + 1}</i>${P(k.name.replace('dim', '°'))}</div>`).join('')}</div>`, name: (el, c) => $$('[data-c]', el).forEach(e => e.classList.toggle('on', e.dataset.c === c)) },
    map: { make: a => `<div class="mapbars" style="--n:${a.n === 12 ? 4 : 8}">${Array.from({ length: a.n }, (_, i) => `<i class="${a.on.includes(i) ? 'on' : ''}">${i + 1}</i>`).join('')}</div>` },
    song: { make: a => `<svg viewBox="0 0 720 170" class="wave">${Array.from({ length: 60 }, (_, i) => { const h = 18 + Math.abs(Math.sin(i * .9) * Math.cos(i * .23)) * 84; return `<rect x="${i * 12 + 2}" y="${66 - h / 2}" width="7" height="${h}" rx="3.5" style="animation-delay:${i * 30}ms"/>`; }).join('')}${['G', 'G', 'C', 'D'].map((c, i) => `<g class="found" style="animation-delay:${900 + i * 450}ms"><rect x="${i * 180 + 4}" y="126" width="172" height="40" rx="9"/><text x="${i * 180 + 90}" y="154">${c}</text></g>`).join('')}</svg>` },
  };

  // ---------- getting a script ready ----------
  const voicing = (c, v) => { const vs = T.voicings(c); return typeof v === 'string' ? vs.find(x => x.label === v) || vs[0] : vs[v || 0] || vs[0]; };
  function build(ch, v) {                                // any chord taken apart: the whole, then each kind of note, then the whole
    const vo = voicing(ch, v), c = T.parseChord(ch), out = [[`${cap(c.full)} is made of ${c.tones.map(t => t.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, { ch, v, st: 1 }]];
    for (const t of c.tones) {
      const at = vo.frets.map((f, s) => f !== null && T.mod(T.midiAt(s, f)) === t.pc ? [s, f] : 0).filter(Boolean); if (!at.length) continue;
      const how = { 1: 'the root, where the name comes from', 3: 'the major third, the bright one', b3: 'the minor third, the dark one', 5: 'the fifth, which makes it solid' }[t.deg] || `the ${ROLE(t.deg)}, which adds the color`;
      out.push([`${t.name} is ${how}. It is on the ${list(at.map(([s]) => STR[s]))} string${at.length > 1 ? 's' : ''}.`, { ch, v, part: t.deg, hits: at }]);
    }
    out.push(['All together.', { ch, v, each: 1, st: 1 }]); return out;
  }
  function compile(raw) {
    const out = []; for (const m of raw) if (Array.isArray(m)) out.push({ say: m[0], ...m[1] }); else build(m.make, m.v).forEach(x => out.push({ say: x[0], ...x[1] }));
    out.forEach((m, i) => {                              // every moment can be started on its own
      const pv = out[i - 1]; if (!m.b && !m.ch) { if (m.mv || m.chs) m.ch = (m.mv || m.chs)[0]; else if (pv) { m.b = pv.b; m.ch = pv.ch; m.v ??= pv.v; } }
      if (m.tab) m.seq = Content.tab(m.tab);
      if (!m.see || m.see === 'chord') {
        if (m.mv) m.see = { pair: { names: m.mv, vs: m.mv.map((c, i) => voicing(c, m.vs?.[i] ?? m.v)) } };
        else if (m.pat && !m.seq && !m.color) m.see = { lane: { pat: m.pat, chs: m.chs } };
        else if (m.seq && !(m.ch && !m.b)) m.see = { tab: Board.tabRows(m.seq, 4) };
        else if (m.ch && !m.b) m.see = { chord: { ch: m.ch, v: voicing(m.ch, m.v), part: m.part } };
        else if (pv && !m.chs) m.see = pv.see; else m.see = { pair: { names: m.chs || [], vs: (m.chs || []).map(c => voicing(c)) } };
      } else { const k = Object.keys(m.see)[0]; if (k === 'lane') m.see = { lane: { pat: m.see.lane, chs: [] } }; }
    });
    return out;
  }

  // ---------- the stage ----------
  function stage(host, raw, { done, label = 'Your turn' } = {}) {
    const ms = compile(raw); let at = 0, run = null, kind = '', me;
    host.innerHTML = `<div class="panel stage"><div class="pic" aria-hidden="true"></div><p class="cap" aria-live="polite"></p>
      <div class="segs">${ms.map((_, i) => `<button data-i="${i}" aria-label="Part ${i + 1} of ${ms.length}"></button>`).join('')}</div>
      <div class="row wide"><button class="btn play">Play</button><button class="btn alt vo"></button>${done ? `<button class="btn alt next">${label}</button>` : ''}</div></div>`;
    const pic = $('.pic', host), capt = $('.cap', host), btn = $('.play', host), P1 = () => PIC[kind];
    const tell = (fn, ...a) => P1()?.[fn]?.(pic, ...a);

    function set(m) {                                    // put the neck and the picture in the state this moment starts from
      const spec = m.b ? dep.boardFor(m.b) : m.ch ? Board.chordSpec(m.ch, voicing(m.ch, m.v)) : { notes: [] };
      const v = m.b ? null : voicing(m.ch, m.v); Board.capo = 0;
      Board.show({ ...spec, play: 1, lab: m.lab, v: v || undefined, notes: m.part ? spec.notes.map(n => ({ ...n, dim: n.deg !== m.part })) : spec.notes });
      if (m.seq) { m.plan ||= Motion.plan(m.seq); if (m.b) Motion.ready(m.plan.find(p => p.strings.length)); }
      Board.want(m.ring ? m.ring.split(' ').map(num) : [], true);
      const k = Object.keys(m.see || {})[0] || ''; const a = k ? m.see[k] : null, keep = k === kind && k === 'ruler' && $('.ruler', pic)?.dataset.root === a.root; if (keep) $('.ruler', pic).dataset.last = '';
      if (!keep) { kind = k; pic.innerHTML = k ? PIC[k].make(a) : ''; }
      host.firstElementChild.classList.toggle('side', kind === 'circle');
      if (k === 'ruler') { if (!keep) PIC.ruler.set(pic, { ...a, on: [], flat: [], name: '' }); requestAnimationFrame(() => requestAnimationFrame(() => kind === 'ruler' && pic.isConnected && PIC.ruler.set(pic, a))); }
      if (m.tune && !keep) { kind = 'needle'; if (!$('.needle', pic)) pic.innerHTML = PIC.needle.make(); tell('set', m.tune[1]); }
      capt.textContent = T.pretty(m.say); $$('.segs button', host).forEach((b, i) => { b.className = i < at ? 'was' : i === at ? 'now' : ''; });
    }

    // one run of the show; every wait can be cut short
    function Run() {
      const offs = new Set(); let dead = false;
      const wait = t => new Promise((ok, no) => { if (dead) return no(STOP); const off = () => { clearTimeout(id); no(STOP); }, id = setTimeout(() => { offs.delete(off); ok(); }, t * pace.x); offs.add(off); });
      const until = go => new Promise((ok, no) => { if (dead) return no(STOP); const off = () => no(STOP); offs.add(off); go(() => { offs.delete(off); ok(); }); });
      const speak = text => {
        const read = 900 + text.length * 52; if (!Board.prefs.voice || !(synth || native) || pace.x < 1) return wait(read);
        return new Promise((ok, no) => {
          if (dead) return no(STOP);
          if (native) {
            const id = ++spoken, clear = () => { clearTimeout(end); offs.delete(off); heard = null; }, fin = () => { clear(); ok(); }, off = () => { clear(); native.postMessage({}); no(STOP); }; let end = setTimeout(fin, read * 2 + 3000);
            heard = fin; offs.add(off); native.postMessage({ id, text: aloud(text), volume: Teach.volume ?? 1 }); return;
          }
          if (!voice) pickVoice(); const u = new SpeechSynthesisUtterance(aloud(text)); if (voice) { u.voice = voice; u.lang = voice.lang; } u.rate = .98;
          let begun = false, end; const fin = () => { clearTimeout(end); offs.delete(off); ok(); }, off = () => { clearTimeout(end); synth.cancel(); no(STOP); };
          u.onstart = () => { begun = true; }; u.onend = fin; u.onerror = () => { if (!dead) { clearTimeout(end); end = setTimeout(fin, begun ? 300 : read); } };
          end = setTimeout(fin, read * 2 + 2500); offs.add(off); synth.cancel(); synth.speak(u); Teach.utter = u;   // kept so it is not collected mid-sentence
        });
      };
      const strum = (fr, o) => { S.init(); S.strum(fr, S.now(), o); };
      async function loud(m) {
        S.init(); Object.assign(S.mix, { guitar: 1, guide: 1, drums: 0, bass: 0 }); const v = m.ch && voicing(m.ch, m.v);
        if (m.tune) { const [s, c] = m.tune, steps = c ? [c, c * .6, c * .25, 0] : [0]; for (const x of steps) { tell('set', x); S.pluck(T.OPEN[s] + x, S.now(), { vel: .8, dur: x ? .9 : 2 }); Board.light([[s, 0]]); await wait(x ? 950 : 1500); } Board.light(); }
        if (m.hits) { for (const [a, f] of m.hits) { S.pluck(T.midiAt(a, f), S.now(), { vel: .75, dur: 1.4 }); Board.light([[a, f]]); await wait(620); } await wait(250); Board.light(); }
        if (m.each) { for (let s = 0; s < 6; s++) { if (v.frets[s] === null) continue; S.pluck(T.midiAt(s, v.frets[s]), S.now(), { vel: .7, dur: 1.6 }); Board.light([[s, v.frets[s]]]); await wait(430); } await wait(250); Board.light(); }
        if (m.st) { const fr = v && !m.b ? v.frets : [0, 1, 2, 3, 4, 5].map(s => Board.spec.notes.find(n => n.s === s && !n.dim)?.f ?? null); strum(fr); await wait(1500); }
        if (m.mv) {
          const n = m.n || 2, ms0 = m.ms || 1150; for (let r = 0; r < n; r++) for (let i = 0; i < m.mv.length; i++) { const c = m.mv[i], vo = voicing(c, m.vs?.[i] ?? m.v); Board.show({ ...Board.chordSpec(c, vo), play: 1, lab: m.lab }); tell('on', i); tell('name', c); await wait(480); strum(vo.frets); await wait(ms0); } tell('on', -1); tell('name', '');
        } else if (m.chs || m.seq) await until(end => play(m, end));
      }
      function play(m, end) {
        const ev = [], bpm = m.bpm || 80, tabLen = m.seq ? m.seq.reduce((a, n) => a + n.d, 0) : 0; let beats = Math.max(1, Math.ceil(tabLen));
        if (m.chs) {
          const reps = m.chs.length === 1 && !m.seq ? 2 : 1, bars = Array.from({ length: reps }, () => m.chs).flat(); beats = bars.length * 4; S.mix.guide = m.seq ? .4 : 1; if (m.band) S.mix.drums = S.mix.bass = m.seq ? .7 : .8;
          const song = { bars: bars.map(c => ({ ch: [{ c, b: 4 }] })), meter: 4, style: m.style || 'rock', shape: m.v };
          dep.bandEvents(song, { from: 0, to: beats, pat: m.pat || 'D-D-D-D-', capo: 0, shape: m.v, quiet: !!m.seq, onEighth: i => tell('beat', i),
            onSeg: i => { const c = bars[i]; tell('on', i % m.chs.length); tell('name', c); if (m.color) { const [, r, t, p] = m.b.split(':'); Board.show({ ...Board.scaleSpec(r, t, +p, c), play: 1 }); } else if (!m.b) Board.show({ ...Board.chordSpec(c, voicing(c, m.v)), play: 1 }); } }).forEach(e => ev.push(e));
        }
        if (m.seq) {
          let b = 0, up = false; const plan = m.plan;
          m.seq.forEach((n, i, all) => {
            const pv = all[i - 1]?.n[0], nx = plan.slice(i + 1).find(p => p.strings.length);
            if (n.n.length) { const u = m.alt ? up : b % 1 > .4; up = !up; ev.push({ b, play: (t, sp) => n.n.forEach(([s, f]) => S.pluck(T.midiAt(s, f), t, { vel: .8, dur: Math.max(.14, n.d * sp * .97), tech: n.t, from: pv ? T.midiAt(...pv) : null })), vis: () => { Board.light(n.n); Motion.note(plan[i], n.d * 60000 / bpm, nx, u, plan[i - 1]); tell('on', i); tell('note', n.n[0]); } }); }
            else ev.push({ b, vis: () => { Board.light(); if (!i) Motion.ready(nx); } });
            b += n.d;
          });
        }
        S.Player.start({ bpm, beats, swing: m.style === 'shuffle', events: ev, countIn: m.chs && m.pat ? 4 : 0, onStop: () => { Board.light(); Motion.calm(); tell('beat', -1); end(); } });
      }
      return { async go() {
        try { for (; at < ms.length; at++) { const m = ms[at]; set(m); await Promise.all([speak(m.say), wait(700)]); await loud(m); await wait(m.gap ?? 550); } finish(); }
        catch (e) { if (e !== STOP) throw e; }
      }, kill() { dead = true; S.Player.stop(); [...offs].forEach(f => f()); offs.clear(); Board.light(); } };
    }
    function finish() { run = null; me.on = false; at = 0; btn.textContent = 'Watch again'; host.firstElementChild.classList.add('over'); $$('.segs button', host).forEach(b => b.className = 'was'); if ($('.next', host)) { $('.next', host).className = 'btn next'; btn.className = 'btn alt play'; } }
    const label2 = () => { $('.vo', host).textContent = Board.prefs.voice ? 'Voice on' : 'Voice off'; $('.vo', host).setAttribute('aria-pressed', !!Board.prefs.voice); };
    me = { on: false, shots: ms,
      start(i = at) { me.stop(); at = i; dep.activate(me); me.on = true; host.firstElementChild.classList.remove('over'); btn.textContent = 'Pause'; run = Run(); run.go(); },
      stop() { if (run) { const r = run; run = null; r.kill(); } me.on = false; btn.textContent = 'Play'; },
      toggle() { me.on ? me.stop() : me.start(); } };
    btn.onclick = () => me.toggle(); if (done) $('.next', host).onclick = () => { me.stop(); done(); };
    $('.vo', host).onclick = () => { const was = me.on; me.stop(); dep.setVoice(!Board.prefs.voice); label2(); if (was) me.start(); };
    $$('.segs button', host).forEach(b => b.onclick = () => me.start(+b.dataset.i)); label2(); set(ms[0]); dep.activate(me, true);
    if (navigator.userActivation?.hasBeenActive && !Teach.hold) me.start(0);
    return me;
  }
  return { init(d) { dep = d; }, ruler: PIC.ruler, stage, build, compile, aloud, voicing, pace, get voice() { return voice; } };
})();
