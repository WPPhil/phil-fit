/* =========================================================
   app.js – Einstieg, Navigation und alle Bildschirme
   ========================================================= */
import * as DB from './db.js';
import {
  S, loadState, save, saveNow, replaceState, resetState, dkey, addDays, parseKey, fmtDate, weekday, isTrainDay, isMobilityDay,
  mondayOf, minutesNow, DAYNAMES, WINDOW, planWeek, phaseOf, PHASES, isDeload, sessionOn, trainSessions,
  streak, bestStreak, heat, totalMinutes, totalReps, levelOf, xpFor, addXP, ensureQuests, questProgress,
  claimQuests, checkBadges, award, pad,
} from './state.js';
import { EXERCISES, EX, FAMILIES } from './data/exercises.js';
import { LINES, pick, roast, coachSVG, OUTFITS, COACH_NAME, countLines } from './data/coach.js';
import {
  TIPS, BREAKFAST, NUTRITION_TIPS, PROTEIN_GOAL, WATER_GOAL, QUEST_POOL, BADGES, THEMES, FUN_FACTS,
  SETUP_STEPS, SETUP_NOTE,
} from './data/content.js';
import { buildSession, applyAssessment, progress, estimate, DAY_PLANS, ZONES, PAIN_STOP, famExercise } from './plan.js';
import { runWorkout, exerciseDetail } from './workout.js';
import { figureSVG } from './figures.js';
import { openCamera, timelapse, canRecord, recordTimelapse } from './camera.js';
import { lineChart, barChart } from './charts.js';
import { unlockAudio, setAudioSettings, sfx, say, buzz, germanVoices, voiceLabel, voiceQuality, setVoice } from './audio.js';
import { makeLine, praiseTier, roastTier } from './voice.js';
import { TIER_NAMES } from './data/voice-lines.js';

const app = document.getElementById('app');
const tabbar = document.getElementById('tabbar');
let view = 'home';
let ticker = null;
let objectUrls = [];

/* ---------- kleine Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const url = blob => { const u = URL.createObjectURL(blob); objectUrls.push(u); return u; };
function freeUrls() { objectUrls.forEach(u => URL.revokeObjectURL(u)); objectUrls = []; }
const isStandalone = () => window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

function toast(text, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = text;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

function confetti(n = 160) {
  const c = document.createElement('canvas');
  c.className = 'confetti'; document.body.appendChild(c);
  const g = c.getContext('2d'); const dpr = devicePixelRatio || 1;
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; g.scale(dpr, dpr);
  const colors = ['#c6ff00', '#ff3d7f', '#22d3ee', '#ffd166', '#a78bfa', '#ffffff'];
  const P = Array.from({ length: n }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 3,
    c: colors[Math.floor(Math.random() * colors.length)], a: Math.random() * 6, s: (Math.random() - 0.5) * 0.3,
  }));
  const t0 = performance.now();
  (function frame(t) {
    g.clearRect(0, 0, innerWidth, innerHeight);
    P.forEach(p => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); });
    if (t - t0 < 2800) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

function sheet(html, onClick) {
  const d = document.createElement('div');
  d.className = 'sheet-bg';
  d.innerHTML = `<div class="sheet scroll">${html}</div>`;
  document.body.appendChild(d);
  d.onclick = e => { if (e.target === d) d.remove(); else onClick && onClick(e, d); };
  return d;
}

function coach(text, mood = 'smug') {
  return `<div class="coach"><div class="coach-av">${coachSVG(S.settings.outfit, mood)}</div>
    <div class="bubble"><small>${COACH_NAME}</small>${esc(text)}</div></div>`;
}

function applyTheme() { document.documentElement.dataset.theme = S.settings.theme; }

function setTabs(show) { tabbar.classList.toggle('hide', !show); document.body.classList.toggle('fullscreen', !show); }

/* =========================================================
   Navigation
   ========================================================= */
const TABS = { home: renderHome, library: renderLibrary, progress: renderProgress, more: renderMore };

function go(v, arg) {
  clearInterval(ticker); ticker = null; freeUrls();
  view = v;
  tabbar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.tab === v.split(':')[0]));
  setTabs(true);
  app.onclick = null; app.oninput = null; app.onchange = null;
  window.scrollTo(0, 0);
  const [main, sub] = v.split(':');
  if (main === 'more' && sub) return MORE_PAGES[sub](arg);
  if (main === 'progress') return renderProgress(sub || 'stats');
  if (main === 'library' && sub) return renderExercise(sub);
  TABS[main]();
}

tabbar.addEventListener('click', e => {
  const b = e.target.closest('button[data-tab]'); if (!b) return;
  unlockAudio(); sfx('tap'); go(b.dataset.tab);
});

/* =========================================================
   Start
   ========================================================= */
async function boot() {
  await loadState();
  applyTheme();
  setAudioSettings(S.settings);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  // Training ohne Foto verfällt am nächsten Tag
  if (S.pending && S.pending.date !== dkey()) {
    S.pending = null; save();
    setTimeout(() => toast('Das Training von gestern hatte kein Foto und zählt leider nicht.', 4000), 600);
  }
  if (S.active && S.active.date !== dkey()) { S.active = null; save(); }
  if (!S.onboarded) return onboarding(0);
  ensureQuests();
  go('home');
  // neue Woche / neuer Tag beim Zurückkehren in die App
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && view === 'home') go('home'); });
}

/* =========================================================
   Erster Start
   ========================================================= */
function onboarding(step) {
  setTabs(false);
  const steps = [
    () => `<div class="onb">${coach('Ich bin Kalle. Ich bin dein Coach. Ich bin frech, aber ich meine es gut.', 'happy')}
      <h1>Willkommen bei<br><span class="accent">Phil Fit</span></h1>
      <p class="lead">Haltung aufrichten. Muskeln aufbauen. Jeden Morgen 15–20 Minuten.</p>
      <button class="btn primary big" data-n="1">Weiter</button></div>`,
    () => `<div class="onb"><div class="emoji-xl">⚕️</div><h1>Wichtiger Hinweis</h1>
      <div class="card warn-card"><p>Diese App ersetzt keine ärztliche Beratung.</p>
      <p>Bei anhaltenden oder starken Schmerzen in Rücken, Nacken, Schultern oder Knie lass dich bitte von einem Arzt oder Physiotherapeuten untersuchen.</p>
      <p>Trainiere immer schmerzfrei. Brich eine Übung ab, wenn es stechend wehtut.</p></div>
      <button class="btn primary big" data-n="2">Verstanden</button></div>`,
    () => `<div class="onb"><h1>So läuft's</h1>
      <ul class="rules">
        <li><b>⏰ Täglich</b><span>Start zwischen 6:30 und 7:00 = volle Punkte</span></li>
        <li><b>💪 Mo–Fr</b><span>Kraft & Haltung, 15–20 Min</span></li>
        <li><b>🧘 Sa + So</b><span>Mobility & Dehnen, ca. 12 Min</span></li>
        <li><b>🌗 Später</b><span>Nachholen geht, gibt aber halbe Punkte</span></li>
        <li><b>🔥 Streak</b><span>Ein ausgefallener Tag bricht ihn</span></li>
        <li><b>📸 Foto</b><span>Ohne Foto zählt das Training nicht</span></li>
        <li><b>🧪 Woche 1</b><span>Erstes Training = Einstufungstest</span></li>
      </ul>
      <button class="btn primary big" data-n="3">Los geht's 🚀</button></div>`,
  ];
  app.innerHTML = steps[step]();
  app.onclick = async e => {
    const n = e.target.closest('[data-n]')?.dataset.n; if (n == null) return;
    unlockAudio(); sfx('tap');
    if (+n < 3) return onboarding(+n);
    S.onboarded = true; S.startDate = dkey(); S.disclaimer = new Date().toISOString();
    await DB.requestPersist();
    ensureQuests(); await saveNow();
    confetti(); say('Los geht’s!');
    go(isStandalone() ? 'home' : 'more:setup');
  };
}

/* =========================================================
   HEUTE
   ========================================================= */
