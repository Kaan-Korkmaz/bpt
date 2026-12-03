// BPT service worker â€” aÄŸ Ã¶ncelikli, Ã§evrimdÄ±ÅŸÄ±ysa Ã¶nbellek
const SURUM = 'bpt-v22';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SURUM) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search) return; // ?t= sÃ¼rÃ¼m kontrolÃ¼ Ã¶nbelleÄŸe girmez
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) { const c = await caches.open(SURUM); c.put(e.request, r.clone()); }
      return r;
    } catch {
      return (await caches.match(e.request)) || (await caches.match('./index.html')) || Response.error();
    }
  })());
});
