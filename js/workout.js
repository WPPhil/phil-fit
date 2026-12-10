/* =========================================================
   workout.js – Geführtes Training
   Ablauf pro Übung:  Bereitmachen (mit Info) → 3 Signaltöne →
   Übung (Stimme zählt im Takt) → ggf. Seitenwechsel-Pause →
   zweite Seite → Bereitmachen für die nächste Übung …
   Pausiert automatisch, wenn die App verlassen wird, und
   meldet jeden Schritt, damit das Training fortgesetzt werden kann.
   ========================================================= */
import { EX } from './data/exercises.js';
import { FEEL, tempoOf, switchOf } from './data/extras.js';
import { figureSVG, figureFrame, hasMotion } from './figures.js';
import { sfx, say, buzz, keepAwake } from './audio.js';
import { LINES, pick } from './data/coach.js';

const SECTION = { mob: 'Mobility', warm: 'Aufwärmen', main: 'Hauptteil', stretch: 'Dehnen', boss: 'Boss-Kampf', test: 'Einstufungstest' };

/**
 * Startet den Trainings-Player.
 * @param {HTMLElement} root
 * @param {object} session  aus plan.buildSession
 * @param {object} cb       { onDone(session), onAbort(), onProgress(stepIndex) }
 * @param {number} resumeAt Schritt, an dem fortgesetzt wird (oder -1)
 */