function renderHome() {
  const today = dkey();
  const td = isTrainDay(today);
  const isMobilityDayToday = isMobilityDay(today);
  const done = sessionOn(today);
  const mobDone = S.sessions.find(s => s.date === today && s.type === 'mobility' && s.complete);
  const now = minutesNow();
  const week = planWeek(); const phase = phaseOf(Math.min(week, 12));
  const h = heat(); const st = streak();
  const lvl = levelOf(S.xp); const lo = xpFor(lvl), hi = xpFor(lvl + 1);
  const plan = DAY_PLANS[weekday(today)];

  // Coach-Spruch passend zur Lage
  let line, mood = 'smug', roastNow = false;
  if (S.pending) line = pick(LINES.photo);
  else if (done) { line = pick(LINES.praise); mood = 'happy'; }
  else if (!td) line = pick(LINES.rest);
  else if (now > WINDOW.end || h.lastBad) {
    // Strafe: einmal pro Tag neu erzeugt, nie dieselbe
    const kind = now > WINDOW.end ? 'late' : h.lastBad;
    const lvl = now > WINDOW.end ? h.level + 1 : h.level;
    const key = today + kind;
    if (!S.dayRoast || S.dayRoast.key !== key) { S.dayRoast = { key, text: makeLine(kind, roastTier(lvl), lvl), played: false }; save(); }
    line = S.dayRoast.text; mood = 'angry'; roastNow = true;
  }
  else line = pick(Math.random() < 0.5 ? LINES.greet : LINES.countdown);

  // Haupt-Knopf
  let cta = '';
  if (S.active && S.active.date === today) {
    const total = S.active.session.items.reduce((a, i) => a + i.sets, 0) + (S.active.session.boss ? 1 : 0);
    cta = `<div class="today-card"><div class="today-title">⏸ Training unterbrochen</div>
        <div class="muted">${S.active.session.icon} ${S.active.session.title} · Schritt ${S.active.pos + 1} von ${total}</div></div>
      <button class="btn primary huge pulse" data-a="resume">▶ Fortsetzen</button>
      <button class="btn ghost-btn" data-a="discard">Verwerfen und neu starten</button>`;
  } else if (S.pending) {
    cta = `<button class="btn primary huge pulse" data-a="photo">📸 Foto machen</button><p class="center muted">Erst mit Foto zählt dein Training.</p>`;
  } else if (td && !done) {
    const isTest = !S.assessment && !isMobilityDayToday;
    const sess = buildSession(today, {}, isTest ? 'test' : 'train');
    const mins = Math.round(estimate(sess.items, sess.rest) / 60) + (sess.boss ? 1 : 0);
    const late = now > WINDOW.end;
    cta = `<div class="today-card">
        <div class="today-title">${isTest ? '🧪 Einstufungstest' : `${sess.icon} ${sess.title}`}</div>
        <div class="muted">ca. ${mins} Min · ${isTest ? 'Woche 1' : sess.mobilityDay ? 'Mobility-Tag · zählt für den Streak' : `Woche ${week} · ${PHASES[phase]}${isDeload(week) ? ' · leichte Woche' : ''}`}</div>
      </div>
      <button class="btn primary huge ${late ? '' : 'pulse'}" data-a="start">▶ ${isTest ? 'Test starten' : 'Training starten'}</button>
      ${late ? '<p class="center warn-text">Nach 7:00 Uhr: nur halbe Punkte.</p>' : ''}`;
  } else if (done) {
    const nextDay = 'Morgen';
    cta = `<div class="done-card"><div class="emoji-xl">✅</div><b>Heute erledigt</b>
      <span>+${done.points} Punkte${done.onTime ? '' : ' (nachgeholt)'}</span><small>${nextDay} um 6:30 geht's weiter.</small></div>`;
  } else {
    cta = mobDone
      ? '<div class="done-card"><div class="emoji-xl">🧘</div><b>Ruhetag mit Mobilisation</b><small>Montag 6:30 geht\'s weiter.</small></div>'
      : `<div class="today-card"><div class="today-title">😴 Ruhetag</div><div class="muted">Optional: 5 Minuten lockern.</div></div>
         <button class="btn huge" data-a="mobility">🧘 5-Min-Mobilisation</button>`;
  }

  // Countdown (vor 7:00 an Trainingstagen)
  const showCountdown = td && !done && !S.pending && now < WINDOW.end;

  // Wochenleiste
  const mon = mondayOf(today);
  const weekStrip = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(mon, i); const s = sessionOn(d);
    let cls = 'rest';
    if (isTrainDay(d)) {
      if (s) cls = s.onTime ? 'ok' : 'late';
      else if (d < today && d >= S.startDate) cls = 'miss';
      else cls = 'open';
    }
    if (d === today) cls += ' today';
    const mark = cls.startsWith('ok') ? '✓' : cls.startsWith('late') ? '½' : cls.startsWith('miss') ? '✗' : '';
    return `<div class="day ${cls}"><small>${DAYNAMES[parseKey(d).getDay()].slice(0, 2)}</small><i>${mark}</i></div>`;
  }).join('');

  // Quests
  ensureQuests();
  const quests = S.quests.list.map(id => {
    const q = QUEST_POOL.find(x => x.id === id); if (!q) return '';
    const p = Math.min(q.goal, questProgress(id)); const ok = S.quests.claimed.includes(id);
    return `<div class="quest ${ok ? 'ok' : ''}"><span>${q.icon}</span><div><b>${q.name}</b>
      <div class="pbar small"><i style="width:${(p / q.goal) * 100}%"></i></div></div><em>${ok ? '✓' : `${p}/${q.goal}`}</em></div>`;
  }).join('');

  // Erinnerungen: Sicherung, Wochen-Check
  const reminders = [];
  const daysSinceBackup = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 86400000) : 99;
  if (S.sessions.length && daysSinceBackup >= 7 && S.backupSnooze !== today) {
    reminders.push(`<div class="banner"><span>💾 ${S.lastBackup ? `Letzte Sicherung vor ${daysSinceBackup} Tagen` : 'Noch keine Sicherung'}. Sichere deine Daten und Fotos.</span>
      <div class="row gap"><button class="btn small primary" data-a="backup">Jetzt sichern</button><button class="btn small" data-a="snooze">Später</button></div></div>`);
  }
  const lastBody = S.body[S.body.length - 1]; const lastPost = S.posture[S.posture.length - 1];
  const due = [];
  if (!lastBody || addDays(lastBody.date, 7) <= today) due.push('<button class="chip-btn" data-a="body">📐 Maße eintragen</button>');
  if (!lastPost || addDays(lastPost.date, 7) <= today) due.push('<button class="chip-btn" data-a="posture">📏 Haltungstest</button>');
  if (due.length) reminders.push(`<div class="due"><small>Wochen-Check</small>${due.join('')}</div>`);

  app.innerHTML = `
    <header class="top">
      <div class="streak ${st ? 'on' : ''}"><span class="flame">🔥</span><b>${st}</b></div>
      <div class="lvl"><small>Level ${lvl}</small><div class="pbar small"><i style="width:${((S.xp - lo) / (hi - lo)) * 100}%"></i></div><small>${S.xp} P</small></div>
      <div class="wk"><small>Woche</small><b>${Math.min(week, 99)}${week <= 12 ? '/12' : ''}</b></div>
    </header>
    ${coach(line, mood)}
    ${roastNow ? '<button class="link" data-a="speak">🔊 Nochmal anhören</button>' : ''}
    ${showCountdown ? `<div class="countdown"><small id="cdl">${now < WINDOW.start ? 'Fenster öffnet um 6:30 · endet um 7:00' : 'Zeitfenster endet um 7:00'}</small><div id="cd">--:--</div></div>` : ''}
    ${cta}
    <div class="week-strip">${weekStrip}</div>
    ${reminders.join('')}
    <section><h3>Wochen-Quests</h3>${quests}</section>
    ${!isStandalone() ? '<button class="banner link-banner" data-a="setup">📲 Tipp: App zum Home-Bildschirm hinzufügen</button>' : ''}`;

  if (showCountdown) {
    const tick = () => {
      const d = new Date(); const end = new Date(d); end.setHours(7, 0, 0, 0);
      const ms = end - d;
      const el = $('#cd'); if (!el) return;
      if (ms <= 0) { go('home'); return; }
      const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
      el.textContent = `${pad(m)}:${pad(s)}`;
      el.classList.toggle('urgent', m < 5);
    };
    tick(); ticker = setInterval(tick, 1000);
  }

  app.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    unlockAudio(); sfx('tap');
    if (a === 'start') startFlow('train', Date.now());
    if (a === 'resume') launch(S.active.session, S.active.pos);
    if (a === 'discard' && confirm('Unterbrochenes Training verwerfen?')) { S.active = null; save(); go('home'); }
    if (a === 'mobility') startFlow('mobility', Date.now());
    if (a === 'photo') photoStep(S.pending);
    if (a === 'backup') go('more:backup');
    if (a === 'snooze') { S.backupSnooze = today; save(); go('home'); }
    if (a === 'body') go('more:body');
    if (a === 'posture') go('more:posture');
    if (a === 'setup') go('more:setup');
    if (a === 'speak') say(line, { rate: 1 });
  };

  // Strafe beim ersten Öffnen des Tages laut abspielen (iPhone braucht dafür einen Tipp)
  if (roastNow && !S.dayRoast.played) {
    sheet(`<div class="emoji-xl">📢</div><h2 class="center">Kalle hat dir was zu sagen</h2>
      <button class="btn primary huge" data-x="play">🔊 Anhören</button>`, (e, el) => {
      if (e.target.closest('[data-x="play"]')) { unlockAudio(); say(line, { rate: 1 }); S.dayRoast.played = true; save(); el.remove(); }
    });
  }
}

