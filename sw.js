// רשת קודם, עותק שמור כשאין רשת. כך עדכון שעלה ל-GitHub מופיע מיד.
// המטמון משותף לכל האתרים תחת אותה כתובת, לכן מוחקים רק מטמונים של הפורטל.
const PREFIX = 'portal-';
const CACHE = PREFIX + 'v1';
const SHELL = ['./', 'css/portal.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'fonts/fredoka-hebrew-wght-normal.woff2', 'fonts/fredoka-latin-wght-normal.woff2', 'fonts/assistant-hebrew-wght-normal.woff2', 'fonts/assistant-latin-wght-normal.woff2'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
