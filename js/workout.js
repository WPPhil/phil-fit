/* =========================================================
   workout.js – Geführtes Training
   Ein Schritt pro Bildschirm: Übung → Pause → Übung …
   Countdown, Takt-Zähler, Sprachansage, Fortschrittsbalken,
   Boss-Kampf und Einstufungstest
   ========================================================= */
import { EX } from './data/exercises.js';
import { figureSVG } from './figures.js';
import { sfx, say, buzz, keepAwake } from './audio.js';
import { LINES, pick } from './data/coach.js';

const SECTION = { mob: 'Mobility', warm: 'Aufwärmen', main: 'Hauptteil', stretch: 'Dehnen', boss: 'Boss-Kampf', test: 'Einstufungstest' };
const REP_PACE = 3; // Sekunden pro Wiederholung als Taktgeber

/**
 * Startet den Trainings-Player.
 * @param {HTMLElement} root
 * @param {object} session  aus plan.buildSession
 * @param {object} cb       { onDone(session), onAbort() }
 */
export function runWorkout(root, session, cb) {
  // Ablauf (Queue) aufbauen
  const q = [];
  const firstStretch = session.items.findIndex(i => i.section === 'stretch');
  session.items.forEach((it, idx) => {
    if (session.boss && idx === firstStretch) q.push({ kind: 'boss' });
    for (let s = 1; s <= it.sets; s++) q.push({ kind: it.section === 'test' ? 'test' : 'work', it, set: s });
  });
  if (session.boss && firstStretch < 0) q.push({ kind: 'boss' });

  let pos = -1; let tick = null; let paused = false; let pausedAt = 0;
  session.startTs = session.startTs || Date.now();
  keepAwake.wanted = true; keepAwake(true);

  const pct = () => Math.round((Math.max(0, pos) / q.length) * 100);

  function header(label, setInfo = '') {
    return `<div class="w-top">
      <button class="icon-btn" data-a="abort" aria-label="Abbrechen">✕</button>
      <div class="w-label">${label}${setInfo ? ` · ${setInfo}` : ''}</div>
      <button class="icon-btn" data-a="pause" aria-label="Pause">${paused ? '▶️' : '⏸'}</button>
    </div>
    <div class="pbar"><i style="width:${pct()}%"></i></div>
    <div class="w-left">${q.length - pos} Schritte übrig</div>`;
  }

  function clear() { clearInterval(tick); tick = null; }

  /* Zeit-Helfer: läuft über Zeitstempel, damit nichts verloren geht */
  function timer(seconds, onTick, onEnd) {
    clear();
    let end = Date.now() + seconds * 1000; let last = -1;
    tick = setInterval(() => {
      if (paused) { end += 250; return; }
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (left !== last) { last = left; onTick(left); }
      if (left <= 0) { clear(); onEnd(); }
    }, 250);
    return { add(s) { end += s * 1000; } };
  }

  function next() {
    clear(); pos++;
    if (pos >= q.length) return finish();
    const step = q[pos];
    if (step.kind === 'work') return work(step);
    if (step.kind === 'boss') return boss();
    if (step.kind === 'test') return test(step);
  }

  /* ---------- Pause zwischen Schritten mit Vorschau ---------- */
  function rest(prevStep, secs) {
    const nxt = q[pos + 1];
    if (!nxt) return next();
    const nEx = nxt.kind === 'work' ? EX[nxt.it.id] : null;
    const adjust = prevStep && prevStep.kind === 'work' && prevStep.it.unit === 'reps';
    const it = prevStep && prevStep.it;
    root.innerHTML = `${header('Pause')}
      <div class="w-body">
        <div class="big-count" id="rc">${secs}</div>
        ${adjust ? `<div class="adjust"><span>Geschafft</span>
          <button class="round" data-a="minus">−</button><b id="adj">${it.done[it.done.length - 1]}</b><button class="round" data-a="plus">+</button></div>` : ''}
        <div class="next-up">
          <small>Als Nächstes</small>
          ${nEx ? `<div class="mini-fig">${figureSVG(nEx.fig)}</div><b>${nEx.name}</b>` : `<b>${nxt.kind === 'boss' ? '👹 Boss-Kampf!' : 'Test'}</b>`}
        </div>
      </div>
      <div class="w-actions">
        <button class="btn ghost-btn" data-a="more">+15 s</button>
        <button class="btn primary big" data-a="skip">Weiter ▶</button>
      </div>`;
    if (nEx) say(`Pause. Als Nächstes: ${nEx.name}.`);
    const t = timer(secs, left => {
      const el = root.querySelector('#rc'); if (el) el.textContent = left;
      if (left <= 3 && left > 0) sfx('tick');
    }, () => { sfx('go'); next(); });
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'skip') { sfx('tap'); next(); }
      if (a === 'more') t.add(15);
      if (a === 'minus' || a === 'plus') {
        const d = it.done; d[d.length - 1] = Math.max(0, d[d.length - 1] + (a === 'plus' ? 1 : -1));
        root.querySelector('#adj').textContent = d[d.length - 1]; sfx('tap');
      }
      common(a);
    };
  }

  /* ---------- Übung ---------- */
  function work(step) {
    const it = step.it; const ex = EX[it.id];
    const secs = it.unit === 'sec' ? it.target * (it.side ? 2 : 1) : 0;
    const setInfo = it.sets > 1 ? `Satz ${step.set}/${it.sets}` : '';
    root.innerHTML = `${header(SECTION[it.section], setInfo)}
      <div class="w-body">
        <div class="w-fig">${figureSVG(ex.fig)}</div>
        <h2 class="w-name">${ex.name}</h2>
        ${it.swapped ? '<div class="chip warn">sanfte Variante</div>' : ''}
        ${it.unit === 'sec'
          ? `<div class="ring" style="--p:0"><span id="wc">${secs}</span><small>Sek.${it.side ? ' (beide Seiten)' : ''}</small></div>`
          : `<div class="reps"><span id="wc">0</span><small>/ ${it.target} Wdh.${it.side ? ' je Seite' : ''}</small></div>`}
        <button class="link" data-a="info">So geht's ⓘ</button>
      </div>
      <div class="w-actions">
        <button class="btn primary big" data-a="done">Fertig ✓</button>
      </div>`;
    const pre = it.unit === 'sec' ? `${it.target} Sekunden${it.side ? ' pro Seite' : ''}` : `${it.target} Wiederholungen${it.side ? ' pro Seite' : ''}`;
    say(`${ex.name}. ${pre}. Los!`); sfx('go'); buzz(60);

    let finished = false;
    const end = () => {
      if (finished) return; finished = true; clear();
      it.done.push(it.unit === 'sec' ? it.target : it.target);
      sfx('done'); buzz([30, 40, 30]);
      const isLast = pos === q.length - 1;
      if (isLast) return next();
      const nxt = q[pos + 1];
      const r = it.section === 'main' || nxt.kind === 'boss' ? session.rest : 8;
      rest(step, r);
    };

    if (it.unit === 'sec') {
      timer(secs, left => {
        const el = root.querySelector('#wc'); if (!el) return;
        el.textContent = left;
        root.querySelector('.ring').style.setProperty('--p', (1 - left / secs) * 100);
        if (it.side && left === Math.floor(secs / 2)) { say('Seite wechseln'); buzz(80); }
        else if (!it.side && left === Math.floor(secs / 2) && secs >= 20) say('Halbzeit');
        if (left <= 3 && left > 0) sfx('tick');
      }, end);
    } else {
      const total = it.target * (it.side ? 2 : 1) * REP_PACE;
      let count = 0;
      timer(total, left => {
        const elapsed = total - left;
        const c = Math.min(it.target, Math.floor(elapsed / (REP_PACE * (it.side ? 2 : 1))));
        if (c !== count) { count = c; sfx('rep'); const el = root.querySelector('#wc'); if (el) el.textContent = count; }
        if (it.side && left === Math.floor(total / 2)) say('Seite wechseln');
      }, () => { say('Geschafft'); setTimeout(end, 600); });
    }
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'done') end();
      if (a === 'info') infoSheet(ex);
      common(a);
    };
  }

  /* ---------- Boss-Kampf ---------- */
  function boss() {
    const b = session.boss; const ex = EX[b.exId];
    let hp = b.target; let value = 0; let done = false;
    const unitLabel = b.mode === 'hold' ? 'Sekunden halten' : 'Wiederholungen in 60 s';
    root.innerHTML = `${header('Boss-Kampf')}
      <div class="w-body boss">
        <div class="boss-face">👹</div>
        <h2>${b.name}</h2>
        <p class="muted">${ex.name}: ${b.target} ${unitLabel}</p>
        <div class="hp"><i id="hp" style="width:100%"></i><span id="hpt">${hp} HP</span></div>
        <div class="big-count" id="bc">${b.mode === 'hold' ? 0 : 60}</div>
        <div class="mini-fig">${figureSVG(ex.fig)}</div>
      </div>
      <div class="w-actions">
        ${b.mode === 'hold' ? '<button class="btn primary big" data-a="bstart">Start</button>' : '<button class="btn primary big" data-a="bstart">Start (60 s)</button>'}
      </div>`;
    say(pick(LINES.boss));
    const setHp = () => {
      hp = Math.max(0, b.target - value);
      root.querySelector('#hp').style.width = `${(hp / b.target) * 100}%`;
      root.querySelector('#hpt').textContent = `${hp} HP`;
      if (hp === 0 && !done) win();
    };
    const win = () => {
      done = true; clear(); b.result = value; b.won = true;
      sfx('win'); buzz([80, 50, 80, 50, 200]); say('Boss besiegt!');
      root.querySelector('.boss-face').textContent = '💥';
      root.querySelector('.w-actions').innerHTML = '<button class="btn primary big" data-a="bnext">Weiter ▶</button>';
    };
    const lose = () => {
      done = true; clear(); b.result = value; b.won = false; sfx('bad');
      say('Knapp. Nächsten Freitag kriegst du ihn.');
      root.querySelector('.boss-face').textContent = '😤';
      root.querySelector('.w-actions').innerHTML = '<button class="btn primary big" data-a="bnext">Weiter ▶</button>';
    };
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      if (a === 'bstart') {
        sfx('go');
        if (b.mode === 'hold') {
          const st = Date.now();
          root.querySelector('.w-actions').innerHTML = '<button class="btn danger big" data-a="bstop">Kann nicht mehr</button>';
          clear(); tick = setInterval(() => {
            if (paused) return;
            value = Math.floor((Date.now() - st) / 1000);
            root.querySelector('#bc').textContent = value; setHp();
          }, 250);
        } else {
          root.querySelector('.w-actions').innerHTML = '<button class="btn primary huge" data-a="brep">+1 Wiederholung</button>';
          timer(60, left => { root.querySelector('#bc').textContent = left; if (left <= 3 && left > 0) sfx('tick'); }, () => { if (!done) lose(); });
        }
      }
      if (a === 'brep' && !done) { value++; sfx('rep'); buzz(15); setHp(); }
      if (a === 'bstop' && !done) lose();
      if (a === 'bnext') next();
      common(a);
    };
  }

  /* ---------- Einstufungstest ---------- */
  session.test = session.test || {};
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
        if (v) { session.test.pushVariant = v; tapCounter(EX[v], 'Test 1/3', null, n => { session.test.push = n; step.it.done.push(n); next(); }); }
        common(e.target.closest('[data-a]')?.dataset.a);
      };
    }
    if (id === 'test_squat') {
      tapCounter(EX.kniebeuge, 'Test 2/3: Kniebeuge', 60, n => {
        session.test.squat = n; step.it.done.push(n);
        root.innerHTML = `${header('Test 2/3')}<div class="w-body"><h2>Hat das Knie dabei wehgetan?</h2></div>
          <div class="w-actions col"><button class="btn big" data-v="1">Ja</button><button class="btn primary big" data-v="0">Nein</button></div>`;
        root.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v != null) { session.test.squatPain = v === '1'; next(); } common(e.target.closest('[data-a]')?.dataset.a); };
      }, 'Nur so tief, wie es schmerzfrei geht. Stuhl hinter dir.');
    }
    if (id === 'test_plank') {
      const ex = EX.plank;
      root.innerHTML = `${header('Test 3/3: Unterarmstütz')}
        <div class="w-body"><div class="w-fig">${figureSVG(ex.fig)}</div><h2>So lange wie sauber möglich</h2>
        <p class="muted">Hüfte nicht durchhängen lassen. Klappt es nicht auf den Füßen, nimm die Knie und tippe früh auf Stopp.</p>
        <div class="big-count" id="pc">0</div></div>
        <div class="w-actions"><button class="btn primary big" data-a="pstart">Start</button></div>`;
      let st = 0;
      root.onclick = e => {
        const a = e.target.closest('[data-a]')?.dataset.a;
        if (a === 'pstart') {
          sfx('go'); say('Los. Halten!'); st = Date.now();
          root.querySelector('.w-actions').innerHTML = '<button class="btn danger big" data-a="pstop">Stopp</button>';
          clear(); tick = setInterval(() => { const el = root.querySelector('#pc'); if (el) el.textContent = Math.floor((Date.now() - st) / 1000); }, 250);
        }
        if (a === 'pstop') { clear(); const s = Math.floor((Date.now() - st) / 1000); session.test.plank = s; step.it.done.push(s); sfx('done'); next(); }
        common(a);
      };
    }
  }

  /** Zähler zum Antippen pro Wiederholung, optional mit Zeitlimit */
  function tapCounter(ex, label, limit, onEnd, hint = 'Tippe nach jeder Wiederholung auf den großen Knopf.') {
    let n = 0; let running = false;
    root.innerHTML = `${header(label)}
      <div class="w-body"><div class="w-fig">${figureSVG(ex.fig)}</div><h2>${ex.name}</h2>
      <p class="muted">${hint}</p>
      ${limit ? `<div class="muted" id="tl">${limit} s</div>` : ''}
      <div class="big-count" id="tc">0</div></div>
      <div class="w-actions col">
        <button class="btn primary huge" data-a="tap">${limit ? 'Start' : '+1'}</button>
        <button class="btn ghost-btn" data-a="tend">Fertig</button>
      </div>`;
    const stop = () => { clear(); sfx('done'); onEnd(n); };
    root.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'tap') {
        if (limit && !running) {
          running = true; sfx('go'); say('Los!');
          e.target.closest('button').textContent = '+1';
          timer(limit, left => { const el = root.querySelector('#tl'); if (el) el.textContent = `${left} s`; if (left <= 3 && left > 0) sfx('tick'); }, stop);
          return;
        }
        n++; root.querySelector('#tc').textContent = n; sfx('rep'); buzz(15);
      }
      if (a === 'tend') stop();
      common(a);
    };
  }

  /* ---------- gemeinsame Knöpfe ---------- */
  function common(a) {
    if (a === 'pause') {
      paused = !paused;
      if (paused) { pausedAt = Date.now(); speechSynthesis?.cancel?.(); }
      const b = root.querySelector('[data-a="pause"]'); if (b) b.textContent = paused ? '▶️' : '⏸';
      root.classList.toggle('is-paused', paused);
    }
    if (a === 'abort') confirmAbort();
  }

  function confirmAbort() {
    const was = paused; paused = true;
    const d = document.createElement('div');
    d.className = 'sheet-bg';
    d.innerHTML = `<div class="sheet"><p class="coach-line">„${pick(LINES.abort)}"</p>
      <button class="btn primary big" data-x="back">Weitermachen</button>
      <button class="btn danger" data-x="quit">Training abbrechen</button></div>`;
    document.body.appendChild(d);
    d.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (x === 'back' || e.target === d) { d.remove(); paused = was; }
      if (x === 'quit') { d.remove(); clear(); keepAwake.wanted = false; keepAwake(false); root.onclick = null; cb.onAbort(); }
    };
  }

  function finish() {
    clear(); keepAwake.wanted = false; keepAwake(false);
    session.endTs = Date.now();
    session.minutes = Math.max(1, Math.round((session.endTs - session.startTs) / 60000));
    root.onclick = null;
    cb.onDone(session);
  }

  // Start: kurzer „Bereit?"-Countdown
  root.innerHTML = `${header('Gleich geht\'s los')}
    <div class="w-body"><div class="big-count" id="go">5</div><h2>${session.icon} ${session.title}</h2>
    <p class="muted">Matte, Stuhl und Handtuch bereit?</p></div>
    <div class="w-actions"><button class="btn primary big" data-a="go">Sofort starten</button></div>`;
  say('Mach dich bereit.');
  timer(5, l => { const el = root.querySelector('#go'); if (el) el.textContent = l; if (l > 0) sfx('tick'); }, next);
  root.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'go') next(); common(a); };
}