/* =========================================================
   Trainings-Ablauf
   ========================================================= */
function startFlow(type, startTs) {
  setTabs(false);
  painScreen('Wie geht\'s dir gerade?', 'Schmerz von 0 (nichts) bis 10 (sehr stark)', pains => {
    let t = type;
    if (t === 'train' && !S.assessment && !isMobilityDay(dkey())) t = 'test';
    const maxPain = Math.max(...Object.values(pains));
    if (t !== 'mobility' && maxPain >= PAIN_STOP) return highPain(pains, startTs);
    const sess = buildSession(dkey(), pains, t);
    sess.painBefore = pains;
    sess.startTs = startTs;
    if (sess.notes.length) return swapScreen(sess);
    launch(sess);
  });
}

const FACES = ['😌', '🙂', '🙂', '😐', '😐', '😕', '😣', '😣', '😖', '😫', '😭'];
function painScreen(title, sub, done, prev) {
  const vals = Object.assign({ knie: 0, ruecken: 0, nacken: 0, schulter: 0 }, prev || {});
  app.innerHTML = `<div class="flow">
    <h1>${title}</h1><p class="muted">${sub}</p>
    ${ZONES.map(z => `<div class="pain"><div class="pain-h"><span>${z.icon} ${z.name}</span><b id="pv-${z.id}">${FACES[vals[z.id]]} ${vals[z.id]}</b></div>
      <input type="range" min="0" max="10" step="1" value="${vals[z.id]}" data-z="${z.id}" class="slider" style="--v:${vals[z.id] * 10}%"></div>`).join('')}
    <button class="btn primary huge" data-a="ok">Weiter ▶</button></div>`;
  app.oninput = e => {
    const z = e.target.dataset.z; if (!z) return;
    vals[z] = +e.target.value; e.target.style.setProperty('--v', `${vals[z] * 10}%`);
    $(`#pv-${z}`).textContent = `${FACES[vals[z]]} ${vals[z]}`;
    if (vals[z] % 2 === 0) buzz(5);
  };
  app.onclick = e => { if (e.target.closest('[data-a="ok"]')) { sfx('tap'); app.oninput = null; done(vals); } };
}

function highPain(pains, startTs) {
  app.innerHTML = `<div class="flow">${coach(pick(LINES.pain), 'happy')}
    <div class="card warn-card"><b>Hohe Schmerzwerte</b><p>Heute lieber sanft. Halten Schmerzen an oder werden stärker, lass sie bitte von Arzt oder Physio anschauen.</p></div>
    <button class="btn primary huge" data-a="gentle">🧘 Sanfte Mobilisation (zählt heute)</button>
    <button class="btn big" data-a="soft">Sanftes Training</button>
    <button class="btn ghost-btn" data-a="home">Heute aussetzen</button></div>`;
  app.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'home') return go('home');
    const isTrainDayToday = isTrainDay(dkey());
    const sess = buildSession(dkey(), pains, a === 'gentle' ? 'mobility' : (S.assessment ? 'train' : 'mobility'));
    if (a === 'gentle' && isTrainDayToday) { sess.type = 'train'; sess.gentle = true; }
    sess.painBefore = pains; sess.startTs = startTs;
    launch(sess);
  };
}

function swapScreen(sess) {
  app.innerHTML = `<div class="flow">${coach(pick(LINES.pain), 'happy')}
    <h2>Angepasst an deine Schmerzen</h2>
    <ul class="swaps">${sess.notes.map(n => `<li><s>${esc(n.from)}</s> → <b>${esc(n.to)}</b></li>`).join('')}</ul>
    <button class="btn primary huge" data-a="go">Los ▶</button></div>`;
  app.onclick = e => { if (e.target.closest('[data-a="go"]')) launch(sess); };
}

function launch(sess, resumeAt = -1) {
  setTabs(false);
  if (resumeAt < 0) {
    sess.id = `s${Date.now()}`;
    sess.date = dkey(new Date(sess.startTs));
    sess.onTime = minutesNow(new Date(sess.startTs)) <= WINDOW.end;
  }
  app.innerHTML = ''; app.onclick = null;
  const root = document.createElement('div'); root.className = 'workout'; app.appendChild(root);
  runWorkout(root, sess, {
    // Stand nach jedem Schritt sichern, damit das Training nach dem Verlassen der App weitergeht
    onProgress: i => { S.active = { date: sess.date, pos: i, session: sess }; saveNow().catch(() => {}); },
    onAbort: () => { S.active = null; save(); toast('Abgebrochen. Zählt nicht.'); go('home'); },
    onDone: s => { S.active = null; save(); afterWorkout(s); },
  }, resumeAt);
}

function afterWorkout(sess) {
  app.onclick = null;
  if (sess.items.some(i => i.id === 'test_push')) applyAssessment(sess.test);
  painScreen('Und jetzt?', 'Schmerz nach dem Training', pains => {
    sess.painAfter = pains;
    if (sess.type === 'train' && !sess.gentle && !sess.mobilityDay) return feedbackScreen(sess);
    finishFlow(sess);
  }, sess.painBefore);
}

function feedbackScreen(sess) {
  app.innerHTML = `<div class="flow"><h1>Wie war's?</h1>
    <button class="btn feedback easy" data-f="leicht">😎<b>Leicht</b><small>Mehr davon!</small></button>
    <button class="btn feedback ok" data-f="okay">👍<b>Okay</b><small>Genau richtig</small></button>
    <button class="btn feedback hard" data-f="hart">🥵<b>Hart</b><small>Puh.</small></button></div>`;
  app.onclick = e => {
    const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return;
    sfx('tap'); sess.feedback = f;
    sess.changes = progress(sess, f);
    finishFlow(sess);
  };
}

function finishFlow(sess) {
  const restDayMobility = sess.type === 'mobility';
  if (restDayMobility) return complete(sess, null);
  S.pending = sess; save();
  photoStep(sess);
}

