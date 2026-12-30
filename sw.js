/* Lets Life dashboard open without internet. It never touches your saved entries. */
const CACHE = 'life-dashboard-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  /* Other apps on the same GitHub address have their own caches, so only old ones of this app go. */
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('life-dashboard-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const keep = async (r) => { if (r && (r.ok || r.type === 'opaque')) { const c = await caches.open(CACHE); await c.put(e.request, r.clone()); } return r; };
  if (FONTS.includes(u.origin)) {
    e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then(keep)));
  } else if (u.origin === location.origin) {
    /* Newest version first, saved copy when offline. */
    e.respondWith(fetch(e.request).then(keep).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
  }
});