/* ---------- Übungsinfo als Bottom-Sheet ---------- */
export function infoSheet(ex) {
  const d = document.createElement('div');
  d.className = 'sheet-bg';
  d.innerHTML = `<div class="sheet scroll">${exerciseDetail(ex)}<button class="btn primary big" data-x="1">Alles klar</button></div>`;
  document.body.appendChild(d);
  d.onclick = e => { if (e.target === d || e.target.closest('[data-x]')) d.remove(); };
}

export function exerciseDetail(ex) {
  const unit = ex.unit === 'sec' ? `${ex.base} Sekunden` : `${ex.base} Wiederholungen`;
  return `<div class="detail">
    <div class="w-fig">${figureSVG(ex.fig)}</div>
    <h2>${ex.name}</h2>
    <div class="chips"><span class="chip">🎯 ${ex.muscle}</span><span class="chip">⏱ ${unit}${ex.side ? ' / Seite' : ''}</span></div>
    <h3>So geht's</h3><ol>${ex.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    <h3>Typische Fehler</h3><ul class="bad">${ex.mistakes.map(s => `<li>${s}</li>`).join('')}</ul>
    <div class="grid2">
      <div class="card mini"><b>⬇️ Leichter</b><p>${ex.easier}</p></div>
      <div class="card mini"><b>⬆️ Schwerer</b><p>${ex.harder}</p></div>
    </div>
    <div class="card mini knee"><b>🦵 Knie</b><p>${ex.knee}</p></div>
  </div>`;
}