/* ---------- Pflicht-Foto ---------- */
async function photoStep(sess) {
  setTabs(false);
  const photos = await DB.photoAll();
  const last = photos[photos.length - 1];
  app.innerHTML = `<div class="flow">${coach(pick(LINES.photo))}
    <div class="emoji-xl">📸</div><h1>Beweisfoto</h1>
    <p class="muted">Seitlich zur Kamera, gleiche Stelle wie immer. Selbstauslöser 10 Sekunden.</p>
    <button class="btn primary huge pulse" data-a="cam">Kamera öffnen</button>
    <button class="btn ghost-btn" data-a="later">Später (zählt erst mit Foto)</button></div>`;
  app.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'later') return go('home');
    if (a === 'cam') {
      openCamera({
        ghostUrl: last ? url(last.blob) : null, ghostOn: S.settings.ghost,
        onSave: async r => {
          const id = `p${Date.now()}`;
          await DB.photoAdd({ id, date: sess.date, ts: Date.now(), blob: r.blob, w: r.w, h: r.h, sessionId: sess.id });
          complete(sess, id);
        },
      });
    }
  };
}

/* ---------- Abschluss: Punkte, Abzeichen, Überraschung ---------- */
function complete(sess, photoId) {
  sess.photoId = photoId; sess.complete = true;
  S.pending = null;
  S.sessions.push(sess);
  const st = streak();
  let pts = 0; const lines = [];
  if (sess.type === 'mobility') { pts = 20; lines.push('Mobilisation +20'); }
  else {
    const base = sess.onTime ? 100 : 50; pts += base;
    lines.push(sess.onTime ? 'Pünktlich +100' : 'Nachgeholt +50 (halbe Punkte)');
    const bonus = Math.round(Math.min(st, 10) * 5 * (sess.onTime ? 1 : 0.5));
    if (bonus) { pts += bonus; lines.push(`Streak-Bonus +${bonus}`); }
    if (sess.boss && sess.boss.won) { pts += 50; S.bossWins++; lines.push('Boss besiegt +50'); }
    if (sess.test && sess.items.some(i => i.id === 'test_push')) { pts += 50; lines.push('Einstufung +50'); }
    if (minutesNow(new Date(sess.startTs)) < 6 * 60 + 40) award('early');
  }
  sess.points = pts;
  const lv = addXP(pts);
  const quests = claimQuests();
  const badges = checkBadges();
  save();

  // Überraschungskiste (25 %)
  const surprise = Math.random() < 0.25 && sess.type !== 'mobility';
  celebrate(sess, { lines, lv, quests, badges, surprise, streak: st });
}

function celebrate(sess, r) {
  setTabs(false);
  // Gesprochenes Lob: je länger der Streak, desto übertriebener, nie dasselbe
  const tier = praiseTier(r.streak);
  let line = makeLine('praise', tier, r.streak);
  if (sess.type === 'train' && !sess.onTime) line = `Zu spät, aber erledigt. ${line}`;
  app.innerHTML = `<div class="flow celebrate">
    ${coach(line, 'happy')}
    <div class="points-big">+${sess.points}</div>
    <ul class="pts">${r.lines.map(l => `<li>${l}</li>`).join('')}</ul>
    ${r.streak ? `<div class="streak-big">🔥 ${r.streak} ${r.streak === 1 ? 'Tag' : 'Tage'} Streak</div>` : ''}
    ${r.lv.levelUp ? `<div class="card hl">📈 Level ${r.lv.level}!${r.lv.unlocks.length ? `<br><small>Freigeschaltet: ${r.lv.unlocks.join(', ')}</small>` : ''}</div>` : ''}
    ${(sess.changes || []).map(c => `<div class="card hl">${c.type === 'level' ? '🚀' : '⬆️'} ${esc(c.text)}</div>`).join('')}
    ${r.badges.map(b => `<div class="card hl">${b.icon} Abzeichen: <b>${b.name}</b></div>`).join('')}
    ${r.quests.map(q => `<div class="card hl">${q.icon} Quest geschafft: ${q.name} +${q.xp}</div>`).join('')}
    ${r.surprise ? '<button class="btn huge gift" data-a="gift">🎁 Überraschungskiste öffnen</button>' : ''}
    <button class="btn primary big" data-a="home">Fertig</button></div>`;
  confetti(); sfx('win'); buzz([60, 40, 60, 40, 120]); say(line, { pitch: 1 + tier * 0.04, rate: 1 + tier * 0.03 });
  app.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'home') go('home');
    if (a === 'gift') {
      const btn = e.target.closest('button');
      const roll = Math.random(); let txt;
      if (roll < 0.3 && !S.unlocked.outfits.includes('party')) { S.unlocked.outfits.push('party'); txt = '🎉 Neues Coach-Outfit: Partyhut!'; }
      else if (roll < 0.7) { const x = 25 + Math.floor(Math.random() * 51); addXP(x); txt = `⭐ Bonus: +${x} Punkte!`; }
      else txt = `💡 ${pick(FUN_FACTS)}`;
      award('lucky'); save();
      btn.outerHTML = `<div class="card hl gift-open">${txt}</div>`; confetti(80); sfx('win');
    }
  };
}

/* =========================================================
   ÜBUNGEN
   ========================================================= */
let libFilter = 'all'; let libSearch = '';
function renderLibrary() {
  const cats = [['all', 'Alle'], ['warm', 'Aufwärmen'], ['main', 'Kraft'], ['stretch', 'Dehnen'], ['knee', 'Kniefreundlich']];
  const list = EXERCISES.filter(e => {
    if (libFilter === 'knee' && e.zones.includes('knie')) return false;
    if (!['all', 'knee'].includes(libFilter) && e.cat !== libFilter) return false;
    const s = libSearch.toLowerCase();
    return !s || e.name.toLowerCase().includes(s) || e.muscle.toLowerCase().includes(s);
  });
  app.innerHTML = `<h1 class="page-h">Übungen <small>${EXERCISES.length}</small></h1>
    <input class="search" type="search" placeholder="Suchen: Name oder Muskel" value="${esc(libSearch)}">
    <div class="chips scroll-x">${cats.map(([id, n]) => `<button class="chip-btn ${libFilter === id ? 'active' : ''}" data-f="${id}">${n}</button>`).join('')}</div>
    <div class="ex-list">${list.map(e => `<button class="ex-card" data-id="${e.id}">
      <div class="mini-fig">${figureSVG(e.fig, { static: true })}</div><div><b>${e.name}</b><small>${e.muscle}</small></div><span>›</span></button>`).join('')}</div>`;
  $('.search').oninput = e => { libSearch = e.target.value; const pos = e.target.selectionStart; renderLibrary(); const s = $('.search'); s.focus(); s.setSelectionRange(pos, pos); };
  app.onclick = e => {
    const f = e.target.closest('[data-f]')?.dataset.f; if (f) { libFilter = f; sfx('tap'); return renderLibrary(); }
    const id = e.target.closest('[data-id]')?.dataset.id; if (id) { sfx('tap'); go(`library:${id}`); }
  };
}
function renderExercise(id) {
  const ex = EX[id];
  app.innerHTML = `<button class="back" data-a="back">‹ Übungen</button>${exerciseDetail(ex)}`;
  app.onclick = e => {
    if (e.target.closest('[data-a="back"]')) go('library');
    const v = e.target.closest('[data-view]')?.dataset.view;
    if (v) {
      app.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === v));
      app.querySelector('.view-anim').classList.toggle('hide', v !== 'anim');
      app.querySelector('.view-steps').classList.toggle('hide', v !== 'steps');
    }
  };
}

/* =========================================================
   FORTSCHRITT
   ========================================================= */
let chartFam = 'push';
async function renderProgress(sub = 'stats') {
  const tabs = [['stats', 'Statistik'], ['photos', 'Fotos'], ['badges', 'Abzeichen']];
  const head = `<h1 class="page-h">Fortschritt</h1><div class="seg">${tabs.map(([id, n]) => `<button data-sub="${id}" class="${sub === id ? 'active' : ''}">${n}</button>`).join('')}</div>`;
  if (sub === 'stats') app.innerHTML = head + statsHTML();
  if (sub === 'badges') app.innerHTML = head + badgesHTML();
  if (sub === 'photos') { app.innerHTML = head + '<div id="ph">Lade Fotos …</div>'; await photosView($('#ph')); }
  if (sub === 'stats') {
    const sel = $('#famSel'); if (sel) sel.onchange = e => { chartFam = e.target.value; renderProgress('stats'); };
  }
  const prevClick = app.onclick;
  app.onclick = e => {
    const s = e.target.closest('[data-sub]')?.dataset.sub; if (s) { sfx('tap'); return go(`progress:${s}`); }
    prevClick && prevClick(e);
  };
}

