// Renders fake "recordings" with guitar harmonics, bass, drums, melody and detuning, then checks what is heard.
const T = require('../web/theory.js'), A = require('../web/analyze.js');
const SR = A.SR;
function render(chords, bpm, { cents = 0, drums = true, lead = true } = {}) {
  const spb = 60 / bpm, total = chords.length * 4 * spb + 1, x = new Float32Array(Math.ceil(total * SR));
  const note = (m, t, len, v) => { const f = T.freq(m + cents / 100); for (let h = 1; h <= 8 && f * h < SR / 2; h++) { const ph = Math.random() * 6; for (let i = 0; i < len * SR; i++) { const k = Math.floor(t * SR) + i; if (k < x.length) x[k] += v / h * Math.exp(-i / SR * (1.5 + h * .6)) * Math.sin(ph + 2 * Math.PI * f * h * i / SR); } } };
  const hit = (t, v, d, lp) => { let y = 0; for (let i = 0; i < d * SR; i++) { y += lp * ((Math.random() * 2 - 1) - y); const k = Math.floor(t * SR) + i; if (k < x.length) x[k] += v * y * Math.exp(-i / SR * 25); } };
  chords.forEach((c, b) => { const p = T.parseChord(c), v = T.defaultVoicing(c), t = b * 4 * spb;
    for (const [bt, up] of [[0], [1], [1.5, 1], [2.5, 1], [3], [3.5, 1]]) v.frets.forEach((f, s) => f !== null && (!up || s > 2) && note(T.midiAt(s, f), t + bt * spb + s * .01, .9 * spb, .12));
    for (const bt of [0, 2]) note(28 + T.mod(p.pc - 4) + 0, t + bt * spb, 1.8 * spb, .3);
    if (lead) for (let i = 0; i < 4; i++) note(60 + T.mod(p.tones[Math.floor(Math.random() * 3)].pc) + (Math.random() < .25 ? 2 : 0), t + i * spb, spb * .9, .13);
    if (drums) for (let i = 0; i < 4; i++) { hit(t + i * spb, i % 2 ? .6 : .9, .15, i % 2 ? .9 : .1); hit(t + (i + .5) * spb, .2, .04, 1); } });
  return x;
}
const rep = (a, n) => Array.from({ length: n }, () => a).flat();
(async () => {
  let bad = 0;
  for (const [nm, ch, bpm, opt, key] of [
    ['pop in G', rep(['G', 'D', 'Em', 'C'], 6), 96, {}, 'G major'], ['minor, 30 cents flat', rep(['Am', 'C', 'D', 'F', 'Am', 'E', 'Am', 'E'], 3), 78, { cents: -30 }, 'A minor'],
    ['fast, no drums', rep(['C', 'G', 'Am', 'F'], 8), 140, { drums: false }, 'C major'], ['Eb ballad', rep(['Eb', 'Cm', 'Ab', 'Bb'], 5), 68, {}, 'Eb major'], ['blues', rep(['A7','A7','A7','A7','D7','D7','A7','A7','E7','D7','A7','E7'], 2), 110, {}, null]]) {
    const r = await A.run(render(ch, bpm, opt)), spb = 60 / bpm; let hit = 0, tot = 0;
    r.beats.forEach((t, i) => { const c = ch[Math.floor((t + .1) / spb / 4)]; if (!c || !r.names[i]) return; tot++; const a = T.parseChord(c), b = T.parseChord(r.names[i]); if (a.pc === b.pc && /^m/.test(a.q) === /^m/.test(b.q)) hit++; });
    const ratio = r.bpm / bpm, tempoOK = [0.5, 1, 2].some(k => Math.abs(ratio / k - 1) < .03), acc = hit / tot, k = `${r.key.root} ${r.key.mode}`;
    const good = acc > .85 && tempoOK && (!key || key === k); if (!good) bad++;
    console.log(`${good ? 'ok  ' : 'FAIL'} ${nm}: chords ${(acc * 100).toFixed(0)}%, tempo ${r.bpm.toFixed(1)} (real ${bpm}), key ${k}, tuning ${r.cents}`);
  }
  process.exit(bad ? 1 : 0);
})();
