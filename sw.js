/* Daftar service worker: makes the app installable and usable offline.
   The page itself is always fetched fresh when online, so a new index.html on GitHub shows up right away.
   Raise the number in CACHE when a file in SHELL changes. */
const CACHE = 'daftar-shell-v2', LIBS = 'daftar-libs-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  /* other apps on the same address (github.io) share this storage: only remove Daftar's own old copies */
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('daftar-') && k !== CACHE && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  const url = new URL(req.url);
  const isPage = req.mode === 'navigate' || (url.origin === location.origin && /\/(index\.html)?$/.test(url.pathname));
  if (isPage) {
    /* network first, and never the browser's old copy; the saved copy is only for offline. Error pages are not saved. */
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./index.html', copy))); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match('./index.html'))));
    return;
  }
  /* everything else (icons, fonts, timetable reader files): saved copy first, then network */
  e.respondWith((async () => {
    for (const n of [CACHE, LIBS]) { const hit = await (await caches.open(n)).match(req); if (hit) return hit; }
    const res = await fetch(req);
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); e.waitUntil(caches.open(LIBS).then(c => c.put(req, copy))); }
    return res;
  })());
});
