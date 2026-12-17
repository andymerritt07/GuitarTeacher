(() => {
  const T = Theory, S = Sound, C = Content, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const main = $('#main');
  const plain = S.strum; S.strum = (fr, t, o = {}) => { plain(fr, t, o); if (S.mix[o.chan || 'guitar']) setTimeout(() => Motion.strum(fr.map(f => f === null ? null : f - Board.capo), o.up, o.chan === 'guide' && !Board.spec.v), Math.max(0, (t - S.ctx.currentTime) * 1000)); };

  // ---------- saved state ----------
  const native = window.webkit?.messageHandlers?.save;
  const blank = { done: {}, steps: {}, days: {}, mySongs: [], best: {}, seen: {}, pats: {}, today: {}, prefs: {}, last: null, started: false };
  let state; try { state = { ...blank, ...JSON.parse(window.__saved || localStorage.getItem('gt') || '{}') }; } catch { state = { ...blank }; }
  const save = () => { const j = JSON.stringify(state); if (native) native.postMessage(j); else localStorage.setItem('gt', j); };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  Object.assign(Board.prefs, { voice: true }, state.prefs);

  const db = mode => new Promise((ok, no) => { const r = indexedDB.open('gt', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onerror = () => no(r.error); r.onsuccess = () => ok(r.result.transaction('audio', mode).objectStore('audio')); });
  const ask = (mode, fn) => db(mode).then(st => new Promise((ok, no) => { const r = fn(st); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));

  // ---------- what is playing ----------
  let active = null, hearing = false, leave = [];
  const halt = () => { S.Player.stop(); if (active?.stop) active.stop(); };
  document.addEventListener('keydown', e => {
    if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
    if (!active) return; e.preventDefault(); active.toggle();
  });
  document.addEventListener('keyup', e => { if (e.code === 'Space' && e.target.tagName === 'BUTTON' && active) e.preventDefault(); });
  setInterval(() => { if (S.Player.on || hearing) { const k = dayKey(); state.days[k] = (state.days[k] || 0) + .25; save(); } }, 15000);

  const micError = e => e?.name === 'NotAllowedError' ? 'The microphone is switched off for this app. Turn it on in System Settings, under Privacy & Security, Microphone.' : 'No microphone found. Plug one in or check System Settings, under Sound.';
  function hear(cb, onErr) {
    const l = S.listen(cb); hearing = true; l.ready.catch(e => { hearing = false; onErr(micError(e)); });
    return () => { hearing = false; l.stop(); };
  }

  // ---------- songs ----------
  const segs = song => { const out = []; let at = 0; song.bars.forEach((b, bar) => b.ch.forEach(c => { out.push({ c: c.c, at, len: c.b, bar }); at += c.b; })); return out; };
  const beatsIn = song => song.bars.reduce((a, b) => a + b.ch.reduce((x, c) => x + c.b, 0), 0);
  const uniq = song => [...new Set(segs(song).map(s => s.c).filter(Boolean))];
  const findSong = id => C.songs.find(s => s.id === id) || state.mySongs.find(s => s.id === id);
  const shift = (name, n) => { if (!n || !name) return name; const c = T.parseChord(name); return T.rootName(T.mod(c.pc + n), /^m(?!aj)/.test(c.q) ? 'minor' : 'major') + c.q; };
  const SOLO = { major: 'majPent', minor: 'minPent', blues: 'blues', mixolydian: 'mixolydian', dorian: 'dorian' };
  function keyOf(song) {
    if (song.key) return { root: song.key[0], mode: song.key[1], scale: SOLO[song.key[1]] };
    return T.detectKey(segs(song).map(s => s.c).filter((c, i, a) => c && c !== a[i - 1])) || { root: 'A', mode: 'minor', scale: 'minPent' };
  }
  const keyText = k => `${k.root} ${k.scale === 'blues' ? 'blues' : k.mode}`;
  const effort = n => { const v = T.defaultVoicing(n); return v.label === 'Open' ? 1 : v.label === 'Small F' ? 2.5 : 4; };
  function capoFor(song) {                              // which capo fret turns this into easy shapes
    const cs = uniq(song), cost = n => cs.reduce((a, c) => a + effort(shift(c, -n)), 0) / cs.length;
    let best = 0; for (let n = 1; n <= 7; n++) if (cost(n) < cost(best) - .01) best = n;
    return cs.length && cost(best) < cost(0) - .6 ? best : 0;
  }
  const FING = ['', 'index', 'middle', 'ring', 'little'], STR = ['low E', 'A', 'D', 'G', 'B', 'high E'];
  function change(a, b) {
    const pos = v => { const o = {}; v.fingers.forEach((f, s) => { if (f) (o[f] ||= []).push([s, v.frets[s]]); }); return o; };
    const A = pos(T.defaultVoicing(a)), B = pos(T.defaultVoicing(b)); let cost = 0, tip = ''; const stay = [];
    for (const f in B) {
      if (!A[f]) { cost += 1.2; continue; }
      const [s0, f0] = A[f][0], [s1, f1] = B[f][0];
      if (s0 === s1 && f0 === f1 && A[f].length === B[f].length) stay.push(`${FING[f]} (${STR[s0]} string, fret ${f0})`);
      else if (s0 === s1) { cost += .6; tip ||= `Slide your ${FING[f]} finger along the ${STR[s0]} string from fret ${f0} to ${f1}. Do not lift it.`; }
      else if (f0 === f1) cost += .8; else cost += 1.2;
      if (B[f].length > 2 && Math.min(...B[f].map(p => p[1])) > 0) cost += 2.5;
    }
    if (stay.length) tip = `Leave ${stay.length > 1 ? 'these fingers' : 'this finger'} where ${stay.length > 1 ? 'they are' : 'it is'}: ${stay.join(' and ')}.`;
    return { a, b, cost, tip: tip || 'Every finger moves. Place the one on the thickest string first, then let the rest land together.' };
  }

  function bandEvents(song, { from, to, pat, capo, onSeg, onEighth, shape }) {
    const ev = [], M = song.meter, sg = segs(song), eighths = Math.round(M * 2), cyc = pat === 'arp' ? null : pat;
    const chordAt = b => sg.find(s => b >= s.at - 1e-6 && b < s.at + s.len - 1e-6);
    sg.forEach((s, i) => { if (s.at + s.len > from && s.at < to) ev.push({ b: Math.max(s.at, from), vis: () => onSeg(i) }); });
    for (let b = from; b < to; b++) {
      const k = b % M, s0 = chordAt(b);
      ev.push({ b, play: t => {
        if (song.style === 'waltz') { k === 0 ? S.kick(t) : S.hat(t, .12); }
        else if (song.style === 'folk') { if (k % 2 === 0) S.kick(t); S.hat(t, .06); }
        else { if (k % 2 === 0) S.kick(t); else S.snare(t); S.hat(t, .1); }
      } });
      if (!/waltz|folk/.test(song.style)) ev.push({ b: b + .5, play: t => { S.hat(t, .07); if (song.style === 'rock' && k === 2) S.kick(t); } });
      if (s0?.c && (k % 2 === 0 || Math.abs(s0.at - b) < .01)) { const c = T.parseChord(s0.c), m = 28 + T.mod(c.pc - 4); ev.push({ b, play: (t, sp) => S.pluck(m, t, { vel: .55, dur: sp * 1.7, chan: 'bass' }) }); }
    }
    for (let e = from * 2; e < to * 2; e++) {
      const b = e / 2, i = e % eighths, s = chordAt(b); let play, move = null;
      if (s?.c) {
        const v = Teach.voicing(shift(s.c, -capo), shape), fr = v.frets.map(f => f === null ? null : f + capo);
        if (!cyc) { const low = fr.findIndex(f => f !== null), st = [low, 3, 4, 5, 4, 3][i % 6]; if (fr[st] !== null) { play = (t, sp) => S.pluck(T.midiAt(st, fr[st]), t, { vel: .55, dur: sp * 1.6, chan: 'guide' }); move = () => Motion.ring(st, fr[st] - capo); } }
        else { const h = cyc[i % cyc.length]; if (h !== '-') play = (t, sp) => S.strum(fr, t, { up: h === 'U', dur: sp * .95, chan: 'guide' }); else move = () => Motion.swing(i % 2 === 1); }
      }
      ev.push({ b, play, vis: () => { onEighth(i); if (move && Board.spec.v) move(); } });
    }
    return ev;
  }

  const PATS = { 4: [['D-D-D-D-', 'Downs only'], ['D-D-D-DU', 'Downs with one up'], ['D-DUD-DU', 'Train rhythm'], ['D-DU-UDU', 'Down, down-up, up-down-up'], ['D-DUDUDU', 'Busy down-up'], ['DDDDDDDD', 'Driving downs']], 3: [['D-D-D-', 'Downs only'], ['D-D-DU', 'Waltz with one up'], ['D-DUDU', 'Busy waltz'], ['arp', 'Picked, one string at a time']] };

  // ---------- chord player: follows a song bar by bar on the neck ----------
  function jamPanel(host, song, opt = {}) {
    const key = keyOf(song), capo = opt.solo ? 0 : song.capo || 0, sg = segs(song), total = beatsIn(song);
    let me, from = 0, to = total, pat = state.pats[song.id] || song.pat || (song.meter === 3 ? 'D-D-D-' : 'D-D-D-D-'), pos = 1, scale = opt.scale || key.scale, speed = opt.speed || 100, ramp = false, timer = null, fix = false, shown = -1;
    if (pat !== 'arp' && pat.length !== song.meter * 2) pat = PATS[song.meter][0][0];
    const audio = opt.audio, nm = c => c ? shift(c, -capo) : c;
    const barsHtml = () => song.bars.map((b, i) => `<button class="bar ${b.sec ? 'sec' : ''}" data-bar="${i}" aria-label="Bar ${i + 1}">${b.sec ? `<i class="secname">${esc(b.sec)}</i>` : ''}${b.ch.map(c => `<span style="flex:${c.b}">${c.c ? P(nm(c.c)) : ''}</span>`).join('')}</button>`).join('');
    host.innerHTML = `<div class="panel">
      <div class="row wide"><button class="btn play">Play</button>
        <label>Speed <input type="range" class="spd" min="${audio ? 50 : 40}" max="${audio ? 100 : 130}" step="5" value="${speed}"><output></output></label>
        ${opt.ranges ? '<label><input type="checkbox" class="ramp">Get faster each time</label>' : ''}
        ${audio ? '' : `<label><input type="checkbox" class="m" data-m="guide" checked>${opt.solo ? 'Rhythm guitar' : 'Play my part with me'}</label><label><input type="checkbox" class="m" data-m="drums" checked>Drums</label><label><input type="checkbox" class="m" data-m="bass" checked>Bass</label>`}</div>
      ${opt.ranges ? `<div class="row rng">${opt.ranges.map((r, i) => `<button class="chip" data-r="${i}">${esc(r.name)}</button>`).join('')}</div>` : ''}
      ${opt.solo && !opt.keep ? `<div class="row"><label>Scale <select class="scl">${Object.entries(T.SCALES).map(([k, v]) => `<option value="${k}" ${k === scale ? 'selected' : ''}>${P(key.root)} ${v.name.toLowerCase()}</option>`).join('')}</select></label><span class="row poss"></span></div>` : ''}
            ${opt.patterns ? `<label>Strumming pattern <select class="pt">${PATS[song.meter].map(([p, n]) => `<option value="${p}" ${p === pat ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
      <div class="deck"><div class="nownext"><div class="cd nowc"></div><div class="cd nextc"></div></div><div class="bars ${song.bars.length > 16 ? 'long' : ''}">${barsHtml()}</div><div class="strum" aria-hidden="true"></div></div>
      ${opt.fix ? '<div class="row"><button class="btn alt fix" aria-pressed="false">Fix a chord</button><span class="soft fixmsg"></span></div>' : ''}</div>`;
    const q = s => $(s, host), btn = q('.play');
    const setSpd = v => { speed = v; q('.spd').value = v; q('output').textContent = audio ? `${v}%` : `${Math.round(song.bpm * v / 100)} bpm`; if (S.Player.on) S.Player.tempo(song.bpm * v / 100); if (audio) audio.playbackRate = v / 100; };
    const strumHtml = () => { const n = song.meter * 2; q('.strum').innerHTML = audio || opt.solo ? '' : Array.from({ length: n }, (_, i) => { const h = pat === 'arp' ? '•' : pat[i % pat.length]; return `<span><b>${{ D: '↓', U: '↑', '-': '&nbsp;' }[h] || h}</b><small>${i % 2 ? 'and' : i / 2 + 1}</small></span>`; }).join(''); };
    function board(c) {
      if (opt.keep) return;
      Board.capo = capo;
      if (opt.solo) Board.show(Board.scaleSpec(key.root, scale, pos, c)); else if (c) Board.show(Board.chordSpec(nm(c)));
    }
    function setSeg(i, force) {
      if (i === shown && !force) return; shown = i; const s = sg[i]; if (!s) return;
      const spans = $$('.bar span', host); spans.forEach((e, k) => e.classList.toggle('on', k === i));
      const barEl = $$('.bar', host)[s.bar], box = q('.bars'); if (box.classList.contains('long') && barEl) { const y = barEl.offsetTop - box.offsetTop; if (y < box.scrollTop + 10 || y > box.scrollTop + box.clientHeight - 70) box.scrollTop = y - 30; }
      else if (me?.on && barEl) barEl.scrollIntoView({ block: 'nearest' });
      let j = i + 1; while (j < sg.length && (sg[j].c === s.c || !sg[j].c)) j++; if (j >= sg.length || sg[j].at >= to) { j = sg.findIndex(x => x.at >= from && x.c && x.c !== s.c); }
      const nx = sg[j]?.c;
      q('.nowc').innerHTML = s.c ? `<b>${P(nm(s.c))}</b>${Board.diagram(nm(s.c), undefined, 132)}<small>now</small>` : '<b>…</b><small>wait for it</small>';
      q('.nextc').innerHTML = nx && nx !== s.c ? `<b>${P(nm(nx))}</b>${Board.diagram(nm(nx), undefined, 96)}<small>next</small>` : '';
      board(s.c);
    }
    const hit = i => $$('.strum span', host).forEach((e, k) => e.classList.toggle('hit', k === i));
    const segAt = b => Math.max(0, sg.findIndex(s => b >= s.at - 1e-6 && b < s.at + s.len - 1e-6));
    const A = song.audio;                                // recording: beat n of the chart is beats[n - pad]
    const timeOf = n => { const i = Math.max(0, n - A.pad); return i < A.beats.length ? (n < A.pad ? 0 : A.beats[i]) : audio.duration; };
    function startAudio(at) {
      audio.currentTime = timeOf(at); audio.playbackRate = speed / 100; audio.preservesPitch = true; hearing = true;
      audio.play().catch(() => { me.stop(); });
      timer = setInterval(() => {
        const t = audio.currentTime + .03; let i = A.beats.findIndex(b => b > t); i = (i < 0 ? A.beats.length : i) - 1;
        const n = Math.max(0, i) + A.pad;
        if (i >= 0) setSeg(segAt(n));
        if (n >= to || t >= timeOf(to) - .02 || audio.ended) { if (opt.ranges) { if (ramp) setSpd(Math.min(100, speed + 5)); audio.currentTime = timeOf(from); if (audio.paused) audio.play(); } else me.stop(); }
      }, 30);
    }
    me = {
      on: false,
      start(at = from) {
        if (active && active !== me) active.stop(); active = me; S.init(); me.on = true; btn.textContent = 'Stop'; host.firstElementChild.scrollIntoView({ block: 'nearest' });
        $$('.m', host).forEach(c => S.mix[c.dataset.m] = c.checked ? 1 : 0);
        if (audio) return startAudio(at);
        const ev = bandEvents(song, { from, to, pat, capo, onSeg: i => setSeg(i, true), onEighth: hit });
        const len = to - from; ev.forEach(e => e.b = (e.b - at + len) % len);
        if (opt.ranges) { let n = 0; ev.push({ b: (from - at + len) % len, vis: () => { if (ramp && n++) setSpd(Math.min(100, speed + 5)); } }); }
        S.Player.start({ bpm: song.bpm * speed / 100, beats: len, loop: true, swing: song.style === 'shuffle', countIn: song.meter, events: ev, onCount: n => { if (n === song.meter) setSeg(segAt(at), true); btn.textContent = `Stop (${n})`; if (n === 1) setTimeout(() => { if (me.on) btn.textContent = 'Stop'; }, 400); }, onStop: () => me.off() });
      },
      off() { me.on = false; btn.textContent = 'Play'; hit(-1); },
      stop() { if (audio) { clearInterval(timer); audio.pause(); hearing = false; } S.Player.stop(); me.off(); },
      toggle() { me.on ? me.stop() : me.start(); },
      range(a, b) { const was = me.on; me.stop(); from = a; to = b; $$('.bar', host).forEach((e, i) => { const s = sg.find(x => x.bar === i); e.classList.toggle('out', s.at < from - 1e-6 || s.at >= to - 1e-6); }); setSeg(segAt(from), true); if (was) me.start(); },
    };
    active = me;
    btn.onclick = () => me.toggle(); q('.spd').oninput = e => setSpd(+e.target.value);
    $$('.m', host).forEach(c => c.onchange = () => S.mix[c.dataset.m] = c.checked ? 1 : 0);
    if (q('.ramp')) q('.ramp').onchange = e => { ramp = e.target.checked; if (ramp) setSpd(60); };
    $$('.rng button', host).forEach(b => b.onclick = () => { $$('.rng button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); const r = opt.ranges[b.dataset.r]; me.range(r.from, r.to); });
    if (q('.pt')) q('.pt').onchange = e => { pat = state.pats[song.id] = e.target.value; save(); strumHtml(); if (me.on) { me.stop(); me.start(); } };
    const poss = () => { const el = q('.poss'); if (!el) return; const n = T.SCALES[scale].degs.length; if (pos > n) pos = 1; el.innerHTML = ['Whole neck', ...Array.from({ length: n }, (_, i) => i + 1)].map((l, i) => `<button class="chip" data-p="${i}" aria-pressed="${i === pos}" aria-label="${i ? 'Position ' + i : l}">${l}</button>`).join(''); $$('button', el).forEach(b => b.onclick = () => { pos = +b.dataset.p; poss(); setSeg(Math.max(0, shown), true); }); };
    if (q('.scl')) q('.scl').onchange = e => { scale = e.target.value; poss(); setSeg(Math.max(0, shown), true); };
    q('.bars').onclick = e => {
      const b = e.target.closest('.bar'); if (!b || e.target.tagName === 'INPUT') return; const i = +b.dataset.bar, s = sg.find(x => x.bar === i);
      if (fix) return edit(b, i);
      const sp = e.target.closest('span'), k = sp ? $$('.bar span', host).indexOf(sp) : sg.indexOf(s);
      if (me.on) { if (s.at < from || s.at >= to) return; if (audio) audio.currentTime = timeOf(s.at); else { me.stop(); me.start(s.at); } return; }
      setSeg(k, true); if (sg[k].c) S.strum(T.defaultVoicing(nm(sg[k].c)).frets.map(f => f === null ? null : f + capo), S.now());
    };
    if (q('.fix')) q('.fix').onclick = () => { fix = !fix; me.stop(); q('.fix').setAttribute('aria-pressed', fix); q('.fix').textContent = fix ? 'Done fixing' : 'Fix a chord'; q('.fixmsg').textContent = fix ? 'Click a bar and type its chord, or two chords with a space between.' : ''; };
    function edit(el, i) {
      const b = song.bars[i], n = b.ch.reduce((a, c) => a + c.b, 0); el.innerHTML = `<input type="text" aria-label="Chords in bar ${i + 1}" value="${esc(b.ch.map(c => nm(c.c) || '').join(' ').trim())}">`;
      const inp = $('input', el); inp.focus(); inp.select();
      let over = false;
      const commit = () => {
        if (over) return; over = true;
        const cs = inp.value.trim().split(/\s+/).filter(Boolean).map(c => T.parseChord(c));
        if (cs.some(c => !c)) { over = false; q('.fixmsg').textContent = `"${inp.value}" has a chord I do not know. Try names like G, Am, F#m or D7.`; q('.fixmsg').classList.add('err'); return; }
        const names = cs.slice(0, n).map(c => shift(c.name, capo));
        b.ch = names.length ? names.map((c, k) => ({ c, b: Math.floor(n / names.length) + (k < n % names.length ? 1 : 0) })) : [{ c: null, b: n }];
        save(); route(true);
      };
      inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') commit(); if (e.key === 'Escape') { over = true; route(true); } }; inp.onblur = commit;
    }
    strumHtml(); poss(); setSpd(speed);
    const first = sg.findIndex(s => s.c); setSeg(Math.max(0, first), true);
    if (opt.ranges) { const b = $('.rng button', host); b.click(); }
    return me;
  }

  // ---------- note player: tab, playback, and "Wait for me" ----------
  function seqPanel(host, { seq, bpm, meter = 4, song = null, swing = false, before = null }) {
    const tr = Board.tabRows(seq, meter, song ? segs(song).filter((s, i, a) => i === 0 || s.c !== a[i - 1].c || s.bar % 4 === 0 && s.at % meter === 0) : null), mono = seq.every(n => n.n.length < 2);
    let speed = 100, loopRow = -1, stopMic = null, loop = false;
    host.innerHTML = `<div class="panel"><div class="row wide"><button class="btn play">Play</button>${mono ? '<button class="btn alt wait">Wait for me</button>' : ''}
      <label>Speed <input type="range" class="spd" min="30" max="130" step="5" value="100"><output></output></label><label><input type="checkbox" class="lp">Repeat</label>
      ${song ? '<label><input type="checkbox" class="bk" checked>Band</label>' : ''}</div><div class="status" aria-live="polite"></div>
      <div class="tabs">${tr.rows.map((r, i) => `<div class="tabrow">${r.svg}${tr.rows.length > 1 ? `<button class="chip loop" data-l="${i}" aria-pressed="false">Just this line</button>` : ''}</div>`).join('')}</div></div>`;
    const q = s => $(s, host), btn = q('.play'), st = q('.status'), g = i => $(`.tn[data-i="${i}"]`, host);
    const base = before || { title: 'Melody', sub: 'White is now. The gold ring is next.', notes: [], open: [0, 1, 2, 3, 4, 5], reach: Math.max(0, ...seq.flatMap(n => n.n.map(p => p[1]))) }, plan = Motion.plan(seq);
    const rest = () => { Board.capo = 0; Board.show({ ...base, play: 1 }); Motion.ready(plan.find(p => p.strings.length)); };
    const setSpd = v => { speed = v; q('output').textContent = `${Math.round(bpm * v / 100)} bpm`; if (S.Player.on) S.Player.tempo(bpm * v / 100); };
    const nextOf = i => { for (let j = i + 1; j < seq.length; j++) if (seq[j].n.length) return j; return -1; };
    const mark = i => { $$('.tn.on', host).forEach(e => e.classList.remove('on')); const e = g(i); if (e) { e.classList.add('on'); const row = e.closest('.tabrow'), r = row.getBoundingClientRect(), m = main.getBoundingClientRect(); if (r.bottom > m.bottom || r.top < m.top) row.scrollIntoView({ block: 'center' }); } };
    const pluckNote = (i, t, sp) => { const n = seq[i], pv = seq[i - 1]?.n[0]; n.n.forEach(([s, f]) => S.pluck(T.midiAt(s, f), t, { vel: .7, dur: Math.max(.12, n.d * sp * .97), tech: n.t, from: pv ? T.midiAt(...pv) : null })); };
    const me = {
      on: false,
      start() {
        if (active && active !== me) active.stop(); me.quitMic(); active = me; me.on = true; btn.textContent = 'Stop'; rest(); st.textContent = ''; $$('.done', host).forEach(e => e.classList.remove('done'));
        const r = tr.rows[loopRow], from = r ? r.from : 0, to = r ? r.to : tr.total, ev = []; S.mix.guitar = 1;
        seq.forEach((n, i) => { const b = tr.at[i]; if (b < from - 1e-6 || b >= to - 1e-6 || !n.n.length) return; ev.push({ b: b - from, play: (t, sp) => pluckNote(i, t, sp), vis: () => { Board.light(n.n); mark(i); const j = nextOf(i); Motion.note(plan[i], n.d * 60000 / (bpm * speed / 100), plan[j], b % 1 > .4, plan[i - 1]); Board.want(j >= 0 ? seq[j].n : []); } }); });
        if (song && q('.bk').checked) { Object.assign(S.mix, { guide: .45, drums: 1, bass: 1 }); bandEvents(song, { from, to, pat: song.pat || 'D-D-D-D-', capo: 0, onSeg() { }, onEighth() { } }).forEach(e => ev.push({ b: e.b - from, play: e.play })); }
        S.Player.start({ bpm: bpm * speed / 100, beats: to - from, loop: loop || !!r, swing, countIn: meter, events: ev, onCount: n => { st.textContent = `Starting in ${n}`; if (n === 1) setTimeout(() => st.textContent = '', 500); }, onStop: () => { me.on = false; btn.textContent = 'Play'; Board.light(); Board.want(); Motion.calm(); mark(-1); st.textContent = ''; } });
      },
      wait() {
        if (active && active !== me) active.stop(); active = me; S.Player.stop(); rest();
        const r = tr.rows[loopRow], idx = seq.map((_, i) => i).filter(i => seq[i].n.length && (!r || tr.at[i] >= r.from - 1e-6 && tr.at[i] < r.to - 1e-6));
        let k = 0, good = 0, need = true, low = 1, lastPc = -1; $$('.done', host).forEach(e => e.classList.remove('done'));
        const target = () => { const n = seq[idx[k]]; Board.want(n.n, true); Board.light(); mark(idx[k]); Motion.ready(plan[idx[k]]); const [s, f] = n.n[0]; st.textContent = `Play ${T.pretty(Board.nameOf(s, f))}: ${STR[s]} string, ${f ? 'fret ' + f : 'open'}${n.t.includes('b') ? ', then bend it up two frets' : ''}`; };
        q('.wait').textContent = 'Stop listening'; target();
        stopMic = hear(p => {
          if (!stopMic) return; if (!p) { need = true; low = 1; good = 0; return; }
          const n = seq[idx[k]], m = T.midiAt(...n.n[0]) + (n.t.includes('b') ? 2 : 0), pc = T.mod(m);
          low = Math.min(low, p.rms); if (!need && pc === lastPc) { if (p.rms > low * 1.35) need = true; else return; }
          let d = T.mod(p.midi - m + 6) - 6; good = Math.abs(d) < .45 ? good + 1 : 0;
          if (good < 2) return;
          g(idx[k])?.classList.add('done'); lastPc = pc; need = false; low = p.rms; good = 0; k++;
          if (k >= idx.length) { me.quitMic(); st.textContent = 'You played all of it. Go again, or press Play and try it in time.'; } else target();
        }, msg => { me.quitMic(); st.textContent = msg; });
      },
      quitMic() { if (stopMic) { const f = stopMic; stopMic = null; f(); } if (q('.wait')) q('.wait').textContent = 'Wait for me'; Board.want(); mark(-1); st.textContent = ''; },
      stop() { S.Player.stop(); me.quitMic(); }, toggle() { S.Player.on || stopMic ? me.stop() : me.start(); },
    };
    active = me; btn.onclick = () => S.Player.on && me.on ? me.stop() : me.start();
    if (mono) q('.wait').onclick = () => stopMic ? me.quitMic() : me.wait();
    q('.spd').oninput = e => setSpd(+e.target.value); q('.lp').onchange = e => { loop = e.target.checked; if (me.on) me.start(); };
    if (q('.bk')) q('.bk').onchange = () => { if (me.on) me.start(); };
    $$('.loop', host).forEach(b => b.onclick = () => { const i = +b.dataset.l; loopRow = loopRow === i ? -1 : i; $$('.loop', host).forEach(x => x.setAttribute('aria-pressed', +x.dataset.l === loopRow)); if (me.on) me.start(); });
    q('.tabs').addEventListener('click', e => { const n = e.target.closest('.tn'); if (n && !me.on && !stopMic) { const i = +n.dataset.i; S.init(); pluckNote(i, S.now(), .6); mark(i); Board.light(seq[i].n); Motion.note(plan[i], 600, null, false, plan[i - 1]); const j = nextOf(i); Board.want(j >= 0 ? seq[j].n : []); } });
    setSpd(100); rest(); return me;
  }
  const scaleSeq = (root, type, pos) => { const n = T.positions(root, type)[pos - 1].notes; const all = [...n, ...n.slice(0, -1).reverse()]; const seq = all.map(x => ({ n: [[x.s, x.f]], d: .5, t: '' })); const left = 4 - (seq.length * .5) % 4; seq[seq.length - 1].d += left % 4; return seq; };

  // ---------- smaller exercises ----------
  function chordCards(host, names, shape) {
    const pick = n => shape && T.voicings(n).find(v => v.label === shape) || T.defaultVoicing(n);
    host.innerHTML = `<div class="cards">${names.map(n => `<button class="cd" data-c="${esc(n)}"><b>${P(n)}</b>${Board.diagram(n, pick(n), 104)}</button>`).join('')}</div><button class="btn alt demo"></button><div class="tv"></div>`;
    let cur; const go = (b, snd) => { halt(); $('.tv', host).innerHTML = ''; cur = b.dataset.c; $('.demo', host).textContent = `Show me what is inside ${T.pretty(cur)}`; $('.demo', host).hidden = false; $$('.cards button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); const v = pick(b.dataset.c); Board.show(Board.chordSpec(b.dataset.c, v)); if (snd) S.init(), S.strum(v.frets.map(f => f === null ? null : f + Board.capo), S.now()); };
    $$('.cards button', host).forEach(b => b.onclick = () => go(b, true)); go($('button', host), false);
    $('.demo', host).onclick = () => { $('.demo', host).hidden = true; Teach.stage($('.tv', host), [{ make: cur, v: pick(cur).label }]).start(0); $('.tv', host).scrollIntoView({ block: 'nearest' }); };
  }
  function changesPanel(host, a, b, pickable) {
    const all = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Am', 'Bm', 'Dm', 'Em', 'F#m', 'A7', 'B7', 'D7', 'E7', 'G7'].concat([a, b]).filter((x, i, l) => l.indexOf(x) === i);
    const opts = v => all.map(c => `<option value="${esc(c)}" ${c === v ? 'selected' : ''}>${T.pretty(c)}</option>`).join('');
    const key = [a, b].join('>'), info = change(a, b);
    host.innerHTML = `<div class="panel">${pickable ? `<div class="row"><label>From <select class="a">${opts(a)}</select></label><label>to <select class="b">${opts(b)}</select></label></div>` : ''}
      <div class="nownext"><div class="cd one"><b>${P(a)}</b>${Board.diagram(a, undefined, 120)}</div><div class="cd two2"><b>${P(b)}</b>${Board.diagram(b, undefined, 120)}</div></div>
      <p>${info.tip}</p><div class="row wide"><button class="btn play">Start one minute</button><button class="btn alt see">Show the move</button><span class="status"></span></div><p class="soft">Count every clean change. When the minute is up, enter your number.</p><div class="row res"></div><p class="best soft"></p></div><div class="tv"></div>`;
    const q = s => $(s, host), st = q('.status'); let timer, left = 0;
    const best = () => q('.best').textContent = state.best[key] ? `Your best: ${state.best[key]} changes in a minute.` : '';
    const me = { on: false, start() { if (active && active !== me) active.stop(); active = me; q('.tv').innerHTML = ''; S.init(); me.on = true; hearing = true; left = 60; q('.play').textContent = 'Stop'; st.textContent = '60 seconds'; S.click(S.now(), true); timer = setInterval(() => { left--; st.textContent = `${left} seconds`; if (left <= 0) { S.click(S.now(), true); S.click(S.now() + .2, true); me.stop(); q('.res').innerHTML = '<label>How many? <input type="text" inputmode="numeric" size="4" class="n"></label><button class="btn alt sv">Save my count</button>'; q('.n').focus(); q('.sv').onclick = () => { const n = parseInt(q('.n').value); if (!(n > 0 && n < 300)) { st.textContent = 'Type a number, like 24.'; return; } state.best[key] = Math.max(n, state.best[key] || 0); save(); q('.res').innerHTML = ''; st.textContent = n >= 60 ? 'Fast enough for nearly any song.' : n >= 30 ? 'Good enough for slow songs. Keep going.' : 'Go slower and cleaner. Speed follows.'; best(); }; } }, 1000); }, stop() { clearInterval(timer); hearing = false; me.on = false; q('.play').textContent = 'Start one minute'; if (left > 0) st.textContent = ''; }, toggle() { me.on ? me.stop() : me.start(); } };
    active = me; q('.play').onclick = me.toggle;
    q('.see').onclick = () => { me.stop(); Teach.stage(q('.tv'), [[`Here is ${a}.`, { ch: a, st: 1 }], [info.tip, { mv: [a, b], n: 1, ms: 1500 }], ['Again, slowly.', { mv: [a, b], n: 2 }], ['Now in time, four beats each.', { chs: [a, b], pat: 'D-D-D-D-', bpm: 66 }]]).start(0); q('.tv').scrollIntoView({ block: 'nearest' }); };
    if (pickable) { q('.a').onchange = e => { me.stop(); changesPanel(host, e.target.value, b, true); }; q('.b').onchange = e => { me.stop(); changesPanel(host, a, e.target.value, true); }; }
    Board.show(Board.chordSpec(a)); best();
  }
  function huntPanel(host, strings) {
    const NN = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; let want, s, score = 0, stopMic, lock = false;
    host.innerHTML = `<div class="panel"><div class="big ask"></div><div class="row wide"><button class="btn alt mic">Answer with my guitar</button><button class="btn alt hint">Show me</button><span class="status" aria-live="polite"></span></div><p class="soft">Click the fret on the neck below. The dots are hidden until you get it.</p></div>`;
    const q = x => $(x, host), st = q('.status');
    const ask = () => { lock = false; let n; do n = NN[Math.floor(Math.random() * 7)]; while (n === want); want = n; s = strings[Math.floor(Math.random() * strings.length)]; q('.ask').textContent = `Find ${want} on the ${STR[s]} string`; Board.show({ title: 'Note hunt', sub: `${score} found`, notes: [], open: strings }); };
    const spots = () => Array.from({ length: 13 }, (_, f) => f).filter(f => T.mod(T.midiAt(s, f)) === T.pcOf(want)).map(f => [s, f]);
    const win = () => { lock = true; score++; st.textContent = 'Yes.'; Board.show({ title: `${want} on the ${STR[s]} string`, sub: `${score} found`, notes: spots().map(([a, f]) => ({ s: a, f, name: want, deg: '1' })) }); setTimeout(() => { if (host.isConnected) { st.textContent = ''; ask(); } }, 1100); };
    Board.onPick = (a, f) => { if (lock) return; if (a === s && T.mod(T.midiAt(a, f)) === T.pcOf(want)) win(); else st.textContent = a !== s ? `That is the ${STR[a]} string.` : `That is ${T.pretty(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][T.mod(T.midiAt(a, f))])}.`; };
    leave.push(() => { Board.onPick = null; if (stopMic) stopMic(); });
    q('.hint').onclick = () => Board.want(spots());
    let ok = 0; const end = () => { stopMic(); stopMic = null; q('.mic').textContent = 'Answer with my guitar'; };
    q('.mic').onclick = () => { if (stopMic) return end(); q('.mic').textContent = 'Stop listening'; stopMic = hear(p => { if (!p || lock) { ok = 0; return; } const hit = spots().some(([a, f]) => Math.abs(p.midi - T.midiAt(a, f)) < .45); ok = hit ? ok + 1 : 0; if (ok > 2) { ok = 0; win(); } }, m => { end(); st.textContent = m; }); };
    ask();
  }
  function tunerPanel(host) {
    let stop, hold = null;
    host.innerHTML = `<div class="panel"><svg class="meter" viewBox="0 0 560 210" role="img" aria-label="Tuning needle"></svg><div class="status" aria-live="polite">Switch on the microphone and play one string.</div><div class="row"><button class="btn mic">Start listening</button><span class="soft">Or tune by ear:</span>${[0, 1, 2, 3, 4, 5].map(s => `<button class="chip" data-s="${s}" aria-label="Hear the ${STR[s]} string">${'EADGBe'[s]}</button>`).join('')}</div></div>`;
    const svg = $('.meter', host), st = $('.status', host), b = $('.mic', host);
    const draw = (name, c) => { const a = c === null ? 0 : Math.max(-50, Math.min(50, c)) * 1.2, good = c !== null && Math.abs(c) < 4; let o = ''; for (let i = -50; i <= 50; i += 10) { const r = (i * 1.2 - 90) * Math.PI / 180; o += `<line x1="${280 + 168 * Math.cos(r)}" y1="${200 + 168 * Math.sin(r)}" x2="${280 + (i ? 182 : 192) * Math.cos(r)}" y2="${200 + (i ? 182 : 192) * Math.sin(r)}" stroke="var(--ink)" stroke-width="${i ? 2 : 5}"/>`; } svg.innerHTML = `${o}<text x="30" y="110" font-size="17" fill="var(--soft)">too low</text><text x="470" y="110" font-size="17" fill="var(--soft)">too high</text><g transform="rotate(${a} 280 200)"><rect x="277" y="${name ? 48 : 60}" width="6" height="88" rx="3" fill="${good ? '#86e0aa' : 'var(--ink)'}"/></g><text x="280" y="196" text-anchor="middle" font-size="58" style="font-family:var(--display)" fill="${good ? '#86e0aa' : 'var(--ink)'}">${name || ''}</text>`; };
    draw('', null); Board.show({ title: 'Open strings', sub: 'Thickest at the bottom, as if you are looking down at your guitar', notes: T.OPEN.map((m, s) => ({ s, f: 0, name: 'EADGBE'[s], deg: '' })) });
    $$('.chip', host).forEach(c => c.onclick = () => { const s = +c.dataset.s; S.init(); S.pluck(T.OPEN[s], S.now(), { vel: .8, dur: 3 }); Board.flash([[s, 0]]); });
    const me = { stop() { if (stop) { stop(); stop = null; b.textContent = 'Start listening'; draw('', null); } }, toggle() { stop ? me.stop() : me.start(); }, start() { b.textContent = 'Stop listening'; st.textContent = 'Listening. Play one string.'; let sm = null, ls = -1; stop = hear(p => { if (!p) { if (hold && Date.now() - hold > 1500) { draw('', null); hold = null; } return; } let s = 0; T.OPEN.forEach((m, i) => { if (Math.abs(p.midi - m) < Math.abs(p.midi - T.OPEN[s])) s = i; }); const c = (p.midi - T.OPEN[s]) * 100; if (Math.abs(c) > 250) return; sm = ls === s && sm !== null ? sm * .7 + c * .3 : c; ls = s; hold = Date.now(); draw('EADGBe'[s], sm); Board.light([[s, 0]]); st.textContent = Math.abs(sm) < 4 ? `The ${STR[s]} string is in tune.` : sm < 0 ? `The ${STR[s]} string is ${Math.round(-sm)} cents low. Tighten it.` : `The ${STR[s]} string is ${Math.round(sm)} cents high. Loosen it, then come back up.`; }, m => { me.stop(); st.textContent = m; }); } };
    b.onclick = me.toggle; active = me;
  }
  function familyRow(host, root, mode, onPick) {
    const ks = T.keyChords(root, mode);
    host.innerHTML = `<div class="fam">${ks.map((k, i) => `<button data-i="${i}">${P(k.name.replace('dim', '°'))}<small>${P(k.roman)}</small></button>`).join('')}</div>`;
    $$('button', host).forEach(b => b.onclick = () => { $$('button', host).forEach(x => x.setAttribute('aria-pressed', x === b)); const k = ks[b.dataset.i]; S.init(); S.strum(T.defaultVoicing(k.name).frets, S.now()); Board.show(Board.chordSpec(k.name)); if (onPick) onPick(k); });
  }
  function cagedSpec(root, i) {
    const pc = T.pcOf(root), c = T.parseChord(root), defs = { C: [1, [null, 0, -1, -3, -2, -3]], A: [1, [null, 0, 2, 2, 2, 0]], G: [0, [0, -1, -3, -3, -3, 0]], E: [0, [0, 2, 2, 1, 0, 0]], D: [2, [null, null, 0, 2, 3, 2]] };
    const list = Object.entries(defs).map(([n, [s, o]]) => { let r = T.mod(pc - T.OPEN[s]); if (r + Math.min(...o.filter(x => x !== null)) < 0) r += 12; return { n, fr: o.map(x => x === null ? null : x + r), r }; }).filter(x => Math.max(...x.fr) <= 15).sort((a, b) => Math.min(...a.fr.filter(x => x !== null)) - Math.min(...b.fr.filter(x => x !== null)));
    const sh = list[i % list.length], all = T.allNotes(c.tones).map(n => ({ ...n, dim: !(sh.fr[n.s] === n.f) }));
    return { list, spec: { title: `${root} major, ${sh.n} shape`, sub: 'Bright dots are this shape. Faded dots are the same chord everywhere else.', notes: all }, fr: sh.fr };
  }
  function cagedPanel(host, root, idx = 0) {
    const { list } = cagedSpec(root, 0);
    host.innerHTML = `<div class="panel"><div class="row">${list.map((l, i) => `<button class="chip" data-i="${i}">${l.n} shape</button>`).join('')}</div><p class="soft">Left to right is up the neck. Each shape shares notes with the one beside it.</p></div>`;
    const go = (i, snd) => { const x = cagedSpec(root, i); Board.show(x.spec); $$('button', host).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (snd) { S.init(); S.strum(x.fr, S.now()); } };
    $$('button', host).forEach((b, i) => b.onclick = () => go(i, true)); go(idx, false);
  }
  function licksPanel(host, list, root = 'A') {
    const sh = (T.mod(T.pcOf(root) - 9 + 4) - 4);      // keep the box on the neck
    const move = l => l.seq.map(n => ({ ...n, n: n.n.map(([s, f]) => [s, f + sh]) }));
    host.innerHTML = `<div class="panel"><div class="row">${list.map((l, i) => `<button class="chip" data-i="${i}">${esc(l.title)}</button>`).join('')}</div><p class="why"></p><div class="pl"></div></div>`;
    const go = i => { halt(); $$('.chip', host).forEach((b, k) => { if (b.dataset.i) b.setAttribute('aria-pressed', k === i); }); $('.why', host).textContent = list[i].why; seqPanel($('.pl', host), { seq: move(list[i]), bpm: 80, before: { ...Board.scaleSpec(root, 'blues', 1) } }); };
    $$('.row > .chip', host).forEach((b, i) => b.onclick = () => go(i)); go(0);
  }
  function tradePanel(host, root = 'A') {
    const sh = T.mod(T.pcOf(root) - 9 + 4) - 4;
    host.innerHTML = `<div class="panel"><div class="big turn">Two bars me, two bars you</div><div class="row wide"><button class="btn play">Start trading</button><label>Speed <input type="range" class="spd" min="55" max="110" step="5" value="75"><output>75 bpm</output></label><label><input type="checkbox" class="sh" checked>Show my notes on the neck</label></div></div>`;
    const q = s => $(s, host), turn = q('.turn'), spec = () => Board.scaleSpec(root, 'blues', 1);
    const me = { on: false, start() {
      if (active && active !== me) active.stop(); active = me; me.on = true; q('.play').textContent = 'Stop'; Board.show(spec()); Object.assign(S.mix, { guitar: 1, guide: .5, drums: 1, bass: 1 });
      const song = { bars: Array.from({ length: 4 }, () => ({ ch: [{ c: root + '7', b: 4 }] })), meter: 4, style: 'shuffle' }, ev = []; let last = -1;
      for (let r = 0; r < 8; r++) {
        let k; do k = Math.floor(Math.random() * C.licks.length); while (k === last); last = k; let b = r * 16;
        bandEvents(song, { from: 0, to: 16, pat: 'D---D---', capo: 0, onSeg() { }, onEighth() { } }).forEach(e => e.play && ev.push({ b: e.b + r * 16, play: e.play }));
        ev.push({ b, vis: () => turn.textContent = 'Listen' }, { b: b + 8, vis: () => { turn.textContent = 'Your turn'; Board.light(); } });
        C.licks[k].seq.forEach((n, i, a) => { if (n.n.length) { const p = n.n.map(([s, f]) => [s, f + sh]), pv = a[i - 1]?.n[0]; ev.push({ b, play: (t, sp) => S.pluck(T.midiAt(...p[0]), t, { vel: .75, dur: n.d * sp * .97, tech: n.t, from: pv ? T.midiAt(...pv) + sh : null }), vis: () => { if (q('.sh').checked) Board.light(p); } }); } b += n.d; });
      }
      S.Player.start({ bpm: +q('.spd').value, beats: 128, loop: true, swing: true, countIn: 4, events: ev, onCount: n => turn.textContent = `${n}`, onStop: () => { me.on = false; q('.play').textContent = 'Start trading'; turn.textContent = 'Two bars me, two bars you'; Board.light(); } });
    }, stop() { S.Player.stop(); }, toggle() { me.on ? me.stop() : me.start(); } };
    q('.play').onclick = me.toggle; q('.spd').oninput = e => { q('output').textContent = e.target.value + ' bpm'; S.Player.tempo(+e.target.value); }; active = me; Board.show(spec());
  }

  // ---------- lessons ----------
  const lessons = C.stages.flatMap(s => s.lessons), findLesson = id => lessons.find(l => l.id === id), nextLesson = () => lessons.find(l => !state.done[l.id]);
  function boardFor(spec) {
    Board.capo = 0; const [k, a, b, c] = (spec || 'none').split(':'), open = [0, 1, 2, 3, 4, 5];
    const show = { twelve: () => ({ title: `All twelve notes on the ${STR[+a]} string`, sub: 'Faded notes are the sharps and flats', lab: 'name', notes: Array.from({ length: 13 }, (_, f) => ({ s: +a, f, name: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][T.mod(T.midiAt(+a, f))] })).map(n => ({ ...n, dim: n.name.length > 1 })) }),
      fret: () => ({ title: `Across fret ${a}`, sub: b || '', notes: T.allNotes(T.scaleTones('C', 'major')).filter(n => a.split(' ').includes(String(n.f))).map(n => ({ ...n, deg: '' })) }), none: () => ({ notes: [], open }), open: () => ({ title: 'Open strings', sub: 'E A D G B E, thickest to thinnest', notes: T.OPEN.map((m, s) => ({ s, f: 0, name: 'EADGBE'[s] })) }),
      tabnotes: () => ({ title: 'One finger per fret', sub: 'White is now. The gold ring is next.', notes: [], open }),
      chord: () => Board.chordSpec(a, T.voicings(a)[+(b || 0)] || T.defaultVoicing(a)), scale: () => Board.scaleSpec(a, b, +c),
      natural: () => ({ title: `Natural notes on the ${STR[+a]} string`, sub: 'E to F and B to C are one fret apart', notes: T.allNotes(T.scaleTones('C', 'major')).filter(n => n.s === +a).map(n => ({ ...n, deg: '' })) }),
      all: () => ({ title: `Every ${a} on the neck`, notes: T.allNotes([{ deg: '1', name: a, pc: T.pcOf(a) }]) }),
      string: () => ({ title: `${a} ${T.SCALES[b].name.toLowerCase()} on one string`, notes: T.allNotes(T.scaleTones(a, b)).filter(n => n.s === +c && n.f > 0) }),
      pick: () => { const tn = ['blues', 'major', 'minor'].flatMap(t => T.scaleTones(a, t)); return { title: c || 'Just these notes', sub: c ? '' : 'Nothing else allowed', notes: b.split(' ').map(x => { const [s, f] = x.split('.').map(Number), t = tn.find(t => t.pc === T.mod(T.midiAt(6 - s, f))); return { s: 6 - s, f, name: t?.name, deg: t?.deg }; }) }; },
      caged: () => cagedSpec(a, +b).spec }[k]();
    Board.show(show); return show;
  }
  function exercise(host, x, spec) {
    if (!x) return; const bs = boardFor(spec);
    if (x.tuner) return tunerPanel(host); if (x.chords) return chordCards(host, x.chords, x.shape); if (x.changes) return changesPanel(host, ...x.changes);
    if (x.seq) return seqPanel(host, { seq: x.seq, bpm: x.bpm, before: { ...bs, reach: Math.max(...x.seq.flatMap(n => n.n.map(p => p[1]))) } });
    if (x.scale && !x.jam) return seqPanel(host, { seq: scaleSeq(...x.scale), bpm: x.bpm, before: bs });
    if (x.jam) { jamPanel(host, { id: 'lesson', ...x.jam }, { solo: x.solo, keep: x.keep, scale: x.scale }); if (x.keep) Board.show(bs); return; }
    if (x.hunt) return huntPanel(host, x.hunt); if (x.licks) return licksPanel(host, x.licks.map(i => C.licks.find(l => l.id === i))); if (x.trade) return tradePanel(host);
    if (x.step) return Drills.steps(host); if (x.build) return Drills.build(host, x.build); if (x.flip) return Drills.flip(host, x.flip); if (x.ear) return Drills.ear(host, x.ear); if (x.quiz) return Drills.quiz(host, C.quizzes[x.quiz]); if (x.circle) return Drills.circle(host, x.circle);
    if (x.sweep) return Drills.sweep(host, n => state.best['find:' + n], (n, t) => { state.best['find:' + n] = t; save(); });
    if (x.caged) return cagedPanel(host, x.caged); if (x.family) { familyRow(host, ...x.family); return; }
    if (x.go) { host.innerHTML = `<button class="btn">${esc(x.go[1])}</button>`; $('button', host).onclick = () => location.hash = x.go[0]; }
  }
  function viewLesson(id, stepS, modeS) {
    const l = findLesson(id); if (!l) return go('learn'); const i = Math.min(l.steps.length - 1, +(stepS || 0)), p = l.steps[i], last = i === l.steps.length - 1, sid = `${id}/${i}`;
    const watch = modeS ? modeS === 'watch' : !state.seen[sid];
    main.innerHTML = `<div class="wrap"><div class="lesson"><div class="stack"><button class="back">All lessons</button><h1>${esc(l.title)}</h1>${l.steps.length > 1 ? `<div class="prog" role="img" aria-label="Step ${i + 1} of ${l.steps.length}">${l.steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      <div class="seg wt" role="group" aria-label="Watch or try"><button data-m="watch" aria-pressed="${watch}">Watch</button><button data-m="try" aria-pressed="${!watch}">Try it</button></div>
      ${watch ? '' : `<p class="say">${esc(p.t)}</p><div class="row"><button class="btn fwd">${last ? 'Finish lesson' : 'Next step'}</button>${i ? '<button class="btn alt prev">Back</button>' : ''}</div>`}${state.done[id] ? '' : '<button class="back know">I already know this</button>'}</div><div class="ex"></div></div></div>`;
    $('.back').onclick = () => go('learn'); if ($('.prev')) $('.prev').onclick = () => go(`lesson/${id}/${i - 1}`);
    $$('.wt button').forEach(b => b.onclick = () => go(`lesson/${sid}/${b.dataset.m}`));
    if ($('.fwd')) $('.fwd').onclick = () => { if (!last) return go(`lesson/${id}/${i + 1}`); state.done[id] = dayKey(); tickToday('lesson'); save(); const n = nextLesson(); go(n && lessons.indexOf(n) === lessons.indexOf(l) + 1 ? `lesson/${n.id}` : 'learn'); };
    if ($('.know')) $('.know').onclick = () => { state.done[id] = dayKey(); save(); go('learn'); };
    if (watch) Teach.stage($('.ex'), Demos[sid], { done: () => { state.seen[sid] = 1; save(); go(`lesson/${sid}/try`); } }); else { boardFor(p.b); exercise($('.ex'), p.x, p.b); }
  }
  const tickToday = k => { const d = dayKey(); if (state.today.d !== d) state.today = { d }; state.today[k] = !0; save(); };
  function viewLearn() {
    if (state.today.d !== dayKey()) state.today = { d: dayKey() };
    const n = nextLesson(), song = findSong(state.last) || C.songs[0];
    const plan = [['tune', 'Tune up', '2 min', 'tuner'], ['warm', 'Warm up your fingers', '3 min', 'lesson/fingers'], n && ['lesson', n.title, `${n.min} min`, `lesson/${n.id}`], ['song', `Work on ${song.title}`, '8 min', `song/${song.id}`], ['jam', 'Solo over a backing band', '5 min', 'solo']].filter(Boolean);
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return state.days[dayKey(d)] || 0; }), nd = days.filter(m => m >= 1).length, mins = Math.round(days.reduce((a, b) => a + b, 0));
    const quick = [['eight', 'Play G, C, D, Em, Am, E, A and Dm without looking them up'], ['changes', 'Change between open chords in time'], ['strum', 'Strum a steady down-up pattern'], ['barre', 'Hold an F barre chord cleanly'], ['power', 'Move power chords around the neck'], ['majmin', 'Explain what makes a chord major or minor'], ['names', 'Name any note on the two thickest strings'], ['box1', 'Play the minor pentatonic box'], ['numbers', 'Explain what a 1 4 5 progression is']];
    const big = n ? ['lesson/' + n.id, `Next lesson: ${n.title}`] : ['solo', 'Play a solo'], done = lessons.filter(l => state.done[l.id]).length;
    const metal = k => k < 5 ? 'repeating-linear-gradient(90deg, #f2cf8a 0 2px, #8a5a22 2px 4px)' : 'linear-gradient(#fff, #9aa0a5)';
    main.innerHTML = `<div class="wrap"><section class="hero"><div class="stack"><h1>${done ? 'Pick it back up' : 'Let’s get you playing'}</h1><p>${nd ? `You practiced on ${nd} of the last 7 days, ${mins} minutes in all. ${done} of ${lessons.length} lessons done.` : 'Twenty minutes is plenty. Even one thing from this list counts.'}</p><button class="btn huge" data-h="${big[0]}">${esc(big[1])}</button></div>
      <div class="panel"><h2>Today</h2><ul class="list">${plan.map(([k, t, m, h]) => `<li><button class="tick" role="checkbox" aria-checked="${!!state.today[k]}" aria-label="${esc(t)} done today" data-k="${k}">${state.today[k] ? '✓' : ''}</button><button class="go" data-h="${h}"><span>${esc(t)}</span><span>${m}</span></button></li>`).join('')}</ul></div></section>
      ${state.started ? '' : `<section class="start"><h2>What can you already do?</h2><p>Check what still works after all these years and the lessons start from there.</p><div class="opts">${quick.map(([k, t]) => `<label><input type="checkbox" value="${k}">${t}</label>`).join('')}</div><div><button class="btn set">Set my starting point</button></div></section>`}
      <section class="course" aria-label="All lessons">${C.stages.map((s, k) => `<div class="strg" style="--w:${8 - k * .65}px;--metal:${metal(k)}"><div><h3>${s.title}</h3><p>${s.why}</p></div><div class="nodes">${s.lessons.map(l => `<button class="node ${state.done[l.id] ? 'done' : l === n ? 'next' : ''}" data-h="lesson/${l.id}"><i aria-hidden="true">${state.done[l.id] ? '✓' : ''}</i><span>${esc(l.title)}</span></button>`).join('')}</div></div>`).join('')}</section></div>`;
    $$('[data-h]', main).forEach(b => b.onclick = () => go(b.dataset.h));
    $$('.tick', main).forEach(b => b.onclick = () => { state.today[b.dataset.k] = !state.today[b.dataset.k]; save(); const y = main.scrollTop; viewLearn(); main.scrollTop = y; });
    if ($('.set')) $('.set').onclick = () => { $$('.start input:checked').forEach(c => { state.done[c.value] = dayKey(); }); state.started = true; save(); viewLearn(); };
    Board.capo = 0; Board.show(Board.scaleSpec('A', 'minPent', 1));
  }

  // ---------- chords, scales, solo, keys ----------
  const roots = type => Array.from({ length: 12 }, (_, i) => T.rootName(T.mod(i + 9), type));
  const rootSel = (type, cur) => `<select class="root" aria-label="Root note">${roots(type).map(r => `<option ${T.pcOf(r) === T.pcOf(cur) ? 'selected' : ''} value="${r}">${T.pretty(r)}</option>`).join('')}</select>`;
  const ui = { chord: ['A', ''], scale: ['A', 'minPent', 1], keys: ['G', 'major'], prog: [], solo: 'jam', jam: 'j-blues' };
  function viewChords() {
    const [r, q] = ui.chord, name = r + q, vs = T.voicings(name), c = T.parseChord(name);
    main.innerHTML = `<div class="wrap"><div class="two"><div class="stack"><h1>${P(c.full)}</h1><div class="row">${rootSel('major', r)}<select class="q" aria-label="Chord type">${Object.entries(T.CHORDS).map(([k, v]) => `<option value="${k}" ${k === q ? 'selected' : ''}>${P(v.name)}</option>`).join('')}</select></div><p>${P(`Made of ${c.tones.map(t => `${t.name} (${t.deg})`).join(', ')}.`)}</p><p class="soft">Click a shape to hear it and see it on the neck.</p></div><div class="shapes"></div></div>
      <section class="two"><div class="stack"><h2>One-minute changes</h2><p class="soft">The fastest way to make old chords useful again.</p></div><div class="chg2"></div></section>
      ${q === '' ? '<section class="two"><div class="stack"><h2>Five places on the neck</h2><p class="soft">The same chord, shaped like each open chord in turn.</p></div><div class="cgd"></div></section>' : ''}</div>`;
    $('.root').onchange = e => { ui.chord[0] = e.target.value; viewChords(); }; $('.q').onchange = e => { ui.chord[1] = e.target.value; viewChords(); };
    if (q === '') cagedPanel($('.cgd'), r); changesPanel($('.chg2'), 'C', 'G', true);
    const sh = $('.shapes'); sh.innerHTML = `<div class="cards">${vs.map((v, i) => `<button class="cd" data-i="${i}">${Board.diagram(name, v, 120)}<small>${v.label}</small></button>`).join('')}</div>`;
    const pick = (i, snd) => { $$('button', sh).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); Board.show(Board.chordSpec(name, vs[i])); if (snd) { S.init(); S.strum(vs[i].frets, S.now()); } };
    $$('button', sh).forEach((b, i) => b.onclick = () => pick(i, true)); pick(0);
  }
  const WHAT = { major: 'lesson/ruler/0/watch', minor: 'lesson/minscale/0/watch', minPent: 'lesson/pentminor/0/watch', majPent: 'lesson/penta/0/watch', blues: 'lesson/blue/0/watch' };
  function viewScales() {
    halt(); const [r, t] = ui.scale, n = T.SCALES[t].degs.length; if (ui.scale[2] > n) ui.scale[2] = 1; const pos = ui.scale[2];
    main.innerHTML = `<div class="wrap"><div class="two"><div class="stack"><h1>${P(r)} ${T.SCALES[t].name.toLowerCase()}</h1><div class="row">${rootSel(t, r)}<select class="q" aria-label="Scale">${Object.entries(T.SCALES).map(([k, v]) => `<option value="${k}" ${k === t ? 'selected' : ''}>${v.name}</option>`).join('')}</select></div><p>${T.SCALES[t].feel}</p>${WHAT[t] ? `<button class="back what">What does ${T.SCALES[t].name.toLowerCase()} mean?</button>` : ''}<div class="row">${['Whole neck', ...Array.from({ length: n }, (_, i) => i + 1)].map((l, i) => `<button class="chip" data-p="${i}" aria-pressed="${i === pos}" aria-label="${i ? 'Position ' + i : l}">${l}</button>`).join('')}</div><p class="soft">Position 1 starts on the root. Learn 1 and 2 well before the others.</p></div><div class="pl"></div></div></div>`;
    if ($('.what')) $('.what').onclick = () => go(WHAT[t]);
    $('.root').onchange = e => { ui.scale[0] = e.target.value; viewScales(); }; $('.q').onchange = e => { ui.scale[1] = e.target.value; ui.scale[0] = T.rootName(T.pcOf(r), e.target.value); viewScales(); };
    $$('[data-p]', main).forEach(b => b.onclick = () => { ui.scale[2] = +b.dataset.p; viewScales(); });
    const spec = Board.scaleSpec(r, t, pos); if (pos) seqPanel($('.pl'), { seq: scaleSeq(r, t, pos), bpm: 72, before: spec }); else { active = null; Board.show(spec); $('.pl').innerHTML = '<p>This is every place the scale lives. Pick a position to practice one hand-sized piece of it.</p>'; }
  }
  function viewSolo() {
    halt(); const tabs = { jam: 'Solo over a band', licks: 'Phrases to steal', trade: 'Trade phrases' };
    const J = [...C.jams, ...(ui.custom ? [ui.custom] : [])], jam = J.find(j => j.id === ui.jam) || J[0];
    main.innerHTML = `<div class="wrap"><div class="steps">${Object.entries(tabs).map(([k, v]) => `<button data-t="${k}" ${k === ui.solo ? 'aria-current="true"' : ''}>${v}</button>`).join('')}</div><div class="two"><div class="stack l"></div><div class="r"></div></div></div>`;
    $$('.steps button').forEach(b => b.onclick = () => { ui.solo = b.dataset.t; viewSolo(); }); const l = $('.l'), r = $('.r');
    if (ui.solo === 'jam') {
      l.innerHTML = `<h1>${esc(jam.title)}</h1><div class="row">${J.map(j => `<button class="chip" data-j="${j.id}" aria-pressed="${j === jam}">${esc(j.title)}</button>`).join('')}</div><p>Colored dots belong to the chord you are hearing right now. Faded dots are safe to pass through. Land on a color when the chord changes.</p><h3>Try this</h3><p class="idea"></p><button class="back">Another idea</button>`;
      const ideas = ['Play only on the last two beats of each bar. Leave the rest empty.', 'Use one string for a whole round.', 'Say a sentence out loud, then play its rhythm on one note.', 'Play a phrase, then play it again and change only the last note.', 'End every phrase on red.', 'End every phrase on gold. Notice how it sounds less finished and more sung.', 'Three notes only. Make the rhythm do the work.', 'Start your phrase just before beat one, not on it.', 'Hold one long note with vibrato through a chord change.'];
      let k = Math.floor(Math.random() * ideas.length); const sh = () => $('.idea').textContent = ideas[k = (k + 1) % ideas.length]; sh(); $('.back').onclick = sh;
      $$('[data-j]').forEach(b => b.onclick = () => { ui.jam = b.dataset.j; viewSolo(); }); jamPanel(r, jam, { solo: 1 });
    } else {
      ui.lickRoot ||= 'A'; l.innerHTML = `<h1>${tabs[ui.solo]}</h1><label>Key ${rootSel('blues', ui.lickRoot)}</label><p>${ui.solo === 'licks' ? 'Learn one until you can play it without looking, then use it in a jam straight away. Phrases only become yours when you use them.' : 'I play two bars, you answer for two. Copy me first. Then keep my rhythm and change the notes. Then the other way round.'}</p>`;
      $('.root').onchange = e => { ui.lickRoot = e.target.value; viewSolo(); }; ui.solo === 'licks' ? licksPanel(r, C.licks, ui.lickRoot) : tradePanel(r, ui.lickRoot);
    }
  }
  function viewKeys() {
    halt(); active = null; const [r, m] = ui.keys, ks = T.keyChords(r, m), st = T.scaleTones(r, m), rel = m === 'major' ? `${st[5].name} minor` : `${st[2].name} major`, sc = m === 'major' ? 'majPent' : 'minPent';
    const pre = m === 'major' ? [['1 5 6 4', [0, 4, 5, 3], 'modern pop'], ['1 4 5 4', [0, 3, 4, 3], 'garage rock'], ['1 6 4 5', [0, 5, 3, 4], 'fifties ballads'], ['2 5 1 1', [1, 4, 0, 0], 'jazz']] : [['1 7 6 7', [0, 6, 5, 6], 'rock anthems'], ['1 6 3 7', [0, 5, 2, 6], 'minor pop'], ['1 4 1 5', [0, 3, 0, 4], 'minor blues']];
    main.innerHTML = `<div class="wrap"><div class="two"><div class="stack"><h1>The key of ${P(r)} ${m}</h1><div class="row">${rootSel(m, r)}<select class="q" aria-label="Major or minor"><option ${m === 'major' ? 'selected' : ''}>major</option><option ${m === 'minor' ? 'selected' : ''}>minor</option></select></div></div><div class="stack"><p>${P(`Seven notes: ${st.map(t => t.name).join(' ')}. Stack every other note and you get the seven chords below. Solo with ${r} ${T.SCALES[sc].name.toLowerCase()}. Its twin key, using the same notes, is ${rel}.`)}</p></div></div>
      <section class="stack"><h2>Where it sits on the circle of fifths</h2><div class="cof"></div></section>
      <section class="stack"><h2>Its chords</h2><div class="famrow full"></div><p class="soft">Click chords to hear them. Each click also adds to the progression below.</p></section>
      <section class="stack"><h2>Build a progression</h2><div class="row">${pre.map(([n, , w], i) => `<button class="chip" data-x="${i}">${n}, ${w}</button>`).join('')}<button class="chip clr">Clear</button></div><div class="pl full"></div><button class="btn alt solo">Solo over this</button></section>
      <section class="stack"><h2>Every note of the key</h2><div class="row"><button class="chip" data-s="${m}">All seven notes</button><button class="chip" data-s="${sc}">The five to solo with</button></div></section></div>`;
    const song = () => ({ id: 'built', title: `Your ${r} ${m} progression`, bars: ui.prog.map(c => ({ ch: [{ c, b: 4 }] })), bpm: 90, style: 'rock', pat: 'D-DU-UDU', key: [r, m], meter: 4 });
    const draw = () => { halt(); active = null; const has = ui.prog.length; $('.solo').disabled = !has; if (has) jamPanel($('.pl'), song()); else $('.pl').innerHTML = '<p>Nothing here yet. Click a few chords above, or start from a common pattern.</p>'; };
    $('.root').onchange = e => { ui.keys[0] = e.target.value; ui.prog = []; viewKeys(); }; $('.q').onchange = e => { ui.keys = [T.rootName(T.pcOf(r), e.target.value), e.target.value]; ui.prog = []; viewKeys(); };
    familyRow($('.famrow'), r, m, k => { if (ui.prog.length < 16) ui.prog.push(k.name); draw(); Board.show(Board.chordSpec(k.name)); });
    $$('[data-x]').forEach(b => b.onclick = () => { ui.prog = pre[b.dataset.x][1].map(i => ks[i].name); draw(); }); $('.clr').onclick = () => { ui.prog = []; draw(); };
    $('.solo').onclick = () => { ui.custom = song(); ui.jam = 'built'; ui.solo = 'jam'; go('solo'); }; $$('[data-s]').forEach(b => b.onclick = () => { Board.show(Board.scaleSpec(r, b.dataset.s, 0)); });
    Drills.circle($('.cof'), r + (m === 'minor' ? 'm' : ''), { onPick: p => { ui.keys = [p.name.replace('m', ''), p.minor ? 'minor' : 'major']; ui.prog = []; const y = main.scrollTop; viewKeys(); main.scrollTop = y; } });
    Board.capo = 0; draw(); if (!ui.prog.length) Board.show(Board.scaleSpec(r, m, 0));
  }

  // ---------- songs ----------
  const planOf = song => { const ch = uniq(song).length, p = []; if (ch) { p.push(['chords', 'Its chords']); if (ch > 1) p.push(['changes', 'Hard changes']); if (!song.audio) p.push(['rhythm', 'Rhythm']); if (song.bars.length > 4) p.push(['pieces', 'Piece by piece']); p.push(['whole', 'Whole song']); } if (song.mel) p.push(['melody', song.part === 'boogie' ? 'Shuffle riff' : ch ? 'Melody' : 'The tab']); if (song.part === 'arp') p.push(['picking', 'Picking']); if (ch) p.push(['solo', 'Solo over it']); return p; };
  function viewSongs() {
    const item = s => { const p = planOf(s), n = p.filter(([k]) => state.steps[`${s.id}/${k}`]).length; return `<button class="cover" data-h="song/${s.id}" aria-label="${esc(s.title)}">${Art.cover(s)}<small>${esc(s.by || (s.audio ? 'From your recording' : uniq(s).length ? 'From your chords' : 'From your tab'))}<br>${n ? `${n} of ${p.length} steps done` : s.level ? ['', 'Easy', 'Comfortable', 'A stretch', 'Hard'][s.level] : 'New'}</small></button>`; };
    main.innerHTML = `<div class="wrap"><section class="drop"><div class="stack"><h1>Give me a song and I’ll teach it to you</h1><p>Drop in a recording (MP3, M4A, WAV) and I will listen for the chords, the beat and the key. Or paste a chord sheet or a tab.</p></div><div class="stack"><button class="btn huge file">Choose a recording</button><button class="btn alt paste">Paste chords or tab</button><input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.flac,.aiff" hidden></div><div class="work" aria-live="polite"></div></section>
      ${state.mySongs.length ? `<section class="sect"><h2>Your songs</h2><div class="covers">${state.mySongs.map(item).join('')}</div></section>` : ''}
      <section class="sect"><div><h2>Songs to play in full</h2><p>Old tunes, with chords and melody or picking written out.</p></div><div class="covers">${C.songs.filter(s => !s.prog).map(item).join('')}</div></section>
      <section class="sect"><div><h2>Songs you have heard</h2><p>The main chord progression of each, simplified. For the full song, drop in your recording.</p></div><div class="covers">${C.songs.filter(s => s.prog).map(item).join('')}</div></section></div>`;
    $$('.cover').forEach(b => b.onclick = () => go(b.dataset.h)); const inp = $('input[type=file]'), drop = $('.drop');
    $('.file').onclick = () => inp.click(); inp.onchange = () => inp.files[0] && addAudio(inp.files[0]);
    drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) /\.(txt|tab|pro|cho)$/i.test(f.name) ? f.text().then(t => pasteForm(t, f.name.replace(/\.\w+$/, ''))) : addAudio(f); };
    $('.paste').onclick = () => pasteForm(); Board.capo = 0; Board.show({ title: 'Your fretboard', sub: 'Pick a song and it will follow along here', notes: [], open: [0, 1, 2, 3, 4, 5] });
  }
  function pasteForm(text = '', title = '') {
    $('.work').innerHTML = `<div class="stack"><label>Song name <input type="text" class="ti" size="30" value="${esc(title)}"></label><textarea class="tx full" aria-label="Chords or tab" placeholder="Verse&#10;G  D  Em  C&#10;&#10;or bars:  | G | D | Em  C | G |&#10;&#10;or six lines of tab starting with  e|---">${esc(text)}</textarea><div class="row"><label>Beats in a bar <select class="me"><option>4</option><option>3</option></select></label><button class="btn ok">Teach me this song</button></div><p class="err"></p></div>`;
    $('.ti').focus(); $('.ok').onclick = () => {
      const tx = $('.tx').value, meter = +$('.me').value, seq = C.readTab(tx), { bars, skipped } = C.readChords(tx, meter);
      if (!seq.length && !bars.length) { $('.err').textContent = tx.trim() ? 'I could not find chords or tab in that. Chords need names like G, Am or D7. Tab needs all six lines.' : 'Paste some chords or a tab first.'; return; }
      const s = { id: 'my' + Date.now(), title: $('.ti').value.trim() || 'Untitled song', meter: seq.length ? 4 : meter, bpm: 90, style: meter === 3 ? 'waltz' : 'rock', pat: meter === 3 ? 'D-D-D-' : 'D-DU-UDU', bars: seq.length ? [] : bars, skipped: seq.length ? [] : skipped };
      if (seq.length) s.mel = seq; state.mySongs.unshift(s); save(); go(`song/${s.id}`);
    };
  }
  function audioBars(song) {                           // group detected beats into bars
    const A = song.audio, M = song.meter; A.pad = T.mod(M - A.phase, M); const all = [...Array(A.pad).fill(null), ...A.names]; song.bars = [];
    for (let i = 0; i < all.length; i += M) { const ch = []; for (let k = i; k < Math.min(i + M, all.length); k++) { const p = ch[ch.length - 1]; if (p && p.c === all[k]) p.b++; else ch.push({ c: all[k], b: 1 }); } const n = ch.reduce((a, c) => a + c.b, 0); if (n < M) ch[ch.length - 1].b += M - n; song.bars.push({ ch }); }
  }
  async function addAudio(file) {
    const w = $('.work'); w.innerHTML = '<p class="status">Opening the recording</p><div class="bargraph"><i></i></div>';
    const here = location.hash, say = (t, p) => { if ($('.work .status')) { $('.work .status').textContent = t; $('.work .bargraph i').style.width = p * 100 + '%'; } };
    try {
      const data = await file.arrayBuffer(), ctx = S.init(); let buf;
      try { buf = await ctx.decodeAudioData(data.slice(0)); } catch { throw new Error('I cannot open that file. MP3, M4A, WAV and AIFF work. Files bought with copy protection do not.'); }
      if (buf.duration < 8) throw new Error('That recording is too short to find a beat. Try one longer than ten seconds.'); if (buf.duration > 900) throw new Error('That recording is over 15 minutes. Trim it to one song and try again.');
      const off = new OfflineAudioContext(1, Math.ceil(buf.duration * Analyze.SR), Analyze.SR), src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
      const mono = (await off.startRendering()).getChannelData(0), r = await Analyze.run(mono, (p, t) => say(t, p));
      if (!r.names.some(Boolean)) throw new Error('I could not hear any chords in that recording.');
      const s = { id: 'my' + Date.now(), title: file.name.replace(/\.\w+$/, '').replace(/^\d+[\s.-]+/, ''), meter: 4, bpm: Math.round(r.bpm), style: 'rock', pat: 'D-DU-UDU', audio: { beats: r.beats.map(b => +b.toFixed(3)), names: r.names, phase: r.phase, cents: r.cents } };
      audioBars(s); await ask('readwrite', st => st.put({ data, type: file.type || 'audio/mpeg' }, s.id)); state.mySongs.unshift(s); save(); if (location.hash === here) go(`song/${s.id}`);
    } catch (e) { if ($('.work')) $('.work').innerHTML = `<p class="err">${esc(e.message || 'Something went wrong reading that file.')}</p>`; }
  }
  const urls = {}; async function recording(song) { if (!urls[song.id]) { const r = await ask('readonly', st => st.get(song.id)); if (!r) throw new Error('missing'); urls[song.id] = URL.createObjectURL(new Blob([r.data], { type: r.type })); } const a = new Audio(urls[song.id]); await new Promise((ok, no) => { a.onloadedmetadata = ok; a.onerror = no; }); return a; }
  function pieces(song) {                              // named sections when there are any, otherwise groups of four bars
    const at = []; let b = 0; song.bars.forEach(x => { at.push(b); b += x.ch.reduce((a, c) => a + c.b, 0); }); at.push(b);
    const cuts = [0]; const named = song.bars.some(x => x.sec); for (let i = 1; i < song.bars.length; i++) if (song.bars[i].sec || i - cuts[cuts.length - 1] >= (named ? 8 : 4)) cuts.push(i);
    if (cuts.length > 1 && song.bars.length - cuts[cuts.length - 1] < 2) cuts.pop(); const out = [], seen = {};
    cuts.forEach((c, i) => { const e = cuts[i + 1] ?? song.bars.length, sig = JSON.stringify(song.bars.slice(c, e).map(x => x.ch)); if (seen[sig]) { seen[sig].n++; return; } out.push(seen[sig] = { bars: `bars ${c + 1} to ${e}`, sec: song.bars[c].sec, from: at[c], to: at[e], n: 1 }); });
    return out.map(p => ({ ...p, name: `${p.sec ? p.sec + ', ' : ''}${p.bars}`.replace(/^./, c => c.toUpperCase()) + (p.n > 1 ? `, comes ${p.n} times` : '') }));
  }
  async function viewSong(id, step) {
    const song = findSong(id); if (!song) return go('songs'); state.last = id; save(); const plan = planOf(song), mine = state.mySongs.includes(song), k = keyOf(song), tok = location.hash;
    if (!plan.some(p => p[0] === step)) step = (plan.find(([s]) => !state.steps[`${id}/${s}`]) || plan[0])[0];
    const i = plan.findIndex(p => p[0] === step), chs = uniq(song), capo = chs.length ? capoFor(song) : 0, sh = c => shift(c, -(song.capo || 0));
    const say = { chords: `${chs.length === 1 ? 'One chord' : chs.length + ' chords'}. Click each one, form it, and pick through the strings until every note rings.`, changes: 'These are the moves this song asks for, hardest first. Spend your time on the top one.', rhythm: 'Your hand keeps swinging down and up. The arrows show when it touches the strings. Loop it until you stop counting.', pieces: 'Learn one piece at a time, slowly. Check "Get faster each time" and it speeds up as you go round.', whole: song.audio ? 'Play along with the record. Slow it down as much as you need; the pitch stays the same.' : 'All of it, start to finish. If you miss a chord, keep your hand moving and catch the next one.', melody: song.part === 'boogie' ? 'Two strings at a time. Hold the root with your index and let your ring finger do the moving. Downstrokes.' : 'Press "Wait for me" and play it at your own pace. The neck shows each note and waits until it hears you.', picking: 'Thumb plays the lowest string of each chord, then index, middle and ring take the three thin strings.', solo: `${k.scale === "blues" ? `This is a blues in ${k.root}` : `This song sits in ${keyText(k)}`}. Use the ${k.root} ${T.SCALES[k.scale].name.toLowerCase()} scale. Colored dots belong to the chord you are hearing.` }[step];
    main.innerHTML = `<div class="wrap"><div class="songhead">${Art.cover(song, false)}<div><button class="back">All songs</button><h1>${esc(song.title)}</h1><span class="soft">${esc(song.by || '')}${chs.length ? `${song.by ? ', k' : 'K'}ey of ${P(keyText(k))}` : ''}</span></div><nav class="steps" aria-label="Steps for this song">${plan.map(([s, t]) => `<button data-s="${s}" ${s === step ? 'aria-current="step"' : ''}>${state.steps[`${id}/${s}`] ? '✓ ' : ''}${t}</button>`).join('')}</nav></div>
      <div class="lesson"><div class="stack"><p class="say">${P(say)}</p>${i === 0 && song.about ? `<p class="soft">${esc(song.about)}</p>` : ''}${song.skipped?.length && i === 0 ? `<p class="err">I skipped these because I do not know them as chords: ${esc(song.skipped.join(', '))}</p>` : ''}
        ${song.audio && i === 0 ? '<p>I worked these chords out by listening, so expect a few mistakes, mostly in busy or distorted parts. If one sounds wrong, change it under Whole song.</p>' : ''}
        ${song.audio && Math.abs(song.audio.cents) > 12 ? `<p class="soft">This record is tuned about ${Math.abs(song.audio.cents)} cents ${song.audio.cents < 0 ? 'low' : 'high'}. Nudge your strings to match.</p>` : ''}
        ${step !== 'solo' && chs.length && (capo || song.capo) ? `<div class="stack"><p>${song.capo ? `Capo on fret ${song.capo}. Shapes: ${P(chs.slice(0, 6).map(sh).join(', '))}.` : `Easier way: put a capo on fret ${capo} and these become ${P(chs.slice(0, 6).map(c => shift(c, -capo)).join(', '))}.`}</p><button class="btn alt cap">${song.capo ? 'Take the capo off' : `Use a capo on fret ${capo}`}</button></div>` : ''}
        <button class="btn nx">${i < plan.length - 1 ? `Got it. Next: ${plan[i + 1][1].toLowerCase()}` : 'Finish this song'}</button>${mine ? '<button class="back rm">Remove this song</button>' : ''}</div><div class="stack"><div class="ex full"></div><div class="more full"></div></div></div></div>`;
    $('.back').onclick = () => go('songs'); $$('.steps button').forEach(b => b.onclick = () => go(`song/${id}/${b.dataset.s}`));
    $('.nx').onclick = () => { state.steps[`${id}/${step}`] = dayKey(); tickToday('song'); save(); go(i < plan.length - 1 ? `song/${id}/${plan[i + 1][0]}` : 'songs'); };
    if ($('.cap')) $('.cap').onclick = () => { song.capo = song.capo ? 0 : capo; save(); route(true); };
    if ($('.rm')) $('.rm').onclick = e => { if (e.target.dataset.sure) { state.mySongs = state.mySongs.filter(s => s !== song); save(); if (song.audio) ask('readwrite', st => st.delete(id)).catch(() => { }); go('songs'); } else { e.target.dataset.sure = 1; e.target.textContent = 'Click again to remove it for good'; } };
    const ex = $('.ex'), more = $('.more'); Board.capo = step === 'solo' ? 0 : song.capo || 0; let audio = null;
    if (song.audio && ['pieces', 'whole', 'solo'].includes(step)) { try { audio = await recording(song); } catch { more.innerHTML = '<p class="err">The recording is missing, so the built-in band is playing instead. Add the file again to get it back.</p>'; } if (location.hash !== tok || !ex.isConnected) return; if (audio) leave.push(() => audio.pause()); }
    if (step === 'chords') chordCards(ex, chs.map(sh));
    if (step === 'changes') {
      const sg = segs(song).filter(s => s.c), m = {}; sg.forEach((s, j) => { const n = sg[(j + 1) % sg.length]; if (n.c !== s.c) { const key = [sh(s.c), sh(n.c)].sort().join('|'); m[key] ||= { ...change(sh(s.c), sh(n.c)), n: 0 }; m[key].n++; } });
      const list = Object.values(m).sort((a, b) => b.cost - a.cost).slice(0, 6); more.innerHTML = list.length > 1 ? `<h3>Pick a change</h3><div class="row" style="margin-top:10px">${list.map((c, j) => `<button class="chip" data-j="${j}">${P(c.a)} to ${P(c.b)}</button>`).join('')}</div>` : '';
      const pick = j => { halt(); $$('.chip', more).forEach((b, q) => b.setAttribute('aria-pressed', q === j)); changesPanel(ex, list[j].a, list[j].b); }; $$('.chip', more).forEach((b, j) => b.onclick = () => pick(j)); pick(0);
    }
    if (step === 'rhythm') jamPanel(ex, { ...song, bars: song.bars.filter(b => b.ch[0].c).slice(0, 4) }, { patterns: 1, speed: 70 });
    if (step === 'pieces') jamPanel(ex, song, { ranges: pieces(song), audio, speed: 70 });
    if (step === 'whole') { jamPanel(ex, song, { audio, fix: mine }); if (mine) tweak(more, song); }
    if (step === 'melody') seqPanel(ex, { seq: song.mel, bpm: song.bpm, meter: song.meter, song: song.bars.length ? song : null, swing: song.style === 'shuffle' });
    if (step === 'picking') { const sg = segs(song); const seq = song.bars.flatMap((b, j) => { const v = T.defaultVoicing(b.ch[0].c), low = v.frets.findIndex(f => f !== null); return [low, 3, 4, 5, 4, 3].map(s => ({ n: [[s, v.frets[s]]], d: .5, t: '' })); }); seqPanel(ex, { seq, bpm: song.bpm * .75, meter: 3, song: { ...song, pat: '------' } }); }
    if (step === 'solo') jamPanel(ex, song, { solo: 1, audio });
  }
  function tweak(host, song) {
    const A = song.audio;
    host.innerHTML = `<h3>Adjust this song</h3><div class="row wide" style="margin-top:10px"><label>Name <input type="text" class="nm" size="24" value="${esc(song.title)}"></label>${A ? '<button class="chip" data-a="half">Beats are too fast</button><button class="chip" data-a="dbl">Beats are too slow</button><button class="chip" data-a="ph">Move bar lines one beat</button>' : '<label>Tempo <input type="text" class="bp" size="4" inputmode="numeric" value="' + song.bpm + '"> bpm</label>'}</div>${A ? '<p class="soft" style="margin-top:8px">These three buttons rebuild the bars from the recording and undo chords you fixed by hand.</p>' : ''}`;
    $('.nm', host).onchange = e => { song.title = e.target.value.trim() || song.title; save(); route(true); };
    if ($('.bp', host)) $('.bp', host).onchange = e => { const n = parseInt(e.target.value); if (n >= 40 && n <= 240) { song.bpm = n; save(); } route(true); };
    $$('[data-a]', host).forEach(b => b.onclick = () => {
      if (b.dataset.a === 'ph') A.phase = (A.phase + 1) % song.meter;
      if (b.dataset.a === 'half') { A.names = A.names.filter((_, i) => i % 2 === 0); A.beats = A.beats.filter((_, i) => i % 2 === 0); song.bpm = Math.round(song.bpm / 2); A.phase = Analyze.downbeat(A.names, song.meter); }
      if (b.dataset.a === 'dbl') { A.names = A.names.flatMap(n => [n, n]); A.beats = A.beats.flatMap((t, i) => [t, +(t + ((A.beats[i + 1] ?? t + 60 / song.bpm) - t) / 2).toFixed(3)]); song.bpm *= 2; A.phase = Analyze.downbeat(A.names, song.meter); }
      audioBars(song); save(); route(true);
    });
  }

  // ---------- navigation ----------
  const NAV = [['learn', 'Learn'], ['songs', 'Songs'], ['chords', 'Chords'], ['scales', 'Scales'], ['solo', 'Solo'], ['keys', 'How it fits'], ['tuner', 'Tuner']];
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function route(keep) {
    halt(); active = null; leave.forEach(f => f()); leave = []; Motion.calm(true); Board.capo = 0; Board.onPick = null;
    const [v = 'learn', a, b, c] = decodeURIComponent(location.hash.slice(1) || 'learn').split('/'), y = main.scrollTop, cur = { lesson: 'learn', song: 'songs' }[v] || v;
    $('#nav').innerHTML = NAV.map(([k, t]) => `<button data-h="${k}" class="${k === 'tuner' ? 'right' : ''}" ${k === cur ? 'aria-current="page"' : ''}>${t}</button>`).join(''); $$('#nav button').forEach(x => x.onclick = () => go(x.dataset.h));
    ({ learn: viewLearn, lesson: () => viewLesson(a, b, c), songs: viewSongs, song: () => viewSong(a, b), chords: viewChords, scales: viewScales, solo: viewSolo, keys: viewKeys, tuner: () => { main.innerHTML = '<div class="wrap"><h1>Tuner</h1><div class="ex"></div></div>'; tunerPanel($('.ex')); } }[v] || viewLearn)();
    main.scrollTop = keep === true ? y : 0;
  }
  function dockTools() {
    $('#labels').innerHTML = [['name', 'Notes'], ['deg', 'Numbers'], ['finger', 'Fingers']].map(([k, t]) => `<button data-k="${k}" aria-pressed="${Board.prefs.label === k}">${t}</button>`).join('');
    $$('#labels button').forEach(b => b.onclick = () => { state.prefs.label = Board.prefs.label = b.dataset.k; save(); dockTools(); Board.draw(); });
    $('#lefty').textContent = Board.prefs.lefty ? 'Left-handed' : 'Right-handed'; $('#lefty').setAttribute('aria-label', `Neck is ${Board.prefs.lefty ? 'left' : 'right'}-handed. Click to flip.`);
    $('#lefty').onclick = () => { state.prefs.lefty = Board.prefs.lefty = !Board.prefs.lefty; save(); dockTools(); route(true); };
  }
  for (const e of ['dragover', 'drop']) document.addEventListener(e, x => x.preventDefault());
  window.addEventListener('hashchange', () => route());
  window.__gt = { state, addAudio, get active() { return active; } };
  Drills.init({ hear, boardFor, leave: f => leave.push(f), activate(m, quiet) { if (active && active !== m && !quiet) active.stop?.(); active = m; } });
  Teach.init({ bandEvents, boardFor, activate(m, quiet) { if (active && active !== m && !quiet) active.stop(); active = m; }, setVoice(on) { state.prefs.voice = Board.prefs.voice = on; save(); } });
  Board.init(); dockTools(); route();
})();
