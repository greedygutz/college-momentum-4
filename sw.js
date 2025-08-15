const CACHE = 'cm-v2';
const ASSETS = ['/', '/index.html', '/manifest.webmanifest', '/pwa-192.png', '/pwa-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.headers.get('accept')?.includes('text/html')) {
    e.respondWith(fetch(request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(request, copy)); return r; }).catch(() => caches.match(request).then(r => r || caches.match('/'))));
    return;
  }
  e.respondWith(caches.match(request).then(cached => cached || fetch(request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(request, copy)); return r; })));
});