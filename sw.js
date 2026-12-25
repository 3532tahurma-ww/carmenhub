/*
 * CarmenHub - Service worker (çevrimdışı çalışma)
 * Uygulama dosyaları kurulumda önbelleğe alınır; önbellekten gelir, arka planda güncellenir.
 * data/index.json önce ağdan gelir (yeni hikâyeler hemen görünsün), ağ yoksa önbellekten.
 * data/text/<kategori>.json?v=<özet> içeriğe göre adlanır: bir kez iner, değişmedikçe önbellekten gelir.
 * Yeni sürüm yayınlarken VERSION'ı artır, eski önbellek silinir.
 */
const VERSION = 'carmenhub-v205';
const CORE = [
  './', './index.html', './manifest.json', './css/style.css', './data/index.json', './snd/index.json', './snd/fx.json',
  './js/core.js', './js/data.js', './js/home.js', './js/reader.js', './js/people.js', './js/scenes.js', './js/channel.js', './js/voice.js', './js/sounds.js', './js/mixer.js', './js/scenefx.js', './js/explore.js', './js/watch.js', './js/idea.js', './js/yol.js', './js/rec.js', './js/library.js', './js/main.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];
const IMG_CACHE = 'carmenhub-img';
const TEXT_CACHE = 'carmenhub-text';

// bütün metinler çevrimdışı da açılsın: yalnızca değişen dosyalar iner, eskileri silinir
async function cacheTexts() {
  const core = await caches.open(VERSION), c = await caches.open(TEXT_CACHE);
  const { files } = await (await core.match('./data/index.json')).json();
  const urls = Object.entries(files).map(([k, v]) => new URL(`./data/text/${k}.json?v=${v}`, location.href).href);
  for (const u of urls) if (!await c.match(u)) await c.add(u);
  for (const r of await c.keys()) if (!urls.includes(r.url)) await c.delete(r);
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => cacheTexts().catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => ![VERSION, IMG_CACHE, TEXT_CACHE].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;

  if (url.pathname.endsWith('/data/index.json')) {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  const keep = url.pathname.includes('/data/text/') ? TEXT_CACHE : req.destination === 'image' || url.pathname.endsWith('.mp3') ? IMG_CACHE : '';
  if (keep) {
    e.respondWith(
      caches.open(keep).then(c => caches.match(req).then(hit => hit || fetch(req).then(res => {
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
