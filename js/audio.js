/* =========================================================
   audio.js – Töne (Web Audio), Sprachansage (Speech
   Synthesis), Vibration und Bildschirm-wach-halten
   ========================================================= */

let ctx = null;
let settings = { sound: true, voice: true, vibrate: true };

export function setAudioSettings(s) { settings = Object.assign(settings, s); }

/** iOS gibt Audio erst nach einer Berührung frei – beim ersten Tipp aufrufen */
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    // leere Ansage entsperrt die Sprachausgabe auf iOS
    if ('speechSynthesis' in window && !unlockAudio.done) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0; speechSynthesis.speak(u); unlockAudio.done = true;
    }
  } catch (e) { /* ignorieren */ }
}

function tone(freq, start, dur, type = 'sine', vol = 0.25) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
}

/** Vordefinierte Sounds */
export function sfx(name) {
  if (!settings.sound || !ctx) return;
  switch (name) {
    case 'tick': tone(880, 0, 0.08, 'square', 0.08); break;
    case 'go': tone(660, 0, 0.12, 'square', 0.15); tone(990, 0.12, 0.2, 'square', 0.15); break;
    case 'rep': tone(520, 0, 0.07, 'triangle', 0.15); break;
    case 'done': [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.18, 'triangle', 0.2)); break;
    case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.22, 'square', 0.12)); break;
    case 'tap': tone(1200, 0, 0.04, 'sine', 0.1); break;
    case 'bad': tone(200, 0, 0.25, 'sawtooth', 0.12); break;
    case 'shutter': tone(2000, 0, 0.03, 'square', 0.2); tone(1200, 0.04, 0.05, 'square', 0.15); break;
  }
}

export function buzz(pattern = 30) {
  if (settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
}

/* ---------- Sprachansage auf Deutsch ---------- */
let germanVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const v = speechSynthesis.getVoices();
  germanVoice = v.find(x => x.lang === 'de-DE' && /Anna|Helena|Markus|Yannick|Petra/i.test(x.name)) ||
    v.find(x => x.lang && x.lang.startsWith('de')) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function say(text, opts = {}) {
  if (!settings.voice || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = opts.rate || 1.05; u.pitch = opts.pitch || 1;
    if (germanVoice) u.voice = germanVoice;
    speechSynthesis.speak(u);
  } catch (e) { /* ignorieren */ }
}

/* ---------- Bildschirm wach halten ---------- */
let lock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) {
      lock = await navigator.wakeLock.request('screen');
    } else if (!on && lock) { await lock.release(); lock = null; }
  } catch (e) { lock = null; }
}
// Nach dem Zurückkehren in die App muss der Lock neu angefordert werden
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && keepAwake.wanted) keepAwake(true);
});
