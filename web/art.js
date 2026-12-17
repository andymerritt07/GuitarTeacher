// Cover art for songs: small poster compositions drawn from simple shapes.
const Art = (() => {
  const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const p = (d, f, s = '', w = 0) => `<path d="${d}" fill="${f}" ${s ? `stroke="${s}" stroke-width="${w}" stroke-linecap="round"` : ''}/>`;
  const b = (x, y, w, h, f, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" opacity="${o}"/>`;
  const rays = (x, y, n, r, f, a0 = 0, a1 = 360) => Array.from({ length: n }, (_, i) => { const s = (a1 - a0) / n, a = (a0 + i * s) * Math.PI / 180, e = a + s * .5 * Math.PI / 180; return p(`M${x} ${y}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}L${x + r * Math.cos(e)} ${y + r * Math.sin(e)}Z`, f); }).join('');
  const leaf = (x, y, s, a, f) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${p('M0 -30C22 -14 22 14 0 30C-22 14 -22 -14 0 -30Z', f)}<path d="M0 -24V36" stroke="#0004" stroke-width="2.5"/></g>`;
  const rings = (x, y, rs, fs) => rs.map((r, i) => c(x, y, r, fs[i % fs.length])).join('');
  const star = (x, y, r, f) => p('M' + Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, k = i % 2 ? r * .42 : r; return `${x + k * Math.cos(a)} ${y + k * Math.sin(a)}`; }).join('L') + 'Z', f);
  const A = {
    saints: ['#123a5c', () => rings(120, 92, [100, 80, 60, 40, 20], ['#f3b43f', '#123a5c', '#e2572f', '#123a5c', '#f7ead0'])],
    ode: ['#f0b53c', () => [0, 1, 2, 3, 4, 5, 6].map(i => c(26 + i * 31, [104, 104, 82, 60, 60, 82, 104][i], 14, i % 3 === 1 ? '#f7ead0' : '#a92a1d')).join('')],
    grace: ['#f4d7a1', () => rays(120, 150, 15, 230, '#eda23e', 180, 360) + c(120, 150, 46, '#d1432b') + b(0, 150, 240, 90, '#5f2436')],
    susanna: ['#8fc9d6', () => c(178, 56, 28, '#f7c64a') + p('M0 130Q60 80 130 128T240 110V240H0Z', '#4f9a6a') + p('M0 165Q90 110 170 158T240 150V240H0Z', '#1f5d4b')],
    auld: ['#1d1f4e', () => rays(120, 84, 22, 74, '#f3b43f') + c(120, 84, 34, '#1d1f4e') + rays(120, 84, 12, 28, '#f5e6cc') + rays(44, 48, 10, 26, '#e2572f') + rays(204, 130, 10, 24, '#6bb7d6')],
    auralee: ['#d9e3c0', () => leaf(70, 88, 1.5, -28, '#5d8a4a') + leaf(124, 72, 1.7, 8, '#d98b2b') + leaf(180, 96, 1.5, 34, '#a8402a')],
    shuffle: ['#16305e', () => Array.from({ length: 12 }, (_, i) => b(22 + (i % 4) * 51, 22 + Math.floor(i / 4) * 44, 43, 36, '0000101100'[i] === '1' || i === 4 || i === 5 ? '#f0b53c' : i === 8 || i === 11 ? '#df4a30' : i === 9 ? '#f0b53c' : '#5fa3dc')).join('')],
    house: ['#e9772e', () => c(120, 98, 70, '#f9cf5f') + p('M58 150V92L120 44L182 92V150Z', '#42161d') + b(106, 104, 28, 46, '#f9cf5f') + b(0, 150, 240, 90, '#42161d')],
    greensleeves: ['#f0e3c4', () => [0, 1, 2, 3, 4, 5].map(i => p(`M-10 ${24 + i * 26}q32 -30 65 0t65 0t65 0t65 0`, 'none', ['#1f6a4e', '#5aa06c'][i % 2], 13)).join('')],
    wild: ['#e23d2c', () => p('M138 8L62 92H112L82 168L182 70H128L158 8Z', '#f8d24d')],
    heaven: ['#23395d', () => p('M86 160V58A34 34 0 0 1 154 58V160Z', '#fbe7b3') + p('M86 160L20 240H220L154 160Z', '#fbe7b3') + b(116, 24, 4, 136, '#23395d', .25) + c(142, 104, 4, '#23395d')],
    letitbe: ['#dfe9ec', () => [['#2d4f73', 72], ['#c8553d', 104], ['#e6a93c', 136], ['#3c7a68', 168]].map(([f, x]) => `<circle cx="${x}" cy="88" r="50" fill="${f}" style="mix-blend-mode:multiply" opacity=".88"/>`).join('')],
    withor: ['#b9a78c', () => c(92, 90, 60, '#2a2320') + c(150, 90, 60, '#f3e6cd') + p('M121 37A60 60 0 0 1 121 143A60 60 0 0 1 121 37Z', '#c5442c')],
    alabama: ['#62b6d1', () => c(120, 116, 62, '#f6c04a') + [0, 1, 2, 3].map(i => b(40, 96 + i * 15, 160, 4 + i * 2, '#62b6d1')).join('') + b(0, 150, 240, 90, '#b3382a')],
    jack: ['#f1c65b', () => p('M104 40H136L214 240H26Z', '#33262c') + [0, 1, 2, 3].map(i => b(119 - i, 52 + i * 30, 3 + i * 2, 16 + i * 3, '#f7ead0')).join('') + c(190, 48, 20, '#d9452d')],
    standby: ['#152a4a', () => c(172, 56, 28, '#f6ecd2') + p('M0 160L70 74L122 136L166 92L240 160V240H0Z', '#37628c') + p('M0 240V150Q120 120 240 158V240Z', '#0c1a30')],
    watch: ['#6d2b4d', () => c(120, 80, 64, '#e98a3a') + p('M96 170L102 60H92V34H102V44H112V34H128V44H138V34H148V60H138L144 170Z', '#2a1025') + b(0, 158, 240, 82, '#2a1025')],
    goode: ['#f3e2bd', () => b(0, 60, 240, 16, '#2b7bb0') + b(0, 84, 240, 16, '#e0482f') + b(0, 108, 240, 16, '#f0ad36') + star(120, 90, 66, '#22201f')],
    thrill: ['#0f2d46', () => `<g fill="none" stroke-width="24"><path d="M82 138A58 58 0 1 1 128 148" stroke="#4f9ed2"/></g>` + c(102, 156, 11, '#e7523a')],
    autumn: ['#8a2f20', () => leaf(60, 56, 1.1, -40, '#f1b13c') + leaf(150, 46, .9, 20, '#e97a2c') + leaf(110, 112, 1.4, 60, '#f6d27a') + leaf(194, 116, 1.1, -14, '#f1b13c') + leaf(36, 136, .8, 10, '#e97a2c')],
  };
  const PAL = [['#234e6b', '#f2b84b', '#e2583a', '#f6e8cc'], ['#7a2438', '#f3c15c', '#f08a4b', '#f8e6c8'], ['#1f5c50', '#f2c14e', '#ec6a3c', '#e8f0d8'], ['#4a2c68', '#f5b74f', '#e8577a', '#f3e3ff']];
  function cover(song, title = true) {
    const own = A[song.id]; let bg, art;
    if (own) [bg, art] = [own[0], own[1]()];
    else {                                              // your songs: a skyline of their own chords or notes
      const h = [...song.id].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7), pal = PAL[h % PAL.length]; bg = pal[0];
      let v = song.bars.length ? song.bars.flatMap(x => x.ch).filter(x => x.c).map(x => Theory.parseChord(x.c)?.pc ?? 0) : (song.mel || []).filter(n => n.n.length).map(n => Theory.midiAt(...n.n[0]) % 12);
      v = v.slice(0, 16); while (v.length && v.length < 12) v = v.concat(v).slice(0, 16);
      const w = 240 / (v.length || 1); art = v.map((n, i) => b(i * w + 2, 150 - 24 - n * 9, w - 4, 24 + n * 9, pal[1 + n % 3])).join('');
    }
    const words = song.title.split(' '), lines = ['']; for (const t of words) { if ((lines[lines.length - 1] + ' ' + t).trim().length > 18) lines.push(t); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + t).trim(); }
    if (lines.length > 2) { lines.length = 2; lines[1] += '…'; }
    const strip = title ? `<rect y="168" width="240" height="72" fill="#1a0c09"/>${lines.map((l, i) => `<text x="14" y="${(lines.length > 1 ? 196 : 210) + i * 24}" font-size="20" fill="#fbeeda" style="font-family:var(--display)">${esc(l.length > 22 ? l.slice(0, 21) + '…' : l)}</text>`).join('')}` : '';
    return `<svg viewBox="0 0 240 ${title ? 240 : 168}" aria-hidden="true"><rect width="240" height="240" fill="${bg}"/>${art}${strip}</svg>`;
  }
  return { cover };
})();