function statsHTML() {
  const ts = trainSessions();
  const kpis = [['🔥', streak(), 'Streak'], ['🏆', bestStreak(), 'Rekord'], ['💪', ts.length, 'Trainings'],
    ['⏱️', totalMinutes(), 'Minuten'], ['⭐', S.xp, 'Punkte'], ['📈', levelOf(S.xp), 'Level']];
  // Heatmap
  let heatmap = '';
  if (S.startDate) {
    const startMon = mondayOf(S.startDate);
    const weeks = Math.min(12, Math.floor((parseKey(dkey()) - parseKey(startMon)) / 604800000) + 1);
    const firstMon = addDays(mondayOf(dkey()), -(weeks - 1) * 7);
    const today = dkey();
    let cols = '';
    for (let w = 0; w < weeks; w++) {
      let cells = '';
      for (let d = 0; d < 7; d++) {
        const k = addDays(firstMon, w * 7 + d); const s = sessionOn(k);
        const mob = S.sessions.some(x => x.date === k && x.type === 'mobility' && x.complete);
        let c = 'h0';
        if (k > today || k < S.startDate) c = 'hx';
        else if (s) c = s.onTime ? 'h3' : 'h2';
        else if (mob) c = 'h1';
        else if (isTrainDay(k) && k < today) c = 'hm';
        cells += `<i class="${c}" title="${fmtDate(k)}"></i>`;
      }
      cols += `<div class="hcol">${cells}</div>`;
    }
    heatmap = `<div class="heatmap"><div class="hlabels"><i>Mo</i><i></i><i>Mi</i><i></i><i>Fr</i><i></i><i>So</i></div>${cols}</div>
      <div class="legend"><span><i class="h3"></i>pünktlich</span><span><i class="h2"></i>nachgeholt</span><span><i class="hm"></i>verpasst</span><span><i class="h1"></i>Mobilisation</span></div>`;
  }
  // Wiederholungen pro Übungsfamilie
  const famNames = Object.keys(FAMILIES).map(f => [f, EX[FAMILIES[f][0]].name.replace(/ \(.*\)/, '')]);
  const famPts = ts.filter(s => s.items).map(s => {
    const it = s.items.find(i => i.fam === chartFam && !i.swapped);
    return it ? { x: fmtDate(s.date), y: it.done.reduce((a, b) => a + b, 0) } : null;
  }).filter(Boolean).slice(-20);
  const unit = famExercise(chartFam).unit === 'sec' ? 'Sekunden' : 'Wiederholungen';
  // Schmerzverlauf
  const painSess = S.sessions.filter(s => s.complete && s.painBefore).slice(-30);
  const colors = { knie: '#ffd166', ruecken: '#ff3d7f', nacken: '#22d3ee', schulter: '#a78bfa' };
  const painSeries = ZONES.map(z => ({ name: z.name, color: colors[z.id], points: painSess.map(s => ({ x: fmtDate(s.date), y: s.painBefore[z.id] })) }));
  // Gewicht und Haltung
  const wPts = S.body.filter(b => b.weight).map(b => ({ x: fmtDate(b.date), y: b.weight }));
  const pPts = S.posture.map(p => ({ x: fmtDate(p.date), y: p.head }));
  return `<div class="kpis">${kpis.map(([i, v, l]) => `<div class="kpi"><span>${i}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>
    <section class="card"><h3>Kalender</h3>${heatmap || '<p class="muted">Noch keine Daten.</p>'}</section>
    <section class="card"><h3>Leistung pro Training</h3>
      <select id="famSel" class="select">${famNames.map(([f, n]) => `<option value="${f}" ${f === chartFam ? 'selected' : ''}>${n}-Reihe</option>`).join('')}</select>
      <small class="muted">${unit} gesamt pro Einheit · aktuelle Stufe: ${famExercise(chartFam).name}</small>
      ${barChart(famPts)}</section>
    <section class="card"><h3>Schmerzverlauf (vor dem Training)</h3>${lineChart(painSeries, { min: 0, max: 10 })}</section>
    <section class="card"><h3>Gewicht (kg)</h3>${lineChart([{ name: 'Gewicht', color: 'var(--accent)', points: wPts }])}</section>
    <section class="card"><h3>Haltungstest: Kopf–Wand (cm)</h3>${lineChart([{ name: 'Abstand', color: '#22d3ee', points: pPts }], { min: 0 })}<small class="muted">Weniger ist besser.</small></section>`;
}

function badgesHTML() {
  const got = Object.keys(S.badges).length;
  return `<p class="muted center">${got} von ${BADGES.length} gesammelt</p><div class="badges">${BADGES.map(b => {
    const d = S.badges[b.id];
    return `<div class="badge ${d ? 'got' : ''}"><span>${d ? b.icon : '🔒'}</span><b>${b.name}</b><small>${b.desc}</small></div>`;
  }).join('')}</div>`;
}

/* ---------- Fotos: Galerie, Vergleich, Zeitraffer ---------- */
async function photosView(box) {
  const photos = await DB.photoAll();
  if (!photos.length) { box.innerHTML = '<div class="empty">📸<p>Noch keine Fotos. Nach jedem Training kommt eins dazu.</p></div>'; return; }
  const byMonth = {};
  photos.forEach(p => { const m = p.date.slice(0, 7); (byMonth[m] = byMonth[m] || []).push(p); });
  const monthName = m => { const [y, mo] = m.split('-'); return `${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][+mo - 1]} ${y}`; };
  box.innerHTML = `<div class="row gap"><button class="btn big" data-p="compare">↔️ Vorher/Nachher</button><button class="btn big" data-p="lapse">🎞️ Zeitraffer</button></div>
    ${Object.keys(byMonth).reverse().map(m => `<h3>${monthName(m)}</h3><div class="gallery">${byMonth[m].slice().reverse().map(p =>
      `<button class="thumb" data-id="${p.id}"><img src="${url(p.blob)}" alt="Foto vom ${fmtDate(p.date)}" loading="lazy"><small>${fmtDate(p.date)}</small></button>`).join('')}</div>`).join('')}`;
  app.onclick = async e => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    const p = e.target.closest('[data-p]')?.dataset.p;
    if (id) viewPhoto(photos.find(x => x.id === id));
    if (p === 'compare') compareView(photos);
    if (p === 'lapse') lapseView(photos);
  };
}

function viewPhoto(p) {
  const d = sheet(`<img class="full-img" src="${url(p.blob)}" alt=""><p class="center">${fmtDate(p.date)}${p.date.slice(0, 4)}</p>
    <button class="btn danger" data-x="del">Foto löschen</button><button class="btn primary big" data-x="close">Schließen</button>`, async (e, el) => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (x === 'close') el.remove();
    if (x === 'del' && confirm('Foto wirklich löschen? Das Training bleibt gezählt.')) { await DB.photoDel(p.id); el.remove(); go('progress:photos'); }
  });
  return d;
}

function compareView(photos) {
  const opts = sel => photos.map((p, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${fmtDate(p.date)}${p.date.slice(0, 4)}</option>`).join('');
  let a = 0, b = photos.length - 1;
  app.innerHTML = `<button class="back" data-a="back">‹ Fotos</button><h1 class="page-h">Vorher / Nachher</h1>
    <div class="row gap"><select class="select" id="ca">${opts(a)}</select><select class="select" id="cb">${opts(b)}</select></div>
    <div class="compare"><img id="ib" alt="Nachher"><img id="ia" alt="Vorher"><div class="cline"></div>
    <span class="tag l">Vorher</span><span class="tag r">Nachher</span></div>
    <input type="range" class="slider" id="cs" min="0" max="100" value="50" style="--v:50%">`;
  const set = () => {
    $('#ia').src = url(photos[a].blob); $('#ib').src = url(photos[b].blob);
  };
  const slide = v => { $('#ia').style.clipPath = `inset(0 ${100 - v}% 0 0)`; $('.cline').style.left = `${v}%`; $('#cs').style.setProperty('--v', `${v}%`); };
  set(); slide(50);
  $('#ca').onchange = e => { a = +e.target.value; set(); };
  $('#cb').onchange = e => { b = +e.target.value; set(); };
  $('#cs').oninput = e => slide(+e.target.value);
  app.onclick = e => { if (e.target.closest('[data-a="back"]')) go('progress:photos'); };
}

