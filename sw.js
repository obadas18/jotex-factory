// بيفتح النسخة الجديدة أول، والمحفوظة إذا ما في نت. الردود من السيرفر ما بتنحفظ
const P = 'jotex-factory-', C = P + 'v24', FILES = ['./', 'index.html', 'logic.js', 'figures.js', 'outbox.js', 'link.js', 'gate.js', 'sample.js', 'app.js', 'logo.png', 'font-ar.woff2', 'font-lat.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(P) && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }))));
});
