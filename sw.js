/* Erst das Netz, damit Änderungen sofort ankommen. Ohne Netz aus dem Speicher. */
const NAME = 'laternenlernen-v7';
const DATEIEN = ['./', 'fonts.css?v=7', 'styles.css?v=7', 'js/icons.js?v=7', 'js/inhalt.js?v=7', 'js/bilder.js?v=7', 'js/app.js?v=7', 'icon.svg', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('laternenlernen-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(a => {
      if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(r, k))); }
      return a;
    }).catch(() => caches.match(r).then(a => a || (r.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
