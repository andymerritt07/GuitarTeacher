// Hands-on theory exercises: each one shows a question, takes an answer from the neck, the mouse or the guitar, and says why.
const Drills = (() => {
  const T = Theory, S = Sound, $ = (q, r) => r.querySelector(q), $$ = (q, r) => [...r.querySelectorAll(q)], STR = ['low E', 'A', 'D', 'G', 'B', 'high E'];
  const NM = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], at = (s, f) => NM[T.mod(T.midiAt(s, f))], pick = a => a[Math.floor(Math.random() * a.length)], frets = n => n === 1 ? '1 fret' : `${n} frets`;
  let dep = {};
  const later = (host, fn, ms) => setTimeout(() => host.firstElementChild?.isConnected && fn(), ms);

  // Answer by playing: the right pitch has to hold for a moment before it counts.
  function mic(btn, spots, win, say) {
    let stop = null, ok = 0; const idle = 'Answer with my guitar', end = () => { if (stop) stop(); stop = null; btn.textContent = idle; };
    btn.textContent = idle; dep.leave(end);
    btn.onclick = () => { if (stop) return end(); btn.textContent = 'Stop listening'; stop = dep.hear(p => { ok = p && spots().some(([s, f]) => Math.abs(p.midi - T.midiAt(s, f)) < .45) ? ok + 1 : 0; if (ok > 2) { ok = 0; win(); } }, m => { end(); say(m); }); };
  }
  // Notes one after another, lit on the neck. Space plays them again.
  function player(btn) {
    const me = { run: null, stop() { S.Player.stop(); }, toggle() { S.Player.on ? me.stop() : me.run?.(); },
      play(ps, { beat = .42, hide = false, end } = {}) { dep.activate(me); S.init(); S.mix.guitar = 1; S.Player.stop(); S.Player.start({ bpm: 60 / beat, beats: ps.length + 1, events: ps.map(([s, f], b) => ({ b, play: t => S.pluck(T.midiAt(s, f), t, { vel: .8, dur: beat * 1.6 }), vis: () => { if (!hide) Board.light([[s, f]]); } })), onStop: () => { if (!hide) Board.light(); end?.(); } }); } };
    if (btn) btn.onclick = () => me.toggle(); dep.activate(me, true); return me;
  }

  // Half step or whole step from here
  function steps(host) {
    let s, f, n, lock = false, score = 0;
    host.innerHTML = `<div class="panel"><div class="big ask"></div><div class="row wide"><button class="btn alt mic"></button><button class="btn alt hint">Show me</button><span class="status" aria-live="polite"></span></div><p class="soft">A half step is one fret. A whole step is two. Click the fret on the neck.</p></div>`;
    const st = $('.status', host), start = () => ({ s, f, name: at(s, f), deg: '1' }), spots = () => [[s, f + n]];
    const ask = () => { lock = false; s = pick([0, 1, 2]); f = 1 + Math.floor(Math.random() * 9); n = 1 + Math.floor(Math.random() * 2); st.textContent = ''; $('.ask', host).textContent = T.pretty(`Go up a ${n > 1 ? 'whole' : 'half'} step from ${at(s, f)}`); Board.show({ title: 'Steps', sub: `${score} right`, lab: 'name', notes: [start()] }); };
    const win = () => { if (lock) return; lock = true; score++; st.textContent = T.pretty(`Yes. ${at(s, f)} to ${at(s, f + n)} is ${frets(n)}.`); Board.show({ title: 'Steps', sub: `${score} right`, lab: 'name', notes: [start(), { s, f: f + n, name: at(s, f + n), deg: '5' }] }); later(host, ask, 1500); };
    Board.onPick = (a, b) => { if (lock) return; if (a !== s) st.textContent = `Stay on the ${STR[s]} string.`; else if (b === f + n) win(); else st.textContent = b > f ? `That is ${frets(b - f)} up. You want ${n}.` : b === f ? 'That is where you started.' : 'That is going down. Go up.'; };
    $('.hint', host).onclick = () => Board.want(spots()); mic($('.mic', host), () => lock ? [] : spots(), win, m => st.textContent = m); ask();
  }

  // Build a scale from its recipe, one fret at a time
  function build(host, [root, type, s]) {
    host.innerHTML = `<div class="panel"><div class="big ask"></div><div class="chain recipe"></div><div class="row wide"><button class="btn alt mic"></button><button class="btn alt hint">Show me</button><button class="btn alt again">Start on another note</button></div><p class="status" aria-live="polite"></p></div>`;
    const st = $('.status', host), semis = T.SCALES[type].degs.map(T.semis).concat(12), gaps = semis.slice(1).map((x, i) => x - semis[i]), word = type === 'minor' ? 'minor' : 'major'; let k, f0, names, r = root, play = player(null);
    const note = i => ({ s, f: f0 + semis[i], name: names[i % 7].name, deg: names[i % 7].deg }), spots = () => k < 7 ? [[s, f0 + semis[k + 1]]] : [];
    const draw = () => { $$('.recipe span', host).forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('did', i < k); }); Board.show({ title: T.pretty(`${r} ${word}`), sub: k < 7 ? `on the ${STR[s]} string` : names.map(n => n.name).join(' '), lab: 'name', reach: f0 + 12, notes: Array.from({ length: k + 1 }, (_, i) => note(i)) }); };
    const begin = () => { k = 0; f0 = T.mod(T.pcOf(r) - T.OPEN[s]) || 12; names = T.scaleTones(r, type); $('.ask', host).textContent = T.pretty(`Build ${r} ${word}`); $('.recipe', host).innerHTML = gaps.map(g => `<span>${g > 1 ? 'whole' : 'half'}</span>`).join(''); st.textContent = T.pretty(`You are on ${r}. Next is a ${gaps[0] > 1 ? 'whole step, 2 frets' : 'half step, 1 fret'}.`); draw(); };
    const win = () => { if (k >= 7) return; k++; draw(); if (k < 7) return st.textContent = T.pretty(`${note(k).name}. Now a ${gaps[k] > 1 ? 'whole step, 2 frets' : 'half step, 1 fret'}.`); const odd = names.filter(n => n.name.length > 1).map(n => n.name); st.textContent = T.pretty(`Home again. That is ${r} ${word}${odd.length ? `, and the steps gave it ${odd.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : ', with no sharps or flats'}.`); later(host, () => { play.run = () => play.play(semis.map(x => [s, f0 + x])); play.run(); }, 700); };
    Board.onPick = (a, b) => { if (k >= 7) return; const f = f0 + semis[k]; if (a !== s) st.textContent = `Stay on the ${STR[s]} string.`; else if (b === f + gaps[k]) win(); else st.textContent = b > f ? `That is ${frets(b - f)} up. You want ${gaps[k]}.` : 'Go up from the last note you found.'; };
    $('.hint', host).onclick = () => Board.want(spots()); $('.again', host).onclick = () => { S.Player.stop(); const o = r; do r = T.rootName(T.mod(T.OPEN[s] + 1 + Math.floor(Math.random() * 6)), type); while (r === o); begin(); };
    mic($('.mic', host), spots, win, m => st.textContent = m); begin();
  }

  // The same scale picture, switched back and forth: what changed and how it sounds. Each choice is [root, scale, neck].
  function flip(host, list) {
    host.innerHTML = `<div class="panel"><div class="row">${list.map((o, i) => `<button class="chip" data-i="${i}">${T.pretty(o[0])} ${T.SCALES[o[1]].name.toLowerCase()}</button>`).join('')}</div><div class="rul"></div><div class="row wide"><button class="btn play">Play it</button><span class="soft">Switch between them, and play each one.</span></div></div>`;
    const R = Teach.ruler, box = $('.rul', host), me = player($('.play', host)); box.innerHTML = R.make({ root: list[0][0] }); let cur = 0;
    const show = i => { S.Player.stop(); cur = i; const [root, type, b] = list[i]; if ($('.ruler', box).dataset.root !== root) box.innerHTML = R.make({ root }); $$('.chip', host).forEach((c, k) => c.setAttribute('aria-pressed', k === i)); const spec = dep.boardFor(b); Board.show({ ...spec, lab: 'deg' }); R.set(box, { root, type }); };
    me.run = () => { const [root] = list[cur], ns = [...Board.spec.notes].sort((a, b) => T.midiAt(a.s, a.f) - T.midiAt(b.s, b.f)), a = ns.findIndex(n => n.deg === '1'), m0 = T.midiAt(ns[a].s, ns[a].f), up = ns.filter(n => { const d = T.midiAt(n.s, n.f) - m0; return d >= 0 && d <= 12; }); me.play(up.map(n => [n.s, n.f])); };
    $$('.chip', host).forEach(c => c.onclick = () => { show(+c.dataset.i); me.run(); }); requestAnimationFrame(() => box.isConnected && show(0)); dep.boardFor(list[0][2]);
  }

  // Major or minor, by ear
  function ear(host, kind) {
    let root, minor, done = false, right = 0, all = 0; host.innerHTML = `<div class="panel"><div class="big ask">Major or minor?</div><div class="row wide"><button class="btn play">Play it</button><button class="btn alt ans" data-m="0">Major</button><button class="btn alt ans" data-m="1">Minor</button></div><p class="status" aria-live="polite"></p></div>`;
    const st = $('.status', host), ask = $('.ask', host), me = player(null), btn = $('.play', host), name = () => root + (minor ? 'm' : '');
    const sound = () => { if (kind === 'chord') { const fr = T.defaultVoicing(name()).frets; S.init(); S.mix.guitar = 1; dep.activate(me); let i = 0; fr.forEach((f, s) => { if (f !== null) S.pluck(T.midiAt(s, f), S.now() + .05 + .028 * i++, { vel: .65, dur: 2.2 }); }); } else { const f0 = T.mod(T.pcOf(root) - T.OPEN[1]) || 12, t = minor ? 3 : 4; me.play([0, 2, t, 5, 7, t, 2, 0].map(x => [1, f0 + x]), { hide: !done, beat: .36 }); } };
    const next = () => { done = false; const o = name(); do { root = pick(kind === 'chord' ? ['E', 'A', 'D', 'G', 'C', 'B'] : ['B', 'C', 'D', 'E']); minor = Math.random() < .5; } while (o === name()); st.textContent = 'Listen as many times as you like, then choose.'; btn.textContent = 'Play it'; ask.textContent = 'Major or minor?'; $$('.ans', host).forEach(b => b.disabled = false); Board.show({ title: 'Listen first', sub: all ? `${right} of ${all} right` : 'The neck stays dark until you answer', notes: [] }); };
    me.run = () => { if (done) { next(); later(host, sound, 150); } else sound(); }; me.toggle = () => me.run(); btn.onclick = me.run;
    $$('.ans', host).forEach(b => b.onclick = () => { if (done) return; done = true; all++; const ok = !!+b.dataset.m === minor, t = T.parseChord(name()).tones[1].name; if (ok) right++; ask.textContent = ok ? 'Yes' : 'Not this time'; st.textContent = T.pretty(`That was ${root} ${minor ? 'minor' : 'major'}. The third is ${t}, ${minor ? 3 : 4} frets above ${root}, which sounds ${minor ? 'darker' : 'brighter'}.`);
      $$('.ans', host).forEach(x => x.disabled = true); btn.textContent = 'Next one'; const f0 = T.mod(T.pcOf(root) - T.OPEN[1]) || 12; Board.show(kind === 'chord' ? { ...Board.chordSpec(name()), lab: 'deg', sub: `${right} of ${all} right` } : { title: T.pretty(`${root} ${minor ? 'minor' : 'major'}`), sub: `${right} of ${all} right`, lab: 'deg', reach: f0 + 7, notes: T.scaleTones(root, minor ? 'minor' : 'major').slice(0, 5).map(n => ({ s: 1, f: f0 + T.semis(n.deg), name: n.name, deg: n.deg })) }); });
    next(); btn.textContent = 'Play it';
  }

  // Questions with reasons. A wrong answer explains itself and comes back at the end.
  function quiz(host, list) {
    let left, missed, first, n;
    const start = () => { left = list.map((_, i) => i); missed = new Set(); first = 0; n = 0; ask(); };
    const ask = () => {
      if (!left.length) { host.innerHTML = `<div class="panel"><div class="big">${first === list.length ? 'All of them, first try' : `${first} of ${list.length} on the first try`}</div><p>${first === list.length ? 'You can explain this to someone else now.' : 'You got the others on the way back round. Come back tomorrow and see how many stick.'}</p><div class="row"><button class="btn alt again">Ask me again</button></div></div>`; $('.again', host).onclick = start; return; }
      const i = left[0], Q = list[i], order = Q.a.map((t, k) => [t, k]).sort(() => Math.random() - .5); dep.boardFor('none');
      host.innerHTML = `<div class="panel"><p class="soft">${left.length} to go</p><div class="big ask q">${esc(T.pretty(Q.q))}</div><div class="answers">${order.map(([t, k]) => `<button class="chip" data-k="${k}">${esc(T.pretty(t))}</button>`).join('')}</div><p class="status" aria-live="polite"></p><div class="row"><button class="btn nx" hidden>Next</button></div></div>`;
      $$('[data-k]', host).forEach(b => b.onclick = () => { const ok = b.dataset.k === '0'; $$('[data-k]', host).forEach(x => { x.disabled = true; x.classList.toggle('right', x.dataset.k === '0'); x.classList.toggle('wrong', x === b && !ok); }); left.shift(); if (ok) { if (!missed.has(i)) first++; } else { missed.add(i); left.push(i); } $('.status', host).textContent = T.pretty(`${ok ? 'Yes.' : 'Not quite.'} ${Q.why}`); if (Q.b) { const sp = dep.boardFor(Q.b); Board.show({ ...sp, lab: Q.lab }); } const nx = $('.nx', host); nx.hidden = false; nx.focus(); nx.onclick = ask; });
    };
    start();
  }

  // Every place one note lives, against the clock
  function sweep(host, best, saveBest) {
    const NN = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; let want = 'C', got, t0, id;
    host.innerHTML = `<div class="panel"><div class="big ask"></div><div class="row"><span>Note</span>${NN.map(n => `<button class="chip" data-n="${n}">${n}</button>`).join('')}</div><div class="row wide"><button class="btn alt hint">Show me one</button><span class="status" aria-live="polite"></span></div><p class="soft">One spot on each string, from the open string up to fret 11. The clock starts with your first click.</p></div>`;
    const st = $('.status', host), spots = () => T.OPEN.map((m, s) => [s, T.mod(T.pcOf(want) - m)]), secs = () => ((Date.now() - t0) / 1000).toFixed(1), over = () => got.length === 6;
    const draw = () => Board.show({ title: `${want} on every string`, sub: `${got.length} of 6`, lab: 'name', notes: got.map(([s, f]) => ({ s, f, name: want, deg: '1' })) });
    const begin = n => { want = n; got = []; t0 = 0; clearInterval(id); $$('[data-n]', host).forEach(b => b.setAttribute('aria-pressed', b.dataset.n === n)); $('.ask', host).textContent = `Find ${n} on all six strings`; st.textContent = best(n) ? `Your best is ${best(n)} seconds` : ''; draw(); };
    Board.onPick = (s, f) => { if (over()) return; if (!t0) { t0 = Date.now(); id = setInterval(() => { if (!host.firstElementChild?.isConnected) return clearInterval(id); st.textContent = `${secs()} seconds`; }, 200); } if (got.some(g => g[0] === s)) return; if (!spots().some(p => p[0] === s && p[1] === f % 12)) { $('.ask', host).textContent = T.pretty(`That is ${at(s, f)}. Find ${want}.`); return; } got.push([s, f]); draw(); $('.ask', host).textContent = over() ? 'All six' : `${6 - got.length} to go`; if (over()) { clearInterval(id); const t = +secs(), b = best(want); if (!b || t < b) saveBest(want, t); st.textContent = !b ? `${t} seconds. Pick another note.` : t < b ? `${t} seconds, a new best` : `${t} seconds. Your best is ${b}.`; } };
    $('.hint', host).onclick = () => { const p = spots().find(x => !got.some(g => g[0] === x[0])); if (p) Board.want([p]); }; dep.leave(() => clearInterval(id));
    $$('[data-n]', host).forEach(b => b.onclick = () => begin(b.dataset.n)); begin('C');
  }

  // The circle itself: click a key and see what it contains
  function circle(host, key = 'C', { scale = false, onPick } = {}) {
    host.innerHTML = `<div class="panel circ"><div class="cw"></div><div class="stack ci" aria-live="polite"></div></div>`;
    const show = (k, snd) => {
      const p = Circle.spot(k), home = Circle.MAJ[p.i], F = Circle.family(home), sg = Circle.signs(home), six = [home, F.four, F.five, ...F.minors], join = a => a.join(', ').replace(/, ([^,]*)$/, ' and $1');
      $('.cw', host).innerHTML = Circle.svg({ at: p.name, on: six, mid: p.name, sub: p.minor ? 'minor' : 'major', click: true });
      $('.ci', host).innerHTML = `<h3>${P(p.minor ? `${p.name.slice(0, -1)} minor, the twin of ${home} major` : `${home} major`)}</h3><p>${P(sg.length ? `Has ${Circle.count(home)}: ${join(sg)}.` : 'No sharps or flats.')}</p><p>${P(p.minor ? `Its 1, 4 and 5 are the three minor chords in the outlined block: ${p.name}, ${F.minors[0]} and ${F.minors[2]}.` : `Its 1, 4 and 5 are ${home}, ${F.four} and ${F.five}, side by side on the outside.`)}</p><p>${P(p.minor ? `The major chords that go with them are ${join([home, F.four, F.five])}.` : `The minor chords that go with them are right underneath: ${join([F.minors[1], F.minors[0], F.minors[2]])}.`)}</p>`;
      $$('.cz', host).forEach(e => { e.onclick = () => { show(e.dataset.c, true); $(`[data-c="${e.dataset.c}"]`, host).focus({ preventScroll: true }); }; e.onkeydown = x => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); x.stopPropagation(); e.onclick(); } }; });
      if (snd || !onPick) Board.show(scale ? Board.scaleSpec(p.name.replace('m', ''), p.minor ? 'minor' : 'major', 0) : Board.chordSpec(p.name)); if (snd) { S.init(); S.mix.guitar = 1; S.strum(T.defaultVoicing(p.name).frets, S.now()); onPick?.(p); }
    };
    show(key, false);
  }
  return { init(d) { dep = d; }, steps, build, flip, ear, quiz, sweep, circle };
})();
