/* Run with: node tests/check-content.js   Checks chords, songs and lessons for mistakes. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), g = { console }; g.window = g; vm.createContext(g);
g.FS = { store: { player: () => null } };
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
['js/music.js', 'js/data/songs.js', ...[...index.matchAll(/src="(js\/data\/[^"]+)"/g)].map(m => m[1]).filter(f => !/songs|art/.test(f))].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), g, { filename: f }));
const M = g.FS.music, bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
/* Chords contain only the right notes */
for (const n of Object.keys(M.CHORDS)) {
  const lab = M.label(n), m = lab.match(/^([A-G]#?)(.*)$/), r = M.NAMES.indexOf(m[1]), want = new Set(M.FORMULA[m[2]].map(i => M.NAMES[(r + i) % 12])), got = M.chordNotes(n);
  ok(got.every(x => want.has(x)), `chord ${n}: ${got} is not inside ${[...want]}`);
  const missing = [...want].filter(x => !got.includes(x)), fifth = M.NAMES[(r + 7) % 12]; ok(missing.every(x => x === fifth) || n === 'easy A', `chord ${n} misses ${missing}`);
}
/* Bars add up, words match notes */
for (const s of g.FS.songs) {
  if (s.kind === 'tab') {
    const bars = M.parseTab(s.tab), meter = s.meter || 4; let notes = 0;
    bars.forEach((b, i) => { const t = b.reduce((a, n) => a + n.d, 0); ok(Math.abs(t - meter) < 1e-6, `${s.id} bar ${i + 1} has ${t} beats`); notes += b.length; });
    ok(!s.words.length || s.words.length === notes, `${s.id}: ${s.words.length} words for ${notes} notes`);
    s.chords.forEach(c => ok(M.CHORDS[c[2]], `${s.id}: unknown chord ${c[2]}`));
  } else {
    const total = s.lines.flat().reduce((a, x) => a + x[1], 0); ok((total - (s.pickup || 0)) % (s.meter || 4) === 0 || (total % (s.meter || 4)) === 0, `${s.id}: ${total} beats do not fill whole bars`);
    s.lines.flat().forEach(x => ok(!x[0] || M.CHORDS[x[0]], `${s.id}: unknown chord ${x[0]}`));
    if (s.tune) { const t = s.tune.split(' ').reduce((a, x) => a + Number(x.split(':')[1]), 0); ok(Math.abs(t - total) < 1e-6, `${s.id}: tune ${t} beats, chords ${total}`); }
  }
}
/* Lessons: ids, pictures, widgets, quizzes */
const widgetSrc = ['js/widgets.js', 'js/listen.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join(''); g.FS.widgetNames = [...widgetSrc.matchAll(/W\.(\w+) =/g)].map(m => m[1]);
const L = g.FS.lessons || [], T = g.FS.teach || [], A = g.FS.adventures || [], W = g.FS.widgetNames || [];
ok(L.length === 40, `expected 40 lessons, found ${L.length}`); ok(T.length === L.length, `teaching plans ${T.length}`);
const step = (where, s) => {
  if (s.img) ok(fs.existsSync(path.join(root, 'assets/img', s.img + '.webp')), `${where}: missing picture ${s.img}`);
  if (s.w) ok(W.includes(s.w), `${where}: unknown activity ${s.w}`); if (s.song) ok(g.FS.song(s.song), `${where}: unknown song ${s.song}`); if (s.a && s.a.chord && s.w === 'listen') ok(M.CHORDS[s.a.chord], `${where}: unknown chord ${s.a.chord}`); if (s.w === 'listen' && s.song) ok(g.FS.song(s.song).kind === 'tab' && !g.FS.song(s.song).tab.includes('+'), `${where}: the app can’t listen to ${s.song}`);
  const ch = s.a && (s.a.chords || (s.a.pair) || []); (ch || []).forEach(c => ok(M.CHORDS[c], `${where}: unknown chord ${c}`));
};
L.forEach((l, i) => {
  ok(l.id === i + 1, `lesson order at ${i + 1}`); ok(l.steps.length >= 5, `lesson ${l.id} has only ${l.steps.length} steps`); ok(l.quiz.length >= 3, `lesson ${l.id} quiz is short`);
  l.steps.forEach((s, k) => step(`lesson ${l.id} step ${k + 1}`, s));
  l.quiz.forEach(q => ok(q.o.length >= 2 && q.c >= 0 && q.c < q.o.length && q.why, `lesson ${l.id} quiz: ${q.q}`));
  ok(l.home.length >= 3 && l.goal && l.check, `lesson ${l.id} is missing a goal, check or practice`);
});
A.forEach(a => a.steps.forEach((s, k) => { step(`adventure ${a.id} step ${k + 1}`, s); ok(s.say, `adventure ${a.id} step ${k + 1} has nothing to say`); }));
/* Plans: twelve weeks, and every link works */
const P = g.FS.plans; ok(Object.keys(P).length === 3, 'expected 3 plans');
Object.entries(P).forEach(([k, p]) => { ok(p.weeks.length === 12, `plan ${k} has ${p.weeks.length} weeks`); p.weeks.forEach((w, i) => { (w.lessons || []).forEach(l => ok(L[l - 1], `plan ${k} week ${i + 1}: lesson ${l}`)); if (w.adv) ok(A[w.adv - 1] && w.adv === i + 1, `plan ${k} week ${i + 1}: adventure ${w.adv}`); const [page, id] = w.play[1].split('/'); if (page === 'song' || page === 'listen') ok(g.FS.song(id), `plan ${k} week ${i + 1}: song ${id}`); }); });
g.FS.units.forEach((u, i) => ok(g.FS.reviewLessons[i].length === u.rubric.length, `unit ${u.id}: review lessons`));
/* Plan progress: nothing is finished at the start, everything is at the end */
vm.runInContext(fs.readFileSync(path.join(root, 'js/progress.js'), 'utf8'), g);
Object.keys(P).forEach(k => {
  const p = { path: k, lessons: {}, adventures: {}, unitReviews: {}, planTicks: {}, badges: {}, best: {} }; let w = g.FS.progress.weekPlan(p); ok(w.week === 1 && !w.finished && !w.done.some(Boolean), `plan ${k} is not empty at the start`);
  P[k].weeks.forEach((x, i) => { (x.lessons || []).forEach(l => { p.lessons[l] = {}; }); if (x.adv) p.adventures[x.adv] = 1; if (x.review) p.unitReviews[x.review] = {}; p.planTicks[k + i] = 1; }); w = g.FS.progress.weekPlan(p); ok(w.finished, `plan ${k} never finishes`);
});
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const words = JSON.stringify([L, A]).split(/\s+/).length;
console.log(`All good: ${Object.keys(M.CHORDS).length} chord shapes, ${g.FS.songs.length} songs, ${L.length} lessons, ${A.length} adventures, about ${words} words of lessons.`);
