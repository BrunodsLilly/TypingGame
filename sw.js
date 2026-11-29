/* Offline support for Lua's Learning Adventure.
 *
 * - App files (APP_FILES) are saved on install so the game runs with no
 *   network, e.g. in airplane mode. While online, the network copy is
 *   preferred (with a short timeout) so edits show up without bumping a
 *   version; offline, the saved copy is used.
 * - Wikipedia photos used by the Korean/Portuguese games are saved the first
 *   time they load. A photo's lookup result is stored only AFTER its image
 *   is stored, so offline the game never gets a photo URL it cannot show
 *   (it falls back to the emoji instead of a broken image).
 *
 * When adding a new JS/CSS/image file to the game, add it to APP_FILES.
 */

const APP_CACHE = 'lua-app-v1';
const PHOTO_CACHE = 'lua-photos-v1';
const NETWORK_TIMEOUT_MS = 3000;

const APP_FILES = [
  './',
  'index.html',
  'manifest.json',
  'css/styles.css',
  'js/audio.js',
  'js/celebration.js',
  'js/touch-keyboard.js',
  'js/i18n.js',
  'js/game-engine.js',
  'js/game-rounds.js',
  'js/progress.js',
  'img/korean/daddy.jpg',
  'img/korean/hungry.jpg',
  'img/korean/hurts.jpg',
  'img/korean/mommy.jpg',
  'img/korean/play.jpg',
  'img/icons/apple-touch-icon.png',
  'img/icons/icon-192.png',
  'img/icons/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(APP_FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  const keep = [APP_CACHE, PHOTO_CACHE];
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !keep.includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(appFile(req));
  } else if (url.hostname === 'en.wikipedia.org' && url.pathname.startsWith('/api/rest_v1/page/summary/')) {
    event.respondWith(photoLookup(event));
  } else if (url.hostname === 'upload.wikimedia.org') {
    event.respondWith(photoImage(req));
  }
});

/** Network first (with timeout) so updates arrive; saved copy when offline. */
async function appFile(req) {
  const cache = await caches.open(APP_CACHE);
  try {
    const res = await withTimeout(fetch(req), NETWORK_TIMEOUT_MS);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    const saved = await cache.match(req, { ignoreSearch: true });
    if (saved) return saved;
    if (req.mode === 'navigate') {
      const shell = await cache.match('index.html');
      if (shell) return shell;
    }
    return Response.error();
  }
}

/** Wikipedia summary JSON: saved copy first; on a miss, fetch it and save
 * the thumbnail image before saving the JSON that points at it. */
async function photoLookup(event) {
  const req = event.request;
  const cache = await caches.open(PHOTO_CACHE);
  const saved = await cache.match(req);
  if (saved) return saved;

  const res = await fetch(req); // offline: rejects -> page shows the emoji
  if (res.ok) {
    const copy = res.clone();
    event.waitUntil((async () => {
      try {
        const data = await copy.clone().json();
        const thumb = data.thumbnail && data.thumbnail.source;
        if (thumb) {
          const imgRes = await fetch(thumb, { mode: 'no-cors' });
          await cache.put(thumb, imgRes);
        }
        await cache.put(req, copy);
      } catch { /* not saved; next online visit will try again */ }
    })());
  }
  return res;
}

/** Wikipedia images: saved copy first, otherwise the network. */
async function photoImage(req) {
  const cache = await caches.open(PHOTO_CACHE);
  const saved = await cache.match(req.url);
  return saved || fetch(req);
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      v => { clearTimeout(timer); resolve(v); },
      e => { clearTimeout(timer); reject(e); }
    );
  });
}
