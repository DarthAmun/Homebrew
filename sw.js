// BUILD and SHELL are written by tools/publish.py
const BUILD = 'a751d4f910';
const SHELL = ["./", "index.html", "manifest.webmanifest", "assets/app.js", "assets/fonts/alegreya-sans-400-italic.woff2", "assets/fonts/alegreya-sans-400-normal.woff2", "assets/fonts/alegreya-sans-700-normal.woff2", "assets/fonts/grenze-gotisch.woff2", "assets/icon-192.png", "assets/icon-512.png", "assets/icon.svg", "assets/lattice.svg", "assets/marked.js", "assets/planner.js", "assets/sim.js", "assets/style.css", "assets/trim.svg"];
const SHELL_CACHE = 'homebrew-shell-' + BUILD;
const LIBRARY = 'homebrew-library'; // docs, art and saved downloads; the page adds and removes entries

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL_CACHE)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('homebrew-shell-') && k !== SHELL_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.endsWith('/library/catalog.json')) return e.respondWith(catalog(e.request));
  e.respondWith((async () => {
    // library files carry their content hash in the query, so an exact match is always current
    const hit = await caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    return hit || fetch(e.request);
  })());
});

async function catalog(req) {
  const cache = await caches.open(LIBRARY);
  try {
    const res = await fetch(req, { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
    if (res.ok) await cache.put(req, res.clone());
    return res;
  } catch (err) {
    return (await cache.match(req)) || Response.error();
  }
}
