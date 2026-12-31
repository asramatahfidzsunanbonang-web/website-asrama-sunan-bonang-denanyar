// Service Worker PWA - Panel Ustadz Asrama Tahfidz Sunan Bonang
const CACHE_NAME = 'panel-ustadz-sb-v1';
const APP_SHELL = [
  '/panel-ustadz',
  '/panel-ustadz.html',
  '/styles.css',
  '/theme-ivory.css',
  '/sample-data.js',
  '/firebase-sync.js',
  '/ustadz.js',
  '/manifest-ustadz.json',
  '/icon-ustadz-192.png',
  '/icon-ustadz-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Jangan cache request API Google/Firebase — selalu ambil live
  if (url.origin !== self.location.origin) return;

  // Network-first agar update terbaru selalu langsung tampil; fallback cache saat sinyal lemah
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/panel-ustadz')))
  );
});
