/*
 * CarmenHub - Service worker (Ã§evrimdÄ±ÅŸÄ± Ã§alÄ±ÅŸma)
 * Uygulama dosyalarÄ± kurulumda Ã¶nbelleÄŸe alÄ±nÄ±r; Ã¶nbellekten gelir, arka planda gÃ¼ncellenir.
 * stories.json Ã¶nce aÄŸdan gelir (yeni hikÃ¢yeler hemen gÃ¶rÃ¼nsÃ¼n), aÄŸ yoksa Ã¶nbellekten.
 * Yeni sÃ¼rÃ¼m yayÄ±nlarken VERSION'Ä± artÄ±r, eski Ã¶nbellek silinir.
 */
const VERSION = 'carmenhub-v114';
const CORE = [
  './', './index.html', './manifest.json', './css/style.css', './js/app.js', './stories/carmenhub-hepsi.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
const IMG_CACHE = 'carmenhub-img';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;

  if (url.pathname.endsWith('/stories/carmenhub-hepsi.json')) {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  if (req.destination === 'image') {
    e.respondWith(
      caches.open(IMG_CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) c.put(req, res.clone());
        return res;
      })))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit || caches.match('./index.html'));
      return hit || net;
    })
  );
});
