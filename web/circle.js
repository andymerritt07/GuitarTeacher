// The circle of fifths: majors outside, their minor twins inside. Used in lessons and on the Keys screen.
const Circle = (() => {
  const T = Theory, MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'], MIN = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'], ORDER = 'FCGDAEB';
  const pt = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  const slice = (i, r0, r1) => { const a = (i - .5) * Math.PI / 6 + .012, b = (i + .5) * Math.PI / 6 - .012; return `M${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`; };
  const spot = c => { const p = T.parseChord(c); if (!p) return null; const minor = /^m(?!aj)/.test(p.q), list = minor ? MIN : MAJ, i = list.findIndex(x => T.parseChord(x).pc === p.pc); return { i, minor, name: list[i] }; };
  // The sharps or flats in a major key, in the order they arrive.
  function signs(root) { const names = T.scaleTones(root, 'major').map(t => t.name).filter(n => n.length > 1), flat = names[0]?.[1] === 'b'; return names.sort((a, b) => (ORDER.indexOf(a[0]) - ORDER.indexOf(b[0])) * (flat ? -1 : 1)); }
  const count = root => { const s = signs(root), n = s.length; return n ? `${n} ${s[0][1] === 'b' ? 'flat' : 'sharp'}${n > 1 ? 's' : ''}` : 'no sharps or flats'; };
  const family = root => { const i = spot(root).i; return { four: MAJ[(i + 11) % 12], five: MAJ[(i + 1) % 12], minors: [MIN[(i + 11) % 12], MIN[i], MIN[(i + 1) % 12]], i }; };
  function svg({ on = [], at = '', mid = '', sub = '', click = false } = {}) {
    const lit = on.map(c => spot(c)?.name), cur = spot(at || 'x')?.name;
    const cell = (c, i, r0, r1, size) => { const [x, y] = pt((r0 + r1) / 2, i * Math.PI / 6).split(' '); return `<g class="cz ${lit.includes(c) ? 'in' : ''} ${c === cur ? 'at' : ''}" data-c="${c}" ${click ? `tabindex="0" role="button" aria-label="${T.pretty(c)}"` : ''}><path d="${slice(i, r0, r1)}"/><text x="${x}" y="${+y + size * .36}" font-size="${c.length > 2 && size < 20 ? 15 : size}">${tight(c)}</text></g>`; };
    return `<svg class="circle" viewBox="-157 -157 314 314" ${click ? '' : 'aria-hidden="true"'}>${MAJ.map((c, i) => cell(c, i, 103, 154, 25)).join('')}${MIN.map((c, i) => cell(c, i, 56, 100, 17)).join('')}<text class="mid" y="${sub ? -2 : 8}" font-size="${mid.length > 4 ? 18 : 24}">${T.pretty(mid)}</text><text class="sub" y="18" font-size="14">${T.pretty(sub)}</text></svg>`;
  }
  const tight = c => c[1] === '#' || c[1] === 'b' ? `${c[0]}<tspan dx="-2">${T.pretty(c).slice(1, 2)}</tspan>${c[2] ? '<tspan dx="-2">m</tspan>' : ''}` : c;
  const hit = (el, c) => { const n = c && spot(c)?.name; el.querySelectorAll('.cz').forEach(e => e.classList.toggle('hit', e.dataset.c === n)); };
  return { MAJ, MIN, spot, signs, count, family, svg, hit };
})();
if (typeof module !== 'undefined') module.exports = Circle;
