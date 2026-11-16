/* =========================================================
   voice.js – erzeugt Lob und Strafen, die sich nie wiederholen
   ========================================================= */
import { S, save } from './state.js';
import { PRAISE, ROAST } from './data/voice-lines.js';

/** Lob-Stufe nach Streak: 1–2 Tage Basic … ab 30 Tage komplett drüber */
export function praiseTier(streak) {
  if (streak >= 30) return 5;
  if (streak >= 14) return 4;
  if (streak >= 7) return 3;
  if (streak >= 3) return 2;
  return 1;
}
/** Straf-Stufe = Anzahl schlechter Tage in Folge (max. 5) */
export const roastTier = level => Math.max(1, Math.min(5, level));

const rnd = n => Math.floor(Math.random() * n);

/**
 * Baut einen noch nie benutzten Spruch.
 * @param {'praise'|'late'|'missed'} kind
 * @param {number} tier 1–5
 * @param {number} n    Zahl der Tage für {n}
 */
export function makeLine(kind, tier, n = 1) {
  const src = kind === 'praise' ? PRAISE : ROAST;
  const opens = src.open[tier];
  const cores = kind === 'praise' ? PRAISE.core[tier] : ROAST[kind][tier];
  const closes = src.close[tier];
  S.usedLines = S.usedLines || [];
  const used = new Set(S.usedLines);
  let key, parts;
  for (let i = 0; i < 400; i++) {
    parts = [rnd(opens.length), rnd(cores.length), rnd(closes.length)];
    key = `${kind}${tier}:${parts.join('.')}`;
    if (!used.has(key)) break;
  }
  S.usedLines.push(key); save();
  const num = Math.max(2, n);
  return `${opens[parts[0]]} ${cores[parts[1]]} ${closes[parts[2]]}`.replace(/\{n\}/g, num);
}
