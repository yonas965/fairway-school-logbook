/* Fairway School Logbook - Service Worker
   ስሪት ሲቀይሩ VERSION ን ከ index.html ውስጥ ካለው APP_VERSION ጋር እኩል ያድርጉ። */
const VERSION = 'v55';
const CACHE = 'fws-logbook-' + VERSION;
// የ Firebase ፋይሎች ለየብቻ ይቀመጣሉ፤ የአፑ ስሪት ሲቀየር አይጠፉም
const SDK_BASE = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const SDK_CACHE = 'fws-sdk-10.12.2';
const SDK_FILES = ['app-compat.js', 'auth-compat.js', 'firestore-compat.js'].map(function (f) { return SDK_BASE + f; });
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './logo.png',
  './sync.js',
  './ui.js',
  './extras.js',
  './fx.js',
  './fx2.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(FILES.map(function (u) { return new Request(u, { cache: 'reload' }); })); })
      .then(function () {
        // ባይሳካም መጫኑ አይቆምም
        return caches.open(SDK_CACHE).then(function (c) {
          return Promise.all(SDK_FILES.map(function (u) {
            return c.match(u).then(function (hit) { return hit || c.add(u); }).catch(function () {});
          }));
        });
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== SDK_CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (event) {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Firebase: ከcache ወዲያውኑ (ስሪቱ በአድራሻው ውስጥ ስላለ አይቀየርም)
  if (SDK_FILES.indexOf(req.url) !== -1) {
    event.respondWith(
      caches.open(SDK_CACHE).then(function (c) {
        return c.match(req.url).then(function (hit) {
          return hit || fetch(req.url, { mode: 'cors' }).then(function (res) {
            if (res.ok) c.put(req.url, res.clone());
            return res;
          });
        });
      })
    );
    return;
  }
  // የራሳችን ጎራ ብቻ ይቀመጣል፤ የውጭ ጥያቄዎች አይነኩም
  if (url.origin !== self.location.origin) return;

  // Cache first (ወዲያውኑ ይከፍታል) + ከጀርባ ያዘምናል (stale-while-revalidate)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      const network = fetch(req, { cache: 'no-cache' })
        .then(function (res) {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () { return null; });

      if (hit) {
        // ከcache ወዲያውኑ ይመለሳል፤ ኔትወርኩ ከጀርባ ቅጂውን ያድሳል
        event.waitUntil(network);
        return hit;
      }
      return network.then(function (res) {
        if (res) return res;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