async function lapseView(photos) {
  app.innerHTML = `<button class="back" data-a="back">‹ Fotos</button><h1 class="page-h">Zeitraffer</h1>
    <canvas class="lapse"></canvas><div class="pbar"><i id="lp" style="width:0"></i></div>
    <div class="row gap"><label class="muted">Tempo</label><select class="select" id="fps"><option value="2">langsam</option><option value="4" selected>normal</option><option value="8">schnell</option></select></div>
    <div class="row gap"><button class="btn big" data-a="play">▶ Abspielen</button>
    ${canRecord() ? '<button class="btn primary big" data-a="rec">💾 Als Video</button>' : ''}</div>
    <p class="muted center">${photos.length} Fotos</p>`;
  let ctrl = null;
  const play = async () => {
    ctrl && ctrl.stop();
    ctrl = await timelapse($('.lapse'), photos, +$('#fps').value, (i, n) => { const el = $('#lp'); if (el) el.style.width = `${((i + 1) / n) * 100}%`; });
    ctrl.loop = true;
  };
  play();
  app.onclick = async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'back') { ctrl && ctrl.stop(); go('progress:photos'); }
    if (a === 'play') play();
    if (a === 'rec') {
      toast('Video wird erstellt …');
      const blob = await recordTimelapse(photos, +$('#fps').value);
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      await shareOrDownload(new File([blob], `phil-fit-zeitraffer-${dkey()}.${ext}`, { type: blob.type }));
    }
  };
}

/* =========================================================
   MEHR
   ========================================================= */
function renderMore() {
  const items = [['nutrition', '🥚', 'Ernährung', 'Protein & Wasser'], ['body', '📐', 'Körper & Maße', 'Gewicht, Umfänge'],
    ['posture', '📏', 'Haltungstest', 'Wandtest wöchentlich'], ['tips', '💡', 'Alltagstipps', 'Sitzen, Schlafen, Knie'],
    ['plan', '🗓️', '12-Wochen-Plan', 'Phasen & Tage'], ['style', '🎨', 'Coach & Themes', 'Outfits freischalten'],
    ['setup', '📲', 'iPhone einrichten', 'Wecker + Automation'], ['backup', '💾', 'Datensicherung', 'Export & Import'],
    ['voice', '🔊', 'Kalle vorhören', 'Lob & Strafen'], ['settings', '⚙️', 'Einstellungen', 'Ton, Sprache, Speicher'], ['about', 'ℹ️', 'Hinweis & Über', 'Wichtig zu wissen']];
  app.innerHTML = `<h1 class="page-h">Mehr</h1><div class="tiles">${items.map(([id, i, n, s]) =>
    `<button class="tile" data-m="${id}"><span>${i}</span><b>${n}</b><small>${s}</small></button>`).join('')}</div>`;
  app.onclick = e => { const m = e.target.closest('[data-m]')?.dataset.m; if (m) { sfx('tap'); go(`more:${m}`); } };
}

const back = (label = 'Mehr') => `<button class="back" data-a="back">‹ ${label}</button>`;
function onBack(extra) {
  app.onclick = e => {
    if (e.target.closest('[data-a="back"]')) return go('more');
    extra && extra(e);
  };
}

