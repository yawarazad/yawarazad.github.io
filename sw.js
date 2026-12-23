/* Replaces the old blog's service worker, which kept serving cached pages
   (including /yavr/). It clears those caches and removes itself. */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('chirpy-')).map((k) => caches.delete(k)));
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await self.registration.unregister();
    /* Reload only an open copy of the old homepage, so it redirects. */
    await Promise.all(pages
      .filter((c) => ['/', '/index.html'].includes(new URL(c.url).pathname))
      .map((c) => c.navigate(c.url).catch(() => {})));
  })());
});
