const T = require('../web/theory.js'), C = require('../web/content.js'), assert = require('assert');
const sum = a => a.reduce((x, n) => x + n.d, 0), near = (a, b) => Math.abs(a - b) < 1e-6;
for (const s of [...C.songs, ...C.jams]) {
  for (const b of s.bars) { assert(near(b.ch.reduce((a, c) => a + c.b, 0), s.meter)); for (const c of b.ch) assert(!c.c || T.voicings(c.c).length, s.id + ' ' + c.c); }
  if (!s.mel) continue;
  assert(near(sum(s.mel), s.bars.length * s.meter), `${s.id}: melody ${sum(s.mel)} vs ${s.bars.length * s.meter}`);
  let b = 0, off = [];
  for (const n of s.mel) { assert(n.n.every(([st, f]) => f >= 0 && f <= 8), s.id + ' reach'); const bar = s.bars[Math.floor(b / s.meter + 1e-9)];
    if (near(b % s.meter, 0) && n.n.length === 1 && bar.ch[0].c) { const pc = T.mod(T.midiAt(...n.n[0])); if (!T.parseChord(bar.ch[0].c).tones.some(t => t.pc === pc)) off.push('bar ' + (b / s.meter + 1) + ' ' + bar.ch[0].c); } b += n.d; }
  console.log(s.id.padEnd(13), 'downbeats outside the chord:', off.join(', ') || 'none');
}
const am = [...T.scaleTones('A', 'blues').map(t => t.pc), 1];
for (const l of C.licks) { assert(near(sum(l.seq), 8), l.id + sum(l.seq)); for (const n of l.seq) for (const p of n.n) assert(am.includes(T.mod(T.midiAt(...p))), l.id + p); }
const ids = new Set(); for (const st of C.stages) for (const l of st.lessons) { assert(!ids.has(l.id)); ids.add(l.id); for (const p of l.steps) for (const c of p.x?.chords || []) assert(T.voicings(c).length); }
const r = C.readChords('[Verse 1]\nG     D       Em   C\nla la la the quick words A day\n[Chorus]\n| C | G D | % | Am / / F | x2\n[G]words [Cadd9]more\nAm G F x2');
const f = r.bars.map(b => b.ch.map(c => c.c + c.b).join(',') + (b.sec ? '<' + b.sec + '>' : '')).join(' ');
assert.equal(f, 'G4<Verse 1> D4 Em4 C4 C4<Chorus> G2,D2 G2,D2 Am3,F1 C4 G2,D2 G2,D2 Am3,F1 G4 Cadd94 Am4 G4 F4 Am4 G4 F4');
const t = C.readTab('Riff\ne|-----------------|----------------|\nB|-----------------|----------------|\nG|-----0---3-------|-5b---3~--------|\nD|-0h2-------5-12--|----------------|\nA|-----------------|----------------|\nE|-----------------|-------0--------|\n');
console.log(JSON.stringify(t)); assert.equal(t.length, 9); assert.deepEqual(t[5].n, [[2, 12]]); assert.equal(t[1].t, 'h'); assert.equal(t[6].t, 'b');
console.log('content ok:', C.songs.length, 'songs,', ids.size, 'lessons');
