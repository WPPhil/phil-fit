/* =========================================================
   sw.js – Service Worker: macht die App offline nutzbar.
   Bei jeder Änderung an den Dateien VERSION hochzählen,
   damit iPhones die neue Version laden.
   ========================================================= */
const VERSION = 'phil-fit-v4';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './js/app.js', './js/db.js', './js/audio.js', './js/state.js', './js/plan.js', './js/workout.js',
  './js/figures.js', './js/camera.js', './js/charts.js',
  './js/voice.js', './js/data/voice-lines.js', './js/data/exercises.js', './js/data/extras.js', './js/data/coach.js', './js/data/content.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst Cache, dann Netz (und Cache aktualisieren)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
