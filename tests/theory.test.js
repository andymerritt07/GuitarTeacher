const T = require('../web/theory.js'), assert = require('assert');
let n = 0; const ok = (c, m) => { n++; assert(c, m); };
// every voicing: only chord tones, root in bass, third present when the chord has one
for (const pcName of ['C','C#','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B']) for (const q of Object.keys(T.CHORDS)) {
  const name = pcName + q, c = T.parseChord(name), vs = T.voicings(name);
  ok(vs.length, name + ' has no voicing');
  for (const v of vs) {
    const ms = v.frets.map((f, s) => f === null ? null : T.midiAt(s, f)).filter(x => x !== null);
    const pcs = new Set(ms.map(m => T.mod(m)));
    for (const p of pcs) ok(c.tones.some(t => t.pc === p), `${name} ${v.label} ${v.frets} stray ${p}`);
    ok(T.mod(Math.min(...ms)) === c.pc, `${name} ${v.label} bass`);
    const need = c.tones.filter(t => !/^5$/.test(t.deg));
    for (const t of need) ok(pcs.has(t.pc), `${name} ${v.label} missing ${t.deg}`);
    ok(Math.min(...v.frets.filter(f=>f!==null)) >= 0, 'neg');
    v.frets.forEach((f, s) => ok((f > 0) === (v.fingers[s] > 0), `${name} ${v.label} finger/fret mismatch string ${s}: ${v.frets} / ${v.fingers}`));
    for (let a=0;a<6;a++) for (let b=0;b<6;b++) if (v.frets[a]>0&&v.frets[b]>0&&v.fingers[a]<v.fingers[b]) ok(v.frets[a]<=v.frets[b], `${name} ${v.label} crossed fingers ${v.frets}/${v.fingers}`);
  }
}
for (const k of Object.keys(T.OPENS)) ok(T.parseChord(k), k);
const sp = (r, s) => T.scaleTones(r, s).map(t => t.name).join(' ');
ok(sp('G','major')==='G A B C D E F#'); ok(sp('F','major')==='F G A Bb C D E'); ok(sp('A','minPent')==='A C D E G'); ok(sp('A','blues')==='A C D Eb E G'); ok(sp('E','harmMinor')==='E F# G A B C D#');
ok(T.rootName(10,'major')==='Bb'); ok(T.rootName(6,'minor')==='F#'); ok(T.rootName(3,'major')==='Eb'); ok(T.rootName(1,'minor')==='C#');
const box = T.positions('A','minPent')[0];
ok(box.notes.map(x=>`${x.s}:${x.f}`).join(' ')==='0:5 0:8 1:5 1:7 2:5 2:7 3:5 3:7 4:5 4:8 5:5 5:8', JSON.stringify(box.notes));
for (let pc=0;pc<12;pc++) for (const s of Object.keys(T.SCALES)) { const r=T.rootName(pc,s), tones=T.scaleTones(r,s);
  for (const p of T.positions(r,s)) { ok(p.lo>=0&&p.hi<=15, `${r} ${s} ${p.lo}-${p.hi}`); ok(p.hi-p.lo<=5, `${r} ${s} span ${p.lo}-${p.hi}`);
    for (let i=1;i<p.notes.length;i++){ const a=p.notes[i-1],b=p.notes[i]; ok(T.midiAt(b.s,b.f)>T.midiAt(a.s,a.f)); const ia=tones.findIndex(t=>t.deg===a.deg); ok(tones[(ia+1)%tones.length].deg===b.deg,'gap'); } } }
ok(T.keyChords('G','major').map(c=>c.name).join(' ')==='G Am Bm C D Em F#dim'); ok(T.keyChords('A','minor').map(c=>c.roman).join(' ')==='i ii° bIII iv v bVI bVII');
const k = s => { const r=T.detectKey(s.split(' ')); return r.root+' '+r.mode+' '+r.scale; };
ok(k('G D Em C')==='G major majPent', k('G D Em C')); ok(k('Am C D F Am C E E Am')==='A minor minPent'); ok(k('A7 D7 A7 E7')==='A major blues'); ok(k('C G Am F')==='C major majPent'); ok(k('Am G F E7')==='A minor minPent',k('Am G F E7'));
ok(T.pretty('Bbm7b5')==='B♭m7♭5'); ok(T.pretty('bVII')==='♭VII'); ok(T.pretty('bb7')==='♭♭7'); ok(T.pretty('F#')==='F♯');
console.log(n + ' theory checks passed');
