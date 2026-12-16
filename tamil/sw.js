// Tamil service worker: the app shell works offline; updates arrive on the next open (network first).
// The voice engine's model files are cached separately by the engine itself.
const CACHE = 'tamil-shell-v4'; // v4: Hemi's voice only
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png',
  './js/app.js', './js/core.js', './js/vault.js', './js/ear.js', './js/mouth.js', './js/brain.js', './js/voiceprint.js', './js/voiceprint-worker.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match(e.request)));
});
