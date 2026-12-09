/* =========================================================
   state.js – App-Zustand, Datum, Streak, Punkte, Level,
   Abzeichen, Wochen-Quests
   ========================================================= */
import { kvGet, kvSet } from './db.js';
import { BADGES, QUEST_POOL, THEMES, WATER_GOAL, PROTEIN_GOAL } from './data/content.js';

export const WINDOW = { start: 6 * 60 + 30, end: 7 * 60 }; // 6:30–7:00 in Minuten

/* ---------- Datum ---------- */
export const pad = n => String(n).padStart(2, '0');
export const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
export const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
export const weekday = k => parseKey(k).getDay(); // 0 = Sonntag
export const isTrainDay = () => true; // 7 Tage: Mo–Fr Kraft, Sa + So Mobility & Dehnen
export const isMobilityDay = k => { const w = weekday(k); return w === 0 || w === 6; };
export const mondayOf = k => addDays(k, -((weekday(k) + 6) % 7));
export const minutesNow = (d = new Date()) => d.getHours() * 60 + d.getMinutes();
export const DAYNAMES = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const fmtDate = k => { const d = parseKey(k); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`; };

/* ---------- Standardzustand ---------- */
function fresh() {
  return {
    version: 1,
    onboarded: false,
    startDate: null,
    settings: { sound: true, voice: true, vibrate: true, theme: 'morgen', outfit: 'stirnband', ghost: true },
    assessment: null,          // { date, push, squat, plank }
    prog: {},                  // Familie → { lvl, val }
    sessions: [],
    xp: 0,
    badges: {},                // id → Datum
    body: [],                  // { date, weight, chest, waist, arm, thigh }
    posture: [],               // { date, head, fingers }
    nutrition: {},             // Datum → { protein, water }
    quests: { week: null, list: [], claimed: [] },
    unlocked: { outfits: ['stirnband'], themes: ['morgen', 'neon'] },
    bossWins: 0,
    lastBackup: null,
    backupSnooze: null,
    tipsRead: {},
    pending: null,             // Training ohne Foto
    usedLines: [],             // schon gesprochene Sprüche (nie doppelt)
    dayRoast: null,            // Strafe des Tages
    active: null,              // laufendes Training (zum Fortsetzen)
  };
}

export let S = fresh();

export async function loadState() {
  const saved = await kvGet('state');
  S = Object.assign(fresh(), saved || {});
  S.settings = Object.assign(fresh().settings, S.settings || {});
  S.unlocked = Object.assign(fresh().unlocked, S.unlocked || {});
  // Umstieg auf das Design „Frischer Morgen" (einmalig)
  // Umstieg „ganzer Tag zählt": nachgeholte Trainings nachträglich voll werten (einmalig)
  if (!S.dayMigrated) {
    (S.sessions || []).forEach(s => { if (s.complete && s.type !== 'mobility' && s.onTime === false) { s.onTime = true; S.xp += 50; s.points = (s.points || 0) + 50; } });
    S.dayMigrated = true;
  }
  if (!S.themeMigrated) { S.settings.theme = 'morgen'; if (!S.unlocked.themes.includes('morgen')) S.unlocked.themes.unshift('morgen'); S.themeMigrated = true; }
  return S;
}

let saveTimer = null;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => kvSet('state', S).catch(console.error), 150);
}
export async function saveNow() { await kvSet('state', S); }
export function replaceState(obj) { S = Object.assign(fresh(), obj); return saveNow(); }
export function resetState() { S = fresh(); return saveNow(); }

/* ---------- Plan-Position ---------- */
export function planWeek(k = dkey()) {
  if (!S.startDate) return 1;
  return Math.floor(daysBetween(mondayOf(S.startDate), k) / 7) + 1;
}
export function phaseOf(week) {
  if (week <= 4) return 1;
  if (week <= 8) return 2;
  return 3;
}
export const PHASES = { 1: 'Einstieg', 2: 'Aufbau', 3: 'Steigerung' };
export const isDeload = week => week % 4 === 0;

/* ---------- Trainings-Auswertung ---------- */
export const trainSessions = () => S.sessions.filter(s => s.type !== 'mobility' && s.complete);
export const sessionOn = k => S.sessions.find(s => s.date === k && s.type !== 'mobility' && s.complete);

/** Streak = aufeinanderfolgende erledigte Trainingstage (Ruhetage zählen nicht) */
export function streak() {
  if (!S.startDate) return 0;
  let d = dkey(); let n = 0;
  if (!sessionOn(d)) d = addDays(d, -1);
  while (d >= S.startDate) {
    if (isTrainDay(d)) { if (sessionOn(d)) n++; else break; }
    d = addDays(d, -1);
  }
  return n;
}

export function bestStreak() {
  if (!S.startDate) return 0;
  let best = 0, cur = 0, d = S.startDate; const end = dkey();
  while (d <= end) {
    if (isTrainDay(d)) {
      if (sessionOn(d)) { cur++; best = Math.max(best, cur); } else if (d < end) cur = 0;
    }
    d = addDays(d, 1);
  }
  return best;
}

/**
 * Eskalation des Coaches: Wie viele Trainingstage in Folge
 * waren zuletzt verpasst oder zu spät?
 */
export function heat() {
  if (!S.startDate) return { level: 0, lastBad: null };
  let d = addDays(dkey(), -1); let level = 0; let lastBad = null;
  while (d >= S.startDate) {
    if (isTrainDay(d)) {
      const s = sessionOn(d);
      if (s && s.onTime) break;
      const kind = s ? 'late' : 'missed';
      if (!lastBad) lastBad = kind;
      level++;
    }
    d = addDays(d, -1);
  }
  return { level, lastBad };
}

export function totalMinutes() { return Math.round(S.sessions.filter(s => s.complete).reduce((a, s) => a + (s.minutes || 0), 0)); }

export function totalReps(sess) {
  return (sess.items || []).reduce((a, it) => a + (it.unit === 'reps' ? it.done.reduce((x, y) => x + y, 0) : 0), 0);
}

/* ---------- Punkte & Level ---------- */
export const levelOf = xp => Math.floor(Math.sqrt(xp / 60)) + 1;
export const xpFor = lvl => 60 * (lvl - 1) * (lvl - 1);

export function addXP(n) {
  const before = levelOf(S.xp);
  S.xp += Math.round(n);
  const after = levelOf(S.xp);
  const unlocks = [];
  if (after > before) {
    THEMES.forEach(t => { if (t.level <= after && !S.unlocked.themes.includes(t.id)) { S.unlocked.themes.push(t.id); unlocks.push(`Theme „${t.name}"`); } });
    const outfitLevels = { cap: ['Cap', 2], pfeife: ['Trillerpfeife', 3], brille: ['Sonnenbrille', 4], bart: ['Schnurrbart', 6] };
    Object.entries(outfitLevels).forEach(([id, [name, l]]) => { if (l <= after && !S.unlocked.outfits.includes(id)) { S.unlocked.outfits.push(id); unlocks.push(`Coach-Outfit „${name}"`); } });
  }
  save();
  return { levelUp: after > before, level: after, unlocks };
}

