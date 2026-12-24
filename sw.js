// Offline cache. Each build gets its own cache name ({{VERSION}} is filled in by build.py),
// so a new build installs a fresh copy and the page offers to switch to it.
const CACHE = 'vibe-course-{{VERSION}}';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter(k => k.startsWith('vibe-course-') && k !== CACHE);
    // keep cached fonts from the previous copy
    for (const k of old) {
      const prev = await caches.open(k), next = await caches.open(CACHE);
      for (const r of await prev.keys()) if (!new URL(r.url).pathname.match(/\/(index\.html)?$|\.(webmanifest|png)$/)) {
        const res = await prev.match(r); if (res) await next.put(r, res);
      }
      await caches.delete(k);
    }
    await self.clients.claim();
    if (old.length) for (const c of await self.clients.matchAll({type: 'window'})) c.postMessage({type: 'updated'});
  })());
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const same = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: same});
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
    return r;
  }));
});