export function runWorkout(root, session, cb, resumeAt = -1) {
  // Ablauf (Queue) aufbauen
  const q = [];
  const firstStretch = session.items.findIndex(i => i.section === 'stretch');
  session.items.forEach((it, idx) => {
    if (session.boss && idx === firstStretch) q.push({ kind: 'boss' });
    for (let s = 1; s <= it.sets; s++) q.push({ kind: it.section === 'test' ? 'test' : 'work', it, set: s });
  });
  if (session.boss && firstStretch < 0) q.push({ kind: 'boss' });

  let pos = 0; let tick = null; let paused = false;
  session.startTs = session.startTs || Date.now();
  session.test = session.test || {};
  keepAwake.wanted = true; keepAwake(true);

  const pct = () => Math.round((pos / q.length) * 100);

  function header(label, setInfo = '') {
    return `<div class="w-top">
      <button class="icon-btn" data-a="abort" aria-label="Abbrechen">✕</button>
      <div class="w-label">${label}${setInfo ? ` · ${setInfo}` : ''}</div>
      <button class="icon-btn" data-a="pause" aria-label="Pause">⏸</button>
    </div>
    <div class="pbar"><i style="width:${pct()}%"></i></div>
    <div class="w-left">Schritt ${pos + 1} von ${q.length}</div>`;
  }

  function clear() { clearInterval(tick); tick = null; }

  /* Zeit-Helfer: läuft über Zeitstempel und steht während der Pause */
  function timer(seconds, onTick, onEnd) {
    clear();
    let end = Date.now() + seconds * 1000; let last = -1; let pausedSince = 0;
    tick = setInterval(() => {
      if (paused) { if (!pausedSince) pausedSince = Date.now(); return; }
      if (pausedSince) { end += Date.now() - pausedSince; pausedSince = 0; }
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (left !== last) { last = left; onTick(left); }
      if (left <= 0) { clear(); onEnd(); }
    }, 200);
    return { add(s) { end += s * 1000; } };
  }

  /* ---------- Pause ---------- */
  function setPaused(p, overlay = true) {
    paused = p;
    root.classList.toggle('is-paused', p);
    root.querySelector('.pause-ov')?.remove();
    if (p) {
      try { speechSynthesis.cancel(); } catch (e) { /* egal */ }
      if (overlay) {
        const o = document.createElement('div');
        o.className = 'pause-ov';
        o.innerHTML = '<div>⏸</div><b>Pausiert</b><button class="btn primary huge" data-a="resume">▶ Weiter</button>';
        root.appendChild(o);
      }
    }
  }
  // App verlassen (Anruf, andere App …) → automatisch pausieren und Stand sichern
  const onVis = () => { if (document.visibilityState === 'hidden') { if (!paused) setPaused(true); cb.onProgress && cb.onProgress(pos); } };
  document.addEventListener('visibilitychange', onVis);

  /* ---------- 3 Signaltöne vor jedem Start ---------- */
  function countIn(then) {
    const ov = document.createElement('div');
    ov.className = 'count-in';
    root.appendChild(ov);
    timer(3, left => {
      if (left > 0) { ov.textContent = left; sfx('tick'); buzz(20); ov.classList.remove('pop'); void ov.offsetWidth; ov.classList.add('pop'); }
    }, () => { ov.remove(); sfx('go'); buzz(60); then(); });
  }

  /* ---------- Info-Fenster: pausiert automatisch ---------- */
  function openInfo(ex) {
    const was = paused;
    setPaused(true, false);
    infoSheet(ex, () => { if (!was) setPaused(false); });
  }

  /* ---------- Navigation zwischen den Schritten ---------- */
  function goTo(i, prepSecs, prevStep, label) {
    clear();
    if (i >= q.length) return finish();
    pos = i;
    cb.onProgress && cb.onProgress(i);
    const st = q[i];
    if (st.kind === 'boss') return boss();
    if (st.kind === 'test') return test(st);
    prep(st, prepSecs, prevStep, label);
  }
  const next = () => goTo(pos + 1, 8);

  /* ---------- Bereitmachen (= Pause mit Vorschau) ---------- */
  function prep(step, secs, prevStep, label) {
    const it = step.it; const ex = EX[it.id];
    const adjust = false;
    const pit = prevStep && prevStep.it;
    const target = it.unit === 'sec' ? `${it.target} Sek.` : `${it.target} Wdh.`;
    const title = label || (prevStep ? 'Pause' : 'Mach dich bereit');
    root.innerHTML = `${header(title)}
      <div class="w-body">
        ${!prevStep && pos === 0 ? `<p class="muted">${session.icon} ${session.title} · Matte, Stuhl und Handtuch bereit?</p>` : ''}
        <div class="big-count small-count" id="rc">${secs}</div>
        ${adjust ? `<div class="adjust"><span>Geschafft</span>
          <button class="round" data-a="minus">−</button><b id="adj">${pit.done[pit.done.length - 1]}</b><button class="round" data-a="plus">+</button></div>` : ''}
        <div class="next-up">
          <small>${prevStep ? 'Als Nächstes' : 'Gleich'}</small>
          <div class="prep-fig">${figureSVG(ex.fig)}</div>
          <b class="prep-name">${ex.name}</b>
          <span class="muted">${target}${it.side ? ' pro Seite' : ''}${it.sets > 1 ? ` · Satz ${step.set}/${it.sets}` : ''}</span>
          <button class="btn info-btn" data-a="info">ⓘ So geht's</button>
        </div>
      </div>
      <div class="w-actions row gap">
        <button class="btn" data-a="more">+15 s</button>
        <button class="btn primary big" data-a="skip">Los ▶</button>
      </div>`;
    say(`${prevStep ? 'Pause. Als Nächstes' : 'Gleich'}: ${ex.name}.`);
    let started = false;
    const start = () => { if (started) return; started = true; work(step); };
    const t = timer(secs, left => {
      const el = root.querySelector('#rc'); if (el) el.textContent = left;
    }, start);
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'skip') { sfx('tap'); clear(); start(); }
      if (a === 'more') { t.add(15); sfx('tap'); }
      if (a === 'info') openInfo(ex);
      if (a === 'minus' || a === 'plus') {
        const d = pit.done; d[d.length - 1] = Math.max(0, d[d.length - 1] + (a === 'plus' ? 1 : -1));
        root.querySelector('#adj').textContent = d[d.length - 1]; sfx('tap');
        cb.onProgress && cb.onProgress(pos);
      }
      common(a);
    };
  }

  /* ---------- Übung ---------- */
  function work(step) {
    const it = step.it; const ex = EX[it.id];
    const sides = it.side ? 2 : 1; let side = 1;
    const pace = tempoOf(ex.id);
    const setInfo = it.sets > 1 ? `Satz ${step.set}/${it.sets}` : '';
    root.innerHTML = `${header(SECTION[it.section], setInfo)}
      <div class="w-body">
        <div class="w-fig">${figureSVG(ex.fig)}</div>
        <h2 class="w-name">${ex.name}</h2>
        ${it.swapped ? '<div class="chip warn">sanfte Variante</div>' : ''}
        <div class="side-lbl" id="sl">${sides > 1 ? 'Seite 1' : ''}</div>
        ${it.unit === 'sec'
          ? `<div class="ring" style="--p:0"><span id="wc">${it.target}</span><small>Sek.</small></div>`
          : `<div class="reps"><span id="wc">0</span><small>/ ${it.target} Wdh.</small></div>`}
        <button class="btn info-btn" data-a="info">ⓘ So geht's</button>
      </div>
      <div class="w-actions">
        <button class="btn primary big" data-a="done">${sides > 1 ? 'Seite fertig ✓' : 'Fertig ✓'}</button>
      </div>`;
    let finished = false;

    function runSide() {
      const lbl = root.querySelector('#sl'); if (lbl) lbl.textContent = sides > 1 ? `Seite ${side}` : '';
      if (it.unit === 'sec') {
        const secs = it.target;
        timer(secs, left => {
          const el = root.querySelector('#wc'); if (!el) return;
          el.textContent = left;
          root.querySelector('.ring')?.style.setProperty('--p', (1 - left / secs) * 100);
          if (left === Math.floor(secs / 2) && secs >= 20) say('Halbzeit');
          if (left <= 3 && left > 0) sfx('tick');
        }, sideDone);
      } else {
        let count = 0;
        const total = it.target * pace;
        const el = root.querySelector('#wc'); if (el) el.textContent = '0';
        timer(total, left => {
          const c = Math.min(it.target, Math.floor((total - left) / pace));
          if (c !== count) {
            count = c; sfx('rep');
            const e2 = root.querySelector('#wc'); if (e2) e2.textContent = count;
            if (count < it.target) say(String(count)); // Stimme zählt im Takt der Übung
          }
        }, () => { say(sides > 1 && side < sides ? `${it.target}. Seite fertig.` : `${it.target}. Geschafft!`); setTimeout(sideDone, 700); });
      }
    }

    function sideDone() {
      if (finished) return;
      clear();
      if (side < sides) { side++; return switchSides(); }
      end();
    }

    /* Wechselpause zwischen den Seiten (6–10 s), die letzten 3 s mit Signaltönen */
    function switchSides() {
      const secs = switchOf(ex.id);
      const ov = document.createElement('div');
      ov.className = 'switch-ov';
      ov.innerHTML = `<div>🔄</div><b>Seite wechseln</b><span id="swc">${secs}</span>`;
      root.appendChild(ov);
      const btn = root.querySelector('[data-a="done"]'); if (btn) btn.textContent = 'Fertig ✓';
      say('Seite wechseln.'); buzz([60, 60, 60]); sfx('done');
      timer(secs, left => {
        const el = ov.querySelector('#swc'); if (el) el.textContent = left;
        if (left <= 3 && left > 0) { sfx('tick'); buzz(20); }
      }, () => { ov.remove(); sfx('go'); runSide(); });
    }

    function end() {
      if (finished) return; finished = true; clear();
      sfx('done'); buzz([30, 40, 30]);
      const r = it.section === 'main' || (q[pos + 1] && q[pos + 1].kind === 'boss') ? session.rest : 8;
      if (it.unit !== 'reps') { it.done.push(it.target); return goTo(pos + 1, r, step); }
      // Wiederholungen: nach dem Satz selbst angeben, die App lernt daraus
      askCount(`Wie viele ${ex.name} hast du geschafft?`, it.target, `Ziel: ${it.target}${it.side ? ' pro Seite' : ''}`, n => {
        it.done.push(n); goTo(pos + 1, r, step);
      });
    }

    countIn(runSide);
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'done') { if (root.querySelector('.count-in, .switch-ov')) return; sideDone(); }
      if (a === 'info') openInfo(ex);
      common(a);
    };
  }

  /* ---------- Boss-Kampf ---------- */
  function boss() {
    const b = session.boss; const ex = EX[b.exId];
    let hp = b.target; let value = 0; let done = false; let bossAsk = null;
    const unitLabel = b.mode === 'hold' ? 'Sekunden halten' : 'Wiederholungen in 60 s';
    root.innerHTML = `${header('Boss-Kampf')}
      <div class="w-body boss">
        <div class="boss-face">👹</div>
        <h2>${b.name}</h2>
        <p class="muted">${ex.name}: ${b.target} ${unitLabel}</p>
        <div class="hp"><i id="hp" style="width:100%"></i><span id="hpt">${hp} HP</span></div>
        <div class="big-count" id="bc">${b.mode === 'hold' ? 0 : 60}</div>
        <div class="mini-fig">${figureSVG(ex.fig)}</div>
        <button class="btn info-btn" data-a="info">ⓘ So geht's</button>
      </div>
      <div class="w-actions"><button class="btn primary big" data-a="bstart">Start</button></div>`;
    say(pick(LINES.boss));
    const setHp = () => {
      hp = Math.max(0, b.target - value);
      root.querySelector('#hp').style.width = `${(hp / b.target) * 100}%`;
      root.querySelector('#hpt').textContent = `${hp} HP`;
      if (hp === 0 && !done) win();
    };
    const finishBtn = () => { root.querySelector('.w-actions').innerHTML = '<button class="btn primary big" data-a="bnext">Weiter ▶</button>'; cb.onProgress && cb.onProgress(pos); };
    const win = () => {
      done = true; clear(); b.result = value; b.won = true;
      sfx('win'); buzz([80, 50, 80, 50, 200]); say('Boss besiegt!');
      root.querySelector('.boss-face').textContent = '💥'; finishBtn();
    };
    const lose = () => {
      done = true; clear(); b.result = value; b.won = false; sfx('bad');
      say('Knapp. Nächsten Freitag kriegst du ihn.');
      root.querySelector('.boss-face').textContent = '😤'; finishBtn();
    };
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'info') openInfo(ex);
      if (a === 'bstart') {
        root.querySelector('.w-actions').innerHTML = '';
        countIn(() => {
          if (b.mode === 'hold') {
            root.querySelector('.w-actions').innerHTML = '<button class="btn danger big" data-a="bstop">Kann nicht mehr</button>';
            timer(3600, () => { value++; const el = root.querySelector('#bc'); if (el) el.textContent = value; setHp(); }, () => {});
            value = -1;
          } else {
            root.querySelector('.w-actions').innerHTML = '<button class="btn big" data-a="bearly">Früher fertig</button>';
            const askBoss = () => askCount('Wie viele hast du geschafft?', b.target, `Boss-Ziel: ${b.target}`, n => { value = n; setHp(); if (!done) lose(); });
            bossAsk = askBoss;
            timer(60, left => { root.querySelector('#bc').textContent = left; if (left <= 3 && left > 0) sfx('tick'); }, () => { sfx('done'); say('Zeit! Wie viele hast du geschafft?'); askBoss(); });
          }
        });
      }
      if (a === 'bearly' && !done && bossAsk) { clear(); bossAsk(); }
      if (a === 'bstop' && !done) lose();
      if (a === 'bnext') next();
      common(a);
    };
  }

  /* ---------- Einstufungstest ---------- */
  function test(step) {
    const id = step.it.id;
    if (id === 'test_push') {
      root.innerHTML = `${header('Test 1/3: Liegestütz')}
        <div class="w-body"><div class="w-fig">${figureSVG('pushup')}</div>
        <h2>Welche Variante schaffst du sauber?</h2><p class="muted">Nimm die schwerste, die mindestens 3× klappt.</p></div>
        <div class="w-actions col">
          <button class="btn primary big" data-v="lst">Normal</button>
          <button class="btn big" data-v="lst_knie">Auf Knien</button>
          <button class="btn big" data-v="lst_wand">An der Wand</button>
        </div>`;
      root.onclick = e => {
        const v = e.target.closest('[data-v]')?.dataset.v;
        if (v) { session.test.pushVariant = v; maxTest(EX[v], 'Test 1/3', null, 'So viele saubere Wiederholungen wie möglich. Tippe auf „Fertig", wenn nichts mehr geht.', 10, n => { session.test.push = n; step.it.done.push(n); next(); }); }
        common(e.target.closest('[data-a]')?.dataset.a);
      };
    }
    if (id === 'test_squat') {
      maxTest(EX.kniebeuge, 'Test 2/3: Kniebeuge', 60, 'So viele wie möglich in 60 Sekunden. Nur so tief, wie es schmerzfrei geht. Stuhl hinter dir.', 15, n => {
        session.test.squat = n; step.it.done.push(n);
        root.innerHTML = `${header('Test 2/3')}<div class="w-body"><h2>Hat das Knie dabei wehgetan?</h2></div>
          <div class="w-actions col"><button class="btn big" data-v="1">Ja</button><button class="btn primary big" data-v="0">Nein</button></div>`;
        root.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v != null) { session.test.squatPain = v === '1'; next(); } common(e.target.closest('[data-a]')?.dataset.a); };
      });
    }
    if (id === 'test_plank') {
      const ex = EX.plank;
      root.innerHTML = `${header('Test 3/3: Unterarmstütz')}
        <div class="w-body"><div class="w-fig">${figureSVG(ex.fig)}</div><h2>So lange wie sauber möglich</h2>
        <p class="muted">Hüfte nicht durchhängen lassen. Klappt es nicht auf den Füßen, nimm die Knie und tippe früh auf Stopp.</p>
        <div class="big-count" id="pc">0</div><button class="btn info-btn" data-a="info">ⓘ So geht's</button></div>
        <div class="w-actions"><button class="btn primary big" data-a="pstart">Start</button></div>`;
      let s = 0;
      root.onclick = e => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (a === 'info') openInfo(ex);
        if (a === 'pstart') {
          root.querySelector('.w-actions').innerHTML = '';
          countIn(() => {
            say('Halten!'); s = 0;
            root.querySelector('.w-actions').innerHTML = '<button class="btn danger big" data-a="pstop">Stopp</button>';
            timer(3600, () => { s++; const el = root.querySelector('#pc'); if (el) el.textContent = Math.max(0, s - 1); }, () => {});
          });
        }
        if (a === 'pstop') { clear(); const v = Math.max(0, s - 1); session.test.plank = v; step.it.done.push(v); sfx('done'); next(); }
        common(a);
      };
    }
  }

  /**
   * Maximaltest: Start → 3 Signaltöne → üben (optional mit Zeitlimit) →
   * danach die geschaffte Anzahl eintragen.
   */
  function maxTest(ex, label, limit, hint, guess, onEnd) {
    root.innerHTML = `${header(label)}
      <div class="w-body"><div class="w-fig">${figureSVG(ex.fig)}</div><h2>${ex.name}</h2>
      <p class="muted">${hint}</p>
      <div class="big-count" id="tl">${limit ? limit : '0'}</div><button class="btn info-btn" data-a="info">ⓘ So geht's</button></div>
      <div class="w-actions"><button class="btn primary huge" data-a="tstart">Start</button></div>`;
    let running = false; let secs = 0;
    const ask = () => { clear(); askCount('Wie viele hast du geschafft?', guess, limit ? 'in 60 Sekunden' : 'saubere Wiederholungen', onEnd); };
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'info') openInfo(ex);
      if (a === 'tstart' && !running) {
        running = true; root.querySelector('.w-actions').innerHTML = '';
        countIn(() => {
          say('Los!');
          root.querySelector('.w-actions').innerHTML = '<button class="btn primary huge" data-a="tend">Fertig</button>';
          if (limit) timer(limit, left => { const el = root.querySelector('#tl'); if (el) el.textContent = left; if (left <= 3 && left > 0) sfx('tick'); }, () => { sfx('done'); say('Zeit! Wie viele hast du geschafft?'); ask(); });
          else timer(3600, () => { secs++; const el = root.querySelector('#tl'); if (el) el.textContent = Math.max(0, secs - 1); }, () => {});
        });
      }
      if (a === 'tend' && running) { sfx('done'); ask(); }
      common(a);
    };
  }

  /** Abfrage: Wie viele Wiederholungen geschafft? Große Knöpfe, Vorschlag vorausgewählt */
  function askCount(title, initial, sub, onDone) {
    clear();
    let n = Math.max(0, initial);
    const ov = document.createElement('div');
    ov.className = 'ask-ov';
    const chips = [...new Set([initial - 3, initial - 2, initial - 1, initial, initial + 1, initial + 2, initial + 3].filter(x => x >= 0))];
    ov.innerHTML = `<b>${title}</b><small>${sub}</small>
      <div class="ask-row"><button class="round big-round" data-c="-1">−</button><span id="askn">${n}</span><button class="round big-round" data-c="1">+</button></div>
      <div class="ask-chips">${chips.map(c => `<button class="chip-btn ${c === n ? 'active' : ''}" data-v="${c}">${c}</button>`).join('')}</div>
      <button class="btn primary huge" data-ok="1">Speichern ✓</button>`;
    root.appendChild(ov);
    say(title);
    const upd = () => { ov.querySelector('#askn').textContent = n; ov.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('active', +b.dataset.v === n)); };
    ov.onclick = e => {
      e.stopPropagation();
      const c = e.target.closest('[data-c]')?.dataset.c; const v = e.target.closest('[data-v]')?.dataset.v;
      if (c) { n = Math.max(0, n + +c); sfx('tap'); buzz(10); upd(); }
      if (v != null) { n = +v; sfx('tap'); upd(); }
      if (e.target.closest('[data-ok]')) { ov.remove(); sfx('done'); onDone(n); }
    };
  }

  /* ---------- gemeinsame Knöpfe ---------- */
  function common(a) {
    if (a === 'pause') setPaused(!paused);
    if (a === 'resume') { setPaused(false); sfx('tap'); }
    if (a === 'abort') confirmAbort();
  }

  function cleanup() {
    clear(); keepAwake.wanted = false; keepAwake(false);
    document.removeEventListener('visibilitychange', onVis);
    root.onclick = null;
  }

  function confirmAbort() {
    const was = paused; setPaused(true, false);
    const d = document.createElement('div');
    d.className = 'sheet-bg';
    d.innerHTML = `<div class="sheet"><p class="coach-line">„${pick(LINES.abort)}"</p>
      <button class="btn primary big" data-x="back">Weitermachen</button>
      <button class="btn danger" data-x="quit">Training abbrechen</button></div>`;
    document.body.appendChild(d);
    d.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (x === 'back' || e.target === d) { d.remove(); setPaused(was); }
      if (x === 'quit') { d.remove(); cleanup(); cb.onAbort(); }
    };
  }

  function finish() {
    cleanup();
    session.endTs = Date.now();
    session.minutes = Math.max(1, Math.round((session.endTs - session.startTs - (session.pausedMs || 0)) / 60000));
    cb.onDone(session);
  }

  // Start (oder Fortsetzen nach dem Verlassen der App)
  if (resumeAt > 0) goTo(resumeAt, 10, null, 'Weiter geht\'s');
  else goTo(0, 10, null);
}

