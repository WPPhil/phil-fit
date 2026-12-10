/* =========================================================
   plan.js – 12-Wochen-Plan, Tagespläne, Schmerz-Ersatz,
   Einstufung und automatische Steigerung
   ========================================================= */
import { EX, FAMILIES, CAP, familyOf } from './data/exercises.js';
import { S, save, weekday, planWeek, phaseOf, isDeload, award } from './state.js';

/* Wochentag (1 = Montag … 5 = Freitag) → Trainingsinhalt */
export const DAY_PLANS = {
  1: { title: 'Drücken & Haltung', icon: '💥', warm: ['katzekuh', 'beckenkippen_stand', 'kinntuck', 'wandengel'], main: ['push', 'shoulder', 'prone', 'plank', 'birddog'], stretch: ['brusttuer', 'hueftbeuger', 'nacken'] },
  2: { title: 'Beine & Becken', icon: '🦵', warm: ['marschieren', 'hueftkreisen', 'beckenkippen', 'hueftscharnier'], main: ['squat', 'bridge', 'hipside', 'calf', 'deadbug'], stretch: ['hueftbeuger', 'quadseite', 'figur4'] },
  3: { title: 'Rücken & Nacken', icon: '🦅', warm: ['katzekuh', 'offenesbuch', 'kinntuck', 'schulterblatt'], main: ['row', 'towel', 'prone', 'angel', 'side'], stretch: ['hueftbeuger', 'brusttuer', 'nacken'] },
  4: { title: 'Bauch & Haltung', icon: '🎯', warm: ['marschieren', 'beckenkippen', 'katzekuh', 'wandengel'], main: ['deadbug', 'plank', 'bridge', 'lowabs', 'birddog'], stretch: ['hueftbeuger', 'quadseite', 'atmung'] },
  6: { title: 'Mobility: Hüfte & Becken', icon: '🧘', mobility: true, warm: ['katzekuh', 'beckenkippen', 'hueftkreisen'], main: ['hueftbeuger', 'hueft9090', 'quadseite', 'figur4', 'beinrueckseite', 'muschel'], stretch: ['kindhaltung', 'atmung'] },
  0: { title: 'Mobility: Rücken & Schultern', icon: '🌀', mobility: true, warm: ['katzekuh', 'armkreisen', 'kinntuck'], main: ['offenesbuch', 'nadeloehr', 'schulterdurchzug', 'bwsstuhl', 'brusttuer', 'hueftbeuger'], stretch: ['nacken', 'atmung'] },
  5: { title: 'Ganzkörper + Boss', icon: '👹', warm: ['marschieren', 'armkreisen', 'beckenkippen_stand', 'katzekuh'], main: ['push', 'squat', 'row', 'bridge'], stretch: ['hueftbeuger', 'brusttuer', 'kindhaltung'], boss: true },
};

export const MOBILITY = ['katzekuh', 'beckenkippen', 'hueftbeuger_stand', 'quadseite', 'brusttuer'];

const PAIN_LIMIT = 5;          // ab diesem Wert wird ersetzt
export const PAIN_STOP = 8;    // ab diesem Wert nur noch sanft

export const ZONES = [
  { id: 'knie', name: 'Knie', icon: '🦵' },
  { id: 'ruecken', name: 'Rücken', icon: '🔙' },
  { id: 'nacken', name: 'Nacken', icon: '🧠' },
  { id: 'schulter', name: 'Schultern', icon: '💪' },
];

/* ---------- Fortschritt je Familie ---------- */
export function famState(fam) {
  if (!S.prog[fam]) S.prog[fam] = { lvl: 0, val: EX[FAMILIES[fam][0]].base };
  return S.prog[fam];
}
export const famExercise = fam => EX[FAMILIES[fam][famState(fam).lvl]];

/* ---------- Schmerz-Ersatz ---------- */
export function soften(id, pains, notes) {
  let ex = EX[id]; let guard = 0;
  while (ex.zones.some(z => (pains[z] || 0) >= PAIN_LIMIT) && guard++ < 6) {
    const next = ex.soft ? EX[ex.soft] : EX.atmung;
    notes.push({ from: ex.name, to: next.name });
    ex = next;
    if (!ex.soft && ex.zones.some(z => (pains[z] || 0) >= PAIN_LIMIT)) { ex = EX.atmung; break; }
  }
  return ex;
}

