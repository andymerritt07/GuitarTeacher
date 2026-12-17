// Every lesson step has a demonstration, and every demonstration is musically consistent with what the neck shows.
const T = global.Theory = require('../web/theory.js'), C = require('../web/content.js'), D = require('../web/demos.js'), assert = require('assert');
global.matchMedia = () => ({ matches: false }); global.Board = {}; const Motion = require('../web/motion.js');
const num = p => { const [s, f] = p.split('.').map(Number); return [6 - s, f]; }, notes = { moments: 0 };
const steps = C.stages.flatMap(s => s.lessons.flatMap(l => l.steps.map((_, i) => `${l.id}/${i}`)));
for (const id of steps) assert(D[id], 'no demonstration for ' + id); for (const id in D) assert(steps.includes(id), 'unused ' + id);
const onNeck = b => { const [k, a, t, p] = b.split(':'); if (k === 'scale') return +p ? T.positions(a, t)[p - 1].notes : T.allNotes(T.scaleTones(a, t)); if (k === 'string') return T.allNotes(T.scaleTones(a, t)).filter(n => n.s === +p); if (k === 'twelve') return Array.from({ length: 13 }, (_, f) => ({ s: +a, f })); if (k === 'fret') return T.allNotes(T.scaleTones('C', 'major')).filter(n => a.split(' ').includes(String(n.f))); if (k === 'natural') return T.allNotes(T.scaleTones('C', 'major')).filter(n => n.s === +a); if (k === 'all') return T.allNotes([{ deg: '1', name: a, pc: T.pcOf(a) }]); if (k === 'pick') return t.split(' ').map(num).map(([s, f]) => ({ s, f })); return null; };
for (const id in D) for (const m of D[id]) {
  notes.moments++; if (!Array.isArray(m)) { assert(T.voicings(m.make).length); continue; }
  const [say, a] = m; assert(say.length < 130, id + ' is too long to say: ' + say.length);
  for (const c of [a.ch, ...(a.mv || []), ...(a.chs || [])].filter(Boolean)) { assert(T.voicings(c).length, id + c); if (typeof a.v === 'string') assert(T.voicings(c).some(v => v.label === a.v), `${id} ${c} ${a.v}`); }
  const have = a.b && onNeck(a.b), ok = ([s, f]) => !have || have.some(n => n.s === s && n.f === f) || /^sweeten/.test(id) && s === 3 && f === 6;
  for (const p of (a.ring || '').split(' ').filter(Boolean)) assert(ok(num(p)), `${id} circles ${p}, which is not on the neck`);
  if (a.tab) { const seq = C.tab(a.tab); for (const n of seq) for (const p of n.n) assert(ok(p), `${id} plays ${6 - p[0]}.${p[1]}, which is not on the neck`);
    if (a.chs) assert(seq.reduce((x, n) => x + n.d, 0) <= a.chs.length * 4 + 1e-6, id + ' runs past its bars'); }
}
// Positions: one finger per note, never below the index finger, bends with the ring finger, and no wild stretches.
const all = [...C.songs.filter(s => s.mel).map(s => [s.id, s.mel]), ...C.licks.map(l => [l.id, l.seq]), ...Object.entries(D).flatMap(([id, ms]) => ms.filter(m => m[1]?.tab).map(m => [id, C.tab(m[1].tab)]))];
let moves = 0, count = 0;
for (const [id, seq] of all) { let pos = 0; Motion.plan(seq).forEach((p, i) => { const fr = seq[i].n.filter(x => x[1] > 0); assert.equal(Object.keys(p.used).length, fr.length, id); for (const k in p.used) { const d = p.used[k].f - (p.pos + +k - 1); assert(Math.abs(d) <= 1, `${id} note ${i}: finger ${k} on ${p.used[k].f}, hand at ${p.pos}`); if (p.t.includes('b')) assert(+k >= 3, id + ' bend'); } if (pos && p.pos !== pos) moves++; pos = p.pos; count++; }); }
const box = Motion.plan(C.tab('6.5:1 6.8:1 5.5:1 5.7:1 2.8:1')).map(p => +Object.keys(p.used)[0]); assert.deepEqual(box, [1, 4, 1, 3, 4]);
console.log('demos ok:', steps.length, 'steps,', notes.moments, 'moments;', count, 'notes fingered with', moves, 'hand moves');
