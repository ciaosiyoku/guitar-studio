/* Music facts (notes, chords, scales) and every drawing that depends on them. */
window.FS = window.FS || {};
(function () {
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const OPEN = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 }, STRING = { 1: 'e', 2: 'B', 3: 'G', 4: 'D', 5: 'A', 6: 'E' };
  const midi = (s, f) => OPEN[s] + f, name = m => NAMES[((m % 12) + 12) % 12], noteAt = (s, f) => name(midi(s, f));
  /* Chord shapes. f: frets, thick string first, x = don't play. g: fingers. bar: [fret, from string, to string] */
  const C = (f, g, bar, base) => ({ f: f.split('').map(c => c === 'x' ? null : +c), g: g.split('').map(Number), bar, base });
  const CHORDS = {
    'tiny Em': C('xxx000', '000000'), 'tiny G': C('xx0003', '000003'), 'tiny C': C('xxx010', '000010'), 'tiny G7': C('xx0001', '000001'), 'easy A': C('xxxx20', '000010'),
    A: C('x02220', '001230'), A7: C('x02020', '002030'), Am: C('x02210', '002310'), Am7: C('x02010', '002010'), Asus2: C('x02200', '001200'),
    B7: C('x21202', '021304'), Bm: C('x24432', '013421', [2, 5, 1]), C: C('x32010', '032010'), C7: C('x32310', '032410'), Cadd9: C('x32033', '021034'), Cmaj7: C('x32000', '032000'),
    D: C('xx0232', '000132'), D7: C('xx0212', '000213'), Dm: C('xx0231', '000231'), Dsus4: C('xx0233', '000134'),
    E: C('022100', '023100'), E7: C('020100', '020100'), Em: C('022000', '023000'), Em7: C('022030', '023040'),
    F: C('133211', '134211', [1, 6, 1]), 'small F': C('xx3211', '003211', [1, 2, 1]), Fmaj7: C('xx3210', '003210'), 'F#m': C('244222', '134111', [2, 6, 1]),
    G: C('320003', '210003'), G7: C('320001', '320001'), E5: C('022xxx', '012000'), A5: C('x022xx', '001200'), G5: C('355xxx', '134000', null, 3), C5: C('x355xx', '013400', null, 3), D5: C('x577xx', '013400', null, 5),
    Cm: C('x35543', '013421', [3, 5, 1], 3), 'G barre': C('355433', '134211', [3, 6, 1], 3), 'A barre': C('577655', '134211', [5, 6, 1], 5),
    Amaj7: C('5x665x', '103420', null, 5), 'A7 move': C('5x565x', '101210', [5, 6, 2], 5), 'Am7 move': C('5x555x', '203330', null, 5), C9: C('x3233x', '021340'), Bm7b5: C('x2323x', '013240')
  };
  const FORMULA = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 2, 4, 7], 9: [0, 2, 4, 7, 10], m7b5: [0, 3, 6, 10], 5: [0, 7] };
  const strings = c => c.f.map((f, i) => f == null ? null : { s: 6 - i, f }).filter(Boolean);
  const chordNotes = n => [...new Set(strings(CHORDS[n]).map(x => noteAt(x.s, x.f)))];
  const label = n => n.replace(/^(tiny|small|easy) /, '').replace(/ (barre|move)$/, '');

  /* ---------- drawing helpers ---------- */
  const FINGER = ['var(--ink)', '#2F6DB5', '#3F8A60', '#D9481F', '#7A5BA6'];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lefty = () => { const p = FS.store.player(); return !!(p && p.lefty); };

  /* Chord box: the neck standing up, thick string on the left (mirrored for left-handed players) */
  function chordBox(n, { hl = [], w = 150, interactive = true } = {}) {
    const c = CHORDS[n], base = c.base || 1, L = lefty(), X = i => L ? 130 - i * 20 : 30 + i * 20, Y = f => 46 + (f - base) * 32;
    let s = `<svg class="chordbox${interactive ? ' tap' : ''}" viewBox="0 0 160 186" width="${w}" role="${interactive ? 'button' : 'img'}" ${interactive ? 'tabindex="0"' : ''} data-chord="${esc(n)}" aria-label="${esc(label(n))} chord${interactive ? ', tap to hear it' : ''}">`;
    s += `<rect x="30" y="30" width="100" height="128" fill="var(--box)"/>`;
    for (let i = 0; i < 5; i++) s += `<line x1="30" x2="130" y1="${30 + i * 32}" y2="${30 + i * 32}" stroke="var(--line2)" stroke-width="2"/>`;
    for (let i = 0; i < 6; i++) s += `<line data-line="${i}" x1="${X(i)}" x2="${X(i)}" y1="30" y2="158" stroke="var(--ink)" stroke-width="${3 - i * 0.32}"/>`;
    s += base === 1 ? `<rect x="28" y="24" width="104" height="8" fill="var(--ink)"/>` : `<text x="${L ? 140 : 20}" y="51" text-anchor="${L ? 'start' : 'end'}" class="small">${base}fr</text>`;
    if (c.bar) { const [f, a, b] = c.bar, x1 = Math.min(X(6 - a), X(6 - b)), x2 = Math.max(X(6 - a), X(6 - b)); s += `<g data-g="1" data-st="${a}" data-fr="${f}"><rect x="${x1 - 10}" y="${Y(f) - 10}" width="${x2 - x1 + 20}" height="20" rx="10" fill="${FINGER[1]}"/></g>`; }
    c.f.forEach((f, i) => {
      if (f == null) s += `<path d="M${X(i) - 4} 11l8 8m0-8l-8 8" stroke="var(--mute)" stroke-width="2.4"/>`;
      else if (f === 0) s += (hl.includes(i) ? `<circle cx="${X(i)}" cy="15" r="10" fill="#F2A93B"/>` : '') + `<circle cx="${X(i)}" cy="15" r="5" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      else {
        if (hl.includes(i)) s += `<circle cx="${X(i)}" cy="${Y(f)}" r="14.5" fill="#F2A93B"/>`;
        s += `<g ${c.g[i] ? `data-g="${c.g[i]}" data-st="${6 - i}" data-fr="${f}"` : ''}><circle cx="${X(i)}" cy="${Y(f)}" r="10.5" fill="${FINGER[c.g[i]] || FINGER[0]}"/>` + (c.g[i] ? `<text x="${X(i)}" y="${Y(f) + 5}" text-anchor="middle" class="dot">${c.g[i]}</text>` : '') + '</g>';
      }
    });
    return s + `</svg>`;
  }
  function chordCard(n, o = {}) { return `<figure class="chordcard"><figcaption>${esc(label(n))}</figcaption>${chordBox(n, o)}</figure>`; }

  /* Fretboard: thin string on top, the same way tab is written */
  function neck({ from = 1, to = 5, dots = [], open = true, tap = false, h = 34, nums = true, max = 980 } = {}) {
    const fw = to - from > 8 ? 74 : 96, L = lefty(), n = to - from + 1, W = 74 + n * fw + 10, H = 5 * h + 74, top = 24;
    const fx = f => { const x = f < from ? 47 : 74 + (f - from + 0.5) * fw; return L ? W - x : x; }, y = s => top + (s - 1) * h, flip = (x, w) => L ? W - x - w : x;
    let s = `<svg class="neck${tap ? ' tap' : ''}" viewBox="0 0 ${W} ${H}" style="max-width:${Math.min(max, W * 1.15)}px" role="img" aria-label="Guitar neck, frets ${from} to ${to}"><rect x="${flip(70, n * fw + 4)}" y="${top - 16}" width="${n * fw + 4}" height="${5 * h + 32}" rx="5" fill="#6E4631"/>`;
    for (let f = from; f <= to; f++) {
      if ([3, 5, 7, 9, 15, 17].includes(f)) s += `<circle cx="${fx(f)}" cy="${top + 2.5 * h}" r="7" fill="#E9DCC8" opacity=".55"/>`;
      if (f === 12) s += `<circle cx="${fx(f)}" cy="${top + 1.5 * h}" r="7" fill="#E9DCC8" opacity=".55"/><circle cx="${fx(f)}" cy="${top + 3.5 * h}" r="7" fill="#E9DCC8" opacity=".55"/>`;
      s += `<rect x="${flip(72 + (f - from + 1) * fw, 4)}" y="${top - 16}" width="4" height="${5 * h + 32}" fill="#D9D3C7"/>`;
      if (nums) s += `<text x="${fx(f)}" y="${H - 8}" text-anchor="middle" class="small">${f}</text>`;
    }
    if (from === 1) s += `<rect x="${flip(66, 8)}" y="${top - 16}" width="8" height="${5 * h + 32}" fill="#F4EFE6" stroke="#2B2A3D"/>`;
    for (let i = 1; i <= 6; i++) s += `<line data-line="${i}" x1="${flip(58, 0)}" x2="${flip(74 + n * fw, 0)}" y1="${y(i)}" y2="${y(i)}" stroke="#EDEDF1" stroke-width="${1.4 + (i - 1) * 0.65}"/><text x="${flip(16, 0)}" y="${y(i) + 6}" text-anchor="middle" class="sname">${STRING[i]}</text>`;
    dots.forEach(d => {
      const X = fx(d.f), Y = y(d.s);
      if (d.ring) s += `<circle cx="${X}" cy="${Y}" r="18" fill="#F2A93B"/>`;
      s += `<circle class="nd" data-s="${d.s}" data-f="${d.f}" cx="${X}" cy="${Y}" r="14" fill="${d.c || '#1F7A8C'}" stroke="#fff" stroke-width="2"/><text x="${X}" y="${Y + 5}" text-anchor="middle" class="dot">${d.t == null ? '' : d.t}</text>`;
    });
    if (tap) for (let i = 1; i <= 6; i++) for (let f = open && from === 1 ? 0 : from; f <= to; f++) {
      const x = f === 0 ? 30 : 74 + (f - from) * fw, w = f === 0 ? 38 : fw;
      s += `<rect class="hit" data-s="${i}" data-f="${f}" x="${flip(x, w)}" y="${y(i) - h / 2}" width="${w}" height="${h}" fill="transparent"/>`;
    }
    return `<div class="scrollx">${s}</svg></div>`;
  }
  const scaleDots = (root, steps, from, to, { labels = 'note', open = false } = {}) => {
    const r = NAMES.indexOf(root), out = [], deg = { 0: '1', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7' };
    for (let s = 1; s <= 6; s++) for (let f = open ? 0 : from; f <= to; f++) { const d = (midi(s, f) - r + 120) % 12; if (steps.includes(d)) out.push({ s, f, t: labels === 'note' ? noteAt(s, f) : deg[d], c: d === 0 ? '#D9481F' : '#1F7A8C' }); }
    return out;
  };

  /* ---------- tab ---------- */
  /* "1.0:1 2.3:.5 | ..." = string.fret:beats, bars split by |, + joins notes played together, r is a rest */
  function parseTab(text) {
    return text.split('|').map(bar => bar.trim().split(/\s+/).map(tok => { const [n, d] = tok.split(':'); return { notes: n === 'r' ? [] : n.split('+').map(q => q.split('.').map(Number)), d: eval2(d) }; }));
  }
  const eval2 = d => d.includes('/') ? d.split('/').map(Number).reduce((a, b) => a / b) : Number(d);
  function tabBar(bar, { index, words = [], chord = [], start = 0 }) {
    const total = bar.reduce((a, n) => a + n.d, 0), hasShort = bar.some(n => n.d < 0.75), unit = hasShort ? 74 : 58, W = 24 + total * unit, sp = 17, top = 34;
    let s = `<svg class="tabbar" data-bar="${index}" viewBox="0 0 ${W} ${top + 5 * sp + 54}" style="width:${W}px" aria-hidden="true"><rect class="barbg" x="0" y="0" width="${W}" height="${top + 5 * sp + 54}" fill="transparent"/>`;
    for (let i = 0; i < 6; i++) s += `<line x1="0" x2="${W}" y1="${top + i * sp}" y2="${top + i * sp}" stroke="var(--line2)" stroke-width="${1 + i * 0.25}"/>`;
    s += `<line x1="1" x2="1" y1="${top}" y2="${top + 5 * sp}" stroke="var(--ink)" stroke-width="2"/>`;
    chord.forEach(([b, n]) => { s += `<text x="${14 + b * unit}" y="17" class="tabchord">${esc(n)}</text>`; });
    let x = 12, beat = 0;
    bar.forEach((n, k) => {
      s += `<g class="tn" data-b="${(start + beat).toFixed(3)}">`;
      n.notes.forEach(([st, f]) => { const y = top + (st - 1) * sp, w = f > 9 ? 24 : 17; s += `<rect x="${x + 9 - w / 2}" y="${y - 10}" width="${w}" height="20" rx="9" class="tnbg"/><text x="${x + 9}" y="${y + 6}" text-anchor="middle" class="tabnum">${f}</text>`; });
      s += `<rect x="${x + 1}" y="${top + 5 * sp + 13}" width="${Math.max(n.d * unit - 5, 6)}" height="7" rx="3.5" class="hold${n.notes.length ? '' : ' rest'}"/>`;
      if (words[k]) s += `<text x="${x + 9}" y="${top + 5 * sp + 40}" text-anchor="middle" class="tabword">${esc(words[k])}</text>`;
      s += `</g>`; x += n.d * unit; beat += n.d;
    });
    return { svg: s + `</svg>`, beats: total };
  }
  /* Turn a melody (midi numbers) into the easiest first-position tab */
  function autoTab(m) { for (let s = 1; s <= 6; s++) if (m >= OPEN[s]) return [s, m - OPEN[s]]; return [6, 0]; }

  FS.music = { NAMES, OPEN, STRING, CHORDS, FORMULA, FINGER, midi, name, noteAt, strings, chordNotes, label, chordBox, chordCard, neck, scaleDots, parseTab, tabBar, autoTab, esc, lefty };
})();