/* ---------- Session bauen ---------- */
function item(ex, section, target, sets, extra = {}) {
  return Object.assign({ id: ex.id, unit: ex.unit, side: !!ex.side, section, target, sets, done: [] }, extra);
}

/** Geschätzte Dauer in Sekunden (für die Anzeige) */
export function estimate(items, rest) {
  return items.reduce((a, it) => {
    const per = (it.unit === 'sec' ? it.target : it.target * 3) * (it.side ? 2 : 1);
    return a + it.sets * per + Math.max(0, it.sets) * (it.section === 'main' ? rest : 8) + 6;
  }, 0);
}

/**
 * Erstellt die heutige Einheit.
 * @param {string} dateKey Datum
 * @param {object} pains   Schmerzwerte vor dem Training
 * @param {string} type    'train' | 'mobility' | 'test'
 */
export function buildSession(dateKey, pains = {}, type = 'train') {
  const notes = [];
  const week = planWeek(dateKey);
  const phase = phaseOf(Math.min(week, 12));
  const deload = isDeload(week);
  const rest = phase === 1 ? 30 : phase === 2 ? 25 : 20;
  const items = [];

  if (type === 'mobility') {
    MOBILITY.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'stretch', ex.unit === 'reps' ? ex.base : (ex.side ? 30 : 60), 1)); });
    return { type, title: '5-Minuten-Mobilisation', icon: '🧘', items, rest: 5, notes, week, phase, deload };
  }

  if (type === 'test') {
    ['katzekuh', 'marschieren', 'armkreisen'].forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'warm', ex.base, 1)); });
    items.push({ id: 'test_push', section: 'test', unit: 'reps', target: 0, sets: 1, done: [] });
    items.push({ id: 'test_squat', section: 'test', unit: 'reps', target: 0, sets: 1, done: [] });
    items.push({ id: 'test_plank', section: 'test', unit: 'sec', target: 0, sets: 1, done: [] });
    ['hueftbeuger', 'brusttuer'].forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'stretch', ex.base, 1)); });
    return { type, title: 'Einstufungstest', icon: '🧪', items, rest: 45, notes, week, phase, deload };
  }

  const wd = weekday(dateKey);
  const plan = DAY_PLANS[wd] || DAY_PLANS[5];

  // Wochenende: Mobility & Dehnen, ohne Sätze und ohne Steigerung
  if (plan.mobility) {
    plan.warm.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'warm', ex.unit === 'sec' ? 30 : ex.base, 1)); });
    plan.main.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'mob', ex.unit === 'sec' ? Math.max(ex.base, 40) : ex.base, 1)); });
    plan.stretch.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'stretch', ex.base, 1)); });
    return { type, mobilityDay: true, title: plan.title, icon: plan.icon, items, rest: 8, notes, week, phase, deload };
  }
  const sets = deload ? 2 : phase === 1 ? 2 : 3;

  plan.warm.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'warm', ex.unit === 'sec' ? 30 : ex.base, 1)); });

  const used = new Set(items.map(i => i.id)); // auch Aufwärm-Übungen nicht doppelt
  const SPARE = ['beckenkippen', 'vogelhund', 'muschel', 'deadbug_ferse', 'fersengleiten', 'beckenkippen', 'schulterblatt'];
  plan.main.forEach(fam => {
    const orig = famExercise(fam);
    const st = famState(fam);
    let ex = soften(orig.id, pains, notes);
    // dieselbe Ersatzübung nicht doppelt: nächste passende Reserve nehmen
    if (used.has(ex.id)) {
      const alt = SPARE.map(id => EX[id]).find(e => !used.has(e.id) && !e.zones.some(z => (pains[z] || 0) >= PAIN_LIMIT));
      if (alt) { notes.push({ from: ex.name + ' (doppelt)', to: alt.name }); ex = alt; }
    }
    used.add(ex.id);
    let target = ex.id === orig.id ? st.val : Math.max(ex.unit === 'sec' ? 15 : 6, Math.round(ex.base * 0.8));
    if (deload) target = Math.max(ex.unit === 'sec' ? 10 : 4, Math.round(target * 0.75));
    items.push(item(ex, 'main', target, sets, { fam, swapped: ex.id !== orig.id }));
  });

  plan.stretch.forEach(id => { const ex = soften(id, pains, notes); items.push(item(ex, 'stretch', ex.base, 1)); });

  // auf ca. 20 Minuten begrenzen: notfalls Sätze der letzten Übungen kürzen
  let guard = 0;
  while (estimate(items, rest) > 20 * 60 && guard++ < 10) {
    const mains = items.filter(i => i.section === 'main' && i.sets > 2);
    if (!mains.length) break;
    mains[mains.length - 1].sets--;
  }

  let boss = null;
  if (plan.boss) boss = makeBoss(pains, week);

  return { type, title: plan.title, icon: plan.icon, items, rest, notes, week, phase, deload, boss };
}

