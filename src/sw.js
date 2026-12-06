/* EkoKat Karadağ — servis çalışanı: siteyi önbelleğe alır, internetsiz açılmasını sağlar.
   Sürüm her derlemede içerikten üretilir; yeni sürüm kurulunca eski önbellek silinir. */
const CACHE = 'ekokat-__VER__';
const PRECACHE = __LIST__;

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('ekokat-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => {
          if (res.ok && res.type === 'basic') cache.put(req, res.clone());
          return res;
        }).catch(() => {
          if (req.mode === 'navigate') return cache.match('404.html').then(r => r || cache.match('./'));
          return Response.error();
        });
      })
    )
  );
});
