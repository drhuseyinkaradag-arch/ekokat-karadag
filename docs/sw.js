/* EkoKat — servis çalışanı: siteyi önbelleğe alır, internetsiz açılmasını sağlar.
   Sürüm her derlemede içerikten üretilir; yeni sürüm kurulunca eski önbellek silinir. */
const CACHE = 'ekokat-090d9cd0eee4';
const PRECACHE = [
 "./",
 "aort/",
 "basinc/",
 "biventrikuler/",
 "darlik/",
 "en/",
 "en/about/",
 "en/aorta/",
 "en/basics/",
 "en/biventricular/",
 "en/cath/",
 "en/congenital/",
 "en/function/",
 "en/intervention/",
 "en/pressure/",
 "en/rastelli-nikaidoh/",
 "en/references/",
 "en/regurgitation/",
 "en/stenosis/",
 "en/volume-flow/",
 "en/z-scores/",
 "fonksiyon/",
 "girisim/",
 "hacim/",
 "hakkinda/",
 "kateter/",
 "kaynaklar/",
 "konjenital/",
 "rastelli-nikaidoh/",
 "temel/",
 "yetersizlik/",
 "z-skor/",
 "404.html",
 "manifest.webmanifest",
 "manifest-en.webmanifest",
 "assets/app.css",
 "assets/app.js",
 "assets/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2",
 "assets/fonts/atkinson-hyperlegible-next-latin-700-normal.woff2",
 "assets/fonts/atkinson-hyperlegible-next-latin-800-normal.woff2",
 "assets/fonts/atkinson-hyperlegible-next-latin-ext-400-normal.woff2",
 "assets/fonts/atkinson-hyperlegible-next-latin-ext-700-normal.woff2",
 "assets/fonts/atkinson-hyperlegible-next-latin-ext-800-normal.woff2",
 "assets/icons/favicon.svg",
 "assets/icons/favicon-32.png",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/icon-192.png",
 "assets/icons/icon-512.png",
 "assets/icons/icon-maskable-512.png"
];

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

/* Ağ önce: internet varken her zaman güncel sürüm gelir ve önbellek tazelenir;
   internet yoksa önbellekteki kopya açılır. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.open(CACHE).then(cache =>
      cache.match(req, { ignoreSearch: true }).then(hit => {
        if (hit) return hit;
        if (req.mode === 'navigate') return cache.match('404.html').then(r => r || cache.match('./'));
        return Response.error();
      })
    ))
  );
});
