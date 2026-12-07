// Offline support: the app shell is cached on install; fonts are cached the first time they load.
const CACHE = 'presenter-v13';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './calculator.html', './calculator.webmanifest', './calc-180.png', './calc-192.png', './calc-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // App page: try the network first so updates arrive, fall back to the cached copy offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    const page = url.pathname.endsWith('calculator.html') ? './calculator.html' : './index.html';
    e.respondWith(fetch(url.href, { cache: 'no-store' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(page, c)); return r; }).catch(() => caches.match(page)));
    return;
  }
  // Everything else (icons, Google Fonts): cached copy first, then network, and keep a copy.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
