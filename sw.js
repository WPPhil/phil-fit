/* =========================================================
   sw.js – Service Worker: macht die App offline nutzbar.
   Bei jeder Änderung an den Dateien VERSION hochzählen,
   damit iPhones die neue Version laden.
   ========================================================= */
const VERSION = 'phil-fit-v5';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './js/app.js', './js/db.js', './js/audio.js', './js/state.js', './js/plan.js', './js/workout.js',
  './js/figures.js', './js/camera.js', './js/charts.js',
  './js/voice.js', './js/data/voice-lines.js', './js/data/exercises.js', './js/data/extras.js', './js/data/coach.js', './js/data/content.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

// Beim Installieren alle Dateien frisch vom Server holen (am Browser-Zwischenspeicher vorbei)
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (r.ok) return c.put(f, r); }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst Netz (immer aktuell), offline aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