const MORE_PAGES = {
  nutrition() {
    const k = dkey(); const n = S.nutrition[k] || { protein: 0, water: 0 };
    const row = (key, goal, icon) => Array.from({ length: goal }, (_, i) => `<button class="tok ${i < n[key] ? 'on' : ''}" data-k="${key}" data-i="${i}">${icon}</button>`).join('');
    app.innerHTML = `${back()}<h1 class="page-h">Ernährung</h1>
      <section class="card"><h3>Protein heute <small>${n.protein}/${PROTEIN_GOAL} Portionen</small></h3><div class="toks">${row('protein', PROTEIN_GOAL, '🥚')}</div>
      <small class="muted">1 Portion ≈ 2 Eier, 250 g Skyr/Quark, 1 Stück Fleisch/Fisch, 1 Schale Linsen</small></section>
      <section class="card"><h3>Wasser heute <small>${n.water}/${WATER_GOAL} Gläser</small></h3><div class="toks">${row('water', WATER_GOAL, '💧')}</div>
      <small class="muted">1 Glas ≈ 250 ml</small></section>
      <section><h3>Frühstücksideen zum Zunehmen</h3><div class="ideas">${BREAKFAST.map(b => `<div class="card mini"><b>${b.name}</b><p>${b.desc}</p></div>`).join('')}</div></section>
      <section class="card"><h3>Grundregeln</h3><ul>${NUTRITION_TIPS.map(t => `<li>${t}</li>`).join('')}</ul></section>`;
    onBack(e => {
      const t = e.target.closest('[data-k]'); if (!t) return;
      const key = t.dataset.k; const i = +t.dataset.i;
      n[key] = n[key] === i + 1 ? i : i + 1;
      S.nutrition[k] = n; save(); sfx('tap'); buzz(10);
      const goal = key === 'protein' ? PROTEIN_GOAL : WATER_GOAL;
      if (n[key] === goal) { confetti(60); addXP(10); toast(`${key === 'protein' ? 'Proteinziel' : 'Wasserziel'} erreicht! +10`); }
      claimQuests(); checkBadges();
      MORE_PAGES.nutrition();
    });
  },

  body() {
    const last = S.body[S.body.length - 1] || {};
    const f = [['weight', 'Gewicht', 'kg'], ['chest', 'Brust', 'cm'], ['waist', 'Taille', 'cm'], ['arm', 'Oberarm', 'cm'], ['thigh', 'Oberschenkel', 'cm']];
    app.innerHTML = `${back()}<h1 class="page-h">Körper & Maße</h1>
      <p class="muted">Einmal pro Woche, morgens nach dem Toilettengang, vor dem Frühstück.</p>
      <form class="card form" id="bf">${f.map(([k, n, u]) => `<label>${n}<span><input type="number" inputmode="decimal" step="0.1" name="${k}" placeholder="${last[k] ?? ''}"> ${u}</span></label>`).join('')}
      <button class="btn primary big" type="submit">Speichern</button></form>
      <section class="card"><h3>Verlauf</h3>
      ${lineChart([{ name: 'Gewicht', color: 'var(--accent)', points: S.body.filter(b => b.weight).map(b => ({ x: fmtDate(b.date), y: b.weight })) }])}
      <table class="tbl"><tr><th>Datum</th>${f.map(([, n]) => `<th>${n.slice(0, 5)}</th>`).join('')}</tr>
      ${S.body.slice().reverse().map(b => `<tr><td>${fmtDate(b.date)}</td>${f.map(([k]) => `<td>${b[k] ?? '–'}</td>`).join('')}</tr>`).join('')}</table></section>
      <p class="muted small">Messpunkte: Brust auf Höhe der Brustwarzen, Taille auf Bauchnabelhöhe, Oberarm an der dicksten Stelle (locker), Oberschenkel 15 cm über dem Knie.</p>`;
    $('#bf').onsubmit = e => {
      e.preventDefault();
      const data = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => v !== '').map(([k, v]) => [k, parseFloat(String(v).replace(',', '.'))]));
      if (!Object.keys(data).length) return toast('Bitte mindestens einen Wert eintragen.');
      S.body = S.body.filter(b => b.date !== dkey());
      S.body.push(Object.assign({ date: dkey() }, data)); save();
      addXP(15); claimQuests(); sfx('done'); toast('Gespeichert! +15'); MORE_PAGES.body();
    };
    onBack();
  },

  posture() {
    let fingers = null;
    app.innerHTML = `${back()}<h1 class="page-h">Haltungstest</h1>
      <section class="card"><h3>Wandtest – so geht's</h3><ol>
        <li>Stell dich mit Fersen, Po und Schulterblättern an eine Wand.</li>
        <li>Steh entspannt wie immer. Nicht extra gerade machen!</li>
        <li>Lass jemanden den Abstand vom Hinterkopf zur Wand messen (oder Handy-Foto von der Seite).</li>
        <li>Schieb eine flache Hand zwischen unteren Rücken und Wand: Wie viele Finger passen übereinander?</li></ol></section>
      <form class="card form" id="pf">
        <label>Hinterkopf–Wand<span><input type="number" inputmode="decimal" step="0.5" name="head" required> cm</span></label>
        <div><small>Finger hinter dem unteren Rücken</small><div class="toks">${[1, 2, 3, 4].map(n => `<button type="button" class="tok" data-fg="${n}">${n}${n === 4 ? '+' : ''}</button>`).join('')}</div></div>
        <button class="btn primary big" type="submit">Speichern</button></form>
      <section class="card"><h3>Verlauf</h3>${lineChart([{ name: 'Kopf–Wand', color: '#22d3ee', points: S.posture.map(p => ({ x: fmtDate(p.date), y: p.head })) }], { min: 0 })}
      <small class="muted">Kopf an der Wand (0 cm) und 1–2 Finger im unteren Rücken gelten als neutrale Haltung.</small></section>`;
    $('#pf').onsubmit = e => {
      e.preventDefault();
      const head = parseFloat(String(new FormData(e.target).get('head')).replace(',', '.'));
      if (isNaN(head)) return;
      S.posture = S.posture.filter(p => p.date !== dkey());
      S.posture.push({ date: dkey(), head, fingers }); save();
      addXP(15); claimQuests(); checkBadges(); sfx('done'); toast('Gespeichert! +15'); MORE_PAGES.posture();
    };
    onBack(e => {
      const fg = e.target.closest('[data-fg]'); if (!fg) return;
      fingers = +fg.dataset.fg; app.querySelectorAll('[data-fg]').forEach(b => b.classList.toggle('on', b === fg)); sfx('tap');
    });
  },

  tips() {
    S.tipsRead[dkey()] = true; save(); claimQuests();
    app.innerHTML = `${back()}<h1 class="page-h">Alltagstipps</h1>
      ${TIPS.map((t, i) => `<details class="card acc" ${i === 0 ? 'open' : ''}><summary>${t.icon} ${t.title}</summary><ul>${t.items.map(x => `<li>${x}</li>`).join('')}</ul></details>`).join('')}`;
    onBack();
  },

  plan() {
    const cur = planWeek();
    const weeks = Array.from({ length: 12 }, (_, i) => i + 1);
    app.innerHTML = `${back()}<h1 class="page-h">12-Wochen-Plan</h1>
      <div class="phases">${[1, 2, 3].map(p => `<div class="phase p${p}"><b>Phase ${p}</b><small>${PHASES[p]}</small><span>Woche ${p * 4 - 3}–${p * 4}</span></div>`).join('')}</div>
      <div class="weeks">${weeks.map(w => `<div class="wk-row ${w === cur ? 'cur' : ''} ${w < cur ? 'past' : ''} p${phaseOf(w)}">
        <b>W${w}</b><span>${w === 1 ? 'Einstufungstest + Einstieg' : isDeload(w) ? 'Leichte Woche (Erholung)' : PHASES[phaseOf(w)]}</span><small>${phaseOf(w) === 1 || isDeload(w) ? '2' : '3'} Sätze</small></div>`).join('')}</div>
      <section class="card"><h3>Wochenablauf</h3>${[1, 2, 3, 4, 5].map(d => `<div class="dayplan"><b>${DAYNAMES[d]}</b><span>${DAY_PLANS[d].icon} ${DAY_PLANS[d].title}</span></div>`).join('')}
      ${[6, 0].map(d => `<div class="dayplan"><b>${DAYNAMES[d]}</b><span>${DAY_PLANS[d].icon} ${DAY_PLANS[d].title}</span></div>`).join('')}</section>
      <section class="card"><h3>Wie die App steigert</h3><ul>
        <li>Nach jedem Training sagst du „leicht", „okay" oder „hart".</li>
        <li>Leicht und alles geschafft: +2 Wiederholungen bzw. +5 Sekunden.</li>
        <li>Okay: +1 Wiederholung bzw. +3 Sekunden.</li>
        <li>Hart oder Ziel verfehlt: etwas weniger.</li>
        <li>Ab 15 Wiederholungen bzw. 45 Sekunden kommt die nächste, schwerere Variante.</li>
        <li>Jede 4. Woche ist leichter, damit sich der Körper erholt.</li>
        <li>Samstag und Sonntag gibt es Mobility & Dehnen. Das zählt für den Streak.</li></ul></section>`;
    onBack();
  },

  style() {
    app.innerHTML = `${back()}<h1 class="page-h">Coach & Themes</h1>
      <div class="coach-preview">${coachSVG(S.settings.outfit, 'happy')}</div>
      <h3>Coach-Outfit</h3><div class="pick">${OUTFITS.map(o => {
        const ok = S.unlocked.outfits.includes(o.id);
        return `<button class="pick-item ${S.settings.outfit === o.id ? 'active' : ''}" data-o="${o.id}" ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${o.name}<small>${o.how}</small></button>`;
      }).join('')}</div>
      <h3>Theme</h3><div class="pick">${THEMES.map(t => {
        const ok = S.unlocked.themes.includes(t.id);
        return `<button class="pick-item theme-${t.id} ${S.settings.theme === t.id ? 'active' : ''}" data-t="${t.id}" ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${t.name}<small>${t.id === 'gold' ? 'Level 10 oder perfekte Woche' : t.how}</small></button>`;
      }).join('')}</div>`;
    onBack(e => {
      const o = e.target.closest('[data-o]')?.dataset.o; const t = e.target.closest('[data-t]')?.dataset.t;
      if (o) { S.settings.outfit = o; save(); sfx('tap'); MORE_PAGES.style(); }
      if (t) { S.settings.theme = t; applyTheme(); save(); sfx('tap'); MORE_PAGES.style(); }
    });
  },

  setup() {
    app.innerHTML = `${back()}<h1 class="page-h">iPhone einrichten</h1>
      <p class="muted">Einmal 5 Minuten, dann startet dein Morgen automatisch mit Kalle.</p>
      <ol class="steps">${SETUP_STEPS.map(s => `<li><b>${s.title}</b><p>${s.text}</p></li>`).join('')}</ol>
      <div class="card warn-card"><p>${SETUP_NOTE}</p></div>
      <div class="card"><h3>Status</h3>
        <p>${isStandalone() ? '✅ Läuft als Home-Bildschirm-App' : '⚠️ Läuft im Browser. Bitte zum Home-Bildschirm hinzufügen (Schritt 2).'}</p>
        <p>${location.protocol === 'https:' ? '✅ HTTPS aktiv (Kamera möglich)' : '⚠️ Kein HTTPS – Kamera geht nur über die Dateiauswahl.'}</p></div>`;
    onBack();
  },

  async backup() {
    const photos = await DB.photoAll();
    app.innerHTML = `${back()}<h1 class="page-h">Datensicherung</h1>
      <p class="muted">Alles bleibt nur auf deinem iPhone. Sichere es regelmäßig als Datei, z. B. in iCloud Drive.</p>
      <div class="card"><p>Letzte Sicherung: <b>${S.lastBackup ? new Date(S.lastBackup).toLocaleDateString('de-DE') : 'noch nie'}</b></p>
      <p>${S.sessions.length} Einträge · ${photos.length} Fotos</p></div>
      <button class="btn primary huge" data-a="export">💾 Alles exportieren</button>
      <button class="btn big" data-a="exportlite">Nur Daten (ohne Fotos)</button>
      <label class="btn big file-label">📂 Sicherung importieren<input type="file" accept=".json,application/json" hidden id="imp"></label>
      <p class="muted small">Import ersetzt alle aktuellen Daten.</p>`;
    $('#imp').onchange = e => importFile(e.target.files[0]);
    onBack(async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'export' || a === 'exportlite') await exportData(a === 'export');
    });
  },

  settings() {
    const tg = (k, n) => `<label class="toggle"><span>${n}</span><input type="checkbox" data-s="${k}" ${S.settings[k] ? 'checked' : ''}><i></i></label>`;
    app.innerHTML = `${back()}<h1 class="page-h">Einstellungen</h1>
      <div class="card">${tg('sound', '🔊 Töne')}${tg('voice', '🗣️ Sprachansage')}${tg('vibrate', '📳 Vibration')}${tg('ghost', '👻 Altes Foto in der Kamera einblenden')}</div>
      <div class="card"><h3>Stimme</h3><div id="vsel" class="muted">Stimmen werden geladen …</div></div>
      <button class="btn big" data-a="voice">🔊 Stimme testen</button>
      <div class="card" id="st">Speicher wird geprüft …</div>
      <button class="btn big" data-a="persist">Dauerhaften Speicher anfordern</button>
      <button class="btn danger" data-a="reset">Alle Daten löschen</button>`;
    const fillVoices = () => {
      const list = germanVoices(); const box = $('#vsel'); if (!box) return;
      if (!list.length) { box.textContent = 'Keine deutsche Stimme gefunden.'; return; }
      const cur = S.settings.voiceURI || list[0].voiceURI;
      box.innerHTML = `<select class="select" id="vs">${list.map(v => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === cur ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`).join('')}</select>
        ${list.some(v => voiceQuality(v) > 0) ? '' : '<p class="small">Keine erweiterte Stimme sichtbar. Lade sie unter Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch und starte das iPhone danach einmal neu.</p>'}`;
      $('#vs').onchange = e => { S.settings.voiceURI = e.target.value; setVoice(e.target.value); save(); unlockAudio(); say('Guten Morgen. So klinge ich jetzt.'); };
    };
    fillVoices();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', fillVoices);
    setTimeout(fillVoices, 800);
    DB.storageInfo().then(i => {
      $('#st').innerHTML = `<p>Belegt: ${(i.used / 1048576).toFixed(1)} MB</p><p>${i.persisted ? '✅ Dauerhaft gespeichert' : '⚠️ Nicht dauerhaft – bitte regelmäßig sichern'}</p>`;
    });
    app.onchange = e => {
      const k = e.target.dataset.s; if (!k) return;
      S.settings[k] = e.target.checked; setAudioSettings(S.settings); save(); sfx('tap');
    };
    onBack(async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'voice') { unlockAudio(); say('Guten Morgen. Ich bin Kalle. Ab auf die Matte.'); }
      if (a === 'persist') { const ok = await DB.requestPersist(); toast(ok ? 'Speicher ist jetzt dauerhaft.' : 'Safari hat abgelehnt. Als Home-Bildschirm-App klappt es meist. Sichere trotzdem regelmäßig.', 4000); MORE_PAGES.settings(); }
      if (a === 'reset' && confirm('Wirklich ALLE Daten und Fotos löschen?') && confirm('Ganz sicher? Das kann man nicht rückgängig machen.')) {
        await DB.photoClear(); await resetState(); location.reload();
      }
    });
  },

  voice(kind = 'praise') {
    const nums = { praise: [1, 4, 10, 20, 40], late: [1, 2, 3, 4, 5], missed: [1, 2, 3, 4, 5] };
    app.innerHTML = `${back()}<h1 class="page-h">Kalle vorhören</h1>
      <div class="seg"><button data-k="praise" class="${kind === 'praise' ? 'active' : ''}">Lob</button><button data-k="missed" class="${kind === 'missed' ? 'active' : ''}">Verpasst</button><button data-k="late" class="${kind === 'late' ? 'active' : ''}">Zu spät</button></div>
      <p class="muted">${kind === 'praise' ? 'Das Lob wird mit deinem Streak immer übertriebener.' : 'Die Strafe wird mit jedem schlechten Tag in Folge schärfer.'} Jeder Spruch kommt nur einmal.</p>
      ${[1, 2, 3, 4, 5].map(t => `<button class="btn big" data-t="${t}">🔊 Stufe ${t} · ${TIER_NAMES[t]}</button>`).join('')}
      <div id="vl"></div>
      <p class="muted small">Tipp: Am iPhone unter Bedienungshilfen → Gesprochene Inhalte → Stimmen eine „erweiterte“ deutsche Stimme laden. Klingt viel besser.</p>`;
    onBack(e => {
      const k = e.target.closest('[data-k]')?.dataset.k; if (k) { sfx('tap'); return MORE_PAGES.voice(k); }
      const t = +e.target.closest('[data-t]')?.dataset.t; if (!t) return;
      unlockAudio();
      const text = makeLine(kind, t, nums[kind][t - 1]);
      $('#vl').innerHTML = coach(text, kind === 'praise' ? 'happy' : 'angry');
      say(text, kind === 'praise' ? { pitch: 1 + t * 0.04, rate: 1 + t * 0.03 } : { rate: 1 });
    });
  },

  about() {
    app.innerHTML = `${back()}<h1 class="page-h">Hinweis & Über</h1>
      <div class="card warn-card"><h3>⚕️ Keine ärztliche Beratung</h3>
      <p>Diese App ersetzt keine ärztliche Beratung. Bei anhaltenden oder starken Schmerzen, Taubheit, Kribbeln oder Schwellungen bitte Arzt oder Physiotherapie aufsuchen.</p>
      <p>Seitliche Knieschmerzen nach langem Sitzen sollte sich ein Profi einmal ansehen.</p></div>
      <div class="card"><h3>Phil Fit</h3><p>${EXERCISES.length} Übungen · ${countLines()} Coach-Sprüche · 12-Wochen-Plan</p>
      <p>Keine Server, kein Konto. Alle Daten und Fotos bleiben auf diesem Gerät.</p>
      <p><b>App-Version: 5</b></p>
      <p class="muted small">Gestartet am ${S.startDate ? fmtDate(S.startDate) + S.startDate.slice(0, 4) : '–'}</p></div>`;
    onBack();
  },
};

/* ---------- Export / Import ---------- */
const blobToDataUrl = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });

async function shareOrDownload(file) {
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: file.name }); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
}

async function exportData(withPhotos) {
  toast('Sicherung wird erstellt …');
  const photos = withPhotos ? await DB.photoAll() : [];
  const data = { app: 'phil-fit', version: 1, exportedAt: new Date().toISOString(), state: S, photos: [] };
  for (const p of photos) data.photos.push({ id: p.id, date: p.date, ts: p.ts, w: p.w, h: p.h, sessionId: p.sessionId, data: await blobToDataUrl(p.blob) });
  const file = new File([JSON.stringify(data)], `phil-fit-sicherung-${dkey()}.json`, { type: 'application/json' });
  const ok = await shareOrDownload(file);
  if (ok) { S.lastBackup = Date.now(); const b = award('backup'); save(); toast(b ? 'Gesichert! Abzeichen: Sicher ist sicher 💾' : 'Gesichert!'); MORE_PAGES.backup(); }
}

async function importFile(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'phil-fit' || !data.state) throw new Error('Keine Phil-Fit-Sicherung');
    if (!confirm(`Sicherung vom ${new Date(data.exportedAt).toLocaleDateString('de-DE')} einspielen? Aktuelle Daten werden ersetzt.`)) return;
    if (data.photos && data.photos.length) {
      await DB.photoClear();
      for (const p of data.photos) {
        const blob = await (await fetch(p.data)).blob();
        await DB.photoAdd({ id: p.id, date: p.date, ts: p.ts, w: p.w, h: p.h, sessionId: p.sessionId, blob });
      }
    }
    await replaceState(data.state);
    toast('Import erfolgreich!'); setTimeout(() => location.reload(), 800);
  } catch (e) { toast(`Import fehlgeschlagen: ${e.message}`, 4000); }
}

boot();