/* ---------- Freitags-Boss ---------- */
const BOSSES = [
  { name: 'Der Planken-Golem', fam: 'plank', mode: 'hold', zones: ['schulter', 'ruecken'] },
  { name: 'Der Sitz-Drache', fam: 'squat', mode: 'reps60', zones: ['knie'] },
  { name: 'Der Liegestütz-Troll', fam: 'push', mode: 'reps60', zones: ['schulter'] },
  { name: 'Die Brücken-Hydra', fam: 'bridge', mode: 'reps60', zones: [] },
];
function makeBoss(pains, week) {
  const ok = BOSSES.filter(b => !b.zones.some(z => (pains[z] || 0) >= PAIN_LIMIT));
  const b = ok.length ? ok[week % ok.length] : BOSSES[3];
  const ex = famExercise(b.fam);
  const st = famState(b.fam);
  const target = b.mode === 'hold' ? Math.round(st.val * 1.4) : Math.max(8, Math.round(st.val * 1.8));
  return { name: b.name, exId: ex.id, mode: b.mode, unit: b.mode === 'hold' ? 'sec' : 'reps', target, result: 0, won: false };
}

/* ---------- Einstufungstest auswerten ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function applyAssessment(t) {
  // t = { pushVariant: 'lst'|'lst_knie'|'lst_wand', push, squat, squatPain, plank }
  if (t.pushVariant === 'lst') S.prog.push = { lvl: 3, val: clamp(Math.round(t.push * 0.7), 3, 12) };
  else if (t.pushVariant === 'lst_knie') S.prog.push = { lvl: 2, val: clamp(Math.round(t.push * 0.7), 5, 12) };
  else if (t.push >= 15) S.prog.push = { lvl: 1, val: 8 };
  else S.prog.push = { lvl: 0, val: clamp(Math.round(t.push * 0.7), 6, 12) };

  if (t.squatPain || t.squat < 12) S.prog.squat = { lvl: 0, val: clamp(Math.round(t.squat * 0.5), 6, 12) };
  else S.prog.squat = { lvl: 1, val: clamp(Math.round(t.squat * 0.4), 6, 12) };

  if (t.plank < 20) S.prog.plank = { lvl: 0, val: clamp(Math.round(t.plank * 0.8), 10, 30) };
  else S.prog.plank = { lvl: 1, val: clamp(Math.round(t.plank * 0.6), 15, 40) };

  S.assessment = Object.assign({ date: new Date().toISOString() }, t);
  save();
}

/* ---------- Steigerung nach dem Training ---------- */
export function progress(session, feedback) {
  const changes = [];
  if (session.type !== 'train' || session.deload) return changes;
  session.items.filter(i => i.section === 'main' && i.fam && !i.swapped).forEach(it => {
    const st = famState(it.fam);
    const reps = it.unit === 'reps';
    const achieved = it.done.length ? it.done.reduce((a, b) => a + b, 0) / it.done.length : 0;
    let delta = 0;
    if (achieved >= it.target) delta = feedback === 'leicht' ? (reps ? 2 : 5) : feedback === 'okay' ? (reps ? 1 : 3) : 0;
    else if (achieved < it.target * 0.8 || feedback === 'hart') delta = reps ? -1 : -3;
    st.val = Math.max(reps ? 4 : 10, st.val + delta);
    // Mehr geschafft als vorgegeben? Dann lernt die App das neue Niveau direkt
    if (reps && achieved > it.target && feedback !== 'hart') st.val = Math.max(st.val, Math.round(achieved));
    const ladder = FAMILIES[it.fam];
    if (st.val >= CAP[it.unit] && st.lvl < ladder.length - 1) {
      st.lvl++;
      const nx = EX[ladder[st.lvl]];
      st.val = nx.base;
      changes.push({ type: 'level', text: `Neue Stufe: ${nx.name}` });
      award('levelup');
    } else if (delta > 0) changes.push({ type: 'up', text: `${EX[it.id].name}: jetzt ${st.val}${reps ? ' Wdh.' : ' s'}` });
  });
  save();
  return changes;
}

export { familyOf };
