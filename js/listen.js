/* Listening to a real guitar. The microphone is used only while a listening activity is open. Nothing is recorded or sent. */
window.FS = window.FS || {};
(function () {
  const M = FS.music, A = FS.audio, W = FS.widgets, { esc } = M;
  const $ = (el, q) => el.querySelector(q);

  /* Finds separate plucked notes. onNote gets a midi number and how many cents it is out of tune. */
  class NoteListener {
    constructor(onNote, onLevel) { this.onNote = onNote; this.onLevel = onLevel; }
    async start() {
      if (!navigator.mediaDevices) throw new Error('no microphone');
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      A.init(); this.an = A.ctx.createAnalyser(); this.an.fftSize = 4096; this.buf = new Float32Array(4096); this.src = A.ctx.createMediaStreamSource(this.stream); this.src.connect(this.an);
      this.floor = 0.004; this.low = 0; this.state = 'quiet'; this.found = []; this.since = 0; this.on = true; this.timer = setInterval(() => this.tick(), 28);
    }
    tick() {
      if (!this.on) return; const b = this.buf; this.an.getFloatTimeDomainData(b); const now = performance.now();
      let s = 0; for (let i = b.length - 1024; i < b.length; i++) s += b[i] * b[i]; const level = Math.sqrt(s / 1024); if (this.onLevel) this.onLevel(Math.min(1, level * 9));
      this.low = this.low === 0 ? level : Math.min(level, this.low * 1.06 + 0.00002);
      const attack = level > 0.01 && level > this.low * 1.7 && now - this.since > 140;
      if (attack) { this.state = 'settle'; this.since = now; this.found = []; this.low = level; return; }
      if (this.state === 'settle' && now - this.since > 95) this.state = 'read';
      if (this.state === 'read') {
        const f = FS.detectPitch(b, A.ctx.sampleRate, 1050); if (f) this.found.push(69 + 12 * Math.log2(f / 440));
        if (this.found.length >= 4) { const v = this.found.slice().sort((x, y) => x - y), m = (v[1] + v[2]) / 2; if (v[3] - v[0] < 0.7) { this.state = 'done'; this.onNote(Math.round(m), Math.round((m - Math.round(m)) * 100)); } else this.found.shift(); }
        if (now - this.since > 700) this.state = 'done';
      }
    }
    stop() { this.on = false; clearInterval(this.timer); if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
  }

  /* What to play: a tune, a chord one string at a time, or a list of places on the neck */
  function targets(o) {
    if (o.song) { const s = FS.song(o.song); let k = 0; const out = []; M.parseTab(s.tab).slice(0, o.bars || 99).forEach((bar, i) => bar.forEach(n => { if (n.notes.length) out.push({ s: n.notes[0][0], f: n.notes[0][1], word: s.words[k], bar: i }); k++; })); return out; }
    if (o.chord) return M.strings(M.CHORDS[o.chord]);
    return o.notes.map(([s, f]) => ({ s, f }));
  }
  const canListen = s => s.kind === 'tab' && !s.tab.includes('+');
  const placeName = t => t.f === 0 ? `string ${t.s}, open` : `string ${t.s}, fret ${t.f}`;

  W.listen = (el, o, done) => {
    const list = targets(o), chord = o.chord; let i = 0, clean = 0, slips = 0, lis = null, hold = 0, skipped = 0; const tid = [];
    const view = () => {
      const t = list[i];
      if (chord) { const c = M.CHORDS[chord]; return `<div class="lchord">${M.chordBox(chord, { w: 190, interactive: false, hl: t ? [6 - t.s] : [] })}</div>`; }
      const from = 1, to = Math.max(4, ...list.map(x => x.f)); return `<div data-neck>${M.neck({ from, to: Math.min(to, 14), dots: t ? [{ s: t.s, f: t.f, t: t.f, c: '#D9481F', ring: true }] : [] })}</div>`;
    };
    el.innerHTML = `<div class="listen"><p class="target" aria-live="polite"></p><div data-view></div><div class="strip" aria-hidden="true"></div><div class="lrow"><div class="meter" aria-hidden="true"><i></i></div><p class="say" aria-live="polite">${chord ? 'Hold the chord, then pluck one string at a time.' : 'I’ll wait for each note, so take your time.'}</p></div><div class="row center"><button class="btn big" data-mic>Turn on the microphone</button><button class="btn ghost" data-hear>Hear this note</button><button class="btn ghost" data-skip hidden>Skip this one</button></div><p class="muted center" data-msg>Play on your real guitar. The sound is only used to find the note. Nothing is recorded or sent.</p></div>`;
    const target = $(el, '.target'), say = $(el, '.say'), mic = $(el, '[data-mic]'), skip = $(el, '[data-skip]');
    const strip = () => { const a = Math.max(0, i - 3); $(el, '.strip').innerHTML = list.slice(a, a + 9).map((t, k) => `<span class="${a + k < i ? 'got' : a + k === i ? 'now' : ''}"><b>${chord ? M.STRING[t.s] : t.f}</b><small>${chord ? 'string ' + t.s : esc(t.word || 'string ' + t.s)}</small></span>`).join(''); };
    const draw = () => { const t = list[i]; if (t) target.innerHTML = `Play <b>${M.noteAt(t.s, t.f)}</b> <span>${placeName(t)}</span>`; $(el, '[data-view]').innerHTML = view(); strip(); };
    const finish = () => { stop(); const n = list.length, sc = Math.max(0, clean / n); target.innerHTML = `<b>${sc === 1 ? 'Every note!' : 'You played it!'}</b>`; say.innerHTML = `${clean} of ${n} notes right first time${skipped ? `, ${skipped} skipped` : ''}.`; mic.hidden = false; mic.textContent = 'Play it again'; skip.hidden = true; i = 0; if (sc >= .8) A.fanfare(); else A.good(); done(sc, `Played ${clean} of ${n} notes on a real guitar`); if (FS.app) FS.app.heard(o.song ? 'song-' + o.song : chord ? 'chord-' + chord : 'notes', Math.round(sc * 100), n - skipped); };
    const next = ok => { if (ok && !slips) clean++; slips = 0; i++; skip.hidden = true; if (i >= list.length) { later(finish, 350); return; } draw(); };
    const later = (f, ms) => tid.push(setTimeout(f, ms));
    const heard = (m, cents) => {
      if (performance.now() < hold || i >= list.length) return; const t = list[i], want = M.midi(t.s, t.f), diff = m - want;
      if (diff === 0 || Math.abs(diff) === 12) { say.innerHTML = Math.abs(cents) > 28 ? `<b>Yes, ${M.name(m)}.</b> It’s a little ${cents > 0 ? 'high' : 'low'}, so check your tuning.` : `<b>Yes, ${M.name(m)}!</b>`; el.classList.add('hit'); later(() => el.classList.remove('hit'), 260); next(true); }
      else { slips++; const near = Math.abs(diff) <= 4; say.innerHTML = `I heard <b>${M.name(m)}</b>. ${near ? `Go ${diff < 0 ? 'up' : 'down'} ${Math.abs(diff)} fret${Math.abs(diff) > 1 ? 's' : ''}, or check the string.` : 'Check which string you’re on.'}`; if (slips >= 3) skip.hidden = false; }
    };
    const stop = () => { if (lis) lis.stop(); lis = null; $(el, '.meter i').style.width = 0; };
    mic.onclick = async () => {
      if (lis) return; i = clean = slips = skipped = 0; draw();
      try { lis = new NoteListener(heard, l => { $(el, '.meter i').style.width = l * 100 + '%'; }); await lis.start(); mic.hidden = true; $(el, '[data-msg]').textContent = 'Listening. Pluck one string at a time and let it ring.'; say.textContent = 'Ready when you are.'; if (o.kid) FS.speak('Ready! Play when you want to.'); }
      catch (e) { lis = null; $(el, '[data-msg]').textContent = 'The microphone isn’t available. Allow it in your browser or device settings and try again. You can still practise with “Hear this note” and “Next note”.'; skip.hidden = false; skip.textContent = 'Next note'; }
    };
    $(el, '[data-hear]').onclick = () => { const t = list[Math.min(i, list.length - 1)]; hold = performance.now() + 1500; A.pluck(M.midi(t.s, t.f), 0, .7, 1); };
    skip.onclick = () => { skipped++; slips = 1; next(false); }; draw();
    return { stop: () => { stop(); tid.forEach(clearTimeout); A.stopAll(); } };
  };

  /* Choose anything the app can listen to */
  W.listenpick = (el, o, done) => {
    const songs = FS.songs.filter(canListen), chords = ['tiny C', 'tiny G7', 'Em', 'Am', 'E', 'A', 'D', 'G', 'C', 'Dm', 'Fmaj7', 'F', 'Bm']; let w = null;
    el.innerHTML = `<label class="field block">What will you play?<select><optgroup label="Tunes and exercises">${songs.map(s => `<option value="s:${s.id}">${esc(s.title)}</option>`).join('')}</optgroup><optgroup label="Chords, one string at a time">${chords.map(c => `<option value="c:${esc(c)}">${esc(c.replace('tiny', 'Tiny'))}</option>`).join('')}</optgroup></select></label><div data-in></div>`;
    const sel = $(el, 'select'), go = () => { if (w) w.stop(); const [k, v] = sel.value.split(':'); w = W.listen($(el, '[data-in]'), k === 's' ? { song: v } : { chord: v }, done); }; sel.onchange = go; go();
    return { stop: () => { if (w) w.stop(); } };
  };
  FS.canListen = canListen; FS.NoteListener = NoteListener;
})();