/* ---------- Wochen-Quests ---------- */
export function ensureQuests() {
  const wk = mondayOf(dkey());
  if (S.quests.week === wk) return;
  const pool = QUEST_POOL.filter(q => !q.id.startsWith('ontime'));
  const shuffled = pool.sort(() => Math.random() - 0.5);
  const r = Math.random(); const ontime = r < 0.4 ? 'ontime3' : r < 0.8 ? 'ontime5' : 'ontime7';
  S.quests = { week: wk, list: [ontime, shuffled[0].id, shuffled[1].id], claimed: [] };
  save();
}

export function questProgress(id) {
  const wk = S.quests.week; const end = addDays(wk, 6);
  const inWeek = k => k >= wk && k <= end;
  const sess = S.sessions.filter(s => inWeek(s.date) && s.complete);
  const train = sess.filter(s => s.type !== 'mobility');
  const nut = Object.entries(S.nutrition).filter(([k]) => inWeek(k)).map(([, v]) => v);
  switch (id) {
    case 'ontime3': case 'ontime5': case 'ontime7': return train.length;
    case 'water5': return nut.filter(v => (v.water || 0) >= WATER_GOAL).length;
    case 'protein4': return nut.filter(v => (v.protein || 0) >= PROTEIN_GOAL).length;
    case 'mobility2': return train.filter(s => [0, 6].includes(weekday(s.date))).length;
    case 'posture1': return S.posture.filter(p => inWeek(p.date)).length;
    case 'body1': return S.body.filter(p => inWeek(p.date)).length;
    case 'reps300': return train.reduce((a, s) => a + totalReps(s), 0);
    case 'boss1': return train.filter(s => s.boss && s.boss.won).length;
    case 'easy2': return train.filter(s => s.feedback === 'leicht').length;
    case 'tips1': return Object.keys(S.tipsRead).filter(inWeek).length;
    default: return 0;
  }
}

/** Prüft erfüllte Quests und schreibt Punkte gut. Gibt neu erfüllte zurück. */
export function claimQuests() {
  ensureQuests();
  const done = [];
  S.quests.list.forEach(id => {
    const q = QUEST_POOL.find(x => x.id === id);
    if (q && !S.quests.claimed.includes(id) && questProgress(id) >= q.goal) {
      S.quests.claimed.push(id); addXP(q.xp); done.push(q);
    }
  });
  if (done.length && S.quests.claimed.length === S.quests.list.length) award('quests');
  save();
  return done;
}

/* ---------- Abzeichen ---------- */
export function award(id) {
  if (S.badges[id]) return null;
  S.badges[id] = dkey(); save();
  return BADGES.find(b => b.id === id);
}

export function checkBadges() {
  const got = [];
  const add = id => { const b = award(id); if (b) got.push(b); };
  const n = trainSessions().length;
  const st = streak();
  if (n >= 1) add('first');
  if (n >= 10) add('s10'); if (n >= 25) add('s25'); if (n >= 50) add('s50');
  if (st >= 3) add('streak3'); if (st >= 7) add('streak7'); if (st >= 15) add('streak15'); if (st >= 30) add('streak30');
  if (S.xp >= 1000) add('xp1000'); if (S.xp >= 5000) add('xp5000');
  if (S.assessment) add('test');
  if (S.posture.length >= 4) add('posture4');
  if (S.bossWins >= 1) add('boss1'); if (S.bossWins >= 5) add('boss5');
  if (S.bossWins >= 3 && !S.unlocked.outfits.includes('krone')) S.unlocked.outfits.push('krone');
  const w = planWeek();
  if (w >= 5) add('phase2'); if (w >= 9) add('phase3'); if (w > 12 && n >= 40) add('done12');
  // perfekte Woche: 5 pünktliche Trainings in einer Kalenderwoche
  const byWeek = {};
  trainSessions().forEach(s => { const m = mondayOf(s.date); byWeek[m] = (byWeek[m] || 0) + 1; });
  if (Object.values(byWeek).some(v => v >= 7)) { add('perfect'); if (!S.unlocked.themes.includes('gold')) S.unlocked.themes.push('gold'); }
  // 7 Tage Wasserziel
  const waterDays = Object.values(S.nutrition).filter(v => (v.water || 0) >= WATER_GOAL).length;
  if (waterDays >= 7) add('water7');
  return got;
}
