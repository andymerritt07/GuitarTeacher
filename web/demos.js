// What the animated teacher says and does, one list of moments per lesson step ("lesson/step").
// Each moment is [words, actions]. Actions:
//   b: what the neck shows (as in lessons)   ch, v: a chord and which shape   make: take a chord apart note by note
//   st: strum once   each: pick string by string   mv: [chords], n: move between them   pat, chs, bpm: strum in time
//   tab, bpm: play notes   band: add drums and bass   ring: circle these frets   lab: write deg, finger or name on the dots
//   see: the picture beside the words   tune: string to bring up to pitch
const Demos = (() => {
  const warm = '6.5:1 6.6:1 6.7:1 6.8:1 | 5.5:1 5.6:1 5.7:1 5.8:1', box = '6.5:.5 6.8:.5 5.5:.5 5.7:.5 4.5:.5 4.7:.5 3.5:.5 3.7:.5 2.5:.5 2.8:.5 1.5:.5 1.8:.5';
  const ruler = (root, on, o = {}) => ({ ruler: { root, on, ...o } }), fam = (root, mode, on) => ({ fam: { root, mode, on } }), wheel = (at, on, o = {}) => ({ circle: { at, on, ...o } });
  return {
    'tune/0': [
      ['Pluck one string and let it ring.', { b: 'open', tune: [1, 0], see: { needle: 0 } }],
      ['If it is low, the needle leans left. Tighten slowly and listen to it climb.', { b: 'open', tune: [1, -.9] }],
      ['Always come up to the note from below. The string holds its tuning better that way.', { b: 'open', tune: [0, -.6] }],
      ['Now do the same with all six.', { b: 'open', tab: '6.0:1 5.0:1 4.0:1 3.0:1 2.0:1 1.0:2', bpm: 80 }]],
    'tune/1': [
      ['You are looking down at your own guitar. The thickest string is closest to you, at the bottom of this picture.', { b: 'open', ring: '6.0' }],
      ['From thick to thin they are E, A, D, G, B, E.', { b: 'open', tab: '6.0:1 5.0:1 4.0:1 3.0:1 2.0:1 1.0:2', bpm: 70 }],
      ['These two matter most, E and A. You will name every chord from them.', { b: 'open', ring: '6.0 5.0', tab: '6.0:2 5.0:2', bpm: 70 }]],
    'fingers/0': [
      ['Four frets, one finger each. The lit stretch of neck is yours.', { b: 'none', tab: '6.5:1 6.6:1 6.7:1 6.8:1', bpm: 76 }],
      ['Change strings and the window stays put. Meet each ring just as it closes.', { b: 'none', tab: warm, bpm: 76 }]],
    'fingers/1': [
      ['Now the pick. Down, then up, then down, then up. Small moves, just past the string.', { b: 'none', tab: '1.8:1 1.7:1 1.6:1 1.5:1', bpm: 80, alt: 1 }],
      ['Keep that going when you change strings. Do not start over with a down.', { b: 'none', tab: '1.8:.5 1.7:.5 1.6:.5 1.5:.5 2.8:.5 2.7:.5 2.6:.5 2.5:.5', bpm: 62, alt: 1 }]],
    'eight/0': [{ make: 'G' }, { make: 'C' },
      ['Listen for all five. Every string should ring as long as its neighbors.', { ch: 'C', each: 1 }]],
    'eight/1': [
      ['Every dot has a job, and the color tells you which.', { ch: 'E', lab: 'name' }],
      ['Red is the root. This is E, so every red dot is an E.', { ch: 'E', lab: 'deg', tab: '6.0:1 4.2:1 1.0:2', bpm: 80 }],
      ['Gold is the third. There is only one here, and it decides whether the chord is happy or sad.', { ch: 'E', lab: 'deg', tab: '3.1:2', bpm: 70 }],
      ['Drop that one note by a fret and E major turns into E minor.', { mv: ['E', 'Em'], n: 2, lab: 'deg' }]],
    'changes/0': [
      ['Here is A minor.', { ch: 'Am', st: 1 }],
      ['Now C. Two dots stayed where they were. Only one traveled.', { ch: 'C', st: 1 }],
      ['Watch which ones stay. Those are your anchors.', { mv: ['Am', 'C'], n: 3 }]],
    'changes/1': [
      ['From G to D, everything travels.', { mv: ['G', 'D'], n: 1 }],
      ['Move them all together, as one shape. Stay close to the strings, so there is less distance to cover.', { mv: ['G', 'D'], n: 3, ms: 900 }],
      ['If the change is late, keep strumming. Your hand will learn to catch up.', { chs: ['G', 'D'], pat: 'D-D-D-D-', bpm: 76, band: 1 }]],
    'strum/0': [
      ['Your strumming arm is a pendulum. A down goes toward the floor, from the thickest string to the thinnest.', { ch: 'G', st: 1, see: { lane: 'D-D-D-D-' } }],
      ['Down on every number. Your hand also comes back up in between, it just misses the strings.', { chs: ['G'], pat: 'D-D-D-D-', bpm: 66 }],
      ['Now change chord every four beats without stopping the arm.', { chs: ['G', 'C'], pat: 'D-D-D-D-', bpm: 72, band: 1 }]],
    'strum/1': [
      ['Add some ups. They brush only the thin strings, on the way back.', { chs: ['G'], pat: 'D-DUD-DU', bpm: 66 }],
      ['Here is the famous one. Down, down up, up down up. On beat three the hand goes down and misses on purpose.', { chs: ['G'], pat: 'D-DU-UDU', bpm: 58 }],
      ['Same thing with chords changing. The arm never stops.', { chs: ['G', 'D', 'Em', 'C'], pat: 'D-DU-UDU', bpm: 74, band: 1 }]],
    'twelve/0': [
      ['Here is the A string. Each fret you go up is the next note.', { b: 'twelve:1', tab: '5.0:1 5.1:1 5.2:1 5.3:2', bpm: 84 }],
      ['Go up twelve frets and you meet A again, only higher. Then the whole thing repeats.', { b: 'twelve:1', ring: '5.0 5.12', tab: '5.0:2 5.12:2', bpm: 72 }],
      ['Seven of them have plain letters: A, B, C, D, E, F, G.', { b: 'twelve:1', tab: '5.0:1 5.2:1 5.3:1 5.5:1 5.7:1 5.8:1 5.10:1 5.12:2', bpm: 96 }],
      ['The faded ones in between are the sharps and flats.', { b: 'twelve:1', tab: '5.1:1 5.4:1 5.6:1 5.9:1 5.11:2', bpm: 96 }],
      ['Sharp means one fret up. Flat means one fret down. So C sharp and D flat are the same fret.', { b: 'twelve:1', ring: '5.4', tab: '5.3:1 5.4:2 5.5:1 5.4:2', bpm: 84 }]],
    'twelve/1': [
      ['One fret is a half step. It sounds tight and close.', { b: 'twelve:1', ring: '5.7 5.8', tab: '5.7:1 5.8:1 5.7:1 5.8:2', bpm: 80 }],
      ['Two frets is a whole step. There is more air in it.', { b: 'twelve:1', ring: '5.3 5.5', tab: '5.3:1 5.5:1 5.3:1 5.5:2', bpm: 80 }],
      ['Put the two sizes in a pattern and you have a scale. Here are whole, whole, half.', { b: 'twelve:1', tab: '5.3:1 5.5:1 5.7:1 5.8:2', bpm: 84 }]],
    'ruler/0': [
      ['There are twelve notes. A scale picks some of them and skips the rest.', { b: 'twelve:1', tab: '5.3:.5 5.4:.5 5.5:.5 5.6:.5 5.7:.5 5.8:.5 5.9:.5 5.10:1', bpm: 84 }],
      ['Here is C major walking up one string. You have known this tune since you were small.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [], { type: 'major' }), tab: '5.3:1 5.5:1 5.7:1 5.8:1 5.10:1 5.12:1 5.14:1 5.15:2', bpm: 84 }],
      ['Most steps are two frets. The step from 3 to 4 is only one.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [3, 4], { type: 'major' }), ring: '5.7 5.8', tab: '5.3:1 5.5:1 5.7:1 5.8:2', bpm: 84 }],
      ['The other small step is 7 to 8, and 8 is home again.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [7, 8], { type: 'major' }), ring: '5.14 5.15', tab: '5.14:1 5.15:2', bpm: 70 }]],
    'ruler/1': [
      ['Same steps, new starting note. From G: whole, whole, half.', { b: 'string:G:major:0', lab: 'name', see: ruler('G', [], { type: 'major' }), tab: '6.3:1 6.5:1 6.7:1 6.8:2', bpm: 84 }],
      ['Whole, whole, whole, half, and you are back on G.', { b: 'string:G:major:0', lab: 'name', see: ruler('G', [], { type: 'major' }), tab: '6.8:1 6.10:1 6.12:1 6.14:1 6.15:2', bpm: 84 }],
      ['The steps landed on F sharp instead of F. That is the only reason keys have sharps in them.', { b: 'string:G:major:0', lab: 'name', see: ruler('G', [7], { type: 'major' }), ring: '6.14', tab: '6.14:2 6.15:2', bpm: 80 }]],
    'ruler/2': [
      ['Give each note a number. 1 is the root, the note that feels like home.', { b: 'scale:C:major:1', lab: 'deg', see: ruler('C', [1], { type: 'major' }), ring: '6.8', tab: '6.8:2', bpm: 72 }],
      ['The same notes, but across the strings, inside one small window.', { b: 'scale:C:major:1', lab: 'deg', see: ruler('C', [], { type: 'major' }), tab: '6.8:.5 6.10:.5 5.7:.5 5.8:.5 5.10:.5 4.7:.5 4.9:.5 4.10:1.5', bpm: 66 }],
      ['Stop on 7 and it begs to go on. Stop on 1 and it can rest.', { b: 'scale:C:major:1', lab: 'deg', see: ruler('C', [7, 8], { type: 'major' }), tab: '5.10:1 4.7:1 4.9:3 4.10:3', bpm: 84 }]],
    'majmin/0': [
      ['Start on the root, C. Count up four frets. This is a major third. Bright.', { b: 'pick:C:5.3 5.7:A major third, four frets', lab: 'deg', see: ruler('C', [1, 3], { type: 'major' }), tab: '5.3:1 5.7:3', bpm: 76 }],
      ['Now count only three. This is a minor third. Darker.', { b: 'pick:C:5.3 5.6:A minor third, three frets', lab: 'deg', see: ruler('C', [1, 3], { type: 'minor' }), tab: '5.3:1 5.6:3', bpm: 76 }],
      ['Bright, then dark. Everything else about major and minor grows out of this one fret.', { b: 'pick:C:5.3 5.6 5.7:Three frets, or four', lab: 'deg', tab: '5.3:1 5.7:2 5.3:1 5.6:3', bpm: 76 }]],
    'majmin/1': [
      ['Here is A. The gold note is its third, C sharp.', { ch: 'A', lab: 'name', hits: [[4, 2]], st: 1 }],
      ['Here is A minor. The gold note slid down one fret, to C. The others stayed put.', { ch: 'Am', lab: 'name', hits: [[4, 1]], st: 1 }],
      ['Watch only the gold dot.', { mv: ['A', 'Am'], n: 3, lab: 'name' }],
      ['It is the same story with E and E minor.', { mv: ['E', 'Em'], n: 2, lab: 'name' }]],
    'majmin/2': [
      ['One word, three sizes. A major chord has the major third inside it.', { ch: 'G', lab: 'deg', st: 1 }],
      ['A major scale has the major third as its third note.', { b: 'string:G:major:0', lab: 'deg', see: ruler('G', [3], { type: 'major' }), tab: '6.3:1 6.5:1 6.7:2', bpm: 80 }],
      ['A song in a major key keeps coming home to a major chord.', { chs: ['G', 'C', 'D', 'G'], pat: 'D-D-D-DU', bpm: 96, band: 1 }],
      ['And a song in a minor key comes home to a minor one, with major chords along the way.', { chs: ['Em', 'C', 'D', 'Em'], pat: 'D-D-D-DU', bpm: 96, band: 1 }]],
    'minscale/0': [
      ['Here is C major again.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [], { type: 'major' }), tab: '5.3:.5 5.5:.5 5.7:.5 5.8:.5 5.10:.5 5.12:.5 5.14:.5 5.15:1.5', bpm: 84 }],
      ['Slide 3, 6 and 7 down one fret each. Now it is C minor.', { b: 'string:C:minor:1', lab: 'deg', see: ruler('C', [3, 6, 7], { type: 'minor' }), tab: '5.3:.5 5.5:.5 5.6:.5 5.8:.5 5.10:.5 5.11:.5 5.13:.5 5.15:1.5', bpm: 84 }],
      ['That is all a flat in front of a number means. One fret lower than the major scale.', { b: 'string:C:minor:1', lab: 'deg', see: ruler('C', [3, 6, 7], { type: 'minor' }), ring: '5.6 5.11 5.13', tab: '5.6:1 5.11:1 5.13:2', bpm: 80 }]],
    'minscale/1': [
      ['A minor, along the G string. Whole, half, whole, whole.', { b: 'string:A:minor:3', lab: 'name', see: ruler('A', [], { type: 'minor' }), tab: '3.2:1 3.4:1 3.5:1 3.7:1 3.9:2', bpm: 84 }],
      ['Then half, whole, whole, and home.', { b: 'string:A:minor:3', lab: 'name', see: ruler('A', [], { type: 'minor' }), tab: '3.9:1 3.10:1 3.12:1 3.14:2', bpm: 84 }]],
    'hearit/0': [
      ['First one is major.', { ch: 'E', st: 1 }], ['This one is minor.', { ch: 'Em', st: 1 }],
      ['Listen past the loudness and the low strings. There is one note in the middle that smiles or frowns.', { mv: ['E', 'Em'], n: 2, lab: 'deg' }]],
    'hearit/1': [
      ['In a melody, wait for the third note. This is major.', { b: 'string:C:major:1', lab: 'deg', tab: '5.3:1 5.5:1 5.7:2 5.8:1 5.10:2', bpm: 100 }],
      ['And this is minor.', { b: 'string:C:minor:1', lab: 'deg', tab: '5.3:1 5.5:1 5.6:2 5.8:1 5.10:2', bpm: 100 }]],
    'penta/0': [
      ['Seven notes. Look at the two tight spots: 3 to 4, and 7 to 8.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [3, 4, 7, 8], { type: 'major' }), ring: '5.7 5.8 5.14 5.15', tab: '5.7:1 5.8:1 5.14:1 5.15:2', bpm: 80 }],
      ['Take out the 4 and the 7, and the tight spots are gone. Five notes left.', { b: 'string:C:majPent:1', lab: 'deg', see: ruler('C', [], { type: 'majPent' }), tab: '5.3:.5 5.5:.5 5.7:.5 5.10:.5 5.12:.5 5.15:1.5', bpm: 84 }],
      ['Penta means five. That is C major pentatonic: 1, 2, 3, 5, 6.', { b: 'string:C:majPent:1', lab: 'deg', see: ruler('C', [1, 2, 3, 5, 6], { type: 'majPent' }), tab: '5.15:.5 5.12:.5 5.10:.5 5.7:.5 5.5:.5 5.3:1.5', bpm: 84 }]],
    'penta/1': [
      ['Listen to how little can go wrong. I am only using the five notes.', { b: 'scale:G:majPent:5', chs: ['G', 'D', 'Em', 'C'], pat: 'D-DU-UDU', band: 1, bpm: 84, tab: '3.2:.5 2.0:.5 2.3:1 1.0:1 2.3:1 | 2.0:.5 2.3:.5 3.2:1 -:2 | 1.0:.5 2.3:.5 2.0:3 | 3.0:.5 3.2:.5 2.0:.5 3.0:2.5' }]],
    'pentminor/0': [
      ['Now the minor scale. Its tight spots are 2 to flat 3, and 5 to flat 6.', { b: 'string:C:minor:1', lab: 'deg', see: ruler('C', [2, 3, 5, 6], { type: 'minor' }), ring: '5.5 5.6 5.10 5.11', tab: '5.5:1 5.6:1 5.10:1 5.11:2', bpm: 80 }],
      ['Take out the 2 and the flat 6. This is C minor pentatonic.', { b: 'string:C:minPent:1', lab: 'deg', see: ruler('C', [], { type: 'minPent' }), tab: '5.3:.5 5.6:.5 5.8:.5 5.10:.5 5.13:.5 5.15:1.5', bpm: 84 }],
      ['It still has the flat 3 in it, so it still sounds minor.', { b: 'string:C:minPent:1', lab: 'deg', see: ruler('C', [1, 3], { type: 'minPent' }), tab: '5.6:1 5.3:2', bpm: 80 }]],
    'pentminor/1': [
      ['The same five numbers, starting from A, laid across the strings.', { b: 'scale:A:minPent:1', lab: 'deg', see: ruler('A', [], { type: 'minPent' }), tab: '6.5:1 6.8:1 5.5:1 5.7:1 4.5:1 4.7:2', bpm: 84 }],
      ['1, flat 3, 4, 5, flat 7, then 1 again. The box just keeps repeating them.', { b: 'scale:A:minPent:1', lab: 'deg', see: ruler('A', [], { type: 'minPent' }), tab: '4.7:.5 3.5:.5 3.7:.5 2.5:.5 2.8:.5 1.5:1.5', bpm: 76 }]],
    'relative/0': [
      ['Here is C major, starting from C.', { b: 'scale:C:major:0', see: ruler('C', [1]), tab: '5.3:.5 5.5:.5 4.2:.5 4.3:.5 4.5:.5 3.2:.5 3.4:.5 3.5:1.5', bpm: 84 }],
      ['Start the same seven notes from A, the sixth one, and it turns into A minor.', { b: 'scale:A:minor:0', see: ruler('C', [6]), tab: '5.0:.5 5.2:.5 5.3:.5 4.0:.5 4.2:.5 4.3:.5 3.0:.5 3.2:1.5', bpm: 84 }],
      ['The quick way: three frets down from the major root. From C at fret 8 to A at fret 5.', { b: 'all:A', ring: '6.5', see: ruler('C', [6]), tab: '6.5:2', bpm: 72 }]],
    'relative/1': [
      ['This is A minor pentatonic. Home is at fret 5.', { b: 'scale:A:minPent:1', lab: 'name', see: ruler('A', [], { type: 'minPent' }), ring: '6.5 4.7 1.5', tab: '3.7:.5 3.5:.5 4.5:.5 4.7:2~', bpm: 80 }],
      ['Touch nothing, and call fret 8 home instead. Now it is C major pentatonic.', { b: 'scale:C:majPent:5', lab: 'name', see: ruler('C', [], { type: 'majPent' }), ring: '6.8 3.5 1.8', tab: '2.5:.5 3.7:.5 4.7:.5 3.5:2~', bpm: 80 }]],
    'relative/2': [
      ['The same four chords can feel like either one. Here, A minor is home.', { chs: ['Am', 'F', 'C', 'G'], pat: 'D-DU-UDU', bpm: 84, see: fam('A', 'minor', []), band: 1 }],
      ['Start from C and home moves with you.', { chs: ['C', 'G', 'Am', 'F'], pat: 'D-DU-UDU', bpm: 84, see: fam('C', 'major', []), band: 1 }]],
    'whichpent/0': [
      ['Home is G major. With G major pentatonic, it sits right in.', { b: 'scale:G:majPent:5', chs: ['G', 'C'], pat: 'D-DU-UDU', band: 1, bpm: 88, tab: '3.2:.5 2.0:.5 2.3:1 1.0:1 2.3:1 | 2.0:.5 3.2:.5 3.0:3' }],
      ['With G minor pentatonic, the flat 3 argues with the chord.', { b: 'scale:G:minPent:1', chs: ['G', 'C'], pat: 'D-DU-UDU', band: 1, bpm: 88, tab: '3.3:2 2.3:1 3.3:1 | 3.5:.5 3.3:.5 4.5:3' }]],
    'whichpent/1': [
      ['Home is A minor, so reach for A minor pentatonic.', { b: 'scale:A:minPent:1', chs: ['Am', 'G', 'F', 'Am'], pat: 'D-DU-UDU', band: 1, bpm: 88, tab: '3.5:.5 3.7:.5 2.5:1 2.8:1 2.5:1 | 3.7:.5 3.5:.5 4.5:3 | 3.5:1 2.5:1 3.5:2 | 3.7:.5 3.5:.5 4.7:3~' }]],
    'whichpent/2': [
      ['Look inside A7. Its third is C sharp, a major third.', { ch: 'A7', lab: 'name', part: '3', hits: [[4, 2]], st: 1 }],
      ['A minor pentatonic has a plain C. On paper that is wrong. Listen.', { b: 'scale:A:minPent:1', lab: 'name', chs: ['A7', 'A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 84, tab: '3.5:1 4.7:.5 3.5:.5 3.7:1 3.5:1 | 2.5:.5 3.7:.5 3.5:.5 4.7:2~ -:.5' }]],
    'checkup/0': [
      ['Quick recap. One fret is a half step, two is a whole step.', { b: 'twelve:1', tab: '5.3:1 5.4:2 5.3:1 5.5:2', bpm: 90 }],
      ['Four frets to the third is major. Three is minor.', { mv: ['A', 'Am'], n: 1, lab: 'deg' }],
      ['Seven notes make a scale. Leave out two and you have pentatonic.', { b: 'string:C:majPent:1', lab: 'deg', see: ruler('C', [], { type: 'majPent' }), tab: '5.3:.5 5.5:.5 5.7:.5 5.10:.5 5.12:.5 5.15:1.5', bpm: 84 }]],
    'names/0': [
      ['Start on the open low E. The next natural note is F, only one fret up.', { b: 'natural:0', tab: '6.0:1 6.1:2', bpm: 70 }],
      ['F to G is two frets. G to A is two. A to B is two.', { b: 'natural:0', tab: '6.1:1 6.3:1 6.5:1 6.7:2', bpm: 70 }],
      ['B to C is one again, the only other close pair. Then D, then E at fret 12.', { b: 'natural:0', tab: '6.7:1 6.8:1 6.10:1 6.12:2', bpm: 70 }]],
    'names/1': [
      ['The A string follows the same rule. A to B is two frets, then B to C is one.', { b: 'natural:1', tab: '5.0:1 5.2:1 5.3:2', bpm: 70 }],
      ['C, D, E, then E to F is one fret. Then G, and A again at fret 12.', { b: 'natural:1', tab: '5.3:1 5.5:1 5.7:1 5.8:1 5.10:1 5.12:2', bpm: 78 }],
      ['Use the pearl dots as signposts. D is at 5, E is at 7.', { b: 'natural:1', ring: '5.5 5.7', tab: '5.5:1 5.7:2', bpm: 70 }]],
    'dots/0': [
      ['Low E string. The first three dots are G, A, B.', { b: 'fret:3 5 7', ring: '6.3 6.5 6.7', tab: '6.3:1 6.5:1 6.7:2', bpm: 76 }],
      ['A string. The same three dots are C, D, E.', { b: 'fret:3 5 7', ring: '5.3 5.5 5.7', tab: '5.3:1 5.5:1 5.7:2', bpm: 76 }],
      ['The high E string is a free gift. It is the low one again: G, A, B.', { b: 'fret:3 5 7', ring: '1.3 1.5 1.7', tab: '1.3:1 1.5:1 1.7:2', bpm: 76 }]],
    'dots/1': [
      ['Say you want C on the low string. Go to B at the third dot. C is one fret up.', { b: 'natural:0', ring: '6.7', tab: '6.7:1 6.8:2', bpm: 72 }],
      ['Want F? Go to G at the first dot, and step back two.', { b: 'natural:0', ring: '6.3', tab: '6.3:1 6.1:2', bpm: 72 }]],
    'fiveseven/0': [
      ['Fret 5 of one string is the next string, open. You have been tuning with this for years.', { b: 'fret:0 5', ring: '6.5 5.0', tab: '6.5:2 5.0:2', bpm: 76 }],
      ['The odd one out is the G string. Its match for open B is at fret 4.', { b: 'fret:0 4 5', ring: '3.4 2.0', tab: '3.4:2 2.0:2', bpm: 76 }],
      ['So fret 5 reads A, D, G, C, E, A. Not one sharp or flat.', { b: 'fret:5', tab: '6.5:1 5.5:1 4.5:1 3.5:1 2.5:1 1.5:2', bpm: 76 }],
      ['Fret 10 is just as clean: D, G, C, F, A, D.', { b: 'fret:5 10', tab: '6.10:1 5.10:1 4.10:1 3.10:1 2.10:1 1.10:2', bpm: 76 }],
      ['And fret 12 is your open strings again.', { b: 'fret:5 10 12', tab: '6.12:1 5.12:1 4.12:1 3.12:1 2.12:1 1.12:2', bpm: 76 }]],
    'fiveseven/1': [
      ['B and E sit side by side at fret 7. C and F are right above them.', { b: 'fret:7 8', ring: '6.7 5.7 6.8 5.8', tab: '6.7:1 6.8:1 5.7:1 5.8:2', bpm: 76 }],
      ['That little square slides. Here it is again, on the next two strings.', { b: 'fret:2 3', ring: '5.2 4.2 5.3 4.3', tab: '5.2:1 5.3:1 4.2:1 4.3:2', bpm: 76 }]],
    'octaves/0': [
      ['Here is A on the low E string, fret 5.', { b: 'all:A', tab: '6.5:2', bpm: 70, ring: '6.5' }],
      ['Go two strings thinner and two frets higher. Same note, one octave up.', { b: 'all:A', hold: { 1: '6.5', 3: '4.7' }, ring: '6.5 4.7', tab: '6.5:1 4.7:2', bpm: 70 }],
      ['The same move works from the A string.', { b: 'all:A', ring: '5.12 3.14', tab: '5.12:1 3.14:2', bpm: 70 }]],
    'octaves/1': [
      ['From the D string, go two strings thinner and three frets up.', { b: 'all:C', ring: '4.10 2.13', tab: '4.10:1 2.13:2', bpm: 70 }],
      ['From the G string, it is the same move.', { b: 'all:C', ring: '3.5 1.8', tab: '3.5:1 1.8:2', bpm: 70 }],
      ['Chain the jumps. Low E at 8, D at 10, B at 13. All of them are C.', { b: 'all:C', ring: '6.8 4.10 2.13', tab: '6.8:1 4.10:1 2.13:2', bpm: 70 }]],
    'octaves/2': [
      ['Say I ask for C. You know it on the A string, fret 3.', { b: 'all:C', ring: '5.3', tab: '5.3:2', bpm: 70 }],
      ['Two strings over, two frets up, there is another one.', { b: 'all:C', ring: '3.5', tab: '5.3:1 3.5:2', bpm: 70 }],
      ['And from there, two strings over and three up.', { b: 'all:C', ring: '1.8', tab: '3.5:1 1.8:2', bpm: 70 }]],
    'sixty/0': [
      ['Today is a C day. One C on every string.', { b: 'all:C', ring: '6.8 5.3 4.10 3.5 2.1 1.8', tab: '6.8:1 5.3:1 4.10:1 3.5:1 2.1:1 1.8:2', bpm: 72 }],
      ['Say the name out loud each time you land. That is the part that makes it stick.', { b: 'all:C', tab: '1.8:1 2.1:1 3.5:1 4.10:1 5.3:1 6.8:2', bpm: 72 }]],
    'power/0': [
      ['The root at fret 5, and two more notes two frets up. That is A 5.', { ch: 'A5', v: '6th-string root', st: 1 }],
      ['Just root and fifth. No gold dot, so it is neither major nor minor.', { ch: 'A5', v: '6th-string root', each: 1, lab: 'deg' }],
      ['Keep the shape locked and slide it. The lowest red dot names the chord.', { mv: ['G5', 'A5', 'C5', 'A5'], v: '6th-string root', n: 1, ms: 800 }]],
    'power/1': [
      ['All downstrokes, steady as a clock, and only on the strings you are holding.', { ch: 'A5', v: '6th-string root', chs: ['A5'], pat: 'DDDDDDDD', bpm: 80 }],
      ['Now move it. Loosen your grip to slide, then press again when you arrive.', { chs: ['A5', 'C5', 'D5', 'C5'], v: '6th-string root', pat: 'DDDDDDDD', bpm: 88, band: 1 }]],
    'barre/0': [
      ['Start with an open E. The nut is holding three of the strings for you.', { ch: 'E', st: 1 }],
      ['Move the whole thing up three frets, with a bar across fret 3 in place of the nut. Now it is G.', { mv: ['E', 'G'], vs: ['Open', 'E shape'], n: 2 }],
      ['Check each string. The ones the bar holds alone are the first to go quiet.', { ch: 'G', v: 1, each: 1 }],
      ['Slide the whole thing. Fret 1 is F, fret 3 is G, fret 5 is A.', { mv: ['F', 'G', 'A'], v: 'E shape', n: 1, ms: 900 }]],
    'barre/1': [
      ['This is open A. Same trick again.', { ch: 'A', st: 1 }],
      ['Bar fret 3, with the A shape two frets above it. The root is on the A string, so this is C.', { ch: 'C', v: 1, st: 1, see: 'chord' }],
      ['Slide it. Fret 2 is B, fret 3 is C, fret 5 is D.', { mv: ['B', 'C', 'D'], v: 'A shape', n: 1, ms: 900 }]],
    'build/0': [
      ['Take the scale. Keep 1, skip 2, keep 3, skip 4, keep 5.', { b: 'scale:C:major:1', lab: 'deg', see: ruler('C', [1, 3, 5]), tab: '6.8:1 5.7:1 5.10:2', bpm: 70 }],
      ['Play those three together and you have C major. That is all a chord is.', { ch: 'C', lab: 'deg', see: ruler('C', [1, 3, 5], { name: 'C' }), st: 1 }],
      ['Your strings just repeat them: 1, 3, 5, 1, 3.', { ch: 'C', lab: 'deg', each: 1 }]],
    'build/1': [
      ['Here is A major. The gold note is the 3.', { ch: 'A', lab: 'deg', see: ruler('A', [1, 3, 5], { name: 'A' }), st: 1 }],
      ['Lower the 3 by one fret and it turns minor. One note, a completely different mood.', { ch: 'Am', lab: 'deg', see: ruler('A', [1, 3, 5], { flat: [3], name: 'Am' }), st: 1 }],
      ['Hear them side by side.', { mv: ['A', 'Am'], n: 2, lab: 'deg' }]],
    'build/2': [
      ['Now add a fourth note, the 7, lowered by one fret. It is called the flat 7.', { ch: 'A7', lab: 'deg', see: ruler('A', [1, 3, 5, 7], { flat: [7], name: 'A7' }), st: 1 }],
      ['It sounds unfinished. It wants to fall into the next chord. Listen: A7, then D.', { mv: ['A7', 'D'], n: 2 }]],
    'family/0': [
      ['Stack every other note, starting from each note of the G scale. You get seven chords.', { ch: 'G', see: fam('G', 'major', []), st: 1 }],
      ['1, 4 and 5 come out major. They carry most songs.', { mv: ['G', 'C', 'D'], n: 1, see: fam('G', 'major', [0, 3, 4]) }],
      ['2, 3 and 6 come out minor. They add the shade.', { mv: ['Am', 'Bm', 'Em'], n: 1, see: fam('G', 'major', [1, 2, 5]) }]],
    'family/1': [
      ['They sound right together because they share the same seven notes.', { b: 'scale:G:major:0', see: fam('G', 'major', [0, 1, 2, 3, 4, 5]) }],
      ['So you can wander between them and it still makes sense.', { chs: ['G', 'Em', 'Am', 'D'], pat: 'D-D-D-DU', bpm: 88, see: fam('G', 'major', []), band: 1 }]],
    'numbers/0': [
      ['Number the chords in the key of G. 1 is G, 5 is D, 6 is E minor, 4 is C.', { ch: 'G', see: fam('G', 'major', [0, 4, 5, 3]), st: 1 }],
      ['Play 1, 5, 6, 4 and you will recognize a hundred songs.', { chs: ['G', 'D', 'Em', 'C'], pat: 'D-DU-UDU', bpm: 84, see: fam('G', 'major', []), band: 1 }]],
    'numbers/1': [
      ['Same numbers, new key. In C, 1 is C, 5 is G, 6 is A minor, 4 is F.', { ch: 'C', see: fam('C', 'major', [0, 4, 5, 3]), st: 1 }],
      ['Different chords, same song.', { chs: ['C', 'G', 'Am', 'F'], pat: 'D-DU-UDU', bpm: 84, see: fam('C', 'major', []), band: 1 }]],
    'fifth/0': [
      ['Count up the scale from C, and stop on five.', { b: 'string:C:major:1', lab: 'deg', see: ruler('C', [1, 5], { type: 'major' }), tab: '5.3:1 5.5:1 5.7:1 5.8:1 5.10:3', bpm: 84 }],
      ['That is G, seven frets up. The same G is one string over, two frets up.', { b: 'pick:C:5.3 5.10 4.5:The fifth of C is G, in two places', lab: 'name', see: ruler('C', [1, 5], { type: 'major' }), tab: '5.10:2 4.5:2', bpm: 76 }],
      ['Play the two together and you have a power chord.', { ch: 'C5', v: '5th-string root', lab: 'deg', st: 1 }]],
    'fifth/1': [
      ['From C, up a fifth is G. From G, up a fifth is D.', { b: 'pick:C:6.1 5.3 4.5 3.7 2.10 1.12:A staircase of fifths', lab: 'name', see: wheel('C', ['C', 'G', 'D']), tab: '5.3:1 4.5:1 3.7:2', bpm: 70 }],
      ['Start one lower, on F, and climb the whole staircase: F, C, G, D, A, E.', { b: 'pick:C:6.1 5.3 4.5 3.7 2.10 1.12:A staircase of fifths', lab: 'name', see: wheel('', ['F', 'C', 'G', 'D', 'A', 'E']), tab: '6.1:1 5.3:1 4.5:1 3.7:1 2.10:1 1.12:2', bpm: 66 }]],
    'circle/0': [
      ['Put C at the top. Every step clockwise is up a fifth.', { mv: ['C', 'G', 'D', 'A', 'E'], n: 1, ms: 700, see: wheel('', []) }],
      ['Every step the other way is up a fourth.', { mv: ['C', 'F', 'Bb'], n: 1, ms: 700, see: wheel('', []) }],
      ['The inner ring holds the minor twins. Under C is A minor. Under G is E minor.', { mv: ['C', 'Am', 'G', 'Em'], n: 1, ms: 700, see: wheel('', ['C', 'Am', 'G', 'Em']) }]],
    'circle/1': [
      ['F, C, G, D, A, E, B. Father Charles Goes Down And Ends Battle.', { b: 'pick:C:6.1 5.3 4.5 3.7 2.10 1.12 2.0:F, C, G, D, A, E, B', lab: 'name', see: wheel('', ['F', 'C', 'G', 'D', 'A', 'E', 'B']), tab: '6.1:1 5.3:1 4.5:1 3.7:1 2.10:1 1.12:2', bpm: 66 }],
      ['Your open strings are on it too. E, A, D, G go the other way round, a fourth at a time.', { b: 'open', see: wheel('', ['E', 'A', 'D', 'G']), tab: '6.0:1 5.0:1 4.0:1 3.0:2', bpm: 70 }]],
    'sharps/0': [
      ['C major. All plain letters.', { b: 'scale:C:major:0', lab: 'name', see: wheel('C', [], { mid: 'C', sub: 'no sharps' }), tab: '5.3:.5 5.5:.5 4.2:.5 4.3:.5 4.5:.5 3.2:.5 3.4:.5 3.5:1.5', bpm: 96 }],
      ['One step clockwise, G major. One sharp, F sharp.', { b: 'scale:G:major:0', lab: 'name', see: wheel('G', [], { mid: 'G', sub: '1 sharp' }), ring: '4.4', tab: '4.4:1 4.5:2', bpm: 80 }],
      ['Another step, D major. It keeps F sharp and adds C sharp.', { b: 'scale:D:major:0', lab: 'name', see: wheel('D', [], { mid: 'D', sub: '2 sharps' }), ring: '4.4 5.4', tab: '4.4:1 5.4:1 5.5:2', bpm: 80 }],
      ['Go the other way from C and you collect flats. F major has one, B flat.', { b: 'scale:F:major:0', lab: 'name', see: wheel('F', [], { mid: 'F', sub: '1 flat' }), ring: '3.3', tab: '3.2:1 3.3:2', bpm: 80 }]],
    'sharps/1': [
      ['The new sharp is always note 7, one fret below the root. In G, it is F sharp.', { b: 'string:G:major:0', lab: 'name', see: ruler('G', [7, 8], { type: 'major' }), ring: '6.14 6.15', tab: '6.14:1 6.15:2', bpm: 76 }],
      ['In D, it is C sharp.', { b: 'string:D:major:1', lab: 'name', see: ruler('D', [7, 8], { type: 'major' }), ring: '5.4 5.5', tab: '5.4:1 5.5:2', bpm: 76 }]],
    'neighbors/0': [
      ['Pick a key. Say G.', { ch: 'G', st: 1, see: wheel('G', []) }],
      ['Its neighbors are C and D. Those are the 4 and the 5.', { mv: ['G', 'C', 'D', 'G'], n: 1, ms: 800, see: wheel('G', ['C', 'G', 'D']) }],
      ['Right below them are A minor, E minor and B minor. Six chords that get along.', { mv: ['Am', 'Em', 'Bm', 'G'], n: 1, ms: 800, see: wheel('G', ['C', 'G', 'D', 'Am', 'Em', 'Bm']) }],
      ['Turn it to any other key and the same block works. Here it is for A.', { mv: ['A', 'D', 'E', 'F#m'], n: 1, ms: 800, see: wheel('A', ['D', 'A', 'E', 'Bm', 'F#m', 'C#m']) }]],
    'neighbors/1': [
      ['Watch it stay inside the block.', { chs: ['G', 'Em', 'C', 'D'], pat: 'D-DU-UDU', bpm: 88, band: 1, see: wheel('', ['C', 'G', 'D', 'Am', 'Em', 'Bm']) }]],
    'circleplay/0': [
      ['The 1 is here, G at fret 3. The 4 is the same fret, one string over.', { b: 'pick:G:6.3 5.3 5.5:1, 4 and 5 in G', lab: 'deg', see: wheel('G', ['C', 'G', 'D']), ring: '6.3 5.3', tab: '6.3:1 5.3:2', bpm: 76 }],
      ['The 5 is two frets above the 4.', { b: 'pick:G:6.3 5.3 5.5:1, 4 and 5 in G', lab: 'deg', see: wheel('G', ['C', 'G', 'D']), ring: '5.5', tab: '5.3:1 5.5:2', bpm: 76 }],
      ['Slide the same shape up two frets, and you have 1, 4, 5 in A.', { b: 'pick:A:6.5 5.5 5.7:1, 4 and 5 in A', lab: 'deg', see: wheel('A', ['D', 'A', 'E']), tab: '6.5:1 5.5:1 5.7:1 6.5:2', bpm: 76 }]],
    'circleplay/1': [
      ['Each chord falls into the next one, counterclockwise, until it lands on C.', { chs: ['E7', 'A7', 'D7', 'G7', 'C'], pat: 'D-D-D-DU', bpm: 104, band: 1, see: wheel('', ['E', 'A', 'D', 'G', 'C']) }]],
    'circleplay/2': [
      ['One picture, three uses. How many sharps. Which chords fit. Where a chord wants to go.', { mv: ['G', 'C', 'D', 'G'], n: 1, ms: 700, see: wheel('G', ['C', 'G', 'D', 'Am', 'Em', 'Bm']) }]],
    'box1/0': [
      ['This is your window, frets 5 to 8.', { b: 'scale:A:minPent:1', ring: '6.5 6.8 5.5 5.7', tab: '6.5:2', bpm: 70 }],
      ['The low E string uses 5 and 8. The next three use 5 and 7. The last two go back to 5 and 8.', { b: 'scale:A:minPent:1', tab: '6.5:1 6.8:1 5.5:1 5.7:2', bpm: 80 }],
      ['Two notes on every string. Watch the whole box go up.', { b: 'scale:A:minPent:1', tab: box, bpm: 72 }]],
    'box1/1': [
      ['The red notes are A. There are three of them in this box.', { b: 'scale:A:minPent:1', lab: 'name', ring: '6.5 4.7 1.5', tab: '6.5:1 4.7:1 1.5:2', bpm: 70 }],
      ['End somewhere else and it hangs in the air.', { b: 'scale:A:minPent:1', tab: '3.7:.5 3.5:.5 4.7:.5 4.5:2', bpm: 76 }],
      ['End on red and it sounds finished.', { b: 'scale:A:minPent:1', tab: '3.7:.5 3.5:.5 4.5:.5 4.7:2~', bpm: 76 }]],
    'blue/0': [
      ['The blue note is squeezed in between the 4 and the 5.', { b: 'scale:A:blues:1', lab: 'deg', ring: '5.6 3.8', tab: '5.5:1 5.6:1 5.7:2', bpm: 80 }],
      ['Stop on it and it sounds wrong.', { b: 'scale:A:blues:1', lab: 'deg', tab: '5.5:.5 5.6:2', bpm: 80 }],
      ['Pass through it and it sounds like the blues.', { b: 'scale:A:blues:1', lab: 'deg', tab: '5.5:.5 5.6:.5h 5.7:.5 4.5:.5 4.7:2~', bpm: 80 }]],
    'blue/1': [
      ['Hammer from fret 5 to fret 6. One pick stroke, two notes.', { b: 'scale:A:blues:1', tab: '5.5:.5 5.6:1.5h', bpm: 72 }],
      ['Then on up to the root, and give it a shake.', { b: 'scale:A:blues:1', tab: '5.5:.5 5.6:.5h 5.7:1 4.5:.5 4.7:2~', bpm: 80 }]],
    'majorpent/0': [
      ['This is the box you know, at fret 5.', { b: 'scale:A:minPent:1', tab: '6.5:.5 6.8:.5 5.5:.5 5.7:.5 4.5:.5 4.7:1.5', bpm: 84 }],
      ['Slide the same shape down three frets, to fret 2. It turns into A major pentatonic.', { b: 'scale:A:majPent:5', tab: '6.2:.5 6.5:.5 5.2:.5 5.4:.5 4.2:.5 4.4:1.5', bpm: 84 }],
      ['The shape is the same, but the red notes moved. Home is now at fret 5 on the low string.', { b: 'scale:A:majPent:5', ring: '6.5 3.2 1.5', tab: '6.5:1 3.2:1 1.5:2', bpm: 72 }]],
    'majorpent/1': [
      ['Over bright chords it sounds like sunshine. Short phrases, with gaps.', { b: 'scale:G:majPent:5', chs: ['G', 'D', 'Em', 'C'], pat: 'D-DU-UDU', band: 1, bpm: 84, tab: '3.2:.5 2.0:.5 2.3:1 -:2 | 2.3:.5 2.0:.5 3.2:1 -:2 | 1.0:1 2.3:1 -:2 | 2.0:.5 3.2:.5 3.0:3' }]],
    'box2/0': [
      ['Remember the right edge of box one?', { b: 'scale:A:minPent:1', ring: '6.8 5.7 4.7 3.7 2.8 1.8' }],
      ['That is the left edge of box two. You already know half of it.', { b: 'scale:A:minPent:2', ring: '6.8 5.7 4.7 3.7 2.8 1.8' }],
      ['The window slides up, and the pattern carries on.', { b: 'scale:A:minPent:2', tab: '6.8:.5 6.10:.5 5.7:.5 5.10:.5 4.7:.5 4.10:.5 3.7:.5 3.9:.5 2.8:.5 2.10:.5 1.8:.5 1.10:1.5', bpm: 76 }]],
    'box2/1': [
      ['Slide from 7 to 9 and watch the whole window move with it.', { b: 'scale:A:minPent:0', tab: '3.7:1 3.9:2/', bpm: 72 }],
      ['Climb in box one, slide, and finish in box two.', { b: 'scale:A:minPent:0', tab: '4.5:.5 4.7:.5 3.5:.5 3.7:.5 3.9:1/ 2.8:.5 2.10:1.5~', bpm: 72 }]],
    'caged/0': [
      ['One chord, C major, in five places. Here is the one you know.', { b: 'caged:C:0', st: 1 }],
      ['Next up the neck, it looks like an A chord.', { b: 'caged:C:1', st: 1 }],
      ['Then like a G.', { b: 'caged:C:2', st: 1 }], ['Then like an E.', { b: 'caged:C:3', st: 1 }],
      ['And then like a D. Always the same three notes.', { b: 'caged:C:4', st: 1 }]],
    'caged/1': [
      ['Here is the chord.', { b: 'caged:C:3', st: 1 }],
      ['And here is the scale around it. The colored dots are the chord you just heard.', { b: 'scale:C:majPent:1', tab: '6.8:.5 5.7:.5 5.10:.5 4.7:.5 4.10:.5 3.9:.5 2.8:1.5', bpm: 80 }],
      ['When you solo, you are decorating a chord you could have strummed.', { b: 'scale:C:majPent:1', tab: '3.9:.5 2.8:.5 2.10:.5 2.8:.5 3.9:.5 4.10:1.5~', bpm: 84 }]],
    'three/0': [
      ['Three notes. That is all you get.', { b: 'pick:A:3.5 3.7 4.7', tab: '3.5:1 3.7:1 4.7:2', bpm: 80 }],
      ['Same three, but with rhythm. And leave a gap, so it can breathe.', { b: 'pick:A:3.5 3.7 4.7', chs: ['A7', 'A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 84, tab: '3.5:.5 3.7:.5 4.7:1 -:2 | 3.5:.5 3.7:.5 4.7:1 -:2' }],
      ['Say it again and change only the ending.', { b: 'pick:A:3.5 3.7 4.7', chs: ['A7', 'A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 84, tab: '3.5:.5 3.7:.5 4.7:1 -:2 | 3.5:.5 3.7:.5 3.5:.5 4.7:1.5~ -:1' }]],
    'answer/0': [
      ['Here is a question. It stops on the blue 5.', { b: 'scale:A:minPent:1', lab: 'deg', ring: '2.5', tab: '4.7:.5 3.5:.5 3.7:.5 2.5:2~', bpm: 80 }],
      ['And here is the answer. It comes home to red.', { b: 'scale:A:minPent:1', lab: 'deg', ring: '4.7', tab: '2.5:.5 3.7:.5 3.5:.5p 4.7:2~', bpm: 80 }]],
    'answer/1': [
      ['I play two bars. You listen.', { b: 'scale:A:minPent:1', chs: ['A7', 'A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 80, tab: '3.5:.5 3.7:.5 4.7:1 -:2 | 3.5:.5 3.7:.5 4.7:1~ -:2' }],
      ['Then you copy me. Same rhythm first. Once that works, change how it ends.', { b: 'scale:A:minPent:1', chs: ['A7', 'A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 80, tab: '3.5:.5 3.7:.5 4.7:1 -:2 | 3.5:.5 3.7:.5 2.5:1~ -:2' }]],
    'touch/0': [
      ['First, hear the target. This is fret 9.', { b: 'pick:A:3.7 3.9', tab: '3.9:2', bpm: 60 }],
      ['Now fret 7. Push the string sideways and the pitch climbs. Watch how far it has to move.', { b: 'pick:A:3.7 3.9', tab: '3.7:3b', bpm: 60 }],
      ['The bend should arrive exactly where fret 9 was. Compare them.', { b: 'pick:A:3.7 3.9', tab: '3.9:2 3.7:3b', bpm: 64 }]],
    'touch/1': [
      ['Vibrato. Play the note, wait, then rock it gently.', { b: 'scale:A:minPent:1', tab: '4.7:4~', bpm: 64 }],
      ['Bend, then let the line fall home, and shake the last note.', { b: 'scale:A:minPent:1', tab: '3.7:1b 2.5:.5 2.8:.5 1.5:1 2.8:.5 2.5:.5 3.7:.5 3.5:.5p 4.7:2~', bpm: 76 }]],
    'target/0': [
      ['Watch the colors. When the chord changes, the good landing notes change with it.', { b: 'scale:A:minPent:1', chs: ['Am', 'F', 'G', 'Am'], pat: 'D-D-D-D-', bpm: 84, color: 1, band: 1 }],
      ['Now I will land on a colored note on beat one, every time.', { b: 'scale:A:minPent:1', chs: ['Am', 'Am', 'F', 'G'], pat: 'D-DU-UDU', bpm: 76, color: 1, band: 1, tab: '4.7:2 3.5:1 3.7:1 | 3.5:2 4.7:2 | 3.5:2 2.5:1 3.5:1 | 3.7:3 4.5:1' }]],
    'sweeten/0': [
      ['This is the minor 3, then the major 3, one fret higher.', { b: 'scale:A:blues:1', ring: '3.5 3.6', tab: '3.5:1 3.6:2', bpm: 76 }],
      ['Hammer from one to the other and land on the root. That is the sound.', { b: 'scale:A:blues:1', tab: '3.5:.25 3.6:.75h 2.5:.5 1.5:2~', bpm: 76 }]],
    'sweeten/1': [
      ['Over A7, use the sweet one.', { b: 'scale:A:blues:1', chs: ['A7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 80, tab: '3.5:.25 3.6:.75h 2.5:.5 4.7:1.5~ -:1' }],
      ['When D7 arrives, go back to the plain one. That note is inside D7.', { b: 'scale:A:blues:1', chs: ['D7'], pat: 'D---D---', style: 'shuffle', band: 1, bpm: 80, tab: '2.5:.5 3.7:.5 3.5:2~ -:1' }]],
    'findkey/0': [
      ['Say a song goes D, A, B minor, G. Which one feels like home?', { mv: ['D', 'A', 'Bm', 'G'], n: 1, ms: 800 }],
      ['Try stopping on A. Not there yet.', { ch: 'A', st: 1 }],
      ['Now stop on D. That is rest.', { ch: 'D', st: 1 }],
      ['Check the family. All four belong to D major, so D is your key.', { ch: 'D', see: fam('D', 'major', [0, 4, 5, 3]) }]],
    'findkey/1': [
      ['Give me a recording and I listen for the beat and the chords. Then I work out the key.', { b: 'scale:G:major:0', see: { song: 1 } }],
      ['You get the chords one by one, then the hard changes, then the song in pieces.', { chs: ['G', 'C'], pat: 'D-D-D-DU', bpm: 88, see: { song: 2 }, band: 1 }]],
    'whole/0': [
      ['Take a song in pieces. One piece, slowly, until it is boring.', { ch: 'Am', see: { map: { n: 16, on: [0, 1, 2, 3] } }, mv: ['Am', 'C', 'D', 'F'], n: 1, ms: 700 }],
      ['Then join it to the next one, and work on the join.', { ch: 'F', see: { map: { n: 16, on: [3, 4] } }, mv: ['F', 'Am'], n: 2, ms: 700 }],
      ['And learn the last bar. A song you can end is a song you can play for people.', { ch: 'E', see: { map: { n: 16, on: [14, 15] } }, mv: ['E', 'Am'], n: 1 }]],
    'rhythmlead/0': [
      ['First I am the rhythm.', { chs: ['Am', 'Am'], pat: 'D-DU-UDU', bpm: 84, band: 1 }],
      ['Then I step forward. The foot keeps tapping through the switch.', { b: 'scale:A:minPent:1', chs: ['F', 'G'], pat: 'D-D-D-D-', bpm: 84, color: 1, band: 1, tab: '3.5:1 2.5:1 2.8:1 2.5:1 | 3.7:2 3.5:1 4.5:1' }],
      ['And back in on beat one, as if nothing happened.', { chs: ['Am', 'G'], pat: 'D-DU-UDU', bpm: 84, band: 1 }]],
    'own/0': [
      ['Think of it as a story. First four bars: low, short, lots of room.', { b: 'scale:A:blues:1', see: { map: { n: 12, on: [0, 1, 2, 3] } }, tab: '5.7:.5 4.5:.5 4.7:1 -:2 | 5.7:.5 4.5:.5 4.7:1~ -:1', bpm: 88 }],
      ['Next four: the same idea, higher up.', { b: 'scale:A:blues:1', see: { map: { n: 12, on: [4, 5, 6, 7] } }, tab: '3.7:.5 2.5:.5 2.8:1 -:2 | 3.7:.5 2.5:.5 2.8:1~ -:1', bpm: 88 }],
      ['Last four: the high notes and the bend. Then come home to red.', { b: 'scale:A:blues:1', see: { map: { n: 12, on: [8, 9, 10, 11] } }, tab: '3.7:1b 2.8:.5 1.5:.5 1.8:1 1.5:.5 2.8:.5 2.5:.5 3.7:.5 3.5:.5p 4.7:2.5~', bpm: 88 }]],
  };
})();
if (typeof module !== 'undefined') module.exports = Demos;
