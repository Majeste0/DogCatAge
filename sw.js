/* Service worker Âge Réel — cache statique, fonctionne hors-ligne. */
const CACHE = 'age-reel-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/age-chien-en-age-humain/',
  '/age-chat-en-age-humain/',
  '/assets/css/style.css',
  '/assets/js/app.js',
  '/assets/js/lib/dogAge.js',
  '/assets/js/lib/catAge.js',
  '/assets/js/lib/lifeStage.js',
  '/assets/js/lib/shareImage.js',
  '/assets/fonts/fredoka-latin.woff2',
  '/assets/fonts/nunito-latin.woff2',
  '/assets/icons/favicon.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/manifest.webmanifest',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Réseau d'abord pour les pages (contenu frais), cache d'abord pour les assets. */
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('/')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(
      (cached) => cached || fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
    )
  );
});
