// The fretboard that is always on screen, chord diagrams, and tab.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const P = s => esc(Theory.pretty(s));
const degClass = d => d === '1' ? 1 : /^[b#]?3$/.test(d) ? 3 : d === '5' ? 5 : 0;

const Board = (() => {
  const W = 1400, NUT = 128, END = 1262, TOP = 40, GAP = 33, H = 246, MID = TOP + GAP * 2.5;
  let spec = { notes: [] }, max = 15, onPick = null, capo = 0;
  const prefs = { label: 'name', lefty: false };
  const el = () => document.getElementById('board');
  const scale = () => (END - 22 - NUT) / (1 - 2 ** (-max / 12));
  const wire = n => NUT + scale() * (1 - 2 ** (-n / 12));
  const fx = x => prefs.lefty ? W - x : x;
  const X = f => fx(f > 0 ? (wire(f - 1) + wire(f)) / 2 + 3 : NUT - 27), Y = s => TOP + (5 - s) * GAP;

  // Geometry for motion.js: fret wires before the left-handed flip, dot centers after it.
  const geo = { W, cx: f => X(f), wire: f => wire(f), y: Y, fx };
  const DEFS = `<defs>
    <linearGradient id="gWood" x2="0" y2="1"><stop offset="0" stop-color="#2d1510"/><stop offset=".14" stop-color="#5a2f22"/><stop offset=".5" stop-color="#4a251b"/><stop offset=".88" stop-color="#572d20"/><stop offset="1" stop-color="#25110d"/></linearGradient>
    <linearGradient id="gFret"><stop offset="0" stop-color="#7d776c"/><stop offset=".4" stop-color="#fffaf0"/><stop offset="1" stop-color="#6b6459"/></linearGradient>
    <linearGradient id="gBrass" x2="0" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".5" stop-color="#d09a48"/><stop offset="1" stop-color="#6e4416"/></linearGradient>
    <linearGradient id="gSteel" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#cfd3d6"/><stop offset="1" stop-color="#70757a"/></linearGradient>
    <radialGradient id="gPearl" cx=".35" cy=".3"><stop offset="0" stop-color="#fffdf4"/><stop offset=".5" stop-color="#cfe0da"/><stop offset="1" stop-color="#b9a9b8"/></radialGradient>
    <radialGradient id="gBurst" gradientUnits="userSpaceOnUse" cx="1440" cy="${MID}" r="262"><stop offset="0" stop-color="#ffc65a"/><stop offset=".42" stop-color="#ee9330"/><stop offset=".7" stop-color="#a93a1a"/><stop offset=".92" stop-color="#3b110c"/><stop offset="1" stop-color="#1c0807"/></radialGradient>
    <linearGradient id="gHead" x2="0" y2="1"><stop offset="0" stop-color="#6a2415"/><stop offset=".5" stop-color="#3a130d"/><stop offset="1" stop-color="#1f0a08"/></linearGradient>
    ${[['1', '#ff7a63', '#d8301f', '#8f160c'], ['3', '#ffe28c', '#f5b52e', '#b87407'], ['5', '#86c8ff', '#2f82cf', '#134a85'], ['0', '#ffffff', '#efe6d6', '#b9a990']].map(([k, a, b, c]) => `<radialGradient id="n${k}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')}
  </defs>`;
  // Rosewood grain: fixed pseudo-random streaks, so it never flickers.
  const GRAIN = (() => { let r = 7, o = ''; const n = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const y = TOP - 12 + n() * (GAP * 5 + 24), x = NUT + n() * (END - NUT - 150), l = 120 + n() * 420; o += `<path d="M${x} ${y}q${l / 2} ${(n() - .5) * 9} ${Math.min(l, END - x)} 0" stroke="${n() > .45 ? '#1d0b07' : '#8a5238'}" stroke-width="${.5 + n() * 1.5}" opacity="${.18 + n() * .3}" fill="none"/>`; } return o; })();

  const $svg = () => el().querySelector('svg');
  function frame() {
    const y0 = TOP - 15, h = GAP * 5 + 30;
    let g = `<path d="M1270 -30C1216 10 1204 60 1204 ${MID}C1204 190 1216 236 1270 290H1440V-30Z" fill="url(#gBurst)" stroke="#f3e3c0" stroke-width="5"/>
      <circle cx="1400" cy="${MID}" r="112" fill="none" stroke="#f7e6bd" stroke-width="2.5"/><circle cx="1400" cy="${MID}" r="102" fill="none" stroke="#2b0e09" stroke-width="13"/><circle cx="1400" cy="${MID}" r="102" fill="none" stroke="#f3d9a0" stroke-width="5" stroke-dasharray="3 7"/><circle cx="1400" cy="${MID}" r="91" fill="#150706" stroke="#f7e6bd" stroke-width="2"/>
      <path d="M${NUT + 4} ${y0 + 4}C96 ${y0 + 2} 84 ${y0 - 14} 60 ${y0 - 18}L-12 ${y0 - 22}V${y0 + h + 22}L60 ${y0 + h + 18}C84 ${y0 + h + 14} 96 ${y0 + h - 2} ${NUT + 4} ${y0 + h - 4}Z" fill="url(#gHead)" stroke="#f3e3c0" stroke-width="2.5"/>
      <rect x="${NUT}" y="${y0}" width="${END - NUT}" height="${h}" fill="url(#gWood)"/>${GRAIN}
      <rect x="${NUT}" y="${y0 - 3}" width="${END - NUT}" height="4" fill="#f3e3c0"/><rect x="${NUT}" y="${y0 + h - 1}" width="${END - NUT}" height="4" fill="#d9c39a"/><rect x="${END - 2}" y="${y0 - 3}" width="4" height="${h + 6}" fill="#f3e3c0"/>`;
    for (const f of [3, 5, 7, 9, 12, 15, 17, 19, 21]) if (f <= max) {
      const x = (wire(f - 1) + wire(f)) / 2 + 3;
      g += (f === 12 ? [TOP + GAP * 1.5, TOP + GAP * 3.5] : [MID]).map(y => `<circle cx="${x}" cy="${y}" r="8.5" fill="url(#gPearl)" opacity=".8"/>`).join('');
    }
    for (let f = 1; f <= max; f++) g += `<rect x="${wire(f) - .5}" y="${y0}" width="6" height="${h}" fill="#0006"/><rect x="${wire(f) - 2}" y="${y0}" width="4.5" height="${h}" rx="2" fill="url(#gFret)"/>`;
    g += `<rect x="${NUT - 5}" y="${y0 - 2}" width="10" height="${h + 4}" rx="2" fill="${capo ? '#17181a' : '#fbf1d9'}" stroke="#0005"/>`;
    for (let s = 0; s < 6; s++) {
      const w = 4.4 - s * .55, px = 26 + (s % 3) * 5;
      g += `<rect x="${px}" y="${Y(s) + 4}" width="${W - px}" height="${w}" fill="#000" opacity=".35"/><g class="string" data-s="${s}"><rect x="${px}" y="${Y(s) - w / 2}" width="${W - px}" height="${w}" fill="url(#${s < 3 ? 'gBrass' : 'gSteel'})"/>${s < 3 ? `<line x1="${px}" x2="${W}" y1="${Y(s)}" y2="${Y(s)}" stroke="#5a3510" stroke-width="${w}" stroke-dasharray="1 2.4" opacity=".4"/>` : ''}</g><circle cx="${px}" cy="${Y(s)}" r="8" fill="url(#gSteel)" stroke="#0007"/><circle cx="${px}" cy="${Y(s)}" r="2.6" fill="#2a1a16"/>`;
    }
    let o = `<g ${prefs.lefty ? `transform="translate(${W} 0) scale(-1 1)"` : ''}>${g}</g>`;
    for (let f = 1; f <= max; f++) o += `<text x="${X(f)}" y="${H - 6}" font-size="14" text-anchor="middle" fill="#f3dcc2" stroke="#2a0f0a" stroke-width="3" paint-order="stroke" opacity="${[3, 5, 7, 9, 12, 15].includes(f) ? 1 : .6}" font-weight="${[3, 5, 7, 9, 12, 15].includes(f) ? 700 : 400}">${f}</text>`;
    return o;
  }
  const label = n => {
    const how = spec.lab || prefs.label;
    if (how === 'finger') return n.finger || (n.f === 0 ? '0' : '');
    if (how === 'deg') return n.deg ? Theory.pretty(n.deg) : '';
    return Theory.pretty(n.name || '');
  };
  const dot = n => { const k = n.k ?? degClass(n.deg || ''); return `<g class="nt ${n.hollow ? 'hollow' : ''} ${n.dim ? 'dim' : ''}">${n.dim || n.hollow || !k ? '' : `<circle class="halo h${k}" cx="${X(n.f)}" cy="${Y(n.s)}" r="22"/>`}<circle class="dot d${k}" cx="${X(n.f)}" cy="${Y(n.s)}" r="15.5"/><text class="t${k}" x="${X(n.f)}" y="${Y(n.s) + 5}">${esc(label(n))}</text></g>`; };

  let built = '';
  function draw() {
    const key = [max, !!capo, prefs.lefty].join();        // the instrument itself is redrawn only when it changes
    if (built !== key) { el().innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${DEFS}${frame()}<g id="fx"></g><g id="notes"></g><g id="want"></g><g id="lit"></g></svg>`; built = key; Motion.mount(); }
    const open = (spec.open || []).map(s => `<circle cx="${X(0)}" cy="${Y(s)}" r="12" fill="#1f0a08" opacity=".8"/><text x="${X(0)}" y="${Y(s) + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#fbeeda">${'EADGBE'[s]}</text>`).join('');
    const mute = (spec.mutes || []).map(s => `<circle cx="${X(0)}" cy="${Y(s)}" r="12" fill="#1f0a08" opacity=".8"/><text x="${X(0)}" y="${Y(s) + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#fbeeda">×</text>`).join('');
    document.getElementById('notes').innerHTML = open + mute + spec.notes.map(dot).join(''); light(); want();
    Motion.follow(spec);
    $svg().setAttribute('aria-label', spec.title || 'Fretboard');
    document.getElementById('docktitle').innerHTML = `${P(spec.title || 'Your fretboard')}<small>${P(spec.sub || (capo ? `Capo on fret ${capo}. Count frets from the capo.` : ''))}</small>`;
  }
  function show(s) { spec = s; const top = Math.max(0, ...(s.notes || []).map(n => n.f), s.reach || 0); max = top > 15 ? 22 : 15; draw(); }
  const nameOf = (s, f) => { const pc = Theory.mod(Theory.midiAt(s, f)); const hit = spec.notes.find(n => Theory.mod(Theory.midiAt(n.s, n.f)) === pc); return hit?.name || ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][pc]; };
  function light(ps = []) { ps.forEach(([s, f]) => Motion.ring(s, f)); const g = document.getElementById('lit'); if (g) g.innerHTML = ps.map(([s, f]) => { const n = spec.notes.find(n => n.s === s && n.f === f) || { s, f, name: nameOf(s, f) }; return `<g class="lit"><circle class="glow" cx="${X(f)}" cy="${Y(s)}" r="30"/><circle class="core" cx="${X(f)}" cy="${Y(s)}" r="18"/><text x="${X(f)}" y="${Y(s) + 5}">${esc(label(n))}</text></g>`; }).join(''); }
  function want(ps = [], now = false) { const g = document.getElementById('want'); if (g) g.innerHTML = ps.map(([s, f]) => `<g class="want ${now ? 'now' : ''}"><circle cx="${X(f)}" cy="${Y(s)}" r="21"/></g>`).join(''); }
  let t; function flash(ps) { light(ps); clearTimeout(t); t = setTimeout(() => light(), 600); }

  function init() {
    el().addEventListener('pointerdown', e => {
      const svg = e.target.closest('svg'); if (!svg) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const s = 5 - Math.max(0, Math.min(5, Math.round((p.y - TOP) / GAP))), x = fx(p.x);
      let f = 0; if (x > NUT) { f = 1; while (f < max && x > wire(f)) f++; }
      Sound.pluck(Theory.midiAt(s, f) + capo, Sound.now()); flash([[s, f]]); if (onPick) onPick(s, f);
    });
  }
  // --- things to show ---
  function chordSpec(name, v = Theory.defaultVoicing(name)) {
    const c = Theory.parseChord(name); if (!c || !v) return { notes: [], title: name };
    const notes = [], mutes = [];
    v.frets.forEach((f, s) => { if (f === null) return mutes.push(s); const t = c.tones.find(t => t.pc === Theory.mod(Theory.midiAt(s, f))); notes.push({ s, f, deg: t.deg, name: t.name, finger: v.fingers[s] || '' }); });
    return { title: `${c.name}`, sub: `${c.full}${v.label ? ', ' + v.label.toLowerCase().replace(/^([eacdg]) shape/, (m, a) => a.toUpperCase() + ' shape') : ''}: ${c.tones.map(t => t.name).join(' ')}`, notes, mutes, v };
  }
  function scaleSpec(root, type, pos = 1, chord = null) {
    const tones = Theory.scaleTones(root, type), ps = Theory.positions(root, type), p = ps[pos - 1];
    const notes = (p ? p.notes : Theory.allNotes(tones)).map(n => ({ ...n }));
    if (p) { const lo = p.lo; notes.forEach(n => { n.finger = n.f === 0 ? '' : Math.max(1, Math.min(4, n.f - Math.max(lo, 1) + 1)); if (p.hi - p.lo > 3 && n.f > lo) n.finger = Math.max(1, Math.min(4, n.f - Math.max(lo, 1))); }); }
    let sub = `${tones.map(t => t.name).join(' ')}${p ? `, position ${pos} of ${ps.length}, frets ${p.lo} to ${p.hi}` : ', whole neck'}`;
    const c = chord && Theory.parseChord(chord);
    if (c) {
      for (const n of notes) { const t = c.tones.find(t => t.pc === Theory.mod(Theory.midiAt(n.s, n.f))); n.k = t ? degClass(t.deg) : 0; n.deg = t ? t.deg : ''; if (!t) n.dim = true; }
      for (const n of Theory.allNotes(c.tones, p ? p.lo : 0, p ? p.hi : 15)) if (!notes.some(m => m.s === n.s && m.f === n.f)) notes.push({ ...n, hollow: true });
      sub = `${c.name} is sounding. Its notes are ${c.tones.map(t => t.name).join(' ')}.`;
    }
    return { title: `${root} ${Theory.SCALES[type].name.toLowerCase()}`, sub, notes };
  }
  function diagram(name, v = Theory.defaultVoicing(name), w = 96, only = null) {
    const c = Theory.parseChord(name); if (!c || !v) return '';
    const used = v.frets.filter(f => f > 0), hi = Math.max(...used, 1), base = hi <= 4 ? 1 : Math.min(...used), rows = Math.max(4, hi - base + 1);
    const x = s => { const k = prefs.lefty ? 5 - s : s; return 22 + k * 15; }, y = r => 24 + r * 19;
    let o = `<rect x="22" y="${y(0) - (base === 1 ? 4 : 0)}" width="75" height="${base === 1 ? 5 : 1.5}" fill="var(--ink)"/>`;
    for (let r = 1; r <= rows; r++) o += `<rect x="22" y="${y(r)}" width="75" height="1.2" fill="var(--wire)"/>`;
    for (let s = 0; s < 6; s++) o += `<rect x="${x(s) - .6}" y="${y(0)}" width="1.2" height="${rows * 19}" fill="var(--wire)"/>`;
    if (base > 1) o += `<text x="6" y="${y(0) + 14}" font-size="13" text-anchor="middle" fill="var(--ink)">${base}</text>`;
    const ones = v.frets.map((f, s) => v.fingers[s] === 1 ? s : -1).filter(s => s >= 0);
    if (ones.length > 1 && (!only || only.includes(1))) { const f = v.frets[ones[0]], a = x(ones[0]), b = x(ones[ones.length - 1]); o += `<rect x="${Math.min(a, b)}" y="${y(f - base) + 4}" width="${Math.abs(a - b)}" height="11" fill="var(--wire)"/>`; }
    v.frets.forEach((f, s) => {
      if (only && f > 0 && !only.includes(v.fingers[s])) return;
      const t = f === null ? null : c.tones.find(t => t.pc === Theory.mod(Theory.midiAt(s, f))), k = t ? degClass(t.deg) : 0;
      if (f === null) o += `<text x="${x(s)}" y="15" font-size="13" text-anchor="middle" fill="var(--soft)">×</text>`;
      else if (f === 0) o += `<circle cx="${x(s)}" cy="11" r="4.5" class="k${k}" stroke="#0006" stroke-width="1"/>`;
      else o += `<circle cx="${x(s)}" cy="${y(f - base) + 9.5}" r="7.6" class="k${k}" stroke="#0006" stroke-width="1"/><text x="${x(s)}" y="${y(f - base) + 13.4}" font-size="11" font-weight="700" text-anchor="middle" fill="${k === 1 || k === 5 ? '#fff' : '#1c1410'}">${v.fingers[s] || ''}</text>`;
    });
    return `<svg viewBox="0 0 110 ${y(rows) + 4}" width="${w}" role="img" aria-label="${esc(name)} chord diagram">${o}</svg>`;
  }

  // Tab as SVG rows. Returns html; notes carry data-i.
  function tabRows(seq, meter, chords) {
    const total = seq.reduce((a, n) => a + n.d, 0), nb = Math.max(1, Math.ceil(total / meter - 1e-6));
    const dense = seq.length / nb > 9, per = dense ? 2 : meter === 3 ? 6 : 4, rows = [];
    const at = []; let b = 0; seq.forEach((n, i) => { at[i] = b; b += n.d; });
    for (let r = 0; r * per < nb; r++) {
      const cols = Math.min(per, nb), w = (1000 - 30) / cols, from = r * per * meter, to = from + per * meter;
      const x = t => 30 + ((t - from) / meter) * w + 20 * (1 - ((t - from) % meter) / meter), y = s => 34 + (5 - s) * 15;
      const bars = Math.min(cols, nb - r * per); let o = '';
      for (let s = 0; s < 6; s++) o += `<rect x="30" y="${y(s) - .5}" width="${w * bars}" height="1.1" fill="var(--wire)"/><text x="12" y="${y(s) + 4}" font-size="12" fill="var(--soft)">${'EADGBe'[s]}</text>`;
      for (let k = 0; k <= bars; k++) o += `<rect x="${30 + k * w - .8}" y="34" width="1.6" height="75" fill="var(--ink)"/>`;
      for (let k = 0; k < bars; k++) for (let m = 0; m < meter; m++) o += `<text x="${x(from + k * meter + m)}" y="128" font-size="12" text-anchor="middle" fill="var(--soft)">${m + 1}</text>`;
      (chords || []).filter(c => c.c && c.at >= from && c.at < to).forEach(c => { o += `<text x="${x(c.at) - 5}" y="17" font-size="17" font-weight="700" fill="var(--ink)">${P(c.c)}</text>`; });
      seq.forEach((n, i) => {
        if (at[i] < from - 1e-6 || at[i] >= to - 1e-6 || !n.n.length) return;
        const X = x(at[i]);
        o += `<g class="tn" data-i="${i}">` + n.n.map(([s, f]) => { const ww = f > 9 ? 22 : 14; return `<rect x="${X - ww / 2}" y="${y(s) - 9}" width="${ww}" height="18" rx="3"/><text x="${X}" y="${y(s) + 6}" text-anchor="middle">${f}</text>`; }).join('');
        const tx = { b: '↑', '~': '∿', h: 'h', p: 'p', '/': '↗' }, marks = [...n.t].map(c => tx[c]).join('');
        if (marks) o += `<text x="${X + (/[hp\/]/.test(n.t) ? -15 : 15)}" y="${y(n.n[0][0]) - 5}" text-anchor="middle" style="font-size:14px">${marks}</text>`;
        o += '</g>';
      });
      rows.push({ from, to: Math.min(to, nb * meter), svg: `<svg viewBox="0 0 1000 134" data-row="${r}">${o}</svg>` });
    }
    return { rows, at, total: nb * meter };
  }
  return { geo, init, show, draw, light, want, flash, chordSpec, scaleSpec, diagram, tabRows, prefs, nameOf, get spec() { return spec; }, set onPick(f) { onPick = f; }, set capo(c) { capo = c; }, get capo() { return capo; } };
})();
