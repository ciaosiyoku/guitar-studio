/* Points, levels, the stage, badges, daily mix and small daily goals. */
window.FS = window.FS || {};
(function () {
  const ST = FS.store, { esc } = FS.music;
  const LEVELS = [0, 80, 200, 360, 560, 800, 1100, 1450, 1850, 2300, 2800, 3400, 4100];
  const ITEMS = [null, 'A rug to stand on', 'A spotlight', 'An amplifier', 'String lights', 'A plant for luck', 'Your name in lights', 'The first fans', 'A drummer', 'A second spotlight', 'Another guitarist', 'A bigger crowd', 'A starry sky'];
  const level = p => { let l = 0; while (l + 1 < LEVELS.length && p.points >= LEVELS[l + 1]) l++; return l; };
  const nextUp = p => { const l = level(p); return l + 1 < LEVELS.length ? { item: ITEMS[l + 1], need: LEVELS[l + 1] - p.points, from: LEVELS[l], to: LEVELS[l + 1] } : null; };

  /* The stage: starts bare and fills up as the player practises */
  function stage(p, { reveal } = {}) {
    const l = level(p), has = n => l >= n, A = FS.art, fig = (i, x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${A.figures[i]}</g>`, cls = n => reveal === n ? ' class="reveal"' : '';
    let s = `<svg class="stage" viewBox="0 0 960 400" role="img" aria-label="${esc(p.name)}’s stage${l ? ' with ' + ITEMS.slice(1, l + 1).join(', ').toLowerCase() : ', ready to fill up'}" preserveAspectRatio="xMidYMax slice"><rect width="960" height="400" fill="#1D3557"/><rect x="0" y="0" width="70" height="330" fill="#9E2F24"/><rect x="890" y="0" width="70" height="330" fill="#9E2F24"/><path d="M18 0v330M44 0v330M916 0v330M942 0v330" stroke="#7E241B" stroke-width="6"/>`;
    if (has(12)) s += `<g${cls(12)} fill="#FCE9B8">${[[130, 60], [210, 110], [300, 40], [640, 70], [720, 34], [800, 100], [560, 26], [420, 88], [860, 50], [100, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}"/>`).join('')}</g>`;
    if (has(6)) s += `<g${cls(6)}><rect x="${480 - Math.max(120, p.name.length * 17 + 40)}" y="24" width="${2 * Math.max(120, p.name.length * 17 + 40)}" height="66" rx="8" fill="#14243D" stroke="#F2A93B" stroke-width="4"/><text x="480" y="70" text-anchor="middle" font-size="40" font-weight="700" fill="#F2A93B">${esc(p.name)}</text></g>`;
    if (has(4)) s += `<g${cls(4)}><path d="M70 20Q275 120 480 ${has(6) ? 96 : 40}Q685 120 890 20" fill="none" stroke="#0E1B2F" stroke-width="3"/>${[[130, 48], [200, 72], [270, 86], [340, 86], [410, 82], [550, 82], [620, 86], [690, 86], [760, 72], [830, 48]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${['#F2A93B', '#E4572E', '#6FC1B5'][i % 3]}"/>`).join('')}</g>`;
    if (has(2)) s += `<path${cls(2)} d="M300 0L330 0L560 352L330 352Z" fill="#FFF1C9" opacity=".2"/>`;
    if (has(9)) s += `<path${cls(9)} d="M640 0L670 0L640 352L410 352Z" fill="#FFF1C9" opacity=".2"/>`;
    s += `<rect y="322" width="960" height="78" fill="#7A4F35"/><path d="M0 322h960M0 348h960M0 376h960" stroke="#5F3B26" stroke-width="3"/>`;
    if (has(1)) s += `<ellipse${cls(1)} cx="480" cy="350" rx="190" ry="26" fill="#E4572E" stroke="#F2A93B" stroke-width="6"/>`;
    if (has(8)) s += `<g${cls(8)}><g transform="translate(700,262) scale(.42)">${A.drummer}</g></g>`;
    if (has(3)) s += `<g${cls(3)}><rect x="170" y="262" width="104" height="84" rx="8" fill="#2B2A3D"/><rect x="180" y="284" width="84" height="54" rx="4" fill="#6B6A7C"/><circle cx="222" cy="311" r="20" fill="#2B2A3D"/>${[0, 1, 2, 3].map(i => `<circle cx="${190 + i * 14}" cy="273" r="4" fill="#F2A93B"/>`).join('')}</g>`;
    if (has(5)) s += `<g${cls(5)}><path d="M110 344l8-40h34l8 40z" fill="#C97F35"/><path d="M135 306c-30-14-36-46-24-66 14 12 22 34 24 66zm0 0c-4-34 8-66 26-78 6 26-4 60-26 78zm0 0c10-26 32-38 50-36-6 20-26 34-50 36z" fill="#4C9F70"/></g>`;
    if (has(10)) s += `<g${cls(10)}>${fig((p.avatar + 3) % 8, 330, 214, .46)}</g>`;
    s += fig(p.avatar, 470, 196, .56);
    const head = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><rect x="${x - r * 1.15}" y="${y + r * .8}" width="${r * 2.3}" height="60" rx="${r}" fill="${c}"/>`;
    if (has(7)) s += `<g${cls(7)}>${[90, 190, 700, 810, 900].map((x, i) => head(x, 384 - (i % 2) * 6, 17, '#101C30')).join('')}</g>`;
    if (has(11)) s += `<g${cls(11)}>${[40, 140, 245, 300, 380, 560, 640, 755, 860, 935].map((x, i) => head(x, 390 - (i % 3) * 5, 16, '#0B1424')).join('')}<path d="M300 392l-14-34M380 388l12-32M640 392l-10-34" stroke="#0B1424" stroke-width="9" stroke-linecap="round"/></g>`;
    return s + `</svg>`;
  }

  const lessonsDone = p => Object.keys(p.lessons).length;
  const BADGES = [
    ['first', 'First strum', 'Finish any lesson or adventure', p => lessonsDone(p) + Object.keys(p.adventures).length >= 1],
    ['week', 'Good week', 'Reach your weekly goal once', p => ST.weekRun(p) >= 1 || p.badges.week],
    ['month', 'Four good weeks', 'Reach your goal four weeks in a row', p => ST.weekRun(p) >= 4],
    ['hour', 'One hour', 'Practise for an hour in total', p => ST.totalMinutes(p) >= 60],
    ['ten', 'Ten hours', 'Practise for ten hours in total', p => ST.totalMinutes(p) >= 600],
    ['tuned', 'In tune', 'Tune all six strings with the tuner', p => !!p.best.tuned],
    ['songs3', 'Three songs', 'Play three different songs to the end', p => songs(p) >= 3],
    ['songs10', 'Songbook', 'Play ten different songs to the end', p => songs(p) >= 10],
    ['beat', 'On the beat', 'Score 100% in the rhythm game', p => p.best.rhythm >= 100],
    ['ears', 'Golden ears', 'Get 9 of 10 on major or minor', p => p.best['ear-majmin'] >= 9],
    ['thirty', 'Smooth changer', 'Make 30 chord changes in a minute', p => Object.keys(p.best).some(k => k.startsWith('change-') && p.best[k] >= 30)],
    ['unit1', 'Unit 1', 'Finish First sounds', p => unitDone(p, 1)], ['unit2', 'Unit 2', 'Finish First tunes', p => unitDone(p, 2)], ['unit3', 'Unit 3', 'Finish Open chords', p => unitDone(p, 3)], ['unit4', 'Unit 4', 'Finish Growing player', p => unitDone(p, 4)], ['unit5', 'Unit 5', 'Finish Intermediate', p => unitDone(p, 5)], ['unit6', 'Unit 6', 'Finish Advanced', p => unitDone(p, 6)], ['unit7', 'Unit 7', 'Finish Going pro', p => unitDone(p, 7)],
    ['heard', 'Heard by the app', 'Play a tune or chord on your real guitar while the app listens', p => !!p.best.heard],
    ['plan', '12-week plan', 'Finish your 12-week plan', p => { const w = weekPlan(p); return !!w && w.finished; }],
    ['bears', 'Teddy bear concert', 'Finish adventures 1 to 12', p => FS.adventures.slice(0, 12).every(a => p.adventures[a.id]), true]
  ];
  const songs = p => Object.keys(p.best).filter(k => k.startsWith('song-') && !(FS.song(k.slice(5)) || {}).exercise).length;
  const unitDone = (p, u) => FS.lessons.filter(l => l.u === u).every(l => p.lessons[l.id]);

  /* Same answer all day, different every day */
  const seeded = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  const unitOf = p => { const n = FS.lessons.find(l => !p.lessons[l.id]); return n ? n.u : 7; };
  /* The 12-week plan: weeks finish when their lessons and the "play" item are done, at any speed */
  function weekPlan(p) {
    const plan = FS.plans[p.path]; if (!plan || p.plan === false) return null;
    const isDone = (w, i) => !!((w.lessons || []).every(l => p.lessons[l]) && (!w.adv || p.adventures[w.adv]) && (!w.review || p.unitReviews[w.review]) && (p.path === 'kid' || p.planTicks[p.path + i]));
    const done = plan.weeks.map(isDone), at = done.indexOf(false); return { plan, done, week: at < 0 ? 12 : at + 1, now: at < 0 ? null : plan.weeks[at], finished: at < 0 };
  }
  const nextLesson = p => { const w = weekPlan(p), order = w && !w.finished && p.path !== 'kid' ? w.plan.weeks.flatMap(x => x.lessons || []).map(i => FS.lessons[i - 1]) : []; return order.find(l => !p.lessons[l.id]) || FS.lessons.find(l => !p.lessons[l.id]) || null; };
  const nextAdventure = p => FS.adventures.find(a => !p.adventures[a.id]) || null;
  const songOfDay = p => { const u = Math.max(2, p.path === 'kid' ? 2 : unitOf(p)), pool = FS.songs.filter(s => !s.exercise && s.level <= u); return pool[Math.floor(seeded(ST.dayKey() + p.id + 'song')() * pool.length)]; };

  function games(u, kid) {
    const g = [['listenpick', 'Play it for real', {}, 2], ['strings', 'Find the string', { rounds: 8, kid }, 1], ['rhythm', 'Tap the rhythm', { kid, bpm: kid ? 70 : 80 }, 1], ['ear', 'High or low', { type: 'hilo', kid }, 1], ['ear', 'Major or minor', { type: 'majmin', rounds: 10 }, 3], ['chordquiz', 'Name that chord', {}, 3], ['change', 'One-minute changes', { pairs: [['Em', 'Am'], ['E', 'A'], ['A', 'D'], ['C', 'Am'], ['G', 'C'], ['D', 'G']] }, 3], ['find', 'Find the note', { to: u > 4 ? 12 : 3, rounds: 8 }, 4], ['ear', 'Is it home?', { type: 'home' }, 4], ['ear', 'How far apart?', { type: 'interval' }, 6], ['ear', 'Seventh chords', { type: 'seventh' }, 6]];
    return g.filter(x => x[3] <= u);
  }
  /* Today's mix: warm-up, something to remember, a game and a song. About ten minutes. */
  function mix(p) {
    const r = seeded(ST.dayKey() + p.id), u = unitOf(p), out = [];
    const warm = [{ h: 'Warm up: spider walk', t: ['One finger for each fret, slowly and evenly. Loosen your shoulders first.'], w: 'song', song: 'spider', a: { speed: .9 } }, { h: 'Warm up: steady strums', t: ['Let your arm swing. Listen for all the strings.'], w: 'strum', a: { patterns: u >= 3 ? ['skip', 'camp', 'walk'] : ['walk'], bpm: 66, chord: 'Em' } }, { h: 'Warm up: one-minute reset', t: ['Shake out your hands. Then play slow open strings and listen to each one fade.'], w: 'metro', a: { bpm: 60 } }];
    out.push(warm[Math.floor(r() * (u === 1 ? 2 : 3)) + (u === 1 ? 1 : 0)]);
    const due = ST.dueReviews(p)[0], back = due ? FS.lessons[due - 1] : null;
    if (back) { const w = back.steps.filter(s => s.w && !['note', 'timer', 'tuner'].includes(s.w)); const st = w.length ? w[Math.floor(r() * w.length)] : null; out.push({ h: `Remember this? ${back.t}`, t: ['A quick look back at an earlier lesson. Coming back just as you start to forget is what makes it stick.'], quiz: back.quiz.slice(0, 2), review: due }); if (st) out.push(Object.assign({}, st, { h: `Play it again: ${st.h}`, img: null, steps: null })); }
    const g = games(u), pick = g[Math.floor(r() * g.length)]; out.push({ h: pick[1], t: ['Beat your best score.'], w: pick[0], a: pick[2] });
    const s = songOfDay(p); out.push({ h: `Song of the day: ${s.title}`, t: [s.about], w: 'song', song: s.id, a: { speed: .85 } });
    return out;
  }
  const QUESTS = [['minutes', 'Practise for 10 minutes', p => (p.log[ST.dayKey()] || 0) >= 600, 2], ['mix', 'Finish today’s mix', (p, q) => q.mix, 1], ['song', 'Play a song to the end', (p, q) => q.song, 1], ['game', 'Finish two games', (p, q) => (q.game || 0) >= 2, 1], ['lesson', 'Finish a lesson', (p, q) => q.lesson, 1], ['best', 'Beat one of your best scores', (p, q) => q.best, 2], ['tune', 'Tune your guitar', (p, q) => q.tuned || q.tuneropen, 1], ['jam', 'Play with the band', (p, q) => q.jam, 1]];
  function quests(p) { const r = seeded(ST.dayKey() + p.id + 'q'), pool = QUESTS.slice(), out = []; while (out.length < 3) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; }
  FS.progress = { weekPlan, LEVELS, ITEMS, BADGES, level, nextUp, stage, mix, quests, games, nextLesson, nextAdventure, songOfDay, unitOf, unitDone, lessonsDone, songs };
})();
