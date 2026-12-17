// Songs, licks, lessons, and the readers for pasted chord sheets and tabs.
const Content = (() => {
  const T = typeof Theory !== 'undefined' ? Theory : require('./theory.js');
  const num = s => { const [a, b] = s.split('/'); return b ? a / b : +a; };

  // "3.7:1b 2.5:.5 -:1 5.0+4.2:.5" → string.fret:beats+technique (string 6 = low E, as in tab)
  const tab = str => str.replace(/\|/g, ' ').trim().split(/\s+/).map(tok => {
    const [, p, d, tech] = /^([^:]+):([\d./]*\d|\.\d+)([bhp~\/]*)$/.exec(tok);
    return { n: p === '-' ? [] : p.split('+').map(x => { const [s, f] = x.split('.'); return [6 - s, +f]; }), d: num(d), t: tech };
  });
  // "C4:1.5 r:1" at concert pitch, laid onto the neck
  const tune = (str, tr = 0) => str.replace(/\|/g, ' ').trim().split(/\s+/).map(tok => {
    const [p, d] = tok.split(':'), m = /^([A-G][b#]?)(\d)$/.exec(p);
    return { n: m ? [T.place(T.pcOf(m[1]) + 12 * (+m[2] + 1) + tr)] : [], d: +d, t: '' };
  });
  // "G | C D | - |" → bars
  const bars = (str, meter = 4) => str.trim().split('|').map(b => {
    const cs = b.trim().split(/\s+/); return { ch: cs.map(c => ({ c: c === '-' ? null : c, b: meter / cs.length })) };
  });
  const boogie = bs => bs.flatMap(b => b.ch.flatMap(({ c, b: n }) => {
    const s = { A: 1, D: 2, E: 0 }[c[0]]; return Array.from({ length: n * 2 }, (_, i) => ({ n: [[s, 0], [s + 1, i % 4 < 2 ? 2 : 4]], d: .5, t: '' }));
  }));
  const BLUES = 'A7 | A7 | A7 | A7 | D7 | D7 | A7 | A7 | E7 | D7 | A7 | E7';

  const songs = [
    { id: 'saints', title: 'When the Saints Go Marching In', by: 'Traditional', level: 1, meter: 4, bpm: 120, style: 'folk', pat: 'D-D-D-D-', key: ['G', 'major'],
      about: 'Three chords and a melody that stays in the first three frets. A good first one back.',
      bars: '- | G | G | G | G | G | G | D7 | D7 | G | G7 | C | C | G | D7 | G | G',
      tr: -5, mel: 'r:1 C4:1 E4:1 F4:1 | G4:4 | r:1 C4:1 E4:1 F4:1 | G4:4 | r:1 C4:1 E4:1 F4:1 | G4:2 E4:2 | C4:2 E4:2 | D4:4 | r:1 E4:1 E4:1 D4:1 | C4:3 C4:1 | E4:2 G4:1 G4:1 | F4:4 | r:2 E4:1 F4:1 | G4:2 E4:2 | C4:2 D4:2 | C4:4 | r:4' },
    { id: 'ode', title: 'Ode to Joy', by: 'Beethoven', level: 1, meter: 4, bpm: 100, style: 'folk', pat: 'D-D-D-D-', key: ['C', 'major'],
      about: 'Almost every note sits next to the last one, so you can stop looking at your hand.',
      bars: 'C | G | C | G | C | G | C | G C | G C | G C | G E7 | Am G | C | G | C | G C',
      mel: 'E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | E4:1.5 D4:.5 D4:2 | E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:.5 C4:2 | D4:1 D4:1 E4:1 C4:1 | D4:1 E4:.5 F4:.5 E4:1 C4:1 | D4:1 E4:.5 F4:.5 E4:1 D4:1 | C4:1 D4:1 G3:2 | E4:1 E4:1 F4:1 G4:1 | G4:1 F4:1 E4:1 D4:1 | C4:1 C4:1 D4:1 E4:1 | D4:1.5 C4:.5 C4:2' },
    { id: 'grace', title: 'Amazing Grace', by: 'Traditional', level: 1, meter: 3, bpm: 84, style: 'waltz', pat: 'D-D-D-', key: ['G', 'major'],
      about: 'Slow, three beats to the bar, and the tune is pure G major pentatonic. It doubles as your first major solo.',
      bars: '- | G | G7 | C | G | G | Em | D | D7 | G | G7 | C | G | Em | D7 | G | G',
      tr: -5, mel: 'r:2 G3:1 | C4:2 E4:.5 C4:.5 | E4:2 D4:1 | C4:2 A3:1 | G3:2 G3:1 | C4:2 E4:.5 C4:.5 | E4:2 D4:1 | G4:3 | G4:2 E4:1 | G4:2 E4:.5 C4:.5 | E4:2 D4:1 | C4:2 A3:1 | G3:2 G3:1 | C4:2 E4:.5 C4:.5 | E4:2 D4:1 | C4:3 | C4:3' },
    { id: 'susanna', title: 'Oh! Susanna', by: 'Stephen Foster', level: 2, meter: 4, bpm: 126, style: 'folk', pat: 'D-DUD-DU', key: ['G', 'major'],
      about: 'Quick, bouncy and forgiving. Practice for down-up strumming.',
      bars: '- | G | G | G | D7 | G | G | G D7 | G | C | C | G | D7 | G | G | G D7 | G',
      tr: -5, mel: 'r:3 C4:.5 D4:.5 | E4:1 G4:1 G4:1.5 A4:.5 | G4:1 E4:1 C4:1.5 D4:.5 | E4:1 E4:1 D4:1 C4:1 | D4:3 C4:.5 D4:.5 | E4:1 G4:1 G4:1.5 A4:.5 | G4:1 E4:1 C4:1.5 D4:.5 | E4:1 E4:1 D4:1 D4:1 | C4:4 | F4:2 F4:2 | A4:1 A4:2 A4:1 | G4:1 G4:1 E4:1 C4:1 | D4:3 C4:.5 D4:.5 | E4:1 G4:1 G4:1.5 A4:.5 | G4:1 E4:1 C4:1.5 D4:.5 | E4:1 E4:1 D4:1 D4:1 | C4:4' },
    { id: 'auld', title: 'Auld Lang Syne', by: 'Traditional', level: 2, meter: 4, bpm: 92, style: 'folk', pat: 'D-D-D-DU', key: ['G', 'major'],
      about: 'Entirely pentatonic again. Useful once a year and good for you the rest of the time.',
      bars: '- | G | D7 | G7 | C | G | D7 | C D7 | G | G | D7 | G7 | C | G | D7 | C D7 | G',
      tr: -5, mel: 'r:3 G3:1 | C4:1.5 C4:.5 C4:1 E4:1 | D4:1.5 C4:.5 D4:1 E4:1 | C4:1.5 C4:.5 E4:1 G4:1 | A4:3 A4:1 | G4:1.5 E4:.5 E4:1 C4:1 | D4:1.5 C4:.5 D4:1 E4:1 | C4:1.5 A3:.5 A3:1 G3:1 | C4:3 A4:1 | G4:1.5 E4:.5 E4:1 C4:1 | D4:1.5 C4:.5 D4:1 A4:1 | G4:1.5 E4:.5 E4:1 G4:1 | A4:3 C5:1 | G4:1.5 E4:.5 E4:1 C4:1 | D4:1.5 C4:.5 D4:1 E4:1 | C4:1.5 A3:.5 A3:1 G3:1 | C4:4' },
    { id: 'auralee', title: 'Aura Lee', by: 'George Poulton, 1861', level: 2, meter: 4, bpm: 80, style: 'folk', pat: 'D-D-D-DU', key: ['C', 'major'],
      about: 'The old tune that "Love Me Tender" was later set to. A tour of open 7th chords.',
      bars: 'C | D7 | G7 | C | C | D7 | G7 | C | C | E7 | Am | Am | A7 | D7 | G7 | C',
      mel: 'G3:1 C4:1 B3:1 C4:1 | D4:1 A3:1 D4:2 | C4:1 B3:1 A3:1 B3:1 | C4:4 | G3:1 C4:1 B3:1 C4:1 | D4:1 A3:1 D4:2 | C4:1 B3:1 A3:1 B3:1 | C4:4 | E4:1 E4:1 E4:2 | E4:1 E4:1 E4:2 | E4:1 D4:1 C4:1 D4:1 | E4:4 | E4:1 E4:1 F4:1 E4:1 | D4:1 A3:1 D4:2 | C4:1 B3:1 A3:1 B3:1 | C4:4' },
    { id: 'shuffle', title: '12-bar blues shuffle in A', by: 'Traditional form', level: 2, meter: 4, bpm: 96, style: 'shuffle', pat: 'D-DUD-DU', key: ['A', 'blues'],
      about: 'The two-string rhythm under a century of blues and rock. Learn it and you can sit in with anyone.', bars: BLUES, part: 'boogie' },
    { id: 'house', title: 'House of the Rising Sun', by: 'Traditional', level: 3, meter: 3, bpm: 112, style: 'waltz', pat: 'arp', key: ['A', 'minor'],
      about: 'One chord per bar, picked one string at a time. The F is the hard part and it goes by quickly.',
      bars: 'Am | C | D | F | Am | C | E | E | Am | C | D | F | Am | E | Am | E', part: 'arp' },
    { id: 'greensleeves', title: 'Greensleeves', by: 'Traditional', level: 3, meter: 3, bpm: 104, style: 'waltz', pat: 'arp', key: ['A', 'minor'],
      about: 'Minor key, flowing three. The G♯ is where natural minor turns into harmonic minor for a moment.',
      bars: '- | Am | Am | G | G | Am | Am | E | E | Am | Am | G | G | Am | E | Am | Am | C | C | G | G | Am | Am | E | E | C | C | G | G | Am | E | Am | Am',
      mel: 'r:2 A3:1 | C4:2 D4:1 | E4:1.5 F4:.5 E4:1 | D4:2 B3:1 | G3:1.5 A3:.5 B3:1 | C4:2 A3:1 | A3:1.5 G#3:.5 A3:1 | B3:2 G#3:1 | E3:2 A3:1 | C4:2 D4:1 | E4:1.5 F4:.5 E4:1 | D4:2 B3:1 | G3:1.5 A3:.5 B3:1 | C4:1.5 B3:.5 A3:1 | G#3:1.5 F#3:.5 G#3:1 | A3:3 | A3:3 | G4:3 | G4:1.5 F#4:.5 E4:1 | D4:2 B3:1 | G3:1.5 A3:.5 B3:1 | C4:2 A3:1 | A3:1.5 G#3:.5 A3:1 | B3:2 G#3:1 | E3:3 | G4:3 | G4:1.5 F#4:.5 E4:1 | D4:2 B3:1 | G3:1.5 A3:.5 B3:1 | C4:1.5 B3:.5 A3:1 | G#3:1.5 F#3:.5 G#3:1 | A3:3 | A3:3' },
  ];
  // Chord progressions only: simplified, and moved to a friendly key where noted.
  const prog = (id, title, by, level, b, bpm, style, pat, key, about) => ({ id, title, by, level, bars: b, bpm, style, pat, key, about, meter: 4, prog: true });
  songs.push(
    prog('wild', 'Wild Thing', 'The Troggs', 1, 'A D | E D', 104, 'rock', 'D-DUD-DU', ['A', 'major'], 'Three chords, round and round.'),
    prog('heaven', "Knockin' on Heaven's Door", 'Bob Dylan', 1, 'G D | Am | G D | C', 70, 'ballad', 'D-DUDUDU', ['G', 'major'], 'Four open chords. Aim for changes you cannot hear.'),
    prog('letitbe', 'Let It Be', 'The Beatles', 2, 'C G | Am F | C G | F C', 72, 'ballad', 'D-DU-UDU', ['C', 'major'], 'The I, V, vi and IV chords in C. Uses the F.'),
    prog('withor', 'With or Without You', 'U2', 2, 'D | A | Bm | G', 110, 'rock', 'D-DUDUDU', ['D', 'major'], 'The same I, V, vi, IV family in D, with one barre chord.'),
    prog('alabama', 'Sweet Home Alabama', 'Lynyrd Skynyrd', 2, 'D C | G', 98, 'rock', 'D-DU-UDU', ['D', 'mixolydian'], 'Two bars, all feel. The C chord is the flat 7 that makes it Mixolydian.'),
    prog('jack', 'Hit the Road Jack', 'Percy Mayfield, sung by Ray Charles', 2, 'Am G | F E7', 168, 'shuffle', 'D-D-D-D-', ['A', 'minor'], 'A walk down four chords, forever. Start it slowly.'),
    prog('standby', 'Stand by Me', 'Ben E. King', 3, 'A | A | F#m | F#m | D | E | A | A', 118, 'rock', 'D-DU-UDU', ['A', 'major'], 'The I, vi, IV, V progression of the fifties. F♯m is your barre chord workout.'),
    prog('watch', 'All Along the Watchtower', 'Bob Dylan', 3, 'Am G | F G', 112, 'rock', 'D-DUDUDU', ['A', 'minor'], 'Moved to A minor. Excellent to solo over.'),
    prog('goode', 'Johnny B. Goode', 'Chuck Berry', 3, 'A | A | A | A | D | D | A | A | E | E | A | A', 164, 'rock', 'D-DUD-DU', ['A', 'blues'], 'A fast 12-bar, moved to A. Try the shuffle rhythm part here.'),
    prog('thrill', 'The Thrill Is Gone', 'Roy Hawkins, played by B.B. King', 4, 'Bm7 | Bm7 | Bm7 | Bm7 | Em7 | Em7 | Bm7 | Bm7 | Gmaj7 | F#7 | Bm7 | Bm7', 90, 'rock', 'D-DU-UDU', ['B', 'minor'], 'Minor blues. Leave space when you solo.'),
    prog('autumn', 'Autumn Leaves', 'Joseph Kosma', 4, 'Am7 | D7 | Gmaj7 | Cmaj7 | F#m7b5 | B7 | Em | Em', 104, 'ballad', 'D-D-D-D-', ['E', 'minor'], 'Every chord of one key in a chain. A first step into jazz.'),
  );

  const jams = [
    { id: 'j-blues', title: 'Blues in A', bars: BLUES, bpm: 88, style: 'shuffle', pat: 'D-D-D-DU', key: ['A', 'blues'], meter: 4 },
    { id: 'j-minor', title: 'Minor rock in A', bars: 'Am | Am | F | G', bpm: 88, style: 'rock', pat: 'D-DU-UDU', key: ['A', 'minor'], meter: 4 },
    { id: 'j-pop', title: 'Sunny major in G', bars: 'G | D | Em | C', bpm: 92, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 },
    { id: 'j-slow', title: 'Slow minor blues', bars: 'Am7 | Am7 | Am7 | Am7 | Dm7 | Dm7 | Am7 | Am7 | Fmaj7 | E7 | Am7 | E7', bpm: 60, style: 'shuffle', pat: 'D-D-D-D-', key: ['A', 'minor'], meter: 4 },
    { id: 'j-dorian', title: 'Two-chord funk', bars: 'Am7 | D7', bpm: 100, style: 'rock', pat: 'D--U-UDU', key: ['A', 'dorian'], meter: 4 },
  ];

  const licks = [
    { id: 'hello', title: 'Three-note hello', tab: '3.5:.5 3.7:.5 4.7:1 -:2 | 3.5:.5 3.7:.5 4.7:1~ -:2', why: 'Says one thing, waits, says it again. Repetition is what makes a phrase sound meant.' },
    { id: 'bend', title: 'Bend and come home', tab: '3.7:1b 2.5:.5 2.8:.5 1.5:1~ -:1 | 2.8:.5 2.5:.5 3.7:.5 3.5:.5p 4.7:1~ -:1', why: 'The first note is pushed up until it matches the next one. Listen for the two to agree.' },
    { id: 'box', title: 'Down the box', tab: '1.8:.5 1.5:.5p 2.8:.5 2.5:.5p 3.7:.5 3.5:.5p 4.7:1~ | -:4', why: 'High to low, two notes a string. Pull-offs let your left hand do half the work.' },
    { id: 'bluenote', title: 'Through the blue note', tab: '5.5:.5 5.6:.5h 5.7:1 4.5:.5 4.7:1.5~ | -:4', why: 'The flat 5 is a step on the way up. Pass through it. Do not stop there.' },
    { id: 'question', title: 'Question, answer', tab: '4.7:.5 3.5:.5 3.7:.5 2.5:1.5~ -:1 | 2.5:.5 3.7:.5 3.5:.5p 4.7:1.5~ -:1', why: 'Ends on the 5 and hangs, then ends on the root and settles.' },
    { id: 'triplet', title: 'Triplet climb', tab: '4.5:1/3 4.7:1/3 3.5:1/3 3.7:1/3 2.5:1/3 2.8:1/3 1.5:2~ | -:4', why: 'Three notes to a beat, up to the high root. Count "tri-pa-let".' },
    { id: 'sweet', title: 'Minor to major', tab: '3.5:.25 3.6:.75h 2.5:.5 1.5:1.5~ -:1 | 2.8:.5 2.5:.5 3.6:.5 4.7:1.5~ -:1', why: 'Hammers the flat 3 up into the real 3 of A7. This one move makes a solo sound like blues.' },
    { id: 'ending', title: 'The long way down', tab: '1.5:.5 2.8:.5 2.5:.5p 3.7:.5 3.5:.5p 4.7:.5 4.5:.5p 5.7:.5 | 4.5:.5 4.7:2.5~ -:1', why: 'A run that uses four strings, then lands on the root and stays.' },
  ];

  const L = (id, title, min, steps) => ({ id, title, min, steps });
  const stages = [
    { title: 'Shake off the rust', why: 'Get your hands back and find out what you already have.', lessons: [
      L('tune', 'Get in tune', 3, [
        { t: 'Play one string at a time and let it ring. The needle shows how far off you are. Tune up to the note from below, since the string holds better that way.', b: 'open', x: { tuner: 1 } },
        { t: 'The open strings from thickest to thinnest are E A D G B E. Click them on the neck and say the names. You will use the two thickest constantly.', b: 'open' }]),
      L('fingers', 'Wake up your fingers', 5, [
        { t: 'One finger per fret: index on 5, middle on 6, ring on 7, little on 8. Press just behind the fret wire, not on top of it. Play slowly enough that every note is clean.', b: 'tabnotes', x: { seq: '6.5:1 6.6:1 6.7:1 6.8:1 | 5.5:1 5.6:1 5.7:1 5.8:1 | 4.5:1 4.6:1 4.7:1 4.8:1 | 3.5:1 3.6:1 3.7:1 3.8:1 | 2.5:1 2.6:1 2.7:1 2.8:1 | 1.5:1 1.6:1 1.7:1 1.8:1', bpm: 70 } },
        { t: 'Now alternate your pick: down, up, down, up, whatever string you are on. Use "Wait for me" and your Mac will listen and move on only when it hears the right note.', b: 'tabnotes', x: { seq: '1.8:.5 1.7:.5 1.6:.5 1.5:.5 | 2.8:.5 2.7:.5 2.6:.5 2.5:.5 | 3.8:.5 3.7:.5 3.6:.5 3.5:.5 | 4.8:.5 4.7:.5 4.6:.5 4.5:.5', bpm: 60 } }]),
      L('eight', 'Eight chords you half remember', 8, [
        { t: 'You have probably played most of these. Click each one, form it, and pick the strings one by one. A dead string usually means a finger is leaning on its neighbor.', b: 'chord:G', x: { chords: ['G', 'C', 'D', 'Em', 'Am', 'E', 'A', 'Dm'] } },
        { t: 'Look at the colors. Red is the root, the note the chord is named after. Gold is the third, which makes it major or minor. Blue is the fifth. Every chord in this app uses those colors, and so does every scale.', b: 'chord:E', x: { chords: ['E', 'Em', 'A', 'Am', 'D', 'Dm'] } }]),
      L('changes', 'Changes that do not stall', 6, [
        { t: 'Knowing chords is rarely the problem. Getting between them is. From Am to C, your index and middle fingers never leave the strings. Only the ring finger moves. Look for fingers that stay or slide, and move the others around them.', b: 'chord:Am', x: { changes: ['Am', 'C'] } },
        { t: 'One minute, as many clean changes as you can. Thirty is enough for slow songs. Sixty is enough for nearly everything.', b: 'chord:G', x: { changes: ['G', 'D'] } }]),
      L('strum', 'Strumming that keeps time', 6, [
        { t: 'Your strumming hand is a pendulum. It goes down on every number and up on every "and", whether or not it hits the strings. Start with downs only.', b: 'chord:G', x: { jam: { title: 'Downs only', bars: 'G | G | C | C', bpm: 72, style: 'folk', pat: 'D-D-D-D-', key: ['G', 'major'], meter: 4 } } },
        { t: 'Now the pattern behind thousands of songs: down, down-up, up-down-up. On beat three your hand still goes down, but misses the strings.', b: 'chord:G', x: { jam: { title: 'Down, down-up, up-down-up', bars: 'G | D | Em | C', bpm: 72, style: 'folk', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 } } }]),
    ] },
    { title: 'Major and minor, in plain words', why: 'Starts from zero. No reading music, just frets and your ears.', lessons: [
      L('twelve', 'There are only twelve notes', 5, [
        { t: 'Every fret is one note. Go up twelve frets and you are back on the note you started from, only higher. Seven notes have plain letters, A to G. The five in between are the sharps and flats. Play your way up the A string and say the names.', b: 'twelve:1', x: { seq: '5.0:1 5.1:1 5.2:1 5.3:1 | 5.4:1 5.5:1 5.6:1 5.7:1 | 5.8:1 5.9:1 5.10:1 5.11:1 | 5.12:4', bpm: 72 } },
        { t: 'One fret is a half step. Two frets is a whole step. Every scale is a pattern made of those two sizes, so this is worth getting quick at.', b: 'twelve:1', x: { step: 1 } }]),
      L('ruler', 'The major scale', 9, [
        { t: 'A scale is a choice: some of the twelve notes, in order, starting from a home note. The major scale is the do, re, mi one. From any note, the steps are whole, whole, half, whole, whole, whole, half. Here is C major along one string.', b: 'string:C:major:1', x: { seq: '5.3:1 5.5:1 5.7:1 5.8:1 5.10:1 5.12:1 5.14:1 5.15:1', bpm: 72 } },
        { t: 'The steps stay the same wherever you start, and the starting note gives the scale its name. Build G major yourself. Click each next note on the neck, or play it.', b: 'none', x: { build: ['G', 'major', 0] } },
        { t: 'Number the notes 1 to 7. Note 1 is called the root, and it is home. When a musician says "the 3" or "the 5", they are counting along this scale. Here are the same notes across the neck, so your hand stays put.', b: 'scale:C:major:1', x: { scale: ['C', 'major', 1], bpm: 72 } }]),
      L('majmin', 'What makes it major or minor', 9, [
        { t: 'Look at note 3, the gold one. If it is four frets above the root, it is a major third and sounds bright. If it is three frets above, it is a minor third and sounds darker. That one fret is what the words major and minor are about.', b: 'pick:C:5.3 5.6 5.7:Three frets, or four', x: { seq: '5.3:1 5.7:1 5.3:2 | 5.3:1 5.6:1 5.3:2', bpm: 72 } },
        { t: 'You already play this. A and Am differ by one note, and it is the gold one. The same goes for E and Em, and D and Dm. Click back and forth, and watch gold move one fret.', b: 'chord:A', x: { chords: ['A', 'Am', 'E', 'Em', 'D', 'Dm'] } },
        { t: 'The same two words are used for three things. A major chord has the major third in it. A major scale has it as note 3. A song in a major key has a major chord as its home. Swap in minor and it all still works.', b: 'none', x: { quiz: 'majmin' } }]),
      L('minscale', 'The minor scale', 8, [
        { t: 'Take the major scale and lower three of its notes by one fret: the 3, the 6 and the 7. Now it is the minor scale. A flat sign in front of a number means exactly that, one fret lower than in the major scale. Switch between the two and listen.', b: 'string:C:major:1', x: { flip: [['C', 'major', 'string:C:major:1'], ['C', 'minor', 'string:C:minor:1']] } },
        { t: 'It has its own step pattern too: whole, half, whole, whole, half, whole, whole. Build A minor. It uses only plain letters.', b: 'none', x: { build: ['A', 'minor', 3] } }]),
      L('hearit', 'Major or minor, by ear', 6, [
        { t: 'You do not need to name the notes to hear this. Play the chord as often as you like and decide: bright or dark? Sing the notes if it helps. Five minutes of this on a few different days does more than an hour in one go.', b: 'none', x: { ear: 'chord' } },
        { t: 'Now a short melody. It climbs from the root to the 5 and comes back. Listen for the third note it plays, because that is the one that gives it away.', b: 'none', x: { ear: 'scale' } }]),
    ] },
    { title: 'Pentatonic, in plain words', why: 'Five notes instead of seven, and why guitar players lean on them.', lessons: [
      L('penta', 'What pentatonic means', 8, [
        { t: 'Penta means five, as in pentagon. A pentatonic scale is the seven-note scale with two notes left out. For major, drop the 4 and the 7. Each of those sits a half step from a neighbor, and half steps are what rub when notes ring together.', b: 'string:C:major:1', x: { flip: [['C', 'major', 'string:C:major:1'], ['C', 'majPent', 'string:C:majPent:1']] } },
        { t: 'With the half steps gone, you can play the five notes in almost any order over the chords of the key and it works. Try it. Wander around, and come home to red.', b: 'scale:G:majPent:5', x: { jam: { title: 'Five notes over G, D, Em, C', bars: 'G | D | Em | C', bpm: 76, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 }, solo: 1 } }]),
      L('pentminor', 'Minor pentatonic', 7, [
        { t: 'Do the same to the minor scale. Leave out the 2 and the flat 6, and both half steps are gone. What is left is 1, flat 3, 4, 5 and flat 7. This is the sound of most rock and blues solos.', b: 'string:C:minor:1', x: { flip: [['C', 'minor', 'string:C:minor:1'], ['C', 'minPent', 'string:C:minPent:1']] } },
        { t: 'You may know this box from somewhere. It is not a secret shape. It is those five notes, for the key of A, wherever your hand can reach them without moving. Say the numbers as you play.', b: 'scale:A:minPent:1', x: { scale: ['A', 'minPent', 1], bpm: 66 } }]),
      L('relative', 'Every major key has a minor twin', 9, [
        { t: 'C major and A minor use exactly the same seven notes. The difference is which one feels like home. To find the minor twin of any major key, go to note 6, or just count three frets down from the root.', b: 'string:C:major:1', x: { flip: [['C', 'major', 'scale:C:major:0'], ['A', 'minor', 'scale:A:minor:0']] } },
        { t: 'The pentatonics are twins too. A minor pentatonic and C major pentatonic are the same five notes in the same box. Only the red notes move. So every box you learn works twice.', b: 'scale:A:minPent:1', x: { flip: [['A', 'minPent', 'scale:A:minPent:1'], ['C', 'majPent', 'scale:C:majPent:5']] } },
        { t: 'Here home is Am. Play along, then compare it with C, G, Am, F. Same notes, different gravity.', b: 'chord:Am', x: { jam: { title: 'Home is A minor', bars: 'Am | F | C | G', bpm: 84, style: 'rock', pat: 'D-DU-UDU', key: ['A', 'minor'], meter: 4 } } }]),
      L('whichpent', 'Which one do I play?', 9, [
        { t: 'Find the chord that feels like home. If it is major, use the major pentatonic with the same name. This one is in G major, so you want G major pentatonic. Change the Scale menu to minor pentatonic for a moment and hear it turn sour.', b: 'scale:G:majPent:5', x: { jam: { title: 'Home is G major', bars: 'G | C | D | G', bpm: 80, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 }, solo: 1 } },
        { t: 'If home is a minor chord, use the minor pentatonic with the same name. Home here is Am, so use A minor pentatonic.', b: 'scale:A:minPent:1', x: { jam: { title: 'Home is A minor', bars: 'Am | G | F | G', bpm: 80, style: 'rock', pat: 'D-DU-UDU', key: ['A', 'minor'], meter: 4 }, solo: 1 } },
        { t: 'The blues breaks the rule on purpose. The chords have a major third, and you play minor pentatonic on top. The two thirds rub against each other, and that rub is the blues.', b: 'scale:A:minPent:1', x: { jam: { title: 'Blues in A', bars: BLUES, bpm: 80, style: 'shuffle', pat: 'D-D-D-DU', key: ['A', 'blues'], meter: 4 }, solo: 1, scale: 'minPent' } }]),
      L('checkup', 'Check yourself', 5, [
        { t: 'Ten questions on everything so far. If one catches you out, it tells you why and comes back at the end. Guessing is fine.', b: 'none', x: { quiz: 'words' } }]),
    ] },
    { title: 'Learn the notes on the neck', why: 'A few tricks, so you never have to memorize 78 frets.', lessons: [
      L('names', 'The two strings that matter', 7, [
        { t: 'Learn the natural notes on the low E string. Most are two frets apart. E to F and B to C are only one. That is the whole rule.', b: 'natural:0', x: { hunt: [0] } },
        { t: 'Same again on the A string. With these two strings you can name and place every movable chord you will ever play.', b: 'natural:1', x: { hunt: [1] } }]),
      L('dots', 'Let the dots do the work', 7, [
        { t: 'The dots on your neck are at frets 3, 5, 7, 9 and 12. On the low E string the first three are G, A, B. On the A string they are C, D, E. Two runs of three letters, and you have signposts on both strings that name your chords. The high E string is the same as the low one.', b: 'fret:3 5 7', x: { seq: '6.3:1 6.5:1 6.7:2 | 5.3:1 5.5:1 5.7:2 | 1.3:1 1.5:1 1.7:2', bpm: 66 } },
        { t: 'Now use them. For F on the low string, think G and step back two frets. Never count up from the open string.', b: 'none', x: { hunt: [0, 1, 5] } }]),
      L('fiveseven', 'Clean frets: 5, 10 and 12', 7, [
        { t: 'Frets 5, 10 and 12 have no sharps or flats on any string. Fret 5 is the one you tune with: it matches the next open string, except on the G string, where the match is at fret 4. So reading from the low string, fret 5 is A, D, G, C, E, A.', b: 'fret:5 10 12', x: { seq: '6.5:1 5.5:1 4.5:1 3.5:1 | 2.5:1 1.5:3', bpm: 66 } },
        { t: 'B to C and E to F are the only plain letters one fret apart. On the two thick strings, fret 7 is B and E, and fret 8 is C and F. Find one pair and you have found the other.', b: 'fret:7 8', x: { hunt: [1, 2, 3] } }]),
      L('octaves', 'Find any note anywhere', 8, [
        { t: 'From a note on the low E or A string, go two strings thinner and two frets higher. That is the same note, an octave up. These are all the A notes on the neck.', b: 'all:A', x: { seq: '6.5:1 4.7:1 2.10:1 4.7:1 | 5.12:1 3.14:1 5.12:1 6.5:1', bpm: 66 } },
        { t: 'From the D or G string the jump is two strings thinner and three frets higher. The extra fret is there because the B string is tuned a little closer than the others. Those two jumps reach every string.', b: 'all:C', x: { seq: '4.10:1 2.13:1 4.10:2 | 3.5:1 1.8:1 3.5:2', bpm: 66 } },
        { t: 'Now hunt notes across all six strings. Use the strings you know and jump by octaves.', b: 'none', x: { hunt: [0, 1, 2, 3, 4, 5] } }]),
      L('sixty', 'One note a day', 5, [
        { t: 'This is the habit that gets it done. Each day, pick one letter and find it on all six strings before you play anything else. Seven days covers every plain note. When you can do one in under ten seconds, it is yours.', b: 'none', x: { sweep: 1 } }]),
    ] },
    { title: 'Chords that move', why: 'One shape gives you twelve chords, once you can name the string it hangs from.', lessons: [
      L('power', 'Power chords', 6, [
        { t: 'Root, fifth, and the root again. There is no gold note, so it is neither major nor minor. Because no open strings are involved, the shape slides anywhere and takes its name from the red note.', b: 'chord:A5:1', x: { chords: ['G5', 'A5', 'C5', 'D5', 'E5'] } },
        { t: 'Play this with downstrokes and rest the side of your picking hand on the strings near the bridge to tighten the sound.', b: 'chord:A5:1', x: { jam: { title: 'Power chord riff', bars: 'A5 | C5 | D5 | C5 A5', bpm: 92, style: 'rock', pat: 'DDDDDDDD', key: ['A', 'minor'], meter: 4 } } }]),
      L('barre', 'Barre chords, without the pain', 8, [
        { t: 'A barre chord is an open chord with your index finger acting as the nut. This is the E shape moved up to become G. Roll your index slightly onto its bony side, and pull with your arm rather than squeezing with your thumb.', b: 'chord:G:1', x: { chords: ['F', 'G', 'A', 'Fm', 'Gm', 'Am'], shape: 'E shape' } },
        { t: 'The A shape works the same way with its root on the A string. Between the two, any chord is always close by. If the full barre hurts, stop and come back tomorrow.', b: 'chord:C:2', x: { chords: ['B', 'C', 'D', 'Bm', 'Cm', 'Dm'], shape: 'A shape' } }]),
    ] },
    { title: 'How music fits together', why: 'One scale makes the chords, and the chords make the song.', lessons: [
      L('build', 'What a chord is', 5, [
        { t: 'Take notes 1, 3 and 5 of the major scale and play them together. That is a major chord. C is C, E and G. Your six strings just repeat those three notes.', b: 'chord:C', x: { chords: ['C', 'G', 'A', 'E', 'D'] } },
        { t: 'Lower the 3 by one fret and major becomes minor. Switch between each pair and watch only the gold note move.', b: 'chord:A', x: { chords: ['A', 'Am', 'E', 'Em', 'D', 'Dm'] } },
        { t: 'Add the flat 7 and the chord gets restless and wants to move on. That is the blues sound, and the push at the end of a verse.', b: 'chord:A7', x: { chords: ['A', 'A7', 'E', 'E7', 'D', 'D7'] } }]),
      L('family', 'The seven chords in a key', 7, [
        { t: 'Build a chord on each note of the scale using only notes from that scale. You always get major, minor, minor, major, major, minor, diminished. In G that is G, Am, Bm, C, D, Em and F♯ diminished. Diminished is a tense one that you can skip for now.', b: 'chord:G', x: { family: ['G', 'major'] } },
        { t: 'That is why some chords sound right together: they come from the same seven notes. Click the chords in any order and you have the start of a song.', b: 'scale:G:major:0', x: { family: ['G', 'major'] } }]),
      L('numbers', 'Songs are number patterns', 7, [
        { t: 'Musicians talk in numbers so a song can move to any key. 1, 5, 6, 4 in G is G, D, Em, C. Play it.', b: 'chord:G', x: { jam: { title: '1 5 6 4 in G', bars: 'G | D | Em | C', bpm: 84, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 } } },
        { t: 'The same numbers in C: C, G, Am, F. Same song, different key.', b: 'chord:C', x: { jam: { title: '1 5 6 4 in C', bars: 'C | G | Am | F', bpm: 84, style: 'rock', pat: 'D-DU-UDU', key: ['C', 'major'], meter: 4 } } }]),
    ] },
    { title: 'The circle of fifths', why: 'One picture that shows every key, and which chords belong together.', lessons: [
      L('fifth', 'What a fifth is', 6, [
        { t: 'Count five notes up a major scale, calling the root 1. You land on the fifth, the blue note. From C: C, D, E, F, G. It is always seven frets up, or one string thinner and two frets higher. It is also your power chord shape.', b: 'pick:C:5.3 5.10 4.5:The fifth of C is G, in two places', x: { seq: '5.3:1 5.10:1 5.3:1 4.5:1 | 5.3:2 4.5:2', bpm: 66 } },
        { t: 'Now keep going: the fifth of C is G, the fifth of G is D, the fifth of D is A. On the neck it is a staircase, one string thinner and two frets up each time, with an extra fret when you reach the B string.', b: 'pick:C:6.1 5.3 4.5 3.7 2.10 1.12:A staircase of fifths', x: { seq: '6.1:1 5.3:1 4.5:1 3.7:1 | 2.10:1 1.12:3', bpm: 60 } }]),
      L('circle', 'Around the circle', 7, [
        { t: 'Go up a fifth twelve times and you have touched all twelve notes and come home. Bend that line round so the ends meet and you have the circle of fifths. Clockwise is up a fifth. The other way is up a fourth. Click around it.', b: 'chord:C', x: { circle: 'C' } },
        { t: 'You need one sentence to remember it. The plain letters go F, C, G, D, A, E, B: Father Charles Goes Down And Ends Battle. After B, the same letters come round again as sharps.', b: 'none', x: { quiz: 'order' } }]),
      L('sharps', 'How many sharps?', 7, [
        { t: 'C major has no sharps. Each step clockwise adds one: G has 1, D has 2, A has 3, E has 4. Each step the other way adds a flat: F has 1, B flat has 2. That is how players know what is in a key without working it out.', b: 'scale:G:major:0', x: { circle: 'G' } },
        { t: 'The newest sharp is always one fret below the root. G major gets F sharp. D major keeps that one and adds C sharp. Build D major and you will meet both.', b: 'none', x: { build: ['D', 'major', 1] } }]),
      L('neighbors', 'Neighbors make songs', 8, [
        { t: 'Put your finger on any major key. Its neighbors on each side are its 4 and its 5, and those three chords carry thousands of songs. Right underneath are the three minor chords that go with them. Six chords, one block of the circle.', b: 'chord:G', x: { circle: 'G' } },
        { t: 'Here is the block around G, as a song. C is on one side, D is on the other, and Em sits underneath.', b: 'chord:G', x: { jam: { title: 'One block of the circle', bars: 'G | Em | C | D', bpm: 84, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 } } }]),
      L('circleplay', 'Use it when you play', 9, [
        { t: 'Your guitar has the circle built in. With the root on the low E string, the 4 is the same fret on the A string, and the 5 is two frets above that. The shape never changes, so you can play 1, 4, 5 in any key.', b: 'pick:G:6.3 5.3 5.5:1, 4 and 5 in G', x: { chords: ['G5', 'C5', 'D5'] } },
        { t: 'Chords love to move one step counterclockwise. E7 pulls to A7, A7 to D7, D7 to G7, G7 to C. Each one sounds like it is falling into the next. You will hear this at the end of verses everywhere.', b: 'chord:E7', x: { jam: { title: 'Falling round the circle', bars: 'E7 | A7 | D7 | G7 | C | C | C | B7', bpm: 92, style: 'rock', pat: 'D-D-D-DU', key: ['C', 'major'], meter: 4 } } },
        { t: 'Last check. Picture the circle before you answer, or count frets. Both are allowed.', b: 'none', x: { quiz: 'circle' } }]),
    ] },
    { title: 'Scales worth owning', why: 'Two shapes cover most of what you have ever wanted to play.', lessons: [
      L('box1', 'The box everyone starts with', 8, [
        { t: 'A minor pentatonic, at the fifth fret. The five notes you met earlier, two per string. Index covers fret 5, ring covers 7, little finger covers 8.', b: 'scale:A:minPent:1', x: { scale: ['A', 'minPent', 1], bpm: 66 } },
        { t: 'Find the red notes. There are three. A solo can wander anywhere, but when it stops on red it sounds finished. Play the box again and lean on each red note.', b: 'scale:A:minPent:1', x: { seq: '6.5:2 6.8:1 5.5:1 5.7:1 4.5:1 4.7:2 | 3.5:1 3.7:1 2.5:1 2.8:1 1.5:4', bpm: 72 } }]),
      L('blue', 'Add the blue note', 4, [
        { t: 'One extra note between the 4 and the 5. It sounds wrong if you stop on it and great if you pass through.', b: 'scale:A:blues:1', x: { scale: ['A', 'blues', 1], bpm: 72 } },
        { t: 'Here it is in a phrase.', b: 'scale:A:blues:1', x: { licks: ['bluenote'] } }]),
      L('majorpent', 'Same shape, happy sound', 6, [
        { t: 'Slide the box you know down three frets, from fret 5 to fret 2. It is now A major pentatonic. The shape is the same, but the red notes sit in different places.', b: 'scale:A:majPent:5', x: { scale: ['A', 'majPent', 5], bpm: 72 } },
        { t: 'Try it over bright chords.', b: 'scale:G:majPent:5', x: { jam: { title: 'Sunny major in G', bars: 'G | D | Em | C', bpm: 84, style: 'rock', pat: 'D-DU-UDU', key: ['G', 'major'], meter: 4 }, solo: 1 } }]),
      L('box2', 'Climb out of the box', 7, [
        { t: 'The next box starts where the first one ends. Its left edge is the right edge of box one, so you already know half of it.', b: 'scale:A:minPent:2', x: { scale: ['A', 'minPent', 2], bpm: 66 } },
        { t: 'This line slides from one into the other. Ring finger does the slide, and your hand follows it.', b: 'scale:A:minPent:0', x: { seq: '4.5:.5 4.7:.5 3.5:.5 3.7:.5 3.9:1/ 2.8:.5 2.10:.5 | 1.8:1 2.10:.5 2.8:.5 3.9:.5 3.7:.5/ 3.5:.5 4.7:.5', bpm: 66 } }]),
      L('caged', 'Chords live inside scales', 7, [
        { t: 'One C chord can be played in five places, and each place looks like an open chord: C, A, G, E, D. Step through them and watch the red notes hand over to the next shape.', b: 'caged:C:0', x: { caged: 'C' } },
        { t: 'Each chord shape sits inside a scale box. When you solo, you are decorating a chord you could have strummed. Look for the three colors inside the scale.', b: 'scale:C:majPent:0', x: { caged: 'C' } }]),
    ] },
    { title: 'Say something', why: 'Scales are the alphabet. This is talking.', lessons: [
      L('three', 'A solo with three notes', 6, [
        { t: 'Use only these three notes for two whole minutes. With so few choices, all that is left is rhythm, and rhythm is most of it.', b: 'pick:A:3.5 3.7 4.7', x: { jam: { title: 'Blues in A', bars: BLUES, bpm: 80, style: 'shuffle', pat: 'D-D-D-DU', key: ['A', 'blues'], meter: 4 }, solo: 1, keep: 1 } }]),
      L('answer', 'Question and answer', 7, [
        { t: 'Play a phrase that ends on the blue 5 and it sounds like a question. End on the red root and it sounds like an answer.', b: 'scale:A:minPent:1', x: { licks: ['question', 'hello'] } },
        { t: 'Trade phrases with the app. It plays two bars, you play two bars. Copy it first. Then change the ending.', b: 'scale:A:minPent:1', x: { trade: 1 } }]),
      L('touch', 'Bends and vibrato', 7, [
        { t: 'Put three fingers on the string and push from the wrist, as if turning a doorknob. Bend the 7th fret up until it sounds exactly like the 9th. Play the 9th first so you know the target.', b: 'pick:A:3.7 3.9', x: { seq: '3.9:2 3.7:2b | 3.9:2 3.7:2b', bpm: 60 } },
        { t: 'Vibrato is many tiny bends in time with the music. Wait a moment before you start it. These phrases use both.', b: 'scale:A:minPent:1', x: { licks: ['bend', 'ending'] } }]),
      L('target', 'Land on the chord', 8, [
        { t: 'This is the step from running scales to playing a song. As the chords change, the colors move to show the notes of the current chord. Aim for a colored note on beat one.', b: 'scale:A:minPent:1', x: { jam: { title: 'Minor rock in A', bars: 'Am | Am | F | G', bpm: 76, style: 'rock', pat: 'D-DU-UDU', key: ['A', 'minor'], meter: 4 }, solo: 1 } }]),
      L('sweeten', 'Mix minor and major', 6, [
        { t: 'Over a blues you may use both the flat 3 and the natural 3. Hammering from one to the other is the sound of every blues player you like.', b: 'scale:A:blues:1', x: { licks: ['sweet'] } },
        { t: 'Try it over the A7 bars. When D7 arrives, go back to the plain minor 3, because C is the flat 7 of D.', b: 'scale:A:blues:1', x: { jam: { title: 'Blues in A', bars: BLUES, bpm: 80, style: 'shuffle', pat: 'D-D-D-DU', key: ['A', 'blues'], meter: 4 }, solo: 1 } }]),
    ] },
    { title: 'Make it yours', why: 'Take any song, find its key, play the rhythm, then play over it.', lessons: [
      L('findkey', 'Find the key of any song', 6, [
        { t: 'Write down the chords. Look for the one that feels like rest, which is often the first or the last. If the others belong to its family, that is your key.', b: 'chord:D', x: { family: ['D', 'major'] } },
        { t: 'Now do it with a real song. Add one under Songs, from a recording, a chord sheet or a tab. The app names the key and builds a lesson around it.', b: 'none', x: { go: ['songs', 'Add a song'] } }]),
      L('whole', 'Finish a whole song', 10, [
        { t: 'Most people who have played for years know forty beginnings and no endings. Pick one song this week and take it through every step, including the last bar.', b: 'chord:Am', x: { go: ['song/house', 'Open House of the Rising Sun'] } }]),
      L('rhythmlead', 'Rhythm, then lead, then rhythm', 8, [
        { t: 'Strum four bars, solo four bars, and come back in without losing the beat. Keep your foot going through the switch. The colors show both the chord and the notes around it.', b: 'scale:A:minPent:1', x: { jam: { title: 'Minor rock in A', bars: 'Am | Am | F | G', bpm: 80, style: 'rock', pat: 'D-DU-UDU', key: ['A', 'minor'], meter: 4 }, solo: 1 } }]),
      L('own', 'Build a solo that goes somewhere', 8, [
        { t: 'Twelve bars, three parts. Start low with short phrases and lots of space. Repeat your best idea a little higher. Save the high notes and the bend for the last four bars, then finish on red.', b: 'scale:A:blues:0', x: { jam: { title: 'Blues in A', bars: BLUES, bpm: 88, style: 'shuffle', pat: 'D-D-D-DU', key: ['A', 'blues'], meter: 4 }, solo: 1 } }]),
    ] },
  ];

  // The first answer is the right one; they are shuffled on screen. b is what the neck shows afterwards.
  const quizzes = {
    majmin: [
      { q: 'What turns an A chord into an A minor chord?', a: ['The third drops one fret', 'You play it softer', 'The root changes'], why: 'A has C# in it. Am has C, one fret lower. Nothing else changes.', b: 'chord:Am', lab: 'deg' },
      { q: 'How many frets from the root to a major third?', a: ['Four', 'Three', 'Seven'], why: 'Four frets is a major third. Three is a minor third. Seven is the fifth.', b: 'pick:C:5.3 5.7:Four frets apart', lab: 'deg' },
      { q: 'A chart says G. Major or minor?', a: ['Major', 'Minor', 'It does not say'], why: 'A plain letter always means major. Minor gets a small m, as in Gm.', b: 'chord:G', lab: 'deg' },
      { q: 'A song is in E minor. What does that tell you?', a: ['Em is the chord that feels like home', 'Every chord in it is minor', 'It is a slow song'], why: 'The key names home. Songs in E minor are full of major chords such as G, C and D.', b: 'chord:Em', lab: 'deg' },
      { q: 'A power chord has no third. So it is:', a: ['Neither major nor minor', 'Major', 'Minor'], why: 'Without the third there is nothing to decide it. That is why power chords fit almost anywhere.', b: 'chord:A5', lab: 'deg' }],
    words: [
      { q: 'How far is a whole step?', a: ['Two frets', 'One fret', 'Twelve frets'], why: 'One fret is a half step. Two make a whole step.', b: 'pick:C:5.3 5.5:A whole step' },
      { q: 'What is the root?', a: ['The home note that gives the name', 'The lowest string', 'The loudest note'], why: 'The root of A minor is A. It is always red in this app.', b: 'all:A' },
      { q: 'Which note decides between major and minor?', a: ['The third', 'The root', 'The fifth'], why: 'It is the gold one. Four frets above the root is major, three is minor.', b: 'chord:Em', lab: 'deg' },
      { q: 'What does "flat 3" mean?', a: ['Note 3, one fret lower than in the major scale', 'The third fret', 'A note that is out of tune'], why: 'Flat before a number means one fret lower than in the major scale.', b: 'string:C:minor:1', lab: 'deg' },
      { q: 'What does pentatonic mean?', a: ['A scale with five notes', 'A scale on five strings', 'A scale that starts at fret 5'], why: 'Penta is five. Where you play it does not matter.', b: 'scale:A:minPent:0' },
      { q: 'Which notes of the major scale does major pentatonic leave out?', a: ['4 and 7', '1 and 5', '3 and 6'], why: 'Those are the two that make half steps with their neighbors.', b: 'string:C:majPent:1', lab: 'deg' },
      { q: 'Which notes are in minor pentatonic?', a: ['1, flat 3, 4, 5, flat 7', '1, 2, 3, 5, 6', '1, 3, 5'], why: 'The second one is major pentatonic. The last one is just a major chord.', b: 'scale:A:minPent:1', lab: 'deg' },
      { q: 'What is the minor twin of C major?', a: ['A minor', 'C minor', 'G minor'], why: 'Count three frets down from C. They share all seven notes.', b: 'scale:A:minor:0' },
      { q: 'The home chord is Em. What do you solo with?', a: ['E minor pentatonic', 'E major pentatonic', 'D minor pentatonic'], why: 'Minor home, minor pentatonic, same letter.', b: 'scale:E:minPent:1' },
      { q: 'What is special about soloing over a blues?', a: ['You play minor pentatonic over major-sounding chords', 'You only play major scales', 'You avoid the root'], why: 'The minor third rubs against the major third in the chord. That rub is the sound.', b: 'scale:A:minPent:1', lab: 'deg' }],
    order: [
      { q: 'Going clockwise, what comes after C?', a: ['G', 'F', 'D'], why: 'Father Charles Goes. G is the fifth of C.', b: 'pick:C:5.3 4.5:C up a fifth to G' },
      { q: 'What comes after D?', a: ['A', 'G', 'E'], why: 'Goes Down And. A is the fifth of D.', b: 'pick:D:5.5 4.7:D up a fifth to A' },
      { q: 'And after A?', a: ['E', 'D', 'B'], why: 'And Ends. E is the fifth of A.', b: 'pick:A:6.5 5.7:A up a fifth to E' },
      { q: 'Go counterclockwise from C. Where are you?', a: ['F', 'G', 'A'], why: 'Father comes before Charles. C is the fifth of F.', b: 'pick:F:6.1 5.3:F up a fifth to C' },
      { q: 'How do you play a fifth, starting on the low E or A string?', a: ['One string thinner, two frets up', 'Same string, five frets up', 'One string thinner, same fret'], why: 'It is the power chord shape. Five frets up, or the same fret on the next string, is a fourth.', b: 'pick:A:6.5 5.7:A up a fifth to E' }],
    circle: [
      { q: 'You are in A major. What are the 4 and the 5?', a: ['D and E', 'B and C', 'E and G'], why: 'They sit on either side of A on the circle.', b: 'pick:A:6.5 5.5 5.7:1, 4 and 5 in A', lab: 'name' },
      { q: 'How many sharps are in D major?', a: ['Two', 'None', 'Four'], why: 'D is two steps clockwise from C. The two are F# and C#.', b: 'scale:D:major:0', lab: 'name' },
      { q: 'A song uses G, C, D and Em. What key is it likely to be in?', a: ['G major', 'D major', 'C major'], why: 'They are all in the block around G, with C and D on each side and Em underneath.', b: 'chord:G' },
      { q: 'Where does a D7 chord want to go?', a: ['G', 'A', 'E'], why: 'One step counterclockwise. D is the 5 of G, and the 5 pulls home.', b: 'chord:D7' },
      { q: 'The root is at fret 5 on the low E string. Where is the 4?', a: ['Fret 5 on the A string', 'Fret 9 on the low E string', 'Fret 7 on the A string'], why: 'Same fret, next string. Fret 7 on the A string is the 5.', b: 'pick:A:6.5 5.5 5.7:1, 4 and 5 in A', lab: 'deg' },
      { q: 'Which minor chord sits under G on the circle?', a: ['Em', 'Gm', 'Am'], why: 'Em is the minor twin of G. Same seven notes.', b: 'chord:Em' }],
  };

  // --- Reading what people paste ---
  const chordish = w => { const t = w.replace(/^[([]+|[)\],]+$/g, ''); return T.parseChord(t) ? t : null; };
  function readChords(text, meter = 4) {
    const out = []; let sec = '', skipped = new Set();
    for (const line of text.split(/\r?\n/)) {
      const l = line.trim(); if (!l) continue;
      const head = /^\[?\s*((?:intro|verse|pre-?chorus|chorus|bridge|solo|outro|interlude|hook|refrain|ending)[^\]:]*)\]?\s*:?\s*$/i.exec(l);
      if (head) { sec = head[1].trim(); continue; }
      let toks, rep = 1;
      const brackets = [...l.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]);
      const hasBars = l.includes('|');
      if (brackets.length && brackets.every(chordish) && !hasBars) toks = brackets;   // ChordPro style
      else {
        const r = /[x×]\s*(\d+)\)?\s*$|\(?(\d+)\s*[x×]\)?\s*$/i.exec(l); let body = l;
        if (r) { rep = Math.min(16, +(r[1] || r[2])); body = l.slice(0, r.index); }
        toks = body.replace(/\|/g, ' | ').split(/\s+/).filter(w => w && !/^[-–,]+$/.test(w));
        const words = toks.filter(w => !/^[|%/]+$/.test(w)), good = words.filter(chordish);
        if (!good.length || good.length < words.length * 0.6) continue;               // a lyric line
        words.filter(w => !chordish(w)).forEach(w => skipped.add(w));
      }
      const made = [];
      const bar = cs => made.push({ ch: cs.map(c => ({ c, b: meter / cs.length })) });
      if (hasBars) for (const part of toks.join(' ').split('|')) {
        const cs = part.trim().split(/\s+/).filter(Boolean); if (!cs.length) continue;
        if (cs.every(c => c === '%')) { const p = made[made.length - 1] || out[out.length - 1]; if (p) made.push({ ch: p.ch.map(x => ({ ...x })) }); continue; }
        const cc = []; for (const c of cs) { const g = chordish(c); if (g) cc.push(g); else if (c === '/' && cc.length) cc.push(cc[cc.length - 1]); }
        if (cc.length) { // "G / / D" holds the chord
          const m = []; cc.slice(0, meter).forEach(c => { const p = m[m.length - 1]; if (p && p.c === c) p.b += meter / Math.min(cc.length, meter); else m.push({ c, b: meter / Math.min(cc.length, meter) }); }); made.push({ ch: m });
        }
      } else toks.map(chordish).filter(Boolean).forEach(c => bar([c]));
      for (let i = 0; i < rep; i++) made.forEach((b, j) => out.push({ ch: b.ch.map(x => ({ ...x })), sec: i === 0 && j === 0 ? sec : '' }));
      if (made.length) sec = '';
    }
    return { bars: out, skipped: [...skipped] };
  }

  function readTab(text) {
    const lines = text.split(/\r?\n/), isTab = l => /^\s*[A-Ga-g]?[#b]?\s*[|:]?[-\d|hpbrsx~\/\\().^*=<>tTvVmM ]*$/.test(l) && (l.match(/-/g) || []).length >= 4;
    const seq = []; let i = 0;
    while (i < lines.length) {
      if (!isTab(lines[i])) { i++; continue; }
      let j = i; while (j < lines.length && isTab(lines[j])) j++;
      if (j - i >= 6) {
        const rows = lines.slice(i, i + 6).map(l => l.replace(/^\s*[A-Ga-g]?[#b]?\s*(?=[|:\-\d])/, '').replace(/^:/, '|'));
        const w = Math.max(...rows.map(r => r.length)), ev = [], walls = [];
        for (let c = 0; c < w; c++) {
          if (rows.filter(r => r[c] === '|').length >= 4) { walls.push(c); continue; }
          const n = []; let t = '';
          rows.forEach((r, k) => {
            if (!/\d/.test(r[c] || '') || /\d/.test(r[c - 1] || '')) return;
            const fr = /^\d{1,2}/.exec(r.slice(c))[0]; if (+fr > 24) return;
            n.push([5 - k, +fr]);
            const pre = r[c - 1] || '', post = r[c + fr.length] || '';
            if (/[hp]/.test(pre)) t += pre; if (/[\/\\s]/.test(pre)) t += '/'; if (post === 'b') t += 'b'; if (post === '~') t += '~';
          });
          if (n.length) ev.push({ c, n, t });
        }
        if (walls[walls.length - 1] === undefined || walls[walls.length - 1] < w - 1) walls.push(w);
        const gaps = ev.slice(1).map((e, k) => e.c - ev[k].c).sort((a, b) => a - b), g = gaps[gaps.length >> 1] || 2;
        const real = walls.length > 1;
        ev.forEach((e, k) => {
          const end = walls.find(x => x > e.c) ?? w, start = [...walls].reverse().find(x => x < e.c) ?? 0;
          const next = ev[k + 1] && ev[k + 1].c < end ? ev[k + 1].c : end;
          const first = ev.find(x => x.c > start).c, span = Math.max(1, end - first);
          const d = real ? (next - e.c) / span * 4 : (next - e.c) / g * 0.5;
          seq.push({ n: e.n, d: Math.max(.25, Math.min(4, Math.round(d * 4) / 4)), t: e.t });
        });
      }
      i = j;
    }
    return seq;
  }
  for (const s of [...songs, ...jams]) { const raw = s.bars; s.bars = bars(raw, s.meter); if (s.mel) s.mel = tune(s.mel, s.tr); if (s.part === 'boogie') s.mel = boogie(s.bars); }
  for (const l of licks) l.seq = tab(l.tab);
  for (const st of stages) for (const l of st.lessons) for (const p of l.steps) { if (p.x?.jam) p.x.jam.bars = bars(p.x.jam.bars, p.x.jam.meter); if (p.x?.seq) p.x.seq = tab(p.x.seq); }
  return { songs, jams, licks, stages, quizzes, readChords, readTab, tab, bars };
})();
if (typeof module !== 'undefined') module.exports = Content;
