// The theory lessons say true things: quizzes, the circle, and the facts quoted in the fretboard tricks.
const T = global.Theory = require('../web/theory.js'), C = require('../web/content.js'), K = require('../web/circle.js'), assert = require('assert');
const name = (s, f) => T.allNotes(T.scaleTones('C', 'major'), f, f).find(n => n.s === s)?.name, row = f => [0, 1, 2, 3, 4, 5].map(s => name(s, f) || '-').join('');
assert.deepEqual([5, 10, 12].map(row), ['ADGCEA', 'DGCFAD', 'EADGBE']); for (let f = 1; f < 12; f++) if (![5, 10].includes(f)) assert(row(f).includes('-'), 'fret ' + f + ' is clean too');
assert.deepEqual([3, 5, 7].map(f => name(0, f) + name(1, f)), ['GC', 'AD', 'BE']);
for (let i = 0; i < 12; i++) { const r = K.MAJ[i], up = K.MAJ[(i + 1) % 12], pc = T.pcOf;
  assert.equal(T.mod(pc(up) - pc(r)), 7); assert.equal(T.mod(pc(r) - T.parseChord(K.MIN[i]).pc), 3); assert.equal(K.signs(r).length, i <= 6 ? i : 12 - i, r);
  const f = K.family(r), key = T.keyChords(r, 'major').filter(k => k.q !== 'dim').map(k => T.parseChord(k.name).pc + k.q).sort(); assert.deepEqual([r, f.four, f.five, ...f.minors].map(c => T.parseChord(c)).map(c => c.pc + c.q).sort(), key, r); }
assert.deepEqual(K.signs('A'), ['F#', 'C#', 'G#']); assert.deepEqual(K.signs('Eb'), ['Bb', 'Eb', 'Ab']);
const set = (r, t) => T.scaleTones(r, t).map(x => x.pc).sort().join(); assert.equal(set('A', 'minor'), set('C', 'major')); assert.equal(set('A', 'minPent'), set('C', 'majPent'));
const at = p => p.notes.map(n => n.s + '.' + n.f).join(); assert.equal(at(T.positions('A', 'minPent')[0]), at(T.positions('C', 'majPent')[4]));
let n = 0; for (const id in C.quizzes) for (const q of C.quizzes[id]) { n++; assert.equal(new Set(q.a).size, q.a.length); assert(q.a.length >= 3 && q.why, q.q); }
const used = C.stages.flatMap(s => s.lessons.flatMap(l => l.steps.map(p => p.x?.quiz))).filter(Boolean); assert.deepEqual([...new Set(used)].sort(), Object.keys(C.quizzes).sort());
console.log('lessons ok:', n, 'questions, 12 keys on the circle');
