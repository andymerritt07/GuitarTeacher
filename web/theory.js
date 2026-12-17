// Pure music theory: spelling, chords, scales, positions, keys. No DOM, no audio.
// Strings are indexed 0 = low E ... 5 = high E.
const Theory = (() => {
  const OPEN = [40, 45, 50, 55, 59, 64];
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const DEG = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 14 };
  const mod = (n, m = 12) => ((n % m) + m) % m;

  const pcOf = n => mod(NAT[n[0]] + [...n.slice(1)].reduce((a, c) => a + (c === '#' ? 1 : -1), 0));
  const semis = d => {
    const num = +d.replace(/[b#]/g, '');
    return DEG[num] + [...d].reduce((a, c) => a + (c === '#' ? 1 : c === 'b' ? -1 : 0), 0);
  };
  // Name the note that sits at a scale degree above a root, with the right letter.
  function spell(root, deg) {
    const num = +deg.replace(/[b#]/g, '');
    const letter = LETTERS[mod(LETTERS.indexOf(root[0]) + num - 1, 7)];
    let diff = mod(pcOf(root) + semis(deg) - NAT[letter]);
    if (diff > 6) diff -= 12;
    return letter + (diff >= 0 ? '#'.repeat(diff) : 'b'.repeat(-diff));
  }

  const SCALES = {
    minPent: { name: 'Minor pentatonic', degs: ['1', 'b3', '4', '5', 'b7'], feel: 'Blues and rock soloing. The first scale to own.' },
    majPent: { name: 'Major pentatonic', degs: ['1', '2', '3', '5', '6'], feel: 'Sweet and open. Country, soul, Southern rock.' },
    blues: { name: 'Blues', degs: ['1', 'b3', '4', 'b5', '5', 'b7'], feel: 'Minor pentatonic plus one sour note to pass through.' },
    major: { name: 'Major', degs: ['1', '2', '3', '4', '5', '6', '7'], feel: 'The measuring stick. Every key is built from it.' },
    minor: { name: 'Natural minor', degs: ['1', '2', 'b3', '4', '5', 'b6', 'b7'], feel: 'Dark and melodic. Minor pentatonic with two notes added.' },
    mixolydian: { name: 'Mixolydian', degs: ['1', '2', '3', '4', '5', '6', 'b7'], feel: 'Major with a flat 7. Fits dominant 7 chords.' },
    dorian: { name: 'Dorian', degs: ['1', '2', 'b3', '4', '5', '6', 'b7'], feel: 'Minor with a brighter 6. Funk and jam-band minor.' },
    harmMinor: { name: 'Harmonic minor', degs: ['1', '2', 'b3', '4', '5', 'b6', '7'], feel: 'Minor with a raised 7. Dramatic pull back home.' },
  };

  // mov: movable shapes as offsets from the root fret; on = string that holds the root.
  const CHORDS = {
    '': { name: 'major', degs: ['1', '3', '5'], mov: [['E shape', 0, [0, 2, 2, 1, 0, 0], '134211'], ['A shape', 1, [null, 0, 2, 2, 2, 0], '012341'], ['C shape', 1, [null, 0, -1, -3, -2, -3], '043121'], ['D shape', 2, [null, null, 0, 2, 3, 2], '001243']] },
    m: { name: 'minor', degs: ['1', 'b3', '5'], mov: [['E shape', 0, [0, 2, 2, 0, 0, 0], '134111'], ['A shape', 1, [null, 0, 2, 2, 1, 0], '013421'], ['D shape', 2, [null, null, 0, 2, 3, 1], '001342']] },
    7: { name: 'dominant 7', degs: ['1', '3', '5', 'b7'], mov: [['E shape', 0, [0, 2, 0, 1, 0, 0], '131211'], ['A shape', 1, [null, 0, 2, 0, 2, 0], '013141']] },
    m7: { name: 'minor 7', degs: ['1', 'b3', '5', 'b7'], mov: [['E shape', 0, [0, 2, 0, 0, 0, 0], '131111'], ['A shape', 1, [null, 0, 2, 0, 1, 0], '013121']] },
    maj7: { name: 'major 7', degs: ['1', '3', '5', '7'], mov: [['E shape', 0, [0, null, 1, 1, 0, null], '103420'], ['A shape', 1, [null, 0, 2, 1, 2, 0], '013241']] },
    5: { name: 'power chord', degs: ['1', '5'], mov: [['6th-string root', 0, [0, 2, 2, null, null, null], '134000'], ['5th-string root', 1, [null, 0, 2, 2, null, null], '013400']] },
    sus2: { name: 'suspended 2', degs: ['1', '2', '5'], mov: [['A shape', 1, [null, 0, 2, 2, 0, 0], '013411']] },
    sus4: { name: 'suspended 4', degs: ['1', '4', '5'], mov: [['E shape', 0, [0, 2, 2, 2, 0, 0], '123411'], ['A shape', 1, [null, 0, 2, 2, 3, 0], '012341']] },
    add9: { name: 'add 9', degs: ['1', '9', '3', '5'], mov: [['C shape', 1, [null, 0, -1, -3, 0, null], '032140']] },
    9: { name: 'dominant 9', degs: ['1', '3', '5', 'b7', '9'], mov: [['C shape', 1, [null, 0, -1, 0, 0, 0], '021333']] },
    6: { name: 'major 6', degs: ['1', '3', '5', '6'], mov: [['A shape', 1, [null, 0, 2, 2, 2, 2], '013333']] },
    dim: { name: 'diminished', degs: ['1', 'b3', 'b5'], mov: [['A shape', 1, [null, 0, 1, 2, 1, null], '012430']] },
    m7b5: { name: 'half-diminished', degs: ['1', 'b3', 'b5', 'b7'], mov: [['A shape', 1, [null, 0, 1, 0, 1, null], '013240'], ['E shape', 0, [0, null, 0, 0, -1, null], '203410']] },
    dim7: { name: 'diminished 7', degs: ['1', 'b3', 'b5', 'bb7'], mov: [['A shape', 1, [null, 0, 1, -1, 1, null], '023140']] },
    aug: { name: 'augmented', degs: ['1', '3', '#5'], mov: [['C shape', 1, [null, 0, -1, -2, -2, null], '032110']] },
  };
  const OPENS = {
    C: ['x32010', '032010'], A: ['x02220', '001230'], G: ['320003', '210003'], E: ['022100', '023100'], D: ['xx0232', '000132'],
    Am: ['x02210', '002310'], Em: ['022000', '023000'], Dm: ['xx0231', '000231'], F: ['xx3211', '003211'],
    A7: ['x02020', '002030'], B7: ['x21202', '021304'], C7: ['x32310', '032410'], D7: ['xx0212', '000213'], E7: ['020100', '020100'], G7: ['320001', '320001'],
    Cmaj7: ['x32000', '032000'], Fmaj7: ['xx3210', '003210'], Amaj7: ['x02120', '002130'], Dmaj7: ['xx0222', '000111'], Gmaj7: ['320002', '320001'], Emaj7: ['021100', '031200'],
    Am7: ['x02010', '002010'], Em7: ['020000', '020000'], Dm7: ['xx0211', '000211'],
    Asus2: ['x02200', '001200'], Asus4: ['x02230', '001240'], Dsus2: ['xx0230', '000130'], Dsus4: ['xx0233', '000134'], Esus4: ['022200', '023400'],
    Cadd9: ['x32030', '021030'], E5: ['022xxx', '013000'], A5: ['x022xx', '001300'], D5: ['xx023x', '000130'],
  };
  const ALIAS = { M: '', maj: '', min: 'm', '-': 'm', M7: 'maj7', min7: 'm7', '-7': 'm7', sus: 'sus4', '+': 'aug', o: 'dim', '°': 'dim', o7: 'dim7', '°7': 'dim7', 'ø': 'm7b5', 'ø7': 'm7b5', '2': 'add9' };

  function parseChord(txt) {
    const m = /^([A-G][b#]?)([^/]*)(\/[A-G][b#]?)?$/.exec(txt.trim().replace(/♭/g, 'b').replace(/♯/g, '#'));
    if (!m) return null;
    let q = m[2];
    if (q in ALIAS) q = ALIAS[q];
    if (!Object.hasOwn(CHORDS, q)) return null;
    const def = CHORDS[q], root = m[1];
    const tones = def.degs.map(d => ({ deg: d, name: spell(root, d), pc: mod(pcOf(root) + semis(d)) }));
    return { root, q, name: root + q, full: `${root} ${def.name}`, pc: pcOf(root), tones };
  }

  const cache = {};
  function voicings(name) {
    const c = parseChord(name);
    if (!c) return [];
    if (cache[c.name]) return cache[c.name];
    const out = [];
    const open = Object.keys(OPENS).find(k => { const p = parseChord(k); return p.pc === c.pc && p.q === c.q; });
    if (open) {
      const [f, g] = OPENS[open];
      out.push({ label: open === 'F' ? 'Small F' : 'Open', frets: [...f].map(x => x === 'x' ? null : +x), fingers: [...g].map(Number) });
    }
    for (const [label, str, offs, fing] of CHORDS[c.q].mov) {
      let r = mod(c.pc - OPEN[str]);
      const low = Math.min(...offs.filter(x => x !== null));
      if (r + low < 1) r += 12;                       // fret 0 would be the open chord again
      const frets = offs.map(o => o === null ? null : o + r);
      if (Math.max(...frets) > 15) continue;
      out.push({ label, frets, fingers: [...fing].map(Number), root: str });
    }
    const start = v => Math.min(...v.frets.filter(f => f > 0));
    const head = open ? out.splice(0, 1) : [];
    out.sort((a, b) => start(a) - start(b));
    return (cache[c.name] = [...head, ...out]);
  }
  // The shape a working guitarist reaches for first.
  const defaultVoicing = name => voicings(name)[0];

  // Choose the enharmonic root name that keeps a scale easy to read.
  function rootName(pc, type) {
    const opts = { 1: ['C#', 'Db'], 3: ['D#', 'Eb'], 6: ['F#', 'Gb'], 8: ['G#', 'Ab'], 10: ['A#', 'Bb'] }[pc];
    if (!opts) return ['C', , 'D', , 'E', 'F', , 'G', , 'A', , 'B'][pc];
    const cost = r => SCALES[type].degs.reduce((a, d) => { const n = spell(r, d).length - 1; return a + n + (n > 1 ? 5 : 0); }, 0);
    const [a, b] = opts.map(cost);
    return a <= b ? opts[0] : opts[1];
  }
  const scaleTones = (root, type) => SCALES[type].degs.map(d => ({ deg: d, name: spell(root, d), pc: mod(pcOf(root) + semis(d)) }));

  function allNotes(tones, lo = 0, hi = 15) {
    const out = [];
    for (let s = 0; s < 6; s++) for (let f = lo; f <= hi; f++) {
      const t = tones.find(t => t.pc === mod(OPEN[s] + f));
      if (t) out.push({ s, f, deg: t.deg, name: t.name });
    }
    return out;
  }

  // One hand position, walked upward from the low string without gaps.
  function walk(tones, base) {
    const out = [];
    let s = 0;
    for (let midi = OPEN[0] + base; ; midi++) {
      const t = tones.find(t => t.pc === mod(midi));
      if (!t) continue;
      while (s < 5 && midi - OPEN[s] > base + 3 && midi - OPEN[s + 1] >= 0) s++;
      const f = midi - OPEN[s];
      if (s === 5 && f > base + 3) break;
      out.push({ s, f, deg: t.deg, name: t.name });
    }
    return out;
  }
  // Position 1 starts on the root; the rest follow up the neck, wrapping down at the octave.
  function positions(root, type) {
    const tones = scaleTones(root, type);
    return tones.map(t => {
      const base = mod(t.pc - OPEN[0]);
      const notes = walk(tones, base);
      return { base, start: t, notes, lo: Math.min(...notes.map(n => n.f)), hi: Math.max(...notes.map(n => n.f)) };
    });
  }

  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function keyChords(root, mode) {                    // mode: 'major' | 'minor'
    const st = scaleTones(root, mode);
    return st.map((t, i) => {
      const iv = [2, 4].map(k => mod(st[(i + k) % 7].pc - t.pc));
      const q = iv[0] === 3 ? (iv[1] === 6 ? 'dim' : 'm') : '';
      let rn = ROMAN[i];
      if (q) rn = rn.toLowerCase();
      if (q === 'dim') rn += '°';
      if (t.deg.startsWith('b')) rn = 'b' + rn;
      return { name: t.name + q, roman: rn, degree: i + 1, q };
    });
  }

  function detectKey(names) {
    const cs = names.map(parseChord).filter(Boolean);
    if (!cs.length) return null;
    const first = cs[0], last = cs[cs.length - 1];
    if (cs.filter(c => c.q === '7' || c.q === '9').length >= cs.length * 0.8 && cs.length > 2)
      return { root: rootName(first.pc, 'blues'), mode: 'major', scale: 'blues' };
    const isMin = c => /^m(?!aj)/.test(c.q), isDim = c => /dim|m7b5/.test(c.q);
    let best = null;
    for (const mode of ['major', 'minor']) for (let pc = 0; pc < 12; pc++) {
      const ks = keyChords(rootName(pc, mode), mode).map(k => parseChord(k.name));
      let score = 0;
      for (const c of cs) {
        const k = ks.find(k => k.pc === c.pc);
        const fam = x => isDim(x) ? 'd' : isMin(x) ? 'm' : 'M';
        const neutral = ['5', 'sus2', 'sus4'].includes(c.q);
        if (k && (neutral || fam(k) === fam(c))) score += 1;
        else if (mode === 'minor' && c.pc === mod(pc + 7) && fam(c) === 'M') score += 0.9;
        else if (mode === 'major' && c.pc === mod(pc + 10) && fam(c) === 'M') score += 0.6;
        else if (k) score += 0.2;
      }
      const tonic = c => c.pc === pc && (isMin(c) === (mode === 'minor'));
      if (tonic(first)) score += 0.7;
      if (tonic(last)) score += 0.5;
      if (!best || score > best.score + 1e-9) best = { score, pc, mode };
    }
    return { root: rootName(best.pc, best.mode), mode: best.mode, scale: best.mode === 'minor' ? 'minPent' : 'majPent' };
  }

  const midiAt = (s, f) => OPEN[s] + f;
  const freq = m => 440 * 2 ** ((m - 69) / 12);
  const pretty = s => String(s).replace(/([A-G1-9])bb/g, '$1♭♭').replace(/([A-G])b/g, '$1♭').replace(/^bb(?=[1-9])/, '♭♭').replace(/^b(?=[1-9ivIV])/, '♭').replace(/m7b5/g, 'm7♭5').replace(/#/g, '♯');

  // Lay a melody (midi numbers) onto the lowest comfortable frets.
  function place(midi) {
    for (let s = 5; s >= 0; s--) if (midi >= OPEN[s]) return [s, midi - OPEN[s]];
    return null;
  }
  return { OPEN, SCALES, CHORDS, OPENS, mod, pcOf, semis, spell, parseChord, voicings, defaultVoicing, rootName, scaleTones, allNotes, positions, keyChords, detectKey, midiAt, freq, pretty, place };
})();
if (typeof module !== 'undefined') module.exports = Theory;
