/* Offline support for Lua and Sora's Learning Adventure.
 *
 * - On install, every stylesheet, script, manifest and icon that index.html
 *   links to is saved, plus EXTRA_FILES (assets only referenced from JS).
 *   The list comes from index.html itself, so new games are picked up with
 *   no edits here. Anything else the game loads while online is saved too.
 * - While online the network copy is preferred (with a short timeout) so
 *   deploys show up without bumping a version; offline the saved copy is
 *   used, including when the page is reloaded.
 * - Wikipedia photos used by the Korean/Portuguese games are saved the first
 *   time they load. A photo's lookup result is stored only AFTER its image
 *   is stored, so offline the game never gets a photo URL it cannot show
 *   (it falls back to the emoji instead of a broken image).
 *
 * Add a file to EXTRA_FILES only if it is loaded from JS/CSS (an image,
 * sound, ...) rather than linked from index.html.
 */

const APP_CACHE = 'lua-app-v2';
const PHOTO_CACHE = 'lua-photos-v1';
const NETWORK_TIMEOUT_MS = 3000;

const EXTRA_FILES = [
  'img/korean/daddy.jpg',
  'img/korean/hungry.jpg',
  'img/korean/hurts.jpg',
  'img/korean/mommy.jpg',
  'img/korean/play.jpg',
  'img/icons/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

/** Save index.html and everything it links to. Files index.html links to
 * must all succeed (otherwise the old, working copy is kept); extras are
 * best-effort so one missing image can never block offline support. */
async function precache() {
  const cache = await caches.open(APP_CACHE);
  const fresh = url => fetch(new Request(url, { cache: 'reload' })).then(res => {
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res;
  });

  const indexRes = await fresh('index.html');
  const html = await indexRes.clone().text();
  const linked = new Set();
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"'#?]+)/gi)) {
    const url = new URL(m[1], self.registration.scope);
    if (url.origin === self.location.origin) linked.add(url.href);
  }

  await Promise.all([...linked].map(async url => cache.put(url, await fresh(url))));
  await Promise.all(EXTRA_FILES.map(f =>
    fresh(f).then(res => cache.put(f, res)).catch(() => {})));
  await cache.put('index.html', indexRes.clone());
  await cache.put('./', indexRes);
}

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

/** Network first so updates arrive; the saved copy if the network fails or
 * is slower than NETWORK_TIMEOUT_MS (e.g. airplane mode, plane Wi-Fi). With
 * no saved copy, keep waiting for the network. Navigations (opening or
 * reloading the game) fall back to the saved index.html. */
async function appFile(req) {
  const cache = await caches.open(APP_CACHE);
  const network = fetch(req).then(res => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  });
  network.catch(() => {}); // a late failure after serving the saved copy is fine
  const saved = () => cache.match(req, { ignoreSearch: true })
    .then(hit => hit || (req.mode === 'navigate' ? cache.match('index.html') : undefined));

  try {
    return await withTimeout(network, NETWORK_TIMEOUT_MS);
  } catch {
    const hit = await saved();
    if (hit) return hit;
    try { return await network; } catch { return Response.error(); }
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
