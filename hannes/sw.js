// Service Worker für die Hannes-App
const CACHE = 'hannes-v1';
const FILES = ['/hannes/', '/hannes/index.html', '/hannes/manifest.webmanifest', '/hannes/icon-192.png', '/hannes/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Erst Netz, bei Offline den Speicher
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// Push-Nachricht von n8n anzeigen (ab Etappe 2)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Hannes', {
    body: d.body || '',
    icon: '/hannes/icon-192.png',
    badge: '/hannes/icon-192.png',
    data: { url: d.url || '/hannes/' }
  }));
});

// Tippen auf die Nachricht öffnet die App
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/hannes/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.includes('/hannes/')) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
