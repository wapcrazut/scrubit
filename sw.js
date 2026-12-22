// Service worker: lets Scrubit open and work offline.
// Network first, so a deploy shows up on the next visit; the saved copy is only used offline.
// Bump CACHE when FILES changes, so installs fetch the new set and old caches are deleted.
"use strict";

const CACHE = 'scrubit-v2';
const FILES = [
  './',
  'index.html',
  'styles.css',
  'script.js',
  'pwa.js',
  'christmas.js',
  'manifest.webmanifest',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'third-party/jszip.min.js',
  'third-party/fonts/ibm-plex-mono-400-latin.woff2',
  'third-party/fonts/ibm-plex-mono-400-latin-ext.woff2',
  'third-party/fonts/ibm-plex-mono-500-latin.woff2',
  'third-party/fonts/ibm-plex-mono-500-latin-ext.woff2',
  'third-party/fonts/ibm-plex-mono-600-latin.woff2',
  'third-party/fonts/ibm-plex-mono-600-latin-ext.woff2',
  'third-party/fonts/ibm-plex-sans-latin.woff2',
  'third-party/fonts/ibm-plex-sans-latin-ext.woff2'
];

self.addEventListener('install', (e) => {
  // 'reload' skips the browser's HTTP cache, so the saved copies match the live site.
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const fresh = await fetch(req);
      if (fresh.ok && fresh.type === 'basic') {
        const copy = fresh.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)));
      }
      return fresh;
    } catch (err) {
      const saved = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
      return saved || Response.error();
    }
  })());
});