/* ---------- Übungsinfo als Bottom-Sheet ---------- */
export function infoSheet(ex, onClose) {
  const d = document.createElement('div');
  d.className = 'sheet-bg';
  d.innerHTML = `<div class="sheet scroll"><div class="sheet-top"><button class="icon-btn" data-x="1" aria-label="Schließen">✕</button></div>${exerciseDetail(ex)}<button class="btn primary big" data-x="1">Alles klar, weiter</button></div>`;
  document.body.appendChild(d);
  d.onclick = e => {
    if (e.target === d || e.target.closest('[data-x]')) { d.remove(); onClose && onClose(); }
    const v = e.target.closest('[data-view]')?.dataset.view;
    if (v) {
      d.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === v));
      d.querySelector('.view-anim').classList.toggle('hide', v !== 'anim');
      d.querySelector('.view-steps').classList.toggle('hide', v !== 'steps');
    }
  };
}

export function exerciseDetail(ex) {
  const unit = ex.unit === 'sec' ? `${ex.base} Sekunden` : `${ex.base} Wiederholungen`;
  const f = FEEL[ex.id];
  const moving = hasMotion(ex.fig);
  return `<div class="detail">
    <h2>${ex.name}</h2>
    <div class="chips"><span class="chip">🎯 ${ex.muscle}</span><span class="chip">⏱ ${unit}${ex.side ? ' / Seite' : ''}</span></div>
    ${moving ? `<div class="seg two"><button data-view="steps" class="active">Bildfolge</button><button data-view="anim">Animation</button></div>` : ''}
    <div class="view-steps ${moving ? '' : 'hide'}">
      <div class="frames">
        <figure><span class="fnum">1</span>${figureFrame(ex.fig, 'start')}<figcaption>Start</figcaption></figure>
        <figure><span class="fnum">2</span>${figureFrame(ex.fig, 'ziel')}<figcaption>Bewegung</figcaption></figure>
      </div>
      <p class="legend-fig"><i class="lg-front"></i>hell = vordere Seite <i class="lg-back"></i>dunkel = hintere Seite <i class="lg-arrow"></i>Bewegung</p>
    </div>
    <div class="view-anim ${moving ? 'hide' : ''}"><div class="w-fig">${figureSVG(ex.fig, { dur: 4 })}</div></div>
    <h3>So geht's</h3><ol class="steps-num">${ex.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    ${f ? `<div class="card mini feel"><b>🎯 Hier spürst du's</b><p>${f.feel}</p></div>
    <div class="card mini"><b>🤔 Spürst du nichts?</b><ul>${f.tips.map(t => `<li>${t}</li>`).join('')}</ul></div>` : ''}
    <h3>Typische Fehler</h3><ul class="bad">${ex.mistakes.map(s => `<li>${s}</li>`).join('')}</ul>
    <div class="grid2">
      <div class="card mini"><b>⬇️ Leichter</b><p>${ex.easier}</p></div>
      <div class="card mini"><b>⬆️ Schwerer</b><p>${ex.harder}</p></div>
    </div>
    <div class="card mini knee"><b>🦵 Knie</b><p>${ex.knee}</p></div>
  </div>`;
}
