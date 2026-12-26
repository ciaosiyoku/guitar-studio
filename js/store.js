/* Saving and loading. Everything stays on this device, in the browser's own storage. */
window.FS = window.FS || {};
(function () {
  const KEY = 'guitar-studio-v1', OLD_KEY = 'first-strum-v1'; // the app's first name was First Strum
  const blank = () => ({ version: 2, players: [], current: null, settings: { theme: 'auto', volume: 0.8, text: 'normal' } });
  let state = blank(), persistent = true;

  /* Version 2 put the adventures in the same order as the printed 12-week plan */
  const MOVED = { 1: 1, 2: 3, 3: 4, 4: 6, 5: 7, 6: 8, 7: 10, 8: 13, 9: 11, 10: 14, 11: 15, 12: 12 };
  function upgrade() {
    if ((state.version || 1) < 2) state.players.forEach(p => { const a = {}; Object.keys(p.adventures || {}).forEach(k => { a[MOVED[k] || k] = p.adventures[k]; }); p.adventures = a; });
    state.version = 2; state.players.forEach(p => { p.planTicks = p.planTicks || {}; p.unitReviews = p.unitReviews || {}; });
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY);
      if (raw) { state = Object.assign(blank(), { version: 1 }, JSON.parse(raw)); upgrade(); }
    } catch (e) { persistent = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { persistent = false; }
  }

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

  function addPlayer({ name, path, avatar, goal, lefty }) {
    const p = {
      id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      name, path, avatar, lefty: !!lefty, goal: goal || (path === 'kid' ? 4 : 5),
      created: dayKey(), points: 0, lessons: {}, adventures: {}, reviews: {}, log: {}, best: {}, history: {},
      badges: {}, notes: {}, quests: {}, planTicks: {}, unitReviews: {}
    };
    state.players.push(p); state.current = p.id; save(); return p;
  }
  const player = () => state.players.find(p => p.id === state.current) || null;

  /* Practice time, in seconds per day */
  function logTime(sec) {
    const p = player(); if (!p || sec < 1) return;
    const k = dayKey(); p.log[k] = (p.log[k] || 0) + Math.round(sec); save();
  }
  const PRACTICE_DAY = 120; // two minutes of activity counts as a practice day
  const practised = (p, k) => (p.log[k] || 0) >= PRACTICE_DAY;
  function daysInWeek(p, start) {
    let n = 0; for (let i = 0; i < 7; i++) if (practised(p, dayKey(addDays(start, i)))) n++; return n;
  }
  /* A week counts when the weekly goal is met. The current week never breaks the run. */
  function weekRun(p) {
    let w = weekStart(), run = daysInWeek(p, w) >= p.goal ? 1 : 0;
    for (;;) { w = addDays(w, -7); if (daysInWeek(p, w) >= p.goal) run++; else break; if (run > 520) break; }
    return run;
  }
  const totalDays = p => Object.keys(p.log).filter(k => practised(p, k)).length;
  const totalMinutes = p => Math.round(Object.values(p.log).reduce((a, b) => a + b, 0) / 60);

  /* Reviews come back after 1, 3, 7, 16 and 35 days */
  const STEPS = [1, 3, 7, 16, 35];
  function scheduleReview(p, id, step) {
    if (step >= STEPS.length) { delete p.reviews[id]; return; }
    p.reviews[id] = { step, due: dayKey(addDays(new Date(), STEPS[step])) };
  }
  const dueReviews = p => Object.keys(p.reviews).filter(id => p.reviews[id].due <= dayKey()).sort((a, b) => p.reviews[a].due < p.reviews[b].due ? -1 : 1);

  function exportData() { return JSON.stringify(state, null, 1); }
  function importData(text) {
    const d = JSON.parse(text);
    if (!d || !Array.isArray(d.players) || d.players.some(p => typeof p.name !== 'string' || !p.lessons || !p.log)) throw new Error('This file isn’t a Guitar Studio backup.');
    state = Object.assign(blank(), { version: 1 }, d); upgrade(); if (!player() && state.players[0]) state.current = state.players[0].id; save();
  }

  load();
  FS.store = {
    get state() { return state; }, get persistent() { return persistent; }, save, addPlayer, player, dayKey, addDays, weekStart, logTime, practised, daysInWeek, weekRun,
    totalDays, totalMinutes, scheduleReview, dueReviews, exportData, importData, STEPS,
    select(id) { state.current = id; save(); },
    remove(id) { state.players = state.players.filter(p => p.id !== id); if (state.current === id) state.current = state.players[0] ? state.players[0].id : null; save(); }
  };
})();
