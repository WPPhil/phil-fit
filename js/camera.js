/* =========================================================
   camera.js – Kamera mit 10-s-Selbstauslöser und Hilfslinien,
   Bild-Kompression, Zeitraffer-Film
   ========================================================= */
import { sfx, say, buzz } from './audio.js';

const MAX_SIDE = 1280;
const QUALITY = 0.72;

/** Bild (Video, Image oder Canvas) verkleinern und als JPEG-Blob liefern */
export function compress(source, w, h, mirror = false) {
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale); c.height = Math.round(h * scale);
  const g = c.getContext('2d');
  if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
  g.drawImage(source, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(b => res({ blob: b, w: c.width, h: c.height }), 'image/jpeg', QUALITY));
}

export function fileToPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => { const r = await compress(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); resolve(r); };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Öffnet die Kamera als Vollbild.
 * @param {object} o { ghostUrl, ghostOn, onSave(result), onClose() }
 */
export function openCamera(o) {
  const el = document.createElement('div');
  el.className = 'cam';
  el.innerHTML = `
    <video playsinline muted autoplay></video>
    ${o.ghostUrl ? `<img class="ghost ${o.ghostOn ? '' : 'hide'}" src="${o.ghostUrl}" alt="">` : ''}
    <svg class="guides" viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="50" y1="0" x2="50" y2="100"/>
      <line x1="0" y1="8" x2="100" y2="8" class="dash"/>
      <line x1="0" y1="92" x2="100" y2="92" class="dash"/>
      <line x1="0" y1="50" x2="100" y2="50" class="dash"/>
    </svg>
    <div class="cam-hint">Seitlich stellen · Ohr, Schulter, Hüfte, Knöchel auf die Mittellinie · Kopf an obere, Füße an untere Linie</div>
    <div class="cam-count hide"></div>
    <div class="cam-top">
      <button class="icon-btn" data-a="close" aria-label="Schließen">✕</button>
      ${o.ghostUrl ? '<button class="icon-btn" data-a="ghost" aria-label="Vorheriges Foto einblenden">👻</button>' : ''}
      <button class="icon-btn" data-a="flip" aria-label="Kamera wechseln">🔄</button>
    </div>
    <div class="cam-bottom">
      <label class="icon-btn file-btn" aria-label="Foto aus Datei">🖼️<input type="file" accept="image/*" hidden></label>
      <button class="shutter" data-a="shoot" aria-label="Auslösen mit 10 Sekunden Timer"><span>10s</span></button>
      <button class="icon-btn" data-a="instant" aria-label="Sofort auslösen">⚡</button>
    </div>
    <div class="cam-preview hide">
      <img alt="Vorschau">
      <div class="row gap">
        <button class="btn ghost-btn" data-a="retry">Nochmal</button>
        <button class="btn primary" data-a="save">Speichern ✓</button>
      </div>
    </div>`;
  document.body.appendChild(el);

  const video = el.querySelector('video');
  const count = el.querySelector('.cam-count');
  let facing = 'user';
  let stream = null; let timer = null; let result = null;

  async function start() {
    stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 1920 } }, audio: false });
      video.srcObject = stream;
      video.classList.toggle('mirror', facing === 'user');
      el.querySelector('.ghost')?.classList.toggle('mirror', false);
    } catch (e) {
      el.querySelector('.cam-hint').textContent = 'Kamera nicht verfügbar (HTTPS und Erlaubnis nötig). Tippe unten links auf 🖼️, um ein Foto aufzunehmen oder auszuwählen.';
    }
  }
  function stop() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
  function close() { clearInterval(timer); stop(); el.remove(); o.onClose && o.onClose(); }

  async function capture() {
    if (!video.videoWidth) return;
    sfx('shutter'); buzz([40, 30, 40]);
    result = await compress(video, video.videoWidth, video.videoHeight, facing === 'user');
    showPreview();
  }
  function showPreview() {
    const p = el.querySelector('.cam-preview');
    p.querySelector('img').src = URL.createObjectURL(result.blob);
    p.classList.remove('hide');
  }
  function countdown(sec) {
    clearInterval(timer);
    let n = sec; count.textContent = n; count.classList.remove('hide');
    say('Zehn Sekunden. Stell dich auf die Linie.');
    timer = setInterval(() => {
      n--;
      if (n <= 0) { clearInterval(timer); count.classList.add('hide'); capture(); return; }
      count.textContent = n; sfx('tick');
      if (n <= 3) say(String(n));
    }, 1000);
  }

  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'close') close();
    if (a === 'flip') { facing = facing === 'user' ? 'environment' : 'user'; start(); }
    if (a === 'ghost') el.querySelector('.ghost').classList.toggle('hide');
    if (a === 'shoot') countdown(10);
    if (a === 'instant') capture();
    if (a === 'retry') { el.querySelector('.cam-preview').classList.add('hide'); result = null; }
    if (a === 'save' && result) { const r = result; close(); o.onSave(r); }
  });
  el.querySelector('input[type=file]').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    result = await fileToPhoto(f); showPreview();
  });

  start();
  return { close };
}

/* ---------- Zeitraffer ---------- */
export async function timelapse(canvas, photos, fps, onFrame) {
  const g = canvas.getContext('2d');
  const imgs = await Promise.all(photos.map(p => new Promise(res => {
    const i = new Image(); i.onload = () => res({ img: i, date: p.date }); i.onerror = () => res(null); i.src = URL.createObjectURL(p.blob);
  })));
  const frames = imgs.filter(Boolean);
  if (!frames.length) return { stop() {}, frames: 0 };
  canvas.width = 540; canvas.height = 960;
  let i = 0; let stopped = false;
  function draw(f) {
    g.fillStyle = '#000'; g.fillRect(0, 0, canvas.width, canvas.height);
    const s = Math.max(canvas.width / f.img.width, canvas.height / f.img.height);
    const w = f.img.width * s, h = f.img.height * s;
    g.drawImage(f.img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, canvas.height - 70, canvas.width, 70);
    g.fillStyle = '#fff'; g.font = 'bold 34px system-ui'; g.textAlign = 'center';
    const [y, m, d] = f.date.split('-');
    g.fillText(`${d}.${m}.${y}`, canvas.width / 2, canvas.height - 24);
  }
  return new Promise(resolve => {
    const ctrl = { stop() { stopped = true; }, frames: frames.length, done: null };
    resolve(ctrl);
    function loop() {
      if (stopped) return;
      draw(frames[i]); onFrame && onFrame(i, frames.length);
      i++;
      if (i >= frames.length) { ctrl.done && ctrl.done(); if (!ctrl.loop) return; i = 0; }
      setTimeout(loop, 1000 / fps);
    }
    setTimeout(loop, 0); // erst starten, wenn der Aufrufer ctrl.done/loop gesetzt hat
  });
}

/** Nimmt den Zeitraffer als Video auf (falls der Browser es kann) */
export function canRecord() {
  return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
}
export async function recordTimelapse(photos, fps) {
  const canvas = document.createElement('canvas');
  const stream = canvas.captureStream(fps);
  const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : {});
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const ctrl = await timelapse(canvas, photos, fps);
  return new Promise(resolve => {
    rec.onstop = () => resolve(new Blob(chunks, { type: rec.mimeType || 'video/mp4' }));
    rec.start();
    ctrl.done = () => setTimeout(() => rec.stop(), 1000 / fps + 100);
  });
}
