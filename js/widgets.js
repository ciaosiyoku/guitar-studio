/* Interactive activities. Each one is FS.widgets.name(element, options, done) and returns { stop }.
   Call done(score from 0 to 1, message) whenever a round is finished. */
window.FS = window.FS || {};
(function () {
  const M = FS.music, A = FS.audio, { esc } = M, W = {};
  const $ = (el, q) => el.querySelector(q), $$ = (el, q) => [...el.querySelectorAll(q)];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const later = (list, fn, ms) => { const t = setTimeout(fn, ms); list.push(t); return t; };
  const range = (id, label, min, max, val, unit = '') => `<label class="slider"><span>${label} <output>${val}</output>${unit}</span><input type="range" data-k="${id}" min="${min}" max="${max}" value="${val}"></label>`;
  const bindRange = (el, k, fn) => { const i = $(el, `[data-k="${k}"]`); i.oninput = () => { i.closest('label').querySelector('output').textContent = i.value; fn(+i.value); }; return i; };
  const best = (key, score, unit) => FS.app && FS.app.best(key, score, unit);

  /* ---------- pluck, find and name strings ---------- */
  W.strings = (el, o, done) => {
    const names = { 6: 'Elephants', 5: 'And', 4: 'Donkeys', 3: 'Grow', 2: 'Big', 1: 'Ears' }, col = { 6: '#D9481F', 5: '#A8620F', 4: '#3F8A60', 3: '#1F7A8C', 2: '#2F6DB5', 1: '#7A5BA6' };
    const set = o.only || [6, 5, 4, 3, 2, 1], tid = []; let want = null, right = 0, n = 0, tries = 0; const rounds = o.rounds || 6;
    el.innerHTML = `<div class="bigstrings" role="group" aria-label="Guitar strings">${set.map(s => `<button data-s="${s}" style="--c:${col[s]};--t:${2 + (s - 1) * 2}px"><b>${M.STRING[s]}</b><i></i><span>${names[s]}</span></button>`).join('')}</div>
      <p class="say" aria-live="polite">Tap the strings to hear them.</p><div class="row"><button class="btn" data-go>Play “find the string”</button><button class="btn ghost" data-all>Strum them all</button></div>`;
    const say = $(el, '.say');
    const twang = b => { b.classList.remove('twang'); void b.offsetWidth; b.classList.add('twang'); };
    const next = () => {
      if (n >= rounds) { want = null; say.innerHTML = `<b>${right} of ${rounds}</b> first time. ${right === rounds ? 'Perfect!' : 'Play again to beat it.'}`; $(el, '[data-go]').hidden = false; done(right / rounds, `${right} of ${rounds} strings`); return; }
      let s; do { s = pick(set); } while (s === want && set.length > 1); want = s; tries = 0; n++; say.innerHTML = `Find <b>${o.kid ? names[s] : `string ${s}, ${M.STRING[s]}`}</b>`; if (o.kid) FS.speak(`Find ${names[s]}`);
    };
    $$(el, '[data-s]').forEach(b => b.onclick = () => {
      const s = +b.dataset.s; A.pluck(M.midi(s, 0)); twang(b); if (!want) return;
      if (s === want) { if (!tries) right++; b.classList.add('yes'); say.innerHTML = 'Yes!'; later(tid, () => { b.classList.remove('yes'); next(); }, 650); }
      else { tries++; say.innerHTML = `That one is <b>${names[s]}</b>. Try again.`; }
    });
    $(el, '[data-all]').onclick = () => { A.strum([0, 0, 0, 0, 0, 0], 0, { spread: 0.07 }); $$(el, '[data-s]').forEach((b, i) => later(tid, () => twang(b), i * 70)); };
    $(el, '[data-go]').onclick = e => { e.target.hidden = true; n = right = 0; next(); };
    return { stop: () => tid.forEach(clearTimeout) };
  };

  /* ---------- parts of the guitar ---------- */
  W.parts = (el, o, done) => {
    const P = [['Body', -140, 40, 52, 44], ['Bridge', -104, 0, 18, 34], ['Sound hole', 0, 0, 32, 32], ['Neck', 170, 0, 90, 18], ['Nut', 300, 0, 10, 22], ['Tuning pegs', 346, 30, 36, 13], ['Strings', -62, 0, 26, 15]].filter(p => !o.only || o.only.includes(p[0]));
    let q = [], cur = null, first = 0, tries = 0; const tid = [];
    el.innerHTML = `<div class="scrollx"><svg class="partspic" viewBox="-215 -110 600 220" role="group" aria-label="A guitar. Tap a part.">${FS.art.guitar}${P.map(p => `<ellipse class="spot" tabindex="0" role="button" aria-label="Part of the guitar" data-p="${p[0]}" cx="${p[1]}" cy="${p[2]}" rx="${p[3]}" ry="${p[4]}"/>`).join('')}</svg></div><p class="say" aria-live="polite">Tap any part to learn its name.</p><button class="btn" data-go>Test me</button>`;
    const say = $(el, '.say');
    const next = () => { if (!q.length) { cur = null; const n = P.length; say.innerHTML = `<b>${first} of ${n}</b> first time.`; $(el, '[data-go]').hidden = false; done(first / n, `${first} of ${n} parts`); return; } cur = q.pop(); tries = 0; say.innerHTML = `Tap the <b>${cur.toLowerCase()}</b>`; if (o.kid) FS.speak('Tap the ' + cur); };
    $$(el, '.spot').forEach(s => { const go = () => { const p = s.dataset.p; if (!cur) { say.innerHTML = `This is the <b>${p.toLowerCase()}</b>.`; if (o.kid) FS.speak(p); s.classList.add('on'); later(tid, () => s.classList.remove('on'), 700); return; }
      if (p === cur) { if (!tries) first++; A.good(); s.classList.add('on'); later(tid, () => { s.classList.remove('on'); next(); }, 600); } else { tries++; say.innerHTML = `That’s the ${p.toLowerCase()}. Find the <b>${cur.toLowerCase()}</b>.`; } }; s.onclick = go; s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
    $(el, '[data-go]').onclick = e => { e.target.hidden = true; q = shuffle(P.map(p => p[0])); first = 0; next(); };
    return { stop: () => tid.forEach(clearTimeout) };
  };

  /* ---------- tap the rhythm ---------- */
  W.rhythm = (el, o, done) => {
    const PATS = o.patterns || [[1, 1, .5, .5, 1], [.5, .5, .5, .5, 1, 1], [1, .5, .5, 1, 1], [2, 1, 1], [1, 1, 2]];
    let idx = 0, bpm = o.bpm || 80, player = null, taps = [], phase = 'idle'; const tol = o.kid ? 0.24 : 0.15;
    const name = d => d === 1 ? 'ta' : d === .5 ? 'ti' : d === 2 ? 'ta-a' : d === 1.5 ? 'ta-i' : '';
    el.innerHTML = `<div class="rhythm" aria-hidden="true"></div><p class="say" aria-live="polite">Listen first, then tap it back.</p><button class="tappad" data-tap>Tap here<small>or press the space bar</small></button><div class="row"><button class="btn" data-go>Listen, then tap</button><button class="btn ghost" data-next>New rhythm</button></div>${range('bpm', 'Speed', 50, 130, bpm, ' beats a minute')}`;
    const say = $(el, '.say'), box = $(el, '.rhythm'), pad = $(el, '[data-tap]');
    const starts = p => { let b = 0; return p.map(d => { const s = b; b += d; return s; }); };
    const draw = () => { box.innerHTML = PATS[idx].map((d, i) => `<span data-i="${i}" style="flex:${d}">${name(d)}</span>`).join(''); };
    const mark = (i, c) => { const s = $(box, `[data-i="${i}"]`); if (s) s.className = c; };
    function go() {
      stop(); taps = []; draw(); const p = PATS[idx], st = starts(p), len = p.reduce((a, b) => a + b, 0), ev = [];
      st.forEach(b => ev.push({ b, play: t => A.pluck(55, t, 0.6, 0.25) })); for (let i = 0; i < len * 2; i++) ev.push({ b: i, play: t => A.click(t, i % len === 0) });
      player = new A.Player({ events: ev, beats: len * 2 + 0.6, bpm, countIn: 4, meter: 4,
        onBeat: (b, count) => { if (count) { say.textContent = `Listen… ${Math.ceil(-b)}`; return; } const mine = b >= len - 0.45; if (mine && phase !== 'tap') { phase = 'tap'; pad.classList.add('live'); say.innerHTML = '<b>Your turn. Tap!</b>'; $$(box, 'span').forEach(s => s.className = ''); } const bb = mine ? b - len : b, i = st.findIndex((s, k) => bb >= s && bb < s + p[k]); if (!mine) $$(box, 'span').forEach((s, k) => s.className = k === i ? 'now' : ''); },
        onEnd: () => { phase = 'idle'; pad.classList.remove('live'); judge(st, len); } });
      phase = 'listen'; player.start();
    }
    function judge(st, len) {
      const spb = 60 / bpm, off = []; const used = new Set();
      const near = shift => st.map(s => { let bi = -1, bd = 9; taps.forEach((t, i) => { const d = Math.abs((t - len - s) * spb - shift); if (d < bd && !used.has(i)) { bd = d; bi = i; } }); return { bi, d: bd }; });
      st.forEach(s => { let b = null; taps.forEach(t => { const d = (t - len - s) * spb; if (b === null || Math.abs(d) < Math.abs(b)) b = d; }); if (b !== null && Math.abs(b) < 0.35) off.push(b); });
      off.sort((a, b) => a - b); const shift = off.length ? Math.max(-0.05, Math.min(0.2, off[Math.floor(off.length / 2)])) : 0; // forgive a steady delay from the device
      let hit = 0; near(shift).forEach((r, i) => { const good = r.bi >= 0 && r.d <= tol && !used.has(r.bi); if (good) { used.add(r.bi); hit++; } mark(i, good ? 'hit' : 'miss'); });
      const extra = Math.max(0, taps.length - st.length), score = Math.max(0, (hit - extra * 0.5) / st.length);
      say.innerHTML = !taps.length ? 'No taps yet. Press the big pad when it’s your turn.' : score === 1 ? '<b>Right on the beat!</b>' : `<b>${hit} of ${st.length}</b> in time${extra ? `, with ${extra} extra` : ''}. Try once more.`;
      if (score >= 0.99) A.good(); if (taps.length) { done(score, `${Math.round(score * 100)}% in time`); best('rhythm', Math.round(score * 100), '%'); }
    }
    const tap = e => { if (e) e.preventDefault(); pad.classList.add('press'); setTimeout(() => pad.classList.remove('press'), 90); if (player && player.running) { A.mute(); taps.push(player.beatNow()); } else A.mute(); };
    pad.onpointerdown = tap; const key = e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && document.contains(pad)) { e.preventDefault(); if (!e.repeat) tap(); } }; document.addEventListener('keydown', key);
    $(el, '[data-go]').onclick = go; $(el, '[data-next]').onclick = () => { stop(); idx = (idx + 1) % PATS.length; draw(); say.textContent = 'New rhythm. Listen, then tap.'; };
    bindRange(el, 'bpm', v => { bpm = v; }); draw();
    function stop() { if (player) player.stop(); A.stopAll(); phase = 'idle'; pad.classList.remove('live'); }
    return { stop: () => { stop(); document.removeEventListener('keydown', key); } };
  };

  /* ---------- ear training ---------- */
  const EAR = {
    hilo: { q: 'Is the second note higher or lower?', opts: ['Higher', 'Lower'], make: (l) => { const a = 48 + Math.floor(Math.random() * 14), gap = l ? pick([1, 2, 3]) : pick([7, 9, 12]), up = Math.random() < .5; return { a: up ? 0 : 1, play: t => { A.pluck(a, t, .6, .6); A.pluck(a + (up ? gap : -gap), t + .75, .6); } }; } },
    loud: { q: 'Was that a loud lion or a quiet mouse?', opts: ['Lion', 'Mouse'], make: () => { const l = Math.random() < .5; return { a: l ? 0 : 1, play: t => A.strum([3, 2, 0, 0, 0, 3], t, { vel: l ? .95 : .12 }) }; } },
    majmin: { q: 'Is this chord major or minor?', opts: ['Major', 'Minor'], make: () => { const [x, y] = pick([['E', 'Em'], ['A', 'Am'], ['D', 'Dm']]), maj = Math.random() < .5; return { a: maj ? 0 : 1, play: t => A.strum(M.CHORDS[maj ? x : y].f, t, { spread: .05 }) }; } },
    home: { q: 'Does it finish at home, or is it still travelling?', opts: ['Home', 'Travelling'], make: () => { const h = Math.random() < .5, s = pick([['G', 'C', 'D'], ['C', 'F', 'G']]); return { a: h ? 0 : 1, play: t => [s[0], s[1], s[2], h ? s[0] : pick([s[1], s[2]])].forEach((c, i) => A.strum(M.CHORDS[c].f, t + i * .7, { dur: i < 3 ? .62 : undefined })) }; } },
    interval: { q: 'How far apart are the two notes?', opts: ['2 frets', '4 frets', '7 frets', '12 frets'], make: () => { const i = Math.floor(Math.random() * 4), a = 48 + Math.floor(Math.random() * 8), g = [2, 4, 7, 12][i]; return { a: i, play: t => { A.pluck(a, t, .6, .6); A.pluck(a + g, t + .75, .6); } }; } },
    seventh: { q: 'Plain major, dreamy maj7 or bluesy 7?', opts: ['Major', 'Major 7', '7'], make: () => { const i = Math.floor(Math.random() * 3); return { a: i, play: t => A.strum(M.CHORDS[['C', 'Cmaj7', 'C7'][i]].f, t, { spread: .07 }) }; } }
  };
  W.ear = (el, o, done) => {
    const g = EAR[o.type || 'hilo'], total = o.rounds || 8, tid = []; let n = 0, right = 0, cur = null, locked = false;
    el.innerHTML = `<p class="ask">${g.q}</p><div class="row"><button class="btn big" data-play>Start listening</button></div><div class="answers">${g.opts.map((x, i) => `<button data-i="${i}" disabled>${x}</button>`).join('')}</div><p class="say" aria-live="polite"></p><div class="pips" aria-hidden="true">${'<i></i>'.repeat(total)}</div>`;
    const say = $(el, '.say'), pb = $(el, '[data-play]'), bs = $$(el, '[data-i]');
    const next = () => { if (n >= total) { pb.textContent = 'Play again'; cur = null; bs.forEach(b => b.disabled = true); say.innerHTML = `<b>${right} of ${total}</b> ${right >= total * .8 ? 'Great ears!' : 'Ears grow with practice. Go again.'}`; done(right / total, `${right} of ${total} by ear`); best('ear-' + (o.type || 'hilo'), right, ` of ${total}`); return; } cur = g.make(o.hard || (n > total / 2 && !o.kid)); locked = false; bs.forEach(b => { b.disabled = false; b.className = ''; }); pb.textContent = 'Hear it again'; say.textContent = ''; cur.play(A.now() + .05); };
    pb.onclick = () => { A.init(); if (!cur) { n = right = 0; $$(el, '.pips i').forEach(i => i.className = ''); next(); } else { A.stopAll(); cur.play(A.now() + .05); } };
    bs.forEach(b => b.onclick = () => { if (!cur || locked) return; locked = true; const ok = +b.dataset.i === cur.a; if (ok) right++; b.className = ok ? 'yes' : 'no'; bs[cur.a].classList.add('yes'); $$(el, '.pips i')[n].className = ok ? 'ok' : 'off'; n++; say.textContent = ok ? 'Yes!' : `It was ${g.opts[cur.a].toLowerCase()}.`; later(tid, next, ok ? 750 : 1500); });
    return { stop: () => { tid.forEach(clearTimeout); A.stopAll(); } };
  };

  /* ---------- chord explorer ---------- */
  W.chord = (el, o, done) => {
    const list = o.chords, tid = []; let cur = 0; const heard = new Set();
    el.innerHTML = `${list.length > 1 ? `<div class="chips" role="group" aria-label="Choose a chord">${list.map((c, i) => `<button data-i="${i}">${esc(c.replace('tiny ', 'Tiny ').replace('small ', 'Small ').replace('easy ', 'Easy ').replace(' move', ' (movable)').replace(' barre', ' (barre)'))}</button>`).join('')}</div>` : ''}<div class="chordstage"><div data-box></div><div data-info></div></div>`;
    const words = ['', 'pointer', 'middle', 'ring', 'pinky'];
    const show = i => {
      cur = i; tid.forEach(clearTimeout); tid.length = 0; const n = list[i], c = M.CHORDS[n]; $$(el, '.chips button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $(el, '[data-box]').innerHTML = M.chordBox(n, { w: 210 });
      const fing = c.bar ? [`Finger 1 lies flat across strings ${c.bar[1]} to ${c.bar[2]} at fret ${c.bar[0]}.`] : [];
      c.g.forEach((g, k) => { if (g && !(c.bar && g === 1 && c.f[k] === c.bar[0])) fing.push(`Finger ${g} (${words[g]}): string ${6 - k}, fret ${c.f[k]}.`); });
      const skip = c.f.map((f, k) => f == null ? 6 - k : null).filter(Boolean);
      $(el, '[data-info]').innerHTML = `<ol class="steps small">${fing.map(f => `<li>${f}</li>`).join('') || '<li>No fingers needed!</li>'}<li>${skip.length ? `Don’t play string${skip.length > 1 ? 's' : ''} ${skip.join(', ')}.` : 'Strum all six strings.'}</li></ol><p class="muted">Notes: ${M.chordNotes(n).join(', ')}</p><div class="row"><button class="btn" data-strum>Strum</button><button class="btn ghost" data-each>One string at a time</button>${fing.length ? '<button class="btn ghost" data-watch>Watch the fingers land</button>' : ''}</div><p class="say left" data-cap aria-live="polite"></p>`;
      const play = () => { A.strum(c.f); heard.add(n); if (heard.size === list.length) done(1, 'Heard every chord'); };
      const bx = $(el, '.chordbox'); bx.onclick = play; bx.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } }; $(el, '[data-strum]').onclick = play;
      const wb = $(el, '[data-watch]'); if (wb) wb.onclick = () => {
        tid.forEach(clearTimeout); tid.length = 0; const bx2 = $(el, '.chordbox'), marks = $$(bx2, '[data-g]'), cap = $(el, '[data-cap]'); marks.forEach(m => m.classList.add('away'));
        const order = [...new Set(marks.map(m => m.dataset.g))].sort((a, b) => (c.bar ? a - b : 0) || Math.max(...marks.filter(m => m.dataset.g === b).map(m => +m.dataset.st)) - Math.max(...marks.filter(m => m.dataset.g === a).map(m => +m.dataset.st)));
        order.forEach((g, k) => later(tid, () => { marks.filter(m => m.dataset.g === g).forEach(m => { m.classList.remove('away'); m.classList.add('land'); }); const mk = marks.find(m => m.dataset.g === g); cap.textContent = c.bar && g === '1' ? `Finger 1 lies flat across fret ${c.bar[0]}.` : `Finger ${g}, the ${words[g]}, on string ${mk.dataset.st}, fret ${mk.dataset.fr}.`; if (o.kid) FS.speak(cap.textContent); }, 500 + k * 1700));
        later(tid, () => { cap.textContent = 'Now strum.'; marks.forEach(m => m.classList.remove('land')); play(); }, 500 + order.length * 1700);
      };
      $(el, '[data-each]').onclick = () => { A.strum(c.f, 0, { spread: .42 }); heard.add(n); if (heard.size === list.length) done(1, 'Heard every chord'); };
    };
    $$(el, '.chips button').forEach((b, i) => b.onclick = () => { show(i); A.strum(M.CHORDS[list[i]].f); heard.add(list[i]); if (heard.size === list.length) done(1, 'Heard every chord'); }); show(0);
    return { stop: () => { tid.forEach(clearTimeout); A.stopAll(); } };
  };

  /* ---------- name that chord ---------- */
  W.chordquiz = (el, o, done) => {
    const pool = o.chords || ['Em', 'Am', 'E', 'A', 'D', 'G', 'C', 'Dm'], total = o.rounds || 8, tid = []; let n = 0, right = 0, cur;
    el.innerHTML = `<p class="ask">Which chord is this?</p><div data-box class="center"></div><div class="answers"></div><p class="say" aria-live="polite"></p><div class="pips" aria-hidden="true">${'<i></i>'.repeat(total)}</div>`;
    const next = () => {
      if (n >= total) { $(el, '[data-box]').innerHTML = ''; $(el, '.answers').innerHTML = '<button data-again>Play again</button>'; $(el, '.say').innerHTML = `<b>${right} of ${total}</b> chords named.`; $(el, '[data-again]').onclick = () => { n = right = 0; $$(el, '.pips i').forEach(i => i.className = ''); next(); }; done(right / total, `${right} of ${total} chords`); best('chordquiz', right, ` of ${total}`); return; }
      let c; do { c = pick(pool); } while (c === cur); cur = c; $(el, '[data-box]').innerHTML = M.chordBox(c, { w: 170 }); $(el, '.chordbox').onclick = () => A.strum(M.CHORDS[c].f); $(el, '.say').textContent = '';
      const opts = shuffle([c, ...shuffle(pool.filter(x => x !== c)).slice(0, 3)]); $(el, '.answers').innerHTML = opts.map(x => `<button data-c="${esc(x)}">${esc(M.label(x))}</button>`).join('');
      $$(el, '[data-c]').forEach(b => b.onclick = () => { if ($(el, '.answers .yes')) return; const ok = b.dataset.c === c; if (ok) right++; b.className = ok ? 'yes' : 'no'; $$(el, '[data-c]').find(x => x.dataset.c === c).className = 'yes'; A.strum(M.CHORDS[c].f); $$(el, '.pips i')[n].className = ok ? 'ok' : 'off'; n++; $(el, '.say').textContent = ok ? 'Yes!' : `That’s ${M.label(c)}.`; later(tid, next, ok ? 900 : 1700); });
    };
    next(); return { stop: () => { tid.forEach(clearTimeout); A.stopAll(); } };
  };

  /* ---------- one-minute changes ---------- */
  W.change = (el, o, done) => {
    const all = o.pairs || [o.pair]; let pair = all[0], left = 60, count = 0, timer = null;
    const key = () => 'change-' + pair.join('-');
    el.innerHTML = `${all.length > 1 ? `<label class="field">Chords <select>${all.map((p, i) => `<option value="${i}">${p.map(M.label).join(' and ')}</option>`).join('')}</select></label>` : ''}<div class="pairs"></div><button class="tappad" data-tap disabled><b class="num">0</b><small>tap here each time you land a clean chord</small></button><div class="row"><button class="btn" data-go>Start 60 seconds</button><span class="muted" data-best></span></div><p class="say" aria-live="polite"></p>`;
    const pad = $(el, '[data-tap]'), go = $(el, '[data-go]'), say = $(el, '.say');
    const show = () => { $(el, '.pairs').innerHTML = pair.map(c => M.chordCard(c, { w: 128 })).join('<span class="swap" aria-hidden="true">⇄</span>'); $$(el, '.chordbox').forEach(b => b.onclick = () => A.strum(M.CHORDS[b.dataset.chord].f)); const p = FS.store.player(), b = p && p.best[key()]; $(el, '[data-best]').textContent = b ? `Your best: ${b}` : 'No score yet'; };
    const end = () => { clearInterval(timer); timer = null; pad.disabled = true; pad.classList.remove('live'); go.textContent = 'Go again'; const isBest = best(key(), count, ' changes'); if (isBest) A.fanfare(); else A.good(); say.innerHTML = `<b>${count} changes.</b> ${count >= 30 ? 'That’s fast enough for most songs.' : count >= 15 ? 'Good. Thirty is the target for smooth songs.' : 'Slow and clean is right. Do it again tomorrow.'}`; show(); done(Math.min(1, count / 30), `${count} changes`); };
    const tap = e => { if (e) e.preventDefault(); if (!timer) return; count++; $(pad, '.num').textContent = count; pad.classList.add('press'); setTimeout(() => pad.classList.remove('press'), 80); };
    pad.onpointerdown = tap; const kd = e => { if (e.code === 'Space' && timer) { e.preventDefault(); if (!e.repeat) tap(); } }; document.addEventListener('keydown', kd);
    go.onclick = () => { if (timer) { end(); return; } A.init(); left = o.seconds || 60; count = 0; $(pad, '.num').textContent = 0; pad.disabled = false; pad.classList.add('live'); go.textContent = `Stop (${left})`; say.textContent = 'One strum on each chord. Clean before fast.'; timer = setInterval(() => { left--; go.textContent = `Stop (${left})`; if (left <= 3 && left > 0) A.click(0, false); if (left <= 0) end(); }, 1000); };
    const sel = $(el, 'select'); if (sel) sel.onchange = () => { pair = all[+sel.value]; show(); }; show();
    return { stop: () => { clearInterval(timer); document.removeEventListener('keydown', kd); } };
  };

  /* ---------- strumming patterns ---------- */
  const PATTERNS = { walk: ['Steady walk', 'D-D-D-D-'], skip: ['Walk and skip', 'D-DUD-DU'], camp: ['Campfire', 'D-DU-UDU'], waltz: ['Waltz', 'B-D-D-'], boom: ['Boom-chick', 'B-D-b-D-'], six: ['Sixteenth groove', 'D-DU-UDUD-DU-UDU'], shuffle: ['Blues shuffle', 'D-UD-UD-UD-U'] };
  W.strum = (el, o, done) => {
    const names = o.patterns || Object.keys(PATTERNS); let p = names[0], bpm = o.bpm || 70, chord = o.chord || 'Em', hear = true, player = null, bars = 0;
    el.innerHTML = `${names.length > 1 ? `<div class="chips" role="group" aria-label="Pattern">${names.map(n => `<button data-p="${n}">${PATTERNS[n][0]}</button>`).join('')}</div>` : ''}<div class="strumview" aria-hidden="true"><svg viewBox="0 0 420 170" preserveAspectRatio="xMidYMid meet">${[0, 1, 2, 3, 4, 5].map(i => `<line data-sl="${i}" x1="-900" x2="1320" y1="${48 + i * 15}" y2="${48 + i * 15}" stroke-width="${4.4 - i * .6}"/>`).join('')}<g class="shand">${FS.art.strumhand}</g></svg></div><div class="arrows" aria-hidden="true"></div><p class="say" aria-live="polite"></p><div class="row"><button class="btn" data-go>Start</button><label class="check"><input type="checkbox" data-hear checked> Play the strums for me</label><label class="field inline">Chord <select data-ch>${['Muted', 'Em', 'Am', 'E', 'A', 'D', 'G', 'C', 'tiny C'].map(c => `<option ${c === chord ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>${range('bpm', 'Speed', 40, 130, bpm, ' beats a minute')}`;
    const say = $(el, '.say'), per = n => n === 'six' ? 4 : n === 'shuffle' ? 3 : 2;
    const draw = () => { const s = PATTERNS[p][1], k = per(p), lab = k === 4 ? ['', 'e', '&', 'a'] : k === 3 ? ['', '', 'a'] : ['', '&']; $(el, '.arrows').innerHTML = [...s].map((c, i) => `<span data-i="${i}" class="${c === '-' ? 'gap' : c === 'U' ? 'up' : 'dn'}"><b>${c === 'D' ? '↓' : c === 'U' ? '↑' : c === '-' ? '' : '●'}</b><small>${i % k === 0 ? i / k + 1 : lab[i % k]}</small></span>`).join(''); $$(el, '[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); say.textContent = p === 'waltz' || p === 'boom' ? 'A dot is one bass string. An arrow is a strum.' : p === 'walk' ? 'Down on every beat. Let your arm swing.' : 'An empty box means your hand moves but misses the strings.'; };
    /* The hand swings all the time. It lifts off the strings when the pattern leaves a gap. */
    const hand = $(el, '.shand'), rest = () => { hand.style.transform = 'translate(230px,24px)'; hand.style.opacity = 1; };
    const moveHand = (b, k, s) => { const swing = k === 4 ? b * 2 : b, ph = swing % 1, y = 78 + 62 * Math.sin(2 * Math.PI * ph), step = Math.round(b * k) % s.length, hit = s[step] !== '-'; hand.style.transform = `translate(${hit ? 230 : 246}px,${y - 8}px) scale(${hit ? 1 : 1.12})`; hand.style.opacity = hit ? 1 : .5; };
    const start = () => {
      stop(); const s = PATTERNS[p][1], k = per(p), len = s.length / k, ev = [], fr = chord === 'Muted' ? null : M.CHORDS[chord].f; bars = 0;
      [...s].forEach((c, i) => { if (c === '-') return; ev.push({ b: i / k, play: t => { if (!hear) return; if (!fr) { A.mute(t); return; } if (c === 'B' || c === 'b') { const st = M.strings(M.CHORDS[chord]), q = c === 'B' ? st[0] : st[Math.min(2, st.length - 1)]; A.pluck(M.midi(q.s, q.f), t, .65); } else A.strum(fr, t, { up: c === 'U', vel: i % (k * 2) === 0 ? .5 : .38 }); } }); }); for (let i = 0; i < len; i++) ev.push({ b: i, play: t => A.click(t, i === 0) });
      let last = -1; player = new A.Player({ events: ev, beats: len, bpm, loop: true, countIn: 4, meter: len === 3 ? 3 : 4, onBeat: (b, c) => { if (c) { say.textContent = `Ready… ${Math.ceil(-b)}`; return; } moveHand(b, k, s); const i = Math.floor(b * k + .08) % s.length; if (i !== last) { if (i < last) { bars++; if (bars === 8) done(1, `${PATTERNS[p][0]} for 8 bars`); say.textContent = `${bars} bars in time with the click`; } last = i; $$(el, '.arrows span').forEach((x, j) => x.classList.toggle('now', j === i)); } } }); player.start(); $(el, '[data-go]').textContent = 'Stop';
    };
    const stop = () => { if (player) { player.stop(); player = null; } A.stopAll(); $(el, '[data-go]').textContent = 'Start'; rest(); $$(el, '.arrows .now').forEach(x => x.classList.remove('now')); };
    $(el, '[data-go]').onclick = () => player ? stop() : start(); $$(el, '[data-p]').forEach(b => b.onclick = () => { p = b.dataset.p; const r = !!player; stop(); draw(); if (r) start(); });
    $(el, '[data-hear]').onchange = e => { hear = e.target.checked; }; $(el, '[data-ch]').onchange = e => { chord = e.target.value; if (player) start(); }; bindRange(el, 'bpm', v => { bpm = v; if (player) player.setBpm(v); }); draw(); rest();
    return { stop };
  };

  /* ---------- metronome ---------- */
  W.metro = (el, o, done) => {
    let bpm = o.bpm || 80, meter = o.meter || 4, sub = 1, player = null, taps = [];
    el.innerHTML = `<div class="metro"><div class="beats" aria-hidden="true"></div><p class="bpm"><b>${bpm}</b> beats a minute</p></div>${range('bpm', 'Speed', 40, 208, bpm)}<div class="row"><button class="btn" data-go>Start</button><button class="btn ghost" data-taptempo>Tap the speed</button><label class="field inline">Beats <select data-m>${[2, 3, 4, 6].map(x => `<option ${x === meter ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="field inline">Clicks <select data-s><option value="1">Every beat</option><option value="2">Two per beat</option><option value="3">Three per beat</option><option value="4">Four per beat</option></select></label></div>${o.ladder ? '<p class="muted">Five clean plays, then go up 6. One mistake, drop back 12.</p><div class="row"><button class="btn ghost" data-up>5 clean plays: up 6</button><button class="btn ghost" data-down>Mistake: down 12</button></div>' : ''}`;
    const dots = () => { $(el, '.beats').innerHTML = '<i></i>'.repeat(meter); }, set = v => { bpm = Math.max(40, Math.min(208, Math.round(v))); const r = $(el, '[data-k="bpm"]'); r.value = bpm; r.closest('label').querySelector('output').textContent = bpm; $(el, '.bpm b').textContent = bpm; if (player) player.setBpm(bpm); };
    const start = () => { stop(); const ev = []; for (let i = 0; i < meter * sub; i++) ev.push({ b: i / sub, play: t => i % sub === 0 ? A.click(t, i === 0) : A.tone(800, t, .03, 'square', .04) }); player = new A.Player({ events: ev, beats: meter, bpm, loop: true, onBeat: b => { const k = Math.floor(b); $$(el, '.beats i').forEach((x, i) => x.className = i === k ? (k === 0 ? 'one' : 'on') : ''); } }); player.start(); $(el, '[data-go]').textContent = 'Stop'; done(1, 'Metronome practice'); };
    const stop = () => { if (player) { player.stop(); player = null; } A.stopAll(); $(el, '[data-go]').textContent = 'Start'; };
    $(el, '[data-go]').onclick = () => player ? stop() : start(); $(el, '[data-m]').onchange = e => { meter = +e.target.value; dots(); if (player) start(); }; $(el, '[data-s]').onchange = e => { sub = +e.target.value; if (player) start(); }; bindRange(el, 'bpm', set);
    $(el, '[data-taptempo]').onclick = () => { const t = performance.now(); taps = taps.filter(x => t - x < 3000); taps.push(t); if (taps.length > 2) set(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))); };
    if (o.ladder) { $(el, '[data-up]').onclick = () => { set(bpm + 6); best('ladder', bpm, ' bpm'); }; $(el, '[data-down]').onclick = () => set(bpm - 12); } dots();
    return { stop };
  };

  /* ---------- play-along band ---------- */
  W.jam = (el, o, done) => {
    const SETS = { 'Em and Am': ['Em', 'Em', 'Am', 'Am'], 'G, D, Em, C': ['G', 'D', 'Em', 'C'], 'C, Am, F, G': ['C', 'Am', 'Fmaj7', 'G'], 'A, D, E': ['A', 'D', 'A', 'E'], '12-bar blues in A': ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'], 'Am7 and D7': ['Am7', 'D7'], 'Tiny C and G7': ['tiny C', 'tiny C', 'tiny G7', 'tiny G7'], 'One chord: Am': ['Am'] };
    const names = o.sets || Object.keys(SETS); let set = names[0], bpm = o.bpm || 80, guitar = true, player = null, rounds = 0; const teams = !!o.teams;
    el.innerHTML = `<label class="field">Chords <select data-set>${names.map(n => `<option>${n}</option>`).join('')}</select></label><div class="jam"><div data-now></div><div data-next></div></div><div class="barsrow" aria-hidden="true"></div>${teams ? `<div class="teams"><div><b>Easy part</b><span>One strum on beat 1</span></div><div><b>Standard part</b><span>Down on 1, 2, 3, 4</span></div><div><b>Extra part</b><span>Campfire pattern, or a solo</span></div></div>` : ''}<div class="row"><button class="btn" data-go>Start the band</button><label class="check"><input type="checkbox" data-g checked> Guitar plays along</label></div>${range('bpm', 'Speed', 50, 140, bpm, ' beats a minute')}${o.scale ? `<p class="muted">Solo with these notes. Gold rings are home.</p><div data-scale></div>` : ''}`;
    if (o.scale) { const pent = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]]; $(el, '[data-scale]').innerHTML = M.neck({ from: 4, to: 9, tap: true, dots: pent.map(([s, f]) => ({ s, f, t: M.noteAt(s, f), ring: M.noteAt(s, f) === 'A', c: f === 5 ? '#2F6DB5' : f === 7 ? '#D9481F' : '#7A5BA6' })) }); tapNeck($(el, '[data-scale]')); }
    const card = (c, l) => `<p>${l}</p>${M.chordCard(c, { w: l === 'Now' ? 170 : 112, interactive: false })}`;
    const show = i => { const s = SETS[set], n = s.length; $(el, '[data-now]').innerHTML = card(s[i % n], 'Now'); $(el, '[data-next]').innerHTML = card(s[(i + 1) % n], 'Next'); $(el, '.barsrow').innerHTML = s.map((c, k) => `<span class="${k === i ? 'now' : ''}">${M.label(c)}</span>`).join(''); };
    const start = () => {
      stop(); const s = SETS[set], ev = [], swing = /blues/.test(set) ? 2 / 3 : .5; rounds = 0;
      s.forEach((c, i) => { const b0 = i * 4, st = M.strings(M.CHORDS[c]), root = Math.min(...st.map(x => M.midi(x.s, x.f))); for (let b = 0; b < 4; b++) { ev.push({ b: b0 + b, play: t => { if (b % 2 === 0) A.kick(t); else A.snare(t); A.hat(t); } }); ev.push({ b: b0 + b + swing, play: t => A.hat(t) }); if (b % 2 === 0) ev.push({ b: b0 + b, play: t => A.pluck(root > 47 ? root - 12 : root, t, .55, .5) }); } [[0, 0], [1, 0], [1 + swing, 1], [2 + swing, 1], [3, 0], [3 + swing, 1]].forEach(([b, up]) => ev.push({ b: b0 + b, play: t => guitar && A.strum(M.CHORDS[c].f, t, { up: !!up, vel: up ? .24 : .33 }) })); });
      let last = -1; player = new A.Player({ events: ev, beats: s.length * 4, bpm, loop: true, countIn: 4, onBeat: (b, c) => { const i = c ? 0 : Math.floor(b / 4); if (i !== last) { if (i < last || (s.length === 1 && last >= 0)) { rounds++; } show(i); last = i; } if (!c && !player.told && player.beatNow() > 32) { player.told = true; done(1, 'Played with the band'); } } }); player.start(); $(el, '[data-go]').textContent = 'Stop the band';
    };
    const stop = () => { if (player) { player.stop(); player = null; } A.stopAll(); $(el, '[data-go]').textContent = 'Start the band'; };
    $(el, '[data-go]').onclick = () => player ? stop() : start(); $(el, '[data-set]').onchange = e => { set = e.target.value; const r = !!player; stop(); show(0); if (r) start(); }; $(el, '[data-g]').onchange = e => { guitar = e.target.checked; }; bindRange(el, 'bpm', v => { bpm = v; if (player) player.setBpm(v); }); show(0);
    return { stop };
  };

  function tapNeck(el, fn) { $$(el, '.hit').forEach(h => { h.onpointerdown = () => { const s = +h.dataset.s, f = +h.dataset.f; A.pluck(M.midi(s, f)); if (fn) fn(s, f, h); }; }); }

  /* ---------- scale or note map ---------- */
  const SCALES = { pent: [0, 3, 5, 7, 10], major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], triad: [0, 4, 7] };
  W.scale = (el, o, done) => {
    const dots = o.dots ? o.dots.map(([s, f, t, ring]) => ({ s, f, t: t || M.noteAt(s, f), ring })) : M.scaleDots(o.root, SCALES[o.scale], o.from, o.to, { labels: o.labels, open: o.open });
    el.innerHTML = `${o.compare ? `<div class="chips">${o.compare.map((c, i) => `<button data-c="${i}" aria-pressed="${i === 0}">${c[0]}</button>`).join('')}</div>` : ''}<div data-n>${M.neck({ from: o.from, to: o.to, dots, tap: true, open: o.open })}</div><div class="row"><button class="btn" data-play>Play it</button><span class="muted">Tap any place on the neck to hear it.</span></div>`;
    let cur = dots, player = null;
    const wire = () => tapNeck($(el, '[data-n]')); wire();
    const order = () => { const seen = new Set(); return cur.slice().sort((a, b) => M.midi(a.s, a.f) - M.midi(b.s, b.f) || b.s - a.s).filter(d => { const m = M.midi(d.s, d.f); if (seen.has(m)) return false; seen.add(m); return true; }); };
    const stop = () => { if (player) player.stop(); player = null; A.stopAll(); $$(el, '.nd.lit').forEach(x => x.classList.remove('lit')); };
    $(el, '[data-play]').onclick = () => { stop(); const seq = order(); player = new A.Player({ events: seq.map((d, i) => ({ b: i, play: t => A.pluck(M.midi(d.s, d.f), t, .6) })), beats: seq.length + 1, bpm: o.bpm || 150, onBeat: b => { const d = seq[Math.floor(b)]; $$(el, '.nd').forEach(x => x.classList.toggle('lit', !!d && +x.dataset.s === d.s && +x.dataset.f === d.f)); }, onEnd: () => { stop(); done(1, 'Played the shape'); } }); player.start(); };
    $$(el, '[data-c]').forEach(b => b.onclick = () => { stop(); $$(el, '[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); const [, r, sc] = o.compare[+b.dataset.c]; cur = M.scaleDots(r, SCALES[sc], o.from, o.to, { labels: o.labels }); $(el, '[data-n]').innerHTML = M.neck({ from: o.from, to: o.to, dots: cur, tap: true }); wire(); });
    return { stop };
  };

  /* ---------- find the note ---------- */
  W.find = (el, o, done) => {
    const strs = o.strings || [1, 2, 3, 4, 5, 6], to = o.to || 3, total = o.rounds || 8, nat = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], tid = []; let want = null, n = 0, right = 0, tries = 0, t0 = 0;
    el.innerHTML = `<p class="ask" aria-live="polite">Find notes on the neck</p><div data-n></div><div class="row"><button class="btn" data-go>Start</button></div><p class="say" aria-live="polite">${strs.length < 6 ? `Strings ${strs.join(' and ')} only.` : 'Any string counts.'}</p><div class="pips" aria-hidden="true">${'<i></i>'.repeat(total)}</div>`;
    const ask = $(el, '.ask'), say = $(el, '.say'); let spots = []; for (const s of strs) for (let f = 0; f <= to; f++) { const nm = M.noteAt(s, f); if (nat.includes(nm)) spots.push(nm); }
    const draw = (d = []) => { $(el, '[data-n]').innerHTML = M.neck({ from: 1, to, dots: d, tap: true }); tapNeck($(el, '[data-n]'), hit); };
    const next = () => { if (n >= total) { want = null; const sec = Math.round((Date.now() - t0) / 1000); ask.textContent = 'Finished'; say.innerHTML = `<b>${right} of ${total}</b> first time, in ${sec} seconds.`; $(el, '[data-go]').hidden = false; draw(); done(right / total, `${right} of ${total} notes`); best('find', right, ` of ${total}`); return; } let w; do { w = pick(spots); } while (w === want); want = w; tries = 0; ask.innerHTML = `Find <b>${w}</b>`; say.textContent = ''; draw(); };
    const hit = (s, f) => { if (!want) return; const nm = M.noteAt(s, f), ok = nm === want && strs.includes(s); if (ok) { if (!tries) right++; $$(el, '.pips i')[n].className = tries ? 'off' : 'ok'; n++; draw([{ s, f, t: nm, c: '#3F8A60' }]); const w = want; want = null; later(tid, () => { want = w; next(); }, 650); } else { tries++; say.textContent = strs.includes(s) ? `That’s ${nm}. ${tries > 1 ? 'Here’s a hint.' : 'Try again.'}` : `Use string ${strs.join(' or ')}.`; if (tries > 1) { const d = []; strs.forEach(q => { for (let k = 0; k <= to; k++) if (M.noteAt(q, k) === want) d.push({ s: q, f: k, t: '?', c: '#A8620F' }); }); draw(d); } } };
    $(el, '[data-go]').onclick = e => { e.target.hidden = true; n = right = 0; t0 = Date.now(); $$(el, '.pips i').forEach(i => i.className = ''); next(); }; draw();
    return { stop: () => tid.forEach(clearTimeout) };
  };

  /* ---------- song player ---------- */
  W.song = (el, o, done) => {
    const s = FS.song(o.song || o.id), meter = s.meter || 4; let bpm = Math.round(s.bpm * (o.speed || 1)), player = null, guide = true, click = true, loop = null, base = s.bpm;
    let ev = [], beats = 0, html = '', bars = [], used = [...new Set(s.kind === 'tab' ? s.chords.map(c => c[2]) : s.lines.flat().map(x => x[0]).filter(Boolean))];
    const sw = b => { if (!s.swing) return b; const f = b % 1; return Math.abs(f - .5) < 1e-6 ? b - f + 2 / 3 : b; };
    if (s.kind === 'tab') {
      let k = 0; bars = M.parseTab(s.tab).map((bar, i) => { const st = beats, len = bar.reduce((a, n) => a + n.d, 0), words = s.words.slice(k, k + bar.length); k += bar.length; let b = beats; bar.forEach(n => { const at = b; ev.push({ b: sw(at), play: (t, spb) => guide && n.notes.forEach(([q, f]) => A.pluck(M.midi(q, f), t, .62, Math.max(.12, n.d * spb * .96))) }); b += n.d; }); html += M.tabBar(bar, { index: i, words, start: st, chord: s.chords.filter(c => c[0] === i).map(c => [c[1], M.label(c[2])]) }).svg; beats += len; return [st, beats]; });
      html = `<div class="tabwrap" role="img" aria-label="Tab for ${esc(s.title)}">${html}</div>`;
    } else {
      const names = !/^\d+$/.test(s.lines[0][s.lines[0].length - 1][2]);
      html = `<div class="sheet ${names ? '' : 'grid'}">` + s.lines.map(l => `<div class="line">${l.map(([c, d, w]) => { const st = beats, fr = c && M.CHORDS[c].f; if (fr) for (let i = 0; i < d; i++) { const down = (st + i - (s.pickup || 0) + meter * 4) % meter === 0; ev.push({ b: st + i, play: t => guide && A.strum(fr, t, { vel: down ? .44 : .3 }) }); if (s.swing) ev.push({ b: st + i + 2 / 3, play: t => guide && A.strum(fr, t, { up: true, vel: .2 }) }); } beats += d; bars.push([st, beats]); return `<button class="seg" data-b="${st}" data-e="${beats}" data-c="${esc(c)}"><b>${c ? esc(M.label(c)) : '&nbsp;'}</b><span>${esc(w) || '&nbsp;'}</span></button>`; }).join('')}</div>`).join('') + `</div>`;
    }
    const tuneEv = []; if (s.tune) { let b = 0; s.tune.split(' ').forEach(x => { const [m, d] = x.split(':').map(Number); const at = b; tuneEv.push({ b: at, play: (t, spb) => A.pluck(m, t, .72, d * spb * .95) }); b += d; }); }
    let tune = !!s.tune;
    el.innerHTML = `<div class="songplayer"><p class="count" aria-live="polite">${s.about}</p>${html}<div class="row"><button class="btn big" data-go>Play</button><label class="check"><input type="checkbox" data-g checked> ${s.kind === 'tab' ? 'Play the notes for me' : 'Strum for me'}</label>${s.tune ? '<label class="check"><input type="checkbox" data-t checked> Play the tune</label>' : ''}<label class="check"><input type="checkbox" data-c checked> Click</label></div>${range('sp', 'Speed', 40, 130, Math.round(bpm / base * 100), '%')}<p class="muted">${s.kind === 'tab' ? 'Tap a bar to loop it. Tap it again to play the whole tune.' : 'Tap a chord to hear it.'}</p>${used.length && s.kind !== 'tab' ? `<div class="chordrow">${used.map(c => M.chordCard(c, { w: 116 })).join('')}</div>` : ''}${FS.canListen(s) && !o.nocheck ? `<p class="checkplay"><a class="btn ghost" href="#/listen/${s.id}">Check my playing with the microphone</a></p>` : ''}</div>`;
    const count = $(el, '.count'), tn = $$(el, '.tn'), segs = $$(el, '.seg');
    const lit = b => { let act = null; tn.forEach(x => { const on = b != null && +x.dataset.b <= b + .02; x.classList.remove('now'); if (on) act = x; }); if (act) { act.classList.add('now'); const sv = act.closest('svg'); if (sv !== lit.sv) { lit.sv = sv; const r = sv.getBoundingClientRect(); if (r.bottom > innerHeight - 90 || r.top < 60) sv.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } segs.forEach(x => { const on = b != null && b >= +x.dataset.b - .02 && b < +x.dataset.e - .02; if (on && !x.classList.contains('now')) { const r = x.getBoundingClientRect(); if (r.bottom > innerHeight - 90) x.scrollIntoView({ block: 'center', behavior: 'smooth' }); } x.classList.toggle('now', on); }); };
    const start = () => {
      stop(); const all = ev.slice(); tuneEv.forEach(e => all.push({ b: e.b, play: (t, q) => tune && e.play(t, q) })); for (let i = 0; i < beats; i++) all.push({ b: i, play: t => click && A.click(t, (i - (s.pickup || 0) + meter * 4) % meter === 0) });
      const from = loop == null ? 0 : bars[loop][0], to = loop == null ? beats : bars[loop][1];
      player = new A.Player({ events: all, beats, bpm, meter, from, to, loop: loop != null, countIn: s.pickup && loop == null ? meter * 2 - s.pickup : meter === 2 ? 4 : meter, onBeat: (b, c) => { if (c) { count.innerHTML = `<b>${Math.ceil(-b)}</b>`; return; } count.textContent = loop != null ? `Looping bar ${loop + 1}` : s.title; lit(b); }, onEnd: () => { stop(); count.innerHTML = `<b>Finished!</b> ${bpm < base ? 'Nudge the speed up when it feels easy.' : 'Now switch off “for me” and play it yourself.'}`; const pc = Math.round(bpm / base * 100); done(1, `${s.title} at ${pc}% speed`); best('song-' + s.id, pc, '% speed'); if (FS.app) FS.app.played(s.id); } }); player.start(); $(el, '[data-go]').textContent = 'Stop';
    };
    const stop = () => { if (player) player.stop(); player = null; A.stopAll(); $(el, '[data-go]').textContent = 'Play'; lit(null); };
    $(el, '[data-go]').onclick = () => player ? stop() : start(); $(el, '[data-g]').onchange = e => { guide = e.target.checked; }; $(el, '[data-c]').onchange = e => { click = e.target.checked; }; const tb = $(el, '[data-t]'); if (tb) tb.onchange = e => { tune = e.target.checked; };
    bindRange(el, 'sp', v => { bpm = Math.round(base * v / 100); if (player) player.setBpm(bpm); });
    $$(el, '.tabbar').forEach(b => b.onclick = () => { const i = +b.dataset.bar; loop = loop === i ? null : i; $$(el, '.tabbar').forEach(x => x.classList.toggle('loop', +x.dataset.bar === loop)); count.textContent = loop == null ? 'Playing the whole tune.' : `Bar ${i + 1} will loop.`; if (player) start(); });
    segs.forEach(x => x.onclick = () => { const c = x.dataset.c; if (c && !player) A.strum(M.CHORDS[c].f); }); $$(el, '.chordbox').forEach(b => b.onclick = () => A.strum(M.CHORDS[b.dataset.chord].f));
    return { stop };
  };

  /* ---------- write your own little tune ---------- */
  W.compose = (el, o, done) => {
    const slots = o.slots || 8, p = FS.store.player(), key = 'tune', rows = o.rows || [[1, 3], [1, 1], [1, 0], [2, 3], [2, 1], [2, 0]]; let grid = (p && p.notes[key] && p.notes[key].length === slots) ? p.notes[key].slice() : Array(slots).fill(null), player = null;
    const draw = () => { $(el, '.grid').innerHTML = rows.map(([s, f], r) => `<div class="gr"><span>${M.noteAt(s, f)}<small>${s}.${f}</small></span>${grid.map((g, c) => `<button data-r="${r}" data-c="${c}" aria-label="Beat ${c + 1}, note ${M.noteAt(s, f)}" aria-pressed="${g === r}"></button>`).join('')}</div>`).join(''); $$(el, '[data-r]').forEach(b => b.onclick = () => { const r = +b.dataset.r, c = +b.dataset.c; grid[c] = grid[c] === r ? null : r; if (grid[c] != null) A.pluck(M.midi(...rows[r])); draw(); if (p) { p.notes[key] = grid; FS.store.save(); } }); };
    el.innerHTML = `<p class="muted">Each column is one beat. The small numbers are string and fret.</p><div class="grid"></div><div class="row"><button class="btn" data-go>Play my tune</button><button class="btn ghost" data-rand>Surprise me</button><button class="btn ghost" data-clear>Clear</button></div><p class="say" aria-live="polite"></p>`;
    const stop = () => { if (player) player.stop(); player = null; A.stopAll(); };
    $(el, '[data-go]').onclick = () => { stop(); if (grid.every(g => g == null)) { $(el, '.say').textContent = 'Tap some squares first.'; return; } player = new A.Player({ events: grid.map((g, i) => ({ b: i, play: t => { A.click(t, i % 4 === 0); if (g != null) A.pluck(M.midi(...rows[g]), t, .7); } })), beats: slots, bpm: 108, onBeat: b => $$(el, '[data-c]').forEach(x => x.classList.toggle('now', +x.dataset.c === Math.floor(b))), onEnd: () => { stop(); $$(el, '.now').forEach(x => x.classList.remove('now')); $(el, '.say').textContent = 'Now play it on your guitar.'; done(1, 'Wrote a tune'); } }); player.start(); };
    $(el, '[data-rand]').onclick = () => { let r = Math.floor(Math.random() * rows.length); grid = grid.map((_, i) => { r = Math.max(0, Math.min(rows.length - 1, r + pick([-1, 0, 1, 1, -1]))); return i % 4 === 3 && Math.random() < .5 ? null : r; }); if (p) { p.notes[key] = grid; FS.store.save(); } draw(); }; $(el, '[data-clear]').onclick = () => { grid = Array(slots).fill(null); if (p) { p.notes[key] = grid; FS.store.save(); } draw(); }; draw();
    return { stop };
  };

  /* ---------- sound story ---------- */
  W.story = (el, o, done) => {
    const S = [['Knock', '✊', t => { A.mute(t); A.kick(t); A.kick(t + .22); }], ['Rain', '☂', t => { for (let i = 0; i < 9; i++) A.pluck(pick([64, 67, 69, 71, 76]), t + i * .13, .22, .3); }], ['Thunder', '⚡', t => { A.strum([0, 0, 0, null, null, null], t, { vel: .95 }); A.strum([1, 1, 1, null, null, null], t + .3, { vel: .8 }); }], ['Tiptoe', '👣', t => [64, 65, 64, 65].forEach((m, i) => A.pluck(m, t + i * .3, .25, .15))], ['Slide', '⤴', t => { for (let i = 0; i < 14; i++) A.pluck(40 + i, t + i * .05, .4, .07); }], ['Goodnight', '☾', t => A.strum([3, 2, 0, 0, 0, 3], t, { vel: .3, spread: .16 })]]; let seq = []; const tid = [], used = new Set();
    el.innerHTML = `<div class="pads">${S.map((s, i) => `<button data-i="${i}"><span aria-hidden="true">${s[1]}</span>${s[0]}</button>`).join('')}</div><div class="storyline" aria-live="polite"></div><div class="row"><button class="btn" data-go>Play my story</button><button class="btn ghost" data-clear>Start again</button></div>`;
    const line = () => { $(el, '.storyline').textContent = seq.length ? seq.map(i => S[i][0]).join(', then ') : 'Tap sounds to build a story.'; };
    $$(el, '[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; S[i][2](A.now() + .02); used.add(i); if (seq.length < 8) seq.push(i); line(); }); $(el, '[data-clear]').onclick = () => { seq = []; line(); };
    $(el, '[data-go]').onclick = () => { if (!seq.length) return; seq.forEach((i, k) => later(tid, () => { S[i][2](A.now() + .02); $$(el, '[data-i]').forEach(b => b.classList.toggle('now', +b.dataset.i === i)); }, k * 1500)); later(tid, () => { $$(el, '.now').forEach(x => x.classList.remove('now')); done(1, 'Told a sound story'); }, seq.length * 1500); }; line();
    return { stop: () => { tid.forEach(clearTimeout); A.stopAll(); } };
  };

  /* ---------- practice timer ---------- */
  W.timer = (el, o, done) => {
    const total = o.seconds || 60; let left = total, t = null; const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    el.innerHTML = `<div class="ptimer"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="run" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="100 100"/></svg><b>${fmt(left)}</b></div><button class="btn" data-go>Start the timer</button>`;
    const stop = () => { clearInterval(t); t = null; };
    $(el, '[data-go]').onclick = e => { A.init(); if (t) { stop(); e.target.textContent = 'Carry on'; return; } if (left <= 0) left = total; e.target.textContent = 'Pause'; t = setInterval(() => { left--; $(el, 'b').textContent = fmt(Math.max(0, left)); $(el, '.run').setAttribute('stroke-dasharray', `${left / total * 100} 100`); if (left <= 0) { stop(); A.fanfare(); e.target.textContent = 'Go again'; done(1, 'Practised'); } }, 1000); };
    return { stop };
  };

  /* ---------- notes to self ---------- */
  W.note = (el, o, done) => {
    const p = FS.store.player(), k = o.key; el.innerHTML = `<label class="field block">${esc(o.label)}<textarea rows="${o.rows || 5}" placeholder="${esc(o.placeholder || '')}">${esc((p && p.notes[k]) || '')}</textarea></label><p class="muted" aria-live="polite">Saved on this device as you type.</p>`;
    $(el, 'textarea').oninput = e => { if (p) { p.notes[k] = e.target.value; FS.store.save(); } if (e.target.value.trim().length > 20) done(1, 'Wrote it down'); }; return { stop() { } };
  };

  /* ---------- tuner ---------- */
  function detect(buf, sr, top = 420) {
    let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / buf.length); if (rms < 0.008) return null;
    const n = buf.length >> 1, lo = Math.floor(sr / top), hi = Math.min(n - 1, Math.floor(sr / 68)), d = new Float32Array(hi + 2); let sum = 0, tau = -1; const cm = new Float32Array(hi + 2); cm[0] = 1;
    for (let t = 1; t <= hi + 1; t++) { let s = 0; for (let i = 0; i < n; i++) { const x = buf[i] - buf[i + t]; s += x * x; } d[t] = s; sum += s; cm[t] = s * t / (sum || 1); }
    for (let t = lo; t <= hi; t++) if (cm[t] < 0.14) { while (t + 1 <= hi && cm[t + 1] < cm[t]) t++; tau = t; break; }
    if (tau < 0) return null; const a = cm[tau - 1], b = cm[tau], c = cm[tau + 1], sh = (a - c) / (2 * (a - 2 * b + c) || 1); return sr / (tau + sh);
  }
  W.tuner = (el, o, done) => {
    const T = [6, 5, 4, 3, 2, 1].map(s => ({ s, m: M.OPEN[s], n: M.STRING[s] })); let stream = null, raf = 0, an = null, buf, okFor = 0, good = new Set(), smooth = null;
    el.innerHTML = `<div class="tuner"><svg viewBox="0 0 300 160" role="img" aria-label="Tuning needle"><path d="M30 140A120 120 0 0 1 270 140" fill="none" stroke="var(--line)" stroke-width="14"/><path d="M137 21A120 120 0 0 1 163 21" fill="none" stroke="#3F8A60" stroke-width="14"/><g class="needle"><line x1="150" y1="140" x2="150" y2="38" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="140" r="9" fill="var(--ink)"/></g></svg><p class="tnote" aria-live="polite"><b>–</b><span>Pluck one string at a time</span></p></div><div class="row center"><button class="btn big" data-mic>Turn on the microphone</button></div><p class="muted center" data-msg>The sound is only used to find the pitch. Nothing is recorded or sent.</p><h4>Or match by ear</h4><div class="tstrings">${T.map(t => `<button data-m="${t.m}" data-s="${t.s}"><b>${t.n}</b><small>string ${t.s}</small></button>`).join('')}</div>`;
    const nd = $(el, '.needle'), nt = $(el, '.tnote b'), tx = $(el, '.tnote span');
    $$(el, '[data-m]').forEach(b => b.onclick = () => { A.stopAll(); for (let i = 0; i < 4; i++) A.pluck(+b.dataset.m, A.now() + i * 1.4, .8); });
    const loop = () => { an.getFloatTimeDomainData(buf); const f = detect(buf, A.ctx.sampleRate); if (f) { const m = 69 + 12 * Math.log2(f / 440), t = T.reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a), cents = (m - t.m) * 100; smooth = smooth == null || Math.abs(smooth - cents) > 60 ? cents : smooth * .7 + cents * .3; const c = Math.max(-50, Math.min(50, smooth)); nd.style.transform = `rotate(${c * 1.1}deg)`; nt.textContent = t.n; const far = Math.abs(m - t.m) > 2.6; tx.textContent = far ? 'Is this the right string?' : Math.abs(smooth) < 6 ? 'In tune' : smooth < 0 ? 'Too low. Tighten a little.' : 'Too high. Loosen a little.'; el.classList.toggle('intune', Math.abs(smooth) < 6); if (Math.abs(smooth) < 6) { if (++okFor === 12) { good.add(t.s); $(el, `[data-s="${t.s}"]`).classList.add('yes'); if (good.size === 6) { done(1, 'Tuned all six strings'); if (FS.app) FS.app.tuned(); } } } else okFor = 0; } raf = requestAnimationFrame(loop); };
    $(el, '[data-mic]').onclick = async e => { const msg = $(el, '[data-msg]'); if (stream) { stop(); e.target.textContent = 'Turn on the microphone'; return; } try { if (!navigator.mediaDevices) throw 0; stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); A.init(); an = A.ctx.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(4096); A.ctx.createMediaStreamSource(stream).connect(an); e.target.textContent = 'Turn off the microphone'; msg.textContent = 'Listening. Pluck a string and let it ring.'; loop(); } catch (x) { msg.textContent = 'The microphone isn’t available here. Allow it in your browser’s settings, or use the six buttons below and match each string by ear.'; } };
    const stop = () => { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; A.stopAll(); };
    return { stop };
  };
  W.none = () => ({ stop() { } });
  FS.widgets = W; FS.detectPitch = detect; FS.PATTERNS = PATTERNS;
  FS.speak = text => { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, '')); u.rate = .92; u.pitch = 1.05; speechSynthesis.speak(u); } catch (e) { /* no voice on this device */ } };
  FS.hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* nothing to stop */ } };
})();
